import {button as b} from './ui.mjs';
import {esc} from './view.mjs';
import {clamp,DIR} from './game.mjs';
import {cell,inside} from './duel.mjs';
const shapes=['单体','直线','十字','范围'];
export function barSize(w){
  const short=window.innerHeight<=530;
  const portrait=short?clamp(w*.24,145,205):clamp(w*.22,185,262);
  const compact=short&&w>=460&&w<=650;
  const available=compact?w-(w<=540?114:clamp(w*.28,144,176))-43:
    w<=650?w-33:Math.min(1110,w-24)-portrait-(short?40:58);
  return clamp(Math.floor(available/138),1,4);
}
export function artsBar(f){
  const skills=f.abilities(),u=f.actor,r=u.r,n=barSize(f.v.w);
  const max=Math.max(0,Math.ceil(skills.length/n)-1);
  f.artPage=clamp(f.artPage||0,0,max);
  f.pages=max;const start=f.artPage*n;
  const buttons=skills.slice(start,start+n).map((m,j)=>{
    const k=start+j,usable=r[21]>=10,ready=usable&&f.quick(m).length>0;
    const dim=m.effective<m.level;
    const spent='耗内 '+m.mp+(dim?'↓':'');
    const hint=[m.name,!usable?'体力不足':!ready?'可查看攻击范围':dim?'内力不足，威力降低':''].filter(Boolean).join(' · ');
    const last=f.lastPick?.[u.i]===m.id;
    return b('skill/'+k,'<span class="skillname"><kbd>'+((k+1)%10)+'</kbd> '+esc(m.name)+'</span>'+
      '<small><span>'+m.level+'级 · '+shapes[m.shape]+m.range+'</span><b>'+spent+'</b></small>',
      'artbtn'+(ready?' ready':'')+(last?' recent':'')+(dim?' weaker':''),!usable,hint);
  }).join('');
  const step=max?'<div class="artpages row">'+b('artprev','‹','',false,'上一页招式 · PageUp')+
    '<span>'+(f.artPage+1)+' / '+(max+1)+'</span>'+b('artnext','›','',false,'下一页招式 · PageDown')+'</div>':'';
  return {step,buttons:'<div class="artsrow" style="--count:'+Math.min(n,skills.length)+'">'+buttons+'</div>'};
}
export function bindArts(f){
  const el=f.app.play.querySelector('.artsrow');if(!el||!f.pages)return;
  el.onwheel=e=>{
    const dx=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
    if(Math.abs(dx)<4||performance.now()<(f.lastWheel||0)+160)return;
    e.preventDefault();f.lastWheel=performance.now();f.command(dx>0?'artnext':'artprev');
  };
  let start;
  // After a fast horizontal swipe Chromium may withhold the compatibility
  // click for the next tap. Handle completed touch taps ourselves, without
  // turning a swipe (even one that comes back) into a selection.
  el.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  el.onpointerdown=e=>{
    if(e.isPrimary&&e.button===0)start={x:e.clientX,y:e.clientY,id:e.pointerId,button:e.target.closest('.artbtn')};
  };
  el.onpointermove=e=>{
    if(start?.id!==e.pointerId||el.hasPointerCapture(e.pointerId))return;
    const dx=Math.abs(e.clientX-start.x),dy=Math.abs(e.clientY-start.y);
    if(dx>13||dy>13)start.drag=true;
    if(dx>16&&dx>dy*1.25)el.setPointerCapture(e.pointerId);
  };
  el.onpointerup=e=>{
    if(start?.id!==e.pointerId)return;
    const {button,drag}=start,dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
    if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.25){
      e.preventDefault();f.command(dx<0?'artnext':'artprev');
    }else if(e.pointerType==='touch'&&!drag&&button&&!button.disabled&&Math.hypot(dx,dy)<=13&&
             button.contains(document.elementFromPoint(e.clientX,e.clientY))){
      f.command(button.dataset.act);
    }
  };
  el.onpointercancel=e=>{if(start?.id===e.pointerId)start=null};
  // Touch implicitly captures the skill's button, name or keycap. Moving
  // capture up to the row emits a bubbling lost event from that child.
  // Only a loss from the row itself ends a swipe already in progress.
  el.onlostpointercapture=e=>{if(e.target===el&&start?.id===e.pointerId)start=null};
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
  // Panorama already includes the entire formation and all reachable
  // ground. Keep that targeting surface clear, including the two corners.
  if(!f.manual||f.wide||f.assist)return;
  if(!f.radarBox)initRadar(f);
  const broad=f.actor.steps>16;
  const box=broad?{span:Math.max(f.radarBox.span,8320),cx:0,cy:2016}:f.radarBox;
  const cropped=f.units.some(u=>{
    if(!u.hp)return false;
    const p=v.project(u.x,u.y);
    return p.x<38*v.scale||p.x>v.w-38*v.scale||p.y<f.fieldTop+130*v.scale||p.y>f.fieldBottom-12*v.scale;
  });
  const crowded=cropped||broad||f.units.length>=8||f.scale<.48||box.span>v.w/f.scale*1.22;
  if(!crowded&&!f.peek&&v.w>680)return;
  const mini=document.createElement('canvas');
  mini.width=360;mini.height=234;mini.className='radar';
  mini.setAttribute('aria-label','战场小地图 · 青色为我方，红色为敌方 · 点按近看');
  mini.title='点按近看，拖动查看战场 · 双击归位';
  f.app.play.appendChild(mini);
  const c=mini.getContext('2d'),w=mini.width,h=mini.height;
  const ps=f.units.filter(u=>u.hp>0);
  const rect=mini.getBoundingClientRect(),origin=v.canvas.getBoundingClientRect();
  const left=rect.x-origin.x,top=rect.y-origin.y,right=v.w-left-rect.width;
  // Rotate between the four corners only at command transitions. Keep
  // both the active party and the nearest valid destinations unobstructed.
  const low=Math.max(top,(f.fieldBottom??v.h)-rect.height);
  const rank=([x,y])=>{
    const contains=(t,rx,ry)=>{
      const p=v.project(t.x,t.y);
      return p.x+rx*v.scale>x&&p.x-rx*v.scale<x+rect.width&&p.y+10*v.scale>y&&p.y-ry*v.scale<y+rect.height;
    };
    let cost=0;
    for(const u of ps)if(contains(u,42,147))cost+=u===f.actor?1e7:1e5;
    for(const t of f.valid||[])if(contains(t,10,7))cost+=1+Math.max(0,10-(t.d??0));
    return cost;
  };
  const locations=[[left,top],[right,top],[left,low],[right,low]];
  let best=Infinity;
  const consider=loc=>{
    const score=rank(loc);
    if(score<best){
      best=score;mini.style.left=loc[0]+'px';mini.style.top=loc[1]+'px';
    }
  };
  for(const loc of locations){consider(loc);if(!best)break}
  // In a few encirclements all four corners contain a unit. Search along
  // the edges before covering a head, and leave the centre free for aiming.
  if(best>=1e5){
    for(const t of [.25,.75,.5])for(const x of [left,right])consider([x,top+(low-top)*t]);
    for(const t of [.1,.9,.2,.8,.3,.7,.4,.6,.5])for(const y of [top,low])consider([left+(right-left)*t,y]);
  }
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
    const top=f.fieldTop/v.scale,bottom=(f.fieldBottom??v.h)/v.scale;
    c.strokeRect(mapX(v.ox),mapY(v.oy+top),v.lw*z,(bottom-top)*z);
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
    // A very spread-out formation can be smaller than a fingertip. Offer
    // a close view on demand, with the selected ground below the centre so
    // the head of a fighter is also visible. Dragging never gives an order.
    f.scale=Math.max(f.scale,clamp((f.fieldBottom-f.fieldTop)/230,.4,.72));
    const shift=Math.min(55,(f.fieldBottom-f.fieldTop)/f.scale*.22);
    v.camera={x:(y-shift)/64+x/128,y:(y-shift)/64-x/128,z:0};
    f.peek=true;v.dirty=true;v.frame();v.hits=[];paint();
    const reset=f.app.play.querySelector('[data-act=scale]');if(reset)reset.textContent='归位';
  };
  mini.onpointerdown=e=>{if(e.button===0){mini.setPointerCapture(e.pointerId);focus(e)}};
  mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId))focus(e)};
  mini.ondblclick=()=>{f.frame();f.status()};
}
const tracks=new WeakMap();

