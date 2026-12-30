import {clamp,at,distance,project} from './terrain.mjs';
import {bearing} from './game.mjs';
import {style} from './look.mjs';
import {signPath} from './signs.mjs';

const icons={
    guide:'<path d="M4 20 9 4l6 3 5-3-2 15-5 2-6-3-3 2Zm5-16L7 18m8-11-2 14"/><path d="m4 20 4-3"/>',
    notes:'<path d="M5 3h14v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 0v18M2 7h3m-3 5h3m-3 5h3m6-10h5m-5 4h5"/>',
    leave:'<path d="M10 5 3 12l7 7M3 12h12c4 0 6 3 6 8"/>',
    focus:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M2 12h3m14 0h3M12 2v3m0 14v3"/>',
    track:'<path d="M3 8C1 2 9 0 10 8v4H4L3 8Zm1 7h6v2c0 4-6 3-6 0Zm10-4c0-8 8-6 7 1l-1 3h-6Zm0 7h6v1c0 4-6 4-6 0Z"/>',
    next:'<path d="m5 12 14-8-4 8 4 8Z" transform="rotate(180 12 12)" fill="currentColor"/>',
    mark:'<path d="M12 1 21 12 12 23 3 12Z"/><path d="m12 7 4 5-4 5-4-5Z" fill="currentColor"/>',
    gate:'<path d="M3 9h18L12 3 3 9Zm3 0v11m12-11v11M3 21h18m-11-1v-7h4v7"/>',
    done:'<path d="m4 12 5 5L20 6" stroke-width="2.4"/>'
};
const icon=(id)=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[id]+'</svg>';
const pinIcon=(kind,q)=>kind==='mark'?'<svg viewBox="-13 -13 26 26" aria-hidden="true"><path d="'+signPath(q.symbol)+'"/></svg>':icon(kind);
function markup(){
    return '<style>'+style+'</style><main tabindex="-1" role="application" aria-label="江湖探索">'+
      '<canvas aria-label="行走地图"></canvas><div class="mist"></div><div class="pins"></div>'+
      '<section class="info"><div class="quest"><div class="place"><b class="mode"></b><h1></h1><b class="count"><span></span><i></i></b></div>'+
      '<p class="goal"></p><div class="field-note" aria-live="polite" hidden><b></b><p></p><button data-press="close">记下</button></div></div>'+
      '<div class="status"><span></span><div class="watch" hidden><i></i></div></div></section>'+
      '<div class="tools">'+[['guide','指路'],['notes','行记'],['leave','离开']].map(([id,title])=>
        '<button class="tool" data-press="'+id+'" aria-label="'+title+'">'+icon(id)+title+'</button>').join('')+'</div>'+
      '<div class="fallback"><span><kbd>方向键</kbd> 行走</span><span><kbd>空格</kbd> 行动</span><span><kbd>H</kbd> 指路</span><span>拖动环顾</span></div>'+
      '<div class="commands"><button class="sub" data-press="mode" hidden></button><button class="action" data-press="act">调查</button></div>'+
      '<button class="resetpan" data-press="focus" hidden>'+icon('focus')+'归位</button>'+
      '<div class="stick" role="group" aria-label="方向摇杆" hidden><svg viewBox="-50 -50 100 100">'+
      '<circle cx="0" cy="0" r="28" opacity=".32" stroke-width=".7"/>'+
      [0,90,180,270].map(a=>'<path transform="rotate('+a+')" d="m0-39-5 8 5-1.7 5 1.7Z" fill="currentColor" stroke="none"/>').join('')+
      '</svg><div class="knob"></div></div><div class="notice" role="status" aria-live="polite" hidden></div>'+
      '<div class="curtain" hidden><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="panel-title">'+
      '<header class="sheet-head"><i></i><h2 id="panel-title"></h2></header><div class="body" tabindex="0"></div>'+
      '<footer class="actions"></footer></section></div><div class="load">循路而行</div></main>';
}
function text(node,value){if(node.textContent!==value)node.textContent=value}
function node(tag,t,cls){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(t!==undefined)el.textContent=t;
    return el;
}
const flag=(el,key,t)=>{if(el.hasAttribute(key)!==!!t)el.toggleAttribute(key,!!t)};
const hide=(el,t)=>{if(el.hidden!==!!t)el.hidden=!!t};
const pos=(x,y)=>'translate3d('+Math.round(x*2)/2+'px,'+Math.round(y*2)/2+'px,0)';
function collides(r,s,gap=3){
    return r.x< s.x+s.w+gap&&r.x+r.w+gap>s.x&&r.y<s.y+s.h+gap&&r.y+r.h+gap>s.y;
}

