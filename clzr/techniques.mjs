// Named techniques in the CLZR skill table. All geometry is deterministic and
// derived from the resolved occupants of this cast. No timers or game RNG.
import {CONTACT,TAU,sat,out,phase,pulse,brush,light,shard,crescent,ring,flyingSword,texture} from './ink.mjs';
const {sin,cos,PI,min,max,abs}=Math;
const sun=['#9b360a','#f47e1b','#ffd85f','#fffde0'];
const ice=['#173773','#258ace','#7de5ff','#f6ffff'];
const lotus=['#7c193d','#ed5173','#ffb0bc','#fff7e8'];
const jade=['#123f32','#16966a','#a7f384','#ffffce'];
const night=['#151c3e','#464785','#aabdf1','#eeffff'];
const pearl=['#371e34','#854568','#eda4cc','#fff2ef'];
const black=['#101d29','#425e78','#a7c7d4','#fafcfd'];
const ember=['#761d22','#ed3a14','#ffad2a','#fffee1'];
const motifs=new Map();
function bind(list,art,colors){
  for(const id of list)motifs.set(id,{art,colors});
}
bind([1,96,108],'lotus',sun);
bind([5,9,14,19,35],'frost',ice);
bind([21],'frost',['#192656','#304abb','#62eeff','#f4ffff']);
bind([6],'silk');
bind([10,12,30,42],'flowers',lotus);
bind([11,107],'moon',night);
bind([13,23,83,109],'quake');
bind([22,24],'buddha',sun);
bind([25,71],'ink',black);
bind([27,80],'leaves',jade);
bind([28],'thunder',['#2c2660','#7f54ea','#bbd6ff','#fffeff']);
bind([39,43],'stars',night);
bind([40],'snake',['#563413','#d99c18','#fff36d','#fffee1']);
bind([45],'iron',black);
bind([47],'nine');
bind([48,105],'threads',lotus);
bind([49],'six');
bind([54,62],'pair',pearl);
bind([61,65,66,91,93],'flame',ember);
bind([67],'snow',ice);
bind([68,70],'spear');
bind([72],'go',black);
bind([73],'strings');
bind([85,87,88],'void');
bind([92],'roar',sun);
bind([106],'suns',sun);
export function technique(id){return motifs.get(id)}