function walkDistances(f,u){
  const start=cell(u), occupied=new Set(f.units.filter(t=>t.hp>0).map(cell));
  const formation=[...occupied].join(',');
  const cached=tracks.get(f);
  if(cached?.start===start&&cached.formation===formation&&cached.map===f.map)return cached.distances;
  const distances=new Int16Array(4096).fill(-1),queue=new Uint16Array(4096);
  distances[start]=0;queue[0]=start;
  let end=1;
  for(let index=0;index<end;index++){
    const k=queue[index],x=k%64,y=k>>6;
    for(const [dx,dy] of DIR){
      const q=x+dx+(y+dy)*64;
      if(!inside(x+dx,y+dy)||distances[q]>=0||f.map[4096+q]>0||occupied.has(q))continue;
      distances[q]=distances[k]+1;
      queue[end++]=q;
    }
  }
  tracks.set(f,{start,formation,map:f.map,distances});
  return distances;
}

export function stepTrack(f,u,dst){
  // Manhattan cost and the unoccupied endpoint are fixed by the MOD.
  // Animation uses a shortest unobstructed track when the grids connect.
  if(!inside(dst.x,dst.y))return [];
  const distances=walkDistances(f,u),length=distances[cell(dst)];
  if(length<0)return [];
  const track=[dst];
  const lateral=p=>Math.abs((p.x-u.x)*(dst.y-u.y)-(p.y-u.y)*(dst.x-u.x));
  for(let d=length;d>0;d--){
    const p=track.at(-1);
    const next=DIR.map(([dx,dy])=>({x:p.x+dx,y:p.y+dy}))
      .filter(t=>inside(t.x,t.y)&&distances[cell(t)]===d-1)
      .sort((a,b)=>lateral(a)-lateral(b))[0];
    track.push(next);
  }
  return track.reverse();
}
