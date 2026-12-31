import {image,makeCanvas,shade,prepareShadows} from './art/cast.mjs';
import {relief} from './relief.mjs';
import {paintMeadow} from './meadow.mjs';
import {paintEstateGround} from './estates.mjs';
const chunkSize=512,edge=8;
// Tint the repeating surface once. Applying translucency to each overlapping
// diamond separately drew a hairline grid over the darkness outside caves.
const tones=new Map();
function surface(m){
  if(m!=='rock'&&m!=='marsh')return image('t-'+m);
  if(!tones.has(m)){
    const src=image(m==='marsh'?'t-water':'t-rock'),tex=makeCanvas(src.width,src.height);
    const c=tex.getContext('2d');c.drawImage(src,0,0);
    c.fillStyle=m==='marsh'?'#434f2c75':'#081117ad';c.fillRect(0,0,tex.width,tex.height);
    tones.set(m,tex);
  }
  return tones.get(m);
}
export const hash=(x,y,z=0)=>{let h=(Math.imul(x,11908799)^Math.imul(y,1741039)^Math.imul(z,198491317))|0;h=Math.imul(h^h>>>16,0x7feb352d);h=Math.imul(h^h>>>15,0x846ca68b);return ((h^h>>>16)&65535)/65536};
function addDiamond(path,X,Y,r,h){
  path.moveTo(X-r,Y);path.lineTo(X,Y-h);path.lineTo(X+r,Y);path.lineTo(X,Y+h);path.closePath();
}
export function diamond(c,X,Y,r=64,h=r*.5){
  c.beginPath();addDiamond(c,X,Y,r,h);
}
export const caveSet=new Set([5,7,10,13,14,18,41,42,46,65,66,67,72,74,79,82,83,84,85,88,89,90,91,101]);
export const rock=id=>id>=1623&&id<=1702||id>=1862&&id<=1941||id>=2036&&id<=2115||[2028,2230,2371,2372,2377,2378].includes(id);
function steppingStone(c,x,y,r){
  // The stepping stones on Wan'e and Mingxia are part of the floor, not
  // blocking objects. Put the flattened contact surface directly at foot level.
  c.save();c.translate(x,y);c.scale(.88+.14*r,.94+.07*r);
  c.beginPath();c.ellipse(2,6,45,19,.04,0,Math.PI*2);
  c.fillStyle='#183937a0';c.fill();
  c.beginPath();c.ellipse(0,5,46,20,.04,.1,2.98);c.strokeStyle='#cbefcfb3';c.lineWidth=1.4;c.stroke();
  const poly=(points,fill,stroke)=>{
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    c.closePath();c.fillStyle=fill;c.fill();
    if(stroke){c.lineWidth=1.5;c.strokeStyle=stroke;c.stroke()}
  };
  poly([[-39,6],[-37,-5],[-20,-13],[4,-16],[32,-10],[39,2],[37,9],[13,17],[-19,15]],'#505859','#223d3f');
  poly([[-37,-1],[-21,-12],[7,-15],[31,-9],[36,-1],[20,7],[-8,11],[-30,7]],r>.53?'#83867a':'#7e857e','#424b48');
  poly([[-33,0],[-21,-11],[9,-14],[24,-10],[-12,-8]],'#b5b19a');
  poly([[21,7],[36,0],[35,8],[15,15]],'#344649');
  poly([[-30,7],[-11,11],[-9,14],[-24,12]],'#667360');
  c.restore();
}
export const road=id=>id>=734&&id<=800||id>=900&&id<=907;
const mask=(n)=>[734,735,736,737,752,755,756,757,760,763,765,766,768,775,776,779,780,784,787,788,791,792,795,796,799,800].includes(n)?12:
  n===742||n===743?15:[744,749,772,782].includes(n)?5:[745,751,770,785].includes(n)?6:[746,748,771,781].includes(n)?10:[747,750,769,783].includes(n)?9:n>=900&&n<=907?[13,11,14,7][n%4]:3;