function segment(c,x,y,X,Y,width,paint){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=paint;c.lineWidth=width;c.stroke();
}
function dot(c,x,y,r,col){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();
}
function halo(c,r,w,col){
  c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
function gem(c,x,y,r,col){
  light(c,x,y,r*2.9,col,.64);
  for(let i=0;i<4;i++)shard(c,x,y,i*PI/2,r*(i%2?1.4:1),r*.26,'#fffce6');
}
// Encode a silhouette once. Its size, translation, tint and sweep vary per cast.
const drawings=new Map();
function paint(c,shape,colors){
  let d=drawings.get(shape);
  if(!d){d=shape.map(s=>new Path2D(s));drawings.set(shape,d)}
  for(let i=0;i<d.length;i++){c.fillStyle=colors[i];c.fill(d[i])}
}
const petal=[
 'M0 1C-18 -11 -18 -26 -5 -31L0 -26L6 -31C20 -24 16 -8 0 1Z',
 'M0 0C-12 -10 -17 -24 -6 -29L0 -23Q4 -25 6 -30C10 -19 5 -7 0 0',
 'M0 0Q9 -21 6 -30C19 -23 11 -11 0 0',
 'M-1 -4Q-6 -8 -7 -21Q-3 -9 -1 -4M0 -2Q2 -18 5 -21Q4 -10 0 -2'
];
function blossom(c,x,y,r,a){
  if(r<1)return;
  const img=texture('plum',112,112,pen=>{
    pen.translate(56,56);pen.scale(1.52,1.52);
    for(let j=0;j<5;j++){
      pen.rotate(TAU/5);
      paint(pen,petal,['#ad2852','#ffd5dd','#fa879b','#fffced']);
      pen.rotate(.1);segment(pen,0,0,0,-14,.95,'#ffe99b');dot(pen,0,-14,1.75,'#fffbc2');
      pen.rotate(-.1);
    }
    dot(pen,0,0,6,'#cb3847');dot(pen,0,0,3,'#ffe47f');
  });
  c.save();c.translate(x,y);c.rotate(a);c.drawImage(img,-r,-r,2*r,2*r);c.restore();
}
const leaf=['M0 0Q-3 -15 32 -30Q18 0 0 0','M0 0Q11 -15 32 -30Q18 -2 0 0','M0 0Q10 -15 28 -27'];
function flutter(c,green,x,y,z,a){
  c.save();c.translate(x,y);c.rotate(a);
  c.scale(z*(.35+.65*abs(sin(2*a))),z);
  if(green)paint(c,leaf,['#20672d','#9cef57','#ffffb2']);
  else paint(c,petal,['#c11e4b','#ffc0cc','#f16d8a','#fff8d9']);
  c.restore();
}
function needle(c,x,y,angle,z){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(z,z);
  shard(c,-32,0,0,34,3,'#731b39');shard(c,-31,0,0,33,1.55,'#fff6db');
  dot(c,-35,0,3,'#e12d47');gem(c,-6,0,4,'#e53269');c.restore();
}
function flake(c,x,y,r,a){
  const col=texture('rime',100,100,pen=>{
    pen.translate(50,50);
    for(let i=0;i<6;i++){
      pen.rotate(PI/3);
      shard(pen,0,0,0,46,4,'#a1f9ff');
      for(const side of [-1,1]){
        shard(pen,24,0,side*.77,19,2.4,'#f1ffff');
        shard(pen,13,0,side*1.01,13,2,'#ffffff');
      }
    }
    dot(pen,0,0,6,'#f8ffff');
  });
  c.save();c.translate(x,y);c.rotate(a);c.drawImage(col,-r,-r,2*r,2*r);c.restore();
}
const crystal=[
 'M-14 0L-11 -52L-3 -83L12 -45L8 -2L-4 4Z',
 'M-12 -2L-10 -50L-3 -76L-3 -18Z',
 'M-4 3L-3 -75L10 -43L8 -33Z',
 'M-3 -16L-3 -74L-9 -48Z M-12 0L-2 -24L-6 -6Z M10 -40L2 -21L4 -33Z'
];
function iceFan(c,r,t,dense){
  const n=dense?3:5;
  for(let j=0;j<n;j++){
    const i=[-1,1,0,-2,2][j],g=phase(t,.029*j,.22+.03*j);
    if(!g)continue;
    c.save();c.translate(i*12,abs(i)*3);
    c.rotate(i*.33);
    c.scale(r*(1-.09*abs(i)),r*(1.1-.19*abs(i))*out(g)*(1-.33*phase(t,.52,1)));
    paint(c,crystal,['#153974','#1888cb','#57d9ff','#ecffff']);c.restore();
  }
  light(c,0,-16,67*r,'#47d8ff',.88);
}
const blaze=[
 'M0 4Q-40 -10 -23 -55Q-23 -34 -16 -37C-19 -63 4 -64 -3 -100Q22 -77 12 -52Q10 -41 17 -37Q24 -44 23 -62C45 -34 25 0 0 4Z',
 'M-7 -1Q-27 -16 -17 -31Q-9 -24 -8 -25C-15 -50 8 -55 5 -78C20 -52 0 -42 13 -29Q20 -22 23 -41Q27 -9 -7 -1',
 'M0 0Q-15 -9 -8 -31Q-3 -25 -2 -24Q5 -32 4 -51Q21 -12 0 0',
 'M0 1Q-6 -9 5 -25Q10 -11 0 1'
];
function flame(c,x,y,z,p){
  if(z<.03)return;
  c.save();c.translate(x,y);c.transform(z,0,z*.26*sin(12*p),z*(.92+.13*cos(18*p)),0,0);
  paint(c,blaze,['#bc210edc','#ff6013','#ffca36','#fffcd2']);c.restore();
}

// World layer. The ground plane has half the height of the battle grid.
// Keep focal marks below units. Secondary targets get smaller, cheaper accents.
function fracture(c,t,r){
  const n=7,k=out(sat(t*2.8));
  c.save();c.scale(k*r,k*r);
  for(let i=0;i<n;i++){
    c.rotate(.896);const d=68+24*cos(i*7.81),s=(i%2?-1:1);
    c.beginPath();c.moveTo(6,0);c.lineTo(26,5*s);c.lineTo(43,-6*s);
    c.lineTo(d,3*s);c.lineTo(43,-2*s);c.lineTo(26,11*s);
    c.closePath();c.fillStyle='#39222cf5';c.fill();
    segment(c,26,7*s,33,24*s,1.7,'#48241e');
    segment(c,43,-1*s,d,4*s,1.4,'#ffe0a6');
  }
  c.restore();
}
function board(c,r,t){
  const wiggle=.075*(1-out(t*3));
  c.save();c.rotate(PI*.25+wiggle);
  const a=r*.73;
  c.fillStyle='#eec3827d';c.fillRect(-a,-a,2*a,2*a);
  c.strokeStyle='#ffe299';c.lineWidth=2.2;c.strokeRect(-a-6,-a-6,2*a+12,2*a+12);
  c.beginPath();
  for(let i=-3;i<=3;i++){
    const z=i*a/3;c.moveTo(-a,z);c.lineTo(a,z);c.moveTo(z,-a);c.lineTo(z,a);
  }
  c.lineWidth=1.55;c.strokeStyle='#44281e';c.stroke();
  const moves=[[-2,2],[1,-1],[1,2],[-1,1],[-1,-2],[0,2],[2,-1],[2,0],[2,1]];
  for(let i=0;i<moves.length;i++){
    const [x,y]=moves[i],b=a*min(.14,.14*phase(t,.025*i,.025*i+.09));
    if(b<1)continue;
    const X=x*a/3,Y=y*a/3;
    dot(c,X,Y,b+1.2,'#302736');dot(c,X,Y-2,b,i%2?'#fffbdd':'#1e2229');
    dot(c,X-2,Y-5,b*.31,i%2?'#fff':'#6a7577');
  }
  c.restore();
}
function lotusSeal(c,r,t){
  // Interleaved rings of eight leaves. A raised inner rim survives on sand.
  c.save();c.rotate(t*.73);const z=r/97;c.scale(z,z);
  for(let i=0;i<8;i++){
    c.rotate(TAU/8);c.beginPath();c.moveTo(0,-88);
    c.bezierCurveTo(18,-65,32,-46,0,-27);c.bezierCurveTo(-32,-46,-18,-65,0,-88);
    c.fillStyle='#de7b1dbd';c.fill();c.lineWidth=2.8;c.strokeStyle='#ffed96';c.stroke();
    shard(c,0,-36,-PI/2,42,5,'#ffcc4e');
    dot(c,0,-94,3,'#fff5b3');dot(c,0,-94,1.2,'#ffffff');
  }
  halo(c,29,2,'#fff5a0');halo(c,101,1.8,'#fff5a0');
  c.restore();
}
function starChart(c,r,t){
  const chars=[[-.86,.22],[-.66,-.1],[-.4,-.16],[-.15,-.37],[.31,-.4],[.55,.32],[.09,.41],[-.15,-.37]];
  const k=phase(t,0,.27)*7;
  for(let i=0;i<k;i++){
    const [x,y]=chars[i],[x2,y2]=chars[i+1],g=min(k-i,1);
    segment(c,x*r,y*r,(x+g*(x2-x))*r,(y+g*(y2-y))*r,2.2,'#b9efff');
    gem(c,r*x,r*y,r*.08+.7*sin(16*t+i),'#8aafff');
  }
  for(let j=0;j<12;j++){
    const a=j*PI/6+.04;shard(c,r*.93*cos(a),r*.93*sin(a),a,r*.1,2,'#e5f2ff');
  }
}
function web(c,r,t,colors){
  const [ink,,lit,paper]=colors;
  for(let i=0;i<10;i++){
    c.rotate(TAU/10);segment(c,0,0,r,0,3,ink+'8a');segment(c,0,0,r,0,1.5,lit);
    for(let j=1;j<=4;j++){
      const k=r*j*.24;c.beginPath();c.moveTo(k,0);
      c.quadraticCurveTo(k*.72,k*.22,k*.809,k*.588);
      c.lineWidth=j===4?2.3:1.1;c.strokeStyle=j%2?paper:lit;c.stroke();
    }
  }
}
function spiral(c,r,t,colors){
  const [ink,mid,lit,paper]=colors;
  c.save();c.rotate(-t*3.7);
  for(let j=0;j<5;j++){
    c.rotate(TAU/5);c.save();c.translate(r*.5,0);c.rotate(1);
    brush(c,r*.56,0,-r*.55,20,ink+'bb');brush(c,r*.61,0,-r*.49,11,mid);
    brush(c,r*.62,0,-r*.47,3.4,lit);c.restore();
  }
  halo(c,r*.26,3,lit);crescent(c,r*.88,1,.94,4,paper);
  c.restore();
}
function bleed(c,r,t){
  dot(c,0,0,r*.51,'#0f1b24b3');
  for(let j=0;j<5;j++){
    const a=TAU*j*.2;
    crescent(c,r*(.74+.12*cos(j)),a,.79,(j+1)*4,'#081b2ddb');
    crescent(c,r*.87,a,.43,3,'#c7dff5');
  }
  for(let j=0;j<21;j++){
    const a=j*2.4,k=r*(.88+.32*sin(j*91));dot(c,k*cos(a),k*sin(a),1+(j%7),'#0b1c2bdf');
  }
}
function focus(fx){
  return fx.area||fx.points[0]||fx.start;
}
function radius(fx){
  return fx.area?94+min(3,fx.m.size)*35:95;
}
function diagram(c,fx,q){
  const {p,art,colors}=fx,[ink,mid,lit,paper]=colors;
  const t=phase(p,art==='go'||art==='stars'?.17:.26,.91);
  const alpha=pulse(t,0,.18,.53,1);
  if(!alpha)return;
  const r=radius(fx)*(.34+.66*out(t*1.72));
  const Y=q.y+56;
  c.save();c.translate(q.x,Y);c.scale(1,.5);c.globalAlpha*=alpha;
  if(art==='ink'||art==='moon')bleed(c,r,t);
  else if(art==='lotus'||art==='buddha')lotusSeal(c,r,t);
  else if(art==='go')board(c,r*1.18,t);
  else if(art==='stars'){
    dot(c,0,0,r,'#181d52a9');starChart(c,r*1.18,t);
  }else if(art==='silk'){
    c.rotate(t*.38);web(c,r*1.1,t,colors);
  }else if(art==='void'){
    light(c,0,0,r*1.7,ink,.86);spiral(c,r*1.13,t,colors);
  }else if(art==='suns'||art==='roar'||art==='flame'){
    light(c,0,0,r*1.29,mid,.71);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);crescent(c,r*.86,t*1.52,.73,18,mid+'94');
      crescent(c,r*.88,t*1.52,.68,6,lit);
      shard(c,r,0,0,r*.13,2.7,paper);
    }
  }else if(art==='flowers'){
    c.rotate(-t*.8);
    for(let i=0;i<5;i++){
      c.rotate(TAU/5);
      brush(c,r,0,-r*.5,r*.1,mid+'ba');brush(c,r,0,-r*.52,3,paper);
      brush(c,r,0,r*.5,r*.1,mid+'ba');brush(c,r,0,r*.52,3,lit);
    }
  }else if(art==='frost'||art==='snow'){
    light(c,0,0,r*1.2,'#0098fa',.85);flake(c,0,0,r,t*.67);
  }else if(art==='strings'||art==='threads'){
    c.rotate(-.38);for(let j=-3;j<=3;j++)segment(c,-r,j*13,r,j*13,2.1,lit);
  }
  c.restore();
  if(fx.area||['lotus','buddha','frost','go','moon','void','stars'].includes(art)){
    ring(c,q.x,Y,r,.5,t*2,10,ink,alpha*.74);
    ring(c,q.x,Y,r,.5,t*2+.09,5,lit,alpha);
    ring(c,q.x,Y,r+8,.5,-t*3,2.8,paper,alpha*.82);
  }
  // Large square attacks can hit units well beyond the central glyph.
  // Connect the chosen tile to their feet rather than moving the centre.
  if(fx.area&&fx.hits.length&&p<.71){
    const strength=pulse(p,CONTACT,.415,.49,.71);
    for(const point of fx.points){
      const dx=point.x-q.x,dy=point.y-q.y,d=Math.hypot(dx,dy);
      const inside=r*d/Math.max(1,Math.hypot(dx,dy*2))*.71;
      if(d-inside<27)continue;
      c.save();c.globalAlpha*=strength*.76;c.translate(q.x,Y);c.rotate(Math.atan2(dy,dx));c.translate(inside,0);
      brush(c,d-inside,0,12,13,mid+'b7');brush(c,d-inside,0,10,4,lit);brush(c,d-inside,0,7,1.9,paper);
      c.restore();
    }
  }
}
const diagrams=new Set(['go','stars','silk','lotus','buddha','moon','ink','void','suns','flowers','frost','roar','strings','threads']);
export function underlay(c,fx){
  const {points,art,p,colors}=fx;
  if(art==='roar')lion(c,fx);
  if(art==='nine')wheelOfBlades(c,fx);
  if(diagrams.has(art)||fx.area){
    if(!fx.area&&fx.m.shape===2){
      if(points.length<=4)for(const q of points)diagram(c,fx,q);
      else for(const line of fx.lines)diagram(c,fx,line);
    }
    else diagram(c,fx,focus(fx));
  }
  const t=phase(p,CONTACT,.94),a=pulse(t,0,.075,.56,1);
  if(!a||!fx.hits.length)return;
  const heavy=art==='quake'||art==='iron'||art==='buddha';
  const compact=points.length>5,scale=compact?.56:points.length>2?.82:1;
  for(const q of points){
    c.save();c.translate(q.x,q.y+56);c.globalAlpha*=a;
    if(art==='frost')iceFan(c,scale*(fx.m.id===21?1.31:.88),t,compact);
    if(art==='flame'){
      light(c,0,-34,72,colors[1],.73);
      for(let i=-1;i<=1;i++)flame(c,i*27,-6,scale*(1.23-abs(i)*.39)*out(t*4),t+i);
    }
    c.scale(1,.5);
    if(heavy)fracture(c,t,scale*(art==='iron'||art==='quake'?1.66:1.13));
    const r=(32+out(t*1.5)*57)*scale;
    if(!compact){
      crescent(c,r,3*t,1.28,7,colors[0]+'c4');crescent(c,r-1,3*t+.08,1.26,4,colors[2]);
      crescent(c,r*.94,3*t+3,1.33,4,colors[3]);
    }
    c.restore();
  }
}

