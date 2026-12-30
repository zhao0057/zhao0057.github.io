import {portrait} from '../art.mjs';
import {steps,cover,summary,goals,traits,objective,instructions,waiting,living,basic,options,charged,inside,remaining,reinforcements,arrivalText,unitAt,forecast} from './field.mjs';

const glyphs={
    move:'M4 14c4 0 6-4 7-10l5 2-1 6 5 2v4H4zm-1 7h18m-10-9 4 2M7 7 3 8m2-4-2 1',
    attack:'M3 20 8 15 6 13 16 3l5-1-1 5-10 10-2-2m-4-4 9 9m2-12 3-3M3 17l4 4',
    art:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1zm0 0v14m-7-11 4 1m-4 3 4 1m6-4 4-1m-4 5 4-1',
    guard:'M12 2 3 6v6q1 6 9 10 8-4 9-10V6zm0 4v12M6 9l6-3 6 3',
    undo:'M10 4 3 10l7 6m-7-6h12q7 0 6 6-.6 4-7 4h-2',
    enemy:'M5 21V3l8-1 6 3-1 7-7-2-6 1m2 10H3m5-4 4-2 4 2 5-2',
    zoom:'M11 3H3v7M3 3l7 7m4 4 7 7m-8 0h8v-8M15 3h6v6M3 15v6h6',
    fit:'M3 3l7 7m0-7v7H3m18 11-7-7m0 7v-7h7M15 3h6v6M3 15v6h6',
    speed:'M3 5l8 7-8 7m9-14 8 7-8 7',
    quit:'M11 4H4v16h7m-1-8h11m-5-5 5 5-5 5',
    close:'M5 5l14 14M5 19 19 5',
    help:'M12 2a10 10 0 1 1-.01 0M9 9a3 3 0 1 1 4 3l-1 2m0 3v.5',
    next:'M8 4l8 8-8 8',
    aim:'M12 2v6m0 8v6M2 12h6m8 0h6M12 5a7 7 0 1 0 .01 0',
    heal:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'
};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[id]+'"/></svg>';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const image=u=>u?.face==null?(u?.team===-1?'<span class="jd-foeseal" aria-hidden="true">'+
    esc(u.name?.includes('·')?'敌'+u.name.split('·').at(-1):u.name?.slice(0,1)||'敌')+'</span>':''):'<img src="'+esc(portrait(u.face))+'" alt="" draggable="false">';
const button=(act,body,attr='')=>'<button type="button" data-jb="'+act+'" '+attr+'>'+body+'</button>';
const send=(act,txt,primary=false)=>button(act,txt,'class="'+(primary?'jd-primary':'jd-neutral')+'"');
const btn=(act,name,id=act,title=name)=>button(act,icon(id)+'<small>'+name+'</small>','title="'+title+'" aria-label="'+title+'"');
function meter(n,total,name,cls=''){
    return '<span class="jd-meter '+cls+'"><i><b style="width:'+(total?n/total*100:0)+'%"></b></i><small>'+name+' '+n+'/'+total+'</small></span>';
}
const health=u=>meter(u.hp,u.maxHp,'气')+meter(u.mp,u.maxMp,'内','jd-mp');
const copy=(heading,detail,extra='')=>'<span class="jd-copy"><strong class="jd-cut">'+heading+'</strong><small class="jd-cut">'+detail+'</small>'+
    (extra?'<small class="jd-cut">'+extra+'</small>':'')+'</span>';
const unitList=(u,extra='')=>'<div class="jd-line">'+image(u)+'<span class="jd-copy"><strong class="jd-cut">'+esc(u.name)+'　<em>等级 '+u.level+'</em></strong>'+health(u)+extra+'</span></div>';
const commandLabels=[['move','移动','1'],['attack','攻击','2'],['art','武学','3'],['guard','防守','4'],['undo','返回','Esc']];
export {button,send,copy,icon,image,esc,teammates,enemies};
export const html='<canvas class="jd-board" aria-label="战场，点地移动，点人选目标"></canvas>'+
    '<div class="jd-top"><button type="button" data-jb="help" class="jd-frame jd-goal" aria-label="查看战斗目标和操作"></button>'+
    '<div class="jd-frame jd-tools"></div></div><div class="jd-rail"></div>'+
    '<div class="jd-low"><div class="jd-call" role="status" aria-live="polite"></div>'+
    '<div class="jd-rack jd-frame"><button type="button" data-jb="party" class="jd-actor" aria-label="查看队伍及切换队员"></button>'+
    '<div class="jd-btns"></div></div></div>'+
    '<div class="jd-veil" hidden><section role="dialog" aria-modal="true" class="jd-panel jd-frame"></section></div>';

