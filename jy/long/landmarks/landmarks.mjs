import {sample,bounds,outdoors,dist} from './projection.mjs';
import {nearCity,streets,parcel} from './parcels.mjs';
import {layer} from './posts.mjs';

// The overlay is exclusive to the expansion. LongMap() samples only the
// presented camera and movement flags; never serialize the party each frame.
export function installLandmarks({
    points=[],enter,host=document.getElementById('stage'),
    canvas=document.getElementById('game'),getState,api,active=()=>true
}){
    if(!host||!canvas||!api?.LongMap||!api?.LongWalk||typeof enter!=='function')
        throw new Error('加强版地图入口未就绪');
    const ui=layer(host,api),abort=new AbortController(),signal=abort.signal;
    const listen=(target,type,fn,capture=false)=>target?.addEventListener(type,fn,{signal,capture});
    const allowed=()=>!signal.aborted&&!busy&&!document.hidden&&ui.root.isConnected&&
        (typeof active==='function'?active():active);
    let pendingStreets=null;
    function current(){
        const m=allowed()?sample(api.LongMap()):null;
        // installJourney runs before Browser.Start. Bind the planner only
        // after a real world map exists, including deferred point updates.
        if(m&&pendingStreets){api.LongStreets?.(pendingStreets);pendingStreets=null}
        return m;
    }
    const byId=new Map();
    const beside=(p,m)=>dist(m,p)<=1||nearCity(p,m);
    let list=[],guideId=null,trial=null,run=null,busy=false,dirty=true,layout=null;
    let previous='',lastLayout=0,frame,held=null,eDown=false,lastAction=0;
    const refresh=()=>{dirty=true};
    function setPoints(values){
        byId.clear();
        for(const v of values||[]){
            if(!v||v.id==null||v.revealed===false)continue;
            const id=String(v.id),original=!!v.original;
            const scene=original?Number(v.scene??id.replace(/^s/i,'')):-1;
            if(original&&(!Number.isInteger(scene)||scene<0||scene>83))continue;
            if(!original&&!outdoors(v.x,v.y))continue;
            byId.set(id,{...v,id,original,scene,name:String(v.name??v.title??id),raw:v});
        }
        list=[...byId.values()];
        pendingStreets=streets(list);
        if(trial&&!byId.has(trial.id))release(true);
        previous='';ui.clear();refresh();
    }
    function guide(id){
        guideId=id==null?null:String(id);
        refresh();
        return guideId===null||byId.has(guideId);
    }
    function locate(p,m){
        if(!p?.original)return p;
        if(p.doorRun!==m.run){
            const d=api.LongDoor?.(p.scene)||[];
            p.doors=[[d[0],d[1]],[d[2],d[3]]].filter(q=>outdoors(...q)).map(([x,y])=>({x,y}));
            if(p.doors.length===0&&outdoors(p.x,p.y))p.doors.push({x:p.x,y:p.y});
            p.doorRun=m.run;
        }
        if(!p.doors.length)return null;
        const nearest=p.doors.reduce((a,b)=>dist(m,a)<=dist(m,b)?a:b);
        return {...p,...nearest};
    }
    function release(stop=false,m=null){
        const a=trial;
        if(!a)return;
        trial=null;
        if(a.mode==='plan')api.LongForget?.();
        else if(stop){
            const q=m||current();
            if(q?.run===a.run&&q.route&&q.tx===a.tx&&q.ty===a.ty)api.CancelWalk();
        }
        refresh();
    }
    function advance(m){
        if(!trial)return;
        const a=trial;
        if(m?.closed&&a.scene<0){release(true,m);return}
        if(!m||m.run!==a.run){release();return}
        if(a.mode==='walk'){
            if(!m.route||m.tx!==a.tx||m.ty!==a.ty)release();
            return;
        }
        if((m.x!==a.sx||m.y!==a.sy)&&a.started){
            release();return;
        }
        if(!m.ready)return;
        if(!a.started){a.sx=m.x;a.sy=m.y;a.started=true}
        const r=api.LongWalk(a.x,a.y,a.scene);
        if(r===0||r===3)return;
        if(r===1){
            const live=current();
            if(live?.route){
                a.tx=live.tx;a.ty=live.ty;a.mode='walk';refresh();return;
            }
        }
        if(r===-1)ui.notify('此处暂时走不到，试试沿岸绕行或乘船。');
        else if(r===-2)ui.notify('此处无法落脚，请重新选路。');
        release();
    }
    function walkTo(id,side=-1){
        const m=current();
        if(!m)return false;
        const p=locate(byId.get(String(id)),m);
        if(!p||(!p.original&&m.closed)||!outdoors(p.x,p.y))return false;
        if(trial?.id===p.id)return true;
        release(false,m);
        // A clicked gate has a precise approach tile. The atlas and journal
        // still use the original coordinates carried by the place record.
        const g=parcel(p)?.mouths[side];
        const goal=g?{x:Math.floor(g.x),y:Math.floor(g.y)}:p;
        if(dist(m,goal)<=Number(p.original)&&!m.boat&&m.free)return true;
        trial={id:p.id,x:goal.x,y:goal.y,scene:p.scene,sx:m.x,sy:m.y,run:m.run,mode:'plan',started:false};
        ui.notify('');refresh();
        advance(m);
        return !!trial;
    }
    function readyPoint(m){
        if(!m||m.boat||m.closed)return null;
        return list.find(p=>!p.original&&p.x===m.x&&p.y===m.y)||
            list.find(p=>!p.original&&dist(m,p)===1)||
            list.find(p=>nearCity(p,m));
    }
    function arrive(p,m){
        if(!p||p.original||busy||!m||m.closed||m.boat||!beside(p,m))return false;
        if(!m.free){
            if(m.route)api.CancelWalk();
            release();
            ui.notify('停稳后再进入'+p.name+'。');
            return true;
        }
        const state=getState?.();
        if(state&&(state.kind!=='world'||!state.free||state.x!==m.x||state.y!==m.y||
            state.run!=null&&state.run!==m.run)){
            ui.notify('等脚步停稳，再点入口。');return true;
        }
        release();busy=true;ui.root.hidden=true;
        // Do not carry a click or a key through into the next region.
        Promise.resolve().then(()=>enter(p.raw)).catch(e=>{
            console.error('无法打开'+p.name,e);
            if(!signal.aborted)ui.notify('暂时无法进入'+p.name+'。');
        }).finally(()=>{busy=false;refresh()});
        return true;
    }
    function choose(id,wasNear,side){
        const m=current();
        if(!m)return;
        const p=locate(byId.get(id),m);
        if(!p||(m.closed&&!p.original))return;
        if(trial?.id===id){
            release(true,m);
            ui.notify('已停止赶路。');return;
        }
        if(wasNear&&!p.original&&beside(p,m)&&!m.boat){arrive(p,m);return}
        if(!wasNear&&beside(p,m)&&!m.boat&&!p.original){
            if(m.route)api.CancelWalk();
            return;
        }
        walkTo(id,side);
    }
    function eventPost(e){
        const path=e.composedPath();
        return path.includes(ui.root)&&path.find(n=>n.tagName==='BUTTON'&&n.dataset?.id);
    }
    const block=e=>{e.preventDefault();e.stopImmediatePropagation()};
    listen(ui.sh,'pointerdown',e=>{
        const b=eventPost(e);
        if(!b||b.disabled||e.button!==0||!e.isPrimary)return;
        const m=current(),p=byId.get(b.dataset.id);
        if(!m||!p||(m.closed&&!p.original))return;
        block(e);b.setPointerCapture(e.pointerId);
        // A long touch begun on the last stride is not consent to enter
        // the region, even if its caption switches before the release.
        held={key:e.pointerId,id:p.id,side:b.dataset.gate,x:e.clientX,y:e.clientY,run:m.run,sx:m.x,sy:m.y,
            near:m.free&&!p.original&&beside(p,m)&&!m.boat,
            type:e.pointerType,wasTrip:trial?.id===p.id};
    });
    listen(ui.sh,'pointerup',e=>{
        if(!held||held.key!==e.pointerId)return;
        const h=held;held=null;block(e);
        const m=current();
        if(Math.hypot(e.clientX-h.x,e.clientY-h.y)>(h.type==='mouse'?9:19)||m?.run!==h.run)return;
        if(h.near&&(m.x!==h.sx||m.y!==h.sy)&&!h.wasTrip)return;
        if(h.wasTrip&&trial?.id!==h.id)return;
        const t=performance.now();
        if(t-lastAction<210)return;
        lastAction=t;
        choose(h.id,h.near,h.side);
    });
    for(const ev of ['pointercancel','lostpointercapture'])listen(ui.sh,ev,e=>{
        if(held?.key===e.pointerId)held=null;
    });
    listen(ui.sh,'click',e=>{
        const b=eventPost(e);
        if(!b)return;
        block(e);
        if(e.detail===0)choose(b.dataset.id,b.dataset.state==='near',b.dataset.gate);
    });
    listen(ui.sh,'contextmenu',block);
    listen(window,'pointerdown',e=>{
        if(e.composedPath().includes(ui.root))return;
        if(trial?.mode==='plan')release();
    },true);
    function shortcut(){
        const m=current();
        const p=readyPoint(m);
        if(p&&m.free)return arrive(p,m);
        return false;
    }
    listen(window,'keydown',e=>{
        if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||
            e.target?.matches?.('input,textarea,select,[contenteditable=true]'))return;
        const b=eventPost(e);
        if(b&&['Enter','NumpadEnter','Space'].includes(e.code)){
            block(e);
            if(!e.repeat&&!b.disabled)choose(b.dataset.id,b.dataset.state==='near',b.dataset.gate);
            return;
        }
        if(e.code==='KeyE'){
            if(e.repeat){if(eDown)block(e);return}
            eDown=shortcut();if(eDown)block(e);
        }else if(trial?.mode==='plan'&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD',
            'Escape','Enter','NumpadEnter','Space','KeyI','KeyB'].includes(e.code))release();
    },true);
    listen(window,'keyup',e=>{if(e.code==='KeyE'&&eDown){eDown=false;block(e)}},true);
    listen(document.getElementById('find'),'click',e=>{if(shortcut())block(e)},true);
    listen(document.querySelector('#pad .commands .okay'),'pointerdown',e=>{
        if(e.isPrimary&&e.button===0&&shortcut())block(e);
    },true);
    listen(window,'blur',()=>{held=null;eDown=false;release()});
    const resize=new ResizeObserver(refresh);
    resize.observe(canvas);resize.observe(host);
    listen(window,'resize',refresh);
    function update(now){
        const m=current();
        if(!m){
            if(!ui.root.hidden){ui.root.hidden=true;ui.notify('')}
            held=null;release();previous='';return;
        }
        if(run!==m.run){
            if(run!==null)release();
            run=m.run;refresh();
        }
        if(ui.root.hidden){ui.root.hidden=false;refresh()}
        advance(m);
        const desired=trial?.id??guideId;
        const id=m.closed&&!byId.get(desired)?.original?null:desired;
        const signature=[m.x,m.y,m.ox,m.oy,m.dx,m.dy,m.scale,m.ax,m.ay,m.flags,m.pose,m.legend,id,trial?.mode].join('|');
        if(dirty||now-lastLayout>550){layout=bounds(ui.root,canvas);lastLayout=now;dirty=true}
        if(!dirty&&signature===previous)return;
        dirty=false;previous=signature;
        const entries=[];
        for(const p of list){
            if(!p.original)entries.push(p);
            else if(p.id===id){
                const old=locate(p,m);if(old)entries.push(old);
            }
        }
        if(layout.w>0&&layout.h>0)ui.draw(entries,m,layout,id,trial?.mode);
    }
    function tick(t){
        update(t);
        if(!signal.aborted)frame=requestAnimationFrame(tick);
    }
    setPoints(points);
    frame=requestAnimationFrame(tick);
    function dispose(){
        if(signal.aborted)return;
        release(true);abort.abort();resize.disconnect();
        cancelAnimationFrame(frame);ui.dispose();
    }
    return {setPoints,guide,walkTo,refresh,dispose};
}
