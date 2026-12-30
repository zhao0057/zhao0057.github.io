// The compact field orders are an alternate view of the same Encounter.
// None of these controls grants skills, spends inventory or alters the roster.
import {button,copy,esc,icon,image,send,teammates,enemies} from './hud.mjs';
import {arrivalText,basic,cover,inside,instructions,living,objective,options,reinforcements,
    remaining,steps,summary,traits,waiting} from './field.mjs';

const paint=(node,markup)=>{
    if(node._paint===markup)return;
    node.innerHTML=markup;node._paint=markup;
};
const row=(id,name,key,extra='')=>button(id,'<span>'+name+'</span>'+extra,'title="'+name+
    (key?' ('+key+')':'')+'" aria-label="'+name+'" aria-current="false"');
export function highlight(s,id){
    const choices=[...s.ui.actions.children];
    const next=choices.find(b=>b.dataset.jb===id)||choices[0];
    if(!next)return;
    for(const button of choices)button.setAttribute('aria-current',String(next===button));
    s.order=next.dataset.jb;
}
function commands(s){
    const {active:u,g}=s;
    return row('move',g.pending?'撤步':'移动','1',g.pending?'':'<small>'+steps(g,u)+'格</small>')+
        row('attack','攻击','2')+row('art','武功','3')+
        (u.arts.some(a=>a.shape==='heal')?row('heal','医疗','5'):'')+
        (waiting(g).length>1?row('wait','等待','Tab'):'')+
        row('party','状态','T')+row('guard','休息','4');
}
function gauge(label,value,max,extra=''){
    return '<span class="jd-meter '+extra+'"><span>'+label+'</span><i><b style="width:'+
        Math.min(100,max?100*value/max:0)+'%"></b></i><small>'+value+' / '+max+'</small></span>';
}
function actor(s){
    const {active:u,g}=s;
    const suffix=s.busy?'':g.pending?'已移动':'余 '+steps(g,u)+' 格';
    return image(u)+'<span class="jd-copy"><span class="jd-name"><strong class="jd-cut">'+esc(u.name)+
        '</strong><small>'+(u.shield?'护盾 '+u.shield+'　':'')+suffix+'</small></span>'+
        gauge('生命',u.hp,u.maxHp)+gauge('内力',u.mp,u.maxMp,'jd-mp')+'</span>';
}
function roster(s){
    return s.g.party.length<=1?'':s.g.party.map(v=>button('ally-'+v.key,image(v)+
        (v.acted||!v.hp?'<small>'+(v.hp?'已动':'倒下')+'</small>':'<span><i style="width:'+100*v.hp/v.maxHp+'%"></i></span>'),
        'class="jd-ally" title="'+esc(v.name)+'　'+v.hp+'/'+v.maxHp+'" aria-label="'+esc(v.name)+
        '" aria-current="'+(v===s.active)+'"'+(!v.hp||v.acted||s.busy?' disabled':''))).join('');
}
function toolbar(s){
    const {g,view}=s;
    const full=view.tile<=view.fit+.2;
    // The roster's real level is fixed at encounter creation, even on retry.
    const level=g.units.find(u=>u.team===-1)?.level,count=remaining(g);
    const strength=count&&level?'<small class="jd-strength">'+level+' 级</small>':'';
    return button('party','我方 '+living(g,1).length+' 人','title="查看队伍 (T)"')+
        button('enemy','敌方 '+count+' 人'+strength,'title="查看敌阵 (R)　'+esc(g.suggestion)+'"')+
        button('zoom',icon(full?'zoom':'fit'),'title="缩放战场 (F)" aria-label="缩放战场"')+
        button('speed',s.speed+'×','title="演出速度"')+
        button('quit',icon('quit'),'title="离开战斗" aria-label="离开战斗"');
}
function fieldOrder(g){
    if(g.goal==='escape'&&g.title==='牛家村夺马')return g.leader.name+'走到金色出口';
    if(g.goal==='defeat'&&g.title==='护住幼鹿')return '击退围攻的清兵';
    return g.goal==='defeat'?(g.duel?'单挑':'击退对手'):g.goal==='hold'&&!g.breach?'守住阵眼':objective(g);
}
function battleAdvice(g){
    if(g.goal==='escape'&&g.title==='牛家村夺马')
        return '由'+g.leader.name+'走到标着“出口”的金格即可突围，无须击败所有官兵。队长倒下则突围失败。';
    if(g.goal==='defeat'&&g.title==='护住幼鹿')
        return '把总在阵外发令。姑娘已抱起小鹿，击退眼前的清兵即可。';
    return instructions(g);
}
function heading(g){
    const goal=fieldOrder(g);
    const final=g.turn===g.limit;
    return '<strong class="jd-cut">'+esc(g.title)+'</strong><span class="jd-cut">'+esc(goal)+'</span>'+
        '<small'+(final?' class="jd-final"':'')+' title="回合上限 '+g.limit+'">'+
        (final?'最后一回合':'回合 '+g.turn+' / '+g.limit)+'</small>';
}
const cancel=()=>button('undo','取消','title="取消 (Esc)"');
function walkDetail(g,u,pr){
    if(reinforcements(g).some(v=>v.p===pr.p))return '截停援军一轮';
    if(g.goal!=='defeat'&&inside(g,pr.p)){
        if(g.goal==='escape')return '抵达出口';
        if(g.goal==='rescue')return g.carrier==null?'救人后回到接应区':g.carrier===u.key?'送至接应区':'接应同伴';
        if(g.goal==='hold')return '守住阵眼';
        if(g.goal==='seize')return '占住要地';
    }
    return cover(g,pr.p)?'掩体减轻远攻':'';
}
function prompt(s){
    const {g,active:u,preview:pr,event:e}=s;
    if(s.modal==='victory')return '<strong>胜</strong><span>'+esc(g.reason)+'</span>';
    if(s.modal)return '';
    if(s.busy){
        if(s.undoRequested)return '撤步';
        if(e?.type==='cast')return '<em>'+esc(e.u.name)+'</em> '+esc(e.art.name)+(e.intercept?' · 援护':'');
        return '';
    }
    if(s.inOrders){
        if(s.notice)return esc(s.notice);
        if(s.order==='wait'&&g.pending)return '等待将先撤步，再换同伴行动';
        return '';
    }
    if(!pr){
        const art=s.art;
        const info=art?esc(art.name)+'　'+summary(art)+(art.cost?'　耗内力 '+art.cost:''):'可走 '+steps(g,u)+' 格';
        return '<span>'+(s.notice?esc(s.notice):info)+'</span>'+cancel();
    }
    if(pr.kind==='move'){
        const detail=walkDetail(g,u,pr);
        return '<span>走 '+pr.path.length+' 格'+(detail?'　'+detail:'')+'</span>'+send('confirm','确认移动',true)+cancel();
    }
    if(pr.kind==='look'){
        const v=pr.u;
        const distance=pr.ready?'':'够不到　';
        const info=v.team===0?'相邻可援护':v.team===1?(v.acted?'已行动':'待命'):
            distance+(pr.prediction?esc(pr.prediction.label):'射程 '+v.range+' 格');
        return image(v)+copy(esc(v.name)+'　'+v.hp+' / '+v.maxHp,info)+
            (pr.ready?send('findArt','选招',true):'')+cancel();
    }
    if(pr.kind==='guard'){
        const hp=Math.min(u.maxHp-u.hp,Math.ceil(u.maxHp*.1)),mp=Math.min(u.maxMp-u.mp,Math.ceil(u.maxMp*.28));
        const recovery=[hp?'生命 +'+hp:'',mp?'内力 +'+mp:''].filter(Boolean).join('　');
        const group=waiting(g).length>1;
        return copy('休息',recovery?recovery+'　减伤反击':'减伤反击')+
            send('confirm',group?'此人休息':'确认休息',true)+(group?send('defendAll','一起休息'):'')+cancel();
    }
    const {art,v,hits,path}=pr.pick;
    const heal=art.shape==='heal';
    const n=hits.find(hit=>hit.v===v)?.n||0;
    const after=Math.max(0,Math.min(v.maxHp,v.hp-n));
    const target=esc(v.label||v.name)+' '+v.hp+' → '+after;
    const price=art.cost?'耗内力 '+art.cost:'';
    const title=esc(art.name)+(hits.length>1?'　'+hits.length+' 人':'')+(path.length?'　走 '+path.length+' 格':'');
    const sub=target+(price?'　<b class="jd-expense">'+price+'</b>':'');
    return image(v)+copy(title,sub)+(!heal?send('art','换招'):'')+send('confirm',heal?'确认疗伤':'确认出招',true)+cancel();
}