function decision(s){
    const {g,active:u,preview:pr}=s;
    if(!pr)return null;
    if(pr.kind==='move'){
        let desc='出招前可撤步，改走别处';
        if(cover(g,pr.p))desc='掩体 · 远程伤害减少 25%';
        if(g.goal!=='defeat'&&inside(g,pr.p)){
            if(g.goal==='escape')desc=u===g.leader?'抵达关口即可突围':'仅队长'+esc(g.leader.name)+'可突围';
            if(g.goal==='rescue')desc=g.carrier==null?'救人后带回接应区':g.carrier===u.key?'带人返回即可取胜':'接应队友';
            if(g.goal==='hold')desc='进入阵眼，阻止敌人夺阵';
            if(g.goal==='seize')desc='进入要地，清退圈内敌人';
        }
        if(reinforcements(g).some(v=>v.p===pr.p))desc='占住援位，截停敌人一轮';
        return copy('前往此处 · '+pr.path.length+' 格',desc)+send('confirm','确认移动',true);
    }
    if(pr.kind==='look'){
        const v=pr.u,health='生命 '+v.hp+'/'+v.maxHp;
        const title=v.team===-1?esc(v.label)+'　'+health:esc(v.name);
        const detail=v.team===-1?(pr.ready?'':'够不到 · ')+(pr.prediction?'预计'+esc(pr.prediction.label):'射程 '+v.range):
            v.team===0?health+' · 邻格队员可挡刀':health+(v.acted?' · 已行动':' · 可行动');
        return image(v)+copy(title,detail)+(pr.ready?send('findArt','选招',true):send('lookBack','回位'));
    }
    if(pr.kind==='guard'){
        const multiple=waiting(g).length>1;
        return (multiple?'':image(u))+copy('防守并调息',multiple?'回血 · 减伤 · 反击':'回血一成 · 减伤 · 近战反击一次')+
            (multiple?send('defendAll','余众防守'):'')+send('confirm',multiple?'仅此人':'确认防守',true);
    }
    const {art,v,hits,path}=pr.pick,h=hits.find(h=>h.v===v),n=h?.n??0;
    const value=n>0?'−'+Math.min(n,v.hp):'+'+(-n),after=Math.max(0,Math.min(v.maxHp,v.hp-n));
    const label=esc(art.name)+'　<em>'+value+'</em>'+(hits.length>1?' · '+hits.length+' 人':'');
    return image(v)+copy(label,esc(v.label||v.name)+' '+v.hp+' → '+after+(path.length?' · 走 '+path.length+' 格':'')+(art.cost?' · 内 '+art.cost:''))+
        send('confirm',n<0?'确认疗伤':'确认出招',true);
}
function message(s){
    if(s.notice)return '<span class="jd-note">'+esc(s.notice)+'</span>';
    const {g,active:u}=s;
    if(s.busy){
        const e=s.event;
        if(e?.type==='cast')return '<em>'+esc(e.u.name)+'</em> '+esc(e.art.name)+(e.intercept?' · 援护':'');
        if(e?.type==='note'||e?.type==='arrival')return '<em>'+esc(e.u.name)+'</em> '+esc(e.text);
        if(e?.type==='walk')return '<em>'+esc(e.u.name)+'</em> 行进中';
        return g.phase==='foe'?'敌方行动':'我方行动';
    }
    if(s.mode==='move'){
        if(g.goal==='escape'){
            const blocker=unitAt(g,g.exit);
            if(blocker?.team===1&&blocker!==g.leader)return '<span class="jd-note">'+esc(blocker.name)+'占住出口 · 请让队长'+esc(g.leader.name)+'通过</span>';
        }
        if(g.pending)return '<span class="jd-note">点敌出招或防守 · <em>撤步</em> 可改走别处</span>';
        const path=s.routes.get(s.hover??s.cursor);
        if(path?.length)return '<span class="jd-note">走 '+path.length+' 格'+(cover(g,path.at(-1))?' · 掩体减轻远程伤害':'')+' · 再确认落点</span>';
        const reserves=reinforcements(g);
        if(reserves.length){
            const soon=reserves[0];
            return '<span class="jd-note">可走 <em>'+steps(g,u)+'</em> 格 · '+arrivalText(soon)+'有援军，守住援位可截停</span>';
        }
        const bonus=u.shield?' · 盾 '+u.shield:'';
        return '<span class="jd-note">可走 <em>'+steps(g,u)+'</em> 格'+bonus+'　点地移动，点敌选招</span>';
    }
    const art=s.art;
    if(!art)return '';
    return '<span class="jd-note"><em>'+esc(art.name)+'</em> · '+summary(art)+(s.picks.length?'':' · 无目标')+'</span>';
}