// The trail is drawn in a local coordinate system with the target to the
// right, irrespective of the caster's map orientation. The head reaches
// the nearest target at CONTACT; the battle loop resolves the damage.
const heavySword=[
 'M-1 -12L1 9L-19 16L-146 13L-159 8L-193 8L-200 0L-192 -9L-155 -8L-139 -14L-21 -16Z',
 'M-4 -10L-3 6L-18 10L-149 8L-150 -9L-20 -13Z',
 'M-3 -9L-19 -12L-152 -8L-144 -3L-19 -7Z M-7 5L-22 11L-146 9L-144 3L-29 6Z',
 'M-3 7L-20 14L-125 10L-19 10Z M-5 -11L-20 -14L-119 -11L-17 -11Z',
 'M-133 -24L-152 -17L-156 -8L-186 -5L-185 4L-156 6L-151 16L-133 23L-142 9L-142 -7Z',
 'M-135 -21L-149 -15L-151 -6L-151 6L-148 13L-135 20L-146 11L-146 -13Z M-109 0L-132 -3L-141 0L-132 3Z'
];
function wavelet(c,l,b,col,w){
  const [ink,mid,lit,paper]=col;
  brush(c,l,0,b,w+6,ink+'ae');brush(c,l,-1,b-1,w,mid);
  brush(c,l,0,b-3,w*.54,lit);brush(c,l,0,b-4,w*.19,paper);
}
function thunder(c,x,y,X,Y,jump,p){
  const dx=X-x,dy=Y-y,span=Math.hypot(dx,dy),n=min(16,Math.ceil(span/19));
  const path=new Path2D();path.moveTo(x,y);
  for(let i=1;i<=n;i++){
    const k=i/n,h=i===n?0:jump*sin(8.16*i+Math.floor(14*p)*4)*sin(PI*k);
    const xx=x+dx*k-dy*h/span,yy=y+dy*k+dx*h/span;
    path.lineTo(xx,yy);
    if(i%3===2&&i<n){
      path.lineTo(xx+h,yy+10);path.lineTo(xx+18+h,yy+29+h);
      path.moveTo(xx,yy);
    }
  }
  for(const [w,col]of [[9,'#4928bb7e'],[4.3,'#8ac8ff'],[1.7,'#ffffff']]){
    c.lineWidth=w;c.strokeStyle=col;c.stroke(path);
  }
}
function serpent(c,l,p){
  const z=min(1,l/117);
  const body=new Path2D();body.moveTo(0,0);
  for(let j=0;j<30;j++){
    const x=(j+1)/30;body.lineTo(x*l,z*(11+9*sin(x*PI))*sin(x*TAU*1.41+p*4)*sin(x*PI));
  }
  for(const [w,col]of [[15,'#4a3b16'],[12,'#e99b0c'],[6,'#ffe349'],[2,'#ffffbd']]){
    c.strokeStyle=col;c.lineWidth=w*z;c.stroke(body);
  }
  c.save();c.translate(l,0);c.scale(z,z);
  c.beginPath();c.moveTo(-28,-2);c.lineTo(-13,-14);c.lineTo(2,-7);c.lineTo(-14,-4);c.lineTo(1,5);c.lineTo(-16,10);c.closePath();
  c.fillStyle='#ffea58';c.lineWidth=1.8;c.strokeStyle='#914317';c.fill();c.stroke();
  dot(c,-13,-8,2.6,'#8a2622');segment(c,-8,-6,-6,0,2,'#fff');segment(c,-9,3,-9,-1,2,'#fff');
  c.restore();
}
const beams=['#62e7ff','#ffdf77','#f4a1c4','#f9ffff','#bdaaff','#7dffc2'];
export function trail(c,fx,q,l,travel){
  const {art,p,colors,lines}=fx,[ink,mid,lit,paper]=colors;
  const z=min(l/188,1);
  if(art==='iron'){
    brush(c,l-5,0,-2,22,ink+'72');brush(c,l,4,9,11,lit+'99');
    c.save();c.translate(l-4,0);const s=min(l/211,.93);
    c.scale(s,s);paint(c,heavySword,[ink,'#223045','#415365',paper,'#572b18','#ffe08a']);c.restore();
    for(const i of [-1,1])brush(c,l*.88,i*22*z,i*37*z,2,paper);
  }else if(art==='six'){
    for(let j=0;j<6;j++){
      const offset=(j-2.5)*z*(1-.36*travel),lift=offset*48;
      c.save();c.translate(0,offset*2.4);
      brush(c,l,offset*2,lift,9,ink+'9c');brush(c,l,offset*2,lift,5,beams[j]);brush(c,l,offset*2,lift,1.45,paper);
      const k=.18+(j*.29+p*1.47)%.73,x=l*k,y=k*k*offset*2+2*(1-k)*k*lift;
      gem(c,x,y,3.9,beams[j]);c.restore();
    }
    light(c,l,0,31,lit,.69);
  }else if(art==='snow'||art==='flame'||art==='pair'){
    const b=-(32+z*61);
    wavelet(c,l,b,colors,21);
    brush(c,l,-2,b-16,2.2,paper);
    if(art==='pair')wavelet(c,l,-b*.9,ice,12);
    if(art==='snow'){
      brush(c,l*.93,2,b-42,7,lit+'cf');brush(c,l*.8,6,b-66,3,paper);
    }
    if(art==='flame'){
      for(let i=0;i<7;i++){
        const k=.16+(.19*i+p*1.02)%.81;
        c.save();c.translate(k*l,2*k*(1-k)*b);c.rotate(-.98+.31*cos(i));
        flame(c,0,2,.21+.2*z*sin(k*PI),p+.4*i);c.restore();
      }
    }
  }else if(art==='thunder')thunder(c,0,0,l,0,22*z,p);
  else if(art==='snake')serpent(c,l,p);
  else if(art==='spear'){
    brush(c,l,0,-7,13,ink+'ae');brush(c,l,0,-5,8,'#eba742');brush(c,l,0,-6,2,paper);
    const k=min(l/75,1);
    shard(c,l-32*k,0,0,34*k,8*k,ink);shard(c,l-32*k,-1,0,32*k,6*k,paper);
    shard(c,l-32*k,2,-.05,27*k,3*k,'#82b3d2');
    for(let j=0;j<7;j++)shard(c,l-38*k,0,PI+(j-3)*.11,(28+13*sin(j*5+p*18))*k,3*k,j%2?'#9a201c':'#ff5538');
  }else if(art==='threads'||art==='strings'||art==='silk'){
    const strings=art==='strings',n=strings?7:art==='silk'?7:5;
    for(let j=0;j<n;j++){
      const k=j-(n-1)*.5,h=k*(strings?8:6)*z;
      c.save();c.translate(0,h);
      const w=strings?7*sin(p*31+j):k*z*(32+18*cos(p*19+j));
      brush(c,l,h,w,3.7,ink+'da');brush(c,l,h,w,2,strings?lit:mid);
      if(!strings)brush(c,l,h,w-2,1,paper);
      if(art==='threads')needle(c,l,h,-w/l,min(1,l/57));
      c.restore();
    }
    if(strings)for(let i=0;i<3;i++){
      c.save();c.translate(l*(1-.31*i),0);c.scale(.48,1);crescent(c,44+i*4,0,1.16,6-i,paper);c.restore();
    }
  }else if(art==='ink'){
    wavelet(c,l,-24*z,colors,31);brush(c,l*.86,9,-56*z,7,ink);
    brush(c,l,6,-44*z,2,'#f6f7eb');brush(c,l*.98,12,21*z,4,ink);
    for(let i=0;i<18;i++)dot(c,l*(.5+.46*sin(i*33)),36*z*cos(i*13+p*4),1+i%4,ink);
  }else if(art==='nine'){
    for(let j=-1;j<2;j++){
      const offset=j*min(44,l*.22)*(1-.35*travel),span=l*(1-.12*abs(j));
      brush(c,span,offset,offset*2.6,12,ink+'ab');
      brush(c,span,offset,offset*2.6,6,lit);
      brush(c,span,offset,offset*2.6,2,paper);
      flyingSword(c,span,offset,-.2*j,min(j?.71:1,l/139),colors);
    }
  }else if(art==='frost'){
    wavelet(c,l,-24*z,colors,14);
    if(fx.m.id===21){
      for(const side of [-1,1]){
        const b=side*z*69;
        brush(c,l,side*6,b,12,ink+'c0');brush(c,l,side*6,b,4,lit);
        brush(c,l,side*6,b+side*5,1.5,paper);
      }
    }
    for(let i=0;i<5;i++){
      const x=(i/5+.09)*l,y=13*z*sin(4.1*i+p*5);
      shard(c,x,y,-.19*cos(i),min(z*34,l-x),4,mid);
      shard(c,x,y-1,-.19*cos(i),min(z*34,l-x),2.3,paper);
    }
    flake(c,l-4,0,22,4*p);
  }else if(art==='flowers'||art==='leaves'){
    const n=lines.length>1?10:19;
    wavelet(c,l,-39*z,colors,10);
    brush(c,l,0,55*z,4,lit);brush(c,l,0,-84*z,2.4,paper);
    for(let i=0;i<n;i++){
      const k=.09+(.618*i+1.49*p)%.89;
      const y=sin(9.4*i+5*p+k*4)*z*(16+20*sin(k*PI));
      flutter(c,art==='leaves',k*l,y,.28+i%4*.09,13*p+i*5);
    }
  }else if(art==='roar'){
    for(let i=0;i<4;i++){
      c.save();c.translate(max(0,l*(1-.23*i)-24),0);c.scale(.55,1);
      const r=(74-i*9)*(.47+.53*z);crescent(c,r,0,1.35,20,mid+'ae');
      crescent(c,r+2,0,1.34,7,lit);crescent(c,r+5,0,1.31,3,paper);c.restore();
    }
  }else return false;
  return true;
}

