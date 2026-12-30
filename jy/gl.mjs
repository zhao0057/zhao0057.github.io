// WebGL 2 implementation of the native four-pass renderer. The shader files
// are shared with desktop so story, world and combat lighting evolve together.
let gl, canvas, programs, vao, source, startup;
let generation = 0, losses = 0, maxSide = 0, hdr = false, nextId = 1;
const textures = new Map(), meshes = new Map();
const frame = new Float64Array(34);
const pointer = new Float32Array(4);

// Position is in the UI's fixed 1920 × 1080 coordinate space.
export function waypoint(x,y,kind,age) {
    pointer[0]=x;pointer[1]=y;
    pointer[2]=kind;pointer[3]=age;
}
const files = ['stage.vert','full.vert','stage.frag','shadow.frag','half.frag','finish.frag','ground.glsl','world.glsl'];

export async function init() {
    if (startup) return startup;
    startup = start();
    try { await startup; } catch (e) { startup = undefined; throw e; }
}

async function start() {
    canvas = document.querySelector('canvas#game');
    if (!canvas) throw new Error('找不到游戏画布 #game');
    const base = new URL('./assets/Shaders/', document.baseURI);
    source = Object.fromEntries(await Promise.all(files.map(async name => {
        const file = await fetch(new URL(name,base));
        if (!file.ok) throw Object.assign(new Error('读取着色器失败 ' + name + ' (' + file.status + ')'), {status:file.status});
        return [name, await file.text()];
    })));
    gl = canvas.getContext('webgl2', {
        alpha:false, antialias:false, depth:false, stencil:false,
        premultipliedAlpha:false, preserveDrawingBuffer:false
    });
    if (!gl) throw new Error('无法创建 WebGL 2，请启用浏览器图形加速。');
    copyAfterResize=/^Win/.test(navigator.platform)&&navigator.vendor==='Apple Computer, Inc.'&&
        gl.getParameter(gl.RENDERER)==='WebKit WebGL';
    let booting = true;
    const onLoss = event => { event.preventDefault(); losses++; };
    const onRestore = () => {
        if (booting) return;
        initialize();
        // The managed renderer rebuilds its stage on the next frame. Reuse the
        // handles so it retains the CPU artwork and the active game session.
        for (const entry of textures.values()) {
            allocate(entry);
            if (entry.overlay && globalThis.jyImages?.has(entry.overlay))
                image(entry.id,0,0,entry.w,entry.h,entry.overlay,false);
        }
        for (const entry of meshes.values()) allocateMesh(entry);
    };
    // The browser may discard a context while the very first programs are
    // linking. Their handles are invalid even if restoration beat the poll.
    canvas.addEventListener('webglcontextlost', onLoss);
    canvas.addEventListener('webglcontextrestored', onRestore);
    try {
        for (;;) {
            await whenAvailable();
            const before = losses;
            try { await initialize(true); }
            catch (error) { if (losses===before && !gl.isContextLost()) throw error; }
            if (losses===before && !gl.isContextLost()) break;
        }
        booting = false;
    } catch (error) {
        canvas.removeEventListener('webglcontextlost', onLoss);
        canvas.removeEventListener('webglcontextrestored', onRestore);
        throw error;
    }
}

// Initial shader preparation and opening the save database run independently.
// Never allocate the first frame on a lost context. Background time is free.
export async function whenAvailable() {
    let left=30000;
    while (gl.isContextLost()) {
        const start=performance.now();
        await new Promise(resolve=>setTimeout(resolve,60));
        if (!document.hidden) left-=Math.min(200,performance.now()-start);
        if (left<=0 && gl.isContextLost()) throw new Error('图形设备暂未恢复，请重新打开游戏。');
    }
}