const between=(a,b,c)=>a>=b&&a<=c;
const landingWater=id=>id===501?-1:id===506?1:0;
export function material(i,global=false,cave=false){
  if(!i)return cave?'cave':global?'water':'grass';
  // The source coast spans partially wet tiles. These carry grass,
  // sand or a stepping stone under the player's feet. Only open water
  // gets the deep-water fill; its edge supplies the wash on the bank.
  if(between(i,154,178)||between(i,182,190))return 'grass';
  if(between(i,191,252))return 'sand';
  if(global&&landingWater(i))return 'sand';
  if(between(i,336,477))return 'snow';
  if(between(i,154,global?335:305)||i===494||i===511||global&&between(i,500,511))return 'water';
  if(between(i,105,153)||between(i,531,543)||between(i,572,575))return 'sand';
  if(global&&between(i,37,69))return 'moss';
  if(!global&&!cave&&(between(i,37,69)||between(i,521,530)))return 'trail';
  if(between(i,37,69)||between(i,521,530)||between(i,675,678)||between(i,690,693))return cave?'cave':'shale';
  if(global)return 'grass';
  if(between(i,306,335)||between(i,544,564)||between(i,579,587)||i===694)return 'rug';
  if(between(i,479,492)||between(i,588,604)||between(i,679,682))return 'slate';
  if(i===493||between(i,621,623))return 'timber';
  if(between(i,512,517)||between(i,565,571)||between(i,576,578)||between(i,605,620)||between(i,624,636)||between(i,695,700))return i>=565&&i<=571?'timber':'stone';
  if(i===495||i===497||between(i,637,674))return 'marsh';
  if(between(i,683,689)||i===678)return 'cave';
  return 'grass';
}

const filledWorlds=new WeakMap(),worldWidth=480;
function fillWorldBlanks(plane){
  const filled=new Uint8Array(plane.length),names=['water'],front=[];
  const visitNeighbours=(cell,visit)=>{
    const x=cell%worldWidth;
    if(x>0)visit(cell-1);
    if(x<worldWidth-1)visit(cell+1);
    if(cell>=worldWidth)visit(cell-worldWidth);
    if(cell<plane.length-worldWidth)visit(cell+worldWidth);
  };
  // Source gaps within land inherit the nearest dry boundary. A blank
  // region bordered only by sea keeps the water used outside the map.
  for(let cell=0;cell<plane.length;cell++){
    if(plane[cell]>>1)continue;
    visitNeighbours(cell,other=>{
      if(filled[cell]||!(plane[other]>>1))return;
      const terrain=material(plane[other]>>1,true);
      if(terrain==='water')return;
      let type=names.indexOf(terrain);
      if(type<0){type=names.length;names.push(terrain)}
      filled[cell]=type;front.push(cell);
    });
  }
  for(let i=0;i<front.length;i++){
    const cell=front[i];
    visitNeighbours(cell,other=>{
      if(filled[other]||plane[other]>>1)return;
      filled[other]=filled[cell];front.push(other);
    });
  }
  return {filled,names};
}
export function worldMaterial(g,x,y,id){
  if(id)return material(id,true);
  const plane=g.world[0];
  let region=filledWorlds.get(plane);
  if(!region){region=fillWorldBlanks(plane);filledWorlds.set(plane,region)}
  return region.names[region.filled[y*worldWidth+x]];
}