// Foreground follow-through. Motifs stay clear of the upper head area and
// vanish before the actor is released back to the battle controller.
const palm=[
 'M-22 38C-22 17 -45 8 -46 -19C-36 -23 -32 -12 -26 -7L-30 -48C-30 -58 -20 -58 -18 -50L-14 -19L-14 -66C-13 -76 -3 -76 -2 -67L0 -20L4 -76C6 -85 17 -83 17 -75L14 -20L22 -64C24 -73 35 -70 34 -60L28 -16L35 -44C38 -50 48 -47 46 -37C42 -12 40 18 25 33L23 41Z',
 'M-17 35C-19 14 -38 12 -43 -16C-38 -15 -30 -3 -22 -1L-26 -48Q-24 -55 -21 -48L-17 -10L-11 -13L-10 -65Q-8 -71 -6 -64L-4 -13L3 -11L8 -75Q10 -80 13 -75L10 -11L17 -9L26 -64Q29 -70 30 -59L23 -5L28 -5L39 -42Q43 -46 42 -37C36 -12 36 16 20 31L20 37Z',
 'M-11 22Q-12 3 -26 -5Q-5 -4 -11 22ZM-9 -5Q11 -11 21 -4Q5 -7 -9 -5ZM-7 16Q4 3 26 2Q10 5 -7 16Z M5 22Q17 18 24 13Q14 24 5 22Z',
 'M-11 -19L-8 -63L-6 -21Z M7 -16L11 -72L10 -19Z M20 -13L29 -58L23 -17Z'
];
function palmPrint(c,fx){
  const {p,lines,colors:[ink,mid,lit,paper]}=fx;
  const frost=fx.art==='frost';
  const a=frost?pulse(p,.13,.24,.32,.44):pulse(p,.17,.31,.45,.68);
  if(!a||!lines.length)return;
  const q=lines[0],h=out(phase(p,.17,.49)),d=q.d*(.44+.52*h)-min(q.d*.24,33);
  const z=(.33+h*.55)*min(1,.55+q.d/300);
  c.save();c.translate(q.origin.x+d*cos(q.angle),q.origin.y+d*sin(q.angle)+9);
  c.scale(z*(cos(q.angle)<0?-1:1),z);c.rotate(.26);c.globalAlpha*=a;
  light(c,0,-16,109,lit,.83);
  c.save();c.translate(0,-16);c.rotate(p*2.1);
  halo(c,65,1.8,lit);
  for(let i=0;i<12;i++){
    c.rotate(TAU/12);crescent(c,71,.1,.24,8,mid);
    shard(c,67,0,0,18,3,paper);
  }
  c.restore();c.scale(.84,.9);paint(c,palm,[paper,frost?ink:mid,lit,paper]);
  light(c,0,-12,37,lit,.85);c.restore();
}
function nineSuns(c,fx,t){
  const q=focus(fx),r=radius(fx),[ink,mid,lit,paper]=fx.colors;
  c.save();c.translate(q.x,q.y+48);
  for(let i=0;i<9;i++){
    const theta=i*TAU/9-PI/2+t*2.22;
    const k=r*(.55+.42*out(t*3)),x=k*cos(theta),y=k*.5*sin(theta);
      const rad=(10+7*sin(PI*t))*min(1,r/120);
      light(c,x,y,rad*2.6,mid,.81);dot(c,x,y,rad,ink);dot(c,x,y,rad-1.8,mid);
      dot(c,x,y,rad*.72,lit);dot(c,x-1,y-1,rad*.46,paper);
      for(let j=0;j<4;j++)shard(c,x,y,j*PI/2+t,rad*1.48,2,paper);
  }
  c.restore();
}
function wheelOfBlades(c,fx){
  const {p,start,colors}=fx;
  const a=pulse(p,.005,.105,.19,CONTACT);
  if(!a)return;
  c.save();c.translate(start.x,start.y+1);c.globalAlpha*=a;
  // Nine swords rise in a fan before the directional volleys leave.
  const k=out(phase(p,0,.18));
  for(let i=-4;i<=4;i++){
    const theta=i*.39*(.58+.42*k)-PI/2;
    const r=58+74*k+14*cos(i*1.42);
    flyingSword(c,cos(theta)*r,sin(theta)*r,theta,.42+.19*k,colors);
  }
  c.restore();
}
function casts(c,fx,t,q){
  const {art,p,colors}=fx,[ink,mid,lit,paper]=colors;
  const r=radius(fx);
  if(art==='flowers'||art==='leaves'||art==='snow'||art==='frost'){
    const flowers=art==='flowers',leaves=art==='leaves',frost=art==='frost';
    const count=fx.area?39:fx.points.length<=2?28:11;
    const span=(fx.area?r:83)*(.25+.92*out(t*1.4));
    const targets=fx.area?[q]:fx.points;
    for(const pos of targets){
      for(let i=0;i<count;i++){
        const theta=2.39996*i+t*(1.82+cos(47*i)),k=span*(.49+.74*abs(sin(i*15)));
        const x=pos.x+cos(theta)*k,y=pos.y+sin(theta)*k*.56+78*t*t-39*sin(t*PI)-12;
        const angle=theta*2+t*6;
        if(t>.7+(i%9)*.04)continue;
        if(flowers&&i%7===1)blossom(c,x,y,11+i%8,angle*.43);
        else if(flowers||leaves)flutter(c,leaves,x,y,.24+i%4*.1,angle);
        else if(i%4===0)flake(c,x,y,9+i%8,angle*.3);
        else shard(c,x,y,frost?theta:-.66,3+i%11,1.7,paper);
      }
    }
  }else if(art==='suns')nineSuns(c,fx,t);
  else if(art==='void'){
    const x=fx.start.x,y=fx.start.y+10;
    for(let j=0;j<3;j++){
      const k=phase(t,j*.12,1),d=18+85*(1-k)**2;
      ring(c,x,y,d,.87,-k*6+j,10,ink,.88);ring(c,x,y,d,.87,-k*6+j+.08,5,lit,.88);
    }
    for(let i=0;i<17;i++){
      const k=(t*1.1+i*.61)%1,d=102*(1-k),a=i*3-k*2.72;
      shard(c,x+cos(a)*d,y+sin(a)*d*.7,a+1.94,14*(1-k),2.6,i%2?lit:paper);
    }
  }else if(art==='moon'){
    const k=out(phase(t,0,.51)),size=fx.area?r:74;
    for(let j=0;j<3;j++){
      c.save();c.translate(q.x-15,q.y+8);c.rotate(-.8+1.36*k);
      const d=size*(1-j*.24)*(.46+.82*k);
      crescent(c,d,-.18+j*.19,1.46,24-j*6,ink);
      crescent(c,d-3,-.12+j*.19,1.39,12-j*3,lit);
      crescent(c,d,-.09+j*.19,1.28,6-j*1.5,paper);c.restore();
    }
  }else if(art==='roar'||art==='strings'){
    for(let j=0;j<4;j++){
      const k=phase(t,j*.09,.98);
      const radius=(.21+out(k)*.93)*r;
      ring(c,q.x,q.y+19,radius,.54,.6*k+j,13,mid,(1-k)*.73);
      ring(c,q.x,q.y+19,radius-2,.54,.6*k+j,4,paper,1-k);
    }
  }else if(art==='threads'){
    for(let i=0;i<8;i++){
      const angle=i*PI/4+t*2.1;
      const x=r*cos(angle),y=r*.52*sin(angle);
      c.save();c.translate(q.x,q.y+18);c.rotate(angle);c.scale(.9,.6);
      brush(c,r*.98,0,58*sin(4*t+i),2,mid);c.restore();
      needle(c,q.x+x,q.y+y+9,angle+1.55,.94);
    }
  }else if(art==='stars'){
    c.save();c.translate(q.x,q.y-8);starChart(c,r*1.19,t);c.restore();
  }else if(art==='thunder'){
    for(const point of fx.points){
      if(t<.56)thunder(c,point.x-52,point.y-92,point.x,point.y,23,p);
      gem(c,point.x,point.y,18*(1-t),lit);
    }
  }else if(art==='ink'){
    for(let i=0;i<23;i++){
      const h=(i*.618+t*1.36)%1,x=q.x+109*sin(57.31*i+3)-38*(h-.5),y=q.y-82+158*h;
      c.save();c.globalAlpha*=sin(PI*h);
      shard(c,x,y,1.83,9+16*h,1.4,i%4?ink:paper);dot(c,x-3,y+13,1.9,ink);c.restore();
    }
  }else if(art==='quake'){
    const d=out(phase(t,0,.6));
    for(const point of fx.points){
      const size=fx.area?.62:1;
      c.save();c.translate(point.x,point.y);c.rotate(point.angle);
      c.globalAlpha*=1-phase(t,.35,.92);
      for(let i=0;i<3;i++){
        const r=(22+i*21+52*d)*size;
        c.save();c.translate(-32,0);c.scale(.84,1);
        crescent(c,r,-.02,1.48,15-i*3,ink+'af');
        crescent(c,r+2,-.03,1.43,10-i*3,lit);
        crescent(c,r+4,.06,1.34,5-i*2,paper);c.restore();
      }
      c.restore();
    }
  }
}

