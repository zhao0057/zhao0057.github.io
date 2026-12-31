// A single normalized clock for animation, contact, recoil and lettering.
// This layer reads the resolved targets. It never rolls damage or advances a turn.
export const CONTACT=.36;
const TAU=2*Math.PI;
const sat=t=>Math.max(0,Math.min(t,1)),out=t=>1-(1-sat(t))**3;
const phase=(p,a,b)=>sat((p-a)/(b-a));
const pulse=(p,a,b,d,e)=>phase(p,a,b)*(1-phase(p,d,e));
const at=u=>({x:(u.x-u.y)*64,y:(u.x+u.y)*32-57});
const amber=['#77341c','#f08a37','#ffda75','#fff9dc'];
const fire=['#811e1a','#ef4728','#ffb444','#fff8ce'];
const water=['#0b405a','#309ebd','#86ecff','#f2ffff'];
const jade=['#103c35','#32a588','#87ffe3','#f1fff4'];
const orchid=['#432769','#9a62d2','#deb4ff','#fff7ff'];
const rose=['#782241','#dc4772','#ffabbd','#fff2ee'];
const moss=['#2f4824','#7da32c','#c6f270','#fbffdc'];
const steel=['#17345d','#5382c8','#adcfff','#ffffff'];
function style(m){
  const k=m.id;
  if(m.kind==='heal'||m.kind==='cure')return ['mend',m.kind==='heal'?'医':'解',jade];
  if(m.kind==='poison')return ['mist','毒',moss];
  if(m.kind==='throw')return ['dart','暗',steel];
  if(m.drain)return ['siphon','吸',orchid];
  if(k===26)return ['dragon','掌',amber];
  if(k===49)return ['ray','剑',water];
  if(k===17||k===18||k===19||k===81)return ['ray','指',k===19?orchid:amber];
  if(k===16||k===46||k===97)return ['circle',k===46?'剑':k===16?'拳':'气',jade];
  if(k===4||k===11||k===20)return ['claw','爪',k===11?orchid:amber];
  if(k===73)return ['wave','琴',jade];
  if(k===69||k===78||k===79||k===82)return ['lash','索',k===69?moss:k===79?water:amber];
  if(m.type===2)return ['sword','剑',k===48||k===30?rose:k===40?amber:k===45?steel:water];
  if(m.type===3||k===112)return ['sabre','刀',k===63?rose:k===64?water:fire];
  if(m.type===4)return ['staff',k===68||k===70?'枪':'武',k===80?jade:amber];
  if(k>=89&&k<=108)return ['aura','气',k===107?water:k===89||k===104?orchid:k===105?rose:[91,93,106].includes(k)?fire:amber];
  if(k===113)return ['dart','貂',orchid];
  return ['palm',m.name?.includes('掌')?'掌':'拳',k===3?moss:k===5||k===9||k===21?water:k===25?steel:k===12?rose:amber];
}
function ray(from,to){
  const dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy);
  return {x:to.x,y:to.y,d,angle:Math.atan2(dy,dx)};
}
export function prepareImpact(u,m,t,targets,reduced=false){
  const [kind,mark,colors]=style(m);
  const start=at(u);start.y-=5;
  const points=targets.map(v=>({...ray(start,at(v)),v,hp:v.hp}));
  // Each occupied direction gets one stroke, even if a blade pierces a row.
  // Area moves converge on the chosen tile, not the first survivor in the queue.
  const lines=new Map();
  if(m.shape===3){
    const aim=ray(start,at(t));if(aim.d>12)lines.set('aim',aim);
  }else for(const q of points){
    const key=Math.sign(q.v.x-u.x)+','+Math.sign(q.v.y-u.y);
    if(q.d>12&&(!lines.has(key)||lines.get(key).d<q.d))lines.set(key,q);
  }
  const paths=[...lines.values()].map(q=>{
    const sign=Math.sign(q.x-start.x)||Math.sign(u.dir[0]-u.dir[1])||1;
    // Launch from the projected hand. On a cross, start just outside the
    // silhouette in each sector so the four trails don't pass over the face.
    const fan=lines.size>1,reach=fan?29:u.actor===0?46:31;
    const x=start.x+sign*Math.min(reach,Math.abs(q.x-start.x)*.58);
    const y=start.y+(fan?Math.sign(q.y-start.y)*9:-3);
    const origin={x,y};
    const path={origin,...ray(origin,q),close:kind==='dragon'&&q.d<148};
    if(m.shape===1&&points.length>1){
      // Piercing moves apply to the entire row on a single tick. Delay
      // traversal of the row until contact, even when the far end is distant.
      path.near=Math.min(...points.map(t=>ray(origin,t).d));
    }
    return path;
  });
  return {u,m,p:0,targets,hits:[],start,points,lines:paths,kind,mark,colors,reduced,
    area:m.shape===3?at(t):null,weight:sat(.16+(m.level||1)*.04+(m.power||0)/1250)};
}
// Glows and two-tone brush strokes are baked as small reusable alpha
// textures. Creating new GPU gradients mid-strike stalls the first cast on
// some renderers. Limit the cache across changing ranges and schools.
const textures=new Map();
function texture(key,w,h,paint){
  let image=textures.get(key);
  if(!image){
    image=document.createElement('canvas');image.width=w;image.height=h;
    const pen=image.getContext('2d',{willReadFrequently:true});
    paint(pen);
    if(textures.size>=64)textures.delete(textures.keys().next().value);
  }else textures.delete(key);
  textures.set(key,image);return image;
}
function taper(c,x,y,lift,width,paint){
  c.beginPath();c.moveTo(0,0);
  c.quadraticCurveTo(x*.46,y*.46+lift-width,x,y);
  c.quadraticCurveTo(x*.56,y*.56+lift+width,0,0);
  c.fillStyle=paint;c.fill();
}
function brush(c,x,y,lift,width,color){
  if(!Array.isArray(color))return taper(c,x,y,lift,width,color);
  if(x<1)return;
  const bend=Math.round(lift),half=Math.ceil((Math.abs(bend)+width)*.5)+3;
  const key=color.join('')+'/'+bend+'/'+width;
  // Normalizing the long axis lets all distances and all directions use
  // the same source image. The shear preserves the two tip coordinates.
  const img=texture(key,384,half*2,pen=>{
    pen.translate(0,half);
    const g=pen.createLinearGradient(0,0,384,0);
    color.forEach((s,i)=>g.addColorStop(i/(color.length-1),s));
    taper(pen,384,0,bend,width,g);
  });
  c.save();c.transform(x/384,y/384,0,1,0,0);c.drawImage(img,0,-half);c.restore();
}
function light(c,x,y,r,color,alpha){
  if(r<1||alpha<=0)return;
  const glow=texture(color,128,128,pen=>{
    const g=pen.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,color);g.addColorStop(.33,color+'91');g.addColorStop(1,color+'00');
    pen.fillStyle=g;pen.fillRect(0,0,128,128);
  });
  c.save();c.globalAlpha*=alpha;c.drawImage(glow,x-r,y-r,r*2,r*2);c.restore();
}
function shard(c,x,y,a,len,w,paint){
  const i=Math.cos(a),j=Math.sin(a);
  c.fillStyle=paint;c.beginPath();
  c.moveTo(x+i*len,y+j*len);
  c.lineTo(x-j*w,y+i*w);
  c.lineTo(x-i*len*.22,y-j*len*.22);
  c.lineTo(x+j*w,y-i*w);c.closePath();c.fill();
}
function crescent(c,r,angle,sweep,width,color){
  c.save();c.rotate(angle);c.beginPath();
  c.arc(0,0,r,-sweep,sweep);
  const x=r*Math.cos(sweep),y=r*Math.sin(sweep),k=4/3*Math.tan(sweep/2)*r*Math.sin(sweep);
  const bend=r*Math.cos(sweep)*4/3*Math.tan(sweep/2);
  c.bezierCurveTo(x+k-width,y-bend,x+k-width,-y+bend,x,-y);
  c.fillStyle=color;c.fill();c.restore();
}
function ring(c,x,y,r,squash,spin,w,col,alpha){
  if(alpha<=0||r<2)return;
  c.save();c.translate(x,y);c.scale(1,squash);c.globalAlpha*=alpha;
  crescent(c,r,spin,1.19,w,col);
  crescent(c,r*.985,spin+3.35,.98,w*.75,col);c.restore();
}
export function groundImpact(c,fx){
  if(fx.reduced)return;
  const {p,start,colors:[ink,mid,lit,paper],kind,area}=fx;
  const wind=pulse(p,0,.17,.25,.43),h=phase(p,.31,.78);
  for(const q of fx.lines)if(q.close)stroke(c,fx,q);
  if(kind==='circle')bloom(c,fx);
  c.save();
  if(wind){
    const r=42+20*(1-phase(p,0,.29));
    ring(c,start.x,start.y+63,r,.43,8*p,5,lit,wind*.83);
    ring(c,start.x,start.y+63,r+6,.43,8*p+.6,2,paper,wind*.62);
  }
  if(area&&h){
    const radius=51+out(h)*Math.min(265,51+fx.m.size*65),a=pulse(h,0,.15,.38,1);
    const x=area.x,y=area.y+58;
    c.save();c.translate(x,y);c.scale(1,.5);
    light(c,0,0,radius,mid,a*.45);c.restore();
    ring(c,x,y,radius,.5,-h*1.2,13,ink,a*.5);
    ring(c,x,y,radius-2,.5,-h*1.2,8,lit,a*.78);
    ring(c,x,y,radius+6,.5,-h*1.1+.55,3,paper,a*.67);
  }
  if(h&&fx.points.length<=6){
    for(const {x,y}of fx.points){
      const r=29+out(h)*42,alpha=pulse(h,.05,.16,.32,.96);
      ring(c,x,y+57,r,.43,h+1.9,7,ink,alpha*.54);
      ring(c,x,y+57,r-2,.43,h+1.9,4,kind==='mend'?lit:paper,alpha*.8);
    }
  }
  c.restore();
}
// Coils, brow, antlers and whiskers of the palm technique, inked in local
// coordinates with the snout at the point of impact. Lazily parsed once.
let dragonArt;
function dragon(c,p,d,head,a,close){
  const z=(close?.87:Math.min(1.22,.45+d/360,Math.max(.44,(head+18)/180)))*(.65+.35*phase(p,.11,.32));
  c.save();
  if(close){
    c.translate(head-8,-(19+28*(1-phase(p,.13,.45))));
    c.rotate(.29);
  }else c.translate(head,0);
  c.scale(z,z);
  c.globalAlpha*=a;
  light(c,-43,0,96,'#ffb536',.52);
  dragonArt??=[
    ['#9d4112','M-192 18Q-156 49 -125 8 T-54 -7 L-29 13 Q-75 8 -108 29 T-192 18Z'],
    ['#ffaf23','M-200 14 Q-157 46 -132 12 C-108 -22 -80 -30 -56 -16 L-30 10 Q-65 -1 -99 20 Q-151 57 -200 14Z'],
    ['#fff1a4','M-188 24 Q-147 39 -128 7 Q-98 -30 -59 -15 Q-103 -19 -119 10 Q-153 51 -188 24Z'],
    ['#e47616','M-38 -15 Q-83 -8 -108 -49 Q-102 -28 -90 -22 L-125 -32 Q-114 -12 -83 -7 L-116 -3 L-88 5 L-130 24 Q-85 20 -67 11 L-84 31 L-46 15Z'],
    ['#ffdb53','M-30 -13 Q-75 -2 -101 -40 Q-98 -22 -75 -14 L-119 -27 Q-103 -6 -71 -4 L-99 0 L-74 4 L-121 24 Q-80 17 -57 9 L-71 26 L-42 9Z'],
    ['#ffed97','M-43 -21 Q-62 -26 -99 -66 Q-91 -52 -78 -40 L-97 -45 Q-77 -31 -68 -31 L-57 -20 L-94 -28 Q-73 -17 -43 -15Z'],
    ['#8f3c16','M-67 -13 L-53 -19 L-38 -17 Q-26 -19 -21 -9 L-10 -6 L-5 -10 L1 -5 L-1 2 L-22 4 L-37 0 Q-32 11 -8 12 L-10 21 Q-34 26 -51 15 L-64 20 L-56 8 L-72 7 L-61 -1 L-76 -3Z'],
    ['#ffa721','M-66 -12 L-50 -18 L-43 -15 L-23 -19 L-27 -14 L-18 -7 L-8 -4 L-5 -8 L-1 -5 L-4 0 L-24 1 L-42 -5 L-38 2 Q-36 10 -12 15 L-13 19 Q-36 21 -49 12 L-60 16 L-53 5 L-66 6 L-59 -2 L-70 -4Z'],
    ['#fff1ad','M-80 -28 L-47 -18 L-30 -17 L-26 -12 L-45 -14 L-37 -10 L-56 -13ZM-27 -11 L-9 -4 L-5 -7 L-3 -5 L-10 -2 L-18 -4ZM-46 10 Q-29 20 -12 16 L-14 19 Q-36 23 -46 10Z'],
    ['#6a270f','M-50 -12 L-30 -10 L-25 -5 L-40 -6Z M-9 -5 L-5 -5 L-7 -3Z'],
    ['#fffde7','M-41 -10 L-30 -8 L-29 -6 L-37 -7Z M-15 2 L-10 2 L-13 10Z M-9 1 L-5 1 L-8 6Z M-23 3 L-17 3 L-19 7Z M-20 14 L-16 9 L-14 15Z M-23 13 L-29 11 L-26 7Z'],
    ['#fff9cc','M-15 1 C-30 6 -80 -2 -104 36 Q-114 53 -145 50 Q-115 56 -101 38 C-71 -1 -27 11 -15 1ZM-12 -2 C-26 -42 -96 -4 -131 -67 C-94 2 -33 -37 -12 -2Z']
  ].map(([color,data])=>[color,new Path2D(data)]);
  for(const [color,path]of dragonArt){c.fillStyle=color;c.fill(path)}
  // A trail of small scales follows the bend of the neck.
  for(let j=0;j<7;j++){
    const x=-113-j*7,y=13+16*Math.sin(j*.38);
    c.beginPath();c.moveTo(x-3,y-4);c.quadraticCurveTo(x+4,y+1,x-4,y+5);
    c.strokeStyle='#fff7beae';c.lineWidth=1.25;c.stroke();
  }
  c.restore();
}

