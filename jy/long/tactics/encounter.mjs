import {retryCount} from './balance.mjs';
import {Tableau} from './tableau.mjs';
import {html,display,panel} from './hud.mjs';
import {create,act,move,undo,basic,guard,defendTogether,forecast,reinforcements,living,waiting,unitAt,routes,options,inRange,
    cells,at,col,row,dist,COLS,ROWS,clamp} from './field.mjs';

const axes={
    ArrowLeft:[-1,1],ArrowRight:[1,-1],ArrowUp:[-1,-1],ArrowDown:[1,1],
    a:[-1,1],d:[1,-1],w:[-1,-1],s:[1,1],
    q:[-1,0],e:[0,-1],z:[0,1],c:[1,0]
};
const sound={strike:[1,0],blade:[1,5],burst:[1,2],line:[1,12],heal:[2,0],shot:[1,4]};
const duration=e=>e.type==='walk'?e.path.length*172:e.type==='phase'?555:e.type==='cast'?785:500;
const keyName=e=>e.key.length===1?e.key.toLowerCase():e.key;
const only=(node,selector)=>node.querySelector(selector);
const clickKey=k=>k==='Enter'||k===' ';
const backKey=k=>k==='Escape'||k==='Backspace';
const sizeOf=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);

export class Encounter{
    constructor(host,spec,ctx,save,finish,initial){
        this.host=host;this.spec=spec;this.ctx=ctx;this.finish=finish;
        this.speed=ctx.battleSpeed??(matchMedia('(prefers-reduced-motion: reduce)').matches?2:1);
        this.g=initial;this.assisted=false;
        this.hover=null;this.lastConfirm=0;
        this.pointers=new Map();this.disposed=false;this.lastTick=0;this.lastPaint=0;
        const page=document.createElement('div');
        page.innerHTML=html;
        host.append(...page.childNodes);
        this.ui=Object.fromEntries(['board','top','goal','tools','rail','low','rack','actor','btns','call','veil','panel']
            .map(id=>[id==='btns'?'actions':id,only(host,'.jd-'+id)]));
        const add=(obj,type,fn,options={})=>obj.addEventListener(type,fn,{signal:save,...options});
        const canvas=this.ui.board;
        // Mobile browsers can synthesize the click at a *different* element
        // after a rotation. Arm only the original live button for this press.
        const control=e=>e.target.closest('button[data-jb]')||(e.target===this.ui.veil?this.ui.veil:null);
        add(host,'pointerdown',e=>{this.armed=e.isPrimary&&e.button===0?control(e):null;},{capture:true});
        add(host,'pointercancel',()=>{this.armed=null;},{capture:true});
        add(window,'resize',()=>this.resetTouch());
        add(host,'click',e=>{
            e.stopPropagation();
            const target=control(e),pressed=this.armed;
            this.armed=null;
            if(e.detail>0&&target!==pressed){e.preventDefault();return;}
            if(target===this.ui.veil)this.dismiss();
            else if(target&&host.contains(target)&&!target.disabled)this.dispatch(target.dataset.jb);
        });
        add(host,'contextmenu',e=>{e.stopPropagation();e.preventDefault();if(e.pointerType!=='touch')this.back();});
        add(canvas,'pointerdown',e=>this.press(e));
        add(canvas,'pointermove',e=>this.drag(e));
        add(canvas,'pointerup',e=>this.release(e));
        add(canvas,'pointerleave',()=>{this.hover=null;this.requestPaint();});
        for(const name of ['pointercancel','lostpointercapture'])add(canvas,name,e=>this.cancelPress(e));
        add(canvas,'wheel',e=>{
            if(this.modal||this.busy)return;
            e.preventDefault();
            this.view.zoom(this.view.camera.zoom*Math.exp(-clamp(e.deltaY,-200,200)*.0018));
            this.refresh();
        },{passive:false});
        add(window,'keydown',e=>this.keys(e),{capture:true});
        add(window,'keyup',e=>{
            this.releaseKey?.(e);
            if(axes[keyName(e)]||clickKey(e.key)||backKey(e.key))e.stopImmediatePropagation();
        },{capture:true});
        add(window,'blur',()=>this.resetTouch());
        add(document,'visibilitychange',()=>{this.lastTick=0;this.resetTouch();});
        this.observer=new ResizeObserver(()=>this.resize());
        this.observer.observe(host);
        this.restart(false,initial);
        const draw=this.tick.bind(this);
        this.tick=now=>{
            if(!this.host.isConnected){this.finish('back',this.g.turn);return;}
            try{draw(now);}catch(error){this.finish('back',this.g.turn,error);}
        };
        this.frame=requestAnimationFrame(this.tick);
    }
    restart(easy,initial=null){
        this.view?.dispose();
        this.assisted=easy;
        const count=easy?retryCount(this.spec.count):this.spec.count;
        this.g=initial||create({...this.spec,count},this.ctx);
        this.view=new Tableau(this.ui.board,this.g);
        this.modal=null;this.ui.veil.hidden=true;
        this.busy=false;this.event=null;this.sequence=null;this.notice='';
        this.active=waiting(this.g)[0]||this.g.leader;
        this.setMode('move');this.resize();
        if(this.g.result)this.dialog('end');
        else this.focus();
    }
    focus(){this.host.focus({preventScroll:true});}
    resetTouch(){this.pointers.clear();this.pinch=null;this.hover=null;this.armed=null;}
    requestPaint(){this.dirty=true;}
    resize(){
        if(this.disposed)return;
        this.resetTouch();
        const rect=this.host.getBoundingClientRect(),{width:w,height:h}=rect;
        if(w<2||h<2)return;
        const {top,rack,rail}=this.ui;
        const compact=h<=460,left=w>900&&this.g.party.length>1?rail.getBoundingClientRect().right-rect.left+8:8;
        const topH=Math.max(top.getBoundingClientRect().bottom,w<=900&&rail.children.length?rail.getBoundingClientRect().bottom:0)-rect.top;
        const bottom=rack.getBoundingClientRect().top-rect.top-(compact?30:52);
        this.view.resize(w,h,{l:left,r:w-8,t:topH+(compact?0:4),b:bottom});
        this.view.focus(this.preview?.p??this.active.p,true);
        this.refresh();
    }
    refresh(){
        display(this);
        this.host.dataset.phase=this.modal||this.event?.type||this.mode;
        this.host.dataset.turn=this.g.turn;
        this.requestPaint();
    }
    hint(text){
        this.notice=text;
        this.until=performance.now()+2200;
        this.refresh();
    }
    rebuild(){
        const {g,active:u}=this;
        this.routes=g.pending?new Map([[u.p,[]]]):routes(g,u);
        this.picks=options(g,u,this.art||basic(u));
        this.range=this.art?cells.filter(p=>!g.blocks.has(p)&&inRange(g,u.p,p,this.art)):[];
        this.threat=null;
    }
    setMode(name,art=null){
        this.mode=name;this.art=art;
        this.notice='';this.preview=null;this.hover=null;this.cursor=null;
        this.rebuild();this.refresh();
    }
    start(sequence,after=null){
        if(this.busy||this.disposed)return;
        this.notice='';this.busy=true;this.preview=null;this.cursor=null;this.hover=null;
        this.resetTouch();
        this.sequence=sequence;this.startedTurn=this.g.turn;this.after=after;
        this.advance();
    }
    advance(){
        const it=this.sequence.next();
        if(it.done){
            this.busy=false;this.sequence=null;this.event=null;
            const then=this.after;this.after=null;
            if(this.g.result){this.refresh();this.dialog('end');return;}
            this.active=this.g.pending?.u??(this.startedTurn===this.g.turn&&waiting(this.g).includes(this.active)?this.active:waiting(this.g)[0]);
            if(!this.active)return;
            this.setMode('move');
            this.view.focus(this.active.p);
            if(then)then();
            return;
        }
        const e=this.event=it.value;
        this.elapsed=0;this.duration=duration(e);
        if(e.u)this.view.focus(e.v?.p??e.u.p);
        if(e.type==='cast'){
            const cue=sound[e.art.shape];
            if(cue)try{this.ctx.cue?.(...cue);}catch{}
        }
        this.refresh();
    }
    tick(now){
        if(this.disposed)return;
        const dt=this.lastTick?clamp(now-this.lastTick,0,110):0;
        this.lastTick=now;
        if(this.notice&&now>=this.until){this.notice='';this.refresh();}
        if(!this.modal&&!document.hidden&&this.event){
            this.elapsed+=dt*this.speed;
            if(this.elapsed>=this.duration)this.advance();
        }
        if(!this.modal||this.dirty){
            const k=this.view.camera;
            if(this.dirty||this.event||k.x!==k.tx||k.y!==k.ty||now-this.lastPaint>55){
                this.dirty=false;this.lastPaint=now;
                this.view.draw(this,now,this.event,this.event?this.elapsed/this.duration:0);
            }
        }
        if(!this.disposed)this.frame=requestAnimationFrame(this.tick);
    }
    acknowledge(){
        if(this.disposed||this.busy||this.modal||!this.preview)return;
        const {g,active:u,preview:pr}=this;
        this.lastConfirm=performance.now();
        this.focus();
        if(pr.kind==='move')this.start(move(g,u,pr.p));
        else if(pr.kind==='guard')this.start(act(g,u,guard,u));
        else if(pr.kind==='look'){if(pr.ready)this.dialog('skills',pr.u);else this.back();}
        else if(pr.pick)this.start(act(g,u,pr.pick.art,pr.pick.v));
    }
    pick(pick){
        this.notice='';this.threat=null;
        this.preview={kind:'cast',p:pick.v.p,pick};
        this.cursor=pick.v.p;
        this.view.focus(pick.v.p);this.refresh();
    }
    inspect(v){
        const ready=v.team===-1&&[basic(this.active),...this.active.arts].some(a=>options(this.g,this.active,a).some(p=>p.v===v));
        this.notice='';this.preview={kind:'look',p:v.p,u:v,ready,prediction:forecast(this.g,v)};this.cursor=v.p;
        this.threat=v.team===-1?cells.filter(p=>!this.g.blocks.has(p)&&inRange(this.g,this.preview.prediction?.p??v.p,p,basic(v))):null;
        this.view.focus(v.p);this.refresh();
    }
    select(p,confirm=true){
        if(this.busy||this.modal||this.disposed)return;
        this.notice='';this.hover=null;this.threat=null;
        const {g,active:u}=this,v=unitAt(g,p);
        if(confirm&&this.preview?.p===p&&this.preview.kind!=='guard'&&this.preview.kind!=='look'){
            if(performance.now()-this.lastConfirm>145)this.acknowledge();
            return;
        }
        const pick=this.picks.find(plan=>plan.v===v);
        if(pick){this.pick(pick);return;}
        if(v?.team===1&&g.goal==='escape'&&p===g.exit&&v!==g.leader){
            if(!v.acted&&v!==u)this.switchTo(v);
            this.preview=null;this.hint(v.name+'需要让开出口，队长'+g.leader.name+'才能通过');return;
        }
        if(v?.team===1&&this.art?.shape!=='heal'){
            if(v===u){this.setMode('move');return;}
            if(!v.acted){this.switchTo(v);return;}
            this.inspect(v);return;
        }
        if(v?.team===-1){
            if(this.mode==='move'){
                const smart=u.arts.flatMap(a=>options(g,u,a)).find(x=>x.v===v);
                if(smart){this.setMode('art',smart.art);this.pick(smart);return;}
            }
            this.inspect(v);return;
        }
        if(v?.team===0){this.inspect(v);return;}
        if(this.mode!=='move'){
            this.preview=null;
            this.hint(this.art?.shape==='heal'?'请选择伤员':'请选择标出的敌人，点返回可改走位');
            return;
        }
        const path=this.routes.get(p);
        if(!path?.length){
            this.preview=null;
            this.hint(g.pending?'先撤步即可重选落点':g.blocks.has(p)?'此处有障碍':'这一步走不到，请选青色格');
            return;
        }
        this.cursor=p;this.preview={kind:'move',p,path};
        this.view.focus(p);this.refresh();
    }
    switchTo(v){
        if(!v||!waiting(this.g).includes(v)||this.busy)return;
        const apply=()=>{
            this.active=v;this.setMode('move');this.view.focus(v.p);this.focus();
        };
        if(this.g.pending&&this.active!==v)this.start(undo(this.g),apply);
        else apply();
    }
    dialog(kind,data=null){
        this.resetTouch();this.notice='';
        this.modal=kind;this.dialogData=data;
        this.ui.panel.innerHTML=this.renderPanel?.(kind,data)??panel(this,kind,data);
        this.ui.veil.hidden=false;
        const line=only(this.ui.panel,'.jd-list button:not(:disabled)')||only(this.ui.panel,'.jd-primary')||only(this.ui.panel,'.jd-neutral');
        line?.focus({preventScroll:true});this.refresh();
    }
    dismiss(){
        if(this.modal==='end')return;
        this.ui.veil.hidden=true;this.modal=null;this.dialogData=null;
        this.focus();this.refresh();
    }
    back(){
        if(this.modal){
            if(this.modal==='end')this.finish(this.g.result,this.g.turn);
            else this.dismiss();
            return;
        }
        if(this.busy){this.dialog('quit');return;}
        if(this.preview||this.mode!=='move'||this.cursor!=null){
            this.setMode('move');this.view.focus(this.active.p);return;
        }
        if(this.g.pending){this.start(undo(this.g));return;}
        this.dialog('quit');
    }