export class HUD {
    constructor(root,signal){
        this.host=node('div');
        this.host.className='long-exploration';
        this.dom=this.host.attachShadow({mode:'open'});
        this.dom.innerHTML=markup();
        root.appendChild(this.host);
        this.get=s=>this.dom.querySelector(s);
        for(const name of ['main','canvas','h1','mode','status','info','goal','count','action','sub','notice',
              'resetpan','stick','knob','curtain','body','actions','pins','fallback','load']){
            this[name]=this.get(['main','h1','canvas'].includes(name)?name:'.'+name);
        }
        this.rawMode=this.get('.status span');this.watch=this.get('.watch');
        this.meter=this.get('.watch i');this.progress=this.get('.count span');
        this.pinSet=new Map();this.hit=new WeakMap();
        this.main.addEventListener('click',e=>{
            const el=e.target.closest('button');
            if(!el||el.hidden||!this.command)return;
            const q=this.hit.get(el);
            this.command(el.dataset.press||(q?'site':''),q);
        },{signal});
        this.touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
        this.main.focus({preventScroll:true});
    }
    bind(game,scene){
        this.g=game;this.scene=scene;
        const {spec}=game;
        text(this.mode,game.info[0]);text(this.h1,spec.title);
        this.panelGeneration=-1;
        this.h1.title=spec.name||spec.title;
        this.mode.title=game.info[2];
        flag(this.stick,'data-fast',game.speed===2);
        this.main.dataset.mode=game.kind;
        text(this.get('.count i'),'/'+spec.need);
        text(this.goal,spec.goal);
        this.visiblePins=[];
        this.resize();
    }
    resize(){
        if(!this.scene?.size)return;
        const {x:w,y:h}=this.scene.size;
        const touch=this.touch||w<h;
        const long=w<=h&&[...this.h1.textContent].length*Math.min(25,Math.max(18,.0525*w))>w-289;
        flag(this.h1,'data-long',long);flag(this.info,'data-long',long);
        hide(this.stick,!touch);hide(this.fallback,touch||w<830);
        const inner=this.main.getBoundingClientRect();
        const inside=e=>{
            const r=e.getBoundingClientRect();
            return {x:r.x-inner.x,y:r.y-inner.y,w:r.width,h:r.height};
        };
        this.top=inside(this.info);
        this.protected=[this.top,...['.tools','.commands','.stick','.fallback'].map(s=>inside(this.get(s)))].filter(b=>b.w>0);
        this.panRect=inside(this.resetpan);
        this.margin=Math.min(16,Math.max(8,w*.021));
        this.mobile=touch;
        for(const el of this.pinSet.values())el._text=null;
    }
    ready(){hide(this.load,true);this.resize()}
    statusLine(){
        const g=this.g;
        if(g.inline)return g.fieldAction==='启程'?'点「启程」记下线索，前往出口':'接着走或点「'+g.fieldAction+'」记下线索';
        if(g.waitingForAlly)return '等人跟上，一起走';
        if(g.enough)return '线索已齐，点「启程」前往出口';
        if(g.kind==='order'){
            const previous=g.found.at(-1);
            return previous?'「'+g.sites.find(q=>q.id===previous).title+'」 → 「'+g.next.title+'」':'先查「'+g.next.title+'」';
        }
        if(g.kind==='trace')return g.tracked<g.tracks.length?(g.pending?'循迹中，转向可停下':'点「循迹」跟上路迹'):'路迹尽头 · '+g.next.title;
        if(g.kind==='escort'){
            const d=distance(g.hero,g.ally);
            return d<1.62?(g.together?'并肩同行，等两人到齐':'点「同行」放慢脚步'):d>2.4&&g.action==='招呼'?'有人落后，点「招呼」':g.now-g.called<3?'正在赶来':'慢些走，等人跟上';
        }
        if(g.kind==='stealth')return g.spotted?'行迹暴露':g.hidden?'已隐蔽':g.aware>.03?'快离开扇形视野':!g.travelled&&g.found.length?'这里安全，等视野移开再走':g.crouch?'潜步中，绕开视野':'避开扇形视野 · 潜步降低察觉';
        if(g.kind==='search'){
            const q=g.desired(),d=distance(q,g.hero);
            if(g.visible(q))return '走近查看「'+q.title+'」';
            return '向'+bearing(g.hero,q)+'方细查 · '+(d<4.5?'就在附近':d<7?'还有几步':'跟着金色指针');
        }
        return g.info[1];
    }
    sync(){
        const g=this.g;
        const status=this.statusLine();
        const change=this.rawMode.textContent!==status;
        text(this.rawMode,status);
        text(this.progress,String(g.found.length));
        const message=g.notice&&g.notice.until>g.now&&!g.open?g.notice.text:'';
        hide(this.notice,!message);
        if(message)text(this.notice,message);
        flag(this.status,'data-hot',g.aware>.08||g.spotted);
        hide(this.watch,g.kind!=='stealth');
        if(g.kind==='stealth')this.meter.style.transform='scaleX('+g.aware.toFixed(3)+')';
        const action=g.inline?g.fieldAction:g.action;
        const id=g.inline?'proceed':'act';
        if(this.action.dataset.press!==id)this.action.dataset.press=id;
        text(this.action,action);
        flag(this.action,'data-glow',!!g.closest());
        hide(this.sub,g.kind!=='stealth'&&g.kind!=='escort');
        if(!this.sub.hidden){
            const stealth=g.kind==='stealth',on=stealth?g.crouch:g.together;
            this.sub.setAttribute('aria-pressed',String(on));
            text(this.sub,stealth?(on?'快行':'潜步'):(on?'先行':'同行'));
        }
        const free=Math.hypot(this.scene.pan.x,this.scene.pan.y)>8;
        if(this.resetpan.hidden===free){hide(this.resetpan,!free);this.resize()}
        if(this.panelGeneration!==g.generation){
            this.panelGeneration=g.generation;
            this.renderPanel();
        }
        if(change)this.resize();
        if((!g.open||g.inline)&&this.scene?.size)this.layout();
    }
    pin(key){
        if(this.pinSet.has(key))return this.pinSet.get(key);
        const b=node('button',undefined,'pin');
        b.type='button';
        this.pins.append(b);this.pinSet.set(key,b);
        return b;
    }
    layout(){
        const g=this.g,v=this.scene,w=v.size.x,h=v.size.y;
        const used=new Set(),avoid=this.protected.slice();
        if(!this.resetpan.hidden)avoid.push(this.panRect);
        const hero=v.screen(g.hero),body={x:hero.x-v.tile*.24,y:hero.y-v.tile*1.02,w:v.tile*.48,h:v.tile*1.1};
        avoid.push(body);
        if(g.ally){
            const friend=v.screen(g.ally);
            avoid.push({x:friend.x-v.tile*.2,y:friend.y-v.tile*.93,w:v.tile*.4,h:v.tile*.98});
        }
        const preferred=g.pending||g.desired(),near=g.closest();
        const sorted=v.labels.slice().sort((a,b)=>{
            const score=q=>q===preferred?-3:q===near?-2:q.done?2:q.role==='track'?-1:0;
            return score(a.q)-score(b.q);
        });
        for(const {q,p,top,track,gate} of sorted){
            if(g.inline&&q===g.open.site)continue;
            const active=q===preferred||q===near&&g.kind!=='order';
            const m=this.margin;
            const underHeader=p.x>this.top.x-23&&p.x<this.top.x+this.top.w+23&&top<this.top.y+this.top.h+12;
            const off=underHeader||p.x<m||p.x>w-m||top<m||top>h-29||p.y<4;
            if(off&&q.done||track&&!off&&distance(g.hero,q)<1.62)continue;
            const letter=g.kind==='order'&&q.role==='site'&&!q.done;
            const kind=q.done?'done':off?'next':track?'track':gate?'gate':'mark';
            const title=q.done?'':gate?'出口':track?'循迹':q.title;
            const key=q.role==='site'?'site'+q.index:q.role;
            const b=this.pin(key);
            const cache=kind+'/'+title+'/'+q.symbol;
            if(b._text!==cache){
                b.innerHTML=pinIcon(kind,q);b._drift=false;
                b.append(node('span',title));b._text=cache;
                flag(b,'data-edge',off);
                flag(b,'data-done',!!q.done);
                flag(b,'data-goal',gate);
                flag(b,'data-letter',letter);
                b.setAttribute('aria-label',q.done?'回看'+q.title:title);
                b._icon=b.firstElementChild;
                b.hidden=false;
                b._w=b.offsetWidth;b._h=b.offsetHeight;
            }
            flag(b,'data-active',active&&!q.done);
            const width=b._w,height=b._h;
            let xx=p.x,yy=top-height*.5-1;
            if(off){
                const dx=p.x-w*.5,dy=top-h*.5;
                const limit=Math.min((w-width-2*m)/Math.max(.1,Math.abs(2*dx)),(h-height-2*m)/Math.max(.1,Math.abs(2*dy)));
                xx=w*.5+dx*limit;yy=h*.5+dy*limit;
            }
            if(off&&this.top.w>w*.8)yy=Math.max(yy,this.top.y+this.top.h+height*.5+9);
            const x=clamp(xx-width*.5,m,w-m-width),y=clamp(yy-height*.5,m,h-height-m);
            let pick=null;
            const options=[[0,0],[0,-1],[0,1],[0,-2],[0,2],[-1,0],[1,0],[0,3],[0,-3],[1,1],[-1,1],[0,4],[0,-4]];
            for(const [dx,dy] of options){
                const box={x:clamp(x+dx*width,m,w-width-m),y:clamp(y+dy*(height+7),m,h-height-m),w:width,h:height};
                if(!avoid.some(r=>collides(r,box))){pick=box;break}
            }
            if(!pick&&active&&!q.done){
                // On small or rotated screens the exact bearing can land
                // behind the header, joystick or a companion. Keep one
                // actionable label on the closest free side of the screen.
                let cost=Infinity;
                for(const sx of [m,w-width-m,x]){
                    for(let sy=m;sy+height<=h-m;sy+=9){
                        const box={x:sx,y:sy,w:width,h:height};
                        const delta=Math.hypot(sx-x,sy-y);
                        if(delta<cost&&!avoid.some(r=>collides(r,box))){cost=delta;pick=box}
                    }
                }
            }
            if(!pick||!off&&!active&&Math.hypot(pick.x-x,pick.y-y)>72)continue;
            const drift=!off&&!q.done&&Math.hypot(pick.x-x,pick.y-y)>23;
            flag(b,'data-shift',drift);
            if(drift!==b._drift){
                b._icon.outerHTML=drift?icon('next'):pinIcon(kind,q);
                b._icon=b.firstElementChild;b._drift=drift;
            }
            if(off||drift){
                const a=Math.atan2(p.y-pick.y-height*.5,p.x-pick.x-width*.5);
                b._icon.style.transform='rotate('+a.toFixed(3)+'rad)';
            }else b._icon.style.transform='';
            avoid.push(pick);used.add(key);
            b.dataset.marker=String(q.role==='site'?q.id:q.role);
            this.hit.set(b,q);b.hidden=false;b.style.transform=pos(pick.x,pick.y);
        }
        for(const [key,b] of this.pinSet)hide(b,!used.has(key));
    }
    renderPanel(){
        const g=this.g,p=g.open;
        const field=this.get('.field-note');
        hide(this.curtain,!p||g.inline);
        hide(field,!g.inline);hide(this.goal,!!g.inline);
        this.info.toggleAttribute('data-note',!!g.inline);
        if(g.inline){
            text(field.querySelector('b'),p.site.title);
            text(field.querySelector('p'),p.site.text);
        }
        flag(this.curtain,'data-read',p?.kind==='read');
        flag(this.curtain,'data-deduce',p?.kind==='read'&&g.kind==='order'&&g.visits(p.site).length>1);
        for(const s of ['.pins','.tools','.commands','.stick','.resetpan'])this.get(s).inert=!!p&&!g.inline;
        if(!p||g.inline){this.main.focus({preventScroll:true});this.resize();return}
        const content=this.body;
        content.replaceChildren();this.actions.replaceChildren();
        const heading=(seal,title)=>{text(this.get('.sheet-head i'),seal);text(this.get('h2'),title)};
        const add=(label,id,main=false,danger=false,site=null)=>{
            const b=node('button',label,danger?'danger':'');
            b.dataset.press=id;
            if(main)b.dataset.main='';
            if(site)this.hit.set(b,site);
            this.actions.append(b);
        };
        if(p.kind==='read'){
            const q=p.site;
            heading(q.done?'回看':g.info[0],q.title);
            content.append(node('p',q.text));
            const count=g.found.length+(q.done?0:1);
            if(q.done)add('合上','close',true);
            else if(g.visits(q).length){
                const targets=g.visits(q);
                const choice=g.kind==='order';
                if(targets.length>1){
                    // A short sentence already written for the next clue may
                    // suggest the connection. No invented riddle or fake lead.
                    const hint=targets[0].text.match(/^[^。！？\n]{3,26}[。！？]/)?.[0];
                    const stem=choice&&hint&&!targets.some(t=>hint.includes(t.title))?hint:'';
                    content.append(node('p',choice?stem+'接着该查哪一处？':'还想去看看哪一处？','ask'));
                }
                add('记下','close');
                const list=choice&&g.spec.seed%2?targets.slice().reverse():targets;
                for(const t of list)add(t.title,'proceed',t===targets[0],false,t);
            }else{
                add('记下','close');
                const last=count>=g.spec.need;
                const label=g.ally?(last?'一同离开':'并肩同往'):g.guards.length?(last?'潜步离开':'潜步前行'):last?'去出口':'接着找';
                add(label,'proceed',true);
            }
        }else if(p.kind==='notes'){
            heading('行记',g.spec.name||g.spec.title);
            content.append(node('p',g.spec.goal));
            content.append(node('p',g.info[2],'note'));
            const dl=node('dl');
            for(const id of g.found){
                const q=g.sites.find(t=>t.id===id);
                if(q)dl.append(node('dt',q.title),node('dd',q.text));
            }
            content.append(dl);
            if(g.kind==='order'&&!g.enough)content.append(node('p','查证次序　'+g.sites.map(q=>(q.done?'✓ ':'')+q.title).join(' → '),'note'));
            if(g.found.length<g.spec.need)content.append(node('p','还要查明 '+(g.spec.need-g.found.length)+' 条线索。','note'));
            add('回起点','retry');add('指路','guide');add('合上','close',true);
        }else if(p.kind==='retry'){
            heading('行记','回到起点？');
            content.append(node('p','从入口再走一遍，已查明的线索仍记在行记里。'));
            add('回起点','restart');add('继续探索','close',true);
        }else if(p.kind==='leave'){
            heading('行记','离开'+g.spec.title+'？');
            content.append(node('p',g.enough?'线索已齐，走到出口才能完成探索。':'已查 '+g.found.length+' 条，共需 '+g.spec.need+' 条。'));
            if(g.found.length)content.append(node('p','重返此处不必重复查找。离开游戏前记得存档。','note'));
            add('先离开','back',false,true);add('继续探索','close',true);
        }
        this.body.scrollTop=0;
        this.get('.actions [data-main]')?.focus({preventScroll:true});
    }
    dispose(){this.host.remove()}
}