// With no half-float colour attachments we store the shadow height in
// 0..255 world units, rather than clipping every caster above one unit.
function shaderText(name) {
    let s = source[name].replace(/#include\s+"([^"]+)"/g, (_,key) => {
        if (!(key in source)) throw new Error('找不到着色器片段 ' + key);
        return source[key];
    });
    s = s.replace(/^\s*#version\s+330\s+core/, '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;')
         .replace(/\bactive\b/g,'activeRing'); // Reserved in GLSL ES.
    if (!hdr && name === 'shadow.frag') s = s.replace(/max\(0\.,pos\.z\)/g,'(max(0.,pos.z)/255.)');
    if (!hdr && name === 'stage.frag') {
        s = s.replace(/texture\(lightMap,/g, 'readShadow(lightMap,')
             .replace('vec2 shadow(vec3 p)', 'vec4 readShadow(sampler2D tex,vec2 uv){vec4 v=texture(tex,uv);v.r*=255.;return v;}\nvec2 shadow(vec3 p)');
    }
    return s;
}

function compile(name, type) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,shaderText(name));
    gl.compileShader(shader);
    return shader;
}

function program(vert,frag) {
    const v = compile(vert,gl.VERTEX_SHADER);
    const f = compile(frag,gl.FRAGMENT_SHADER);
    const p = gl.createProgram();
    gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);
    return {p,v,f,vert,frag};
}

function uniforms({p,v,f,vert,frag}) {
    if (!gl.getProgramParameter(p,gl.LINK_STATUS)) {
        for (const [shader,name] of [[v,vert],[f,frag]]) {
            if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS))
                throw new Error('着色器编译失败 ' + name + '\n' + gl.getShaderInfoLog(shader));
        }
        throw new Error('着色器链接失败 ' + frag + '\n' + gl.getProgramInfoLog(p));
    }
    const locations = Object.create(null);
    for (let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++) {
        const key = gl.getActiveUniform(p,i).name;
        locations[key] = gl.getUniformLocation(p,key);
    }
    // Unused uniforms may be optimized out by the driver.
    return {
        use() { gl.useProgram(p); },
        i(key,x) { if (locations[key]) gl.uniform1i(locations[key],x); },
        f(key,x) { if (locations[key]) gl.uniform1f(locations[key],x); },
        v(key,x,y) { if (locations[key]) gl.uniform2f(locations[key],x,y); }
    };
}

// Submit all four programs before querying link status. On a cold phone
// the scenery shaders can take seconds. Leave the main thread available
// for the progress display, downloads and WASM startup during that time.
// Context restoration still rebuilds everything synchronously in one event.
function initialize(boot = false) {
    const asyncLink=boot && gl.getExtension('KHR_parallel_shader_compile');
    maxSide = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    const jobs = {
        stage:program('stage.vert','stage.frag'),
        shadow:program('stage.vert','shadow.frag'),
        half:program('full.vert','half.frag'),
        finish:program('full.vert','finish.frag')
    };
    if (!asyncLink) return setup(jobs);
    gl.flush();
    return waitForLinks(jobs,asyncLink.COMPLETION_STATUS_KHR);
}
async function waitForLinks(jobs,ready) {
    const pending=Object.values(jobs), before=losses;
    const start=performance.now();
    while(pending.length && before===losses && !gl.isContextLost()){
        if(gl.getProgramParameter(pending.at(-1).p,ready))pending.pop();
        else if(performance.now()-start>12000)break;
        else await new Promise(resolve=>setTimeout(resolve,12));
    }
    if(before===losses && !gl.isContextLost()) setup(jobs);
}
function setup(jobs) {
    const linked={};
    try {
        for (const [name,job] of Object.entries(jobs))linked[name]=uniforms(job);
    } catch (e) {
        for (const {p} of Object.values(jobs))gl.deleteProgram(p);
        throw e;
    } finally {
        for (const {v,f} of Object.values(jobs)){gl.deleteShader(v);gl.deleteShader(f);}
    }
    programs=linked;
    vao = gl.createVertexArray();
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.DITHER);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
    generation++;
}

export function card() {
    return gl.getParameter(gl.RENDERER) + ' · WebGL 2 · ' + (hdr ? 'RGBA16F' : 'RGBA8');
}
export function epoch() { return gl.isContextLost() ? 0 : generation; }
export function limit() { return maxSide; }

function framebuffer(entry) {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,entry.texture,0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) {
        gl.deleteFramebuffer(f);
        throw new Error('无法创建 WebGL 渲染表面 ' + entry.w + '×' + entry.h);
    }
    return f;
}
function allocate(entry) {
    const {w,h,nearest,target} = entry;
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texStorage2D(gl.TEXTURE_2D,1,target && hdr ? gl.RGBA16F : gl.RGBA8,w,h);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,nearest ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,nearest ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    entry.texture=tex;
    entry.fbo=target ? framebuffer(entry) : null;
}