function fragments(c,fx,t){
  const {art,points,colors:[ink,mid,lit,paper]}=fx;
  const heavy=art==='quake'||art==='iron'||art==='buddha';
  const fire=art==='flame',ice=art==='frost';
  const n=points.length>5?4:9;
  for(const q of points){
    if(ice)for(const side of [-1,1]){
      c.save();c.translate(q.x+side*24,q.y+53);
      c.rotate(.61*side);c.scale(.55,.61*out(t*5)*(1-.36*t));
      paint(c,crystal,['#184884','#34a3e8','#60dfff','#ffffff']);c.restore();
    }
    if(fire)for(const side of [-1,1])flame(c,q.x+side*24,q.y+57,.53*(1-.49*t),side+t);
    const d=out(t*1.56);
    for(let i=0;i<n;i++){
      const side=i%2?1:-1,theta=i*2.4,speed=(i*71)%11;
      const x=q.x+side*(17+(32+4.2*speed)*d);
      const y=q.y+54+sin(theta)*23*d-(heavy?(.58+.041*speed)*78*sin(PI*t):d*(56+8*speed));
      if(heavy){
        const r=(3+i%7)*(1-t*.23);
        shard(c,x,y,theta+t*9,r*1.7,r*.92,'#3c2c22');
        shard(c,x,y-2,theta+t*9,r*1.16,r*.56,'#c19a72');
      }else if(fire)shard(c,x,y,-PI*.48,12-t*7,2.3,i%2?mid:lit);
      else if(ice)shard(c,x,y,theta+t*6,11-t*4,4,i%2?lit:paper);
    }
  }
}
export function accent(c,fx){
  const {art,p}=fx;
  if(art==='buddha'||fx.m.id===21)palmPrint(c,fx);
  if(!fx.hits.length||p<=CONTACT||p>=.94)return;
  const t=phase(p,CONTACT,.94);
  c.save();c.globalAlpha*=pulse(t,0,.085,.58,1);
  if(['iron','quake','frost','flame','buddha'].includes(art))fragments(c,fx,t);
  casts(c,fx,t,focus(fx));
  c.restore();
}