function gather(c,fx){
  const {p,start,lines,colors:[ink,mid,lit,paper]}=fx;
  const a=pulse(p,0,.14,.23,.36);
  if(!a)return;
  const angle=lines[0]?.angle||0,x=start.x+Math.cos(angle)*28,y=start.y+Math.sin(angle)*19;
  c.save();c.translate(x,y);c.globalAlpha*=a;
  light(c,0,0,40,mid,.8);light(c,0,0,19,lit,.88);
  for(let i=0;i<5;i++){
    const theta=i*TAU/5+p*3,d=12+(1-phase(p,.01,.2))*36;
    c.save();c.rotate(theta);c.translate(d,0);
    brush(c,-d,0,10,2.4,lit);c.restore();
  }
  shard(c,0,0,angle,12,3,ink);shard(c,0,0,angle,16,2,paper);shard(c,0,0,angle+2.1,10,2,paper);
  c.restore();
}
// A bevel, ridge and swept guard keep a flying sword readable at short exposure.
let jian;
function flyingSword(c,x,y,a,z,col){
  if(z<.08)return;
  jian??=[
    'M0 0L-16 5L-83 5L-94 2L-110 2L-114 4L-119 0L-114 -4L-110 -2L-94 -2L-83 -5L-16 -5Z',
    'M0 0L-16 -4L-85 -4L-89 0Z',
    'M0 0L-18 3L-86 4L-91 0Z',
    'M-80 0Q-84 -7 -77 -13Q-89 -12 -91 -2L-111 -1L-116 0L-111 1L-91 2Q-89 12 -77 13Q-84 7 -80 0Z',
    'M-79 -12L-86 -7L-89 0L-86 7L-79 12L-85 6L-85 -6ZM-80 0L-85 2L-89 0L-85 -2Z'
  ].map(d=>new Path2D(d));
  c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);
  const [ink,mid,lit,paper]=col,paint=[ink,lit,paper,mid,paper];
  for(let i=0;i<jian.length;i++){c.fillStyle=paint[i];c.fill(jian[i])}
  c.restore();
}
function drift(c,fx,length,bow,amount){
  const {p,colors:[,mid,lit,paper]}=fx;
  for(let j=0;j<amount;j++){
    const k=(j*.618+p*1.33)%1;
    const wobble=Math.sin(17*j+3*p),x=length*k;
    const y=2*k*(1-k)*bow+wobble*(8+26*(1-k));
    const tilt=Math.atan2(2*(1-2*k)*bow,length);
    if(j%4===1)light(c,x,y,10,mid,.68);
    shard(c,x,y,tilt,(4+12*k)*(j%2?.58:1),j%2?.8:1.35,j%3?lit:paper);
  }
}
function stroke(c,fx,q){
  const {p,kind,colors:[ink,mid,lit,paper],m}=fx;
  const a=pulse(p,.12,.22,.40,.63);
  if(a<=0)return;
  const travel=phase(p,.12,CONTACT),d=q.d;
  const reach=q.near&&p<CONTACT?q.near:d;
  const head=reach*(.04+.96*travel);
  const tail=d*phase(p,.39,.635)**1.2;
  const l=head-tail;
  if(l<1)return;
  c.save();c.translate(q.origin.x,q.origin.y);c.rotate(q.angle);
  if(Math.cos(q.angle)<0)c.scale(1,-1);
  c.globalAlpha*=a;
  const bow=Math.min(1,d/240),swipe=kind==='sabre';
  const edge=[mid+'00',mid+'be',lit,paper];
  const seam=[ink+'00',ink+'98',mid+'e0',lit];
  if(kind==='dragon'){
    c.translate(tail,0);
    brush(c,l,0,-51*bow,21,seam);brush(c,l,0,-48*bow,10,edge);
    brush(c,l,-5,71*bow,7,edge);
    brush(c,l,-7,-79*bow,2.6,edge);
    drift(c,fx,l,-12,18);
    // The head stops just short of centre after the strike so faces stay visible.
    dragon(c,p,d,l-Math.min(30,d*.23)*out(phase(p,CONTACT,.47)),pulse(p,.13,.25,.43,.58),q.close);
  }else if(kind==='ray'||kind==='dart'){
    c.translate(tail,0);
    const rays=m.id===49?6:1;
    for(let i=0;i<rays;i++){
      const b=(i-(rays-1)*.5);
      const lift=b*(10+19*bow)*(1-.48*travel);
      brush(c,l,b*1.3,lift,6,seam);brush(c,l,b*1.3,lift,2.6,edge);
    }
    brush(c,l,0,0,2.8,paper);
    if(kind==='dart'){
      shard(c,l-19,0,0,21,5,ink);shard(c,l-18,-1,0,19,2,paper);
      shard(c,l-21,1,2.8,10,2,mid);
    }else{
      light(c,l,0,39,lit,.69);shard(c,l,0,Math.PI,Math.min(63,l),4,paper);
      drift(c,fx,l,0,10);
    }
  }else if(m.kind==='skill'&&m.id===47){
    c.translate(tail,0);
    const offset=Math.min(36,l*.17)*(1-.32*travel);
    for(let j=-1;j<=1;j++){
      const b=j*offset,span=l*(1-.13*Math.abs(j));
      brush(c,span,b,b*2.2,10,seam);brush(c,span,b,b*2.3,4.4,edge);
      flyingSword(c,span,b,-.18*j,Math.min(j?.7:.98,l/143),fx.colors);
    }
    drift(c,fx,l,0,10);
  }else if(kind==='sword'||swipe||kind==='claw'||kind==='staff'){
    c.translate(tail,0);
    const curve=swipe?-(30+72*bow):kind==='staff'?5:-(17+29*bow);
    const scale=swipe?1.75:1;
    brush(c,l,2,curve,16*scale,seam);
    brush(c,l,1,curve-4,10*scale,edge);
    brush(c,l,0,curve-10*scale,2.7,paper);
    brush(c,l,5,curve+16,1.5,lit);
    if(kind==='claw'||m.id===29||m.id===34){
      for(const i of [-1,1]){
        c.save();c.translate(1,i*6);
        brush(c,l-1,i*4,curve+i*(17+31*bow),6,seam);
        brush(c,l-1,i*4,curve+i*(17+31*bow)-3,2.7,edge);
        c.restore();
      }
    }
    if(kind==='staff'){
      brush(c,l,0,22,4,lit);shard(c,l-12,0,0,30,5,paper);
    }
    if(swipe){
      c.save();c.globalAlpha*=.58;
      brush(c,l*.94,0,curve-27,43,[ink+'00',mid+'d8',lit+'66']);
      c.restore();
      brush(c,l,0,curve-25,1.65,edge);
    }
    drift(c,fx,l,curve,swipe?19:9);
  }else if(kind==='lash'){
    c.translate(tail,0);
    const b=54*Math.sin(12*p)*bow;
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.46,87*bow+b,l*.6,-115*bow+b,l,0);
      c.lineWidth=[11,7,2][i];c.strokeStyle=[mid,lit,paper][i];c.stroke();
    }
  }else{
    c.translate(tail,0);
    const spread=kind==='palm'?1:.57;
    for(const side of [-1,1]){
      brush(c,l,0,side*(31*bow+11)*spread,10,seam);
      brush(c,l,0,side*(30*bow+13)*spread,5,edge);
    }
    brush(c,l,0,-8,2.8,edge);
    light(c,l,0,27,lit,.74);
    if(kind==='palm'||kind==='wave'){
      for(let i=0;i<(kind==='wave'?5:2);i++){
        c.save();c.translate(l*(1-.16*i),0);c.scale(.48,1);
        crescent(c,27+i*6,0,1.25,7-i,lit);c.restore();
      }
    }
  }
  c.restore();
}
function returnQi(c,fx){
  const {start,p,colors:[ink,mid,lit,paper]}=fx;
  const t=phase(p,CONTACT,.85),a=pulse(t,0,.16,.78,1);
  if(!a)return;
  c.save();c.globalAlpha*=a;
  for(const q of fx.points){
    c.save();c.translate(q.x,q.y);c.rotate(q.angle+Math.PI);
    const k=out(t*.72),d=q.d*k;
    const g=[ink+'00',mid,lit,paper];
    for(const i of [-1,1])brush(c,d,0,i*(26+29*(1-t)),6,g);
    light(c,d,0,26,lit,.93);c.restore();
  }
  light(c,start.x,start.y,42,lit,t);c.restore();
}
function bloom(c,fx){
  const {p,kind,colors:[ink,mid,lit,paper]}=fx;
  const q=fx.area||fx.start,t=phase(p,.23,.78);
  const a=pulse(t,0,.22,.48,1);
  if(!a)return;
  const r=(fx.area?65+Math.min(fx.m.size,3)*37:127)*(.23+.85*out(t));
  c.save();c.globalAlpha*=a;c.translate(q.x,q.y+(kind==='circle'?60:0));c.scale(1,.52);
  if(kind==='circle'){
    // Keep the two halves on the ground beneath the caster.
    c.rotate(-t*3.9);
    for(let i=0;i<2;i++){
      c.rotate(Math.PI);
      c.beginPath();c.arc(0,0,r,0,Math.PI);
      c.arc(-r*.5,0,r*.5,Math.PI,TAU);c.arc(r*.5,0,r*.5,Math.PI,0,true);
      c.fillStyle=i?paper+'ae':ink+'b8';c.fill();
      c.beginPath();c.arc(-r*.5,0,r*.115,0,TAU);c.fillStyle=i?ink:paper;c.fill();
      crescent(c,r+9,.48,1.33,8,i?ink:lit);
      crescent(c,r+14,.29,1.19,2.5,i?paper:lit);
    }
  }else{
    const rays=fx.m.id===106?9:3;
    for(let i=0;i<rays;i++){
      const angle=TAU*i/rays+t*(kind==='siphon'?-1.9:1.7);
      c.save();c.rotate(angle);c.translate(r*.57,0);c.rotate(1.1);
      brush(c,r*.82,0,-r*.5,14,mid+'97');brush(c,r*.84,0,-r*.55,5,lit+'e8');
      c.restore();
    }
    crescent(c,r,t*3,1.2,12,ink+'93');crescent(c,r-3,t*3,1.19,8,lit);
    crescent(c,r+14,t*3+3.2,1.16,5,paper);
  }
  c.restore();
}

