import {Duel,allySlots,cell,cells,area,inside} from './duel.mjs';
import {clamp,DIR,dirOf,manhattan} from './game.mjs';
import {requirements} from './progression.mjs';
import {esc,icon,portrait,wait,tween,ease,now} from './view.mjs';
import {button as b,wrap,head,pic,bar,writeSetting} from './ui.mjs';
import {diamond} from './land.mjs';
import {artsBar,bindArts,mountRadar,stepTrack,barSize} from './tactics.mjs';
import {battleActor} from './battle-cast.mjs';
const X=p=>(p.x-p.y)*64,Y=p=>(p.x+p.y)*32;
const headings=['↗ 右上','↘ 右下','↖ 左上','↙ 左下'];
const sameCell=(a,b)=>!!a&&!!b&&a.x===b.x&&a.y===b.y;
const hues=['#ffd87d','#fba567','#9addff','#ffb676','#98f0cf'];
const timing={move:122,attack:500,fade:330};
const hpLine=r=>'<span class="vitaltext">生命 '+r[17]+' / '+r[18]+'</span>'+bar(r[17],r[18]);
async function choose(app,w,id){
  const g=app.g,team=g.s.party;
  if(allySlots(w)||team.length===1)return null;
  const picked=new Set(team);
  const extras=w.slice(9,15).filter(i=>i>0&&!team.includes(i));
  return new Promise(resolve=>{
    function open(){
      const options=team.map(i=>{
        const a=g.role(i);
        return b('ally/'+i,pic(g.face(i))+'<div class="grow"><div class="row spread"><strong>'+esc(g.name(i))+'</strong><span class="muted">'+a[15]+' 级</span></div>'+hpLine(a)+'</div><em>'+(picked.has(i)?'✓':'')+'</em>','squad'+(picked.has(i)?' on':''));
      }).join('');
      const hint=extras.length?'助阵 · '+extras.map(i=>esc(g.name(i))).join('、'):'点击头像调整出阵人选';
      app.show(wrap('<div class="row spread"><h2>整队出阵</h2><span class="gold">已选 '+picked.size+' 人</span></div><div class="line"></div><div class="squads scroll">'+options+'</div>'+
        '<div class="row spread warfoot"><span class="muted">'+hint+'</span>'+b('begin','出战','strong',!picked.size)+'</div>','prepare'),action=>{
        if(action==='begin'&&picked.size){app.hide();resolve([...picked]);return}
        if(action.startsWith('ally/')){
          const i=+action.slice(5);if(picked.has(i))picked.delete(i);else picked.add(i);open();
        }
      },{escape:false});
    }
    open();
  });
}
class Arena extends Duel{
  constructor(app,id,picked){
    super(app.g,id,picked);this.app=app;this.v=app.view;this.opt=app.opt;this.auto=false;
    for(const unit of this.units)unit.actor=battleActor(this.g,id,unit);
    this.manual=false;this.action=null;this.cursor=null;this.locked=null;this.fx=null;this.moved=false;
    this.pending=null;this.nodes=[];this.hover=null;this.wide=false;
    this.activeSet=new Set();this.lastPick=null;
    this.cx=.5;this.cy=.45;
    this.onDown=e=>{
      if(!e.isPrimary){if(this.gesture)this.gesture.drag=true;return}
      if(e.button===0&&this.manual&&this.pending&&!this.app.panel)
        this.gesture={x:e.clientX,y:e.clientY,drag:false};
    };
    this.onMove=e=>{
      if(!e.isPrimary)return;
      const from=this.gesture;
      if(from&&Math.hypot(e.clientX-from.x,e.clientY-from.y)>12)from.drag=true;
      if(e.pointerType!=='touch'&&!from?.drag)this.point(e.clientX,e.clientY);
    };
    this.onCancel=()=>{this.gesture=null};
    this.onLeave=e=>{
      this.gesture=null;
      this.v.canvas.style.cursor='default';
      if(e.pointerType==='touch'||!this.manual||this.app.panel)return;
      this.look(null);
      this.preview(this.action?this.cursor:null);
    };
  }
  frame(assist=false){
    this.gesture=null;
    this.peek=false;
    this.assist=!!assist&&!this.wide;
    const v=this.v,u=this.actor,pts=this.units.filter(t=>t.hp>0);
    if(!u||!pts.length)return;
    const short=v.h<=530,narrow=v.w<=650;
    const top=this.fieldTop=short?(v.w<460?62:54):76;
    const reserved=narrow?(short?(v.w>=460?132:181):201):short?128:162;
    const bottom=Math.max(top+40,v.h-reserved-8);
    const room=Math.min((bottom-top)/.34-212,(v.w-26)/.68-75);
    const reach=clamp(u.steps,3,clamp(Math.floor(room/64),3,8));
    const fit=(group,radius=reach)=>{
      const x=group.map(X),y=group.map(Y);
      const l=Math.min(...x,X(u)-radius*64)-75,r=Math.max(...x,X(u)+radius*64)+75;
      const t=Math.min(...y,Y(u)-radius*32)-164,b=Math.max(...y,Y(u)+radius*32)+48;
      return {l,r,t,b,z:Math.min((v.w-26)/(r-l),(bottom-top)/(b-t))};
    };
    // A late-game character commonly has exactly sixteen steps. Panorama
    // must include actual legal cells at every speed, even on the near side
    // of the field where the command panel would intercept a click.
    let rect;
    if(this.wide||this.assist){
      const distant=this.moves(u);
      if(this.manual&&this.action)distant.push(...this.valid);
      // Preserve the whole cursor range in a single adjustment even if
      // the player is stepping over a blocked cell on the way to a target.
      if(assist&&this.cursor)distant.push(this.cursor);
      rect=fit([...pts,...distant],assist?Math.max(reach+(this.wide?3:0),this.action?.range??u.steps):reach+3);
    }else{
      rect=fit(pts);
      if(rect.z<(narrow?.32:.39)){
        // Prefer a view with every combatant visible; do not let the extra
        // empty squares behind the actor push the opposing party off-screen.
        rect=fit(pts,Math.min(reach,4));
      }
    }
    const centerX=(rect.l+rect.r)/2,centerY=(rect.t+rect.b)/2;
    this.scale=Math.min(clamp(v.h/660,.46,1.26),rect.z);
    this.cy=(top+bottom)/2/v.h;
    this.fieldBottom=bottom;
    v.camera={x:centerY/64+centerX/128,y:centerY/64-centerX/128,z:0};v.dirty=true;
    v.frame();v.hits=[];
  }
  revealCursor(){
    // Pointer hover should never move the camera under the mouse. Tab,
    // arrows and the target picker can reach tiles outside the current view.
    const t=this.cursor;if(!t||!this.manual)return;
    const v=this.v,z=v.scale,p=v.project(t.x,t.y);
    const radar=this.app.play.querySelector('.radar')?.getBoundingClientRect();
    const clipped=p.x<60*z||p.x>v.w-60*z||p.y<this.fieldTop+32*z||p.y>this.fieldBottom-32*z;
    const covered=radar&&p.x+20*z>radar.left&&p.x-20*z<radar.right&&p.y+12*z>radar.top&&p.y-12*z<radar.bottom;
    if(clipped||covered){
      this.frame(true);this.status();
    }
  }
  get rate(){return this.opt.combat||1}
  abilities(){
    return this.arts();
  }
  status(){
    const u=this.actor,r=u.r;
    const details=this.auto?'自动应战':u.ally?'行动中':'对方行动';
    const next=this.queue.filter(t=>t.hp>0).slice(0,5).map(t=>'<span class="turnpic '+(t.ally?'':'red')+'" title="'+esc(t.name)+'">'+pic(t.actor)+'</span>').join('');
    const speed=b('speed',this.rate+'×',this.rate===2?'on':'',false,'战斗速度 · V');
    const btns=b('scale',this.peek||this.assist?'归位':this.wide?'拉近':'全景','',false,'战场视野 · F2')+speed+
      b('auto',this.auto?'接管':'自动',this.auto?'on':'',false,'切换手动与自动 · T')+b('more','战况','',!this.manual);
    const top='<div class="wartop"><div class="round"><b>回合 '+this.round+'</b><span><i class="team ally"></i>我方 '+this.alive(true).length+
      '<i class="team foe"></i>敌方 '+this.alive(false).length+'</span></div><div class="turnpics" aria-label="接下来的行动顺序">'+next+'</div></div><div class="warcmd row">'+btns+'</div>';
    const portrait=pic(u.actor)+'<div class="grow"><div class="row spread warname"><strong>'+esc(u.name)+'</strong><span class="muted">体 '+r[21]+(r[20]?'　毒 '+r[20]:'')+'</span></div>'+
      '<div class="warvitals"><div>'+hpLine(r)+'</div><div><span class="vitaltext">内力 '+r[41]+' / '+r[42]+'</span>'+bar(r[41],r[42],'mp')+'</div></div></div>';
    let options='',pager='';
    if(this.manual){
      if(this.action){
        const m=this.action;
        let directions='';
        if(m.shape===1)directions='<div class="wardirs">'+[2,0,3,1].map(i=>{
          const [dx,dy]=DIR[i],t={x:u.x+dx,y:u.y+dy};
          return b('dir/'+i,headings[i],'',!inside(t.x,t.y)||!this.targets(m,t).length);
        }).join('')+'</div>';
        else if(m.shape!==2)directions=b('aim','目标列表','',!this.valid.length);
        options='<div class="row acts warattack">'+directions+b('cancel','‹ 返回','',false,'取消招式 · Esc')+
          b('confirm','确认','strong',true,'确认动作 · Enter')+'</div>';
      }else{
        const row=artsBar(this);pager=row.step;
        options=row.buttons+'<div class="row acts">'+
          (this.moved?b('undo','撤步'):b('wait','等待','',u.waited||!this.queue.some(t=>t.hp>0&&!t.waited)))+
          b('skillset','医毒')+b('bag','物品')+b('rest','休息 <kbd>空格</kbd>')+'</div>';
      }
    }
    const bottom='<section class="warbase '+(this.manual?'':'watching')+(this.action?' aiming':'')+'"><div class="warperson row">'+portrait+'</div>'+
      '<div class="orders"><div class="row prompts"><div class="warhint">'+(this.manual?'':esc(details))+'</div>'+pager+
      (this.manual&&!this.action?'<strong class="steps">余 '+u.steps+' 步</strong>':'')+'</div>'+options+'</div></section>';
    this.app.play.innerHTML=top+bottom+'<div class="inspect" hidden></div>';
    this.app.play.onclick=e=>{
      const el=e.target.closest('[data-act]');if(!el||el.disabled)return;
      this.command(el.dataset.act);
    };
    bindArts(this);mountRadar(this);
    this.refreshPreview();
  }
  quick(m,u=this.actor){
    if(m.shape===2)return this.targets(m,u).length?[u]:[];
    if(m.shape===1)return DIR.map(([dx,dy])=>({x:u.x+dx,y:u.y+dy})).filter(t=>inside(t.x,t.y)&&this.targets(m,t).length);
    if(m.shape===0)return this.alive(m.kind==='heal'||m.kind==='cure'?u.ally:!u.ally).filter(t=>this.aimable(m,t));
    return cells(u,m.range).filter(p=>this.targets(m,p).length).sort((a,b)=>this.targets(m,b).length-this.targets(m,a).length||a.d-b.d);
  }
  layout(){
    const m=this.action,u=this.actor;
    this.valid=this.manual?(m?this.quick(m):this.moves()):[];
    this.activeSet=new Set(this.valid.map(cell));
    this.nodes=!this.manual?[]:!m?this.valid:m.shape===2?area(u,u,m):m.shape===1?area(u,u,{...m,shape:2}):cells(u,m.range);
  }
  setAction(m=null){
    this.gesture=null;
    this.action=m;this.locked=null;this.hover=null;this.path=null;this.layout();
    this.cursor=m?(this.valid[0]||(m.shape===2?this.actor:null)):null;
    if(this.wide&&this.valid.some(t=>{
      const p=this.v.project(t.x,t.y);
      return p.x<64*this.scale||p.x>this.v.w-64*this.scale||
          p.y<this.fieldTop+32*this.scale||p.y>this.fieldBottom-32*this.scale;
    }))this.frame();
    this.status();
    if(m&&this.cursor)this.revealCursor();
  }
  aimPoint(p){
    const m=this.action,u=this.actor;
    if(!p||!inside(p.x,p.y)||!this.aimable(m,p))return null;
    if(m.shape===2)return sameCell(p,u)||this.nodes.some(t=>sameCell(t,p))?u:null;
    if(m.shape!==1)return p;
    const [dx,dy]=DIR[dirOf(p.x-u.x,p.y-u.y)],q={x:u.x+dx,y:u.y+dy};
    return inside(q.x,q.y)?q:null;
  }
  selectable(p){
    return !!p&&inside(p.x,p.y)&&this.activeSet.has(cell(p));
  }
  pickPoint(x,y){
    const v=this.v,p=v.unproject(x,y),foot=v.project(p.x,p.y),u=this.unit(p.x,p.y);
    const nearCenter=Math.abs(x-foot.x)/(64*v.scale)+Math.abs(y-foot.y)/(32*v.scale)<.52;
    const sprite=v.pick(x,y)?.unit;
    const hit=nearCenter&&u?u:sprite||u;
    if(!this.action){
      const walk=this.selectable(p)&&(nearCenter||!hit);
      return {p:walk?p:hit,unit:walk?null:hit};
    }
    const m=this.action;
    const aim=m.shape===1&&!this.nodes.some(t=>sameCell(t,p))?null:this.aimPoint(p);
    const tileFirst=nearCenter&&this.selectable(aim);
    if(tileFirst)return {p:aim,unit:u};
    const onBody=this.aimPoint(hit);
    if(hit&&onBody&&this.targets(m,onBody).includes(hit))return {p:onBody,unit:hit};
    if(hit&&m.shape===3){
      const spread=this.valid.find(t=>this.targets(m,t).includes(hit));
      if(spread)return {p:spread,unit:hit};
    }
    return {p:aim,unit:hit};
  }
  preview(p){
    if(!sameCell(this.cursor,p)){
      this.path=!this.action&&this.selectable(p)?stepTrack(this,this.actor,p):null;
    }
    this.cursor=p;
    this.refreshPreview();
  }
  refreshPreview(){
    const m=this.action,p=this.cursor;
    const hint=this.app.play.querySelector('.warhint');
    if(hint&&this.manual){
      if(m){
        const hits=this.selectable(p)?this.targets(m,p):[];
        const message=hits.length===1?hits[0].name+'　生命 '+hits[0].hp+'/'+hits[0].r[18]:
          hits.length?'命中 '+hits.length+' 人':this.valid.length?'选择亮格或人物':'范围内无可命中目标';
        const html='<strong>'+esc(m.name)+'</strong><span>'+esc(message)+'</span>';
        if(hint.innerHTML!==html)hint.innerHTML=html;
        const confirm=this.app.play.querySelector('[data-act=confirm]');
        if(confirm){confirm.disabled=!hits.length;confirm.textContent=m.kind==='skill'?'确认出招':'确认使用'}
        for(const [i,[dx,dy]] of DIR.entries()){
          const button=this.app.play.querySelector('[data-act="dir/'+i+'"]');
          if(button)button.classList.toggle('on',sameCell(p,{x:this.actor.x+dx,y:this.actor.y+dy}));
        }
      }else{
        const msg=this.selectable(p)?'移动 '+manhattan(this.actor,p)+' 步':
          this.valid.length?'点亮格移动，或选招式预览':'选择招式或休息';
        if(hint.textContent!==msg)hint.textContent=msg;
      }
    }
    this.v.dirty=true;
  }
  look(unit,x,y){
    this.hover=unit;
    const box=this.app.play.querySelector('.inspect');
    if(!box)return;
    box.hidden=!unit;
    if(!unit)return;
    box.dataset.side=unit.ally?'ally':'foe';
    const text=unit.name+'　生命 '+unit.hp+'/'+unit.r[18]+'　内 '+unit.r[41]+(unit.r[20]?'　毒 '+unit.r[20]:'');
    if(text!==box.textContent)box.textContent=text;
    box.style.left=clamp(x+12,8,this.v.w-box.offsetWidth-8)+'px';
    const top=y-box.offsetHeight-14;
    box.style.top=clamp(top<60?y+14:top,8,this.v.h-box.offsetHeight-8)+'px';
  }
  point(x,y){
    if(this.app.panel||!this.manual||!this.pending)return;
    const pick=this.pickPoint(x,y);
    this.look(pick.unit,x,y);
    this.preview(this.locked||pick.p||(this.action?.shape===2?this.actor:null));
    this.v.canvas.style.cursor=this.selectable(pick.p)||pick.unit?'pointer':'default';
  }
  click(x,y){
    const from=this.gesture;this.gesture=null;
    if(!this.manual||this.app.panel||!this.pending||!from||from.drag||Math.hypot(x-from.x,y-from.y)>12)return;
    const pick=this.pickPoint(x,y);
    this.look(pick.unit,x,y);
    if(this.action)return this.lock(pick.p,true);
    this.preview(pick.p);
    this.confirm();
  }
  lock(p,confirmAgain=false){
    if(!this.selectable(p)){
      if(!this.locked)this.preview(p||this.cursor);
      return;
    }
    if(confirmAgain&&sameCell(this.locked,p))return this.confirm();
    this.locked=p;this.preview(p);
    if(!confirmAgain)this.revealCursor();
  }
  confirm(){
    const p=this.cursor,u=this.actor,m=this.action;if(!p||!this.manual||!this.pending)return;
    if(!m){
      if(this.selectable(p))return this.send({type:'move',p});
      if(p.ally===false&&u.r[21]>=10){
        for(const art of this.abilities()){
          const aim=this.quick(art).find(t=>this.targets(art,t).includes(p));
          if(aim){this.setAction(art);this.lock(aim);return}
        }
        this.app.notice('离得太远，先靠近一些。',1000);
      }return;
    }
    if(this.selectable(p))this.send({type:'attack',m,t:{x:p.x,y:p.y}});
  }

