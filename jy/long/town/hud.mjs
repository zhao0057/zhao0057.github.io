import {localChart} from './chart-map.mjs';
import {cityChart} from './city-chart.mjs';
import {silk} from './silk.mjs';
import {objectCaption} from './object-caption.mjs';
import {title} from './ground.mjs';
import {roomName,venueName} from './venue.mjs';
import {streetPlan,mapPick} from './plan.mjs';
import {statusText,doorStatus} from './walk.mjs';
import {at,clamp,distance} from '../roam/terrain.mjs';
const icons={
    bag:'M7 3h10l-3 5c9 6 8 13 1 13H9C2 21 1 14 10 8ZM8 8h9m-4 3 3 5m-5-5-2 3',
    map:'M3 5 9 2l6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17M15 5v17',
    leave:'M13 4H4v16h9M9 12h13m-5-5 5 5-5 5',
    door:'M3 21h18M5 20V8h14v12M3 8l9-6 9 6M9 21v-9h6v9',
    close:'M5 5l14 14M19 5 5 19',
    sign:'M11 4v17M3 6h15l4 4-4 4H3z',
    arrow:'M12 2 4 20l8-4 8 4z',
    prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const storySeal=`<svg class="story-seal" viewBox="0 0 32 38" aria-hidden="true">
    <path fill="#ffe097" stroke="#492315" stroke-width="1.5" d="M7 2h18l5 5v19l-14 10L2 26V7Z"/>
    <path fill="#922f1e" stroke="#bf7238" stroke-width="1" d="M8 4.5h16L27.5 8v16.7L16 33 4.5 24.7V8Z"/>
    <path fill="#ffedb6" stroke="none" d="M13.4 10q0-2 2.6-2t2.6 2l-1.3 9.4q-1.3 1.3-2.6 0Z"/>
    <circle fill="#ffedb6" stroke="none" cx="16" cy="24.2" r="2.4"/>
</svg>`;
const node=(parent,tag,cls='',text='')=>{
    const el=document.createElement(tag);
    el.className=cls;el.textContent=text;parent.append(el);return el;
};
const hide=(el,value)=>{if(el.hidden!==value)el.hidden=value};
const text=(el,value)=>{if(el.textContent!==value)el.textContent=value};
const overlaps=(a,b)=>a.x<b.x+b.w+1&&a.x+a.w+1>b.x&&a.y<b.y+b.h+1&&a.y+a.h+1>b.y;
const keyFor=(q,natural=false)=>{
    if(q.role==='exit')return q.kind==='threshold'?'出门':'离开';
    if(q.role==='sign'||q.role==='archive')return '查看';
    if(q.role==='scenery')return q.link?'下阶':q.turn&&q.examined?'转动':'查看';
    if(q.role==='light')return '点灯';
    if(q.house)return '入内';
    if(natural){
        if(q.stop?.status==='later')return '查看';
        if(q.stop?.action)return q.stop.action;
        if(q.person)return '交谈';
    }
    return q.kind==='speaker'?'交谈':natural?'查看':'调查';
};
const showName=(q,natural)=>{
    if(!natural)return venueName(q)+(q.members?.length>1?' · '+q.members.length:'');
    if(q.stop?.speaker&&q.stop.speaker!=='_'&&(q.kind==='speaker'||q.person&&(q.presence??1)>.54))return q.stop.speaker;
    return venueName(q);
};

export class TownHUD{
    constructor(root,g,signal){
        this.g=g;this.signal=signal;this.pointerSteering=true;
        this.host=node(root,'div','long-town');
        this.dom=this.host.attachShadow({mode:'open'});
        this.host.toggleAttribute('data-natural',g.natural);
        node(this.dom,'style','',silk);
        const main=this.main=node(this.dom,'main','');
        main.tabIndex=-1;
        this.canvas=node(main,'canvas','floor');
        this.canvas.setAttribute('aria-label',title(g.place));
        node(main,'div','sky');
        this.pins=node(main,'div','pins');
        this.here=node(main,'div','here');node(this.here,'i');
        this.region=node(this.here,'span');this.title=node(this.here,'h1');this.area=node(this.here,'b','district');
        const tools=this.tools=node(main,'div','tools');
        this.speed=this.button(tools,'speed','speed','切换行速');
        this.button(tools,'bag','bag','行囊',icon('bag')+'<span>行囊</span>');
        this.button(tools,'map','map','地图',icon('map')+'<span>地图</span>');
        this.leave=this.button(tools,'leave','leave','离开',icon('leave')+'<span>离开</span>');
        this.status=node(main,'div','status','方向键行走　拖动环顾　E 调查　M 地图　I 行囊');
        this.stick=node(main,'div','stick');
        for(let j=0;j<4;j++)node(this.stick,'i');
        this.knob=node(this.stick,'div','knob');
        this.act=this.button(main,'act','act','调查','<kbd>E</kbd><span>调查</span>');
        this.road=this.button(main,'road','focus','回到人物',icon('arrow')+'<span></span>');
        this.note=node(main,'div','note');this.note.setAttribute('role','status');
        this.sheet=node(main,'div','sheet');
        this.card=node(this.sheet,'section','card');
        this.card.setAttribute('role','dialog');this.card.setAttribute('aria-modal','true');
        const header=node(this.card,'div','head');
        this.type=node(header,'small');this.heading=node(header,'h2');
        this.button(header,'close','dismiss','收起',icon('close'));
        this.body=node(this.card,'div','body');this.actions=node(this.card,'div','actions');
        this.mask=node(this.dom,'div','mask',title(g.place));
        this.sheet.hidden=this.note.hidden=this.road.hidden=true;
        this.post=new Map();this.dialog=null;
        if(g.natural){
            this.unmount=g.ctx.mountTools?.(action=>{
                if(!this.command||g.open||g.result)return;
                // Match the world speed button: a held direction survives
                // changing pace, even on keyboards without auto-repeat.
                if(action!=='speed')this.release?.();
                this.run(action);
            },()=>{this.release?.();g.cancel()},this.leave);
            this.status.hidden=true;
            if(this.unmount)this.act.hidden=this.tools.hidden=true;
        }
        // Mobile Chrome can suppress the first click just after dragging a
        // canvas. Accept a bounded, released touch, and consume only that
        // touch's following synthetic click. Mouse and keyboard use click.
        const down=new Map();
        let accepted=null;
        main.addEventListener('pointerdown',e=>{
            if(e.pointerType!=='touch'||!e.isPrimary)return;
            accepted=null;
            const b=e.target.closest('button');
            if(b&&!b.disabled&&main.contains(b))down.set(e.pointerId,{b,x:e.clientX,y:e.clientY});
        },{capture:true,signal});
        main.addEventListener('pointercancel',e=>down.delete(e.pointerId),{capture:true,signal});
        main.addEventListener('pointerup',e=>{
            const start=down.get(e.pointerId);down.delete(e.pointerId);
            if(!start||!start.b.isConnected||start.b.disabled||!e.isPrimary)return;
            const box=start.b.getBoundingClientRect(),x=e.clientX,y=e.clientY;
            if(Math.hypot(x-start.x,y-start.y)>12||x<box.left||x>box.right||y<box.top||y>box.bottom)return;
            accepted={b:start.b,t:e.timeStamp,x,y};start.b.click();
        },{capture:true,signal});
        main.addEventListener('click',e=>{
            if(accepted&&e.detail!==0&&e.timeStamp-accepted.t<670&&
                (e.target.closest('button')===accepted.b||Math.hypot(e.clientX-accepted.x,e.clientY-accepted.y)<5)){
                e.preventDefault();e.stopImmediatePropagation();accepted=null;
            }
        },{capture:true,signal});
        main.addEventListener('click',e=>{
            const b=e.target.closest('button');
            if(!b||b.disabled||!main.contains(b))return;
            e.preventDefault();e.stopPropagation();
            if(b.dataset.site){
                if(g.open)return;
                const q=g.sites.find(q=>q.key===b.dataset.site);
                if(q)this.command('site',q);
            }else if(b.dataset.townAct)this.run(b.dataset.townAct);
        },{signal});
        const hover=(q,p=null,pointer=null)=>{
            this.pointer=pointer;
            if(!this.scene)return;
            this.scene.hover=q;this.scene.cursor=p;
            const cursor=q?'pointer':p?'crosshair':'';
            if(this.canvas.style.cursor!==cursor)this.canvas.style.cursor=cursor;
        };
        // A still pointer can pass from a sign to a lane as the camera
        // follows a walk. Re-test after drawing only if the projection moved.
        this.refreshPointer=()=>{
            const a=this.pointer,v=this.scene;
            if(!a||!v||g.open)return;
            const {center,pan,tile}=v;
            if(a.cx===center.x&&a.cy===center.y&&a.dx===pan.x&&a.dy===pan.y&&a.tile===tile)return;
            a.cx=center.x;a.cy=center.y;a.dx=pan.x;a.dy=pan.y;a.tile=tile;
            const hit=v.pick(a.x,a.y);
            hover(hit.q||null,hit.world&&g.world.clear(hit.world)?hit.world:null,a);
        };
        this.canvas.addEventListener('pointermove',e=>{
            if(e.pointerType==='touch'||!this.scene||g.open)return;
            if(e.buttons){hover(null);return}
            const rect=this.canvas.getBoundingClientRect();
            this.pointer={x:e.clientX-rect.left,y:e.clientY-rect.top};
            this.refreshPointer();
        },{signal});
        for(const k of ['pointerleave','pointerdown','wheel'])this.canvas.addEventListener(k,()=>hover(null),{passive:true,signal});
        this.pins.addEventListener('pointerover',e=>{
            if(e.pointerType==='touch'||g.open)return;
            const id=e.target.closest('button')?.dataset.site;
            hover(g.sites.find(q=>q.key===id));
        },{signal});
        this.pins.addEventListener('pointerout',()=>hover(null),{signal});
        // Install before the shared roam shortcuts, which handle movement.
        window.addEventListener('keydown',e=>{
            if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||!this.host.isConnected)return;
            if(!g.open){
                if(g.natural){
                    if(e.code==='F2'&&g.ctx.lens){
                        e.preventDefault();e.stopImmediatePropagation();
                        if(this.scene&&!e.repeat){
                            const {zoom,label}=g.ctx.lens(true);
                            this.scene.magnify(zoom);
                            if(label)g.note(label);
                            hover(null);
                        }
                        return;
                    }
                    const hot={KeyI:'pack',KeyB:'pack',KeyJ:'bag',Escape:'team',F1:'settings',KeyM:'map',Backspace:'leave'};
                    if(hot[e.code]||e.code==='KeyH'){
                        e.stopImmediatePropagation();e.preventDefault();
                        if(hot[e.code]&&!e.repeat&&this.command){this.release?.();this.run(hot[e.code])}
                        return;
                    }
                }
                if(!e.repeat&&(e.code.startsWith('Arrow')||/^(Key[WASDEFIHX]|Enter|Space|Digit2)$/.test(e.code)))hover(null);
                if(e.code==='KeyI'){
                    e.stopImmediatePropagation();e.preventDefault();
                    if(!e.repeat)this.run('bag');return;
                }
                if(e.code==='KeyX'||e.code==='Digit2'){
                    e.stopImmediatePropagation();e.preventDefault();
                    if(!e.repeat)this.run('speed');
                }
                return;
            }
            const code=e.code;
            if(this.closeChart){
                const zoom={Home:'me',Digit0:'all',Equal:'more',NumpadAdd:'more',Minus:'less',NumpadSubtract:'less'};
                if(code!=='Tab'){
                    if(zoom[code]||code.startsWith('Arrow')||/^(Key[WASDEFMJHBI]|Enter|Space|NumpadEnter|Escape|Backspace)$/.test(code)){
                        e.preventDefault();e.stopImmediatePropagation();
                        if(e.repeat)return;
                        if(zoom[code])this.sheet.querySelector('[data-chart="'+zoom[code]+'"]')?.click();
                        else if(['Space','Enter','NumpadEnter'].includes(code)&&this.dom.activeElement?.dataset.chart)this.dom.activeElement.click();
                        else if(!code.startsWith('Arrow')&&!/Key[WASD]/.test(code))g.dismiss();
                    }
                    return;
                }
            }
            if(this.chart&&g.open.kind==='notes'&&['Equal','Minus','NumpadAdd','NumpadSubtract','Digit0','Home'].includes(code)){
                e.stopImmediatePropagation();e.preventDefault();
                if(!e.repeat){
                    const k=code==='Home'?'me':code==='Digit0'?'all':code==='Equal'||code==='NumpadAdd'?'more':'less';
                    this.body.querySelector('[data-chart="'+k+'"]')?.click();
                }
                return;
            }
            const key=['Space','Enter','NumpadEnter','KeyE','KeyF'].includes(code);
            const axis=code.startsWith('Arrow');
            if(!axis&&!key&&!['Tab','Escape','KeyM','KeyJ','KeyH'].includes(code))return;
            e.preventDefault();e.stopImmediatePropagation();
            if(key){
                if(e.repeat)return;
                const target=this.dom.activeElement;
                if(target&&this.sheet.contains(target)&&target.matches('button:focus-visible'))target.click();
                else this.run('confirm');
            }else if(code==='Tab'){
                const buttons=[...this.sheet.querySelectorAll('button:not(:disabled)')].filter(b=>!b.hidden&&b.getClientRects().length);
                const i=buttons.indexOf(this.dom.activeElement);
                buttons[((i<0&&e.shiftKey?0:i)+buttons.length+(e.shiftKey?-1:1))%buttons.length]?.focus({preventScroll:true});
            }else if(axis&&g.open.kind==='notes'){
                this.cycle(code==='ArrowLeft'||code==='ArrowUp'?-1:1);
            }else if(axis)this.body.scrollBy(0,code==='ArrowDown'?68:-68);
            else if(!e.repeat)this.run(code==='KeyH'&&g.open.kind==='notes'?'guide':'close');
        },{capture:true,signal});
    }
    button(holder,cls,key,label,html=''){
        const el=node(holder,'button',cls,label);
        el.type='button';el.dataset.townAct=key;el.setAttribute('aria-label',label);
        if(html)el.innerHTML=html;
        return el;
    }
    bind(scene){
        this.pointer=null;this.scene=scene;this.canvas.style.cursor='';this.host.dataset.room=this.g.world.room||'';
        this.pins.replaceChildren();this.post.clear();
        this.host.toggleAttribute('data-city',!!this.g.world.city);
        this.lastArea=null;this.area.hidden=!this.g.world.city;
        this.chart=null;
        this.fixed=null;this.dialog=undefined; // Reconcile a sheet closed by a room change.
        const g=this.g;
        text(this.region,g.door?title(g.place):g.place.region||'');
        text(this.title,g.door?roomName(g.door):title(g.place));
        const out=g.door?.up?'下楼':g.door?'出门':'离开';
        text(this.leave.querySelector('span'),out);
        this.leave.setAttribute('aria-label',out);
        this.leave.setAttribute('aria-keyshortcuts','Backspace');
        this.leave.title=(g.door?out:'离开'+title(g.place)+'，回到大地图')+'（Backspace）';
        for(const q of g.sites){
            const caption=showName(q,g.natural);
            const el=this.button(this.pins,'pin','site',caption);
            el.dataset.site=q.key;el.dataset.state=g.natural?q.role:doorStatus(q)||q.role;
            el.innerHTML=(q.story?storySeal:q.role==='exit'?icon('leave'):q.role==='sign'?icon('sign'):q.house?icon('door'):'<i></i>')+'<span></span>';
            text(el.querySelector('span'),caption);
            el.hidden=true;this.post.set(q,{el});
        }
        this.main.focus({preventScroll:true});
        this.mask.hidden=true;
    }
    run(action){
        const g=this.g;
        if(g.result||g.open&&['leave','map','act','speed','focus','bag'].includes(action))return;
        if(g.open)this.release?.();
        this.main.focus({preventScroll:true});
        switch(action){
            case 'prev':case 'next':this.cycle(action==='prev'?-1:1);break;
            case 'confirm':g.choose();this.scene.refocus();break;
            case 'close':case 'dismiss':g.dismiss();break;
            case 'guide':g.pointOut(g.sites[g.mapIndex]);this.scene.refocus();break;
            case 'pack':case 'team':case 'settings':
                if(!g.open){this.release?.();g.cancel();g.complete(action)}
                break;
            case 'bag':this.release?.();g.satchel();break;
            case 'speed':g.speed=g.speed===2?1:2;g.ctx.setSpeed?.(g.speed);break;
            case 'map':this.command('notes');break;
            case 'leave':this.command('leave');break;
            case 'focus':this.scene.refocus();if(g.goalHint)g.select(g.goalHint);break;
            case 'act':this.command('act');break;
        }
    }
    cycle(delta){
        const g=this.g;
        if(g.open?.kind!=='notes')return;
        g.mapIndex=(g.mapIndex+delta+g.sites.length)%g.sites.length;
        this.chart?.follow();this.plan();
    }
    resize(){this.fixed=null;for(const a of this.post.values())a.w=0;this.plan()}
    plan(){
        if(this.g.open?.kind!=='notes'||!this.planCanvas?.isConnected)return;
        this.planHits=this.chart?this.chart.draw():streetPlan(this.planCanvas,this.g);
        const q=this.g.sites[this.g.mapIndex];
        text(this.placeText,venueName(q));
        const kind=q.stop?this.g.natural?keyFor(q,true):statusText(q.stop):q.role==='exit'?'出口':q.role==='hall'?'入内':
            q.role==='archive'?'旧闻':q.role==='light'?'灯火':'路标';
        const parts=[q.district,kind].filter(Boolean);
        if(q.stop&&this.g.visited.has(q.key))parts.push('到访过');
        text(this.placeState,parts.join(' · '));
        this.planCanvas.dataset.focus=q.key;
    }
    showDialog(){
        const g=this.g;
        if(g.open===this.dialog)return;
        this.pointer=null;this.scene.hover=this.scene.cursor=null;this.canvas.style.cursor='';
        this.dialog=g.open;
        this.closeChart?.();this.closeChart=null;this.card.hidden=false;
        hide(this.sheet,!g.open);
        for(const n of [this.pins,this.tools,this.act,this.stick,this.road])n.inert=!!g.open;
        if(!g.open){this.chart=null;delete this.host.dataset.view;this.main.focus({preventScroll:true});return}
        this.release?.();
        const {kind,q}=g.open;
        this.sheet.dataset.kind=kind;
        this.sheet.dataset.key=q?.key||'';
        this.host.dataset.view=kind;
        if(g.natural&&(kind==='notes'||kind==='archive')){
            this.card.hidden=true;
            this.closeChart=localChart(this.sheet,g,this.signal);
            this.sheet.querySelector('.lc-close')?.focus({preventScroll:true});
            return;
        }
        this.body.replaceChildren();this.actions.replaceChildren();this.body.scrollTop=0;
        const btn=(key,label,prime=false)=>this.button(this.actions,'normal'+(prime?' primary':''),key,label);
        if(kind==='leave'){
            text(this.type,'离开');text(this.heading,'离开'+title(g.place)+'？');
            btn('close','继续走走');btn('confirm','离开',true);
        }else if(kind==='notes'){
            text(this.type,'地图');text(this.heading,g.door?this.title.textContent:title(g.place));
            const holder=node(this.body,'div','plan');
            this.planCanvas=node(holder,'canvas');
            this.planCanvas.setAttribute('aria-label','选择地点');
            const place=node(this.body,'div','place');
            this.button(place,'change','prev','上一处',icon('prev'));
            const caption=node(place,'div','caption');
            this.placeText=node(caption,'b');this.placeState=node(caption,'em');
            this.button(place,'change','next','下一处',icon('next'));
            btn('guide','指路');btn('confirm','步行前往',true);
            this.chart=g.world.city?cityChart(this,holder,this.planCanvas):null;
            if(!this.chart)this.planCanvas.addEventListener('click',e=>{
                const r=this.planCanvas.getBoundingClientRect();
                const q=mapPick(this.planHits,at(e.clientX-r.left,e.clientY-r.top));
                if(q){g.mapIndex=g.sites.indexOf(q);this.plan()}
            });
            this.plan();
        }else if(kind==='archive'){
            text(this.type,title(g.place));text(this.heading,'旧闻');
            const rows=g.stops.filter(s=>s.status==='done'&&s.clue);
            if(!rows.length)node(this.body,'div','','这一带尚未记下线索。');
            for(const s of rows){node(this.body,'strong','',s.title);node(this.body,'p','',s.clue)}
            btn('close','合卷');
        }else if(kind==='visit'){
            const s=q.stop;
            text(this.type,[title(g.place),statusText(s)].filter(Boolean).join(' · '));
            text(this.heading,s.title);
            if(s.speaker&&s.speaker!=='_')node(this.body,'strong','',s.speaker);
            const desc=!g.visitor?s.reason||s.lock||s.detail:s.detail;
            if(desc)node(this.body,'div','',String(desc));
            btn('close',g.visitor?'先走走':'知道了');
            if(g.visitor)btn('confirm',s.status==='done'?s.type==='activity'?'再试一次':'回顾':s.status==='active'?'继续':'前往',true);
        }
        this.card.setAttribute('aria-label',this.heading.textContent);
    }
    boxes(){
        const base=this.canvas.getBoundingClientRect(),list=[];
        const tools=this.leave.closest('#long-town-tools')?.querySelector('#tools');
        for(const el of [this.here,this.leave.parentElement||this.tools,tools,this.stick,this.act,this.status]){
            if(!el)continue;
            const b=el.getBoundingClientRect();
            if(b.width&&b.height)list.push({x:b.left-base.left-3,y:b.top-base.top-3,w:b.width+6,h:b.height+6});
        }
        return this.fixed=list;
    }
    arrange(local){
        const g=this.g,v=this.scene,s=v.size;
        if(!s)return;
        const actor=v.screen(g.hero),t=v.tile;
        const avoid=[...(this.fixed||this.boxes()),{x:actor.x-.23*t,y:actor.y-.83*t,w:t*.46,h:t*.94}];
        if(g.natural)for(const a of v.ensemble||[])avoid.push({x:a.x-.225*t,y:a.y-1.01*t,w:.45*t,h:1.02*t});
        const target=g.pending||g.goalHint;
        const pending=target?.alias?g.sites.find(q=>q.key===target.alias):target;
        const bias=q=>q===pending?-4:q===v.hover?-3:q===local?-2:q.stop?.status==='active'?-1:q.role==='sign'?2:0;
        const list=v.labels.slice().sort((a,b)=>bias(a.q)-bias(b.q)||distance(actor,a.p)-distance(actor,b.p));
        const seen=new Set();
        for(const {q,p,top,door,roof} of list){
            const record=this.post.get(q);
            if(!record)continue;
            const {el}=record,{story}=q;
            const compact=g.natural&&q.role!=='exit'&&q!==local&&q!==pending&&q!==v.hover;
            if(compact&&!story)continue;
            const visible=door.x>=-3&&door.x<s.x+3&&door.y>2&&door.y<s.y-8;
            if(!story&&g.world.city&&q.role==='hall'&&local!==q&&q!==pending&&distance(q,g.hero)>5.1)continue;
            // A gate can still be in view while its foot is just below the
            // viewport. Keep the label attached to the visible lintel.
            const gateInView=g.natural&&(q.role==='exit'||story)&&p.x>0&&p.x<s.x&&p.y>=s.y&&(roof??top)<s.y-12;
            if(!visible&&!gateInView&&!(p.x>0&&p.x<s.x&&p.y>0&&p.y<s.y))continue;
            if(story&&record.compact!==compact){
                record.compact=compact;record.w=0;
                el.toggleAttribute('data-symbol',compact);
            }
            if(g.natural||q.presence!==undefined){
                const name=q.role==='scenery'?(q.link?'走下石阶':keyFor(q,true)+q.name):
                    g.natural&&!q.house&&q.stop?objectCaption(q,keyFor(q,true)):showName(q,g.natural);
                const hot=g.natural&&local===q&&!g.path.length;
                if(hot!==record.hot){
                    record.hot=hot;record.w=0;
                    el.toggleAttribute('data-key',hot);
                    if(hot)el.setAttribute('aria-keyshortcuts','E');
                    else el.removeAttribute('aria-keyshortcuts');
                }
                const label=story?name+'，有剧情':name;
                if(el.getAttribute('aria-label')!==label){
                    el.setAttribute('aria-label',label);text(el.querySelector('span'),name);record.w=0;
                }
            }
            hide(el,false);
            if(!record.w){record.w=el.offsetWidth;record.h=el.offsetHeight}
            const {w,h}=record;
            const mid=p.x-w*.5;
            const positions=[];
            if(story){
                // A cropped roof can sit under the top bar. Slide down its
                // own facade, never project a distant seal onto the road.
                const ridge=roof??top;
                for(const x of [mid,mid+.46*t,mid-.46*t]){
                    const left=clamp(x,5,s.x-w-5);
                    let y=Math.max(3,ridge-h*.5);
                    for(const b of this.fixed){
                        if(b.y<s.y*.25&&overlaps({x:left,y,w,h},b))y=b.y+b.h+3;
                    }
                    positions.push([left,y],[left,p.y-.42*t-h*.5]);
                }
            }else{
                positions.push([mid,top-h],[mid,p.y+t*(q.house?.62:.16)],
                    [p.x+.41*t,p.y-h-.23*t],[p.x-.41*t-w,p.y-h-.23*t]);
            }
            if(q===pending||q===local||q.house&&!story)positions.push([door.x-w*.5,door.y+.28*t]);
            let rect;
            for(const [x,y]of positions){
                const a={x:clamp(x,5,s.x-w-5),y:clamp(y,3,s.y-h-5),w,h};
                if(story&&q!==pending&&q!==local&&
                    (a.y+h*.5>p.y+t*.18||Math.abs(a.x+w*.5-p.x)>t*.94))continue;
                if(avoid.some(b=>overlaps(a,b)))continue;
                rect=a;break;
            }
            if(!rect){hide(el,true);continue}
            el.style.transform='translate3d('+rect.x.toFixed(2)+'px,'+rect.y.toFixed(2)+'px,0)';
            el.toggleAttribute('data-near',local===q);
            el.toggleAttribute('data-hover',v.hover===q);
            avoid.push(rect);seen.add(q);
        }
        for(const [q,a]of this.post)if(!seen.has(q))hide(a.el,true);
        const dragging=Math.abs(v.pan.x)+Math.abs(v.pan.y)>7;
        hide(this.road,!dragging&&(!pending||seen.has(pending)));
        if(!this.road.hidden){
            const a=dragging?actor:v.screen(pending);
            const angle=Math.atan2(a.x-s.x*.5,s.y*.5-a.y)*180/Math.PI;
            this.road.querySelector('svg').style.transform='rotate('+angle+'deg)';
            text(this.road.querySelector('span'),dragging?'回到人物':g.natural&&pending.stop&&!pending.house?objectCaption(pending,keyFor(pending,true)):venueName(pending));
        }
    }
    sync(){
        const g=this.g,local=g.closest();
        this.showDialog();
        if(g.world.city){
            const z=g.world.city.region(g.hero);
            if(z!==this.lastArea){
                this.lastArea=z;this.fixed=null;
                text(this.area,z.name);this.host.dataset.district=z.name;
            }
        }else delete this.host.dataset.district;
        text(this.speed,g.speed+'×');
        this.speed.setAttribute('aria-pressed',String(g.speed===2));
        if(g.open)return;
        const action=g.path.length?'停步':local?.role==='light'&&g.world.interior.light?'调暗':local?keyFor(local,g.natural):'调查';
        text(this.act.querySelector('span'),action);
        this.act.setAttribute('aria-label',action);
        this.act.toggleAttribute('data-live',!!(local||g.path.length));
        hide(this.note,!g.notice||g.now>g.until);
        if(!this.note.hidden){
            text(this.note,g.notice);
            this.note.toggleAttribute('data-near',!!g.noticeNear);
        }
        this.refreshPointer();
        this.arrange(local);
    }
    dispose(){this.closeChart?.();this.unmount?.();this.host.remove();this.post.clear()}
}