export function texture(w,h,target,nearest) {
    if (!(w>0 && h>0 && w<=maxSide && h<=maxSide))
        throw new RangeError('纹理尺寸无效 ' + w + '×' + h + '，上限 ' + maxSide);
    const id = nextId++;
    const e = {id,w,h,target,nearest};
    allocate(e);textures.set(id,e);
    return id;
}
export function releaseTexture(id) {
    const e = textures.get(id);
    if (!e) return;
    if (e.fbo) gl.deleteFramebuffer(e.fbo);
    gl.deleteTexture(e.texture);
    textures.delete(id);
}
export function clearAtlas(id) {
    if (gl.isContextLost()) return;
    const e = textures.get(id);
    if (!e.fbo) e.fbo = framebuffer(e);
    gl.bindFramebuffer(gl.FRAMEBUFFER,e.fbo);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
function bind(id,unit) {
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,textures.get(id).texture);
}
export function image(id,x,y,w,h,imageId,premultiply) {
    const src=globalThis.jyImages?.get(imageId);
    if (!src) throw new Error('已释放或不存在的图片 #' + imageId);
    const entry=textures.get(id);
    const crop=!premultiply && x===0 && y===0 && (w<entry.w || h<entry.h);
    if (crop ? src.width!==entry.w || src.height!==entry.h || w>entry.w || h>entry.h
             : src.width!==w || src.height!==h)
        throw new Error('图片 #' + imageId + ' 尺寸不匹配，预期 ' + w + '×' + h + '，得到 ' + src.width + '×' + src.height);
    if (!premultiply) entry.overlay=imageId;
    if (gl.isContextLost()) return;
    bind(id,0);
    // Sprite colours are premultiplied for bilinear filtering. The HUD shader
    // consumes straight alpha and performs the vertical flip explicitly.
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,premultiply);
    // WebGL 2 accepts a rectangle from the original HUD canvas. Keep its
    // complete handle above for restoring the texture after a context loss.
    if (crop) gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,src);
    else gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,gl.RGBA,gl.UNSIGNED_BYTE,src);
}
let transfer = new Uint8Array();
function bytes(memory) {
    if (transfer.byteLength<memory.byteLength)
        transfer = new Uint8Array(Math.ceil(memory.byteLength/65536)*65536);
    const dst = transfer.subarray(0,memory.byteLength);
    memory.copyTo(dst);
    return dst;
}
export function pixels(id,x,y,w,h,memory,premultiply) {
    if (gl.isContextLost()) return;
    const block = bytes(memory);
    if (block.length!==w*h*4) throw new Error('纹理数据长度不一致');
    // int[] in little-endian Wasm contains BGRA, including the soil data map.
    for (let i=0;i<block.length;i+=4) {
        const b=block[i],r=block[i+2],a=block[i+3];
        if (premultiply && a<255) {
            block[i]=r*a/255;block[i+1]=block[i+1]*a/255;block[i+2]=b*a/255;
        } else {block[i]=r;block[i+2]=b;}
    }
    bind(id,0);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,block);
}

function allocateMesh(m) {
    m.vao=gl.createVertexArray();m.vbo=gl.createBuffer();
    m.count=0;
    gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.vbo);
    let start=0;
    [3,2,4,1].forEach((size,slot)=>{
        gl.enableVertexAttribArray(slot);
        gl.vertexAttribPointer(slot,size,gl.FLOAT,false,40,start*4);
        start+=size;
    });
    gl.bindVertexArray(null);
}
export function mesh() {
    const m={};
    allocateMesh(m);
    const id=nextId++;meshes.set(id,m);return id;
}
export function releaseMesh(id) {
    const m=meshes.get(id);
    if (!m) return;
    gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.vbo);meshes.delete(id);
}
export function upload(id,memory) {
    if (gl.isContextLost()) return;
    if (memory.byteLength%40) throw new Error('WebGL 顶点数据损坏');
    const m=meshes.get(id);
    m.count=memory.byteLength/40;
    if (m.count) {
        gl.bindBuffer(gl.ARRAY_BUFFER,m.vbo);
        gl.bufferData(gl.ARRAY_BUFFER,bytes(memory),gl.DYNAMIC_DRAW);
    }
}
export function patch(id,first,memory) {
    if (gl.isContextLost()) return;
    const mesh=meshes.get(id);
    if (first<0 || memory.byteLength%40 || first+memory.byteLength/40>mesh.count)
        throw new Error('WebGL 局部顶点数据超出范围');
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vbo);
    gl.bufferSubData(gl.ARRAY_BUFFER,first*40,bytes(memory));
}
function draw(id) {
    const m=meshes.get(id);
    if (!m.count) return;
    gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.count);
}
function surface(id) {
    const t=textures.get(id);
    gl.bindFramebuffer(gl.FRAMEBUFFER,t.fbo);gl.viewport(0,0,t.w,t.h);
}

