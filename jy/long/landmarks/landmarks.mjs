import {sample,bounds,outdoors,dist} from './projection.mjs';
import {nearCity,streets,parcel,threshold} from './parcels.mjs';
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
    let previous='',lastLayout=0,frame,held=null,lastAction=null,lastCell=null;
    const entryKeys=new Set(['KeyE','KeyF','Enter','NumpadEnter','Space']),pressed=new Set();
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
        previous='';lastCell=null;ui.clear();refresh();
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
        if(a.mode==='gate'){
            if(a.x!==m.x||a.y!==m.y||m.route||m.boat){release();return}
            if(m.free&&!held)arrive(byId.get(a.id),m);
            return;
        }
        if(a.mode==='walk'){
            if(m.route){
                if(m.tx!==a.tx||m.ty!==a.ty)release();
            }else if(a.enter&&m.x===a.tx&&m.y===a.ty&&!m.boat){
                settle(byId.get(a.id),m);
            }else release();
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
        if(r===2&&a.enter){settle(byId.get(a.id),m);return}
        if(r===-1)ui.notify('此处暂时走不到，试试沿岸绕行或乘船。');
        else if(r===-2)ui.notify('此处无法落脚，请重新选路。');
        release();
    }
    function walkTo(id,side=-1,enterOnArrival=false){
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
        if(dist(m,goal)<=Number(p.original)&&!m.boat&&m.free)return !enterOnArrival||p.original||arrive(p,m);
        trial={id:p.id,x:goal.x,y:goal.y,scene:p.scene,sx:m.x,sy:m.y,run:m.run,mode:'plan',started:false,
            enter:enterOnArrival&&!p.original};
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
    function settle(p,m){
        release();
        if(!p||p.original||m.boat||m.closed||!beside(p,m))return;
        if(m.moving)api.CancelWalk();
        // The avatar reaches the last cell a few ticks before input becomes
        // available. Keep the same intent, tied to this cell and run only.
        trial={id:p.id,mode:'gate',x:m.x,y:m.y,run:m.run,scene:-1};
        if(m.free&&!held)arrive(p,m);
    }
    function arrive(p,m){
        if(!p||p.original||busy||!m||m.closed||m.boat||!beside(p,m))return false;
        if(!m.free)return false;
        const state=getState?.();
        if(state&&(state.kind!=='world'||!state.free||state.x!==m.x||state.y!==m.y||
            state.run!=null&&state.run!==m.run)){
            release();return false;
        }
        release();busy=true;ui.root.hidden=true;
        // Do not carry a click or a key through into the next region.
        Promise.resolve().then(()=>enter(p.raw)).catch(e=>{
            console.error('无法打开'+p.name,e);
            if(!signal.aborted)ui.notify('暂时无法进入'+p.name+'。');
        }).finally(()=>{busy=false;refresh()});
        return true;
    }
    function choose(id,side){
        const m=current();
        if(!m)return;
        const p=locate(byId.get(id),m);
        if(!p||(m.closed&&!p.original))return;
        if(trial?.id===id){
            release(true,m);
            ui.notify('已停止赶路。');return;
        }
        if(!p.original&&beside(p,m)&&!m.boat){settle(p,m);return}
        walkTo(id,side,true);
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
        // Remember the pressed gate so releasing on a reflowed label cannot
        // enter another region.
        held={key:e.pointerId,id:p.id,side:b.dataset.gate,x:e.clientX,y:e.clientY,run:m.run,sx:m.x,sy:m.y,
            near:m.free&&!p.original&&beside(p,m)&&!m.boat,
            type:e.pointerType,wasTrip:trial?.id===p.id};
    });
    const wandered=(e,h)=>Math.hypot(e.clientX-h.x,e.clientY-h.y)>(h.type==='mouse'?9:19);
    listen(ui.sh,'pointermove',e=>{
        if(held?.key===e.pointerId&&wandered(e,held))held.dragged=true;
    });
    listen(ui.sh,'pointerup',e=>{
        if(!held||held.key!==e.pointerId)return;
        const h=held;held=null;block(e);
        const m=current();
        if(h.dragged||wandered(e,h)||m?.run!==h.run)return;
        if(h.near&&(m.x!==h.sx||m.y!==h.sy)&&!h.wasTrip)return;
        if(h.wasTrip&&trial?.id!==h.id)return;
        const t=performance.now();
        if(lastAction?.id===h.id&&lastAction.run===h.run&&t-lastAction.t<210)return;
        lastAction={t,id:h.id,run:h.run};
        choose(h.id,h.side);
    });
    for(const ev of ['pointercancel','lostpointercapture'])listen(ui.sh,ev,e=>{
        if(held?.key===e.pointerId)held=null;
    });
    listen(ui.sh,'click',e=>{
        const b=eventPost(e);
        if(!b)return;
        block(e);
        if(e.detail===0)choose(b.dataset.id,b.dataset.gate);
    });
    listen(ui.sh,'contextmenu',e=>{
        block(e);held=null;
        if(trial){release(true);ui.notify('已停止赶路。')}
    });
    listen(window,'pointerdown',e=>{
        if(e.composedPath().includes(ui.root))return;
        if(trial&&e.target!==document.getElementById('move-speed'))release();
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
            if(!e.repeat&&!b.disabled)choose(b.dataset.id,b.dataset.gate);
            return;
        }
        // The same action keys work at the town gate and inside it. Keep
        // native dialog, form and toolbar activation when those have focus.
        if(entryKeys.has(e.code)&&!e.target?.closest?.('button,a,dialog,[role="button"]')){
            if(e.repeat){if(pressed.has(e.code))block(e);return}
            if(shortcut()){pressed.add(e.code);block(e);return}
        }
        if(trial&&!e.repeat&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD',
            'Escape','Enter','NumpadEnter','Space','KeyI','KeyB'].includes(e.code))release();
    },true);
    listen(window,'keyup',e=>{if(pressed.delete(e.code))block(e)},true);
    listen(document.getElementById('find'),'click',e=>{if(shortcut())block(e)},true);
    listen(document.querySelector('#pad .commands .okay'),'pointerdown',e=>{
        if(e.isPrimary&&e.button===0&&shortcut())block(e);
    },true);
    listen(window,'blur',()=>{held=null;pressed.clear();release()});
    const resize=new ResizeObserver(refresh);
    resize.observe(canvas);resize.observe(host);
    listen(window,'resize',refresh);
    function update(now){
        const m=current();
        if(!m){
            if(!ui.root.hidden){ui.root.hidden=true;ui.notify('')}
            held=null;lastCell=null;release();previous='';return;
        }
        if(run!==m.run){
            if(run!==null)release();
            run=m.run;refresh();
        }
        if(ui.root.hidden){ui.root.hidden=false;refresh()}
        const from=lastCell;lastCell=m;
        if(trial)advance(m);
        else if(from&&from.run===m.run&&!held&&!m.closed&&!m.boat&&!m.route){
            const step=dist(from,m);
            let gate;
            if(step===1&&(!from.route||from.tx===m.x&&from.ty===m.y))
                gate=list.find(p=>threshold(p,m,from.route?null:from)&&!threshold(p,from));
            else if(!step&&from.knock!==m.knock)
                gate=list.find(p=>parcel(p)&&threshold(p,m));
            if(gate)settle(gate,m);
        }
        if(busy)return;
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
    function cityTap(pointer){
        if(!allowed())return;
        const target=ui.cityAt(pointer);
        if(!target)return;
        // Remember the building at press time. The camera may have moved
        // by the time the native gesture recognizer accepts the release.
        return ()=>{
            const m=current();
            if(m&&m.run===target.run&&!m.closed&&!m.boat)choose(target.id,target.side);
        };
    }
    return {setPoints,guide,walkTo,refresh,dispose,cityTap};
}