function relief(c,fx,t){
  const {kind,colors:[ink,mid,lit,paper]}=fx;
  const a=pulse(t,0,.13,.52,.93);
  if(!a)return;
  c.globalAlpha*=a;light(c,0,18,62,mid,.65);
  for(let i=0;i<8;i++){
    const h=(i*.317+t*.84)%1,x=(i%2?-1:1)*(20+15*Math.sin(i*7+h*5)),y=51-99*h;
    if(kind==='mist'){
      light(c,x,y,22,lit,(1-h)*.63);
      ring(c,x,y,3+4*h,1,h*5,2,lit,.8);
    }else{
      shard(c,x,y,-1.34,14-6*h,3,ink);
      shard(c,x,y,-1.34,12-5*h,2.2,lit);
      shard(c,x,y,.18,6,1.45,paper);
      shard(c,x,y,Math.PI+.18,6,1.45,paper);
    }
  }
  ring(c,0,24-t*64,38,.36,2+t*7,4,lit,.85);
}
function contact(c,fx,q,index){
  const {kind,colors:[ink,mid,lit,paper],points,p,weight}=fx;
  const t=phase(p,CONTACT,.93);
  if(t>=1)return;
  const crowd=points.length>6,blade=kind==='sword'||kind==='sabre'||kind==='claw';
  const a=1-phase(t,.11,.73),snap=out(t*2.5);
  const scale=(crowd?.57:points.length>3&&fx.area?.74:1)*(.85+.28*weight);
  c.save();c.translate(q.x,q.y);c.scale(scale,scale);
  if(kind==='mend'||kind==='mist'){relief(c,fx,t);c.restore();return}
  c.rotate(q.angle);
  if(Math.cos(q.angle)<0)c.scale(1,-1);
  if(a>0){
    const flash=(1-phase(t,.03,.41));
    light(c,0,0,52+27*snap,mid,.68*a);
    light(c,0,0,29+11*snap,paper,flash*.96);
    c.save();c.globalAlpha*=a;
    if(blade){
      const slash=(turn,r,w)=>{
        const k=turn-1.06+1.54*snap;
        c.save();c.translate(-14,0);c.scale(.8,1);
        crescent(c,r,k-.03,1.15,w+7,ink+'b8');
        crescent(c,r,k,1.17,w,mid);
        crescent(c,r,k+.05,1.17,w*.59,lit);
        crescent(c,r+1,k+.09,1.11,w*.23,paper);
        crescent(c,r+6,k-.04,.91,2.6,lit);c.restore();
      };
      slash(-.31,49+35*snap,kind==='sabre'?30:13);
      if(kind==='claw'||fx.m.id===47||fx.m.id===54)slash(.14,35+19*snap,7);
      if(kind==='claw')slash(.27,21+23*snap,6);
    }else if(kind!=='siphon'&&kind!=='ray'&&kind!=='aura'){
      const r=18+snap*43;
      ring(c,0,0,r,.91,t*2.8,7,ink,.7);ring(c,0,0,r-2,.91,t*2.8,5,lit,.91);
      ring(c,0,0,r+11,.91,t*2.8+.58,2,paper,.78);
    }
    // Blade facets and a short contact flash. Reserve the top of the
    // silhouette for the face, and never brighten the whole screen.
    c.rotate(blade?-.6:.13);
    const pierce=kind==='ray'||kind==='dart';
    const reach=(pierce?91:blade?73:45)*(1-.79*snap);
    c.globalAlpha*=1-phase(t,.08,.46);
    const spokes=blade||pierce?4:7;
    for(let j=0;j<spokes;j++){
      const k=j*TAU/spokes,major=j%2===0;
      const length=reach*(spokes===7?.48+.7*Math.abs(Math.cos(k*2)):major?1.2:pierce?.25:.51);
      shard(c,0,0,k,length,major?7:4,lit);
      shard(c,0,0,k,length*1.18,major?3.2:2,paper);
    }
    c.restore();
  }
  const n=crowd?5:kind==='siphon'?8:13;
  for(let j=0;j<n;j++){
    const seed=j*17+index*11+(fx.m.id||0)*3;
    const k=sat(t*(1+((seed*7)%5)*.12));
    if(k>=1)continue;
    const angle=j*2.4+index*.36+.18*Math.sin(seed);
    const d=9+(47+(seed*83)%59)*(1-(1-k)**2);
    const x=Math.cos(angle)*d,y=Math.sin(angle)*d*.73+27*k*k;
    const len=(4+(seed*19)%19)*(1-k)+1;
    c.globalAlpha=1-k*k;
    shard(c,x,y,angle,len+2,1.7,ink+'aa');
    shard(c,x,y-1,angle,len,1.5,j%3?lit:paper);
  }
  c.restore();
}
export function paintImpact(c,fx){
  c.save();
  if(!fx.reduced){
    gather(c,fx);
    if(fx.area&&fx.kind!=='circle')bloom(c,fx);
    for(const q of fx.lines)if(!q.close)stroke(c,fx,q);
    if(fx.kind==='siphon')returnQi(c,fx);
  }
  if(fx.hits.length){
    fx.points.forEach((q,i)=>{
      if(fx.reduced)light(c,q.x,q.y,34,fx.colors[2],.65*(1-phase(fx.p,CONTACT,.64)));
      else contact(c,fx,q,i);
    });
  }
  c.restore();
}
export function recoil(fx,v){
  if(fx.reduced||!v.hurt)return;
  const q=fx.points.find(p=>p.v===v);if(!q)return;
  const t=phase(fx.p,CONTACT,.74);
  const kick=out(t*4)*(1-phase(t,.25,.96))**2*(6+8*fx.weight);
  return {x:Math.cos(q.angle)*kick,y:Math.sin(q.angle)*kick*.62-2*Math.sin(t*Math.PI),
    fade:v.hp>0?1:1-phase(fx.p,.65,.97)};
}

