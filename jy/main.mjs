import {dotnet} from './_framework/dotnet.js';
import * as gl from './gl.mjs';
import * as audio from './audio.mjs';
import * as canvas from './canvas.mjs';
import * as draw from './draw.mjs';
import * as ink from './ink.mjs';
import * as drive from './drive.mjs';
import {install,handlePad} from './controls.mjs';

const el=id=>document.getElementById(id),screen=el('game'),field=el('hero-name'),panel=el('panel');
const qa=new URL(location.href).searchParams.get('qa')==='1';
let api,ready=false,failed='',playing=false,manual=false,flags=0,lost=false,width=1920;
let count=0,last=0,elapsed=0,cost=0,worst=0,dirty=true,frameId;
let journey=null,reading=false,menuTrip=false;
const fieldActive=()=>playing&&!document.hidden&&!lost&&!art.waiting&&!panel.open&&!reading;
function pauseJourney(value){
    if(value===reading)return;
    if(value)input.clear();
    reading=value;
    // The journal owns input and pauses the field clock. Only real holds
    // should suspend audio and lock the in-game movement preference.
    api.Pause(reading||manual);
    stage.inert=!!value;
    el('pad').inert=!!value;
    if(!value){input.clear();screen.focus({preventScroll:true});}
    announce();last=0;dirty=true;
}
async function switchGame(extended){
    if(reading||menuTrip||!ready||panel.open||((flags>>8)&15)!==1)return;
    await drive.drain();
    if(!ready||panel.open||((flags>>8)&15)!==1)return;
    if(drive.status().volatile.length&&!confirm('临时进度还没成功写入本机。切换前请先导出。已导出并切换？'))return;
    const url=new URL(location.href);
    if(extended)url.searchParams.set('mode','extended');else url.searchParams.set('mode','classic');
    location.replace(url.href);
}
const notes=[];
let phone=false,aspect=1,mode='',projection='',oldFront=-1;
let edition=new URL(location.href).searchParams.get('view');
const stage=el('stage');
function applyLayout(height){
    api.Edition(phone,aspect,height);
    api.ShortTouch?.(!phone&&innerWidth>innerHeight&&height<540&&
        matchMedia('(pointer:coarse)').matches);
}
function updateView(force=false){
    // Do not switch the layout when a virtual keyboard consumes the lower
    // part of the viewport. Retain the exact same VM, audio and save queue.
    if(!force&&document.activeElement===field)return;
    const next=edition==='phone'||edition!=='web'&&innerHeight>innerWidth;
    const changed=next!==phone;
    if(changed&&ready)input.clear();
    phone=next;
    if(changed||force){
        document.body.classList.toggle('phone-mode',phone);
        const button=el('edition');
        const label=phone?'切到网页横版':'切到手机竖版';
        button.querySelector('span').textContent=phone?'横版':'竖版';
        button.title=el('change-view').textContent=label;
        button.setAttribute('aria-label',label);
        document.documentElement.dataset.view=phone?'phone':'web';
        mode=projection='';
        delete document.body.dataset.mode;
        delete document.body.dataset.projection;
        delete document.body.dataset.reel;
        el('traveller').hidden=el('phone-note').hidden=true;
    }
    const r=stage.getBoundingClientRect();
    aspect=r.width/Math.max(1,r.height);
    if(playing)applyLayout(r.height);
    dirty=true;
    if(changed||force)window.dispatchEvent(new Event('jy:edition'));
}
function changeView(){
    edition=phone?'web':'phone';
    try{
        const url=new URL(location.href);url.searchParams.set('view',edition);
        history.replaceState(history.state,'',url.href);
    }catch{}
    updateView(true);
}
function phoneSync(){
    const front=(flags>>8)&15;
    if(oldFront!==front){oldFront=front;document.body.dataset.front=String(front);}
    if(!phone)return;
    const raw=api.PhoneInfo();
    if(!raw)return;
    const info=JSON.parse(raw);
    const body=document.body;
    if(mode!==info.mode){mode=info.mode;body.dataset.mode=mode;}
    if(projection!==info.projection){projection=info.projection;body.dataset.projection=projection;}
    if(info.reel)body.dataset.reel=info.reel;
    else if(body.dataset.reel)delete body.dataset.reel;
    const show=mode==='field';
    el('traveller').hidden=!show;
    if(show){
        el('here').textContent=info.label;
        el('coordinates').textContent=info.position;
        el('condition').hidden=!(info.hero&&info.maxHp>0);
        el('hero-caption').textContent=info.hero+'　'+info.lv+(info.zh?'級':'级');
        el('condition').setAttribute('aria-label',info.hero+'　生命 '+info.hp+'/'+info.maxHp+'　内力 '+info.mp+'/'+info.maxMp);
        for(const [bar,n,m] of [['life-bar',info.hp,info.maxHp],['force-bar',info.mp,info.maxMp]])
            el(bar).style.width=Math.min(100,Math.max(0,100*n/Math.max(1,m)))+'%';
    }
    el('phone-note').hidden=!info.note;
    el('phone-note').textContent=info.note;
}
const orientationChanged=()=>updateView(false);
addEventListener('resize',orientationChanged);
// Entering or leaving the side-by-side battle layout changes the stage
// even if the browser window has not changed size.
// A layout switch resizes the stage itself. Never change its CSS
// inside the observer's delivery cycle (WebKit reports a resize loop).
if(typeof ResizeObserver==='function')new ResizeObserver(()=>requestAnimationFrame(orientationChanged)).observe(stage);
addEventListener('pageshow',orientationChanged);
field.addEventListener('blur',()=>requestAnimationFrame(orientationChanged));
function progress(v,text){
    el('status').textContent=text;
    el('percent').textContent=v?Math.round(v)+'%':'';
    el('rail').firstElementChild.style.width=(v||0)+'%';
}
function fault(e){
    if(failed)return;
    failed=String(e?.message||e);
    art.waiting=0;
    el('retry').textContent='重新打开';
    playing=false;ready=false;stopArt();
    cancelAnimationFrame(frameId);
    console.error(e?.stack||e);
    el('loading').hidden=false;
    el('tools').hidden=el('pad').hidden=field.hidden=true;
    el('retry').hidden=false;
    progress(0,e?.status===429?'站点暂时限流，请稍后再试':navigator.onLine===false?
        '游戏未能载入，请检查网络连接':'未能打开江湖　'+failed.slice(0,180));
    audio.hold(true);
    offerExport(true);
}
el('retry').onclick=()=>{
    if(art.waiting&&art.error){fetchArt().catch(fault);return;}
    if(drive.status().volatile.length&&!confirm('临时存档会随本页关闭而丢失。已完成导出，继续重新打开？'))return;
    location.reload();
};
// A blocked scene can hide the journal for a long time. Offer only the
// active session's validated records, never a bundled or another user's slot.
let exportRequest=0;
const sessionOwner=globalThis.jyOwner;
function hideExport(){
    exportRequest++;
    el('loading').classList.remove('stalled');
    el('exports').replaceChildren();
}
async function offerExport(all=false){
    hideExport();
    const request=exportRequest,buttons=el('exports');
    const current=()=>request===exportRequest&&!document.body.hidden&&!el('loading').hidden&&
        globalThis.jyOwner===sessionOwner;
    if(all)el('loading').classList.add('stalled');
    await drive.drain();
    if(!current())return;
    const {volatile,slots}=drive.status();
    if(all&&failed&&!slots.length)window.dispatchEvent(new Event('jy:boot-error'));
    for(const n of (all?slots:volatile).sort()){
        const b=document.createElement('button');
        b.type='button';
        const label=drive.extended?'加强版 · ':'';
        b.textContent=label+(all?'导出 '+n+' 档':'导出临时的第 '+n+' 档');
        b.title=drive.summary(n);
        b.setAttribute('aria-label',label+'导出第 '+n+' 档'+(volatile.includes(n)?'临时进度':'')+' '+b.title);
        if(volatile.includes(n))b.dataset.temporary='1';
        b.onclick=()=>{if(current()&&b.isConnected)drive.download(n);};
        buttons.append(b);
    }
}
function note(s){
    if(ready&&api){api.Notice(s);dirty=true;}
    else notes.push(s);
}
function announce(e){
    if(!api||!ready)return;
    api.Active(!document.hidden&&!panel.open&&!lost&&!art.waiting);
    dirty=true;
}
function full(){return !!(document.fullscreenElement||document.webkitFullscreenElement);}
function toggleFullscreen(){
    try{
        const x=document.documentElement;
        const request=full()?(document.exitFullscreen||document.webkitExitFullscreen)?.call(document):
           (x.requestFullscreen||x.webkitRequestFullscreen)?.call(x);
        if(request?.catch)request.catch(()=>note('此浏览器暂时无法全屏'));
        else if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)note('此浏览器暂时无法全屏');
    }catch{note('此浏览器暂时无法全屏');}
}
function resize(){
    if(api)width=api.Width();
    // The renderer sizes the actual drawing buffer for each projection.
}
function nameSync(value){
    const wasOpen=!field.hidden;
    field.hidden=!value;
    if(!value){
        if(wasOpen){field.blur();screen.focus({preventScroll:true});}
        return;
    }
    if(!wasOpen){
        field.value=api.Name();
        if(!phone&&!matchMedia('(pointer:coarse)').matches){
            field.focus({preventScroll:true});field.select();
        }
    }else if(document.activeElement!==field){
        field.value=api.Name();
    }
}
function drawFrame(t){
    if(!api||lost||!playing||art.waiting||reading)return;
    resize();
    flags=api.Frame(t,width,width*9/16);
    if(flags&0x3000){
        // Looking at saves or rerolling a hero is reversible. Wait until
        // the first frame which actually needs the opening or a loaded
        // scene before spending the shared guest site's transfer budget.
        waitArt((flags>>12)&3);
        if(art.deferred){
            art.deferred=false;
            fetchArt().catch(fault);
        }
        return;
    }
    dirty=false;
    phoneSync();
    input.sync(flags,t);
    if(flags&8){
        playing=false;ready=false;stopArt();nameSync(false);journey?.dispose();journey=null;
        el('tools').hidden=el('pad').hidden=true;
        el('loading').hidden=false;
        progress(0,'此行暂歇，后会有期');
        el('retry').hidden=false;
        offerExport();
        api.Stop();
        canvas.disposeAll();
        api=null;
        return;
    }
    nameSync(!!(flags&2));
    journey?.sync(t,flags);
    // An arriving step can reveal a nearby object in this very frame. Let
    // the scene refresh before deciding between it and the native action.
    input.finishInspection();
}
function loop(t){
    if(!playing)return;
    try{
        if(!document.hidden&&!panel.open&&!lost&&!art.waiting&&!reading){
            if(!menuTrip)handlePad(t);
            if(!manual||dirty){
                const a=performance.now();
                drawFrame(t);
                const ms=performance.now()-a;
                if(last&&t-last<1000){elapsed+=t-last;count++;cost+=ms;worst=Math.max(worst,ms);}
                last=t;
            }
        }
    }catch(e){fault(e);return;}
    frameId=requestAnimationFrame(loop);
}
const health=()=>({frames:count,meanMs:cost/Math.max(1,count),longest:worst,fps:count*1000/Math.max(1,elapsed),
    handles:globalThis.jyImages?.size, lost,canvas:[screen.width,screen.height],devicePixelRatio});