// A guardian lion, in profile. The jaw opens as the first ripple leaves.
const mane=[
 'M-80 47Q-61 34 -64 1L-96 13Q-76 -3 -78 -25L-104 -30Q-69 -42 -60 -63L-75 -72Q-39 -71 -23 -94Q-9 -79 -11 -68Q20 -82 39 -51L31 -25L22 13Q0 57 -26 65L-25 45Q-53 63 -80 47Z',
 'M-80 44Q-55 26 -64 -16L-84 0Q-67 -22 -69 -32L-91 -32Q-57 -45 -51 -62Q-23 -64 -23 -84L-13 -58Q16 -69 34 -49L17 -5Q20 34 -19 55L-14 28Q-44 55 -80 44Z',
 'M-70 41Q-40 17 -56 -27L-76 -30Q-39 -49 -42 -56Q-13 -54 -24 -79Q-1 -63 -17 -44Q16 -65 30 -44L16 -18Q10 0 -1 22Q7 4 -6 -9Q-28 45 -70 41Z',
 'M-41 31Q-31 0 -45 -19Q-20 -1 -41 31ZM-65 -30Q-34 -42 -36 -53Q-21 -32 -65 -30ZM-49 40Q-35 45 -14 15Q-16 40 -49 40Z'
];
const muzzle=[
 'M-37 -53Q-10 -67 -2 -42Q16 -60 38 -39L43 -23L66 -17L65 -4L74 5Q64 20 46 13L19 10Q-17 29 -41 4Q-26 -20 -37 -53Z',
 'M-31 -48Q-11 -58 -7 -35Q5 -28 18 -45L37 -33L34 -20L56 -16L49 -5Q24 -10 14 5Q-11 18 -21 8Q-31 -7 -23 -24Z',
 'M-16 -34Q7 -13 37 -33Q27 -5 6 -10L17 -14Q-6 -11 -16 -34ZM46 -15L65 -14L58 -4L46 -8ZM-27 -45Q-17 -49 -13 -34L-22 -31Z',
 'M-19 -37Q4 -44 29 -48L36 -34Q3 -14 -19 -37ZM20 8Q35 -7 50 -1L62 7Q61 16 37 10ZM-31 -7Q-26 16 7 11Q-11 28 -31 -7Z',
 'M8 -23L29 -28Q26 -17 8 -23ZM45 10L56 10L48 29ZM31 10L38 10L35 19ZM53 -12L60 -12L59 -9Z M-9 -36Q26 -52 32 -36Q17 -41 -9 -36Z'
];
const lower=[
 'M-20 12Q-1 3 22 13L54 16L60 26L32 34Q0 36 -20 12Z',
 'M-14 14Q4 12 17 19L46 19L56 25L29 30Q4 31 -14 14Z',
 'M28 18L33 10L36 18ZM42 18L50 5L51 19ZM9 26Q45 30 55 22Q41 36 9 26Z'
];
function lion(c,fx){
  const p=fx.p,a=pulse(p,.025,.16,.44,.66);
  if(!a)return;
  const [,mid,lit,paper]=fx.colors,b=out(phase(p,.06,.38)),ink='#76260d';
  const z=.44+.45*b,sign=cos(fx.lines[0]?.angle||0)<0?-1:1;
  c.save();c.translate(fx.start.x+sign*(5+35*b),fx.start.y-56);
  c.scale(sign*z,z);c.rotate(-.17);c.globalAlpha*=a*.92;
  light(c,0,-8,134,lit,.7);
  paint(c,mane,[ink,mid,lit,paper]);
  c.save();c.rotate(.04+.44*b);paint(c,lower,[ink,lit,paper]);c.restore();
  paint(c,muzzle,[ink,mid,'#582515',lit,paper]);
  c.restore();
}