export function display(s){
    const {g,active:u,host,ui,view}=s;
    const update=(el,str)=>{if(el._paint!==str){el.innerHTML=str;el._paint=str;}};
    host.classList.toggle('jd-many',g.party.length>2);
    update(ui.goal,'<span class="jd-stamp"><big>'+g.turn+'/'+g.limit+'</big><small>回合</small></span>'+
        copy(esc(g.title)+(g.duel?' · 主角单挑':'')+' · '+goals[g.goal],esc(objective(g)))+icon('help'));
    const zoomed=view?.camera.zoom>1.01,full=view?.tile<=view?.fit+.2;
    update(ui.tools,btn('enemy','敌 '+remaining(g),'enemy','查看敌阵')+
        btn('zoom',full?'近看':zoomed?'全图':'放大',full?'zoom':'fit','缩放战场')+
        btn('speed',s.speed+'×','speed','切换演出速度')+btn('quit','离开','quit','退出战斗'));
    update(ui.rail,g.party.length<=1?'':g.party.map(v=>button('ally-'+v.key,image(v)+(v.acted||!v.hp?
        '<small>'+(v.hp?'已动':'倒下')+'</small>':'<span><i style="width:'+v.hp/v.maxHp*100+'%"></i></span>'),
        'class="jd-ally" title="'+esc(v.name)+'" aria-label="'+esc(v.name)+'" aria-current="'+(v===u)+'"'+(!v.hp||v.acted?' disabled':''))).join(''));
    update(ui.actor,image(u)+'<span class="jd-copy"><strong class="jd-cut">'+esc(u.name)+
        (g.party.length>1?'　<small>'+waiting(g).length+'/'+g.party.length+' 待命</small>':'')+'</strong>'+health(u)+'</span>');
    update(ui.actions,commandLabels.map(([a,n,k])=>{
        const selected=s.preview?.kind==='guard'?a==='guard':s.mode===a;
        const disabled=s.busy&&a!=='undo';
        return button(a,icon(a)+'<span>'+(a==='undo'&&g.pending&&!s.preview&&s.mode==='move'?'撤步':n)+'</span><kbd>'+k+'</kbd>',
            'aria-pressed="'+selected+'" title="'+n+' ('+k+')"'+(disabled?' disabled':''));
    }).join(''));
    const prompt=!s.busy&&!s.notice&&decision(s);
    update(ui.call,prompt||message(s));
    ui.call.classList.toggle('jd-prompt',!!prompt);
}

