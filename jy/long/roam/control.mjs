import {at,clamp,copy,distance} from './terrain.mjs';
const axes={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
const hotkeys={Space:'act',Enter:'act',NumpadEnter:'act',KeyE:'act',KeyF:'act',KeyH:'guide',KeyJ:'notes',KeyM:'notes',KeyC:'mode',Escape:'leave'};

export function controls(hud,signal,reset){
    const {main,canvas,stick,knob}=hud;
    const held=new Set(),overtaken=new Set();
    // The last explicit input owns the route. OS repeats of keys still
    // physically down before a town click must not cancel that click.
    function takePointer(){
        if(hud.pointerSteering)for(const code of held)overtaken.add(code);
    }
    let stickID=null,stickAxis=at(0,0),grab=null;
    const touches=new Map();
    let pinch=null;
    const on=(el,type,fn,extra={})=>el.addEventListener(type,fn,{signal,...extra});
    function point(e){
        const box=canvas.getBoundingClientRect();
        return at(e.clientX-box.left,e.clientY-box.top);
    }
    function recenter(){
        hud.scene?.refocus();
    }
    function dropGrab(){
        clearTimeout(grab?.timer);
        if(grab?.steer)canvas.style.cursor='';
        grab=null;
    }
    // Same gesture as the native map: a short press commits the object or
    // ground picked on down. A held mouse follows the cursor from the feet.
    // Touch drags are relative to the finger's origin, like the roaming stick.
    function steer(start){
        if(grab!==start||start.steer||hud.g.frozen||pinch)return;
        takePointer();held.clear();hud.g.cancel();recenter();
        start.drag=start.steer=true;
        canvas.style.cursor='grabbing';
    }
    function release(){
        held.clear();stickID=null;stickAxis=at(0,0);dropGrab();
        touches.clear();pinch=null;
        knob.style.transform='';
    }
    function command(name,q){
        const g=hud.g;
        if(!g||g.result||g.arrival||g.spotted)return;
        if(g.fieldVisit){
            if(name==='leave'){release();g.complete('back');return}
            if(g.open){release();g.dismiss();return}
            if(name==='notes')name='guide';
            if(name==='guide'&&g.lightUntil>g.now){g.lightUntil=-1;g.guide=[];return}
            if(name==='mode')return;
        }
        if(g.inline){
            const note=g.open.site;
            release();g.dismiss();
            if(name==='close'||name==='site'&&q===note)return;
            if(name==='proceed')name='act';
        }
        if(g.open){
            if(name==='back'&&g.open.kind==='leave')g.complete('back');
            else if(name==='proceed'&&g.open.kind==='read'){
                release();g.dismiss();recenter();
                if(q)g.select(q);
                else{
                    if(g.kind==='stealth')g.crouch=true;
                    if(g.kind==='escort')g.together=true;
                    g.actionKey();
                }
            }
            else if(name==='restart'&&g.open.kind==='retry'){release();reset();return}
            else if(name==='retry')g.panel('retry');
            else if(name==='guide'){g.dismiss();g.hint();recenter()}
            else if(name==='close'||name==='leave'||name==='act')g.dismiss();
            return;
        }
        switch(name){
            case 'notes':case 'leave':g.panel(name);break;
            case 'guide':recenter();g.hint();break;
            case 'focus':recenter();break;
            case 'act':release();recenter();g.actionKey();break;
            case 'site':
                takePointer();release();recenter();
                if(q.role==='probe')g.hint(true);
                else g.select(q);
                break;
            case 'mode':
                if(g.guards.length){g.crouch=!g.crouch;g.note(g.crouch?'放轻脚步，不易暴露。':'恢复快行。',1.4)}
                else if(g.ally){g.together=!g.together;g.note(g.together?'放慢脚步，一同行走。':'恢复快行。',1.4)}
                break;
        }
        if(g.open)release();
    }
    hud.command=command;
    on(window,'keydown',e=>{
        if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||!hud.host.isConnected)return;
        const code=e.code||e.key,g=hud.g;
        if(!g)return;
        if(g.open&&!g.inline&&code==='Tab'){
            const buttons=Array.from(hud.actions.children);
            const i=buttons.indexOf(hud.dom.activeElement);
            buttons[(i+buttons.length+(e.shiftKey?-1:1))%buttons.length]?.focus({preventScroll:true});
            e.preventDefault();e.stopPropagation();return;
        }
        if(!axes[code]&&!hotkeys[code])return;
        e.preventDefault();e.stopPropagation();
        if(g.inline){
            if(e.repeat)return;
            if(code==='Escape'){command('close');return}
            if(axes[code])g.dismiss();
            else{
                const focus=hud.dom.activeElement;
                if(code==='Enter'&&focus?.tagName==='BUTTON'&&focus.matches(':focus-visible'))focus.click();
                else command(hotkeys[code]);
                return;
            }
        }else if(g.open){
            if(e.repeat)return;
            if(code==='Escape'){command('close');return}
            if(code==='ArrowDown'||code==='ArrowUp')hud.body.scrollBy(0,code==='ArrowDown'?61:-61);
            if(code==='Enter'||code==='NumpadEnter'||code==='Space'||code==='KeyE'||code==='KeyF'){
                if(hud.body.scrollHeight-hud.body.clientHeight-hud.body.scrollTop>6&&g.open.kind==='read'){
                    hud.body.scrollBy(0,hud.body.clientHeight*.76);return;
                }
                const choice=hud.dom.activeElement;
                command(choice?.dataset?.press||'close',hud.hit.get(choice));
            }
            return;
        }
        if(axes[code]){
            if(overtaken.has(code)){
                if(e.repeat)return;
                overtaken.delete(code);
            }
            // Doors and dismissed town sheets briefly suspend advance().
            // Remember a held direction during that interval, but leave the
            // actual movement to the simulation. A room swap clears held,
            // so the next OS repeat can resume a still-depressed key.
            if(stickID!==null||held.has(code)||g.result||g.arrival||g.spotted)return;
            if(g.frozen&&!(g.now<g.lock))return;
            dropGrab();held.add(code);
            g.cancel();recenter();
        }else{
            if(g.frozen||e.repeat)return;
            const focused=hud.dom.activeElement;
            if(code==='Enter'&&focused?.tagName==='BUTTON'&&focused.matches(':focus-visible'))focused.click();
            else command(hotkeys[code]);
        }
    },{capture:true});
    on(window,'keyup',e=>{
        const code=e.code||e.key;
        overtaken.delete(code);
        if(held.delete(code)||hotkeys[code]||axes[code]){e.preventDefault();e.stopPropagation()}
    },{capture:true});
    on(window,'blur',release);
    on(document,'visibilitychange',release);
    const stickMove=e=>{
        const box=stick.getBoundingClientRect();
        const dx=e.clientX-box.x-box.width/2,dy=e.clientY-box.y-box.height/2;
        const len=Math.hypot(dx,dy)||1;
        const radius=box.width*.31,power=clamp((len/radius-.13)/.69,0,1);
        stickAxis=at(dx/len*power,dy/len*power);
        knob.style.transform='translate('+(dx/len*radius*power)+'px,'+(dy/len*radius*power)+'px)';
    };
    on(stick,'pointerdown',e=>{
        if(stickID!==null||e.button!==0)return;
        if(hud.g.inline)hud.g.dismiss();
        if(hud.g.frozen)return;
        e.preventDefault();stick.setPointerCapture(e.pointerId);stickID=e.pointerId;
        takePointer();recenter();held.clear();touches.clear();pinch=null;dropGrab();hud.g.cancel();stickMove(e);
    });
    on(stick,'pointermove',e=>{if(e.pointerId===stickID)stickMove(e)});
    function stopStick(e){if(e.pointerId===stickID){stickID=null;stickAxis=at(0,0);knob.style.transform=''}}
    for(const kind of ['pointercancel','pointerup','lostpointercapture'])on(stick,kind,stopStick);
    // Mirror native Pointer(...,2). Use one event for the entire town,
    // including labels and the map, so a cancelled route can't also open
    // the menu on the same right click.
    on(main,'contextmenu',e=>{
        e.preventDefault();
        const g=hud.g;
        if(!hud.pointerSteering||!g.natural||e.pointerType==='touch')return;
        e.stopPropagation();
        if(g.open){release();g.dismiss();return}
        if(g.frozen)return;
        const busy=g.path.length||g.pending||grab||stickID!==null||held.size;
        release();g.cancel();recenter();
        if(!busy)hud.run('team');
    });
    on(canvas,'pointerdown',e=>{
        if(hud.g.fieldVisit&&hud.g.open&&e.button===0){e.preventDefault();command('close');return}
        if(hud.g.frozen&&!hud.g.inline||stickID!==null)return;
        e.preventDefault();
        const follow=hud.pointerSteering&&hud.g.natural;
        if(e.button===2){if(!follow){dropGrab();hud.g.cancel();recenter()}return}
        const pan=follow&&e.button===1;
        if(e.button!==0&&!pan)return;
        main.focus({preventScroll:true});
        const p=point(e);
        canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,p);
        if(touches.size>1){
            const [a,b]=touches.values();
            pinch={span:Math.max(14,distance(a,b)),zoom:hud.scene.zoom};
            dropGrab();return;
        }
        const start=grab={id:e.pointerId,origin:p,last:p,pan:copy(hud.scene.pan),selection:hud.scene.pick(p.x,p.y),
            mouse:e.pointerType==='mouse',follow:follow&&!pan,drag:pan};
        if(start.follow&&start.mouse)start.timer=setTimeout(()=>steer(start),245);
    });
    on(canvas,'pointermove',e=>{
        if(hud.g.fieldVisit&&!touches.has(e.pointerId)&&e.pointerType==='mouse'){
            const p=point(e);
            const hit=hud.scene.pick(p.x,p.y);
            hud.scene.hover=hit.q;
            canvas.style.cursor=hit.q?'pointer':'default';
        }
        if(!touches.has(e.pointerId))return;
        const p=point(e);touches.set(e.pointerId,p);
        if(pinch&&touches.size>=2){
            const [a,b]=touches.values();
            hud.scene.magnify(pinch.zoom*distance(a,b)/pinch.span,at((a.x+b.x)*.5,(a.y+b.y)*.5));
            return;
        }
        if(!grab||grab.id!==e.pointerId)return;
        if(grab.follow){
            grab.last=p;
            if(!grab.drag&&distance(grab.origin,p)>(grab.mouse?6:11))steer(grab);
            return;
        }
        if(!grab.drag&&distance(grab.origin,p)>8){
            // A second drag can catch a smoothly returning camera.
            if(hud.pointerSteering)grab.pan=copy(hud.scene.pan);
            grab.drag=true;
        }
        if(grab.drag)hud.scene.drag(p.x-grab.origin.x,p.y-grab.origin.y,grab.pan);
        grab.last=p;
    });
    on(canvas,'pointerleave',()=>{if(hud.g.fieldVisit)hud.scene.hover=null});
    function end(e){
        touches.delete(e.pointerId);
        if(touches.size===0)pinch=null;
        if(grab?.id!==e.pointerId)return;
        const start=grab;dropGrab();
        if(e.type!=='pointerup'||start.drag||hud.g.frozen&&!hud.g.inline)return;
        const p=point(e),size=hud.scene.size;
        if(p.x<0||p.y<0||p.x>=size.x||p.y>=size.y||distance(start.origin,p)>(start.follow?(start.mouse?7:12):10))return;
        const hit=start.selection;
        takePointer();release();
        if(hit.q)command('site',hit.q);
        else{
            if(hud.g.inline)hud.g.dismiss();
            hud.g.go(hit.world);
        }
        recenter();
    }
    for(const kind of ['pointerup','pointercancel','lostpointercapture'])on(canvas,kind,end);
    on(canvas,'wheel',e=>{
        if(hud.g.frozen&&!hud.g.inline)return;
        e.preventDefault();hud.scene.magnify(hud.scene.zoom*Math.exp(-clamp(e.deltaY,-200,200)*.00125),point(e));
    },{passive:false});
    return {
        release,
        sample(){
            if(stickID!==null)return stickAxis;
            if(grab?.steer){
                const anchor=grab.mouse?hud.scene.screen(hud.g.hero):grab.origin;
                const x=grab.last.x-anchor.x,y=grab.last.y-anchor.y,d=Math.hypot(x,y);
                if(d<(grab.mouse?hud.scene.tile*.3:6))return at(0,0);
                const power=grab.mouse?1:Math.min(1,(d-6)/26);
                return at(x/d*power,y/d*power);
            }
            let l=0,r=0,u=0,d=0;
            for(const code of held){
                const [x,y]=axes[code];
                if(x<0)l=1;if(x>0)r=1;if(y<0)u=1;if(y>0)d=1;
            }
            return at(r-l,d-u);
        }
    };
}
