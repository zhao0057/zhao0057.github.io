import {aim,badges,project,under} from './findings/badges.mjs';
import {locations,livePoint,originalHit,reserved} from './findings/spots.mjs';

const empty={tick(){},hide(){},dispose(){}};
const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];
const editable=e=>e.composedPath().some(n=>n.matches?.('input,select,textarea,[contenteditable],dialog,[role=dialog]'));
const stop=e=>{e.preventDefault();e.stopImmediatePropagation()};
const cursorOf=e=>({x:e.clientX,y:e.clientY});

export function installFindings({api,host,read,enter,cue=()=>{},speed=()=>1}){
    const canvas=host?.querySelector('#game');
    if(!canvas||!api?.LongScene||!api.LongPoint)return empty;
    const ui=badges(host),events=new AbortController(),{signal}=events;
    const listen=(node,name,fn)=>node?.addEventListener(name,fn,{signal,capture:true});
    const coarse=matchMedia('(pointer:coarse)');
    let room=null,entries=[],rect=null,cursor=null,press=null,busy=false;
    let readAt=0,measureAt=0,lastTile=-1,priority=false;
    function resize(){
        measureAt=0;cursor=press=null;ui.clear();
    }
    const observer=new ResizeObserver(resize);
    observer.observe(host);observer.observe(canvas);
    listen(window,'resize',resize);listen(coarse,'change',resize);

    function current(){
        if(signal.aborted||busy||document.hidden||host.inert||!ui.root.isConnected)return null;
        const m=api.LongScene();
        return m?.length>=11&&m[0]!==21&&!(m[8]&4)?m:null;
    }
    function hide(){
        room=press=cursor=null;
        entries=[];readAt=measureAt=0;lastTile=-1;ui.clear();
    }
    function list(scene){
        return (read(scene)?.stops||[]).flatMap(s=>s?locations(scene,s):[]);
    }
    function measure(now){
        rect=canvas.getBoundingClientRect();
        ui.measure();measureAt=now+650;
    }
    function nativeMouse(m,mouse){
        if(!api.Hover)return false;
        const {x,y,sx,sy}=project(m,rect,960,0);
        return originalHit(api.Hover(960+(mouse.x-x)/sx,(mouse.y-y)/sy));
    }

    // Only read, never steer. In particular, a missing prop cannot fall back
    // to the nearest walkable tile or to a story hint outside a locked door.
    function choose(m,sites,mouse,actual=false){
        if(!same(room,m)||!(m[8]&1)||(m[8]&18)||!sites.length)return null;
        if(actual||!rect)measure(performance.now());
        if(!(rect.width&&rect.height))return null;
        // Walking into a solid prop can turn the hero without changing tile.
        const tile=m[3]+m[4]*64+(m[11]??0)*4096;
        let close=null;
        for(const site of sites){
            const p=livePoint(api,m,site,!!mouse);
            if(!p)continue;
            const box=aim(m,rect,p,site.shape);
            if(box.x<rect.left||box.x>=rect.right||box.y<rect.top||box.y>=rect.bottom)continue;
            const match=mouse&&under(m,rect,p,box,mouse);
            if(!match&&p[4]!==1)continue;
            if(p[4]===1&&(actual||tile!==lastTile)){
                priority=reserved(api,m);lastTile=tile;
            }
            const shortcut=p[4]===1&&!priority;
            if(match&&!nativeMouse(m,mouse))return {site,box,mouse,shortcut};
            if(!close&&shortcut)close={site,box,shortcut};
        }
        return close;
    }
    function tick(){
        const m=current();
        if(!m){if(room)hide();return}
        if(!same(room,m)){hide();room=m}
        const now=performance.now();
        if(now>=readAt){entries=list(m[0]);readAt=now+(speed()===2?200:400)}
        if(!entries.length||!(m[8]&1)||(m[8]&18)){ui.clear();return}
        if(now>=measureAt)measure(now);
        ui.draw(m,rect,choose(m,entries,cursor),coarse.matches);
    }

    function open(m,site){
        busy=true;ui.clear();cursor=press=null;
        let result;
        try{result=enter(m[0],site.key)}
        catch(err){busy=false;throw err}
        Promise.resolve(result).then(ok=>{
            if(!signal.aborted&&ok)cue('open');
        }).catch(err=>console.error('未能调查此处',err)).finally(()=>{
            busy=false;readAt=0;lastTile=-1;
        });
    }
    function fresh(mouse=null){
        if(!room||!entries.length)return null;
        const m=current();
        if(!same(room,m)||document.querySelector('dialog[open]'))return null;
        if(mouse&&document.elementFromPoint(mouse.x,mouse.y)!==canvas)return null;
        const picked=choose(m,list(m[0]),mouse,true);
        return picked&&(!mouse||picked.mouse)?{m,site:picked.site}:null;
    }

    // A real object tap takes ownership before gestures.mjs can pin a walk.
    // Recheck the actual silhouette, scene, event sequence and progression
    // on release. Do not turn a drag or a second finger into an inspection.
    listen(canvas,'pointermove',e=>{
        if(press?.id===e.pointerId){
            if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>press.slop)press.cancelled=true;
            stop(e);return;
        }
        cursor=e.pointerType==='mouse'&&!e.buttons?cursorOf(e):null;
    });
    listen(canvas,'pointerleave',()=>{cursor=null});
    listen(canvas,'pointerdown',e=>{
        cursor=null;
        if(press)press.cancelled=true;
        if(!e.isPrimary||e.button!==0||!entries.length)return;
        const mouse=cursorOf(e),picked=fresh(mouse);
        if(!picked)return;
        stop(e);
        press={...picked,...mouse,id:e.pointerId,slop:e.pointerType==='mouse'?7:12};
        canvas.setPointerCapture(e.pointerId);
        canvas.focus({preventScroll:true});
    });
    listen(canvas,'pointerup',e=>{
        if(press?.id!==e.pointerId)return;
        stop(e);
        const a=press;press=null;
        if(a.cancelled||Math.hypot(e.clientX-a.x,e.clientY-a.y)>a.slop)return;
        const next=fresh(cursorOf(e));
        if(next&&same(a.m,next.m)&&next.site.key===a.site.key&&
           next.site.x===a.site.x&&next.site.y===a.site.y)open(next.m,next.site);
    });
    for(const k of ['pointercancel','lostpointercapture'])listen(canvas,k,e=>{
        if(press?.id===e.pointerId)press=null;
    });

    const held=new Set();
    listen(window,'keydown',e=>{
        if(held.has(e.code)&&e.repeat){stop(e);return}
        if(!['KeyE','KeyF'].includes(e.code)||e.defaultPrevented||e.altKey||e.metaKey||
           e.ctrlKey||e.shiftKey||e.isComposing||e.keyCode===229||editable(e))return;
        const picked=fresh();
        if(!picked)return;
        stop(e);held.add(e.code);
        if(!e.repeat)open(picked.m,picked.site);
    });
    listen(window,'keyup',e=>{if(held.delete(e.code))stop(e)});
    // The touch toolbar and the keyboard both keep native E priority.
    listen(document.getElementById('find'),'click',e=>{
        const picked=fresh();
        if(picked){stop(e);open(picked.m,picked.site)}
    });
    listen(window,'blur',()=>{held.clear();hide()});
    listen(window,'jy:inspect',hide);
    listen(document,'visibilitychange',()=>{if(document.hidden){held.clear();hide()}});
    function dispose(){hide();events.abort();observer.disconnect();ui.root.remove()}
    return {tick,hide,dispose};
}