  send(cmd){
    if(!this.pending)return;
    const done=this.pending;this.pending=null;this.gesture=null;this.v.canvas.style.cursor='default';this.manual=false;this.action=null;this.cursor=null;this.locked=null;this.hover=null;this.path=null;this.nodes=[];this.activeSet.clear();
    this.status();
    done(cmd);
  }
  async command(k){
    if(this.app.panel)return;
    this.gesture=null;
    if(k==='speed'){this.opt.combat=this.rate===1?2:1;writeSetting(this.opt);this.status();return}
    if(k==='scale'){if(!this.peek&&!this.assist)this.wide=!this.wide;this.frame();this.status();return}
    if(k==='auto'){
      this.auto=!this.auto;
      if(this.auto&&this.manual)this.send({type:'auto'});else this.status();
      return;
    }
    if(!this.manual||!this.pending)return;
    const a=this.app,u=this.actor;
    if((k==='artprev'||k==='artnext')&&this.pages&&!this.action){
      this.artPage=(this.artPage+(k==='artnext'?1:this.pages))%(1+this.pages);this.status();return;
    }
    if(k==='more'){
      const rows=this.units.filter(t=>t.hp>0).map(t=>'<div class="row unitrow">'+pic(t.actor)+
        '<div class="grow"><strong class="'+(t.ally?'gold':'warn')+'">'+esc(t.name)+'</strong><div class="muted">生命 '+t.hp+' / '+t.r[18]+'　内力 '+t.r[41]+'　体力 '+t.r[21]+'</div></div><span>攻 '+(t.r[43]+this.gear(t,52))+'　防 '+(t.r[45]+this.gear(t,54))+'　轻 '+this.speed(t)+'</span></div>').join('');
      const cmd=await a.select(wrap(head('双方战况')+'<div class="scroll roster">'+rows+'</div><div class="warfoot row spread"><span class="muted">本次胜出阅历 '+this.w[7]+'</span>'+b('quit','退回战前')+'</div>','recap'));
      if(cmd==='quit'&&await a.ask('退回本次事件之前？','退回','继续战斗','本次事件中的战果与消耗将一并撤销。'))this.send({type:'quit'});
    }else if(k==='rest'||k==='undo'||k==='wait')this.send({type:k});
    else if(k==='cancel')this.setAction();
    else if(k==='confirm')this.confirm();
    else if(k==='aim'&&this.action){
      let targets=this.valid;
      if(this.action.shape===3){
        const seen=new Set();targets=targets.filter(p=>{
          const ids=this.targets(this.action,p).map(z=>z.uid).join(',');
          if(seen.has(ids))return false;
          seen.add(ids);return true;
        });
      }
      const chosen=await a.select(wrap(head('选择目标')+'<div class="scroll choose-list">'+targets.map((p,j)=>{
        const victims=this.targets(this.action,p);return b('t/'+j,pic(victims[0].actor)+'<span class="grow">'+esc(victims.map(z=>z.name).join('、'))+'</span><span class="gold">'+victims[0].hp+' / '+victims[0].r[18]+'</span>','person-pick')
      }).join('')+'</div>','recap'));
      if(chosen!=='back')this.lock(targets[+chosen.slice(2)]);
    }else if(k.startsWith('dir/')&&this.action?.shape===1){
      const [dx,dy]=DIR[+k.slice(4)];this.lock({x:u.x+dx,y:u.y+dy});
    }else if(k.startsWith('skill/')){
      if(u.r[21]<10)return a.notice('体力不足，先休息一回合。');
      const n=+k.slice(6),m=this.abilities()[n];if(m){this.artPage=Math.floor(n/barSize(this.v.w));this.setAction(m)}
    }else if(k==='skillset'){
      const actions=['heal','cure','poison'].map(t=>this.other(t));
      const q=await a.select(wrap(head('医术与用毒')+'<div class="choose-list">'+actions.map((t,j)=>b(j,t.name+'　范围 '+t.range+' 格 · 需体力 '+t.need,'',t.disabled)).join('')+'</div>','recap'));
      if(q!=='back')this.setAction(actions[+q]);
    }else if(k==='bag'){
      const items=Object.keys(this.g.s.bag).map(Number).filter(x=>this.db.item[x]?.[41]>=3);
      if(!items.length)return a.notice('行囊里没有可用的药物或暗器');
      const options=items.map(i=>{
        const req=requirements(this.g,i,u.i).filter(t=>!t.ok),type=this.db.item[i][41];
        return b('i/'+i,icon(this.v.atlas,i)+'<div class="grow"><strong>'+esc(this.db.itemName[i])+' × '+this.g.count(i)+'</strong><div class="muted">'+esc(req.length?req[0].text:this.db.itemText[i])+'</div></div><span>'+(type===3?'服用':'投掷')+'</span>','person-pick',!!req.length);
      }).join('');
      const q=await a.select(wrap(head('药物与暗器')+'<div class="scroll choose-list">'+options+'</div>','recap'));
      if(q==='back')return;
      const id=Number(q.slice(2));if(this.db.item[id][41]===3)this.send({type:'drug',id});else this.setAction(this.other('throw',id));
    }
  }
  key(k){
    const lower=k.toLowerCase();
    if(k==='F2')return this.command('scale');
    if(lower==='v')return this.command('speed');
    if(lower==='t')return this.command('auto');
    if(!this.manual||this.app.panel)return;
    this.gesture=null;
    if(k==='Escape'||k==='Backspace'){
      if(this.action)this.setAction();
      else if(this.moved)this.command('undo');else this.command('more');return;
    }
    if(k===' '){if(!this.action)this.command('rest');return}
    if(lower==='e'||k==='Enter'){
      if(!this.cursor&&!this.action)this.command('skill/0');else this.confirm();return;
    }
    if(lower==='b')return this.command('bag');
    if(lower==='q')return this.command('skillset');
    if(k==='PageDown'||k===']')return this.command('artnext');
    if(k==='PageUp'||k==='[')return this.command('artprev');
    if(k==='Tab'){
      if(this.valid.length){
        const j=this.valid.findIndex(t=>this.cursor&&cell(t)===cell(this.cursor));
        const p=this.valid[(j+1)%this.valid.length];
        if(this.action)this.lock(p);else{this.preview(p);this.revealCursor()}
      }return;
    }
    if(/^\d$/.test(k)&&!this.action)return this.command('skill/'+((+k+9)%10));
    const heading={arrowup:0,w:0,arrowright:1,d:1,arrowdown:3,s:3,arrowleft:2,a:2}[lower];
    if(heading==null)return;
    const u=this.actor,m=this.action,p=this.cursor||u,[dx,dy]=DIR[heading];
    const dest=m?.shape===1?{x:u.x+dx,y:u.y+dy}:{x:p.x+dx,y:p.y+dy};
    if(!inside(dest.x,dest.y))return;
    if(!m&&manhattan(dest,u)<=u.steps)this.preview(dest);
    if(m&&this.aimable(m,dest)){
      this.locked=null;this.preview(this.aimPoint(dest));
    }
    this.revealCursor();
  }

