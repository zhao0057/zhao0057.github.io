import {hoverMenu,swipeMenu,installMenu,syncMenu} from './menu.mjs';
import {installBattle,hoverBattle,syncBattle} from './battle.mjs';

// Convert only at the edge of the browser. Coordinates on the game side
// are always 1920 by 1080, regardless of letterboxing, zoom or DPR.
const el=id=>document.getElementById(id);
const canvas=el('game'),field=el('hero-name'),panel=el('panel'),pad=el('pad');
const controls=pad.querySelector('.arrows'),stick=el('joystick'),tag=el('verb');
const pack=el('pack'),party=el('party'),find=el('find');
const labels=['','','交谈','调查','进入','使用物品','','登船','离开'];
function point(e){
    const r=canvas.getBoundingClientRect();
    const tall=document.body.dataset.projection==='map';
    const unit=tall?r.height/1080:r.width/1920;
    return {x:tall?960+(e.clientX-r.left-r.width/2)/unit:1920*(e.clientX-r.left)/r.width,
        y:1080*(e.clientY-r.top)/r.height,px:e.clientX,py:e.clientY,unit,bounds:r};
}
const within=p=>p.x>=0&&p.y>=0&&p.x<1920&&p.y<1080&&
    p.px>=0&&p.px<innerWidth&&p.py>=0&&p.py<innerHeight;
