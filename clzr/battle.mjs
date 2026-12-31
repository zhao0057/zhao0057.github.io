import {Duel,allySlots,cell,cells,area,inside} from './duel.mjs';
import {clamp,DIR,dirOf,manhattan} from './game.mjs';
import {requirements} from './progression.mjs';
import {esc,icon,wait,tween,ease,now} from './view.mjs';
import {button as b,wrap,head,pic,bar,writeSetting} from './ui.mjs';
import {diamond} from './land.mjs';
const X=p=>(p.x-p.y)*64,Y=p=>(p.x+p.y)*32;
const headings=['↗ 右上','↘ 右下','↖ 左上','↙ 左下'];
import {artsBar,bindArts,mountRadar,stepTrack,barSize} from './tactics.mjs';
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
    this.manual=false;this.action=null;this.cursor=null;this.fx=null;this.past=[];this.moved=false;
    this.pending=null;this.nodes=[];this.hover=null;this.wide=false;this.busyAction=false;
    this.activeSet=new Set();this.lastPick=null;this.help=false;
    this.cx=.5;this.cy=.45;
    this.onMove=e=>this.point(e.clientX,e.clientY);
  }
  frame(){
    this.peek=false;
    const v=this.v,pts=this.units.filter(u=>u.hp>0);
    if(!pts.length)return;
    const x=pts.map(X),y=pts.map(Y),margin=this.wide?245:128;
    const reach=Math.min(8,this.actor?.steps||0);
    const l=Math.min(...x,X(this.actor)-reach*64)-margin,r=Math.max(...x,X(this.actor)+reach*64)+margin,
      t=Math.min(...y,Y(this.actor)-reach*32+90)-margin-60,h=Math.max(...y,Y(this.actor)+reach*32)+margin-25;
    let z=Math.min((v.w-40)/(r-l),Math.max(170,v.h*.59)/(h-t),clamp(v.h/680,.64,1.8));
    const centerX=(l+r)/2,centerY=(t+h)/2;
    z=clamp(z,.235,1.4);
    this.scale=z;this.cy=.44;
    v.camera={x:centerY/64+centerX/128,y:centerY/64-centerX/128,z:0};v.dirty=true;
  }
  get rate(){return this.opt.combat||1}
  abilities(){
    return this.arts();
  }
  status(){
    const u=this.actor,r=u.r;
    const help=this.action?this.action.kind==='skill'?
      (this.action.shape===1?'点击方向或场上敌人':this.action.shape===2?'点击出招使出十字攻势':'选择攻击目标'):'点击目标':
      (u.steps?'点击亮格移动，或直接出招':'选择招式或休息');
    const details=this.manual?(this.action?this.action.name+' · '+help:help):(this.auto?'自动应战':'对方行动');
    const next=this.queue.filter(t=>t.hp>0).slice(0,5).map(t=>'<span class="turnpic '+(t.ally?'':'red')+'" title="'+esc(t.name)+'">'+pic(this.g.face(t.i))+'</span>').join('');
    const speed=b('speed',this.rate+'×',this.rate===2?'on':'',false,'战斗速度');
    const btns=b('scale',this.peek?'归位':this.wide?'拉近':'全景')+speed+b('auto',this.auto?'接管':'自动',this.auto?'on':'')+b('more','战况','',!this.manual);
    const top='<div class="wartop"><div class="round"><b>回合 '+this.round+'</b><span>我方 '+this.alive(true).length+'　敌方 '+this.alive(false).length+'</span></div><div class="turnpics">'+next+'</div></div><div class="warcmd row">'+btns+'</div>';
    const portrait=pic(this.g.face(u.i))+'<div class="grow"><div class="row spread"><strong>'+esc(u.name)+'</strong><span class="muted">体 '+r[21]+(r[20]?'　毒 '+r[20]:'')+'</span></div>'+hpLine(r)+
      '<span class="vitaltext">内力 '+r[41]+' / '+r[42]+'</span>'+bar(r[41],r[42],'mp')+'</div>';
    let options='',pager='';
    if(this.manual){
      if(this.action){
        const m=this.action;
        let directions='';
        if(m.shape===1)directions=[2,0,3,1].map(i=>{
          const [dx,dy]=DIR[i],t={x:u.x+dx,y:u.y+dy},n=this.targets(m,t).length;
          return b('dir/'+i,headings[i]+(n?' · '+n+'人':''),n?'on':'',!n);
        }).join('');
        else if(m.shape===2)directions=b('cast','出招 · '+this.targets(m,u).length+' 人','strong',!this.targets(m,u).length);
        else directions=b('aim','锁定目标','',!this.valid.length);
        options='<div class="row wrap acts">'+directions+b('cancel','‹ 返回')+'</div>';
      }else{
        const row=artsBar(this);pager=row.step;
        options=row.buttons+'<div class="row acts">'+
          (this.moved?b('undo','撤步'):b('wait','等待','',u.waited||!this.queue.some(t=>t.hp>0&&!t.waited)))+
          b('skillset','医毒')+b('bag','物品')+b('rest','休息 <kbd>空格</kbd>')+'</div>';
      }
    }
    const bottom='<section class="warbase '+(this.manual?'':'watching')+'"><div class="warperson row">'+portrait+'</div>'+
      '<div class="orders"><div class="row spread prompts"><div>'+esc(details)+'</div>'+pager+'<strong>'+(this.manual&&!this.action?'余 '+u.steps+' 步':'')+'</strong></div>'+options+'</div></section>';
    this.app.play.innerHTML=top+bottom+'<div class="inspect" hidden></div>';
    this.app.play.onclick=e=>{
      const el=e.target.closest('[data-act]');if(!el||el.disabled)return;
      this.command(el.dataset.act);
    };
    bindArts(this);mountRadar(this);
    this.v.dirty=true;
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
    this.status();
  }
  setAction(m=null){
    this.action=m;this.cursor=null;this.hover=null;this.layout();
    if(m){
      if(!this.valid.length){this.app.notice('范围内没有合适的目标',1200);return}
      this.cursor=this.valid[0];
    }
  }
  point(x,y){
    if(this.app.panel||!this.manual)return;
    const p=this.v.unproject(x,y),u=this.unit(p.x,p.y),m=this.action;
    let hit=this.v.pick(x,y)?.unit;
    if(!m&&this.activeSet.has(cell(p))&&inside(p.x,p.y))hit=null;
    else if(u&&(m?.kind==='heal'||m?.kind==='cure'?u.ally:!u.ally))hit=u;
    if(m&&hit&&!this.aimable(m,hit))hit=null;
    this.cursor=hit||p;this.hover=hit||u||null;
    const box=this.app.play.querySelector('.inspect'),o=this.hover;
    if(box){
      box.hidden=!o;
      if(o){
        box.textContent=o.name+'　'+o.hp+'/'+o.r[18]+'　内 '+o.r[41]+(o.r[20]?'　毒 '+o.r[20]:'');
        box.style.left=clamp(x+13,10,Math.max(10,this.v.w-box.offsetWidth-12))+'px';
        box.style.top=clamp(y-44,10,this.v.h-50)+'px';
      }
    }
    this.v.canvas.style.cursor=hit||this.activeSet.has(cell(p))?'pointer':'default';
    this.v.dirty=true;
  }
  click(x,y){
    if(!this.manual||this.app.panel||!this.pending)return;
    this.point(x,y);this.confirm();
  }
  confirm(){
    const p=this.cursor,u=this.actor,m=this.action;if(!p||!this.manual)return;
    if(!m){
      if(inside(p.x,p.y)&&this.activeSet.has(cell(p)))return this.send({type:'move',p});
      if(p.ally===false&&u.r[21]>=10){
        const art=this.abilities().find(a=>this.aimable(a,p)&&this.targets(a,p).includes(p));
        if(art){this.setAction(art);this.cursor=p;return}
        this.app.notice('离得太远，先靠近一些。',1000);
      }return;
    }
    if(this.aimable(m,p)&&this.targets(m,p).length){
      this.send({type:'attack',m,t:{x:p.x,y:p.y}});
    }else this.app.notice('选一个范围内的目标',900);
  }

  send(cmd){
    if(!this.pending)return;
    const done=this.pending;this.pending=null;this.manual=false;this.action=null;this.cursor=null;this.hover=null;this.nodes=[];this.activeSet.clear();
    done(cmd);
  }
  async command(k){
    if(this.app.panel)return;
    if(k==='speed'){this.opt.combat=this.rate===1?2:1;writeSetting(this.opt);this.status();return}
    if(k==='scale'){if(!this.peek)this.wide=!this.wide;this.frame();this.status();return}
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
      const rows=this.units.filter(t=>t.hp>0).map(t=>'<div class="row unitrow">'+pic(this.g.face(t.i))+
        '<div class="grow"><strong class="'+(t.ally?'gold':'warn')+'">'+esc(t.name)+'</strong><div class="muted">生命 '+t.hp+' / '+t.r[18]+'　内力 '+t.r[41]+'　体力 '+t.r[21]+'</div></div><span>攻 '+(t.r[43]+this.gear(t,52))+'　防 '+(t.r[45]+this.gear(t,54))+'　轻 '+this.speed(t)+'</span></div>').join('');
      const cmd=await a.select(wrap(head('双方战况')+'<div class="scroll roster">'+rows+'</div><div class="warfoot row spread"><span class="muted">本次胜出阅历 '+this.w[7]+'</span>'+b('quit','退回战前')+'</div>','recap'));
      if(cmd==='quit'&&await a.ask('退回本次事件之前？','退回','继续战斗','本次事件中的战果与消耗将一并撤销。'))this.send({type:'quit'});
    }else if(k==='rest'||k==='undo'||k==='wait')this.send({type:k});
    else if(k==='cancel')this.setAction();
    else if(k==='aim'||k==='cast'){
      if(k==='cast')this.cursor=u;
      if(k==='aim'){
        let targets=this.valid;
        if(this.action.shape===3){
          const seen=new Set();
          targets=targets.filter(p=>{const ids=this.targets(this.action,p).map(z=>z.uid).join(',');if(seen.has(ids))return false;seen.add(ids);return true});
        }
        const chosen=await a.select(wrap(head('选择目标')+'<div class="scroll choose-list">'+targets.map((p,j)=>{
          const victims=this.targets(this.action,p);return b('t/'+j,pic(this.g.face(victims[0].i))+'<span class="grow">'+esc(victims.map(z=>z.name).join('、'))+'</span><span class="gold">'+victims[0].hp+' / '+victims[0].r[18]+'</span>','person-pick')
        }).join('')+'</div>','recap'));
        if(chosen==='back')return;
        this.cursor=targets[+chosen.slice(2)];
      }
      this.confirm();
    }else if(k.startsWith('dir/')){
      const [dx,dy]=DIR[+k.slice(4)];this.cursor={x:u.x+dx,y:u.y+dy};this.confirm();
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
    if(k==='Escape'||k==='Backspace'){
      if(this.action)this.setAction();
      else if(this.moved)this.command('undo');else this.command('more');return;
    }
    if(k===' '){if(!this.action)this.command('rest');else this.confirm();return}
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
        this.cursor=this.valid[(j+1)%this.valid.length];this.v.dirty=true;
      }return;
    }
    if(/^\d$/.test(k)&&!this.action)return this.command('skill/'+((+k+9)%10));
    const heading={arrowup:0,w:0,arrowright:1,d:1,arrowdown:3,s:3,arrowleft:2,a:2}[lower];
    if(heading==null)return;
    const u=this.actor,m=this.action,p=this.cursor||u,[dx,dy]=DIR[heading];
    const dest=m?.shape===1?{x:u.x+dx,y:u.y+dy}:{x:p.x+dx,y:p.y+dy};
    if(!inside(dest.x,dest.y))return;
    if(!m&&manhattan(dest,u)<=u.steps||m&&this.aimable(m,dest)){
      this.cursor=dest;this.v.dirty=true;
    }
  }
  grid(c,v,t){
    if(!this.manual)return;
    const m=this.action,u=this.actor,p=this.cursor;
    const bright=new Set(m&&p&&this.aimable(m,p)?area(u,p,m).map(cell):[]);
    const tile=(node,fill,stroke,w)=>{
      diamond(c,X(node),Y(node),62,30.7);c.fillStyle=fill;c.fill();
      c.strokeStyle=stroke;c.lineWidth=w/this.scale;c.stroke();
    };
    for(const f of this.nodes){
      if(m)tile(f,this.activeSet.has(cell(f))?'#9d341958':'#85371626','#ffc277b5',1.2);
      else tile(f,'#236b6a64','#beefd5ce',1.3);
    }
    if(m&&p)for(const k of bright)tile({x:k%64,y:k>>6},'#dd46155e','#ffbe71',2);
    if(p&&inside(p.x,p.y)&&(!m&&manhattan(p,u)<=u.steps||m&&this.aimable(m,p)))tile(p,'#f7c15472','#ffedaa',2.4);
    if(this.hover&&this.hover.hp>0)tile(this.hover,'#f6b72f66','#ffe6aa',2.4);
  }
  over(c,v,t){
    const z=this.scale;
    if(this.manual&&!this.action&&this.cursor&&inside(this.cursor.x,this.cursor.y)&&this.activeSet.has(cell(this.cursor))){
      diamond(c,X(this.cursor),Y(this.cursor),59,29);c.fillStyle='#efc75a41';c.fill();c.strokeStyle='#fff1bb';c.lineWidth=2.4/z;c.stroke();
    }
    c.save();c.textAlign='center';c.textBaseline='middle';
    const highlighted=this.action&&this.cursor&&this.aimable(this.action,this.cursor)?this.targets(this.action,this.cursor):[];
    for(const u of this.units){
      if(u.hp<=0)continue;
      const p=u.anim||u,x=X(p),y=Y(p),a=u===this.actor,h=highlighted.includes(u);
      if(a||h){
        c.fillStyle=h?'#ff9b53':'#ffe39a';c.strokeStyle='#563019';c.lineWidth=1.5/z;
        const yy=y-140-5*Math.sin(t*.005);c.beginPath();c.moveTo(x-9/z,yy-8/z);c.lineTo(x,yy+1/z);c.lineTo(x+9/z,yy-8/z);c.closePath();c.fill();c.stroke();
      }
      const width=clamp(58*z,23,69)/z,xx=x-width/2,yy=y-126;
      c.fillStyle='#121e1ee6';c.fillRect(xx-1/z,yy-1/z,width+2/z,6/z);
      c.fillStyle=u.ally?'#5ae1c1':'#fd7252';c.fillRect(xx,yy,width*clamp(u.hp/u.r[18],0,1),4/z);
      if(u.r[20]>0){c.fillStyle='#beeb55';c.beginPath();c.arc(xx-4/z,yy+1.5/z,2.6/z,0,Math.PI*2);c.fill()}
    }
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
  async walk(dst){
    const u=this.actor,p={x:u.x,y:u.y},d=manhattan(p,dst);
    if(this.peek)this.frame();
    const track=stepTrack(this,u,dst);
    if(!this.move(dst))return;
    u.pose='walk';this.moved=true;
    await tween(Math.min(620,d*timing.move)/this.rate,t=>{
      const f=(track.length-1)*t,j=Math.min(track.length-2,Math.floor(f)),a=track[j],b=track[j+1];
      u.anim={x:a.x+(b.x-a.x)*(f-j),y:a.y+(b.y-a.y)*(f-j)};
      u.dir=DIR[dirOf(b.x-a.x,b.y-a.y)];
      u.frame=Math.floor(t*d*1.65)%4;
    });
    u.anim=null;u.pose='idle';u.frame=0;
    const v=this.v,q=v.project(u.x,u.y);if(q.x<36||q.x>v.w-36||q.y<145*v.scale+48||q.y>v.h*.68)this.frame();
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
      await tween((timing.attack+timing.fade)/this.rate,p=>{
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
        if(m)await this.attack(m,t);else{this.rest();await wait(340/this.rate)}
        this.next();return;
      }
      this.manual=true;this.setAction();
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
    v.canvas.addEventListener('pointermove',this.onMove);
    await v.load();v.draw();a.snd.play(this.w[8]||6);
    await a.shade(false);
    while(this.result===null){
      if(!this.actor||!this.actor.hp){this.next();continue}
      if(this.peek)this.frame();
      const q=v.project(this.actor.x,this.actor.y);
      if(q.x<20||q.x>v.w-20||q.y<35||q.y>v.h*.72||this.actor.ally&&this.actor.steps*32*this.scale+q.y>v.h*.76)this.frame();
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
    this.v.canvas.removeEventListener('pointermove',this.onMove);this.v.canvas.style.cursor='default';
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
