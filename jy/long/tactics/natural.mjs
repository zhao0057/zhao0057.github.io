// R23-style desktop controls over the same reversible move / action generators.
// Selection is local until acknowledgement. A return from a picker must not
// walk backwards, spend inner power, end the turn or leave the battle.
import {Encounter} from './encounter.mjs';
import {battleArea} from './placement.mjs';
import {showOrders,orderPanel,highlight,blockedBy,techniqueList} from './orders.mjs';
import {COLS,ROWS,at,col,row,dist,inside,reinforcements,waiting,unitAt,undo,basic,options} from './field.mjs';

const direction={ArrowUp:4,ArrowDown:8,ArrowLeft:1,ArrowRight:2,w:4,s:8,a:1,d:2};
const adjacent={q:5,e:6,z:9,c:10};
const shortcuts={'1':'move','2':'attack','3':'art','4':'guard','5':'heal',t:'party',r:'enemy',f:'zoom',F1:'help'};
const nameOf=e=>e.key.length===1?e.key.toLowerCase():e.key;
const confirm=k=>k==='Enter'||k===' ';
const cancel=k=>k==='Escape'||k==='Backspace';
const axis=mask=>[Number(!!(mask&2))-Number(!!(mask&1)),Number(!!(mask&8))-Number(!!(mask&4))];
const tipTime=980;
const baseMode=art=>art.shape==='strike'?'attack':'art';
const activeButton=node=>node.getRootNode().activeElement;

