import {button as b} from './ui.mjs';
import {esc} from './view.mjs';
import {clamp} from './game.mjs';
const shapes=['单体','直线','十字','范围'];
export function barSize(w){
  const rem=parseFloat(getComputedStyle(document.documentElement).fontSize);
  const available=w<=650?w*.96/rem-1.5:Math.min(62,w*.96/rem)-(w<=830?17.6:21.1);
  return clamp(Math.floor(available/9.68),1,4);
}
export function artsBar(f){
  const skills=f.abilities(),u=f.actor,r=u.r,n=barSize(f.v.w);
  const max=Math.ceil(skills.length/n)-1;
  f.artPage=clamp(f.artPage||0,0,max);
  f.pages=max;const start=f.artPage*n;
  const buttons=skills.slice(start,start+n).map((m,j)=>{
    const k=start+j,usable=r[21]>=10,ready=usable&&f.quick(m).length>0;
    const dim=m.effective<m.level;
    const spent='耗内 '+m.mp+(dim?'↓':'');
    const hint=!usable?'体力不足':!ready?'可查看攻击范围':dim?'内力不足，威力降低':'';
    const last=f.lastPick?.[u.i]===m.id;
    return b('skill/'+k,'<span class="skillname"><kbd>'+((k+1)%10)+'</kbd> '+esc(m.name)+'</span>'+
      '<small><span>'+m.level+'级 · '+shapes[m.shape]+m.range+'</span><b>'+spent+'</b></small>',
      'artbtn'+(ready?' ready':'')+(last?' recent':'')+(dim?' weaker':''),!usable,hint);
  }).join('');
  const step=max?'<div class="artpages row">'+b('artprev','‹','',false,'上一页招式 · PageUp')+
    '<span>'+(f.artPage+1)+' / '+(max+1)+'</span>'+b('artnext','›','',false,'下一页招式 · PageDown')+'</div>':'';
  return {step,buttons:'<div class="artsrow" style="--count:'+n+'">'+buttons+'</div>'};
}
export function bindArts(f){
  const el=f.app.play.querySelector('.artsrow');if(!el||!f.pages)return;
  el.onwheel=e=>{
    const dx=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
    if(Math.abs(dx)<4||performance.now()<(f.lastWheel||0)+160)return;
    e.preventDefault();f.lastWheel=performance.now();f.command(dx>0?'artnext':'artprev');
  };
  let start;
  el.onpointerdown=e=>{start={x:e.clientX,y:e.clientY}};
  el.onpointerup=e=>{
    if(!start)return;
    const dx=e.clientX-start.x;
    if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(e.clientY-start.y)*1.25){
      e.preventDefault();f.command(dx<0?'artnext':'artprev');
    }
    start=null;
  };
  el.onpointercancel=()=>{start=null};
}
// A stable projection of the formation. The footprint stays fixed during an
// attack. The player can look around without giving a move or attack order.
const X=p=>(p.x-p.y)*64,Y=p=>(p.x+p.y)*32;
export function initRadar(f){
  const ps=f.units,x=ps.map(X),y=ps.map(Y);
  const span=Math.max(1280,Math.max(...x)-Math.min(...x)+800,(Math.max(...y)-Math.min(...y)+570)*1.54);
  f.radarBox={span,cx:(Math.max(...x)+Math.min(...x))/2,cy:(Math.max(...y)+Math.min(...y))/2};
}
export function mountRadar(f){
  const v=f.v;
  if(!f.radarBox)initRadar(f);
  const box=f.radarBox;
  const crowded=f.units.length>=8||box.span>v.w/f.scale*1.22;
  if(!f.manual||(!crowded&&!f.peek&&v.w>680))return;
  const mini=document.createElement('canvas');
  mini.width=360;mini.height=234;mini.className='radar';
  mini.setAttribute('aria-label','战场小地图 · 青色为我方，红色为敌方');
  mini.title='拖动察看战场 · 双击归位';
  f.app.play.appendChild(mini);
  const c=mini.getContext('2d'),w=mini.width,h=mini.height;
  const ps=f.units.filter(u=>u.hp>0);
  for(const u of ps){
    box.span=Math.max(box.span,2*Math.abs(X(u)-box.cx)+155,(2*Math.abs(Y(u)-box.cy)+155)*w/h);
  }
  const z=w/box.span,ox=box.cx-w/2/z,oy=box.cy-h/2/z;
  const mapX=x=>(x-ox)*z,mapY=y=>(y-oy)*z;
  const paint=()=>{
    c.clearRect(0,0,w,h);
    c.lineWidth=1;c.strokeStyle='#bdcba121';
    for(let i=-h;i<w+h;i+=36){
      c.beginPath();c.moveTo(i,0);c.lineTo(i+h*2,h);c.moveTo(i,0);c.lineTo(i-h*2,h);c.stroke();
    }
    c.fillStyle='#dfcc9050';
    for(let j=0;j<4096;j++)if(f.map[4096+j]>0){
      const x=mapX((j%64-(j>>6))*64),y=mapY((j%64+(j>>6))*32);
      if(x<0||x>w||y<0||y>h)continue;
      c.beginPath();c.moveTo(x-61*z,y);c.lineTo(x,y-31*z);c.lineTo(x+61*z,y);c.lineTo(x,y+31*z);c.fill();
    }
    c.strokeStyle='#f3e3acaa';c.lineWidth=2;
    c.strokeRect(mapX(v.ox),mapY(v.oy+v.lh*.09),v.lw*z,v.lh*.66*z);
    for(const p of ps){
      const x=mapX(X(p)),y=mapY(Y(p));c.beginPath();c.arc(x,y,7,0,Math.PI*2);
      c.fillStyle=p.ally?'#5eeacb':'#ff8158';c.fill();c.strokeStyle='#101e21';c.stroke();
      if(p===f.actor){c.beginPath();c.arc(x,y,11,0,Math.PI*2);c.strokeStyle='#ffdf82';c.lineWidth=3;c.stroke();c.lineWidth=2}
    }
  };
  v.frame();paint();
  const focus=e=>{
    if(!f.manual||f.app.panel)return;
    const r=mini.getBoundingClientRect();
    const x=ox+clamp((e.clientX-r.x)/r.width,0,1)*w/z,y=oy+clamp((e.clientY-r.y)/r.height,0,1)*h/z;
    v.camera={x:y/64+x/128,y:y/64-x/128,z:0};f.peek=true;v.dirty=true;v.frame();paint();
    const reset=f.app.play.querySelector('[data-act=scale]');if(reset)reset.textContent='归位';
  };
  mini.onpointerdown=e=>{if(e.button===0){mini.setPointerCapture(e.pointerId);focus(e)}};
  mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId))focus(e)};
  mini.ondblclick=()=>{f.frame();f.status()};
}
export function stepTrack(f,u,dst){
  // A combat move still spends the MOD's Manhattan cost. Choose a clear
  // shortest track for its animation, so characters don't walk over allies.
  const key=p=>p.x+p.y*64,parents=new Map([[key(u),null]]),queue=[{x:u.x,y:u.y}];
  const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  const total=dist(u,dst);
  for(let i=0;i<queue.length;i++){
    const p=queue[i];
    if(key(p)===key(dst)){
      const track=[];for(let a=p;a;a=parents.get(key(a)))track.push(a);
      return track.reverse();
    }
    const next=[[0,1],[1,0],[0,-1],[-1,0]].map(([dx,dy])=>({x:p.x+dx,y:p.y+dy}));
    const loss=q=>Math.abs((q.x-u.x)*(dst.y-u.y)-(q.y-u.y)*(dst.x-u.x));
    for(const q of next.sort((a,b)=>loss(a)-loss(b))){
      if(parents.has(key(q))||f.blocked(q.x,q.y)||dist(q,dst)+dist(q,u)>total+2)continue;
      parents.set(key(q),p);queue.push(q);
    }
  }
  return [{x:u.x,y:u.y},dst];
}