// Settings and confirmation panels change during an input event. Paint
// their new hit boxes before the next event, even between animation frames.
// Ordinary mouse movement and game logic keep the regular animation clock.
let panelFrame=false;
function afterInput(overlay){
    dirty=true;
    if(!overlay||panelFrame)return;
    panelFrame=true;
    queueMicrotask(()=>{
        panelFrame=false;
        if(!dirty||!ready||!playing||document.hidden||panel.open)return;
        try{drawFrame(performance.now());}catch(e){fault(e);}
    });
}
const direct={
    get api(){return api;},get active(){return playing&&!document.hidden&&!lost&&!art.waiting&&!reading&&!menuTrip;},
    get walking(){return !!(flags&16);},get combat(){return !!(flags&32);},
    get route(){return !!(flags&64);},get talk(){return !!(flags&128);},
    get naming(){return !!(flags&2);},get menu(){return !!(flags&4);},
    get front(){return (flags>>8)&15;},
    notify:note,changeView,stopArt,resetActive:announce,mark(){dirty=true;},full,toggleFullscreen,
    key(c,down,rep=false){if(api&&ready)afterInput(api.Key(c,down,rep));},
    cityTap(p){return journey?.cityTap?.(p);},
    pointer(x,y,b){if(api&&ready)afterInput(api.Pointer(x,y,b));}
};
const input=install(direct);
updateView(true);
if(qa)window.jyTest={
    state(){
        if(!api||!ready)return {ready,failed};
        return {...JSON.parse(api.State()),...JSON.parse(api.View()),ready,failed,perf:health(),
            audio:{id:audio.current(),position:audio.position(),error:audio.lastError(),voices:audio.active()},
            storage:drive.status()};
    },
    pause(v=true){manual=!!v;api.Pause(manual||reading);dirty=true;},
    advance(n=1){api.Advance(n);drawFrame(performance.now());},
    key(code){input.press(code);},
    async flush(){await drive.drain();},
    redraw(){drawFrame(performance.now());}
};
// A local reload can interrupt a large HTTP response after the headers
// arrive. Cover the whole read/decode, not just the initial fetch promise.
// Embedded blobs never need a retry, and missing files are terminal.
async function recover(read,signal,group){
    for(let attempt=0;;attempt++){
        if(signal?.aborted)throw new DOMException('Load cancelled','AbortError');
        if(group?.stop)throw group.stop;
        try{return await read(attempt);}
        catch(e){
            // Even when offline the first read may be served by a worker.
            // A rate limit stops the whole queue, including delayed retries.
            if(e?.status===429||navigator.onLine===false){
                if(group&&(e?.status===429||!group.stop))group.stop=e;
                throw e;
            }
            if(signal?.aborted||globalThis.__jyEmbedded||attempt>=2||e?.name==='AbortError'||
                (e?.status>=400&&e.status<500&&e.status!==408))throw e;
            if(!(e instanceof TypeError||e?.retryable||e?.status===408||e?.status>=500||
                e?.name==='NetworkError'||e?.name==='InvalidStateError'))throw e;
            await new Promise(resolve=>setTimeout(resolve,attempt?640:180));
        }
    }
}
function missing(msg,status){return Object.assign(new Error(msg+' ('+status+')'),{status});}
async function loadDisk(info,attempt){
    const response=await fetch('./journey.bin',{cache:attempt?'reload':'default'});
    if(!response.ok)throw missing('找不到数据包',response.status);
    const bytes=new Uint8Array(await response.arrayBuffer());
    const hash=await drive.digest(bytes);
    if(bytes.length!==info.bytes||(hash&&hash!==info.sha256))throw Object.assign(new Error('数据包校验失败，请重新载入'),{retryable:true});
    return bytes;
}
// The courtyard uses two pose sheets. The opening needs two more. Keep
// the CPU at the first not-yet-drawable frame when the network is slow.
// All storage, settings and audio keep their existing owner and lifetime.
const art={groups:[],phase:0,total:0,deferred:false,ready:new Set(),waiting:0,error:null,busy:false,paused:false,controller:null};
function stopArt(){
    art.paused=true;
    art.controller?.abort();
}
function resumeArt(){
    if(!art.paused)return;
    art.paused=false;
    if(playing&&!art.error&&art.phase<art.groups.length)fetchArt().catch(fault);
}
// An older worker can supply a previous manifest or graphics module.
// Verify the logical PNG handle, including the guest container alias, before
// the runtime switches a sheet from the original character crop to a bust.
function enablePortraits(files){
    if(!api.PortraitSheet)return;
    for(const file of files){
        const name=/^assets\/Art\/(faces-[a-z0-9_-]+)\.webp$/.exec(file)?.[1];
        if(!name)continue;
        let id;
        try{
            id=canvas.openImage('assets/Art/'+name+'.png');
            if(canvas.width(id)===1536&&canvas.height(id)===1024)api.PortraitSheet(name);
        }catch(error){
            if(!String(error).includes('Image was not preloaded'))throw error;
        }finally{if(id)canvas.dispose(id);}
    }
}
function paintWait(){
    if(!art.waiting)return;
    const amount=art.waiting===1 ? art.groups[0].filter(x=>art.ready.has(x)).length/art.groups[0].length
        :art.ready.size/art.total;
    const message=art.error?.status===429?'站点暂时限流，请稍后继续':
        art.error?(navigator.onLine===false?'已离线，联网后可继续':'载入中断，请重试'):art.waiting===1?'正在准备开场':
        art.waiting===3?'正在载入人物立绘':'正在载入人物与场景';
    progress(Math.max(1,amount*100),message);
    el('retry').hidden=!art.error;
    if(art.error){
        el('retry').textContent='继续载入';
        if(!el('loading').classList.contains('stalled'))offerExport(true);
    }
}
function waitArt(stage){
    if(!art.waiting){
        art.waiting=stage;
        input.clear();
        nameSync(false);
        announce();
        document.body.classList.add('preparing');
        el('loading').hidden=false;
    }
    paintWait();
}
function resumeScene(){
    hideExport();
    art.waiting=0;
    el('loading').hidden=true;
    el('retry').hidden=true;
    el('retry').textContent='重新打开';
    document.body.classList.remove('preparing');
    announce();last=0;
    if(!panel.open)screen.focus({preventScroll:true});
}
async function fetchArt(){
    if(art.busy||art.paused||art.deferred||!playing)return;
    art.busy=true;
    const {signal}=art.controller=new AbortController();
    const retry=!!art.error;
    if(retry)hideExport();
    art.error=null;
    paintWait();
    try{
        while(playing&&!signal.aborted&&art.phase<art.groups.length){
            const queue=art.groups[art.phase].filter(file=>!art.ready.has(file));
            const group={stop:null};
            let cursor=0;
            await Promise.all(Array.from({length:Math.min(queue.length,4)},async()=>{
                while(playing&&!signal.aborted&&!group.stop&&cursor<queue.length){
                    const file=queue[cursor++];
                    try{
                        await recover(attempt=>canvas.init([file],retry||attempt>0,signal),signal,group);
                        if(signal.aborted||!playing)return;
                        if(art.phase===2){
                            enablePortraits([file]);
                            if(art.waiting===3&&!api.NeedsPortrait())resumeScene();
                        }
                        art.ready.add(file);paintWait();
                    }catch(e){
                        // A portal or a truncated image may still have status
                        // 200. After the bounded retries stop the queue on any
                        // failed sheet. A tap resumes only those still missing.
                        group.stop??=e||new Error('图集未能载入');
                    }
                }
            }));
            if(!playing){if(!api)canvas.disposeAll();return;}
            if(signal.aborted)return;
            if(group.stop){art.error=group.stop;paintWait();return;}
            if(art.phase!==2)enablePortraits(art.groups[art.phase]);
            api.Artwork(++art.phase);
            if(art.waiting&&art.waiting<=art.phase)resumeScene();
        }
    }finally{
        art.busy=false;art.controller=null;
        // A page may return from the back/forward cache while a decode
        // from the old group is still settling. Resume only missing files.
        if(signal.aborted&&playing&&!art.paused)fetchArt().catch(fault);
    }
}
async function boot(){
    progress(4,'正在载入游戏');
    if(!('WebAssembly' in window))throw new Error('请使用支持 WebAssembly 的浏览器');
    const resources=await recover(async attempt=>{
        const response=await fetch('./resources.json',{cache:attempt?'reload':'no-cache'});
        if(!response.ok)throw missing('找不到资源清单',response.status);
        return response.json();
    });
    let value=6;
    const done=(n)=>{value+=n;if(!failed)progress(value,value<45?'正在载入游戏':'正在准备人物与场景');};
    // Manual QA replays can jump hundreds of frames without yielding.
    // Ordinary file: bundles defer decoding just like a served page, so
    // portrait bytes need not become RGBA bitmaps before the title appears.
    const stream=!qa||new URL(location.href).searchParams.has('stream');
    const title=stream?resources.art.filter(x=>/\/(xia|stride)\.png$/i.test(x)):resources.art;
    if(stream){
        // The temporary guest host has a shared daily transfer limit. A
        // visitor checking settings, saves or rolls needs only the title.
        art.deferred=!qa&&sessionOwner==='local'&&!!globalThis.GuestBridge&&!globalThis.jyRemote;
        const home=resources.art.filter(x=>/\/(waking|moods)\.png$/i.test(x));
        if(title.length!==2||home.length!==2)throw new Error('人物图集清单不完整');
        const rest=resources.art.filter(x=>!title.includes(x)&&!home.includes(x));
        art.groups=[home,rest];art.total=home.length+rest.length;
    }
    const artwork=(async()=>{
        for(let i=0;i<title.length;i+=4){
            const files=title.slice(i,i+4);
            await recover(attempt=>canvas.init(files,attempt>0));done(38*files.length/title.length);
        }
    })();
    const [runtime,bytes]=await Promise.all([
        dotnet.create().then(x=>{done(27);return x;}),
        recover(attempt=>loadDisk(resources.data,attempt)).then(x=>{done(13);return x;}),
        recover(()=>gl.init()).then(()=>done(8)),artwork
    ]);
    for(const [id,module] of Object.entries({gl,canvas,draw,ink,audio,drive,host:{toggleFullscreen}}))
        runtime.setModuleImports(id,module);
    const ex=await runtime.getAssemblyExports(runtime.getConfig().mainAssemblyName);
    api=ex.Jianghu.Browser;
    if(qa&&typeof api.SceneFrame==='function')window.jyAudit=api;
    api.Mount(bytes);
    progress(94,'正在读取本机进度');
    if(drive.extended){
        if(!api.LongSnapshot||!api.LongNotify)throw Error('此构建未包括加强版，请从原版入口进入');
        const {installJourney}=await import('./long/app.mjs');
        journey=installJourney({api,notify:note,active:fieldActive,pause:pauseJourney,
            clear:()=>input.clear(),cue:audio.cue,drive,setSpeed:input.setWalkSpeed,
            lock:value=>{menuTrip=value;input.clear();},isManual:()=>manual});
    }
    await drive.init(api,note);
    await document.fonts.ready;
    progress(98,'正在绘制庭院');
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    await gl.whenAvailable?.();
    enablePortraits(title);
    api.Start(qa);
    if(journey)api.LongNotify(true);
    applyLayout(stage.getBoundingClientRect().height);
    api.Recent?.(drive.latest?.()||0);
    if(stream){
        // Negotiate the extra stage. A previous runtime still receives its
        // two complete groups and old launchers never have to send phase 3.
        if(api.SeparatePortraits&&api.NeedsPortrait&&api.PortraitSheet){
            const isPortrait=file=>/\/faces-[a-z0-9_-]+\.webp$/.test(file);
            const faces=art.groups[1].filter(isPortrait);
            if(faces.length){
                art.groups[1]=art.groups[1].filter(file=>!isPortrait(file));
                art.groups.push(faces);
                api.SeparatePortraits();
            }
        }
        api.Artwork(0);
    }
    playing=true;
    drawFrame(performance.now());
    ready=true;
    announce();
    if(notes.length)note(notes.join('　'));
    el('loading').hidden=true;
    el('tools').hidden=false;
    input.start();
    if(api.LongSnapshot&&!globalThis.__jyEmbedded){
        import('./long/title.mjs').then(({installModeEntry})=>installModeEntry({switchMode:switchGame})).catch(()=>note('版本入口载入失败，请检查网络后刷新'));
    }
    frameId=requestAnimationFrame(loop);
    if(stream)fetchArt().catch(fault);
}
screen.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;announce();});
screen.addEventListener('webglcontextrestored',()=>{
    lost=false;
    if(ready){api.Refresh();dirty=true;announce();note('画面已恢复');}
});
document.addEventListener('visibilitychange',()=>{audio.visibility(document.hidden);announce();});
for(const event of ['fullscreenchange','webkitfullscreenchange'])
    document.addEventListener(event,()=>{if(ready){api.Fullscreen(full());dirty=true;}});
// WebKit can cancel in-flight fetches between beforeunload and pagehide.
// Abort the group first. A cancelled navigation must not leave it paused.
let departed=false;
addEventListener('beforeunload',event=>{
    if(event.defaultPrevented||!art.controller)return;
    stopArt();
    setTimeout(()=>{if(!departed)resumeArt();},1100);
});
addEventListener('pagehide',()=>{departed=true;stopArt();});
addEventListener('pageshow',()=>{departed=false;announce();resumeArt();});
boot().catch(fault);
