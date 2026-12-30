// Bitmap handles are shared by Canvas 2D drawing, sprite baking and WebGL.
// Keep the source itself in the map so texSubImage2D never needs a readback.
const images = globalThis.jyImages ??= new Map();
const references = new WeakMap();
const contexts = new WeakMap();
// Tiny HUD icons may be shown dozens of times after baking. Restrict the
// reduction cache to finished, unmodified artwork and tie it to that handle.
const levels = new WeakMap();
const source = new Map();
const pending = new Map();
let serial = Math.max(0, ...images.keys());

function retain(value) {
    references.set(value, (references.get(value) || 0) + 1);
}
function drop(value) {
    const count = (references.get(value) || 1) - 1;
    if (count > 0) { references.set(value, count); return; }
    references.delete(value);
    invalidate(value);
    contexts.delete(value);
    if (typeof value.close === 'function') value.close();
    else if (typeof value.getContext === 'function') {
        // Free the backing store now instead of waiting on a WebAssembly GC.
        value.width = 1;
        value.height = 1;
    }
}
export function register(image, cacheable = false) {
    if (!image || image.width < 1 || image.height < 1) throw new Error('Invalid image handle');
    if (serial >= 0x7ffffffe) serial = 0;
    do { ++serial; } while (images.has(serial));
    retain(image);
    if (cacheable && !levels.has(image)) levels.set(image, []);
    images.set(serial, image);
    return serial;
}
export function dispose(id) {
    const image = images.get(id);
    if (image !== undefined) {
        images.delete(id);
        drop(image);
    }
}
export { dispose as release };
export function disposeAll() {
    for (const id of images.keys()) dispose(id);
    for (const item of source.values()) drop(item);
    source.clear();
}
function get(id) {
    const img = images.get(id);
    if (!img) throw new Error('Disposed bitmap #' + id);
    return img;
}
function newSurface(w, h) {
    let canvas;
    if (typeof OffscreenCanvas !== 'undefined') canvas = new OffscreenCanvas(w, h);
    else {
        canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
    }
    const ctx = canvas.getContext('2d', {alpha: true, willReadFrequently: true});
    if (!ctx) throw new Error('2D canvas unavailable');
    contexts.set(canvas, ctx);
    return canvas;
}
export function context(id) {
    const img = get(id);
    let ctx = contexts.get(img);
    if (ctx) return ctx;
    if (typeof img.getContext === 'function') {
        ctx = img.getContext('2d', {alpha: true, willReadFrequently: true});
        if (!ctx) throw new Error('Invalid 2D drawing surface #' + id);
        contexts.set(img, ctx);
        return ctx;
    }
    // Authored sheets remain read-only and shared; create a writable copy
    // only when the caller actually asks for Graphics.FromImage on a sheet.
    const canvas = newSurface(img.width, img.height);
    ctx = contexts.get(canvas);
    ctx.drawImage(img, 0, 0);
    retain(canvas);
    images.set(id, canvas);
    drop(img);
    return ctx;
}
function sheetKey(file) {
    const path = String(file).replaceAll('\\', '/').split(/[?#]/, 1)[0].toLowerCase();
    const where = path.lastIndexOf('assets/');
    const key = where >= 0 ? path.slice(where) : path.replace(/^(\.\/|\/)+/, '');
    // Figures.Sheet keeps its original .png name on both desktop and web.
    // Transport and logical aliases must reference just one decoded bitmap.
    return key.replace(/(^|\/)(faces-[a-z0-9_-]+)\.webp$/, '$1$2.png');
}
// Most journeys use only a few of the portrait sheets. A loaded Image
// retains the compressed resource, and the browser can decode and discard
// its pixel store when needed. Avoid pinning all 18 as live ImageBitmaps.
export async function portraitImage(blob, signal) {
    if (typeof Image === 'undefined') return createImageBitmap(blob);
    if (signal?.aborted) throw new DOMException('已取消','AbortError');
    const url = URL.createObjectURL(blob);
    try {
        const img = new Image();
        await new Promise((resolve,reject)=>{
            img.onload=resolve;
            img.onerror=()=>reject(Object.assign(new Error('人物图集读取失败'),{retryable:true}));
            img.src=url;
        });
        if (signal?.aborted) throw new DOMException('已取消','AbortError');
        if (img.naturalWidth!==1536 || img.naturalHeight!==1024)
            throw Object.assign(new Error('人物图集尺寸异常'),{retryable:true});
        return img;
    } finally { URL.revokeObjectURL(url); }
}
async function decode(file, retry, signal) {
    const base = globalThis.document?.baseURI || globalThis.location?.href || import.meta.url;
    const url = new URL(file.replaceAll('\\', '/'), base);
    const response = await fetch(url, {signal, cache:retry?'reload':'default'});
    if (!response.ok) throw Object.assign(new Error('图集 ' + response.status + ' ' + file), {status:response.status});
    let blob = await response.blob();
    // Some Windows loopback servers do not register a WebP MIME type.
    const webp = /\.webp$/i.test(url.pathname);
    if (webp && blob.type !== 'image/webp') blob = blob.slice(0, blob.size, 'image/webp');
    if (webp && /\/faces-[a-z0-9_-]+\.webp$/i.test(url.pathname)) return portraitImage(blob,signal);
    if (typeof createImageBitmap === 'function') {
        try { return await createImageBitmap(blob); }
        catch (error) {
            if (!webp || signal?.aborted || typeof Image === 'undefined') throw error;
        }
    }
    // Decode the same response in older WebKit, including file: bundles.
    const local = URL.createObjectURL(blob);
    try {
        const img = new Image();
        img.src = local;
        await img.decode();
        return img;
    } finally { URL.revokeObjectURL(local); }
}
async function prepare(file,retry,signal) {
    const key = sheetKey(file);
    if (source.has(key)) return;
    if (pending.has(key)) return pending.get(key);
    const job = decode(file,retry,signal).then(img => {
        retain(img);
        source.set(key, img);
    }).finally(() => pending.delete(key));
    pending.set(key, job);
    await job;
}
export async function init(files,retry=false,signal) {
    // Bound concurrent decodes. Loading all pose sheets at once creates
    // a several-hundred-MB transient peak in Safari and Chromium.
    const paths = Array.from(files).filter(f => /\.(?:png|webp)(?:[?#]|$)/i.test(f));
    let cursor = 0;
    const count = Math.min(4, paths.length);
    await Promise.all(Array.from({length: count}, async () => {
        while (cursor < paths.length) await prepare(paths[cursor++],retry,signal);
    }));
}
export function openImage(path) {
    const img = source.get(sheetKey(path));
    if (!img) throw new Error('Image was not preloaded: ' + path);
    return register(img);
}
export function create(w, h, cacheable = false) { return register(newSurface(w, h), cacheable); }
export function width(id) { return get(id).width; }
export function height(id) { return get(id).height; }
export function writable(id) { invalidate(get(id)); context(id); }
export function cloneImage(id, x, y, w, h) {
    const copy = newSurface(w, h);
    contexts.get(copy).drawImage(get(id), x, y, w, h, 0, 0, w, h);
    return register(copy);
}
function cssColor(argb) {
    return 'rgba(' + ((argb >> 16) & 255) + ',' + ((argb >> 8) & 255) + ',' +
        (argb & 255) + ',' + ((argb >>> 24) / 255) + ')';
}
export function pixel(id, x, y) {
    const p = context(id).getImageData(x, y, 1, 1).data;
    return (p[3] << 24) | (p[0] << 16) | (p[1] << 8) | p[2];
}
export function setPixel(id, x, y, argb) {
    invalidate(get(id));
    const ctx = context(id), p = ctx.createImageData(1, 1);
    p.data.set([(argb >> 16) & 255, (argb >> 8) & 255, argb & 255, argb >>> 24]);
    ctx.putImageData(p, x, y);
}
export function readPixels(id, x, y, w, h, premultiplied, dst) {
    const p = context(id).getImageData(x, y, w, h).data;
    // System.Drawing exposes a little-endian ARGB int as B, G, R, A.
    for (let i = 0; i < p.length; i += 4) {
        const r = p[i], a = p[i + 3];
        if (!premultiplied || a === 255) { p[i] = p[i + 2]; p[i + 2] = r; }
        else {
            p[i] = p[i + 2] * a / 255;
            p[i + 1] = p[i + 1] * a / 255;
            p[i + 2] = r * a / 255;
        }
    }
    dst.set(new Uint8Array(p.buffer, p.byteOffset, p.byteLength));
}
export function writePixels(id, x, y, w, h, premultiplied, src) {
    invalidate(get(id));
    const ctx = context(id);
    const p = ctx.createImageData(w, h);
    const raw = src.slice(), output = p.data;
    for (let i = 0; i < output.length; i += 4) {
        const a = raw[i + 3], k = premultiplied && a ? 255 / a : 1;
        output[i] = raw[i + 2] * k;
        output[i + 1] = raw[i + 1] * k;
        output[i + 2] = raw[i] * k;
        output[i + 3] = a;
    }
    ctx.putImageData(p, x, y);
}
export function png(id) {
    const image = get(id);
    const temp = document.createElement('canvas');
    temp.width = image.width;
    temp.height = image.height;
    temp.getContext('2d').drawImage(image, 0, 0);
    const data = temp.toDataURL('image/png').split(',')[1];
    temp.width = temp.height = 1;
    return data;
}

// GDI+ prepends on row vectors. Canvas applies the equivalent operation
// to column vectors, keeping the operation order of the original drawing.
export function save(id) { context(id).save(); }
export function restore(id, count) {
    const c = context(id);
    while (count-- > 0) c.restore();
}
export function saveAt(id, x, y, angle, sx, sy) {
    const c = context(id);
    c.save();
    if (x || y) c.translate(x, y);
    if (angle) c.rotate(angle * Math.PI / 180);
    if (sx !== 1 || sy !== 1) c.scale(sx, sy);
}
export function getMatrix(id) {
    const {a,b,c,d,e,f} = context(id).getTransform();
    return [a,b,c,d,e,f];
}
export function matrix(id, method, a,b,c,d,e,f) {
    const ctx = context(id);
    if (method === 0) { ctx.setTransform(a,b,c,d,e,f); return; }
    if (method === 1) { ctx.transform(a,b,c,d,e,f); return; }
    const m = ctx.getTransform();
    ctx.setTransform(a,b,c,d,e,f);
    ctx.transform(m.a,m.b,m.c,m.d,m.e,m.f);
}
export function clipBox(id, x,y,w,h) {
    const c = context(id);
    c.beginPath();
    c.rect(x,y,w,h);
    c.clip();
}
export function clipPath(id, data, winding) {
    context(id).clip(new Path2D(data), winding ? 'nonzero' : 'evenodd');
}
export function clear(id, argb) {
    const c = context(id);
    c.save();
    c.resetTransform();
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    if (argb >>> 24) {
        c.fillStyle = cssColor(argb);
        c.fillRect(0,0,c.canvas.width,c.canvas.height);
    }
    c.restore();
}
function invalidate(img) {
    const saved = levels.get(img);
    if (!saved) return;
    for (const canvas of saved) {
        contexts.delete(canvas);
        canvas.width = canvas.height = 1;
    }
    levels.delete(img);
}
// Some Canvas implementations sample only four pixels even at a 7:1 scale
// reduction. Exact half steps preserve thin covers, lettering and hairlines.
// Only build levels needed by the *physical* output, including 4K transforms.
function filtered(ctx, img, w, h) {
    const saved = levels.get(img);
    if (!saved) return img;
    const m = ctx.getTransform();
    const dw = Math.max(1, Math.abs(w)*Math.hypot(m.a,m.b));
    const dh = Math.max(1, Math.abs(h)*Math.hypot(m.c,m.d));
    let index = 0;
    while (img.width >= dw*2 && img.height >= dh*2) {
        let next = saved[index];
        if (!next) {
            next = newSurface(img.width >> 1, img.height >> 1);
            contexts.get(next).drawImage(img, 0,0,next.width,next.height);
            saved.push(next);
        }
        img = next;
        index++;
    }
    return img;
}
export function drawImage(id, src, x,y,w,h, u,v,sw,sh, smoothing, copy) {
    if (!w || !h || !sw || !sh) return;
    const c = context(id);
    if (copy) {
        c.save();
        c.beginPath();
        c.rect(x,y,w,h);
        c.clip();
        c.globalCompositeOperation = 'copy';
    }
    c.imageSmoothingEnabled = smoothing !== 0;
    if (smoothing && 'imageSmoothingQuality' in c)
        c.imageSmoothingQuality = smoothing === 2 ? 'high' : 'low';
    let img = get(src);
    if (smoothing === 2 && !u && !v && sw === img.width && sh === img.height) {
        img = filtered(c,img,w,h);
        sw = img.width;
        sh = img.height;
    }
    c.drawImage(img, u,v,sw,sh, x,y,w,h);
    if (copy) c.restore();
}
function applyStops(g, def) {
    for (let i = 0; i < def.offsets.length; ++i)
        g.addColorStop(Math.max(0,Math.min(1,def.offsets[i])), def.colors[i]);
    return g;
}
export function cssBrush(c, css) {
    if (typeof css === 'number') return cssColor(css);
    if (typeof css === 'string' && css[0] !== '{') return css;
    const d = typeof css === 'string' ? JSON.parse(css) : css;
    if (d.kind === 'texture') return c.createPattern(get(d.id), 'repeat');
    if (d.kind === 'linear') return applyStops(c.createLinearGradient(d.x0,d.y0,d.x1,d.y1),d);
    if (d.kind === 'radial') return applyStops(c.createRadialGradient(d.cx,d.cy,0,d.cx,d.cy,d.rx),d);
    throw new Error('Unknown brush type ' + d.kind);
}
export function fillPath(id, data, winding, css) {
    const c = context(id), path = new Path2D(data);
    const brush = css[0] === '{' ? JSON.parse(css) : css;
    const rule = winding ? 'nonzero' : 'evenodd';
    if (brush.kind === 'radial') {
        const {cx,cy,rx,ry} = brush;
        if (rx <= 0 || ry <= 0) return;
        c.save();
        c.clip(path, rule);
        c.translate(cx,cy);
        c.scale(rx,ry);
        c.fillStyle = applyStops(c.createRadialGradient(0,0,0,0,0,1), brush);
        c.fillRect(-1,-1,2,2);
        c.restore();
        return;
    }
    c.fillStyle = cssBrush(c,brush);
    c.fill(path,rule);
}
export function fillRect(id, css, x,y,w,h) {
    const c = context(id);
    c.fillStyle = cssBrush(c,css);
    c.fillRect(x,y,w,h);
}
export function ellipse(id, css, x,y,w,h) {
    if (w <= 0 || h <= 0) return;
    const c = context(id);
    c.fillStyle = cssBrush(c,css);
    c.beginPath();
    c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);
    c.fill();
}
export function polygon(id, css, points, winding) {
    const c = context(id);
    if (points.length < 6) return;
    c.fillStyle = cssBrush(c,css);
    c.beginPath();
    c.moveTo(points[0],points[1]);
    for(let n=2;n<points.length;n+=2) c.lineTo(points[n],points[n+1]);
    c.closePath();
    c.fill(winding ? 'nonzero' : 'evenodd');
}
function pen(ctx, argb, width, options) {
    ctx.strokeStyle = cssColor(argb);
    ctx.lineWidth = width;
    ctx.lineCap = options & 1 ? 'round' : options & 2 ? 'square' : 'butt';
    ctx.lineJoin = options & 4 ? 'round' : options & 8 ? 'bevel' : 'miter';
}
export function outline(id, argb, weight, options, data) {
    const c = context(id);
    pen(c,argb,weight,options);
    c.stroke(new Path2D(data));
}
export function stroke(id, argb, weight, options, kind, a,b,c,d,e,f,g,h) {
    const ctx = context(id);
    pen(ctx,argb,weight,options);
    ctx.beginPath();
    if(kind===0){ctx.moveTo(a,b);ctx.lineTo(c,d);}
    if(kind===1)ctx.rect(a,b,c,d);
    if(kind===2){
        if (c <= 0 || d <= 0) return;
        // GDI+ angles are rays from the ellipse's centre. Canvas uses the
        // parameter of its circumcircle, which only agrees on a circle.
        const angle = degrees => {
            const radians = degrees*Math.PI/180;
            return Math.atan2(c*Math.sin(radians),d*Math.cos(radians));
        };
        const start = angle(e);
        const stop = Math.abs(f) >= 360 ? start + Math.sign(f)*2*Math.PI : angle(e+f);
        ctx.ellipse(a+c/2,b+d/2,c/2,d/2,0,start,stop,f<0);
    }
    if(kind===3){ctx.moveTo(a,b);ctx.bezierCurveTo(c,d,e,f,g,h);}
    ctx.stroke();
}