function move(n,x,y){n.style.transform='translate3d('+x+'px,'+y+'px,0)';}
// Cardinal directions have the widest sectors. A deliberate diagonal is
// useful for a single diamond. Keep the previous sector around its edges.
export function screenAxes(x,y,prior=''){
    const ax=Math.abs(x),ay=Math.abs(y);
    if(!ax&&!ay)return [0,0,''];
    if(prior==='x'&&ay<=ax*1.35)return [Math.sign(x),0,'x'];
    if(prior==='y'&&ax<=ay*1.35)return [0,Math.sign(y),'y'];
    // The corners are intentional on a fresh push. Once committed to a
    // cardinal, drifting across 45 degrees must not add a second direction.
    if((!prior||prior==='xy')&&Math.min(ax,ay)>=Math.max(ax,ay)*(prior ? .61 : .76))
        return [Math.sign(x),Math.sign(y),'xy'];
    return ax>=ay?[Math.sign(x),0,'x']:[0,Math.sign(y),'y'];
}
export function gestures(ctx,releaseDirections=()=>{}){
    let held,thumb,cursor,zoom,hoverTime=0,stamp=-1,lastZoom=-Infinity,silent=0;
    const fingers=new Map();
    const ok=()=>ctx.active&&ctx.api&&!panel.open;
    // The second release in a double-click must not choose the slot which
    // has just appeared under the pointer. Compare physical positions so
    // the upright reader follows the same rule as the canvas.
    let lastFront;
    function repeatedFront(e,now){
        const prev=lastFront;
        return prev&&prev.kind===e.pointerType&&now-prev.time<370&&
            (prev.mode!==ctx.front||ctx.front===1||ctx.front===2)&&
            Math.hypot(prev.x-e.clientX,prev.y-e.clientY)<=(e.pointerType==='mouse'?9:19);
    }
    function frontRelease(e){
        if(!ctx.front||e.button!==0)return true;
        const now=performance.now();
        if(repeatedFront(e,now))return false;
        lastFront={kind:e.pointerType,mode:ctx.front,time:now,x:e.clientX,y:e.clientY};
        return true;
    }
    // On short screens the separate edition button appears under Back.
    // Suppress the second press before it can arm a page navigation.
    window.addEventListener('pointerdown',e=>{
        if(ctx.front===1&&e.isPrimary&&e.button===0&&e.target.closest?.('#mode-entry button')&&repeatedFront(e,performance.now())){
            e.preventDefault();
            e.stopPropagation();
        }
    },true);
    installBattle(ctx);installMenu(ctx,frontRelease);
    function frontHover(p,down=false){
        if(!ctx.api||!ctx.front)return false;
        const hot=ctx.api.FrontPoint(p?.x??-1,p?.y??-1,down);
        ctx.mark();
        return hot;
    }
    function resetHover(){
        if(ctx.front)frontHover(null);
        tag.hidden=true;canvas.style.cursor='';cursor=null;
        if(ctx.combat&&ctx.api)hoverBattle(ctx.api,-1,-1);
    }
    // A second finger often emits pointer events without a click. Keep the
    // first finger steering and let primary taps, mouse and keyboard use click.
    const pace=el('move-speed');
    let paceTouch=null,secondaryId=null;
    pace.addEventListener('pointerdown',e=>{
        if(e.pointerType!=='touch')return;
        if(e.isPrimary){secondaryId=null;return;}
        if(!ok()||!ctx.walking||paceTouch!==null)return;
        e.preventDefault();pace.setPointerCapture(e.pointerId);
        paceTouch=secondaryId=e.pointerId;
    });
    pace.addEventListener('click',e=>{
        if(e.pointerType==='touch'&&e.pointerId===secondaryId)e.stopImmediatePropagation();
    },true);
    pace.addEventListener('pointerup',e=>{
        if(e.pointerId!==paceTouch)return;
        paceTouch=null;
        if(document.elementFromPoint(e.clientX,e.clientY)===pace)pace.click();
    });
    for(const ev of ['pointercancel','lostpointercapture'])pace.addEventListener(ev,e=>{
        if(e.pointerId===paceTouch)paceTouch=null;
    });
    // A cardinal step crosses two native cells. Inspect the landing once,
    // with the normal native/extended priority. Never buffer a raw confirm.
    let landing=null;
    const drop=()=>{landing=null};
    window.addEventListener('pointerdown',drop,true);
    window.addEventListener('keydown',e=>{if(!e.repeat)drop()},true);
    function hot(n){
        if(!ok()||!ctx.walking)return;
        cancel();releaseDirections();
        const step=n===3&&ctx.api.InspectStride?.();
        if(step?.[3]>=0)landing=step;
        else ctx.api.HotAction(n);
        ctx.mark();canvas.focus({preventScroll:true});
    }
    function finishInspection(){
        if(!landing)return;
        if(!ok()||!ctx.walking||document.hidden||document.querySelector('dialog[open]'))return drop();
        const [scene,events,,target,,start]=landing;
        const step=ctx.api.InspectStride();
        if(!step.length||scene!==step[0]||events!==step[1]||step[5]<start||step[5]-start>20)return drop();
        if(step[3]===target)return;
        if(step[2]!==target)return drop();
        if(!step[4])return;
        drop();
        find.click();
    }
    for(const [node,index] of [[pack,1],[party,2],[find,3]])node.addEventListener('click',()=>hot(index));
    function hover(p){
        if(!ok()||held||thumb||!within(p))return;
        let kind=0,style='default';
        if(ctx.front)style=frontHover(p)?'pointer':'default';
        else if(ctx.walking){
            kind=ctx.cityTap?.(p)?4:ctx.api.Hover(p.x,p.y);
            style=labels[kind]?'pointer':kind===6?'not-allowed':'default';
        }else if(ctx.talk)style='pointer';
        else{
            if(ctx.combat)style=hoverBattle(ctx.api,p.x,p.y);
            if(style==='default')style=hoverMenu(ctx.api,p.x,p.y);
        }
        canvas.style.cursor=style;
        tag.hidden=!labels[kind];
        if(labels[kind]){
            tag.textContent=labels[kind];
            move(tag,Math.max(5,Math.min(p.px+16,innerWidth-105)),Math.max(6,p.py-39));
        }
    }
    function unstick(abort=true){
        if(!thumb)return;
        if(ctx.api){
            if(abort)ctx.api.CancelWalk();
            else ctx.api.WalkAxes(0,0,false);
        }
        thumb=null;stick.hidden=true;
        controls.classList.remove('moving');controls.style.removeProperty('--sx');controls.style.removeProperty('--sy');
        ctx.mark();
    }
    function steer(x,y,radius,initial=false){
        if(!thumb||!ok()||!ctx.walking)return;
        const d=Math.hypot(x,y);
        let h=0,v=0,axis='';
        if(d>=radius*(thumb.axis ? .16 : .225)){
            const key=initial&&thumb.button;
            if(key){
                h=Number(key==='ArrowRight')-Number(key==='ArrowLeft');
                v=Number(key==='ArrowDown')-Number(key==='ArrowUp');
                axis=h?'x':'y';
            }else [h,v,axis]=screenAxes(x,y,thumb.axis);
        }
        const distance=Math.min(radius,d)/(h&&v?Math.SQRT2:1);
        const vx=h*distance,vy=v*distance;
        if(thumb.fixed){
            controls.style.setProperty('--sx',vx+'px');controls.style.setProperty('--sy',vy+'px');
        }else move(stick.firstElementChild,vx,vy);
        if(thumb.h===h&&thumb.v===v)return;
        thumb.axis=axis;thumb.h=h;thumb.v=v;
        if(h||v)releaseDirections();
        ctx.api.WalkAxes(h,v,false);
        ctx.mark();
    }
    function stopScroll(){
        if(!held?.fast)return false;
        held.fast=false;
        ctx.key(-10,false);
        return true;
    }
    function cancel(){
        drop();paceTouch=null;
        stopScroll();
        unstick();
        if(held?.drag&&ctx.api)ctx.api.Steer(0,0);
        clearTimeout(held?.timer);
        held=zoom=null;fingers.clear();resetHover();
    }
    function mouseFollow(){
        if(!held||held.type!=='mouse'||!ctx.walking||!ok())return;
        const p=held.last;
        held.drag=true;
        canvas.style.cursor='grabbing';tag.hidden=true;
        releaseDirections();
        if(ctx.api.Follow)ctx.api.Follow(p.x,p.y);
        else {
            const x=p.x-960,y=p.y-573,d=Math.hypot(x,y);
            if(d<62)ctx.api.Steer(0,0);else ctx.api.Steer(x/d,y/d);
        }
        ctx.mark();
    }
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('dragstart',e=>e.preventDefault());
    canvas.addEventListener('pointerdown',e=>{
        if(!ok()||![0,2].includes(e.button))return;
        const p=point(e);
        if(ctx.naming&&e.button===0&&p.x>=505&&p.x<961&&p.y>=400&&p.y<554){
            field.focus({preventScroll:true});field.select();return;
        }
        e.preventDefault();
        if(ctx.naming)field.blur();
        canvas.focus({preventScroll:true});
        canvas.setPointerCapture(e.pointerId);
        fingers.set(e.pointerId,p);
        resetHover();
        if(fingers.size>1){
            unstick();
            stopScroll();
            clearTimeout(held?.timer);held=null;
            const [a,b]=[...fingers.values()];
            if(ctx.walking)zoom={distance:Math.hypot(a.px-b.px,a.py-b.py)};
            return;
        }
        if(zoom||thumb)return;
        held={id:e.pointerId,p,last:p,type:e.pointerType,walk:ctx.walking,mode:stamp,b:e.button,drag:false,max:0};
        if(ctx.walking&&e.button===0){
            held.city=ctx.cityTap?.(p);
            if(!held.city)held.pin=ctx.api.PinMapTap?.(p.x,p.y,e.pointerType!=='mouse');
        }
        // Releasing a long press at the final wait must not also dismiss it.
        if(e.button===0&&document.body.dataset.reel==='scroll'){
            held.fast=true;
            ctx.key(-10,true);
            return;
        }
        if(e.button===0&&ctx.front){
            held.button=frontHover(p,true);
            canvas.style.cursor=held.button?'pointer':'default';
        }
        if(ctx.walking&&e.button===0&&e.pointerType==='mouse')held.timer=setTimeout(mouseFollow,245);
    });
    function wheel(dir){
        const t=performance.now();
        if(t-lastZoom<(ctx.walking?145:85))return;
        lastZoom=t;
        resetHover();ctx.key(dir>0?-12:-13,true);
    }
    canvas.addEventListener('wheel',e=>{
        if(!ok()||!e.deltaY)return;
        // Wheel paging may put a different item under an unmoved cursor.
        // A captured release must not activate that new item.
        if(held&&!held.drag&&!held.fast&&!ctx.walking&&!ctx.talk)held=null;
        e.preventDefault();wheel(-e.deltaY);
    },{passive:false});
    canvas.addEventListener('pointermove',e=>{
        if(!ok())return;
        const p=point(e);
        if(fingers.has(e.pointerId))fingers.set(e.pointerId,p);
        if(zoom&&fingers.size>=2){
            const [a,b]=[...fingers.values()];
            const d=Math.hypot(a.px-b.px,a.py-b.py);
            if(zoom.distance>20&&Math.abs(Math.log(d/zoom.distance))>.215){
                wheel(d-zoom.distance);
                zoom.distance=d;
            }
            return;
        }
        if(!held||e.pointerId!==held.id){
            if(e.pointerType==='mouse'){
                cursor=p;hoverTime=0;
                if(ctx.front){hover(p);hoverTime=Infinity;}
            }
            return;
        }
        const v=held;
        v.last=p;
        const x=p.px-v.p.px,y=p.py-v.p.py,d=Math.hypot(x,y);
        v.max=Math.max(v.max,d);
        if(ctx.front&&v.b===0&&v.max>(v.type==='mouse'?7:12))frontHover(null);
        if(v.b!==0||!v.walk||!ctx.walking)return;
        if(v.type==='mouse'){if(d>6||v.drag)mouseFollow();return;}
        if(!v.drag&&d>11){
            v.drag=true;thumb={id:e.pointerId,fixed:false};
            stick.hidden=false;
            move(stick,v.p.px,v.p.py);
        }
        if(v.drag)steer(x,y,36);
    });
    function release(e,cancelled=false){
        fingers.delete(e.pointerId);
        if(!fingers.size)zoom=null;
        if(!held||held.id!==e.pointerId)return;
        if(stopScroll()){held=null;return;}
        const v=held;held=null;
        clearTimeout(v.timer);
        const p=point(e);
        if(v.drag){
            if(thumb)unstick(cancelled);
            else if(ctx.api)ctx.api.Steer(0,0);
            ctx.mark();resetHover();return;
        }
        if(!v.walk||v.city){
            // A stationary finger can point to a different command or cell
            // after a resize. Reuse the normal cancelled-release cleanup.
            const a=v.p.bounds,b=p.bounds;
            if(Math.max(Math.abs(a.left-b.left),Math.abs(a.top-b.top),
                Math.abs(a.width-b.width),Math.abs(a.height-b.height))>1)cancelled=true;
        }
        if(ctx.front){
            const target=frontHover(!cancelled&&v.mode===stamp&&within(p)?p:null);
            if(v.type!=='mouse')frontHover(null);
            if(v.b===0&&(!v.button||v.button!==target))return;
        }
        if(!ok()||cancelled||!within(p)||v.mode!==stamp)return;
        const moved=Math.max(v.max,Math.hypot(v.p.px-p.px,v.p.py-p.py))>(v.type==='mouse'?7:12);
        if(moved){
            if(!ctx.walking&&!ctx.talk&&swipeMenu(ctx.api,v.p.x,v.p.y,p.x,p.y))ctx.mark();
            return;
        }
        // A short movement into a neighbouring menu control is not a tap.
        if(v.b===0&&!ctx.front&&!ctx.walking&&!ctx.talk&&(v.p.x!==p.x||v.p.y!==p.y)&&
           ctx.api.MenuCrossed?.(v.p.x,v.p.y,p.x,p.y))return;
        if(ctx.front&&!frontRelease(e))return;
        if(ctx.walking&&v.city){releaseDirections();v.city();ctx.mark();return}
        let hit=p;
        if(v.pin){
            const xy=ctx.api.LocateMapTap();
            if(xy.length!==2)return;
            const px=p.px+(xy[0]-p.x)*p.unit,py=p.py+(xy[1]-p.y)*p.unit;
            if(document.elementFromPoint(px,py)!==canvas)return;
            hit={x:xy[0],y:xy[1]};
        }
        if(ctx.walking&&v.b===0)releaseDirections();
        if(v.type!=='mouse'&&ctx.walking&&v.b===0)ctx.pointer(hit.x,hit.y,1);
        else ctx.pointer(hit.x,hit.y,v.b);
        if(ctx.naming)field.value=ctx.api.Name();
        // Do not transfer a click's position to the newly opened page.
        // A real mouse move before its first animation frame must survive.
        if(v.type==='mouse'&&!ctx.front){cursor=p;hoverTime=0;}
    }
    canvas.addEventListener('pointerup',e=>release(e));
    for(const ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>release(e,true));
    canvas.addEventListener('pointerleave',()=>{if(!held)resetHover();});
    window.addEventListener('keydown',e=>{
        if(!ctx.front||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
        lastFront=null;
        // Capture the current selection before resetting hover for keyboard
        // navigation. The next real mouse move opts back into pointing.
        if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD',
            'Enter','NumpadEnter','Escape','Space','Tab','F1','F2','F3','F4','F11'].includes(e.code)){
            cursor=null;canvas.style.cursor='';
        }
    });
    // A locked edition can rotate without a layout switch. The old stick's
    // origin is now off target. Normal address bar resizing keeps it valid.
    let portrait=innerHeight>innerWidth;
    window.addEventListener('resize',()=>{
        const next=innerHeight>innerWidth;
        if(ctx.walking&&portrait!==next)cancel();
        else resetHover();
        portrait=next;
    });
    field.addEventListener('pointerenter',resetHover);
    // Press a cardinal point for one step, hold or drag for continuous travel.
    controls.addEventListener('pointerdown',e=>{
        if(!ok()||!ctx.walking||e.button!==0)return;
        // Consume extra touches before they reach the regular arrow buttons.
        e.preventDefault();e.stopPropagation();
        if(thumb||zoom)return;
        // A pending map tap must not steer or issue a route after takeover.
        if(held)cancel();
        controls.setPointerCapture(e.pointerId);
        const r=controls.getBoundingClientRect();
        thumb={id:e.pointerId,fixed:true,x:r.left+r.width/2,y:r.top+r.height/2,r:r.width*.325,
            button:e.target.closest('button')?.dataset?.key};
        controls.classList.add('moving');
        steer(e.clientX-thumb.x,e.clientY-thumb.y,thumb.r,true);
    },true);
    controls.addEventListener('pointermove',e=>{
        if(thumb?.fixed&&thumb.id===e.pointerId)steer(e.clientX-thumb.x,e.clientY-thumb.y,thumb.r);
    });
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])controls.addEventListener(ev,e=>{
        if(thumb?.fixed&&thumb.id===e.pointerId)unstick(ev!=='pointerup');
    });
    function sync(flags,now,padOn){
        const mapMask=0xff0000;
        const next=flags&(2|4|8|16|32|128|0xf00|0x4000|mapMask);
        if(stamp!==next){
            // A press on the previous map must not become a click or
            // restart mouse-follow when exploration becomes active again.
            if(stamp>=0&&(stamp&16)&&(!(next&16)||((stamp^next)&mapMask)))cancel();
            stamp=next;
            if(!ctx.walking){if(thumb)unstick();if(held?.timer)clearTimeout(held.timer);}
            if(tag.hidden===false)tag.hidden=true;
            pad.style.display=flags&0x4000?'none':'';
            document.body.classList.toggle('explore',ctx.walking);
            document.body.classList.toggle('speaking',ctx.talk);
            document.body.classList.toggle('duel',ctx.combat);
            pad.querySelector('.back').textContent=ctx.walking?'菜单':'返';
            pad.querySelector('.back').setAttribute('aria-label',ctx.walking?'游戏菜单':'返回或否');
            pad.querySelector('.okay').textContent=ctx.walking?'调查':'定';
            pad.querySelector('.okay').setAttribute('aria-label',ctx.walking?'调查面前':'确认或是');
            document.body.classList.toggle('launch',!!ctx.front);
            if(cursor)hoverTime=0;
            else canvas.style.cursor='';
            if(flags&8){cancel();document.body.classList.remove('pad-on');}
        }
        syncMenu(flags,padOn);
        syncBattle(ctx.combat&&!(flags&8),padOn);
        if(cursor&&!held&&now>=hoverTime){hoverTime=ctx.front?Infinity:now+85;hover(cursor);}
        if(held?.drag&&held.type==='mouse'&&now>=silent){silent=now+42;mouseFollow();}
    }
    return {sync,cancel,hot,resetHover,finishInspection};
}