// At Dagongfang the two walkable banks meet without a whole deep-water
// cell in between. Keep both footpaths dry and join the ponds through
// the seam. Draw in world coordinates so the channel survives tile bakes.
function pondCut(c,pat,start,end,y){
  const bank=side=>{
    const points=[];
    for(let i=0;i<=48;i++){
      const t=i/48,x=start+(end-start)*t;
      const j=y+side*(.27+.015*Math.sin(8*x)+.025*Math.cos(3*x)+.15*Math.pow(1-t,4));
      points.push([(x-j)*64,(x+j)*32]);
    }
    return points;
  };
  const top=bank(-1),bottom=bank(1);
  c.save();
  c.beginPath();
  for(const [X,Y] of top.concat([...bottom].reverse()))c.lineTo(X,Y);
  c.closePath();c.fillStyle=pat('water');c.fill();
  for(const a of [top,bottom]){
    c.beginPath();for(const [X,Y] of a)c.lineTo(X,Y);
    for(const [ink,width] of [['#38362846',13],['#465837a8',7],['#e6d49899',2.2]]){
      c.strokeStyle=ink;c.lineWidth=width;c.stroke();
    }
  }
  c.restore();
}
function paintLanding(c,pat,X,Y,waterSide){
  const project=(u,v)=>[X+(u-v)*64,Y+(u+v)*32];
  const bank=new Path2D();
  // The native bank tiles are opposite half-shores. A shallow tongue at
  // the centre reaches the embarkation lane before the next full water tile.
  for(let i=0;i<=16;i++){
    const v=(i/16-.5)*1.04;
    const u=waterSide*(.04+.4*Math.exp(-Math.pow(v*6,2)));
    if(!i)bank.moveTo(...project(u,v));else bank.lineTo(...project(u,v));
  }
  const dry=new Path2D(bank);
  dry.lineTo(...project(-waterSide*.52,.52));dry.lineTo(...project(-waterSide*.52,-.52));dry.closePath();
  c.save();diamond(c,X,Y,65.6,32.85);c.clip();
  c.fillStyle=pat('sand');c.fill(dry);
  c.save();c.clip(dry);c.strokeStyle='#35565268';c.lineWidth=8;c.stroke(bank);c.restore();
  c.strokeStyle='#e9ebc08a';c.lineWidth=2;c.stroke(bank);
  c.restore();
}