// On the Windows WebKit port a WebGL canvas can become transparent after
// the first backing-store resize. Its framebuffer is still correct. Present
// that frame at its native size, keeping focus, events and GL loss handling
// on the original canvas. Other platforms use the GPU surface directly.
let copyAfterResize=false, presentation;
function resizeOutput(w,h){
    if(canvas.width===w&&canvas.height===h)return;
    if(canvas.width!==w)canvas.width=w;
    if(canvas.height!==h)canvas.height=h;
    if(!copyAfterResize)return;
    if(!presentation){
        const layer=document.createElement('canvas');
        layer.id='jy-present';
        layer.setAttribute('aria-hidden','true');
        presentation=layer.getContext('2d',{alpha:false});
        if(!presentation)return;
        canvas.after(layer);
    }
    if(presentation.canvas.width!==w)presentation.canvas.width=w;
    if(presentation.canvas.height!==h)presentation.canvas.height=h;
}
export function render(parameters) {
    if (gl.isContextLost()) return;
    parameters.copyTo(frame);
    const [
        atlas,terrain,scene,shadows,shadowId,view,small,ui,target,
        width,height,left,bottom,vw,vh,time,extent,cx,cy,wx,wy,
        ax,ay,fx,fy,region,indoors,title,shade,emphasis,depth,fade,overlay,board
    ]=frame;
    if (!target) resizeOutput(width,height);
    const {shadow,stage,half,finish}=programs;
    function common(program,pass) {
        program.use();program.i('canvas',0);program.f('time',time);program.i('pass',pass);
        program.v('extent',vw<vh*1.5?extent*(9/16)*vw/vh:extent,extent*9/16);program.v('center',cx,cy);program.v('origin',wx,wy);
        program.v('sun',.68,.195);program.v('actorDelta',ax,ay);program.f('perspective',board?0:title?.00038:.00023);
        program.i('orthogonal',board);
    }
    surface(shadowId);
    gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    common(shadow,1);bind(atlas,0);draw(shadows);

    surface(view);
    gl.clearColor(.056,.071,.081,1);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    common(stage,0);stage.i('lightMap',1);stage.i('terrain',2);
    stage.f('sunMix',1);stage.i('region',region);stage.v('focusActor',fx,fy);
    stage.i('indoors',indoors);stage.i('title',title);stage.f('shadowStrength',shade);
    bind(atlas,0);bind(shadowId,1);bind(terrain,2);draw(scene);

    gl.disable(gl.BLEND);gl.bindVertexArray(vao);
    surface(small);half.use();half.i('scene',0);bind(view,0);
    gl.drawArrays(gl.TRIANGLES,0,3);

    gl.bindFramebuffer(gl.FRAMEBUFFER,target ? textures.get(target).fbo : null);
    gl.clearColor(.012,.015,.016,1);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.viewport(left,bottom,vw,vh);
    finish.use();finish.i('scene',0);finish.i('overlay',1);finish.i('halfFrame',3);
    finish.f('time',time);finish.i('region',region);finish.f('emphasis',emphasis);
    finish.v('resolution',vw,vh);finish.f('focus',title?.49:.5);finish.f('depth',depth);
    finish.i('title',title);finish.f('fade',fade);finish.i('hasOverlay',overlay);
    finish.v('waypoint',pointer[0],pointer[1]);finish.v('indicator',pointer[2],pointer[3]);
    bind(view,0);bind(ui,1);bind(small,3);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if (!target&&presentation&&!gl.isContextLost())presentation.drawImage(canvas,0,0);
}