    dispatch(cmd){
        if(this.disposed)return;
        const {g,active:u}=this;
        this.notice='';
        if(cmd==='dismiss'){this.dismiss();return;}
        if(cmd==='return'&&this.modal==='quit'){this.finish('back',g.turn);return;}
        if(this.modal==='end'){
            if(cmd==='finish')this.finish(g.result,g.turn);
            else if(cmd==='retry'||cmd==='helped')this.restart(this.assisted||cmd==='helped');
            return;
        }
        if(cmd==='speed'){this.speed=this.speed===1?2:1;this.ctx.setBattleSpeed?.(this.speed);this.refresh();return;}
        if(cmd==='quit'){this.dialog('quit');return;}
        if(cmd==='undo'){this.back();return;}
        if(this.busy)return;
        if(cmd==='zoom'){
            const v=this.view,full=v.tile<=v.fit+.2;
            v.zoom(full?(v.normal/v.fit>1.12?1:1.65):v.camera.zoom>1.01?v.fit/v.normal:1.65,
                this.preview?.p??u.p);
            this.refresh();return;
        }
        if(['help','party','enemy'].includes(cmd)){this.dialog(cmd);return;}
        if(cmd.startsWith('ally-')){
            const v=g.party[Number(cmd.slice(5))];
            if(this.modal)this.dismiss();
            this.switchTo(v);return;
        }
        if(cmd.startsWith('reserve-')){
            const v=reinforcements(g).find(w=>w.key===Number(cmd.slice(8)));
            this.dismiss();
            if(v){
                this.setMode('move');this.hover=v.p;this.view.focus(v.p,true);
                this.hint('提前站到援位，可截停敌人一轮');
            }
            return;
        }
        if(cmd.startsWith('enemy-')){
            const v=living(g,-1).find(w=>w.key===Number(cmd.slice(6)));
            this.dismiss();
            if(v)this.select(v.p,false);
            return;
        }
        if(cmd==='lookBack'){this.back();return;}
        if(cmd==='art'||cmd==='findArt'){
            const v=cmd==='findArt'?this.preview?.u:this.preview?.pick?.v;
            this.dialog('skills',v?.team===-1?v:null);return;
        }
        this.focus();
        if(cmd.startsWith('skill-')||cmd==='attack'){
            const to=cmd==='attack'?null:this.dialogData;
            const index=cmd==='attack'?0:Number(cmd.slice(6));
            const art=index===0?basic(u):u.arts[index-1];
            if(this.modal)this.dismiss();
            this.setMode(index===0?'attack':'art',art);
            const initial=to?this.picks.find(p=>p.v===to):this.picks.length===1?this.picks[0]:null;
            if(initial)this.pick(initial);
            if(!this.picks.length)this.hint(index===0?'攻击够不到。试试武学或先防守':'没有可用目标');
            return;
        }
        if(cmd==='move'){
            if(g.pending){this.start(undo(g));return;}
            this.setMode('move');this.view.focus(u.p);return;
        }
        if(cmd==='defendAll'&&this.preview?.kind==='guard'){
            this.start(defendTogether(g,u));return;
        }
        if(cmd==='guard'){
            if(this.preview?.kind==='guard'){this.acknowledge();return;}
            this.setMode('guard');this.preview={kind:'guard',p:u.p};this.refresh();return;
        }
        if(cmd==='confirm')this.acknowledge();
    }
    chooseDir(d){
        const {g,active:u}=this;
        if(this.mode==='guard')this.setMode('move');
        if(this.mode!=='move'||g.pending){
            const choices=this.picks.map(plan=>plan.v.p);
            if(!choices.length){
                if(g.pending)this.hint('已移动，可选武学、防守或撤步');
                else this.hint('当前没有可攻击目标');
                return;
            }
            const start=this.cursor??u.p;
            const angle=p=>((col(p)-col(start))*d[0]+(row(p)-row(start))*d[1])/Math.max(1,dist(p,start));
            const ahead=choices.filter(p=>angle(p)>0).sort((a,b)=>angle(b)-angle(a)||dist(a,start)-dist(b,start));
            this.select(ahead[0]??choices[(choices.indexOf(start)+1)%choices.length],false);return;
        }
        const p=this.cursor??u.p,dx=d[0],dy=d[1];
        const dirs=dx&&dy?[[dx,dy],[dx,0],[0,dy]]:[[dx,dy]];
        for(const [x,y] of dirs){
            const a=col(p)+x,b=row(p)+y;
            if(a<0||a>=COLS||b<0||b>=ROWS)continue;
            const q=at(a,b),v=unitAt(g,q);
            if(q===u.p){this.setMode('move');return;}
            if(this.routes.has(q)||v?.team===-1){this.select(q,false);return;}
        }
        this.hint('已到边界 · 斜向可用 Q E Z C');
    }
    keys(e){
        if(this.disposed||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
        const k=keyName(e);
        const command={1:'move',2:'attack',3:'art',4:'guard',F1:'help',r:'enemy',f:'zoom',t:'party'};
        const dir=axes[k];
        if(!dir&&!clickKey(k)&&!backKey(k)&&!command[k]&&k!=='Tab')return;
        e.stopImmediatePropagation();e.preventDefault();
        if(e.repeat&&!dir)return;
        if(backKey(k)){this.back();return;}
        if(this.modal){
            const targets=[...this.ui.panel.querySelectorAll('button:not(:disabled)')];
            if(k==='Tab'||dir){
                const step=e.shiftKey||['ArrowUp','ArrowLeft','a','w'].includes(k)?-1:1;
                targets[(targets.indexOf(document.activeElement)+step+targets.length)%targets.length]?.focus();
            }else if(clickKey(k)){
                const node=document.activeElement;
                if(this.ui.panel.contains(node)&&node.matches('button'))node.click();
            }
            return;
        }
        if(this.busy)return;
        this.hover=null;
        if(dir){
            if(e.repeat&&performance.now()-this.lastKey<97)return;
            this.lastKey=performance.now();this.chooseDir(dir);return;
        }
        if(clickKey(k)){
            if(this.preview)this.acknowledge();
            else if(this.picks.length)this.pick(this.picks[0]);
            else this.dispatch('guard');
            return;
        }
        if(k==='Tab'){
            const items=waiting(this.g),i=items.indexOf(this.active),d=e.shiftKey?-1:1;
            if(items.length>1)this.switchTo(items[(i+d+items.length)%items.length]);
            return;
        }
        if(command[k])this.dispatch(command[k]);
    }
    pointer(e){
        const rect=this.ui.board.getBoundingClientRect();
        return {x:e.clientX-rect.left,y:e.clientY-rect.top};
    }
    press(e){
        if(e.button!==0||this.busy||this.modal)return;
        this.focus();e.preventDefault();
        const pt=this.pointer(e);
        this.pointers.set(e.pointerId,{...pt,start:pt,dragging:false,started:performance.now()});
        this.ui.board.setPointerCapture(e.pointerId);
        if(this.pointers.size>1){
            const [a,b]=this.pointers.values();
            this.pinch={size:Math.max(8,sizeOf(a,b)),zoom:this.view.camera.zoom};
            for(const p of this.pointers.values())p.dragging=true;
        }
        this.hover=null;this.requestPaint();
    }
    drag(e){
        if(this.busy||this.modal)return;
        const q=this.pointer(e),p=this.pointers.get(e.pointerId);
        if(!p){
            if(e.pointerType==='mouse'){
                const hit=this.view.hit(q.x,q.y,this);
                this.hover=hit?.p??null;
                this.ui.board.style.cursor=hit?'pointer':'grab';
                this.requestPaint();
            }
            return;
        }
        if(!p.dragging&&sizeOf(p.start,q)<8)return;
        p.dragging=true;
        if(this.pinch&&this.pointers.size>=2){
            Object.assign(p,q);
            const [a,b]=this.pointers.values();
            this.view.zoom(this.pinch.zoom*sizeOf(a,b)/this.pinch.size);
        }else{
            this.view.pan(q.x-p.x,q.y-p.y);
            Object.assign(p,q);
        }
        this.refresh();
    }
    cancelPress(e){
        this.pointers.delete(e.pointerId);
        if(this.pointers.size<2)this.pinch=null;
    }
    release(e){
        const p=this.pointers.get(e.pointerId);
        if(!p)return;
        const q=this.pointer(e);
        this.cancelPress(e);
        if(this.busy||this.modal||p.dragging||sizeOf(p.start,q)>=9)return;
        const hit=this.view.hit(q.x,q.y,this);
        if(hit?.pin!=null){this.view.focus(hit.pin,true);this.refresh();return;}
        if(hit?.p==null){if(this.preview)this.setMode('move');return;}
        const v=unitAt(this.g,hit.p);
        if(v&&performance.now()-p.started>480){this.inspect(v);return;}
        this.select(hit.p);
    }
    dispose(){
        this.disposed=true;
        this.observer.disconnect();
        cancelAnimationFrame(this.frame);
        this.view?.dispose();
        this.resetTouch();
    }
}
