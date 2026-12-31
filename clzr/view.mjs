import {prepareArt,retryRead,drawActor,shade,prepareShadows,portraitFrame,portrait} from './art/cast.mjs';
import {guestObject,boatKey,relic,useText,paintRelic,paintQin,paintGoTable,sideTable,pondLantern,bookStandard} from './relics.mjs';
import {Game,DIR,clamp,manhattan,heroFace} from './game.mjs';
import {Land,hash,caveSet,material,rock,road,diamond} from './land.mjs';
import {mooredFerry} from './ferry.mjs';
import {standingPoint} from './stage.mjs';
import {dialogueGaze} from './gaze.mjs';
import {encounter} from './encounters.mjs';
import {procession,behindCut} from './processions.mjs';
import {roleInScene} from './castnames.mjs';
import {duelScene} from './duels.mjs';
import {roomRole,roomTarget,ensembleRole,silentBody} from './residents.mjs';
import {worldEstates,paintEstateLantern,visibleGate} from './estates.mjs';
export {portraitFrame,portrait};
export const now=()=>performance.now();
// A tab can lose animation frames between the start and end of a move.
// Wake the pending action on a visibility change, then wait for its deadline
// off screen. Only one of the timer, frame or visibility event can win.
export function tick(remaining=80){
  if(typeof document==='undefined')return new Promise(r=>requestAnimationFrame(r));
  return new Promise(resolve=>{
    const hidden=document.hidden;
    const wake=()=>{
      document.removeEventListener('visibilitychange',wake);
      if(hidden)clearTimeout(id);else cancelAnimationFrame(id);
      resolve(now());
    };
    const id=hidden?setTimeout(wake,Math.max(1,Math.ceil(remaining))):requestAnimationFrame(wake);
    document.addEventListener('visibilitychange',wake);
  });
}
export const wait=t=>new Promise(r=>setTimeout(r,t));
export const ease=t=>t*t*(3-2*t);
export const esc=s=>String(s??'').replace(/[<>&"']/g,t=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[t]));
export async function tween(ms,fn,begin=now()){
  let t=0;
  do{t=ms<=0?1:Math.min(1,(now()-begin)/ms);fn(t);if(t<1)await tick(ms*(1-t))}while(t<1);
}
const K=128/36,roleSheet=new Map();
const solidSnowPeaks=['w1204','w1202','w1205'];
// Taller HD scenery can hide an actual entrance in the next row. Use
// lower profiles on those approaches, keeping every original blocking cell.
const caveForeground=new Map([
  [68,55,1206,'w1190',1.8],         // snow pass
  [46,39,1204,'w1204',.51],         // third treasure map
  [33,110,1205,'w1205',.78],       // southern approach to Luding
  [23,452,1196,'w1188',.8],         // Chongxiao, rear and front ridges
  [26,454,1196,'w1195',.86],
  [177,430,1196,'w1195',.97],       // south of the lake
  [197,298,1196,'w1195',.97],       // Golden Snake
  [368,281,1199,'w1199',.69],
  [23,440,1022,'w1022',.43],        // pines outside Kunlun
  [24,441,1025,'w1025',.76],
].map(([x,y,building,key,scale])=>[y*480+x,{building,key,scale}]));
// Centre of each continuous, two-row altar in the map's ground grid.
const shrines=new Map([[16,[43,11.5]],[28,[26.5,10.5]],[63,[18,13.5]],[100,[30,21.5]]]);
const floorGaps=new Set([0,1,3,28,34,54,60,61,76]);
const serviceRooms=new Set([1,3,40,49,60,61]);
const panelCache=new WeakMap(),panelCut=42;
// The stock cabinets come up to the clerk's chin. Shorten only the upright
// panels in the five inns and the pharmacy. The worktop, feet, tile joins and abacus all keep
// their original pitch. At most four small variations are cached per atlas.
function serviceCounter(img,art){
  let hit=panelCache.get(art);if(hit)return hit;
  const [page,sx,sy,w,h,ax,ay,...tail]=art;
  const stamp=document.createElement('canvas');stamp.width=w;stamp.height=h-panelCut;
  const c=stamp.getContext('2d');
  const a=109,b=h-63;
  c.drawImage(img,sx,sy,w,a,0,0,w,a);
  c.drawImage(img,sx,sy+a,w,b-a,0,a,w,b-a-panelCut);
  c.drawImage(img,sx,sy+b,w,h-b,0,b-panelCut,w,h-b);
  hit={img:stamp,art:[page,0,0,w,h-panelCut,ax,ay-panelCut,...tail]};
  panelCache.set(art,hit);return hit;
}
const download=new Map();
export const readAsset=(name,kind='json')=>retryRead(async()=>{
  const r=await fetch(name);
  if(!r.ok)throw Error('无法读取 '+name);
  return r[kind]();
});
export async function artwork(){
  const [atlas,figures,corners]=await Promise.all(['atlas','figures','corners'].map(t=>readAsset('./art/'+t+'.json')));
  // A summit's base overhangs the walkable cells on either flank. Align
  // the toe of every ridge with those cells before drawing and picking it.
  for(const [key,art] of Object.entries(atlas))if(key[0]==='w'&&art[8]===13)art[9]-=3.85;
  return {atlas,figures,corners};
}
function page(i){
  if(!download.has(i)){
    const ready=retryRead(async()=>{
      const url='./art/p'+i+'.webp';
      // Keep an actual decoded source for active map sheets. At wide zoom
      // a browser can discard decoded <img> pixels and block the walking
      // frame for a second WebP decode, even after HTMLImageElement.decode().
      let img;
      if(typeof createImageBitmap==='function'){
        try{
          const response=await fetch(url);
          if(response.ok)img=await createImageBitmap(await response.blob());
        }catch{/* Retain the image path for unsupported or inaccessible bitmaps. */}
      }
      if(!img){
        img=new Image();img.decoding='async';img.src=url;
        await img.decode();
      }
      roleSheet.set(i,img);
      return img;
    }).catch(e=>{download.delete(i);throw e});
    download.set(i,ready);
  }
  return download.get(i);
}
// A new texture can enter the camera while walking. Register one listener
// per sheet and throttle later attempts if the connection stays down.
const streaming=new Map();
function streamPage(view,k){
  if(streaming.has(k))return;
  streaming.set(k,true);
  page(k).then(()=>{
    streaming.delete(k);view.dirty=true;
  },()=>{
    setTimeout(()=>{streaming.delete(k);view.dirty=true},4000);
  });
}
export function icon(atlas,id){
  const a=atlas['i'+id];if(!a)return '';
  const [p,x,y,w,h]=a;
  return '<svg class="itemimg" aria-hidden="true" viewBox="'+[x,y,w,h].join(' ')+'"><image href="./art/p'+p+'.webp" x="0" y="0"/></svg>';
}
// The transparent margins around roofs are often *walkable ground*.
// Sample only when a pointer enters an image, not once per animation frame.
// Keep the cache bounded on mobile, independent of page/texture eviction.
const outlines=new Map();
function painted(art,u,v){
  let mask=outlines.get(art);
  if(!mask){
    const [page,x,y,w,h]=art,img=roleSheet.get(page);
    if(!img)return false;
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    if(!ctx)return true;
    ctx.drawImage(img,x,y,w,h,0,0,w,h);
    const rgba=ctx.getImageData(0,0,w,h).data,rows=new Uint8Array(Math.ceil(w*h/8));
    for(let i=0;i<w*h;i++)if(rgba[4*i+3]>=56)rows[i>>3]|=1<<(i&7);
    mask={rows,w,h};
    if(outlines.size>=40)outlines.delete(outlines.keys().next().value);
    outlines.set(art,mask);c.width=c.height=1;
  }
  const i=Math.min(mask.w-1,Math.floor(u*mask.w))+Math.min(mask.h-1,Math.floor(v*mask.h))*mask.w;
  return !!(mask.rows[i>>3]&(1<<(i&7)));
}
// Foreground walls are mosaics of adjacent slices. Mask a small area in
// world space around the player, so the doorway keeps its complete outline
// and a whole wall panel never switches between translucent and solid.
// The atlas has two bleed pixels at each edge. Opaque walls need these
// to avoid cracks. During a reveal, painting the two strips on top of one
// another produces a bright vertical line. Meet on one device pixel instead.
function joinWall(c,list,o,X,ox,scale,slope){
  const a=o.art;
  if((a[3]!==112&&a[3]!==220)||Math.abs(slope)!==1)return false;
  const left=X-(a[5]-2)*K/6,right=X+(a[3]-a[5]-2)*K/6;
  let lo=left-6,hi=right+6;
  for(const q of list){
    const b=q.art;
    if(q===o||!q.prop||!b||b[8]!==3||b[10]!==a[10]||q.rise!==o.rise||
        (b[3]!==112&&b[3]!==220)||(slope>0?o.y!==q.y:o.x!==q.x))continue;
    const u=(q.x-q.y)*64;
    if(Math.abs(u+(b[3]-b[5]-2)*K/6-left)<.01)lo=left;
    if(Math.abs(u-(b[5]-2)*K/6-right)<.01)hi=right;
  }
  if(lo<left&&hi>right)return false;
  const l=Math.round((lo-ox)*scale),r=Math.round((hi-ox)*scale);
  c.save();c.beginPath();c.rect(ox+l/scale,-4096,(r-l)/scale,12288);c.clip();
  return true;
}

// These eight source pieces share a handrail at 54 px. Some HD slices
// contain the beam alone. Restore both supports on every straight span
// and join the two half-beams at each change of direction.
function balustrade(c,X,Y,code){
  c.save();c.translate(X,Y);
  const beam=(x,y,u,v,width,ink)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=width;c.strokeStyle=ink;c.stroke();
  };
  const straight=(code&1)===0;
  const slope=(code===2162||code===2168)?.5:-.5;
  c.lineCap='round';c.lineJoin='round';
  for(const dx of (straight?[-16,16]:[0])){
    const y=slope*dx;
    beam(dx-3,y,dx+13,y+3,6,'#1e1b2350');
    beam(dx,y-54,dx,y,7.5,'#36262a');
    beam(dx,y-54,dx,y,5.5,'#7b4532');
    beam(dx-1,y-53,dx-1,y-1,2.4,'#be8554');
    beam(dx-2,y-2,dx+2,y-2,2,'#4b3430');
  }
  function rail(x,y,u,v){
    beam(x,y-54,u,v-54,6.8,'#422e2b');
    beam(x,y-54,u,v-54,4.7,'#985d3a');
    beam(x,y-55.5,u,v-55.5,1.45,'#dfaa6f');
  }
  if(straight)rail(-32,-32*slope,32,32*slope);
  else{
    rail(0,0,code===2163?32:-32,code===2165?-16:16);
    rail(0,0,code===2167?-32:32,code===2169?16:-16);
    beam(0,-54,0,-60,8,'#40292a');
    beam(0,-54,0,-60,6,'#965735');
    beam(-1,-61,1,-61,4,'#f3c071');
  }
  c.restore();
}
// Five fixed opacity profiles cover every obstruction. Rasterize each once
// on the CPU. Compiling a new multi-stop radial gradient on the GPU when a
// walker first reaches a tree or a wall can stall the compositor for 200 ms.
const fades=new Map();
function fadeStamp(kind){
  let stamp=fades.get(kind);if(stamp)return stamp;
  const mountain=kind==='ridge',leaf=kind==='leaf',player=kind!=='head',wall=kind==='wall';
  const radius=mountain?512:256;
  stamp=document.createElement('canvas');stamp.width=stamp.height=2*radius;
  const c=stamp.getContext('2d',{willReadFrequently:true});
  const fade=c.createRadialGradient(radius,radius,radius*(mountain?.5:.31),radius,radius,radius);
  if(mountain){
    fade.addColorStop(0,'rgba(0,0,0,.998)');fade.addColorStop(.3,'rgba(0,0,0,.88)');
    fade.addColorStop(.72,'rgba(0,0,0,.26)');
  }else{
    fade.addColorStop(0,leaf?'rgba(0,0,0,.997)':player&&!wall?'rgba(0,0,0,.93)':'rgba(0,0,0,.99)');
    fade.addColorStop(.33,leaf?'rgba(0,0,0,.972)':wall?'rgba(0,0,0,.94)':player?'rgba(0,0,0,.83)':'rgba(0,0,0,.96)');
    if(leaf)fade.addColorStop(.46,'rgba(0,0,0,.91)');
    fade.addColorStop(.7,leaf?'rgba(0,0,0,.48)':'rgba(0,0,0,.29)');
  }
  fade.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=fade;c.fillRect(0,0,stamp.width,stamp.height);
  fades.set(kind,stamp);return stamp;
}
function reveal(view,c,img,k,x,y,w,h,hx,hy,density,heads=null,ridge=0,amount=1,wall=false,leaves=false,low=false){
  const [_,sx,sy,sw,sh]=k;
  const zoom=clamp(density,.88,2);
  const width=Math.ceil(w*zoom),height=Math.ceil(h*zoom);
  // Do not repaint a canvas the main context just sampled. A dense wall
  // otherwise forces a flush and texture copy for every overlapping tile.
  const stamp=view.maskSurface(width,height);
  const layer=stamp.getContext('2d');
  layer.setTransform(1,0,0,1,0,0);
  // Bilinear filtering may read a few pixels from the previous,
  // larger sprite in this reused canvas, leaving a rectangular fringe.
  layer.clearRect(0,0,width+4,height+4);
  layer.drawImage(img,sx,sy,sw,sh,0,0,width,height);
  layer.save();layer.globalCompositeOperation='destination-out';
  layer.scale(width/w,height/h);
  // Local fades move with the camera and are continuous across tile seams.
  function uncover(px,py,rx,ry,alpha,kind){
    layer.globalAlpha=alpha;
    layer.drawImage(fadeStamp(kind),px-x-rx,py-y-ry,2*rx,2*ry);
  }
  if(ridge){
    // Open the mountain pass to the skyline. A small round hole in a peak
    // makes a traveller on the valley floor look marooned halfway up it.
    uncover(hx,hy-177,255,332,ridge,'ridge');
  }
  // Include a strip of ground and the contact shadow at the feet. A
  // head-only opening makes the traveller look perched on the wall.
  if(hx!=null){
    // Several overlapping canopies would otherwise compound their tint
    // until a traveller looks like a shadow against the treetops.
    if(leaves)uncover(hx,hy-60,103,142,amount,'leaf');
    // On furniture only uncover the face and shoulders. Keep the lower
    // edge in front of the feet so the hero stays behind the object.
    else if(low)uncover(hx,hy-106,71,61,.97*amount,'player');
    else if(wall)uncover(hx,hy-54,112,149,amount,'wall');
    else uncover(hx,hy-66,87,123,amount,'player');
  }
  if(heads)for(const q of heads){
    if(low)uncover(q.px,q.py-106,71,61,q.fade,'head');
    else uncover(q.px,q.py-86,71,106,q.fade,'head');
  }
  layer.restore();c.drawImage(stamp,0,0,width,height,x,y,w,h);
}
const baseFace={73:255,74:256,75:220,30:249,66:237,52:115};
export class View{
  constructor(canvas,g,data,opt){
    Object.assign(this,data);this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});prepareShadows(this.c);
    this.g=g;this.opt=opt;this.land=new Land(this);
    this.camera=null;this.player=null;this.battle=null;this.motion=null;this.fx=null;this.hover=null;this.pointer=null;
    this.masks=[];this.maskIndex=0;this.maskPixels=0;
    this.hits=[];this.tip=null;this.dirty=true;this.pins=false;this.anim=new Map();this.mapkey='';this.stamp=-1;this.update();
  }
  maskSurface(w,h){
    const pool=this.masks,start=this.maskIndex;
    let index=-1,area=Infinity;
    for(let i=start;i<pool.length;i++){
      const v=pool[i],n=v.width*v.height;
      if(v.width>=w&&v.height>=h&&n<area){area=n;index=i}
    }
    if(index<0){
      const width=Math.ceil(w/32)*32,height=Math.ceil(h/32)*32;
      const cap=this.w<900?3e6:6e6;
      // Replace idle buffers before borrowing a single scratch surface.
      while(this.maskPixels+width*height>cap&&pool.length>start){
        const v=pool.pop();this.maskPixels-=v.width*v.height;
        v.width=v.height=1;
      }
      if(this.maskPixels+width*height>cap){
        const spare=this.spareMask??=document.createElement('canvas');
        if(spare.width<w)spare.width=width;
        if(spare.height<h)spare.height=height;
        return spare;
      }
      const v=document.createElement('canvas');
      v.width=width;v.height=height;
      this.maskPixels+=width*height;
      index=pool.push(v)-1;
    }
    const use=pool[index];pool[index]=pool[start];pool[start]=use;
    this.maskIndex++;
    return use;
  }
  get global(){return !this.battle&&this.g.sc<0}
  get size(){return this.global?480:64}
  get cave(){return this.battle?[16,17,18,25,28].includes(this.battle.field):caveSet.has(this.g.sc)}
  get island(){return this.battle?this.battle.field===31:this.g.sc===104}
  get edge(){return this.cave?'rock':this.global||this.island?'water':(this.battle?this.battle.field===0:[0,2,3,6,39].includes(this.g.sc))?'snow':'grass'}
  update(){
    const w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight;
    this.ratio=Math.max(1,Math.min(window.devicePixelRatio||1,2,2600/w,1680/h));
    this.w=w;this.h=h;
    this.shadeLayer=null;this.slowWalk=false;this.walkTime=0;this.longFrames=0;
    this.canvas.width=Math.ceil(w*this.ratio);this.canvas.height=Math.ceil(h*this.ratio);
    this.dirty=true;
  }
  read(l,x,y){
    if(this.battle)return this.battle.map[l*4096+y*64+x]||0;
    if(this.global)return this.g.world[l][y*480+x];
    const value=this.g.layer(l,x,y);
    // Holes left by a removed partition. On both sides of these cells
    // the existing timber continues, even across the open doorways.
    if(l===0&&value===70){
      if(this.g.sc===34&&((x===10&&y>=19&&y<=46)||(x===11&&y===46)))return 566*2;
      if(this.g.sc===76&&x===44&&y===41)return 565*2;
    }
    return value;
  }
  height(x,y){
    if(this.global||this.battle||x<0||y<0||x>=64||y>=64)return 0;
    // Copied outdoor maps retain a previous house's height plane. Only
    // actual floorboards/stone foundations have a lip; leave tall stair
    // flights alone. Project actors and clicks with the same corrected z.
    if(this.island)return 0;
    const h=this.g.layer(4,x,y);
    if(h<=0&&!floorGaps.has(this.g.sc))return 0;
    if(h<=4){
      const s=this.g.sc,a=this.read(0,x,y)>>1;
      // Old edits sometimes cleared the floor's height together with
      // a piece of furniture, leaving black notches on a flat floor.
      // Only project the verified continuous sections as one plane.
      if(s===0&&a===588||s===1&&a===591&&x>=4&&y>=17||
         s===3&&a===590||s===28&&(a===577||a===578)&&x<25||
         s===34&&a===566||s===54&&a===577||s===60&&a===567&&y>=12||
         s===61&&a===591||s===76&&a===565)return 4*K;
      if(h<=0||s===57&&a===515)return 0;
      if(a<105||a>=154&&a<=305||a>=336&&a<479||a>=521&&a<=530)return 0;
      if(this.g.sc===105&&a===621)return 0;
    }
    return clamp(h,0,54)*K;
  }
  // Reproject the foot as well as sprites at step height for level changes.
  floor(x,y){
    const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
    if(!u&&!v)return this.height(x,y);
    return (this.height(a,b)*(1-u)+this.height(a+1,b)*u)*(1-v)+(this.height(a,b+1)*(1-u)+this.height(a+1,b+1)*u)*v;
  }
  project(x,y,z=this.floor(x,y)){
    return {x:((x-y)*64-this.ox)*this.scale,y:((x+y)*32-z-this.oy)*this.scale};
  }
  unproject(X,Y){
    const u=(X/this.scale+this.ox)/64,v=(Y/this.scale+this.oy)/32;
    let x=Math.round((v+u)/2),y=Math.round((v-u)/2);
    if(!this.global&&!this.battle){
      let score=Infinity,ox=x,oy=y;
      for(let dx=-1;dx<=4;dx++)for(let dy=-1;dy<=4;dy++){
        const a=ox+dx,b=oy+dy;if(a<0||b<0||a>63||b>63)continue;
        const p=this.project(a,b),s=Math.abs(p.x-X)+Math.abs(p.y-Y)*2;
        if(s<=score){score=s;x=a;y=b}
      }
    }
    return {x,y};
  }
  spriteFace(code,d){return this.g.speaker(this.rawSpriteFace(code,d))}
  rawSpriteFace(code,d){
    if(relic(code,this.g.sc,d)||boatKey(code))return -1;
    const talk=this.g.db.dface[d?.[2]]??-1,extra=guestObject(code,this.g.sc,d);
    if(code<=0&&extra!=null)return extra;
    if(code===3043)return talk>0?talk:240;
    if(code===2549)return 255;if(code===4125)return 256;
    if(code===2553||code===2554||code===2555)return d?.[2]===31?223:220;
    if(code>=2501&&code<=2528)return 0;
    if(code<2500||code>=2749&&code<=2846)return -1;
    if(this.atlas['d'+code]&&code<4100&&code!==2605)return -1;
    const candidate=this.g.db.sprite[code];
    if(talk>0&&(!candidate||candidate===talk||d?.[2]>=100&&d[2]<200))return talk;
    if(candidate!=null)return candidate;
    const fallback=this.figures[code];
    if(fallback!=null)return baseFace[fallback]??(fallback<77?fallback:({77:197,78:197,79:197,80:196,105:223,106:223,107:211,108:212,109:213}[fallback]||190));
    return talk>0?talk:extra??-1;
  }
  eventInfo(id){
    const d=this.g.event(id);
    if(!d)return null;
    const code=this.anim.get(id)??(d[5]>>1),face=this.spriteFace(code,d);
    const inert=this.g.sc===12&&id===19&&d[2]===624||this.g.sc===16&&id===6&&d[2]===627||
      // 800 slides the wall aside but leaves the activation on the floor.
      this.g.sc===55&&id===19&&d[2]===800&&this.g.pass(d[9],d[10]);
    const active=d[2]>0&&!inert||d[3]>0;
    let name='',verb='查看';
    if(face>=0){
      name=this.g.who(face);verb='交谈';
    }else [name,verb]=useText(this.g.sc,id,d,code,code<=0?this.g.layer(1,d[9],d[10])>>1:0)??['','查看'];
    const paintedOnly=this.g.sc===94&&id===14&&d[2]===380&&code<=0&&this.g.layer(2,d[9],d[10])===4866;
    if(this.g.sc===63&&id===18&&d[2]===49){name='佛像';verb='查看'}
    if(paintedOnly){name='泥偶';verb='拾取'}
    const role=procession(this.g,id,code,d,face)??roomRole(this.g,id,code,d,face)??roleInScene(this.g,id,code,d,face);
    const group=ensembleRole(this.g,id,code,role,d);
    const dynamic=encounter(this.g,id,code,d,face);
    return {id,d,x:d[9],y:d[10],code,face,active,name,verb,kind:'event',paintedOnly,...role,...group,...dynamic,...duelScene(this.g,id,code,d)};
  }
  async loadGate(){
    const set=new Set();
    for(let i=3874;i<=3902;i++)set.add(this.atlas['d'+i][0]);
    await Promise.all([...set].map(page));
  }
  async load(){
    this.frame();
    const set=new Set(),faces=new Set([0]);
    for(const o of this.objects()){
      if(o.art)set.add(o.art[0]);if(o.actor!=null)faces.add(o.actor);else if(o.face!=null&&o.face>=0)faces.add(this.g.db.faces[o.face]||0);
    }
    await Promise.all([prepareArt([...faces]),...[...set].map(page)]);
    this.dirty=true;
  }
  get subject(){
    const at=this.player||this.g.s;
    return this.battle||at.walk?at:standingPoint(this.g,this.directing,at);
  }
  frame(){
    const ui=this.battle,sc=this.g.sc,w=this.w,h=this.h;
    const key=ui?'war'+ui.field:'map'+sc+'-'+this.g.terrain;
    if(key!==this.mapkey){this.land.reset();this.mapkey=key}
    const base=clamp(Math.min(w/1400,h/810),.7,1.7);
    const focus=this.camera||this.subject;
    const multi=[1.25,1,.78,.58][this.opt.zoom??1]??1;
    this.scale=ui?(ui.scale||base*.92):base*(this.global?.87:1.1)*multi;
    const x=focus.x,y=focus.y,z=focus.z??this.floor(x,y);
    const X=(x-y)*64,Y=(x+y)*32-z;
    // Dialogue is a screen-space layer. Only scripted pans and the battle camera move the world.
    const cx=ui?.cx??.5,cy=ui?.cy??.58;
    this.ox=X-w*cx/this.scale;this.oy=Y-h*cy/this.scale;
    this.lw=w/this.scale;this.lh=h/this.scale;
  }
  objects(){
    const start=this.ox-390,end=this.ox+this.lw+390,n=this.size,W=this.global,B=this.battle;
    const estates=W?worldEstates(this.g):null;
    const arr=[];let serial=0;
    const add=(key,x,y,rise,extra)=>{
      const art=this.atlas[key];if(art)arr.push({x,y,rise,art,key,sort:x+y,serial:serial++,...extra});
    };
    for(let row=Math.floor((this.oy-180)/32);row<=(this.oy+this.lh+610)/32;row++){
      let j=Math.floor(start/64);if((j+row)&1)j++;
      for(;j<=end/64;j+=2){
        const x=(row+j)/2,y=(row-j)/2;
        if(x<0||y<0||x>=n||y>=n)continue;
        const cell=y*n+x;
        if(W){
          for(const lamp of estates.lamps?.get(cell)??[])arr.push({x:lamp.x,y:lamp.y,rise:0,sort:lamp.x+lamp.y,serial:serial++,estateLantern:lamp.side});
          for(const p of estates.sprites?.get(cell)??[])add(p.key,p.x,p.y,0,{decorationScale:p.scale});
          const over=this.g.world[1][cell]>>1,building=this.g.world[2][cell]>>1;
          if(over>800&&!road(over)){
            // These are pebbles on open ground. Historically their anchors
            // occupied the exact centre of the walkable square. Fit them
            // between the two walking axes, including the beach reefs.
            const stone=over<=838||over>=846&&over<=850,reef=over>=873&&over<=893;
            if((stone||reef)&&!building&&this.g.pass(x,y)){
              const wet=this.g.water(x,y);
              const right=!this.g.world[2][cell+1]&&!this.g.world[2][cell-480]&&!this.g.world[2][cell-479]&&
                this.g.water(x+1,y)===wet&&this.g.water(x,y-1)===wet&&this.g.water(x+1,y-1)===wet;
              const key=wet?(reef?over:873+(over%9)):reef?801+(over%19):over;
              add('w'+key,x+(right?.5:-.5),y-.5,0,{decorationScale:wet?.50:.59});
            }else add('w'+over,x,y,0);
          }
          if(building>0&&building!==2500){
            const mark=this.g.symbols.get(cell),scene=visibleGate(this.g,estates.scenes.get(cell)??mark);
            const front=scene==null&&caveForeground.get(cell);
            if(front&&front.building===building){
              add(front.key,x,y,0,{building,decorationScale:front.scale});
              continue;
            }
            // Tile 1206 also decorates peaks that have no entrance.
            if(building===1206&&scene==null){
              const peak=solidSnowPeaks[Math.floor(hash(x,y)*solidSnowPeaks.length)];
              // Match the old footprint and foreground fade at every zoom.
              add(peak,x,y,0,{building,decorationScale:this.atlas.w1206[3]/this.atlas[peak][3]});
              continue;
            }
            // Two Luding variants use solid peaks even after their reveal.
            const revealed=(scene===67&&building===1205)||(scene===91&&building===1202);
            const key=revealed?'w1206':estates.replacements.get(cell)??'w'+building;
            // The substitute Luoyang city has its gate on the east wall.
            // Mirror it about the building's anchor and dock the threshold
            // at the actual western gate (221,285). Preserve the MOD grid.
            const west=scene===40&&building===1447&&key==='w1423';
            // These boulder groups overhang the centre of a legal step beside
            // their left edge. Use the same atlas anchor at a narrower scale.
            const outcrop=scene==null&&((building>=1239&&building<=1241)||building===1003||building===1004||building===1192);
            add(key,x,y,0,{building,scene,extension:mark==null&&scene===69,west,sort:west?row-1.6:row,decorationScale:outcrop?(building===1003||building===1004?.71:.79):1});
          }
          continue;
        }
        const prop=this.read(1,x,y)>>1,z=this.height(x,y);
        const counterPanel=!B&&(prop===1254||prop===1255||prop===1270||prop===1271)&&serviceRooms.has(this.g.sc);
        const index=B?-1:this.g.idAt(x,y),placed=index>=0?this.eventInfo(index):null;
        const ev=this.directing&&behindCut(this.g,this.directing,placed)?null:placed;
        // The paired stone coffin is drawn in full at its south end.
        // Keep its north end as the only physical event and item source.
        const paired=!B&&this.g.sc===18&&x===19&&y===45&&prop===2327&&
          (this.read(1,19,44)>>1)===2328&&this.g.idAt(19,44)===2&&this.g.event(2)?.[2]===229;
        const attached=ev?.active&&ev.code<=0&&ev.face<0?ev:paired?this.eventInfo(2):null;
        // A mirror, food and the clay figures have separate foreground art.
        // Pick the object seen on the furniture. Keep the entire dressing
        // table usable for the mirror, but don't let a chair leg give loot.
        const roof=B?0:this.read(2,x,y)>>1;
        // Some source layouts store a tabletop on the empty square in
        // front of its support. Keep the vertical order tied to the object.
        const porcelain=!B&&prop===1338&&this.g.sc===83&&x===8&&y===13&&(this.read(2,9,14)>>1)===2442;
        const bare=prop===1338&&!ev&&(porcelain||[2427,2434,2441,2459].includes(roof));
        // In the manor the replacement chair is lower. Place the package
        // on the seat, clear of the lintel, keeping its original action cell.
        const chair=!B&&this.g.sc===94&&x===34&&y===21&&prop===1278?.43:0;
        // Both tea tables have an integrated tea service. Several layouts
        // use only three blocked cells, leaving the back corner walkable.
        // Seat the smaller top on the three supports. Keep the table in
        // front of the legs, so feet never appear to stand on the cloth.
        const roundTable=prop===1343||prop===1380;
        // A few source action frames replace part of the object below.
        // Drawing both full HD objects creates a second trunk or cushion.
        const tuft=prop===1771&&this.g.sc===72&&ev?.id===4&&ev.code===3829&&ev.d[2]===279&&this.atlas.i211&&
          (this.read(1,x+1,y)>>1)===1772;
        const peach=prop===2365&&this.g.sc===4&&ev?.code===2366&&ev.d[2]===248&&this.atlas.i15;
        const goTable=prop===1773&&!B&&this.g.sc===53&&x===15&&y===29;
        const chest=prop===1400&&this.g.sc===92&&ev?.id===17&&[1303,1304].includes(ev.code);
        const threeLegged=roundTable&&x>0&&y>0&&this.read(1,x-1,y-1)===0;
        const onFurniture=attached&&(
          roof===2433&&prop===1278&&attached.d[2]===380||
          roof===2435&&prop===1269&&attached.d[2]===26||
          roof===2437&&prop===2171&&attached.d[2]===71||
          roof===2473&&prop===2177&&attached.d[2]===699);
        // The island and its battlefield use a solid ring of 1,596
        // identical impassable scenery cells as an off-map boundary.
        // A desk is one top with a leg at each end. The old left,
        // centre and right pieces project differently from the HD top.
        const table=!B&&prop>=1463&&prop<=1465;
        if(!B&&prop===1334){
          // The long table is a single HD sprite. Guangming Peak marks
          // BOTH middle squares with the same source section. A second
          // full table used to reach into the aisle by Xiao Zhao.
          if(x+1===n||(this.read(1,x+1,y)>>1)!==1334){
            const narrow=(this.read(1,x,y-1)>>1)!==1331;
            add('s1334',x,y,z-(narrow?20:0),{prop,offset:narrow?-3:32,
              decorationScale:narrow?.90:1,wideDesk:true,sort:row-(narrow?.5:1.05)});
          }
        }else if(table){
          if(prop===1464&&x>0&&(this.read(1,x-1,y)>>1)===1463){
            const extra=x+1<n&&(this.read(1,x+1,y)>>1)===1464;
            const center=x+(extra?.5:0);
            arr.push({x:center,y,rise:z,sort:center+y+.012,serial:serial++,instrument:true,
              plain:roof!==2479,extra,ev:ev?.active?ev:null});
          }
        }else if(bare){
          arr.push({x,y,rise:z,sort:row,serial:serial++,sideTable:true});
          if(porcelain)add('s2442',x,y,z+62,{roof:2442,sort:row+.01});
        }else if(goTable){
          arr.push({x,y,rise:z,sort:row-.1,serial:serial++,goTable:true});
        }else if(peach){
          add('s2365',x,y,z,{prop,ev});
          for(const [dx,dy,size] of [[-108,231,.055],[-81,216,.048],[-40,298,.052],[22,232,.057],[-114,334,.053]]){
            add('i15',x+dx/128,y-dx/128,z+dy+12,{sort:row+.005,decorationScale:size});
          }
        }else if(!chest&&prop>0&&prop!==7500&&!(prop===2290&&this.island)){
          if(rock(prop)){
            if(attached)arr.push({x,y,rise:z,sort:row+.021,serial:serial++,ev:attached,rockHit:true});
            const blank=this.land.rockfaces?.empty;
            const south=x<63&&!blank?.[cell+1]&&!rock(this.read(1,x+1,y)>>1),west=y<63&&!blank?.[cell+64]&&!rock(this.read(1,x,y+1)>>1);
            if(!attached&&(south||west)&&hash(x,y)>.22)add('s'+prop,x+(south?.41:0),y+(west?.41:0),z);
          }else if(!B&&!attached&&prop===1144&&this.g.sc===95){
            // The thick pond-side reeds mark a solid boundary, including
            // where the stepping path narrows. Keep it legible from afar.
            add('s1144',x,y,z,{prop,decorationScale:1.43+hash(x,y)*.27});
            if(hash(x,y,7)>.25)add('s1144',x+.32,y-.19,z-2,{decorationScale:1.08,mirror:true});
          }else if(!B&&!attached&&(prop===1535||prop===1542||prop===1536)){
            // Hinges belong at the ends of the fence. The original leaves
            // turn into the yard. One right leaf spans two map records.
            const right=prop===1536;
            if(right&&!(y>0&&(this.read(1,x,y-1)>>1)===1537)){
              // With no adjoining leaf tile, this cell must stay clear on the inside.
              add('s1527',x,y,z,{prop,gateLeaf:true});
            }else add('s1535',x,y,z+(right?0:32),{prop,gateLeaf:true,offset:right?64:0,mirror:true,sort:row+(right?0:-1)});
          }else if(!B&&!attached&&prop===1537&&y+1<n&&(this.read(1,x,y+1)>>1)===1536){
            // Already part of the adjacent open gate.
          }else if(!B&&(prop>=1460&&prop<=1462||prop>=1468&&prop<=1470)){
            // Table ends include a board drawn through the top in the legacy
            // atlas. Cap the uprights with the corresponding continuous top.
            const along=prop>=1468,top=along?1469:1461;
            const end=prop===1469&&!(x+1<n&&[1469,1470].includes(this.read(1,x+1,y)>>1))?1470:prop;
            if(prop===1460&&!(y>0&&[1461,1462].includes(this.read(1,x,y-1)>>1)))add('s1462',x,y,z,{prop});
            if(end!==top)add('s'+end,x,y,z,{prop});
            add('s'+top,x,y,z,{prop,ev:attached,cap:true});
          }else if(!B&&(prop===2032||prop===2033)){
            // The original post carries the short half of an open door.
            // Our HD leaf is already full width. Keep the post, not the
            // extra unattached rods that would float between it and the hinge.
            const key='s'+prop,art=this.atlas[key].slice();
            const cut=art[3]-110;
            if(prop===2033){art[1]+=cut;art[5]-=cut}
            art[3]-=cut;
            add(key,x,y,z,{prop,art,ev:attached});
          }else if(!B&&((prop===1847&&y+1<n&&(this.read(1,x,y+1)>>1)===2032)||
                        (prop===1848&&x+1<n&&(this.read(1,x+1,y)>>1)===2033))){
            const sign=prop===1847?-1:1;
            add('s'+prop,x,y,z-15,{prop,offset:sign*30,sort:row+.47,ev:attached});
          }else if(prop===1771&&x+1<n&&(this.read(1,x+1,y)>>1)===1772){
            // Unlike the jade bed in the Tomb, these cots run east along
            // increasing x. The source places the head on the second cell.
            // The legacy tuft includes a whole cushion. Draw the item itself
            // on the pillow and give the bed its original search action.
            add('s1771',x,y,z-32,{prop,seatFurniture:true,mirror:true,sort:row+1,ev:tuft?ev:attached});
            if(tuft)add('i211',x+.028,y-.028,z+47,{decorationScale:.065,seatFurniture:true,sort:row+1.01});
          }else if(prop===1773){
            // The two-cell stone tables have an open diagonal on the near side.
            add('s1773',x,y,z+18,{prop,seatFurniture:true,decorationScale:.78,ev:attached});
          }else if(prop>2500){
            // The two outer pieces of the final portal are already present
            // on d4016. Keep their blocked squares but do not repaint them.
            const face=this.spriteFace(prop);
            if(!B&&this.island&&prop===4026)continue;
            if(face>=0)arr.push({x,y,rise:z,sort:row,face,actor:B?undefined:silentBody(this.g.sc,prop,x,y),serial:serial++});
            else add('d'+prop,x,y,z);
          }else if((prop!==1143&&prop!==1144||hash(x,y)<.39||attached)&&!(this.cave&&prop>=2204&&prop<=2219)){
            const key=!B&&!Object.hasOwn(this.g.s.tiles,this.g.sc*24576+4096+cell)&&this.corners[this.g.sc*4096+cell]||'s'+prop;
            add(key,x+chair,y-chair,z+(threeLegged?-21:0),{prop,counterPanel,seatFurniture:!!chair||roundTable,
              decorationScale:threeLegged?.8:1,ev:onFurniture&&roof!==2473?null:attached});
          }
        }
        if(!B){
          // The HD stone gate has both posts in the centre image. Its two
          // side events stay solid, without drawing a second pair of posts.
          // In the Ming tunnel the original only clears the collision bit,
          // so old saves also need to display the end frame of the opening.
          if(this.island&&ev?.id===2&&ev.code===4006&&!ev.active)continue;
          if(ev?.id===3&&ev.code>=3874&&ev.code<=3902){
            const gate=ev.d[0]===0?3902:ev.code;
            add('d'+gate,x,y,z,{ev,gate:true});
          }else if(ev&&!ev.active&&(ev.id===2&&(ev.code===3845||ev.code===3873)||
                   ev.id===4&&(ev.code===3903||ev.code===3931))){
            // Covered by the gate above.
          }else if(ev?.fragment){
            const side=roomTarget(this,ev);
            if(side?.active)arr.push({x,y,rise:z,sort:row-.09,serial:serial++,ev:side,sideHit:true});
          }else if(ev&&!tuft&&!peach&&!(ev.code===prop&&prop>=2204&&prop<=2219&&this.cave&&!ev.active)){
            const shape=relic(ev.code,this.g.sc,ev.d),boat=boatKey(ev.code);
            if(shape)arr.push({x,y,rise:z,shape,sort:row+(shape==='seal'?-.01:.01),serial:serial++,ev});
            else if(boat)add(boat,x,y,z,{ev});
            else if(ev.seat){
              const {ax,ay,side}=ev.seat;
              const target=roomTarget(this,ev);
              if(side){
                // The visible table top is drawn by its front quadrant. Seat
                // the two diners on the far benches, looking toward each other.
                arr.push({x:ax+.22+side*.34,y:ay+.22-side*.34,rise:z,face:ev.face,actor:ev.actor,sort:ax+ay+.44,serial:serial++,slot:ev.id,ev:target,seat:side,ax,ay});
              }else if(ev.active){
                arr.push({x,y,rise:z,sort:row-.05,serial:serial++,ev,tableSlice:true});
              }
            }
            else if(ev.face>=0||ev.actor!=null){
              // The stock sprite is a shopkeeper AND a section of counter. Keep
              // the event on the solid counter cell, and stage the figure behind it.
              const counter=prop===1254&&(ev.code>=2553&&ev.code<=2555||ev.code===2605);
              // The full HD armchair occupies a different part of its pair
              // than the interactive tile. Draw the standing person in front
              // of both pieces, with their feet on the floor, not on the seat.
              const floor=prop===1378?[-56,46,1.11]:[1339,1337,1250].includes(prop)?[0,32,1.1]:prop===1768?[0,28,.91]:prop===1327?[37,34,1.15]:prop===1375?[56,46,1.08]:null;
              const desk=prop===1464&&ev.code>=2905&&ev.code<=2917;
              const depth=counter?-1.06:desk?-.03:(floor?.[2]??.015);
              arr.push({x,y,rise:z,face:ev.face,actor:ev.actor,sort:row+depth,serial:serial++,slot:ev.id,ev:roomTarget(this,ev),counter,floor,desk,armrest:prop===1327});
            }
            else if(this.g.sc===55&&index===5&&ev.code===2883){
              // The brush, paper and seated scribe were drawn across
              // three map cells. Place his sleeve on the far desk edge
              // and give his head the same action as his manuscript.
              const sheet=this.eventInfo(6);
              const writer=!ev.active&&sheet?.active&&sheet.code===2884?sheet:ev;
              add('d2883',x,y,z+34,{offset:-10,sort:row-.97,ev:writer});
            }
            else if(this.g.sc===50&&index===8&&prop===1850&&ev.code>=2620&&ev.code<=2628){
              // The incense holder belongs on top of the cupboard.
              add('d'+ev.code,x,y,z+141,{decorationScale:.70,sort:row+.02});
            }
            else if(this.g.sc===55&&index===4&&ev.code===2326&&ev.d[2]===799&&this.atlas.i22){
              // The isolated lid on the generic vat read as a second pickup.
              // Keep the pear-wine jar away from the right-hand partition.
              add('i22',x-.065,y+.065,z+54,{ev,decorationScale:.153});
            }
            else if(ev.code>0)add((ev.code<2501?'s':'d')+ev.code,x,y,z,{ev});
          }
          // The HD dining table already includes its dishes. Legacy food and
          // kettle overlays float a full tile above the new tabletop.
          if(prop===1267&&ev?.seat&&!roof)add('s2429',x,y,z+95,{roof:2429});
          // The old ceiling layer stores wall torches on their anchor
          // cells. Cave walls change height, so attach them in relief().
          const sconce=this.cave&&prop>=2204&&prop<=2219&&(roof===2448||roof===2449);
          if(roof>0&&!sconce&&!(table&&(roof===2479||roof===2480))&&!((prop===1231||prop===1267||roundTable)&&[2427,2429,2430].includes(roof))){
            // Do not reveal spare service sets, a duplicate tray, a book or
            // wall panels in a clear aisle when its foreground wall fades.
            // Retain independent floor art, cobwebs and every event target.
            if(!prop&&index<0&&(
              roof===2458&&this.g.sc===16&&x===47&&y===11||
              roof===777&&this.g.sc===49||roof===2403&&this.g.sc===69||
              roof===2424&&this.g.sc===54||roof===2429&&this.g.sc===60||
              roof===2433&&this.g.sc===94||roof===2437&&this.g.sc===32||
              roof===2442&&this.g.sc===83))continue;
            if(roof===2461&&shrines.has(this.g.sc)){
              // Three old pieces make up one icon. Never suspend the lotus
              // over the front corner, or let one tile cut through it.
              const [cx,cy]=shrines.get(this.g.sc),altar=this.floor(cx,cy);
              const pick=this.g.sc===63?this.eventInfo(18):null;
              add('s2461',cx,cy,altar+115,{roof,ev:pick?.d?.[2]===49?pick:null,sort:cx+cy+1.55});
            }else if(!prop&&index<0&&roof===2431){
              // Pails belong at the wall, outside the middle of the path.
              add('s2431',x-.48,y+.15,z,{roof,decorationScale:.74});
            }else if(bare){
              add('s'+roof,x,y,z+62,{roof,sort:row+.01});
            }else if(prop===1265&&index<0&&(roof===2429||roof===2442)&&
                x<63&&y<63&&(this.read(1,x+1,y+1)>>1)===1267){
              // Only the near corner draws the full four-tile table.
              add('s'+roof,x+1,y+1,this.height(x+1,y+1)+95,{roof,sort:row+2.01});
            }else if(prop===1229&&index<0&&x<63&&y<63&&(this.read(1,x+1,y+1)>>1)===1231){
              // This tabletop already includes the dishes.
            }else if(prop===1254&&roof===2426&&this.g.sc===54&&x===19&&y===28){
              // The pot used to sit over an empty tile in Juxian Manor.
              add('s2424',x-.15,y+.15,z+89,{roof:2424,decorationScale:.77,sort:row+.01});
              add('s2426',x+.185,y-.185,z+80,{roof,sort:row+.02});
            }else if(roof===3528&&this.g.sc===95){
              arr.push({x,y,rise:z,sort:row+.015,serial:serial++,pondLamp:true});
            }else if(chair&&attached?.paintedOnly&&this.atlas.i72){
              add('i72',x+chair,y-chair,27*K,{roof,ev:attached,seatFurniture:true,decorationScale:.098});
            }else{
              const level=chair&&roof===2433?17:Math.max(0,this.read(5,x,y));
              add((roof>2500?'d':'s')+roof,x+chair,y-chair,level*K-(counterPanel?panelCut*K/6:0),{roof,ev:attached&&(onFurniture||!prop||!this.atlas['s'+prop])?attached:null});
            }
          }
        }
      }
    }
    if(B){
      for(const u of B.units)if(u.hp>0||u.hurt){
        const p=u.anim||u;
        arr.push({x:p.x,y:p.y,sort:p.x+p.y+.03,serial:serial++,unit:u,actor:u.actor,face:this.g.roleFace(u.i),rise:0});
      }
    }else{
      const p=this.subject;
      const boat=W&&this.g.water(Math.round(p.x),Math.round(p.y));
      if(boat)add('w'+(3715+(p.walkFace??this.g.s.dir)*4+(Math.floor(now()/178)%4)),p.x,p.y,0,{hero:true});
      else{
        let depth=p.x+p.y+.02;
        // A desk covers several squares. Draw its near and far aisles
        // in the right order even when the walker's row crosses the
        // centre row of the sprite. Keep the outside end passages open.
        if(!W)for(const a of arr)if(a.instrument||a.wideDesk||a.prop===1317){
          const center=a.x-(a.wideDesk?.5:0),width=a.extra||a.wideDesk?2.3:1.8;
          if(Math.abs(p.x-center)>=width)continue;
          if(p.y>a.y)depth=Math.max(depth,a.sort+.01);
          if(p.y<a.y)depth=Math.min(depth,a.sort-.01);
        }
        arr.push({x:p.x,y:p.y,sort:depth,serial:serial++,hero:true,face:0,rise:this.floor(p.x,p.y)});
      }
    }
    arr.sort((a,b)=>a.sort-b.sort||a.serial-b.serial);return arr;
  }

  // Most hardware-backed canvases can paint the vignette directly. If a
  // walking sequence repeatedly misses the 30 Hz budget, keep the exact
  // same gradient as one native-resolution transparent layer for motion.
  vignette(c,r,time){
    const moving=this.player?.walk&&!this.talk&&!this.battle&&!this.directing&&!this.camera;
    if(!moving){this.walkTime=0;this.longFrames=0}
    else{
      // The first sample starts the clock. Count only actual frame gaps.
      const dt=this.walkTime>0?time-this.walkTime:0;
      this.walkTime=time;
      this.longFrames=dt>=30&&dt<=180?(this.longFrames||0)+1:0;
      if(this.longFrames>=3)this.slowWalk=true;
    }
    const width=this.canvas.width,height=this.canvas.height;
    const cache=moving&&this.slowWalk&&width*height<=4400000;
    const paint=ctx=>{
      const gradient=ctx.createRadialGradient(this.w*.5,this.h*.49,this.h*.25,this.w*.5,this.h*.5,Math.hypot(this.w,this.h)*.52);
      gradient.addColorStop(0,'#12100d00');gradient.addColorStop(.67,'#18100b0c');gradient.addColorStop(1,this.cave?'#101215ae':'#091c2072');
      ctx.fillStyle=gradient;ctx.fillRect(0,0,this.w,this.h);
    };
    if(!cache)return paint(c);
    if(!this.shadeLayer||this.shadeCave!==this.cave){
      const layer=document.createElement('canvas');
      layer.width=width;layer.height=height;
      const target=layer.getContext('2d',{willReadFrequently:true});
      if(!target)return paint(c);
      target.setTransform(r,0,0,r,0,0);paint(target);
      this.shadeLayer=layer;this.shadeCave=this.cave;
    }
    c.setTransform(1,0,0,1,0,0);c.drawImage(this.shadeLayer,0,0);c.setTransform(r,0,0,r,0,0);
  }
  draw(nowTime=now()){
    this.maskIndex=0;
    this.frame();const c=this.c,r=this.ratio,z=this.scale,u=z*r;
    c.setTransform(u,0,0,u,-this.ox*u,-this.oy*u);c.imageSmoothingEnabled=true;
    this.land.paint(c,this.ox-1,this.oy-1,this.lw+2,this.lh+2);
    this.hits=[];const W=this.global,B=this.battle,g=this.g;
    const avoid=this.labelFaces=!W&&!B&&!this.talk&&(this.tip||this.hover)?[]:null;
    const protect=(x,y,size)=>avoid?.push([(x-this.ox)*z,(y-this.oy-size*.82)*z,Math.max(12,size*.21*z)]);
    if(B)B.grid?.(c,this,nowTime);
    const hero=this.subject,H=(hero.x-hero.y)*64,V=(hero.x+hero.y)*32-this.floor(hero.x,hero.y);
    const list=this.objects();
    // Keep foreground scenery out of the way through the last hurt frame,
    // including the short recoil after a lethal strike.
    const friends=B?B.units.filter(a=>a.hp>0||a.hurt).map(a=>a.anim||a).map(a=>[(a.x-a.y)*64,(a.x+a.y)*32,a.x+a.y]):[[H,V,hero.x+hero.y]];
    // The original low sprites cleared many foreground trees, door posts and
    // flags. Reveal only the upper body of nearby people. A distant room and
    // intentional furniture (benches, counters, instruments) stay intact.
    const nearby=[];
    let clearance=0;
    if(!B&&!W){
      const centre=this.camera||hero;
      for(const a of list){
        // Keep the traveller on their own side of a projecting bench or
        // armrest. Blend within the tile as a step approaches or leaves it.
        if(g.sc===94&&a.prop===1278&&a.x>34&&a.x<35&&a.y>20&&a.y<21){
          // One narrow square behind the chair. Keep the face just to the
          // right of the backrest while preserving the seat's pick area.
          clearance+=28*Math.max(0,1-Math.abs(hero.x-34)-Math.abs(hero.y-20));
        }
        if(a.seat||a.armrest){
          const x=a.seat?a.ax-(a.seat<0?1:0):a.x+1;
          const y=a.seat?a.ay-(a.seat>0?1:0):a.y+1;
          const t=Math.max(0,1-Math.abs(x-hero.x)-Math.abs(y-hero.y));
          clearance+=(a.seat?a.seat*29:-18)*t;
        }
        if(a.hero||a.actor==null&&!(a.face>=0)||a.counter||a.floor||a.desk||a.seat)continue;
        const d=Math.abs(a.x-centre.x)+Math.abs(a.y-centre.y);
        const hot=a.ev?.active&&this.hover?.kind==='event'&&this.hover.id===a.ev.id;
        if(d>=7&&!hot)continue;
        nearby.push({px:(a.x-a.y)*64,py:(a.x+a.y)*32-a.rise,sort:a.sort,fade:hot?1:clamp((7-d)/3,0,1)});
      }
    }
    const turns=!B&&!W&&this.talk&&!hero.walk?dialogueGaze(g,this.exchange,list,clearance):null;
    const labels=[];
    const walkCells=B?.manual&&!B.action?B.nodes.map(t=>[(t.x-t.y)*64,(t.x+t.y)*32,t.x+t.y]):[];
    if(!B&&this.pointer&&!this.talk){
      const m=this.pointer,X=(m.x-m.y)*64,Y=(m.x+m.y)*32-this.height(m.x,m.y);
      c.beginPath();c.ellipse(X,Y,26+Math.sin(nowTime*.006)*3,12,0,0,Math.PI*2);c.fillStyle='#ffc86745';c.fill();
      c.strokeStyle='#fff1b6';c.lineWidth=2.2/z;c.stroke();
    }
    const live=new Set();
    for(const o of list){
      const {x,y,rise,face,ev,unit,art}=o,X=(x-y)*64+(o.offset||0),Y=(x+y)*32-rise;
      if(o.rockHit){
        this.hit(ev,X-45,Y-61,90,78);
        if(this.hover?.kind==='event'&&this.hover.id===ev.id)labels.push([ev,X,Y-84]);
        continue;
      }
      if(o.instrument){
        paintQin(c,X,Y,o.plain,o.extra);
        if(ev?.active){
          // Three overlapping strips follow the diagonal of the instrument.
          for(const u of [-74,0,74])this.hit(ev,X+u-47,Y+u*.5-106,94,103);
        }
        continue;
      }
      if(o.sideHit){
        this.hit(ev,X-38,Y-100,76,118);
        if(this.hover?.kind==='event'&&this.hover.id===ev.id)labels.push([ev,X,Y-151]);
        continue;
      }
      if(o.tableSlice){
        const ay=ev.seat.slot===0?Y-40:Y-83;
        this.hit(ev,X-39,ay,78,54);
        if(this.hover?.kind==='event'&&this.hover.id===ev.id)labels.push([ev,X,ay-85]);
        continue;
      }
      if(o.pondLamp){pondLantern(c,X,Y);continue}
      if(o.sideTable){sideTable(c,X,Y);continue}
      if(o.goTable){
        paintGoTable(c,X+38,Y);
        const host=this.eventInfo(0);
        if(host?.active&&host.d[2]===599&&host.code===3170)
          this.hit(host,X-17,Y-89,110,57,true);
        continue;
      }
      if(o.estateLantern){paintEstateLantern(c,X,Y,o.estateLantern);continue}
      if(o.shape){
        const hot=this.hover?.kind==='event'&&this.hover.id===ev.id;
        // On the west bank at Mingxia the boulder pins his legs.
        // Set the body along the dry bank rather than across the waterline.
        const pinned=g.sc===98&&ev.code===2577&&x===13&&y===41;
        if(pinned){c.save();c.translate(X,Y-9);c.rotate(.68)}
        const [dx,dy,w,h]=paintRelic(c,o.shape,ev.code,pinned?0:X,pinned?0:Y,hot,nowTime);
        if(pinned)c.restore();
        if(ev.active){
          if(o.shape==='seal')this.hit(ev,X-64,Y-35,128,64,true);
          else this.hit(ev,X+dx,Y+dy,w,h);
          if(hot&&o.shape!=='seal')labels.push([ev,X,Y+dy-6]);
        }
        continue;
      }
      if(!B&&!W&&!ev&&o.prop>=2162&&o.prop<=2169){
        balustrade(c,X,Y,o.prop);continue;
      }
      if(art){
        const panel=o.counterPanel&&roleSheet.has(art[0])?serviceCounter(roleSheet.get(art[0]),art):null;
        const sprite=panel?.art??art;
        const [k,sx,sy,w,h,ax,ay,den,mat,base]=sprite,ratio=K/den*(o.prop===1466?.71:(o.decorationScale??1));
        const flipped=o.west||o.mirror;
        const ix=X-(o.west?409:o.mirror?w-ax:ax)*ratio,iy=Y+((o.west?3.7:8.5)+(base||-5))*K-ay*ratio,ww=w*ratio,hh=h*ratio;
        // objects() includes a narrow margin. Give its incoming pages a
        // chance to decode before the first visible pixel crosses the edge.
        live.add(k);const img=panel?.img??roleSheet.get(k);
        if(!img){streamPage(this,k);continue}
        if(ix+ww<this.ox-2||ix>this.ox+this.lw+2||iy+hh<this.oy-2||iy>this.oy+this.lh+2)continue;
        if(!W&&!B&&g.sc===25&&o.prop>=2351&&o.prop<=2364){
          const {stamp,rect}=bookStandard(img,art);
          if(x+y>hero.x+hero.y+.02&&Math.abs(H-X)<137&&V>Y-183&&V<Y+214)
            reveal(this,c,stamp,rect,X-56,Y-210,112,242,H,V,u);
          else c.drawImage(stamp,X-56,Y-210,112,242);
          // The character belongs to the adjacent lectern. Click either
          // part of its face to reach the same original offer interaction.
          const shelf=this.eventInfo(g.idAt(x,y+1));
          if(shelf?.active&&shelf.code===2331&&shelf.d[3]>=929&&shelf.d[3]<=942){
            for(const offset of [-24,-4,16])this.hit(shelf,X+offset-10,Y-164+offset/2,20,97);
            if(this.hover?.kind==='event'&&this.hover.id===shelf.id)labels.push([shelf,X,Y-211]);
          }
          continue;
        }
        const furniture=!B&&!W&&(o.seatFurniture||o.prop===1231||o.prop===1267||o.prop===1254);
        // The two halves of a long wall (notably a moon gate) may be
        // anchored three rows apart. Sample the wall at the walker, so
        // the reveal does not stop at the vertical join between panels.
        const slope=!B&&!W&&mat===3&&o.prop&&!o.gateLeaf&&hh>108?art[10]*2:0;
        // Keep low foreground furniture over the feet. A hole in a stool
        // or mattress reads as a character standing on top of it.
        const amount=o.gateLeaf||o.prop===1527 ?
          .54+.38*ease(clamp(1-Math.abs(H-X)/49,0,1)):
          !W&&!B&&mat===4?ease(clamp((V-iy-77)/26,0,1)):1;
        const leaves=!W&&!B&&mat===2;
        const rx=slope?112:leaves?103:87,upper=slope?203:leaves?202:189,lower=slope?95:leaves?82:57;
        const fade=!o.hero&&!furniture&&amount>0&&hh>47&&friends.some(([px,py,z0])=>(
          (o.west||o.gateLeaf||o.wideDesk?o.sort:x+y)>z0+.02||slope&&x+y+slope*(px-X)/64>z0-.6)&&(B?
          px>ix-43&&px<ix+ww+43&&py-114<iy+hh&&py>iy+4:
          px>ix-rx&&px<ix+ww+rx&&py-upper<iy+hh&&py+lower>iy));
        const covers=!fade&&hh>43&&walkCells.some(([px,py,depth])=>x+y>depth&&px+32>ix&&px-32<ix+ww&&py+14>iy&&py-14<iy+hh);
        if(B&&(fade||covers))c.globalAlpha=fade?(mat===2?.22:.15):.38;
        const ridge=W&&mat===13&&Y>V&&H>ix-255&&H<ix+ww+255&&V>iy-155&&V<iy+hh+509?
          ease(clamp((Y-V)/105,0,1))*ease(clamp(Math.min(H-ix+255,ix+ww+255-H)/163,0,1)):0;
        if(W&&[2,4,13].includes(mat))shade(c,X,Y,ww*.39,ww*.12,.35);
        if(!W&&!B&&o.key==='i22')shade(c,X,Y+52,ww*.32,ww*.09,.29);
        if(flipped){c.save();c.translate(ix*2+ww,0);c.scale(-1,1)}
        let heads;
        if(nearby.length&&!furniture&&hh>58){
          for(const a of nearby){
            if(a.sort>=o.sort&&(!slope||x+y+slope*(a.px-X)/64<=a.sort-.6))continue;
            if(a.px<ix-71||a.px>ix+ww+71||a.py-192>=iy+hh||a.py+20<=iy)continue;
            (heads??=[]).push(a);
          }
        }
        const hull=!W&&!B&&g.sc===52&&ev&&boatKey(ev.code)?mooredFerry(o.key,img,art):null;
        const source=hull?.img??img,clip=hull?.art??sprite;
        if((fade||heads||ridge)&&!B){
          const joined=slope&&joinWall(c,list,o,X,this.ox,u,slope);
          reveal(this,c,source,clip,ix-.45,iy-.26,ww+.9,hh+.52,(fade||ridge)?(flipped?ix*2+ww-H:H):null,V,u,heads,ridge,amount,!!slope,leaves,!W&&mat===4&&!(o.prop>=1207&&o.prop<=1209));
          if(joined)c.restore();
        }
        else c.drawImage(source,clip[1],clip[2],w,h,ix-.45,iy-.26,ww+.9,hh+.52);
        if(flipped)c.restore();
        c.globalAlpha=1;
        if(o.key==='d2883')protect(ix+ww*.59,iy+hh*.27+82,100);
        if(o.scene!=null){
          const id=o.scene,known=g.s.seen.includes(id);
          const obj={id,x,y,kind:'gate',name:g.db.place[id],verb:g.canEnter(id)?'进入':'查看',known};
          this.hit(obj,ix-.45,iy-.26,ww+.9,hh+.52,false,art,o.west);
          if(!o.extension&&(this.pins||this.hover?.kind==='gate'&&this.hover.id===id||manhattan(o,g.s)<3))labels.push([obj,X,iy-8]);
        }
        if(ev?.active){
          this.hit(ev,ix-.45,iy-.26,ww+.9,hh+.52,false,art,!!o.mirror);
          if(this.hover?.kind==='event'&&this.hover.id===ev.id&&!(g.sc===25&&ev.code===2331)&&!(g.sc===63&&ev.id===18&&!o.roof))labels.push([ev,X,g.sc===55&&ev.id===6?Math.min(iy-6,Y-178):iy-6]);
        }
        continue;
      }
      if(o.actor==null&&(face==null||face<0))continue;
      const id=o.actor??g.db.faces[face]??91;
      const heroSize=W?98:134;
      let frame=0,pose='idle',dir=[1,0],scale=heroSize;
      if(o.hero){
        pose=hero.walk?'walk':hero.pose??'idle';frame=hero.frame??0;dir=hero.walk&&hero.dir||DIR[g.s.dir]||[1,0];
      }else if(unit){
        if(unit.moveFade!=null){c.save();c.globalAlpha*=unit.moveFade}
        pose=unit.pose||'idle';frame=unit.frame||0;dir=unit.dir||[unit.ally?1:-1,0];scale=118;
        c.beginPath();c.ellipse(X,Y,39,17,0,0,Math.PI*2);
        c.fillStyle=unit.ally?'#104742b0':'#6d1c15c0';c.fill();c.strokeStyle=B.actor===unit?'#ffe085':unit.ally?'#54edd4':'#fb7250';c.lineWidth=4;c.stroke();
      }else{
        dir=H+clearance<X+(o.floor?.[0]??0)?[-1,0]:[1,0];
        // The two formations on the final island face each other.
        if(g.sc===104&&ev?.code>=3627&&ev.code<=3630)dir=[0,-1];
        if(g.sc===104&&!ev&&y<=18&&x>=22&&x<=32)dir=[0,1];
        if(g.sc===17&&ev?.code===3389)dir=[0,1];
        if(ev?.uniform)scale*=.955+((ev.id*7+g.sc)%10)*.01;
        if(g.sc===7&&ev?.code===3098)dir=[1,0];
        if(g.sc===7&&ev?.code===3105)dir=[0,1];
        if(ev&&this.anim.has(ev.id))pose='attack';
      }
      const turn=pose==='idle'?turns?.get(o):null;
      if(turn)dir=turn.dir;
      if(o.seat){
        // The hunched elder's head and shoulders sit 22 px lower in the
        // supplied standing sheet. Give him the same eyeline as his peer.
        const foot=Y-6-(id===108?22:0);
        // Only the upper part of this standing sheet is the seated diner.
        // The table has its own benches. Feet on top of them look like a
        // second, standing customer when the player passes behind the table.
        c.save();c.beginPath();c.rect(X-96,foot-scale-35,192,scale-3);c.clip();
        protect(X,foot,scale);
        drawActor(c,X,foot,{id,dir:turn?.dir??(o.seat<0?[1,0]:[0,1]),pose,frame,shadow:false},scale);
        c.restore();
        if(ev?.active){
          this.hit(ev,X-36,foot-scale-3,72,scale-27);
          if(this.hover?.kind==='event'&&this.hover.id===ev.id)labels.push([ev,X,foot-scale-9]);
        }
        continue;
      }
      if(o.counter){
        // Stand to the left of the register, between two walk axes.
        // The player's path and camera remain a straight line on either side.
        const handX=X-32,foot=Y-28;
        protect(handX,foot,scale);
        drawActor(c,handX,foot,{id,dir:turn?.dir??[0,1],pose,frame,shadow:false},scale);
        if(ev?.active){
          // Aiming at either the clerk or the strip of counter below works.
          this.hit(ev,handX-35,foot-scale-3,70,94);
          this.hit(ev,X-44,Y-98,104,107);
          if(this.hover?.kind==='event'&&this.hover.id===ev.id)labels.push([ev,handX,foot-scale-15]);
        }
        continue;
      }
      const bx=X+(o.hero?clearance:(o.floor?.[0]??(o.desk?24:0))),by=Y+(o.floor?.[1]??(o.desk?-37:3));
      protect(bx,by,scale);
      const kick=unit?.hurt&&B?.reaction?.(unit);
      drawActor(c,bx+(kick?.x||0),by+(kick?.y||0),{id,dir,pose,frame,borrowed:turn?.borrowed,battle:!!unit,weapon:unit?.weapon,progress:unit?.progress,shadow:!o.desk,alpha:kick?.fade},scale);
      if(ev?.active){
        this.hit(ev,bx-42,by-scale-7,84,scale+18);
        if(this.hover?.kind==='event'&&this.hover.id===ev.id&&!this.talk)labels.push([ev,bx,by-scale-13]);
      }
      if(unit?.moveFade!=null)c.restore();
      if(unit)this.hit({kind:'unit',x:unit.x,y:unit.y,unit},X-38,Y-scale,76,scale+18);
    }
    if(!B&&!this.talk&&!W){
      for(const p of g.ports()){
        if(g.sc===13&&p.x===8&&p.y===37&&!g.pass(9,37))continue;
        if(p.x<0||p.y<0||p.x>63||p.y>63||!g.pass(p.x,p.y))continue;
        const X=(p.x-p.y)*64,Y=(p.x+p.y)*32-this.height(p.x,p.y);
        const node={...p,kind:'exit',name:p.to<0?'离开':g.db.place[p.to],verb:p.to<0?'离开':'前往'};
        this.hit(node,X-59,Y-24,118,49);
        const phase=Math.sin(nowTime*.004)*3;
        c.save();c.translate(X,Y+phase);c.strokeStyle='#ffe89b';c.shadowColor='#18110b';c.shadowBlur=6;c.lineJoin='round';c.lineWidth=4/z;
        for(const k of [-8,1]){c.beginPath();c.moveTo(-13,k);c.lineTo(0,k+6);c.lineTo(13,k);c.stroke()}
        c.restore();
        const ports=g.ports();
        if(!ports.some(q=>q.to===p.to&&((q.x===p.x-1&&q.y===p.y)||(q.y===p.y-1&&q.x===p.x))))labels.push([node,X,Y-23]);
      }
    }
    if(B)B.over?.(c,this,nowTime);
    c.setTransform(r,0,0,r,0,0);
    this.vignette(c,r,nowTime);
    if(this.talk||B)return;
    // A prop and the item resting on it can both be clickable. Keep both
    // hit areas but put one name above the topmost visible part of the event.
    let eventLabels;
    for(const [ev,X,Y]of labels){
      if(this.tip&&ev.id===this.tip.id&&ev.kind===this.tip.kind)continue;
      const x=(X-this.ox)*z,y=(Y-this.oy)*z;
      if(ev.kind!=='event'){
        this.label(c,ev,ev.name||ev.verb,x,y);
        continue;
      }
      if(!this.labelVisible(x,y))continue;
      eventLabels??=new Map();
      const prev=eventLabels.get(ev.id);
      if(!prev||y<prev.y)eventLabels.set(ev.id,{ev,x,y});
    }
    if(eventLabels)for(const {ev,x,y} of eventLabels.values()){
      this.label(c,ev,ev.name||ev.verb,x,y);
    }
    if(this.tip&&!(g.sc===21&&this.tip.id>=1&&this.tip.id<=9)){
      const t=this.tip,p=this.project(t.x,t.y);
      const label=t.kind==='gate'?t.name+'  ·  '+t.verb:t.name?t.name+'  ·  '+t.verb:t.verb;
      const above=p.y-(t.face>=0?150:t.kind==='gate'?168:g.sc===55&&t.id===6&&t.code===2884?196:88)*z;
      let top=(V-this.oy-(W?101:137))*z;
      let anchor=p.x;
      for(const hit of this.hits){
        if(hit.data===t||hit.data.kind===t.kind&&hit.data.id===t.id){
          if(hit.y<=top&&t.kind==='event'&&t.face>=0)anchor=hit.x+hit.w/2;
          top=Math.min(top,hit.y);
        }
        else if(hit.data.kind==='event'&&hit.data.face>=0&&Math.abs(hit.x+hit.w/2-p.x)<105*z&&hit.y+hit.h>=top)top=Math.min(top,hit.y);
      }
      this.label(c,t,'E  '+label,anchor,Math.min(above,top-25),true);
    }
    if(visibleCount(nowTime,this.stamp)){
      this.stamp=nowTime;
      for(const k of roleSheet.keys())if(roleSheet.size>14&&!live.has(k)){
        const sheet=roleSheet.get(k);
        roleSheet.delete(k);download.delete(k);sheet.close?.();
      }
    }
  }
  hit(data,X,Y,w,h,diamond=false,art=null,mirrored=false){
    this.hits.push({data,diamond,art,mirrored,x:(X-this.ox)*this.scale,y:(Y-this.oy)*this.scale,w:w*this.scale,h:h*this.scale});
  }
  pick(u,v){
    for(let j=this.hits.length-1;j>=0;j--){
      const p=this.hits[j];if(u>=p.x&&u<=p.x+p.w&&v>=p.y&&v<=p.y+p.h){
        if(p.art&&!painted(p.art,p.mirrored?1-(u-p.x)/p.w:(u-p.x)/p.w,(v-p.y)/p.h))continue;
        if(p.diamond&&Math.abs((u-p.x)/p.w-.5)+Math.abs((v-p.y)/p.h-.5)>.5)continue;
        return p.data;
      }
    }return null;
  }
  labelVisible(x,y,hot=false){
    return x>=-110&&(hot||y>=-65)&&x<=this.w+110&&y<=this.h+80;
  }
  label(c,data,text,x,y,hot=false){
    if(!this.labelVisible(x,y,hot))return;
    const f=clamp(this.h*.023,16,24);c.save();c.font='bold '+f+'px KaiTi,STKaiti,serif';c.textAlign='center';c.textBaseline='middle';
    const w=c.measureText(text).width+28,h=f+15;
    // Object anchors are just above the art. At distant zoom the tag
    // remains legible at a fixed screen size and must clear the object.
    if(!hot&&data.kind==='event'&&data.face<0)y-=h/2;
    x=clamp(x,w/2+7,this.w-w/2-7);
    // An estate can tower over the whole viewport. Keep the full label
    // below the HUD even when it is clamped at the top of the screen.
    const header=this.h<420?55:this.w<730?88:80;
    const minY=y-h/2<header?header+h/2:10+h/2;
    y=clamp(y,minY,this.h-h/2-6);
    // At close zoom on a short screen the header can push a prompt
    // straight down over a face. Use the nearest free side instead.
    if(data.kind==='event'&&this.labelFaces?.length){
      const faces=this.labelFaces;
      const overlap=(a,b)=>faces.some(([u,v,r])=>Math.abs(a-u)<w/2+r&&Math.abs(b-v)<h/2+r);
      if(overlap(x,y)){
        const tx=x,ty=y,left=w/2+7,right=this.w-left,top=header+h/2,bottom=this.h-h/2-6;
        let score=Infinity;
        const trial=(a,b)=>{
          a=clamp(a,left,right);b=clamp(b,top,bottom);
          const distance=Math.abs(a-tx)+Math.abs(b-ty)*(b>ty?2:1);
          if(distance<score&&!overlap(a,b)){x=a;y=b;score=distance}
        };
        for(const [u,v,r] of faces){
          if(Math.abs(u-tx)>w/2+r||Math.abs(v-ty)>h/2+r)continue;
          trial(tx,v-r-h/2-4);
          for(const d of [-1,1])trial(u+d*(w/2+r+5),ty);
          trial(tx,v+r+h/2+5);
        }
      }
    }
    c.translate(x,y);c.shadowColor='#07191699';c.shadowBlur=5;c.shadowOffsetY=3;
    c.beginPath();c.roundRect(-w/2,-h/2,w,h,6);c.fillStyle=hot?'#792d1bed':'#142e29e6';c.fill();c.shadowBlur=0;c.shadowOffsetY=0;
    c.strokeStyle=hot?'#ffdd8b':'#d7b175';c.lineWidth=1.4;c.stroke();c.fillStyle='#fff0cb';c.fillText(text,0,1);c.restore();
    this.hits.push({data,x:x-w/2,y:y-h/2,w,h});
  }
}
function visibleCount(t,last){return t-last>1100}