// The world is level. Merge same-material diamonds so a cold cache needs one
// surface fill for each material, even when the view crosses a large meadow.
function paintWorldGround(c,tiles,pat,left,top,w,scale,meadow){
  const paths=new Map(),banks=[];
  for(const {X,Y,m,a} of tiles){
    if(m==='water'||X<left-73||X>left+w+73||Y<top-44||Y>top+w+44)continue;
    const waterSide=landingWater(a);
    if(waterSide){banks.push([X,Y,waterSide]);continue}
    const key=meadow&&m==='moss'?'grass':m;
    let path=paths.get(key);
    if(!path){path=new Path2D();paths.set(key,path)}
    addDiamond(path,X,Y,65.6,32.85);
  }
  for(const m of [...paths.keys()].sort()){c.fillStyle=pat(m);c.fill(paths.get(m))}
  if(meadow)paintMeadow(c,tiles,pat('moss'),left-edge,top-edge,w,scale);
  for(const [X,Y,waterSide] of banks)paintLanding(c,pat,X,Y,waterSide);
}
const caveEdges=[
  [1,0,64,0,0,32,-1,-2],[0,1,0,32,-64,0,1,-2],
  [-1,0,-64,0,0,-32,1,2],[0,-1,0,-32,64,0,-1,2]
];
const caveStamps=new Map(),caveStampX=66,caveStampY=38;
function caveWall(id,ground){
  return rock(id)||between(id,2204,2219)||between(id,2351,2364)||id===7500&&!ground;
}
function caveShadows(v){
  const walls=new Uint8Array(4096),ground=new Uint8Array(4096);
  const contact=new Uint8Array(4096),returns=new Uint8Array(4096);
  for(let cell=0;cell<4096;cell++){
    const x=cell%64,y=cell>>6,id=v.read(1,x,y)>>1;
    ground[cell]=v.read(0,x,y)>0;
    walls[cell]=rock(id)?2:caveWall(id,ground[cell])?1:0;
  }
  const wall=(x,y)=>x>=0&&x<64&&y>=0&&y<64&&walls[y*64+x];
  for(let cell=0;cell<4096;cell++){
    if(walls[cell]===1)continue;
    const x=cell%64,y=cell>>6,stone=walls[cell]===2;
    for(let i=0;i<(stone?2:4);i++){
      const [dx,dy]=caveEdges[i],u=x+dx,t=y+dy;
      if(u<0||u>=64||t<0||t>=64)continue;
      const next=walls[t*64+u];
      if(!stone){if(next)contact[cell]|=1<<i;continue}
      if(next||!ground[t*64+u])continue;
      const continues=s=>wall(x+dy*s,y+dx*s)&&!wall(u+dy*s,t+dx*s);
      if(!continues(-1)&&!continues(1))returns[cell]|=1<<i;
    }
  }
  return {contact,returns};
}
// Reuse short soft stamps so cold chunks do not allocate a gradient or
// clip path for every wall tile. Their orientation is in map coordinates.
function caveStamp(i,depth){
  const key=i*16+depth;
  if(caveStamps.has(key))return caveStamps.get(key);
  const stamp=makeCanvas(caveStampX*2,caveStampY*2),c=stamp.getContext('2d');
  const [,,ax,ay,bx,by,nx,ny]=caveEdges[i];
  c.translate(caveStampX,caveStampY);
  let gradient;
  if(depth){
    // The near bank faces away from the viewer and has no visible face shadow.
    const near=i<2,dx=nx*depth,dy=ny*depth,mx=(ax+bx)*.5,my=(ay+by)*.5;
    diamond(c,0,0,64,32);c.clip();
    gradient=c.createLinearGradient(mx,my,mx+dx,my+dy);
    gradient.addColorStop(0,near?'#10191bbc':'#161b1d63');
    gradient.addColorStop(.48,near?'#241e1c4a':'#211b1a2d');
    gradient.addColorStop(1,'#211b1a00');
    c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.lineTo(bx+dx,by+dy);c.lineTo(ax+dx,ay+dy);
  }else{
    // Recess the end of a short return without changing its silhouette.
    const a=ay+1,b=by+1,midpoint=(a+b)*.5;
    gradient=c.createLinearGradient(0,midpoint-39,0,midpoint+11);
    gradient.addColorStop(0,'#14222a00');
    gradient.addColorStop(.49,'#13202b42');
    gradient.addColorStop(.73,'#0a17205c');
    gradient.addColorStop(1,'#101d250c');
    c.beginPath();c.moveTo(ax,a-34);c.lineTo(bx,b-34);c.lineTo(bx,b);c.lineTo(ax,a);
  }
  c.closePath();c.fillStyle=gradient;c.fill();
  caveStamps.set(key,stamp);return stamp;
}
function paintCaveShadows(c,tiles,mask,left,top,w,returnPass){
  for(const {x,y,X,Y,m,out} of tiles){
    if(out||X<left-80||X>left+w+80||Y<top-52||Y>top+w+52)continue;
    const edges=mask[y*64+x];
    if(!edges||!returnPass&&m!=='cave'&&m!=='stone')continue;
    for(let i=0;i<4;i++)if(edges&(1<<i)){
      const depth=returnPass?0:i<2?9+Math.floor(4*hash(x,y,41+i)):4;
      c.drawImage(caveStamp(i,depth),X-caveStampX,Y-caveStampY);
    }
  }
}
// Fixed, overlapping chunks keep the texture phase stable under sub-pixel camera movement.
export class Land{
  constructor(view){this.v=view;this.cache=new Map();this.factor=1;this.limit=56;this.bakes=0}
  reset(){this.cache.clear();this.rockfaces=null;this.caveLight=null;this.warmList=[];this.warmKey=''}
  get(cx,cy){
    const k=cx+cy*1000;let chunk=this.cache.get(k);
    if(chunk)this.cache.delete(k);else chunk=this.bake(cx*chunkSize,cy*chunkSize);
    this.cache.set(k,chunk);
    if(this.cache.size>this.limit)this.cache.delete(this.cache.keys().next().value);return chunk;
  }
  warm(left,top,w,h){
    if(!window.requestIdleCallback||this.v.battle||document.hidden)return;
    const s=chunkSize,x0=Math.floor(left/s),x1=Math.floor((left+w)/s),y0=Math.floor(top/s),y1=Math.floor((top+h)/s);
    const id=[x0,y0,x1,y1].join(',');
    if(id===this.warmKey)return;
    this.warmKey=id;const queue=[];
    const add=(x,y,d)=>{
      const k=x+1000*y;
      if(!this.cache.has(k))queue.push([x,y,d]);
      // Keep the whole margin recent. Otherwise warming one side can evict
      // the other side after we skipped it here, forcing several synchronous
      // bakes together at the next boundary when the player turns back.
      else this.get(x,y);
    };
    for(let x=x0;x<=x1;x++){add(x,y0-1,top-y0*s);add(x,y1+1,(y1+1)*s-top-h)}
    for(let y=y0;y<=y1;y++){add(x0-1,y,left-x0*s);add(x1+1,y,(x1+1)*s-left-w)}
    this.warmList=queue.sort((a,b)=>a[2]-b[2]);
    if(this.idle||!queue.length)return;
    const run=deadline=>{
      this.idle=0;
      if(document.hidden||!this.warmList.length||this.v.battle)return;
      if(deadline.timeRemaining()>5){
        const [x,y]=this.warmList.shift();
        if(!this.cache.has(x+y*1000))this.get(x,y);
      }
      if(this.warmList.length)this.idle=requestIdleCallback(run);
    };
    this.idle=requestIdleCallback(run);
  }
  paint(c,left,top,w,h){
    const s=chunkSize,cols=Math.ceil(w/s)+3,rows=Math.ceil(h/s)+3;
    // Budget for the worst alignment of this viewport, including the pan margin.
    // Crossing a chunk boundary at the same zoom must keep the current cache.
    const footprint=cols*rows,d=footprint>224?.25:footprint>58?.5:1;
    if(this.factor!==d){this.factor=d;this.cache.clear();this.warmKey=''}
    this.limit=Math.max(footprint,32);
    for(let j=Math.floor(top/s);j<=Math.floor((top+h)/s);j++)for(let i=Math.floor(left/s);i<=Math.floor((left+w)/s);i++){
      const img=this.get(i,j);
      const pad=Math.max(.3,.56/this.v.scale);
      c.drawImage(img,(edge-pad)*d,(edge-pad)*d,(s+2*pad)*d,(s+2*pad)*d,i*s-pad,j*s-pad,s+2*pad,s+2*pad);
    }
    this.warm(left,top,w,h);
  }
  bake(left,top){
    const v=this.v,world=v.global,n=v.size,cave=v.cave,w=chunkSize+2*edge;
    this.bakes++;
    const canvas=makeCanvas(w*this.factor,w*this.factor),c=canvas.getContext('2d',{alpha:false});
    if(!cave&&!world)prepareShadows(c);
    c.scale(this.factor,this.factor);c.translate(edge-left,edge-top);
    const pats={};
    function pat(m){
      if(!pats[m]){
        const tex=surface(m),p=c.createPattern(tex,'repeat');
        if(m==='timber'||m==='slate'||m==='stone')p.setTransform(new DOMMatrix([1,0,0,1,64,0]));
        pats[m]=p;
      }
      return pats[m];
    }
    const snow=v.edge==='snow',island=v.island;
    // Inside the Mongol tent the yellow path under the stools is
    // continuous with the floor. It is not a snow path like the passes.
    const tent=!world&&!v.battle&&v.g.sc===6;
    const ground=(a,prop,x,y)=>world?worldMaterial(v.g,x,y,a):tent&&between(a,31,34)?'sand':island&&prop===2290?'water':snow&&(a===0||between(a,31,34)||a===114)?'snow':material(a,false,cave);
    c.fillStyle=pat(cave?'rock':world?'water':v.edge);
    c.fillRect(left-edge,top-edge,w,w);
    if(cave)this.rockfaces??=relief(v,rock);
    const all=[];
    const courtyard=!world&&!cave&&!v.battle&&!island&&!snow;
    let meadow=0,soil=false;
    for(let row=Math.floor((top-180)/32);row<=Math.ceil((top+w+260)/32);row++){
      let j=Math.floor((left-190)/64);if((j+row)&1)j++;
      for(;j<=(left+w+190)/64;j+=2){
        const x=(row+j)/2,y=(row-j)/2;
        const out=x<0||y<0||x>=n||y>=n;
        const a=out?0:v.read(0,x,y)>>1,prop=out?0:v.read(1,x,y)>>1;
        const m=out?(cave?'rock':world?'water':v.edge):ground(a,prop,x,y);
        const ridge=rock(prop)||prop>=2204&&prop<=2219||prop>=2351&&prop<=2364;
        const z=out?0:v.height(x,y),X=j*64,Y=row*32-z;
        let texture=m;
        if(cave&&ridge)texture='rock';
        if(!a&&cave&&!out&&!ridge)texture=this.rockfaces.empty[y*64+x]?'rock':'cave';
        if(world&&X>=left-160&&X<=left+w+160&&Y>=top-80&&Y<=top+w+80){
          meadow|=texture==='moss'?1:texture==='grass'?2:0;
        }
        if(courtyard&&m==='trail'&&!z)soil=true;
        all.push({x,y,X,Y,a,m:texture,z,prop,ridge,out});
      }
    }
    // Opaque diamonds cover the floor first, with raised foundations drawn at their real height.
    if(world)paintWorldGround(c,all,pat,left,top,w,this.factor,meadow===3);
    else for(const o of all){
      const {X,Y,m,z}=o;if(X<left-73||X>left+w+73||Y<top-150||Y>top+w+44)continue;
      if(z>0){
        c.fillStyle='#6a5140';c.beginPath();c.moveTo(X-64,Y);c.lineTo(X+64,Y);c.lineTo(X+64,Y+z);c.lineTo(X,Y+z+32);c.lineTo(X-64,Y+z);c.closePath();c.fill();
        c.fillStyle='#372f29';c.beginPath();c.moveTo(X,Y+32);c.lineTo(X+64,Y);c.lineTo(X+64,Y+z);c.lineTo(X,Y+z+32);c.fill();
      }
      diamond(c,X,Y,65.6,32.85);c.fillStyle=pat(soil&&!z&&m==='trail'?'grass':m);c.fill();
    }
    if(soil)paintMeadow(c,all,pat('trail'),left-edge,top-edge,w,this.factor,true);
    // Natural transitions use the same anchored texture on both sides of the join.
    const stroke=(x0,y0,x1,y1,ink,width,opacity)=>{
      c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineWidth=width;c.strokeStyle=ink;c.globalAlpha=opacity;c.stroke();c.globalAlpha=1;
    };
    for(const o of all){
      const {x,y,X,Y,a,m,z,out}=o;
      if(out)continue;
      const r=hash(x,y);
      if(!(world&&landingWater(a))&&(m==='water'||m==='marsh'||m==='snow'||m==='sand'||m==='shale'||m==='trail'&&(!soil||z))){
        const wet=m==='water'||m==='marsh';
        for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
          if(x+dx<0||x+dx>=n||y+dy<0||y+dy>=n)continue;
          const otherId=v.read(0,x+dx,y+dy)>>1;
          if(world&&landingWater(otherId))continue;
          const other=ground(otherId,island?v.read(1,x+dx,y+dy)>>1:0,x+dx,y+dy);
          if(m===other||['timber','stone','slate','rug'].includes(other)||m==='marsh'&&other==='water'||m==='water'&&other==='marsh')continue;
          const ax=X+(dx-dy)*32,ay=Y+(dx+dy)*16;
          const line=new Path2D(),sign=dx?1:-1;
          for(let j=-32;j<=32;j+=4){
            const f=(1-Math.abs(j)/33)*(4*Math.sin((ax+j)*.072+ay*.14)+2*Math.sin(ay+j*.31));
            if(j===-32)line.moveTo(ax+j,ay-sign*j*.5);
            else line.lineTo(ax+j,ay-sign*j*.5+f);
          }
          for(const [width,alpha]of [[19,.18],[12,.28],[6,.42]]){
            c.globalAlpha=alpha;c.lineWidth=width;c.strokeStyle=pat(m);c.stroke(line);
          }
          c.globalAlpha=1;
          if(wet){c.lineWidth=2.4;c.strokeStyle='rgba(233,235,192,.55)';c.stroke(line)}
        }
        if(wet&&r<.42){c.fillStyle='rgba(228,248,207,.16)';c.beginPath();c.ellipse(X+r*75,Y+r*18-6,4+r*23,1.25,-.04,0,Math.PI*2);c.fill()}
      }
      if(!world&&a===494)steppingStone(c,X,Y,r);
      if(m==='grass'&&r<.12&&o.prop===0&&a!==32){
        c.fillStyle='#426344a8';
        for(let k=0;k<4;k++){
          const u=X+hash(x,y,k+40)*20,l=3+hash(x,y,k+6)*8;
          c.beginPath();c.moveTo(u-1,Y);c.lineTo(u+k*3-4,Y-l);c.lineTo(u+2,Y);c.fill();
        }
        if(r<.023){
          c.fillStyle='#fff1ba';for(let j=0;j<4;j++){c.beginPath();c.ellipse(X+5*j,Y-5+4*Math.sin(j*13),2.5,1.9,0,0,Math.PI*2);c.fill()}
        }
      }
    }
    if(!world&&!v.battle&&v.g.sc===95&&(v.read(0,23,12)>>1)===183&&(v.read(0,23,13)>>1)===185){
      pondCut(c,pat,21.37,24.51,12.5);pondCut(c,pat,30.63,27.49,12.5);
    }
    c.lineCap='round';
    for(const o of all){
      const {x,y,X,Y,a,m,z,prop,out}=o;
      if(out)continue;
      const isPath=world?road(prop)||prop===701:between(a,31,34);
      if(isPath&&(m==='grass'||m==='sand'||m==='snow'||m==='shale')){
        let conn=0;
        for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
          if(x+dx<0||y+dy<0||x+dx>=n||y+dy>=n)continue;
          if(world&&!(mask(prop)&(dx?(dx<0?1:2):(dy<0?4:8))))continue;
          const next=v.read(world?1:0,x+dx,y+dy)>>1;
          if(world?road(next)||next===701:between(next,31,34)){
            conn++;const u=X+(dx-dy)*34,t=Y+(dx+dy)*17;
            stroke(X,Y,u,t,pat('trail'),world?40:60,.28);
            stroke(X,Y,u,t,pat('trail'),world?27:43,.45);
            stroke(X,Y,u,t,pat('trail'),world?19:29,.68);
          }
        }
        if(!conn&&m!=='snow')stroke(X-8,Y,X+8,Y,pat('trail'),30,.55);
      }
      if(!world&&prop){
        const a=v.atlas['s'+prop];
        if(a&&[3,15].includes(a[8]))shade(c,X-10,Y+5,92,35,.36,a[10]||0);
        else if(a&&a[8]===2)shade(c,X+39,Y+8,102,42,.31,.17);
        else if(a&&a[8]===4)shade(c,X+6,Y+6,Math.min(96,a[3]*1.94/a[7]),23,.28);
      }
    }
    if(world)paintEstateGround(c,v.g,left-edge,top-edge,w,pat);
    const light=cave&&!v.battle?(this.caveLight??=caveShadows(v)):null;
    if(light)paintCaveShadows(c,all,light.contact,left,top,w,false);
    if(cave){
      this.rockfaces.draw(c,all,pat('rock'),left,top,w);
      if(light)paintCaveShadows(c,all,light.returns,left,top,w,true);
    }
    return canvas;
  }
}