export function showOrders(s){
    const {g,ui,host}=s;
    const headingMarkup=heading(g);
    if(!ui.actor.classList.contains('jd-frame')){
        ui.actor.classList.add('jd-frame');
        ui.actions.classList.add('jd-frame');
        ui.actor.setAttribute('aria-label','查看状态及切换队员');
        ui.actions.setAttribute('aria-label','战斗指令');
        ui.actions.setAttribute('role','group');
        ui.goal.title='战斗目标 (F1)';
    }
    paint(ui.goal,headingMarkup);paint(ui.tools,toolbar(s));paint(ui.actor,actor(s));paint(ui.rail,roster(s));
    ui.goal.disabled=s.busy;
    for(const b of ui.tools.children)b.disabled=s.busy&&!['speed','quit'].includes(b.dataset.jb);
    ui.actions.hidden=!s.inOrders||s.busy||!!s.modal;
    ui.actor.disabled=s.busy;ui.actor.hidden=s.modal==='victory';
    ui.rail.hidden=s.busy||!!s.modal;
    if(!ui.actions.hidden){
        paint(ui.actions,commands(s));
        highlight(s,s.order);
    }
    const text=prompt(s);
    paint(ui.call,text);ui.call.hidden=!text;
    ui.call.classList.toggle('jd-prompt',!s.modal&&!s.busy&&!s.inOrders);
    ui.call.classList.toggle('jd-win',s.modal==='victory');
    host.dataset.phase=s.modal||s.event?.type||(s.inOrders?'orders':s.mode);
    host.dataset.turn=g.turn;
}

