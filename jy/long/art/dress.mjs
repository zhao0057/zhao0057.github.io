import rects from './rects.mjs';
import {sprite,shade,ellipse,heading} from './cast.mjs';
const pi=Math.PI;
const choose=(a,n)=>a[Math.abs(n|0)%a.length];
const pick=(n,...a)=>choose(a,n);
const pigment='#472520';
function line(c,x,y,u,v,stroke,width) {
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=width;c.strokeStyle=stroke;c.stroke();
}
function wood(c,x,y,u,v,w=3.5){
  line(c,x,y,u,v,'#341e1c',w+1.55);
  line(c,x,y,u,v,'#875037',w);
  line(c,x-.43,y-.54,u-.43,v-.54,'#dca96e',w*.24);
}
function panel(c,fill,outline,width,...p){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fillStyle=fill;c.fill();
  if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke();}
}
function rod(c,x,y){
  wood(c,x,y,x,y-49,4.6);
  for(const dy of [0,-39,-43,-47]){
    line(c,x-2.4,y+dy,x+2.4,y+dy,'#382522',3);
    line(c,x-2,y+dy-1,x+1,y+dy-1,'#d0a454',1);
  }
  ellipse(c,x-.5,y-49,2.2,1.3,'#deb375');
}
function crate(c,cell){
  cell('p1254',.66,false);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    wood(c,4,-1,34,-46,2.6);
    wood(c,4,-32,34,-16,2.6);
    for(const x of [4,33])for(const y of [1-x*.5,-30-x*.5])ellipse(c,x,y,1.15,1.3,'#562e1f');
    c.restore();
  }
}
// The ship battle's solid cover has no loot interaction. A coil of
// hawser around a short post fits the same low silhouette on the deck.
function mooring(c){
  for(let i=0;i<4;i++){
    ellipse(c,0,-2-i*5,34-i,15,pigment);
    ellipse(c,0,-3-i*5,33-i,14,i===3?'#d4a668':'#b98246');
    for(let x=-23;x<=23;x+=5){
      const y=11-i*5-x*x*.0075;
      line(c,x,y-2,x+2,y,'#835133',1.1);
    }
  }
  ellipse(c,0,-18,22,9,'#88562e');
  ellipse(c,0,-19,21,8,'#c59457');
  ellipse(c,0,-19,15,6,pigment);
  c.lineCap='butt';
  for(const [x,w,color] of [[0,23,pigment],[0,20,'#945334'],[-6,5,'#b9733f'],[7,6,'#663626']]){
    line(c,x,-22,x,-41,color,w);
  }
  ellipse(c,0,-20,11,5,pigment);ellipse(c,0,-21,10,4,'#945334');
  ellipse(c,0,-37,12,6,pigment);ellipse(c,0,-39,12,6,'#56565a');
  ellipse(c,0,-42,12,6,pigment);ellipse(c,0,-43,11,5,'#dfa25d');
  ellipse(c,-1,-43,7,3,'#ac673c');ellipse(c,-1,-43,5.6,2,'#e6b778');
}
function cage(c){
  panel(c,'#754632',pigment,2,0,-19,36,-1,0,17,-36,-1);
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    c.save();c.scale(s,1);
    panel(c,'#221c1cbd',null,0,0,-17,35,0,35,-43,0,-60);
    panel(c,i?'#452b22':'#684130',pigment,1,0,17,35,0,35,-5,0,12);
    for(let x=7;x<=28;x+=7)wood(c,x,13-x*.5,x,-28-x*.5,2.3);
    rod(c,35,-2);wood(c,0,12,35,-5,4.5);wood(c,0,-28,35,-45,4.5);
    c.restore();
  }
  rod(c,0,15);
  panel(c,'#9e7147',pigment,1.5,0,-65,36,-47,0,-29,-36,-47);
  for(let i=-12;i<18;i+=7)wood(c,i-18,-56+i*.5,i+18,-38+i*.5,3.4);
  c.fillStyle='#382427';c.fillRect(-4,-12,9,9);
  c.fillStyle='#d9a54c';c.fillRect(-3,-11,7,6);ellipse(c,0,-8,1,1.6,'#473124');
}
function scroll(c){
  c.rotate(-.16);
  panel(c,'#772921',pigment,1.5,-34,-3,1,-22,34,-4,0,15);
  panel(c,'#f1daab','#b2783b',.8,-29,-2,1,-18,30,-4,0,12);
  for(let i=0;i<7;i++)for(let j=0;j<3;j++){
    const x=i*3.45+j*4.8-16,y=i*1.68-j*2.5-5;
    line(c,x,y,x+2.65,y-1.3,'#67503e',.75+(i*j%3)*.26);
  }
  ellipse(c,4,4,2.4,1.5,'#b03424');
  for(let a of [-1,1]){
    const x=a*16,y=-3-a*8;
    wood(c,x-20,y-10,x+20,y+10,4.9);
    line(c,x-15,y-8,x+15,y+7,'#f4d18e',4);
  }
}
function lotus(c){
  for(let i=0;i<3;i++){
    const x=i*11-11,y=i===1?4:0;
    ellipse(c,x,y,12,5,'#467658');
    ellipse(c,x,y-.8,11,4,'#80975a');
    line(c,x,y,x+8,y-4,'#344a44',1.4);
  }
  for(let i=-2;i<3;i++)ellipse(c,i*2,-7+Math.abs(i)*1.4,2.7,5.4,i%2?'#e68188':'#f4bec2',i*.55);
  ellipse(c,0,-4,3,1.8,'#e7ad56');
}
const conifer=[1394,1395],grove=[1396,1397,1399,1400,1401,1398,1404,2289],snowTree=[1787,1788,1789];
export function drawProp(ctx,x,y,opt={},tile=128){
  if(!(tile>0))return;
  if(typeof opt==='string')opt={kind:opt};
  const biome=opt.biome||'grass',snow=biome==='snow';
  const kind=opt.kind||'rock',s=opt.seed|0;
  const mirror=!!(opt.flip??opt.mirror);
  const zoom=(opt.scale||1)*tile/128;
  ctx.save();ctx.translate(x,y);ctx.scale(mirror?-zoom:zoom,zoom);
  if(opt.alpha!=null)ctx.globalAlpha*=Math.max(0,Math.min(1,opt.alpha));
  ctx.lineCap='round';ctx.lineJoin='round';
  const cell=(key,size,byHeight=true,dx=0,dy=0,turn=false)=>{
    if(typeof key==='number')key='p'+key;
    const q=rects[key];
    if(q)sprite(ctx,'land',key,dx,dy,size*128/q[byHeight?5:4],turn);
  };
  const width=(key,size,dx,dy)=>cell(key,size,false,dx,dy);
  const light=(dx,dy,r,amount=.42)=>{
    ctx.save();ctx.globalCompositeOperation='screen';
    // Fold the fade into the ramp. A separate translucent screen blend
    // can stall a first walk past a lamp while the GPU sets it up.
    const gain=amount*ctx.globalAlpha;
    ctx.globalAlpha=1;
    shade(ctx,dx,dy,r,r*.85,gain,0,'255,158,48');ctx.restore();
  };
  const drop=(w=32,h=11,reach=25)=>{
    if(opt.shadow===false)return;
    shade(ctx,reach*.54,reach*.127,w+reach*.57,h*1.32,.26,.18);
    shade(ctx,0,1,w,h,.53);
  };
  if(opt.key&&rects[opt.key]){
    if(opt.shadow!==false)drop(opt.span||34,13,32);
    cell(opt.key,opt.size||1,opt.axis!=='width',opt.dx,opt.dy);
    ctx.restore();return;
  }
  switch(kind){
    case 'tree':case 'pine':case 'plum':case 'palm':{
      const id=kind==='plum'?pick(s,2289,2290,2292):kind==='palm'?2182:
        snow?choose(snowTree,s):kind==='pine'?choose(conifer,s):choose(grove,s);
      drop(26,10,86);
      shade(ctx,77,17,47,19,.16,.06);
      cell(id,(kind==='plum'?1.02:1.23)+(Math.abs(s)%7)*.029);
      break;
    }
    case 'bamboo':
      drop(25,8,55);cell(pick(s,1813,1815),1.19);break;
    case 'bush':
      drop(24,8,13);
      if(snow)width(1775,.64);
      else {
        cell('p1145',.22,true,-8,3);cell(pick(s,1144,1145,1161),.27,true,12,-2);
        cell(pick(s,1145,1144),.18,true,8,7);
      }
      break;
    case 'flowers':
      cell(pick(s,1161,2233),.29);cell(pick(s,1145,1161),.16,true,14,4);break;
    case 'rock':case 'stone':case 'boulder':{
      const w=kind==='boulder'?.89:kind==='stone'?.46:.68;
      const id=snow?pick(s,1775,1778,1790):biome==='desert'?pick(s,1500,1500,1489,1490):pick(s,1486,1489,1499,1490);
      drop(w*60,w*17,21);width(id,w);
      if(kind!=='stone'&&!snow)width(pick(s,1870,1639,1640),.51,-14,7);
      break;
    }
    case 'crate':drop();crate(ctx,cell);break;
    case 'barrel':drop(26,10,19);width(1247,.415);break;
    case 'jar':case 'urn':drop();width(pick(s,1260,1261),.61);break;
    case 'table':drop(47,14,24);width(pick(s,1231,1338,1380,1273),.94);break;
    case 'stool':drop(20,9,13);width(pick(s,1455,1743),.38);break;
    case 'books':case 'bookcase':drop(32,12,40);cell(pick(s,1200,1202,1217),.94);break;
    case 'wall':drop(29,10,44);cell(biome==='inn'?'w1134':'w924',1.11);break;
    case 'column':case 'pillar':drop(24,10,34);
      if(biome==='cave')cell(pick(s,1705,1708,1712),.96);
      else cell('w974',1.02);
      break;
    case 'gate':drop(48,15,45);
      width('w1134',.335,-21,-10.5);width('w1134',.335,21,10.5);
      width('w974',.29,-59,-29.5);width('w974',.29,59,29.5);
      wood(ctx,-76,-171,76,-95,5.5);break;
    case 'cart':drop(39,16,33);width(1392,1.09,-20,1);break;
    case 'cage':drop(40,15,34);cage(ctx);break;
    case 'chest':
      drop();
      if(biome==='ship'&&!opt.open)mooring(ctx);
      else width(opt.open?2035:pick(s,1303,1475,1747),.61);
      break;
    case 'lantern':{
      const k=pick(s,1262,1321,1348,1349);
      drop(20,7,21);light(0,0,83,.26);
      cell(k,k>=1348?.9:.62);light(0,k>=1348?-72:-36,34,.4);
      break;
    }
    case 'marker':case 'sign':drop(26,9,26);cell(1385,.74);break;
    case 'scroll':drop(30,12,4);scroll(ctx);break;
    case 'statue':drop(30,11,33);cell(pick(s,1345,1806),.84);break;
    case 'altar':drop(34,12,25);width(pick(s,1292,1351),.59);break;
    case 'flag':case 'banner':drop(17,7,27);cell(2750,kind==='flag'?.88:1.14);break;
    case 'bridge':width('bridge',1.67);break;
    case 'boat':shade(ctx,2,0,49,12,.36);width('boat',.98);break;
    case 'lotus':lotus(ctx);break;
    case 'fire':
      drop(29,10,11);light(0,0,87,.48);width(1355,.51);
      for(let i=0;i<9;i++){
        const dx=(i%5-2)*5;
        const h=24+(i*11)%24+Math.sin((opt.frame||0)*.7+i)*3;
        ctx.fillStyle=i<5?'#e36a22e3':'#ffd664e8';
        ctx.beginPath();ctx.moveTo(dx-6,-9);
        ctx.bezierCurveTo(dx-13,-24,dx+3,-23,dx-i%3*3,-h);
        ctx.bezierCurveTo(dx+12,-h*.67,dx+7,-6,dx-6,-9);ctx.fill();
      }
      light(0,-17,50,.57);break;
    default:drop(29,10,16);width(1486,.64);
  }
  ctx.restore();
}
export function drawFx(ctx,x,y,opt={},tile=128){
  if(typeof opt==='string')opt={kind:opt};
  const p=Math.min(1,Math.max(0,Number(opt.progress??opt.t??.5)));
  const kind=opt.kind||'hit';
  const [a,b]=heading(opt.dir),theta=Math.atan2((a+b)*.5,a-b);
  const gold=opt.color||({heal:'#89fbd5',poison:'#c6aeef',fire:'#ff9340',ice:'#9beaff',guard:'#86c9fd',slash:'#b9f8ff',shot:'#ffce78'})[kind]||'#ffc873';
  const strength=Math.sin(Math.PI*Math.pow(p,.78)),r=10+46*Math.pow(p,.77);
  ctx.save();ctx.translate(x,y);ctx.scale(tile/128,tile/128);
  ctx.lineJoin='round';ctx.lineCap='round';
  if(kind==='projectile'||kind==='shot'||kind==='arrow'){
    ctx.rotate(theta);
    const f=ctx.createLinearGradient(-94,0,0,0);f.addColorStop(0,'#ffa72a00');f.addColorStop(1,gold);
    line(ctx,-94,0,-2,0,f,3.6);
    line(ctx,-36,0,-4,0,pigment,3);line(ctx,-36,-.8,-2,-.8,'#fffad8',1.2);
    panel(ctx,'#e3eeec','#4d6068',.86,-13,-5,1,0,-13,5,-9,0);
    for(let i=0;i<5;i++)line(ctx,-26-i*2,0,-31-i*2,(i%2?1:-1)*4,'#edbd64',2.2);
    ctx.restore();return;
  }
  ctx.globalAlpha*=strength;
  ctx.globalCompositeOperation='lighter';
  shade(ctx,0,0,38,32,.44,0,kind==='heal'?'78,194,144':'255,198,106');
  if(kind==='fire'||kind==='ice'||kind==='poison'){
    for(let i=0;i<9;i++){
      const a=i*2.39996,dx=Math.cos(a)*r*.65,dy=Math.sin(a)*r*.29;
      if(kind==='poison'){
        shade(ctx,dx,dy-p*16,13,9,.45,0,'90,42,121');
        ellipse(ctx,dx,dy-p*28,i%3+1,i%3+1,gold);
      }else if(kind==='ice'){
        const h=17+21*strength+(i*13%11);
        panel(ctx,'#7de8ff5c','#d1ffffbd',1,dx-6,dy,dx+6,dy,dx+7,dy-h*.65,dx+1,dy-h,dx-7,dy-h*.57);
      }else{
        const h=(25+i*7%19)*strength;
        ctx.fillStyle=i%2?'#ff6a1d98':'#ffb33475';
        ctx.beginPath();ctx.moveTo(dx-6,dy);ctx.quadraticCurveTo(dx-12,dy-h*.4,dx+4,dy-h);
        ctx.quadraticCurveTo(dx+2,dy-h*.47,dx+9,dy);ctx.fill();
      }
    }
  }else if(kind==='slash'||kind==='blade'){
    ctx.rotate(theta-.55+p*.7);
    for(let i=0;i<3;i++){
      ctx.save();ctx.rotate(i*.096);
      ctx.globalAlpha*=1-i*.29;
      ctx.beginPath();ctx.moveTo(-49,-69);
      ctx.bezierCurveTo(61,-51,76,12,-37,62);
      ctx.bezierCurveTo(62,8,46,-53,-49,-69);ctx.fillStyle=i?gold:'#fff8de';ctx.fill();ctx.restore();
    }
  }else if(kind==='guard'||kind==='palm'||kind==='heal'||kind==='burst'){
    for(let i=0;i<3;i++){
      ctx.globalAlpha*=.85;
      ctx.beginPath();ctx.ellipse(0,-p*i*11,r+4*i,(r+4*i)*(kind==='guard'?.92:.46),0,p*5+i*2,p*5+i*2+5.3);
      ctx.strokeStyle=gold;ctx.lineWidth=Math.max(.5,3-i*.94);ctx.stroke();
    }
  }
  for(let i=0;i<17;i++){
    const t=i*2.39996+(opt.seed||0),k=.62+.038*(i%11);
    const u=Math.cos(t)*r*k,v=Math.sin(t)*r*k*.84-(kind==='heal'?38*p:0);
    const h=kind==='hit'||kind==='spark'||kind==='fire'?.42:.91;
    line(ctx,u*h,v*h,u,v,i%3?gold:'#fffbd6',i%4*.63+.67);
    if(kind==='heal'&&i%3===0)line(ctx,u,v-2,u,v+2,gold,1);
  }
  ctx.restore();
}