  grid(c,v,t){
    if(!this.manual)return;
    const m=this.action,u=this.actor,p=this.cursor;
    const bright=m&&p?area(u,p,m):[];
    const tile=(node,fill,stroke,w)=>{
      diamond(c,X(node),Y(node),61,30);c.fillStyle=fill;c.fill();
      c.strokeStyle=stroke;c.lineWidth=w/this.scale;c.stroke();
    };
    const broad=this.nodes.length>256;
    for(const f of this.nodes){
      const active=this.selectable(f);
      if(m)tile(f,active?'#b9603263':'#642c1c32',active?'#ffc289cc':'#d8905564',active?1.3:1);
      else if(broad)tile(f,'#237e7329','#a8eaca68',.72);
      else tile(f,'#237e7354','#a8eacaab',1.05);
    }
    for(const f of bright)tile(f,'#e765325c','#ffbe83',1.8);
    if(this.path?.length){
      c.save();c.strokeStyle='#d7fff0';c.lineWidth=1.25/this.scale;c.setLineDash([5/this.scale,4/this.scale]);
      c.beginPath();this.path.forEach((f,i)=>c[i?'lineTo':'moveTo'](X(f),Y(f)));c.stroke();c.restore();
    }
  }
  over(c,v,t){
    const z=this.scale,point=this.cursor,m=this.action;
    if(this.manual&&this.selectable(point)){
      diamond(c,X(point),Y(point),55,26);c.fillStyle=m?'#ffb05b42':'#89efe64a';c.fill();
      c.strokeStyle=m?'#fff1b7':'#dbfff5';c.lineWidth=2.2/z;c.stroke();
    }
    c.save();c.textAlign='center';c.textBaseline='middle';
    const highlighted=m&&this.selectable(point)?this.targets(m,point):[];
    for(const u of this.units){
      if(u.hp<=0)continue;
      const p=u.anim||u,x=X(p),y=Y(p),a=u===this.actor,h=highlighted.includes(u);
      c.globalAlpha=u.moveFade??1;
      if((a&&this.manual)||h||u===this.hover){
        c.strokeStyle=h?'#ffd399':a?'#fce5a5':u.ally?'#9cf5d1':'#ffab8f';
        c.lineWidth=1.9/z;c.beginPath();c.ellipse(x,y+4,31,13,0,0,Math.PI*2);c.stroke();
      }
      if(a||h){
        c.fillStyle=h?'#ffac68':'#ffe39a';c.strokeStyle='#3c281c';c.lineWidth=1.2/z;
        const yy=y-145-3*Math.sin(t*.005),tip=Math.min(7/z,28);
        c.beginPath();c.moveTo(x-tip,yy-tip);c.lineTo(x,yy+tip*.14);c.lineTo(x+tip,yy-tip);c.closePath();c.fill();c.stroke();
      }
      // Neighbouring cells have centres 64 by 32 apart. Fixed minimum
      // screen widths made one bar obscure the next on distant formations.
      const width=Math.min(58,65/z),xx=x-width/2,yy=y-126;
      const border=Math.min(1/z,5),height=Math.min(4/z,14);
      c.fillStyle='#102320f0';c.fillRect(xx-border,yy-border,width+2*border,height+2*border);
      c.fillStyle=u.ally?'#70e3c1':'#ff8a6c';c.fillRect(xx,yy,width*clamp(u.hp/u.r[18],0,1),height);
      if(u.r[20]>0){c.fillStyle='#beeb55';c.beginPath();c.arc(xx-Math.min(4/z,10),yy+height/2,Math.min(2.6/z,7),0,Math.PI*2);c.fill()}
    }
    c.globalAlpha=1;
    if(this.fx)this.effect(c,this.fx);
    c.restore();
  }