export const techniqueList=(u,to,heal)=>heal?u.arts.filter(a=>a.shape==='heal'):
    [...(to?[basic(u)]:[]),...u.arts.filter(a=>a.shape!=='heal')];
export function blockedBy(g,u,a){
    if(u.mp<a.cost)return '内力不足';
    if(a.shape==='heal'&&!living(g,1).some(v=>v.hp<v.maxHp))return '无人受伤';
    return '距离太远';
}
function techniques(s,data){
    const {g,active:u}=s,{to,heal}=data;
    const list=techniqueList(u,to,heal).map(a=>{
        const ready=options(g,u,a).some(p=>!to||p.v===to);
        const amount=a.cost?'内力 '+a.cost:'回内力';
        return button('skill-'+(u.arts.indexOf(a)+1),
            copy(esc(a.name)+(a.cost?'　<em>'+a.level+' 级</em>':''),summary(a))+
            '<em>'+(ready?amount:blockedBy(g,u,a))+'</em>',ready?'':'disabled');
    });
    const title=heal?'医疗':to?'对'+esc(to.name)+'出招':'武功';
    return [title,'<p><i>'+esc(u.name)+'　内力 '+u.mp+' / '+u.maxMp+'</i></p>'+
        '<div class="jd-list">'+list.join('')+'</div>',send('dismiss','返回')];
}
function information(s){
    const {g}=s;
    const reserve=reinforcements(g).map(u=>esc(u.name)+'　'+arrivalText(u)+'入场');
    const bonus=[g.trait&&traits[g.trait],g.rank&&'见闻护盾 '+g.rank+'%'].filter(Boolean);
    const detail=s.assisted&&g.title==='护住幼鹿'?'拦住围攻的清兵，护下幼鹿':g.detail;
    return [esc(g.title),'<p>'+esc(detail)+'</p><p><em>'+esc(battleAdvice(g))+'</em></p>'+
        (reserve.length?'<p>'+reserve.join('<br>')+'<br>提前占住援位，可截住援军一轮。</p>':'')+
        (bonus.length?'<p>'+bonus.join('　')+'</p>':'')+
        '<p>方向键或 WASD 选指令。选格时同时按两个方向可斜走一格。回车或空格确认，Esc 或右键退回。</p>'+
        '<p>1 移动　2 攻击　3 武功　4 休息　5 医疗<br>Tab 换人　R 敌阵　T 状态　F 缩放</p>',send('dismiss','继续战斗',true)];
}
function defeat(s){
    const retry=s.retryAllowed;
    const easier=retry&&s.spec.count>2&&!s.assisted;
    const advice=s.g.tier>1||!retry?'<p class="jd-advice">'+esc(s.g.suggestion)+'</p>':'';
    return ['败下阵来','<p>'+esc(s.g.reason)+'</p>'+advice+'<p>'+esc(battleAdvice(s.g))+
        '</p><p>可先离开，整顿队伍再来。原队伍不受损。</p>',
        send('finish','离开')+(easier?send('helped','减敌再试'):'')+(retry?send('retry','重来',true):'')];
}
function opposition(s){
    const [title,body,actions]=enemies(s);
    return [title,'<p class="jd-advice">'+esc(s.g.suggestion)+'</p>'+body,actions];
}
export function orderPanel(s,kind,data){
    const [title,body,actions]=kind==='help'?information(s):kind==='party'?teammates(s):
        kind==='enemy'?opposition(s):kind==='skills'?techniques(s,data):kind==='end'?defeat(s):
        ['离开战斗','<p>再次进入时，本场战斗将从头开始。</p>',send('return','离开')+send('dismiss','继续战斗',true)];
    return '<h2>'+title+'</h2><div class="jd-scroll">'+body+'</div><div class="jd-actions">'+actions+'</div>';
}