function how(s){
    const {g}=s;
    const bonuses=[esc(g.suggestion)];
    if(g.trait)bonuses.push(traits[g.trait]);
    if(g.rank)bonuses.push('见闻开局护盾 '+g.rank+'%');
    return [esc(g.title),'<p><em>'+esc(g.detail||objective(g))+'</em><br>'+esc(instructions(g))+'</p>'+
        (reinforcements(g).length?'<p><em>援军</em>　红色“援”字标出敌方援军落点。到场前派人占住该格，可使其本轮无法行动。敌方人数已包括这批援军。</p>':'')+
        (bonuses.length?'<p><i>'+bonuses.join('<br>')+'</i></p>':'')+
        '<p>每人每轮可移动、出招各一次。点青色格移动，出招前可以撤步。直接选敌时，白线表示会先走到哪里。点两次目标或按确认才执行。</p>'+
        '<p>红色菱标为敌人，“势”表示这一轮出手更重。站在障碍旁，远程伤害减少四分之一。防守后可反击一次。'+(g.goal==='guard'?'站在车旁能代为挡刀。':'')+'</p>'+
        '<p>拖动画面查看远处。点头像切换队友。方向键或 WASD 选格，Q、E、Z、C 选相邻斜格，1 至 4 选招，回车确认，Esc 或右键撤回。</p>',
        send('dismiss','继续战斗',true)];
}
function teammates(s){
    const {g,active:u}=s;
    const status=u.shield?' · 护盾 '+u.shield:'';
    const content=unitList(u,'<small>移动 '+steps(g,u)+' · 攻 '+u.attack+' · 防 '+u.defense+' · 轻功 '+u.speed+status+'</small>'+
            (u.weapon||u.armor?'<small>'+esc([u.weapon,u.armor].filter(Boolean).join('　'))+'</small>':''))+
        (g.pending?'<p>改换队员时，当前尚未出招的一步会撤回。</p>':'')+
        '<div class="jd-list">'+g.party.filter(v=>v!==u).map(v=>button('ally-'+v.key,image(v)+
        copy(esc(v.name),'生命 '+v.hp+'/'+v.maxHp+' · 内力 '+v.mp+'/'+v.maxMp)+
        '<em>'+(!v.hp?'倒下':v.acted?'已行动':'切换')+'</em>',v.hp&&!v.acted?'':'disabled')).join('')+'</div>';
    return ['我方队伍',content,send('dismiss','返回')];
}
function enemies(s){
    const {g,active:u}=s;
    const reachable=new Set([basic(u),...u.arts].flatMap(a=>options(g,u,a).map(e=>e.v)));
    return [esc(g.foe)+' · 敌阵','<div class="jd-list">'+living(g,-1).map(v=>button('enemy-'+v.key,image(v)+
        copy(esc(v.label)+(charged(g,v)?'　<em>蓄势</em>':'')+'　'+v.hp+'/'+v.maxHp,
            '攻 '+v.attack+' 防 '+v.defense+' · 移 '+v.move+' 射 '+v.range,'预计'+esc(forecast(g,v)?.label||'待命'))+
        '<em>'+(reachable.has(v)?'可出招':'查看')+'</em>'+icon('next'))).join('')+'</div>'+
        '<div class="jd-list">'+reinforcements(g).map(v=>button('reserve-'+v.key,image(v)+copy(esc(v.label)+' · 援军',arrivalText(v)+'入场，提前占位可截停')+'<em>援位</em>'+icon('next'))).join('')+'</div>'+ 
        (!remaining(g)?'<p>敌人已清退，请完成战场目标。</p>':''),send('dismiss','返回')];
}
function techniques(s,to){
    const {g,active:u}=s;
    const all=to?[basic(u),...u.arts]:u.arts;
    const moves=all.map(a=>{
        const n=options(g,u,a).filter(p=>!to||p.v===to).length;
        const why=a.cost>u.mp?'内力不足':!n?'无目标':a.cost?'耗内 '+a.cost:'回内力';
        return button('skill-'+(u.arts.indexOf(a)+1),icon(a.shape==='heal'?'heal':a.shape==='strike'?'attack':'art')+
            copy(esc(a.name)+(a.cost?'　<em>'+a.level+' 级</em>':''),summary(a))+
            '<em>'+why+'</em>',!n?'disabled':'');
    });
    return [to?'对'+esc(to.label)+'出招':'选用武学','<p><i>'+esc(u.name)+'　内力 '+u.mp+'/'+u.maxMp+'</i></p>'+
        '<div class="jd-list">'+moves.join('')+'</div>',send('dismiss','返回')];
}
function conclusion(s){
    const {g}=s,won=g.result==='won',able=s.spec.count>2&&!s.assisted;
    return [esc(g.title),'<div class="jd-done">'+image(won?living(g,1)[0]||g.leader:g.leader)+
        '<strong>'+(won?'旗开得胜':'败下阵来')+'</strong><h3>'+esc(g.reason)+'</h3><p>历时 '+g.turn+' 回合　击退 '+g.kills+
        ' 人　我方余 '+living(g,1).length+' 人</p></div>'+
        (!won?'<p><i>'+esc(instructions(g))+'</i></p><small>'+esc(g.suggestion)+'。离开后可再来，原队伍不受损。</small>'+(able?'<small>也可减敌重试。</small>':''):''),
        won?send('finish','继续',true):send('finish','离开')+(able?send('helped','减敌再试'):'')+send('retry','重来',true)];
}
export function panel(s,kind,data){
    const settled=kind==='end';
    const [title,body,actions]=kind==='help'?how(s):kind==='party'?teammates(s):kind==='enemy'?enemies(s):
        kind==='skills'?techniques(s,data):settled?conclusion(s):[
            '退出战斗','<p>本次交锋会中断，退出后需重新开战。原队伍的状态不受影响。</p>',
            send('return','退出')+send('dismiss','继续战斗',true)];
    return '<h2>'+title+(settled?'':button('dismiss',icon('close'),'aria-label="关闭"'))+'</h2>'+
        '<div class="jd-scroll">'+body+'</div><div class="jd-actions">'+actions+'</div>';
}