export class NaturalEncounter extends Encounter{
    constructor(...args){
        super(...args);
        const signal=args[3];
        this.ui.actions.addEventListener('pointermove',e=>{
            const button=e.target.closest('button[data-jb]');
            if(!button||e.pointerType!=='mouse'||this.order===button.dataset.jb)return;
            highlight(this,button.dataset.jb);
            this.refresh();
        },{signal});
    }
    restart(easy,initial=null){
        this.order='move';this.turnOwner=null;
        this.justWon=false;this.returnTo=null;this.manualWalk=false;this.undoRequested=false;
        if(initial){
            this.retryAllowed=waiting(initial).length>0;
            if(this.ctx.speed===2)this.speed=2;
        }
        super.restart(easy,initial);
    }
    refresh(){
        showOrders(this);
        this.requestPaint();
    }
    resize(){
        if(this.disposed)return;
        this.resetTouch();
        const {width:w,height:h}=this.host.getBoundingClientRect();
        if(w<2||h<2)return;
        const top=this.ui.top.getBoundingClientRect().bottom-this.host.getBoundingClientRect().top+4;
        this.view.classic=true;
        this.view.resize(w,h,battleArea(w,h,this.g.party.length,top));
        this.view.focus(this.preview?.p??this.active.p,true);
        this.refresh();
    }
    setMode(mode,art=null,picker=false){
        this.resetTouch();
        this.returnTo=null;
        this.inOrders=mode==='move'&&!picker;
        const key=this.g.turn+'-'+this.active.key;
        if(this.turnOwner!==key){
            this.turnOwner=key;
            this.order='move';
        }
        super.setMode(mode,art);
    }
    orders(key=this.order){
        this.order=key;
        this.setMode('move');
        this.view.focus(this.active.p);
        this.focus();
    }
    advance(){
        super.advance();
        if(!this.busy&&this.manualWalk){
            this.manualWalk=false;
            const retract=this.undoRequested;
            this.undoRequested=false;
            if(retract&&this.g.pending&&!this.g.result){this.dispatch('move');return;}
        }
        // Do not keep a hidden "move" selected after the walk. The first item
        // is now the explicit undo action, and ordinary Enter should not undo.
        if(!this.busy&&!this.g.result&&this.inOrders&&this.g.pending){
            const u=this.active;
            this.order=this.picks.length?'attack':u.arts.some(a=>a.shape!=='heal'&&options(this.g,u,a).length)?'art':'guard';
            this.refresh();
        }
    }
    renderPanel(kind,data){return orderPanel(this,kind,data);}
    dialog(kind,data=null){
        if(kind==='end'&&this.g.result==='won'){
            this.justWon=true;
            this.resetTouch();this.modal='victory';this.victoryUntil=performance.now()+tipTime;
            this.ui.veil.hidden=true;this.refresh();
            return;
        }
        super.dialog(kind,data);
        if(kind==='skills'&&data?.selected!=null){
            const b=this.ui.panel.querySelector('[data-jb="skill-'+data.selected+'"]:not(:disabled)');
            b?.focus({preventScroll:true});
            b?.scrollIntoView({block:'nearest'});
        }
    }
    dismiss(){
        if(this.justWon)return;
        super.dismiss();
    }
    back(){
        if(this.disposed||this.justWon)return;
        if(this.modal){
            if(this.modal!=='end')this.dismiss();
            return;
        }
        if(this.busy){
            // Only a stand-alone walk can be undone. Auto-approach is part
            // of an already confirmed attack and must finish uninterrupted.
            if(this.manualWalk&&this.event?.type==='walk'){
                this.undoRequested=true;this.refresh();
            }
            return;
        }
        if(!this.inOrders){
            const list=this.returnTo;
            this.orders();
            if(list)this.dialog('skills',list);
            return;
        }
        if(this.g.pending){
            this.order='move';
            this.start(undo(this.g));return;
        }
        // A second cancellation can at most present a question. Continuing
        // is focused, so a repeated Esc or Enter cannot quit the encounter.
        this.dialog('quit');
    }
    cycle(step=1){
        const team=waiting(this.g);
        if(team.length<2)return;
        const next=(team.indexOf(this.active)+step+team.length)%team.length;
        this.switchTo(team[next]);
    }
    chooseSkill(index,to,source=null,keyboard=false){
        const u=this.active,art=index===0?basic(u):u.arts[index-1];
        if(!art)return;
        const choices=options(this.g,u,art);
        if(!choices.length){
            this.orders();
            this.hint(art.name+'　'+blockedBy(this.g,u,art));
            return;
        }
        this.setMode(baseMode(art),art);
        this.returnTo=source;
        // Keyboard users get a visible aim immediately. Never spend power
        // here. Arrows change that aim and Enter still commits the action.
        const first=to?choices.find(p=>p.v===to):choices.length===1?choices[0]:
            keyboard?choices.sort((a,b)=>a.path.length-b.path.length||dist(a.v.p,u.p)-dist(b.v.p,u.p))[0]:null;
        if(first)this.pick(first);
        this.focus();
    }
    dispatch(cmd,keyboard=false){
        if(this.justWon||this.disposed)return;
        const {g,active:u}=this;
        if(this.modal){
            if(this.modal==='skills'&&cmd.startsWith('skill-')){
                const data=this.dialogData,index=Number(cmd.slice(6));
                this.dismiss();
                this.chooseSkill(index,data.to,{...data,selected:index},keyboard);return;
            }
            if(this.modal==='enemy'&&cmd.startsWith('enemy-')){
                const target=g.units.find(v=>v.team===-1&&v.key===Number(cmd.slice(6)));
                this.dismiss();
                if(!target)return;
                this.orders('attack');this.select(target.p,false);return;
            }
            super.dispatch(cmd);return;
        }
        if(cmd==='undo'){this.back();return;}
        if(this.busy&&cmd!=='speed'&&cmd!=='quit')return;
        if(this.inOrders&&['move','attack','art','heal','wait','guard','party'].includes(cmd))this.order=cmd;
        if(cmd==='move'){
            if(g.pending){this.order='move';this.start(undo(g));return;}
            this.setMode('move',null,true);this.view.focus(u.p);this.focus();return;
        }
        if(cmd==='wait'){this.cycle();return;}
        if(cmd==='attack'){this.chooseSkill(0,null,null,keyboard);return;}
        if(cmd==='art'||cmd==='findArt'||cmd==='heal'){
            const heal=cmd==='heal',v=this.preview?.pick?.v||this.preview?.u;
            const to=!heal&&v?.team===-1?v:null;
            const list=techniqueList(u,to,heal);
            if(!list.length){this.orders();this.hint(heal?'尚未学会医疗':'尚未学会武功');return;}
            if(!to&&list.length===1){this.chooseSkill(u.arts.indexOf(list[0])+1,null,null,keyboard);return;}
            const article=this.preview?.pick?.art;
            this.dialog('skills',{heal,to,selected:article?u.arts.indexOf(article)+1:null});return;
        }
        super.dispatch(cmd);
    }
    inspect(v){
        this.inOrders=false;
        super.inspect(v);
    }
    acknowledge(){
        if(this.preview?.kind==='look'&&this.preview.ready){this.dispatch('findArt');return;}
        if(!this.busy&&!this.modal&&this.preview?.kind==='move')this.manualWalk=true;
        super.acknowledge();
    }
    rejectTarget(text){
        // An invalid second click must not leave the previous (still valid)
        // target armed behind a transient message.
        this.preview=null;this.cursor=null;this.threat=null;
        this.hint(text);
    }
    select(p,approve=true){
        if(this.busy||this.modal||this.disposed)return;
        if(this.mode==='guard'){this.back();return;}
        const v=unitAt(this.g,p),u=this.active,menu=this.inOrders;
        if(menu&&!v&&!this.routes.has(p)){
            if(this.g.pending)this.hint('已移动，可先撤步');
            return;
        }
        if(menu&&!v)this.setMode('move',null,true);
        if(menu&&v?.team===-1)this.order='attack';
        // Clicking a visible foe can use the melee approach or any already
        // learned technique. The path and cost are shown before commitment.
        if(menu&&v?.team===-1){
            const plans=[...this.picks,...u.arts.flatMap(a=>options(this.g,u,a))].filter(x=>x.v===v);
            const best=plans.sort((a,b)=>a.path.length-b.path.length||a.art.cost-b.art.cost)[0];
            if(best){
                this.setMode(baseMode(best.art),best.art);
                this.pick(best);return;
            }
        }
        if(this.art&&v?.team===-1&&this.art.shape!=='heal'&&!this.picks.some(x=>x.v===v)){
            this.rejectTarget('此招够不到'+v.name);return;
        }
        if(this.art?.shape==='heal'&&!this.picks.some(x=>x.v===v)){
            this.rejectTarget(!v||v.team!==1?'请选择受伤同伴':v.hp===v.maxHp?v.name+'未受伤':'距离太远');return;
        }
        if(this.art&&!v){this.rejectTarget('请选择标出的目标');return;}
        super.select(p,approve);
        if(!this.busy&&this.preview?.kind==='cast'&&this.mode==='move'){
            const pick=this.preview.pick;
            this.setMode(baseMode(pick.art),pick.art);
            this.pick(pick);
        }
    }
    canStepNow(p){
        // The movement command is already selected and the route is on
        // screen. Keep confirmation for objective tiles and reinforcements.
        return !this.inOrders&&this.mode==='move'&&!this.preview&&this.routes.get(p)?.length&&
            (this.g.goal==='defeat'||!inside(this.g,p))&&!reinforcements(this.g).some(v=>v.p===p);
    }
    press(e){
        this.clearDirections();
        const hovered=this.hover;
        super.press(e);
        const pt=this.pointers.get(e.pointerId);
        if(pt&&!pt.dragging&&e.pointerType==='mouse'&&this.canStepNow(hovered))pt.walkAt=hovered;
    }
    release(e){
        const pt=this.pointers.get(e.pointerId);
        if(pt&&!this.busy&&!this.modal&&!pt.dragging){
            const q=this.pointer(e);
            if(Math.hypot(pt.start.x-q.x,pt.start.y-q.y)<9&&!this.view.hit(q.x,q.y,this)){
                this.cancelPress(e);
                if(!this.inOrders)this.back();
                return;
            }
        }
        super.release(e);
        if(pt?.walkAt!=null&&!pt.dragging&&this.preview?.kind==='move'&&this.preview.p===pt.walkAt){
            this.acknowledge();
        }
    }
    resetTouch(){
        super.resetTouch();
        this.clearDirections();
    }
    clearDirections(){
        this.held??=new Map();this.held.clear();
        this.stroke=0;this.firstAt=this.nextAt=Infinity;
    }
    heldMask(){
        let m=0;
        for(const bit of this.held.values())m|=bit;
        return m;
    }
    commitDirection(){
        const mask=this.stroke;this.stroke=0;
        if(mask)this.step(mask,false);
    }
    releaseKey(e){
        const source=e.code||nameOf(e);
        if(!this.held?.delete(source))return;
        this.commitDirection();
        this.nextAt=performance.now()+310;
    }
    pressDirection(e,bit){
        const source=e.code||nameOf(e);
        if(e.repeat||this.held.has(source))return;
        const mask=this.heldMask(),now=performance.now();
        this.held.set(source,bit);
        if(mask&bit)return;
        this.stroke=mask|bit;
        if(!mask)this.firstAt=now+60;
        else this.commitDirection();
        this.nextAt=now+310;
    }
    tick(now){
        if(this.justWon&&now>=this.victoryUntil&&!document.hidden){
            this.finish('won',this.g.turn);return;
        }
        if(!this.modal&&!this.busy&&!this.inOrders&&!document.hidden){
            if(this.stroke&&now>=this.firstAt)this.commitDirection();
            if(this.held?.size&&now>=this.nextAt){
                this.step(this.heldMask(),true);
                this.nextAt=now+145;
            }
        }
        super.tick(now);
    }
    step(mask,repeat){
        if(this.modal||this.busy||this.inOrders)return;
        const [x,y]=axis(mask);
        if(!x&&!y)return;
        this.hover=null;
        if(!this.art&&this.mode==='move'&&this.preview?.kind==='look'&&!this.g.pending){
            this.preview=null;this.cursor=null;this.threat=null;this.refresh();
        }
        const u=this.active,start=this.cursor??u.p;
        if(this.art){
            const choices=this.picks.filter(p=>p.v.p!==start);
            if(!choices.length)return;
            const ahead=choices.map(p=>{
                const dc=col(p.v.p)-col(start),dr=row(p.v.p)-row(start);
                const dx=dc-dr,dy=(dc+dr)*.5;
                const length=Math.hypot(dx,dy);
                return {p,length,angle:(dx*x+dy*y)/length};
            }).filter(a=>a.angle>0).sort((a,b)=>b.angle-a.angle||a.length-b.length);
            if(ahead.length)this.pick(ahead[0].p);
            else if(!repeat){
                const next=this.picks.findIndex(p=>p.v.p===start)+1;
                this.pick(this.picks[next%this.picks.length]);
            }
            return;
        }
        if(this.mode!=='move'||this.preview?.kind==='look')return;
        // One straight stroke follows a screen axis. A chord selects one
        // adjacent diamond. At the far edge only a fresh tap may fall back.
        const dc=Math.sign(x+y),dr=Math.sign(y-x);
        const ds=[[dc,dr]];
        if(dc&&dr&&!repeat){
            const h=[dc,0],v=[0,dr];
            ds.push(...(x?[h,v]:[v,h]));
        }
        for(const [i,j] of ds){
            const a=col(start)+i,b=row(start)+j;
            if(a<0||b<0||a>=COLS||b>=ROWS)continue;
            const p=at(a,b);
            if(!this.routes.has(p))continue;
            this.notice='';this.cursor=p;
            this.preview=p===u.p?null:{kind:'move',p,path:this.routes.get(p)};
            this.view.focus(p);this.refresh();return;
        }
    }
    menuKey(e,k,bit){
        if(bit||k==='Tab'){
            const targets=Array.from(this.ui.panel.querySelectorAll('button:not(:disabled)'));
            const index=targets.indexOf(activeButton(this.ui.panel));
            const offset=e.shiftKey||bit===1||bit===4?-1:1;
            const next=targets[(index+offset+targets.length)%targets.length];
            next?.focus({preventScroll:true});
            next?.scrollIntoView({block:'nearest'});
        }else if(confirm(k)){
            const node=activeButton(this.ui.panel);
            if(this.ui.panel.contains(node)&&node.matches('button[data-jb]:not(:disabled)'))this.dispatch(node.dataset.jb,true);
        }
    }
    keys(e){
        if(this.disposed||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
        const k=nameOf(e),bit=direction[k],diag=adjacent[k];
        if(!bit&&!diag&&!shortcuts[k]&&!confirm(k)&&!cancel(k)&&k!=='Tab')return;
        e.stopImmediatePropagation();e.preventDefault();
        if(this.justWon||e.repeat&&!bit)return;
        // A key can supersede a held button or tile. Do not let its later
        // pointerup commit the previous route after a cancel or a new aim.
        if(this.pointers.size||this.armed)super.resetTouch();
        if(cancel(k)){this.back();return;}
        if(this.modal){this.menuKey(e,k,bit);return;}
        if(this.busy)return;
        const hovered=this.hover;
        this.hover=null;
        if(k==='Tab'){this.cycle(e.shiftKey?-1:1);return;}
        if(this.inOrders&&bit){
            const ids=Array.from(this.ui.actions.children,el=>el.dataset.jb);
            const i=ids.indexOf(this.order),offset=bit===1||bit===4?-1:1;
            if(e.repeat&&performance.now()-this.lastKey<100)return;
            this.lastKey=performance.now();
            this.order=ids[(i+offset+ids.length)%ids.length];
            this.notice='';this.refresh();return;
        }
        if(bit){this.pressDirection(e,bit);return;}
        if(diag){
            if(this.inOrders&&!this.g.pending)this.dispatch('move');
            this.step(diag,false);return;
        }
        if(confirm(k)){
            this.commitDirection();this.clearDirections();
            if(this.inOrders){this.dispatch(this.order,true);return;}
            if(this.preview)this.acknowledge();
            else if(this.art&&this.picks.length)this.pick(this.picks[0]);
            else if(this.mode==='move'&&this.routes.get(hovered)?.length){
                const walk=this.canStepNow(hovered);
                this.select(hovered,false);
                if(walk&&this.preview?.kind==='move')this.acknowledge();
            }
            return;
        }
        if(shortcuts[k])this.dispatch(shortcuts[k],true);
    }
}