// Desktop positions follow the 1920 × 1080 command, portrait and ribbon
// proportions. The board itself is sized to clear the commands and the feet.
export const orderSheet=String.raw`
.jy-duel.jd-classic {
    --gold:#f3c77a;--silk:#f7efdc;--jade:#9ddbc9;
    --front:clamp(13px,min(1.16vw,2.05vh),24px);
    --edge:clamp(12px,min(2.8vw,5vh),65px);
    --rail:clamp(39px,min(4.3vw,7.4vh),76px);
    --order-width:clamp(120px,min(11.3vw,20.1vh),240px);
    --head-top:clamp(8px,3.5vh,40px);
    font-size:var(--front)
}
.jd-classic .jd-frame,.jd-classic .jd-call.jd-prompt{
    border:1px solid #142623;border-radius:0;
    outline:1px solid #b28e4e;outline-offset:-4px;
    background:linear-gradient(122deg,#192f2efc,#112322fb 70%,#0e1d1dfc);
    box-shadow:inset 0 0 0 2px #071a18,0 4px 0 2px #0a171644,0 4px 8px #0006;
}
.jd-classic .jd-frame::after,.jd-classic .jd-call.jd-prompt::after{
    content:"";position:absolute;inset:4px;pointer-events:none;
    background:
      linear-gradient(#d7ae66,#d7ae66) top left/1.1em 1px,
      linear-gradient(#d7ae66,#d7ae66) top left/1px 1.1em,
      linear-gradient(#d7ae66,#d7ae66) top right/1.1em 1px,
      linear-gradient(#d7ae66,#d7ae66) top right/1px 1.1em,
      linear-gradient(#d7ae66,#d7ae66) bottom left/1.1em 1px,
      linear-gradient(#d7ae66,#d7ae66) bottom left/1px 1.1em,
      linear-gradient(#d7ae66,#d7ae66) bottom right/1.1em 1px,
      linear-gradient(#d7ae66,#d7ae66) bottom right/1px 1.1em;
    background-repeat:no-repeat
}
.jd-classic .jd-top {
    top:var(--head-top);left:0;right:0;align-items:stretch;gap:.6em;
    background:linear-gradient(to right,#0b1e1ef0,rgba(12,28,26,.80) 20%,#0b1d1b59 56%,#0b1d1be5);
    color:var(--silk);height:3.25em;min-height:42px
}
.jd-classic .jd-top .jd-frame,.jd-classic .jd-rack{
    background:none;box-shadow:none;border:0;outline:none
}
.jd-classic .jd-top .jd-frame::after,.jd-classic .jd-rack::after{display:none}
.jd-classic .jd-top button{height:100%;min-height:0}
.jd-classic .jd-goal{
    flex:1;gap:1.18em;max-width:none;padding:0 0 0 var(--edge);
    white-space:nowrap;justify-content:flex-start;overflow:hidden
}
.jd-classic .jd-goal::before,.jd-classic .jd-name::before{
    content:"";background:#db6444;width:.43em;height:.43em;transform:rotate(45deg);flex:none
}
.jd-classic .jd-goal strong{font-size:1.62em;color:var(--silk);letter-spacing:.07em;flex-shrink:0}
.jd-classic .jd-goal span{font:500 1.08em var(--sans);color:#ffebbc}
.jd-classic .jd-goal small{font-size:.96em;color:#f2e5cd;border-left:1px solid #dcb6746c;padding-left:1.1em}
.jd-classic .jd-goal small.jd-final{color:#ffab85}
.jd-classic .jd-tools{align-items:stretch;gap:.5em;padding:0 calc(var(--edge)*.65) 0 0}
.jd-classic .jd-tools button{min-width:2.36em;flex-direction:row;font-size:1.17em;color:var(--silk)}
.jd-classic .jd-tools button[data-jb=party]{color:var(--jade);padding-inline:.6em}
.jd-classic .jd-tools button[data-jb=enemy]{color:#ffab82;padding-inline:.79em}
.jd-classic .jd-tools .jd-strength{font:500 .84em var(--sans);white-space:nowrap;color:#f6d6a9}
.jd-classic .jd-tools .jd-strength::before{content:'·';margin-inline:.32em .42em}
.jd-classic .jd-scroll .jd-advice{color:var(--gold);font-weight:600}
.jd-classic .jd-tools button+button::before{top:31%;bottom:31%;background:#e6bf7766}
.jd-classic .jd-tools button svg{width:1.17em;height:1.17em;color:#efcd86}
.jd-classic .jd-tools button[data-jb=speed]{color:#f3d697;font-size:1.05em}
.jd-classic .jd-low,.jd-classic .jd-rack{display:contents;pointer-events:none}
.jd-classic .jd-btns{
    display:flex;position:absolute;pointer-events:auto;
    top:calc(var(--head-top) + 4.35em);left:var(--edge);
    flex-direction:column;width:var(--order-width);gap:.28em;
    padding:.86em .7em
}
.jd-classic .jd-btns button{
    position:relative;flex:none;flex-direction:row;
    justify-content:flex-start;align-items:center;min-height:0;
    height:1.77em;padding:0 .25em 0 1.08em;gap:0;border-radius:0;
    color:var(--silk);font:600 1.52em/1 var(--ser);letter-spacing:.43em
}
.jd-classic .jd-btns button+button::before{display:none}
.jd-classic .jd-btns button[data-jb=move]:has(small){justify-content:space-between;letter-spacing:.1em}
.jd-classic .jd-btns button small{font-size:.68em;color:var(--jade);letter-spacing:0;line-height:1}
.jd-classic .jd-btns button[aria-current=true],.jd-classic .jd-list button:focus{
    outline:0;color:var(--gold);
    background:linear-gradient(90deg,#926332bf,#78512779 63%,#69431e0c)
}
.jd-classic .jd-btns button[aria-current=true]::after{
    content:"";width:.29em;height:.29em;background:#e56642;position:absolute;left:.4em;transform:rotate(45deg)
}
.jd-classic .jd-btns button[aria-current=true] small{color:var(--gold)}
.jd-classic .jd-rail{
    flex-direction:column;flex-wrap:nowrap;gap:7px;left:auto;right:calc(.62 * var(--edge));
    top:calc(var(--head-top) + 4.4em)
}
.jd-classic .jd-ally{width:var(--rail);height:var(--rail);min-height:0;border-radius:2px;background:#192c27e0;border:1px solid #b0915cda}
.jd-classic .jd-ally img{width:100%;height:100%;border-radius:0}
.jd-classic .jd-ally[aria-current=true]{box-shadow:0 0 0 2px #1e231b,0 2px 6px #080f0e55}
.jd-classic .jd-actor{
    position:absolute;left:var(--edge);bottom:calc(.78 * var(--edge));height:7.8em;
    width:min(23.8em,29cqw);gap:1em;padding:.79em 1.1em .8em .84em;
    pointer-events:auto;text-align:left
}
.jd-classic .jd-actor:disabled{opacity:1}
.jd-classic .jd-actor img{
    border-radius:0;object-fit:cover;object-position:50% 8%;width:6em;height:6.16em;
    background:radial-gradient(ellipse at 50% 80%,#b89560,#59402e);border:1px solid #b08f5d
}
.jd-classic .jd-actor .jd-copy{gap:.45em;display:flex;min-width:0}
.jd-classic .jd-name{display:flex;align-items:center;gap:.65em;justify-content:space-between;border-bottom:1px solid #d7b67852;padding-bottom:.5em}
.jd-classic .jd-name::before{background:var(--jade);width:.32em;height:.32em}
.jd-classic .jd-name strong{flex:1;color:var(--silk);font-size:1.36em}
.jd-classic .jd-name small{white-space:nowrap;color:var(--jade);font-size:.87em}
.jd-classic .jd-meter{gap:.75em;color:#e4d3b1}
.jd-classic .jd-meter>span,.jd-classic .jd-meter small{font:500 .93em/1.18 var(--sans)}
.jd-classic .jd-meter small{min-width:5.8em;color:var(--silk)}
.jd-classic .jd-meter i{border-radius:0;background:#39504c}
.jd-classic .jd-meter b{border-right:1px solid white;background:linear-gradient(90deg,#a45540,#f17157)}
.jd-classic .jd-meter.jd-mp b{background:linear-gradient(90deg,#4a7974,#79cfca)}
.jd-classic .jd-call {
    position:absolute;bottom:calc(1.2 * var(--edge));left:50%;transform:translateX(-50%);
    padding:.45em 1.6em;font-size:1.1em;white-space:nowrap;max-width:80%;
    min-height:2.25em;background:linear-gradient(to right,transparent,#0a1a18e3 12%,#0a1a18e3 88%,transparent);
    pointer-events:none
}
.jd-classic .jd-call.jd-prompt{
    left:58.5%;padding:.6em .88em;gap:.78em;width:max-content;max-width:52cqw;
    pointer-events:auto;min-height:3.38em;justify-content:flex-start
}
.jd-classic .jd-call span:not(.jd-copy):not(.jd-foeseal){font:600 1.19em var(--ser);letter-spacing:.05em;color:var(--gold);padding-inline:.6em}
.jd-classic .jd-call button{
    min-height:1.95em;flex:none;padding:.34em .66em;
    font:600 1.11em/1.28 var(--ser);letter-spacing:.12em;min-width:auto
}
.jd-classic .jd-call button[data-jb=undo]{border-left:1px solid #ddbf7861;color:var(--silk)}
.jd-classic .jd-call .jd-copy{flex:auto;gap:.15em;min-width:0}
.jd-classic .jd-call .jd-copy strong{font-size:1em;color:#f2ce89}
.jd-classic .jd-call .jd-copy small{font-size:.86em;color:var(--silk)}
.jd-classic .jd-call .jd-expense{display:inline-block;white-space:nowrap;font-weight:500;color:#ffdc93}
@container duel (min-width:761px){
 .jd-classic .jd-call .jd-copy .jd-cut{white-space:normal;line-height:1.28}
}
.jd-classic .jd-call img{border-radius:0}
.jd-classic .jd-call.jd-win{
    left:50%;bottom:44%;padding:.5em 2em;font-size:1.42em;gap:.3em;
    background:linear-gradient(90deg,transparent,#102622f2 14%,#102622f2 86%,transparent)
}
.jd-classic .jd-call.jd-win strong{background:#a23f26;border:1px solid #edc584;color:#ffefcf;padding:.2em .34em}
.jd-classic .jd-veil{background:#02131052}
.jd-classic .jd-panel{position:relative;padding:1.22em 1.4em;width:min(95%,29em)}
.jd-classic .jd-panel .jd-actions button{font:600 1.15em var(--ser)}
.jd-classic .jd-panel h2{font:600 1.54em/1.4 var(--ser)}
.jd-classic .jd-panel .jd-list button{padding:.6em .7em;border:0;border-bottom:1px solid #d9bd783d;background-color:transparent}
.jd-classic .jd-panel .jd-list button:focus:not(:disabled){outline:1px solid #dec17c8c}
.jd-classic .jd-panel .jd-list strong{font-size:1.14em}
.jd-classic .jd-panel .jd-list small,.jd-classic .jd-panel .jd-list em{font-size:.92em}
.jd-classic[data-phase=skills] .jd-veil{
    justify-items:start;align-items:start;padding-top:calc(var(--head-top) + 4.35em);padding-left:var(--edge);
    background:linear-gradient(90deg,#0316156e,transparent 62%)
}
.jd-classic[data-phase=skills] .jd-panel{max-height:calc(100cqh - var(--head-top) - 6em);width:min(95%,24em)}
.jd-classic[data-phase=skills] .jd-actor,.jd-classic[data-phase=victory] .jd-top{visibility:hidden}
@container duel (max-width:1100px){
 .jd-classic .jd-actor{gap:.7em;padding:.75em;width:28cqw}
 .jd-classic .jd-actor img{width:5.3em;height:5.65em;align-self:center}
 .jd-classic .jd-name small{font-size:.79em}
 .jd-classic .jd-call.jd-prompt{left:58%;font-size:1em;max-width:50cqw;gap:.42em}
 .jd-classic .jd-call button{padding-inline:.45em}
 .jd-classic .jd-goal{gap:.75em}
}
@container duel (max-height:560px) {
 .jd-classic .jd-btns{gap:.18em;padding:.63em .64em}
 .jd-classic .jd-btns button{font-size:1.37em;height:1.6em}
 .jd-classic .jd-actor{bottom:7px;font-size:.88em;height:7.45em}
 .jd-classic .jd-goal{padding:0 0 0 var(--edge)}
 .jd-classic .jd-top{height:2.85em;min-height:38px}
 .jd-classic .jd-top .jd-tools{height:auto}
 .jd-classic .jd-rail{display:none}
}
@container duel (max-width:760px){
 .jd-classic .jd-tools .jd-strength{display:none}
 .jd-classic .jd-top{height:40px;flex-direction:row;gap:3px;align-items:center}
 .jd-classic .jd-goal{max-width:none;padding:0 0 0 9px;gap:7px}
 .jd-classic .jd-goal strong{font-size:1.18em;flex-shrink:1}
 .jd-classic .jd-goal span,.jd-classic .jd-goal small{font-size:12px}
 .jd-classic .jd-tools button{font-size:1em;min-width:33px}
 .jd-classic .jd-tools button svg{width:18px;height:18px}
 .jd-classic .jd-tools button[data-jb=party]{display:none}
 .jd-classic .jd-btns{top:65px;left:9px;width:94px;gap:0;padding:.56em .53em}
 .jd-classic .jd-btns button{padding-left:.96em;height:2.04em;font-size:16px}
 .jd-classic .jd-actor{left:8px;top:auto;bottom:9px;width:205px}
 .jd-classic .jd-call.jd-prompt{left:66%;max-width:64cqw;gap:.3em}
 .jd-classic .jd-call.jd-prompt img,.jd-classic .jd-call.jd-prompt .jd-foeseal{display:none}
 .jd-classic .jd-call.jd-prompt button{font-size:14px;min-height:34px;padding:.28em .42em;letter-spacing:normal}
 .jd-classic .jd-rail{display:none}
}
@container duel (max-width:600px){
 .jd-classic .jd-goal strong,.jd-classic .jd-goal::before,.jd-classic .jd-actor small:not(.jd-meter small){display:none}
 .jd-classic .jd-actor{width:218px;height:81px;padding:9px}
 .jd-classic .jd-actor img{height:58px;width:55px}
 .jd-classic .jd-call.jd-prompt{left:50%;max-width:99cqw}
 .jd-classic .jd-low:has(.jd-prompt:not([hidden])) .jd-actor{display:none}
 .jd-classic .jd-call:not(.jd-prompt){bottom:98px}
 .jd-classic .jd-call.jd-win{bottom:46%}
 .jd-classic .jd-top .jd-tools button{min-width:30px}
 .jd-classic .jd-tools button[data-jb=enemy]{padding:0}
}
`;

