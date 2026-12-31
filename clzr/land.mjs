import {image,makeCanvas,shade,prepareShadows} from './art/cast.mjs';
import {relief} from './relief.mjs';
import {clamp} from './game.mjs';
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
export function diamond(c,X,Y,r=64,h=r*.5){
  c.beginPath();c.moveTo(X-r,Y);c.lineTo(X,Y-h);c.lineTo(X+r,Y);c.lineTo(X,Y+h);c.closePath();
}
export const caveSet=new Set([5,7,10,13,14,18,41,42,46,65,66,67,72,74,79,82,83,84,85,88,89,90,91,101]);
export const rock=id=>id>=1623&&id<=1702||id>=1862&&id<=1941||id>=2036&&id<=2115||[2028,2230,2371,2372,2377,2378].includes(id);
export const road=id=>id>=734&&id<=800||id>=900&&id<=907;
const mask=(n)=>[734,735,736,737,752,755,756,757,760,763,765,766,768,775,776,779,780,784,787,788,791,792,795,796,799,800].includes(n)?12:
  n===742||n===743?15:[744,749,772,782].includes(n)?5:[745,751,770,785].includes(n)?6:[746,748,771,781].includes(n)?10:[747,750,769,783].includes(n)?9:n>=900&&n<=907?[13,11,14,7][n%4]:3;
const between=(a,b,c)=>a>=b&&a<=c;
export function material(i,global=false,cave=false){
  if(!i)return cave?'cave':global?'water':'grass';
  if(between(i,336,477))return 'snow';
  if(between(i,154,global?335:305)||i===494||i===511||global&&between(i,500,511))return 'water';
  if(between(i,105,153)||between(i,531,543)||between(i,572,575))return 'sand';
  if(global&&between(i,37,69))return 'moss';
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
// Fixed, overlapping chunks keep the texture phase stable under sub-pixel camera movement.
export class Land{
  constructor(view){this.v=view;this.cache=new Map();this.factor=1;this.limit=56;this.bakes=0}
  reset(){this.cache.clear();this.rockfaces=null;this.warmList=[];this.warmKey=''}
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
    const add=(x,y,d)=>{if(!this.cache.has(x+1000*y))queue.push([x,y,d])};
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
    const s=chunkSize,cols=Math.ceil((left+w)/s)-Math.floor(left/s)+2,rows=Math.ceil((top+h)/s)-Math.floor(top/s)+2;
    // Keep the entire visible set, plus a one-chunk pan margin. A fixed LRU
    // smaller than a frame used to evict the next tile before its first reuse.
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
    const ground=(a,prop)=>island&&prop===2290?'water':snow&&(a===0||between(a,31,34)||a===114)?'snow':material(a,world,cave);
    c.fillStyle=pat(cave?'rock':world?'water':v.edge);
    c.fillRect(left-edge,top-edge,w,w);
    if(cave)this.rockfaces??=relief(v,rock);
    const all=[];
    for(let row=Math.floor((top-180)/32);row<=Math.ceil((top+w+260)/32);row++){
      let j=Math.floor((left-190)/64);if((j+row)&1)j++;
      for(;j<=(left+w+190)/64;j+=2){
        const x=(row+j)/2,y=(row-j)/2;
        const out=x<0||y<0||x>=n||y>=n;
        const a=out?0:v.read(0,x,y)>>1,prop=out?0:v.read(1,x,y)>>1;
        const m=out?(cave?'rock':world?'water':v.edge):ground(a,prop);
        const ridge=rock(prop)||prop>=2204&&prop<=2219||prop>=2351&&prop<=2364;
        const z=out?0:v.height(x,y),X=j*64,Y=row*32-z;
        let texture=m;
        if(cave&&ridge)texture='rock';
        if(!a&&cave&&!out&&!ridge)texture=this.rockfaces.empty[y*64+x]?'rock':'cave';
        all.push({x,y,X,Y,a,m:texture,z,prop,ridge,out});
      }
    }
    // Opaque diamonds cover the floor first, with raised foundations drawn at their real height.
    for(const o of all){
      const {X,Y,m,z}=o;if(X<left-73||X>left+w+73||Y<top-150||Y>top+w+44)continue;
      if(z>0){
        c.fillStyle='#6a5140';c.beginPath();c.moveTo(X-64,Y);c.lineTo(X+64,Y);c.lineTo(X+64,Y+z);c.lineTo(X,Y+z+32);c.lineTo(X-64,Y+z);c.closePath();c.fill();
        c.fillStyle='#372f29';c.beginPath();c.moveTo(X,Y+32);c.lineTo(X+64,Y);c.lineTo(X+64,Y+z);c.lineTo(X,Y+z+32);c.fill();
      }
      diamond(c,X,Y,65.6,32.85);c.fillStyle=pat(m);c.fill();
    }
    // Natural transitions use the same anchored texture on both sides of the join.
    const stroke=(x0,y0,x1,y1,ink,width,opacity)=>{
      c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineWidth=width;c.strokeStyle=ink;c.globalAlpha=opacity;c.stroke();c.globalAlpha=1;
    };
    for(const o of all){
      const {x,y,X,Y,a,m,z,out}=o;
      if(out)continue;
      const r=hash(x,y);
      if(m==='water'||m==='marsh'||m==='snow'||m==='sand'||m==='shale'){
        const wet=m==='water'||m==='marsh';
        for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
          if(x+dx<0||x+dx>=n||y+dy<0||y+dy>=n)continue;
          const other=ground(v.read(0,x+dx,y+dy)>>1,island?v.read(1,x+dx,y+dy)>>1:0);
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
    if(cave){this.rockfaces??=relief(v,rock);this.rockfaces.draw(c,all,pat('rock'),left,top,w)}
    return canvas;
  }
}