const box=(x,y,w,h)=>({x:x-w/2,y:y-h/2,w,h});
const overlaps=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*
  Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
const font=n=>'italic 800 '+n+'px "Segoe UI","Microsoft YaHei",sans-serif';
function layout(c,fx,v,play){
  const z=v.scale,layout=[],crowd=fx.hits.length>6;
  const size=Math.round(Math.max(crowd?13:16,Math.min(crowd?21:32,z*26)));
  const bodies=[];
  const occupied=[...play.querySelectorAll('.radar,.attackname,.warbase,.wartop,.warcmd')].map(el=>{
    const r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height};
  });
  for(const unit of v.battle.units){
    if(unit.hp<=0&&!unit.hurt)continue;
    const foot=v.project(unit.x,unit.y,0);
    bodies.push(box(foot.x,foot.y-56*z,Math.max(14,46*z),103*z));
    occupied.push(box(foot.x,foot.y-105*z,Math.max(18,60*z),48*z+5));
  }
  c.font=font(size);
  for(const {v:unit,n,type}of fx.hits){
    const prefix=type==='mp'?'内 ':type==='poison'?'毒 ':'';
    const text=prefix+(n>0?'+':'')+n;
    const color=type==='mp'?'#a5e8ff':type==='poison'?(n<0?'#94ffdf':'#d4f78f'):n>0?'#96ffce':'#ffe29a';
    const foot=v.project(unit.x,unit.y,0),w=c.measureText(text).width+12,h=size*1.28+6;
    const x0=foot.x,y0=foot.y-136*z-h*.5-6;
    const sign=foot.x<v.w*.5?-1:1,step=Math.max(34*z+w*.5,40);
    let best,cost=Infinity;
    // Lock a place for the whole number flight. Never sort every frame or
    // slide the digits between two victims on consecutive ticks.
    for(const [dx,dy] of [[0,0],[0,-h],[step,0],[-step,0],[step,h],[-step,h],[0,-2*h],
      [step,-h],[-step,-h],[step,h*2],[-step,h*2],[step*1.8,0],[-step*1.8,0],[0,h*2]]){
      const x=Math.max(w/2+3,Math.min(v.w-w/2-3,x0+dx*sign)),y=Math.max(h/2+9,Math.min(v.h-h/2-6,y0+dy));
      const rect=box(x,y,w,h+5);
      const penalty=Math.hypot(x-x0,y-y0)+bodies.reduce((s,r)=>s+overlaps(rect,r)*.4,0)+occupied.reduce((s,r)=>s+overlaps(rect,r),0)+
        layout.reduce((s,l)=>s+overlaps(rect,l.rect)*10,0);
      if(penalty<cost){cost=penalty;best={x,y,rect,text,color,size,anchorX:foot.x,anchorY:foot.y-126*z}}
      if(cost===0)break;
    }
    layout.push(best);
  }
  return layout;
}
export function numbers(c,fx,v,play){
  if(!fx.hits.length)return;
  const t=phase(fx.p,CONTACT,1);
  if(t>=1)return;
  c.save();c.setTransform(v.ratio,0,0,v.ratio,0,0);
  if(!fx.labels||fx.z!==v.scale||fx.w!==v.w||fx.h!==v.h||fx.ox!==v.ox||fx.oy!==v.oy){
    fx.labels=layout(c,fx,v,play);fx.z=v.scale;fx.w=v.w;fx.h=v.h;fx.ox=v.ox;fx.oy=v.oy;
  }
  c.globalAlpha=1-phase(t,.72,1);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  const pop=fx.reduced?1:1+.14*Math.sin(phase(t,0,.29)*Math.PI);
  for(const {x,y,rect,anchorX,anchorY}of fx.labels){
    if(Math.abs(anchorX-x)<rect.w*.48&&anchorY-y<rect.h*1.25)continue;
    const dx=anchorX-x,dy=anchorY-y;
    if(Math.hypot(dx,dy)<24)continue;
    const end=Math.min(.92,Math.max(0,1-4/Math.hypot(dx,dy)));
    c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*end,y+dy*end);
    c.lineWidth=2.8;c.strokeStyle='#32241aaa';c.stroke();
    c.lineWidth=1.15;c.strokeStyle='#ffefbfdb';c.stroke();
  }
  for(const {x,y,text,color,size}of fx.labels){
    c.save();c.translate(Math.round(x),Math.round(y+(fx.reduced?0:5-11*out(t))));c.scale(pop,pop);
    c.font=font(size);c.lineWidth=Math.max(3,size*.16);c.strokeStyle='#231a18';
    c.strokeText(text,0,0);c.fillStyle=color;
    c.fillText(text,0,0);c.restore();
  }
  c.restore();
}