  effect(c,{u,p,targets,hits,m}){
    const z=this.scale,sx=X(u),sy=Y(u)-65;
    const color=m.kind==='poison'?'#b1d765':m.kind==='cure'||m.kind==='heal'?'#7cf6cd':hues[m.type]||hues[0];
    const blade=m.type===2||m.type===3;
    const phase=clamp((p-.36)*1.7,0,1);
    c.save();
    c.lineCap='round';c.globalCompositeOperation='lighter';
    for(const t of targets){
      const ex=X(t),ey=Y(t)-57,dist=Math.hypot(ex-sx,ey-sy);
      c.save();c.translate(sx,sy);c.rotate(Math.atan2(ey-sy,ex-sx));
      const lead=clamp(2.8*(p-.09),0,1)*dist,tail=clamp(2.7*(p-.28),0,1)*dist;
      if(lead>tail){
        const grad=c.createLinearGradient(tail,0,lead,0);grad.addColorStop(0,color+'00');grad.addColorStop(.8,color+'d5');grad.addColorStop(1,'#ffefd1');
        c.strokeStyle=grad;c.lineWidth=blade?4:6;c.beginPath();c.moveTo(tail,0);c.quadraticCurveTo((tail+lead)/2,-12,lead,0);c.stroke();
        c.fillStyle=grad;c.beginPath();c.moveTo(tail,-2);c.quadraticCurveTo((tail+lead)/2,blade?-22:-13,lead,0);c.quadraticCurveTo((tail+lead)/2,3,tail,2);c.fill();
      }
      c.restore();
      if(phase>0){
        c.save();c.translate(ex,ey);c.globalAlpha=Math.pow(1-phase,1.8);
        const radius=25+phase*88;
        const grad=c.createRadialGradient(0,0,.2,0,0,radius);
        grad.addColorStop(0,'#fff6df');grad.addColorStop(.28,color+'af');grad.addColorStop(1,color+'00');c.fillStyle=grad;
        c.fillRect(-radius,-radius,radius*2,radius*2);
        c.strokeStyle=color;
        for(let i=0;i<11;i++){
          c.rotate(2.4);const r=radius*(.66+.09*(i%5));
          c.lineWidth=i%3+1;c.beginPath();c.moveTo(r*.5,0);c.lineTo(r,0);c.stroke();
        }
        if(blade){
          c.rotate(-.6+phase*1.9);c.strokeStyle='#f7fff9';c.lineWidth=5;c.beginPath();c.arc(5,4,63,-1,.97);c.stroke();
        }
        c.restore();
      }
    }
    c.restore();
    if(phase>0){
      c.font='bold '+clamp(z*30,18,34)/z+'px KaiTi, serif';c.lineWidth=3.8/z;c.strokeStyle='#291d16';
      c.globalAlpha=clamp((1-phase)*3,0,1);c.lineJoin='round';
      for(const {v,n,type}of hits){
        const str=(type==='mp'?'内 ':type==='poison'?'毒 ':'')+(n>0?'+':'')+n;
        const x=X(v),y=Y(v)-78-ease(phase)*67;
        c.fillStyle=type==='mp'?'#a9e6ff':type==='poison'?'#cee981':n>0?'#9affca':'#ffe4a1';
        c.strokeText(str,x,y);c.fillText(str,x,y);
      }
    }
    c.globalAlpha=1;
  }
  async animate(ms,frame){
    // Background timers often wake once per second. Keep the time already
    // spent waiting for an earlier action, without skipping its resolution.
    // A long OS suspension must not fast-forward an entire fight.
    const t=now();
    const start=document.hidden?clamp(this.actionDue??t,t-1250,t):t;
    const due=start+ms;
    if(frame)await tween(ms,frame,start);
    else if(due>t)await wait(due-t);
    this.actionDue=document.hidden?due:null;
  }
  async walk(dst){
    const u=this.actor,p={x:u.x,y:u.y},d=manhattan(p,dst);
    if(this.peek)this.frame();
    const track=stepTrack(this,u,dst);
    if(!this.move(dst))return;
    this.moved=true;
    if(track.length>1){
      u.pose='walk';
      const distance=track.length-1;
      await this.animate(Math.min(620,distance*timing.move)/this.rate,t=>{
        const f=distance*t,j=Math.min(distance-1,Math.floor(f)),a=track[j],b=track[j+1];
        u.anim={x:a.x+(b.x-a.x)*(f-j),y:a.y+(b.y-a.y)*(f-j)};
        u.dir=DIR[dirOf(b.x-a.x,b.y-a.y)];
        u.frame=Math.floor(t*distance*1.65)%4;
      });
    }else{
      // Some legal endpoints are separated by a fully closed wall. The
      // destination and cost follow the MOD, but the actor never walks through it.
      u.anim=p;
      await this.animate(Math.min(360,d*timing.move)/this.rate,t=>{
        u.anim=t<.5?p:dst;u.moveFade=Math.abs(t*2-1);
      });
      delete u.moveFade;
    }
    u.anim=null;u.pose='idle';u.frame=0;
    const v=this.v,q=v.project(u.x,u.y);if(q.x<72||q.x>v.w-72||q.y<145*v.scale+56||q.y>this.fieldBottom-22)this.frame();
  }
  async attack(m,t){
    const u=this.actor;
    if(!this.targets(m,t).length)return false;
    if(this.peek)this.frame();
    if(m.kind==='skill'){
      this.lastPick??={};this.lastPick[u.i]=m.id;
    }
    u.weapon=m.kind==='skill'?['palm','palm','sword','dao','sword'][m.type]||'palm':m.kind;
    const copies=m.kind==='skill'&&u.r[58]?2:1;
    for(let k=0;k<copies;k++){
      const targets=this.targets(m,t);if(!targets.length||this.result!=null)break;
      const focus=targets[0];u.dir=DIR[dirOf(focus.x-u.x,focus.y-u.y)];u.pose='attack';
      const fx=this.fx={u,p:0,targets,hits:[],m};let struck=false;
      this.app.snd.hit(m.sound??2,true);
      const caption=document.createElement('div');caption.className='attackname';caption.textContent=(k?'再击 · ':'')+m.name;
      this.app.play.append(caption);
      await this.animate((timing.attack+timing.fade)/this.rate,p=>{
        fx.p=p;u.progress=Math.min(p*1.6,1);u.frame=p<.21?0:p<.38?1:p<.65?2:3;
        if(!struck&&p>=.36){
          struck=true;fx.hits=this.strike(m,t);
          for(const v of targets)if(v!==u&&v.ally!==u.ally){v.pose='hurt';v.hurt=true}
        }
        if(p>.68){u.pose='idle';u.progress=0}
      });
      for(const v of targets){v.hurt=false;v.pose='idle'}
      u.pose='idle';u.progress=0;u.frame=0;this.fx=null;caption.remove();
    }
    return true;
  }
  async turn(){
    const u=this.actor;
    this.moved=false;
    const recent=this.lastPick?.[u.i];
    this.artPage=Math.floor(Math.max(0,this.abilities().findIndex(m=>m.id===recent))/barSize(this.v.w));
    for(;;){
      if(!u.ally||this.auto){
        this.manual=false;this.status();const {pos,m,t}=this.plan(u);
        if(manhattan(u,pos))await this.walk(pos);
        if(m)await this.attack(m,t);else{this.rest();await this.animate(340/this.rate)}
        this.next();return;
      }
      this.actionDue=null;this.manual=true;this.setAction();
      const cmd=await new Promise(resolve=>{this.pending=resolve});
      if(cmd.type==='quit'){const err=Error('退回战前');err.retreat=true;throw err}
      if(cmd.type==='move'){await this.walk(cmd.p);continue}
      if(cmd.type==='undo'){this.undo();this.moved=false;this.frame();continue}
      if(cmd.type==='wait'){if(this.delay())return;continue}
      if(cmd.type==='auto')continue;
      if(cmd.type==='drug'){
        const change=this.drink(cmd.id);
        if(!change.length){this.app.notice('药物没有效果，已保留。');continue}
        this.app.notice(change.join('，'),1250);await wait(230/this.rate);
      }
      if(cmd.type==='rest'){this.rest();this.app.notice(u.name+' · 调息',700);await wait(210/this.rate)}
      if(cmd.type==='attack'&&!await this.attack(cmd.m,cmd.t))continue;
      this.next();return;
    }
  }
  async play(flag){
    const v=this.v,a=this.app;
    a.fighter=this;v.battle=this;v.talk=false;v.pointer=null;v.hover=null;v.tip=null;this.frame();
    v.canvas.addEventListener('pointerdown',this.onDown);
    v.canvas.addEventListener('pointermove',this.onMove);
    v.canvas.addEventListener('pointercancel',this.onCancel);
    v.canvas.addEventListener('pointerleave',this.onLeave);
    const faces=new Set([this.actor,...this.queue.slice(0,5)].filter(Boolean).map(u=>u.actor));
    const portraits=[...faces].map(id=>{
      const img=new Image();img.src=portrait(id);return img.decode().catch(()=>{});
    });
    await Promise.all([v.load(),...portraits]);v.draw();a.snd.play(this.w[8]||6);
    await a.shade(false);
    while(this.result===null){
      if(!this.actor||!this.actor.hp){this.next();continue}
      if(this.peek||this.assist)this.frame();
      const q=v.project(this.actor.x,this.actor.y);
      if(q.x<52||q.x>v.w-52||q.y<126*v.scale+54||q.y>this.fieldBottom-28)this.frame();
      if(this.round%50===0&&this.actor.ally)this.auto=false;
      await this.turn();
    }
    const ledger=this.finish(flag);
    a.play.onclick=null;a.play.replaceChildren();
    const loot=ledger.map(row=>'<div class="row reward">'+pic(this.g.face(row.i))+'<div class="grow"><div class="row spread"><strong>'+esc(row.name)+'</strong><span class="gold">阅历 +'+row.exp+'</span></div><p>'+esc(row.notes.join('　'))+'</p></div></div>').join('');
    this.manual=false;
    await a.select(wrap('<div class="row spread"><h2>'+(this.result?'取胜':'落败')+'</h2><span class="muted">历时 '+this.round+' 回合</span></div><div class="line"></div>'+
      '<section class="scroll">'+loot+'</section><div class="row warfoot">'+b('next','继续','strong')+'</div>','recap aftermath'));
    return this.result;
  }
  unbind(){
    const c=this.v.canvas;
    c.removeEventListener('pointerdown',this.onDown);c.removeEventListener('pointermove',this.onMove);
    c.removeEventListener('pointercancel',this.onCancel);c.removeEventListener('pointerleave',this.onLeave);
    c.style.cursor='default';
  }
}
export async function combat(app,id,flag){
  const g=app.g,v=app.view,song=app.snd.track;
  const chosen=await choose(app,g.db.war[id],id);
  const battle=new Arena(app,id,chosen);
  await app.shade(true);
  try{return await battle.play(flag)}
  finally{
    await app.shade(true);battle.unbind();app.play.onclick=null;app.play.replaceChildren();
    app.fighter=null;v.battle=null;app.follow();app.snd.play(song);await v.load();v.draw();await app.shade(false);
  }
}
