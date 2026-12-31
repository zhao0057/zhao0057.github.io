import rects from './rects.mjs';
import steps from './steps.mjs';
import {guests} from './guests.mjs';

const pictures=new Map(), waiting=new Map(), actions=new Map();
const url=name=>new URL(name+'.webp',import.meta.url).href;
const faceId=x=>{
  const id=Number(x?.face??x?.head??x?.id??x);
  return Number.isInteger(id)&&id>=0&&(id<=114||Object.hasOwn(guests,id))?id:0;
};
export const portrait=id=>{
  const n=faceId(id);
  return url((guests[n]?'standing/':'portrait/')+n);
};
// A second framing of the same drawing keeps costume and facial features
// consistent, at full resolution without generating a soft thumbnail.
export const portraitFrame=id=>guests[faceId(id)]?.[2]||0;
export const standing=id=>url('standing/'+faceId(id));
const textures=['grass','trail','sand','snow','cave','shale','slate','timber','stone','rug','water','moss','rock'];
export const image=name=>pictures.get(name);
// Avoid redecoding the hero sheet on every change of walking pose when a
// panoramic view has pushed the decoded image out of the browser's cache.
// Keep original dimensions and use native images on unsupported browsers.
export function townSheet(signal,cache,key,src,ready,loadImage){
  if(typeof createImageBitmap!=='function'||typeof fetch!=='function')return loadImage();
  fetch(src).then(r=>r.blob()).then(blob=>createImageBitmap(blob)).then(sheet=>{
    if(signal?.aborted){sheet.close();loadImage();return}
    cache.set(key,sheet);
    signal?.addEventListener('abort',()=>{
      if(cache.get(key)===sheet)cache.delete(key);
      sheet.close();
    },{once:true});
    ready(sheet);
  },loadImage);
}
// Retry only idempotent asset reads, sharing the pending promise with every
// consumer. Never replay a movement, a script or a storage operation here.
export async function retryRead(read){
  try{return await read()}catch{
    await new Promise(resolve=>setTimeout(resolve,180));
    return read();
  }
}
function acquire(name,signal) {
  if(pictures.has(name))return Promise.resolve(pictures.get(name));
  if(waiting.has(name))return waiting.get(name);
  const src=url(name);
  const promise=retryRead(()=>new Promise((resolve,reject)=>{
    const pic=new Image();
    pic.decoding='async';
    pic.onload=async()=>{
      try { if(pic.decode) await pic.decode(); } catch { /* decoded by onload in older WebKit */ }
      if(!pic.naturalWidth){reject(new Error('Empty game sprite '+src));return;}
      pictures.set(name,pic);
      resolve(pic);
    };
    pic.onerror=()=>reject(new Error('Missing game sprite '+src));
    if(signal||name==='hero'||name==='cast'||name==='land')townSheet(signal,pictures,name,src,resolve,()=>{pic.src=src});
    else pic.src=src;
  })).finally(()=>waiting.delete(name));
  waiting.set(name,promise);
  return promise;
}
function poseSheet(i){
  if(i<1||i>97)return;
  if(actions.has(i)){
    const p=actions.get(i);
    actions.delete(i);actions.set(i,p);
    return p;
  }
  const name='motion/'+i;
  const p=acquire(name).then(pic=>{
    while(actions.size>18){
      const old=actions.keys().next().value;
      actions.delete(old);
      pictures.delete('motion/'+old);
    }
    return pic;
  }).catch(()=>{actions.delete(i);});
  actions.set(i,p);
  return p;
}
// Keep portrait and full figure URLs usable independently of battle preload.
export async function prepareArt(ids=[],townSignal){
  const faces=Array.isArray(ids)?ids:ids?.faces??[];
  await Promise.all(['land','cast','hero'].map(name=>acquire(name,townSignal))
    .concat(textures.map(t=>acquire('t-'+t)))
    .concat(Array.from(new Set(faces.map(faceId)),i=>guests[i]?acquire('standing/'+i):poseSheet(i))));
}
export function makeCanvas(w,h){
  const c=document.createElement('canvas');
  c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));
  return c;
}
export function ellipse(ctx,x,y,rx,ry,fill,angle=0) {
  ctx.beginPath();ctx.ellipse(x,y,Math.abs(rx),Math.abs(ry),angle,0,Math.PI*2);
  ctx.fillStyle=fill;ctx.fill();
}
// A town keeps the same two soft shadows under every walking figure.
// Reuse one full-opacity stamp instead of building both ramps per step.
const streetShadow=new WeakMap();
let shadowStamp;
export function prepareShadows(c){
  if(streetShadow.has(c))return;
  // The ground chunks use the same immutable ramp as the main view.
  // Keep one copy instead of allocating a new 256² surface per chunk.
  if(!shadowStamp){
    shadowStamp=makeCanvas(256,256);
    shade(shadowStamp.getContext('2d',{willReadFrequently:true}),128,128,128,128,1);
  }
  streetShadow.set(c,{shadow:shadowStamp});
}
export function shade(ctx,x,y,rx,ry,alpha=.35,angle=0,ink='20,21,25') {
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(rx,ry);
  const street=streetShadow.get(ctx);
  let stamp=ink==='20,21,25'&&street?.shadow;
  if(street&&ink==='255,158,48'){
    // The lamp uses one soft radial ramp at several strengths. Rasterize it
    // only for a street that needs it, with the same lifetime as its shadows.
    if(!street.lamp){
      const lamp=street.lamp=makeCanvas(128,128);
      shade(lamp.getContext('2d',{willReadFrequently:true}),64,64,64,64,1,0,ink);
    }
    stamp=street.lamp;
  }
  if(stamp){
    ctx.globalAlpha*=alpha;
    ctx.drawImage(stamp,-1,-1,2,2);ctx.restore();return;
  }
  const f=ctx.createRadialGradient(0,0,0,0,0,1);
  f.addColorStop(0,'rgba('+ink+','+alpha+')');f.addColorStop(.54,'rgba('+ink+','+alpha*.66+')');
  f.addColorStop(1,'rgba('+ink+',0)');
  ellipse(ctx,0,0,1,1,f);ctx.restore();
}
export function sprite(ctx,page,key,x,y,scale,mirror=false) {
  const d=page.startsWith('motion/')?steps[key]:rects[key];
  const pic=image(page);
  if(!d||!pic)return;
  const [sx,sy,w,h,rw,rh,ax,ay]=d;
  if(mirror){ctx.save();ctx.translate(x,y);ctx.scale(-1,1);x=0;y=0;}
  ctx.drawImage(pic,sx,sy,w,h,x-ax*scale,y-ay*scale,rw*scale,rh*scale);
  if(mirror)ctx.restore();
}
export function heading(dir){
  if(typeof dir==='number')return [dir===0?0:dir===1?1:dir===2?-1:0,dir===0?-1:dir===3?1:0];
  const a=+(dir?.[0]??dir?.dcol??dir?.col??dir?.dx??dir?.x??1);
  const b=+(dir?.[1]??dir?.drow??dir?.row??dir?.dy??dir?.y??0);
  return [a,b];
}
export function drawActor(ctx,x,y,opt={},tile=128) {
  if(!(tile>0))return;
  if(typeof opt==='number')opt={id:opt};
  const id=faceId(opt), phase=opt.pose||'idle', frame=(Math.floor(opt.frame)||0)&3;
  const [a,b]=heading(opt.dir);
  const flip=opt.flip??opt.mirror??(a-b<0),rear=a+b<0;
  const unit=tile*(opt.scale??1);
  const seq=Number.isFinite(opt.progress)?Math.min(1,Math.max(0,opt.progress)):frame/3;
  let page='cast',key='s'+id,scale=unit/560;
  let dx=0,dy=0;
  if(id===0) {
    if(phase==='walk'){
      key='walk'+(frame+(rear?4:0));page='hero';
    }else if(phase==='attack'||phase==='hurt'||opt.battle){
      const style=String(opt.weapon??opt.style??opt.kind??'palm');
      const weapon=/dao|sabre|blade|刀/i.test(style)?'dao':/sword|slash|剑|劍/i.test(style)?'sword':/heal|poison|throw|bow|暗器/i.test(style)?'arts':'palm';
      if(phase==='hurt')key=rear?'dao6':'palm8';
      else key=weapon+((rear?3:0)+(phase==='attack'?[0,1,2,1][frame]:0));
      page='hero';scale=unit/381;
    }else if(rear){key='rear';page='hero';}
  }else if(id<98&&phase!=='idle') {
    const p='motion/'+id;
    if(!image(p))void poseSheet(id);
    if(image(p)){
      const n=phase==='walk'?frame:phase==='attack'?[4,4,5,6][frame]:phase==='hurt'?7:-1;
      if(n>=0){page=p;key='r'+id+'-'+n;scale=unit/364;}
    }
  }
  if(phase==='walk'&&page==='cast')dy=-unit*.034*(frame%2);
  if(phase==='attack'&&page==='cast')dx=unit*.18*Math.sin(Math.PI*seq)*(flip?-1:1);
  if(phase==='hurt')dx=unit*(flip?1:-1)*Math.sin(Math.PI*seq)*.074;
  if(id===114)dy+=unit*.209;
  ctx.save();
  if(opt.alpha!=null)ctx.globalAlpha*=Math.max(0,Math.min(1,opt.alpha));
  if(opt.shadow!==false){
    shade(ctx,x+unit*.192,y+unit*.041,unit*.37,unit*.084,.25,.13);
    shade(ctx,x,y+unit*.005,unit*.235,unit*.089,.53);
  }
  if(phase==='hurt'){
    ctx.translate(x,y);ctx.rotate((flip?1:-1)*.065);x=y=0;
  }
  if(guests[id]){
    const name='standing/'+id,fig=image(name);
    if(fig){
      const h=unit*guests[id][1],w=h*fig.naturalWidth/fig.naturalHeight;
      ctx.translate(x+dx,y+dy);
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      // Preserve the original wearer's handedness. Only verified alternate
      // identities can use their left-facing idle pose during a conversation.
      const borrowed=opt.borrowed&&phase==='idle'&&!opt.battle&&[125,139,163,177,193].includes(id);
      if(flip&&(borrowed||![125,139,163,177,180,193].includes(id)))ctx.scale(-1,1);
      ctx.drawImage(fig,-w*.525,-h*.982,w,h);
    }else void acquire(name).catch(()=>{});
  }else sprite(ctx,page,key,x+dx,y+dy,scale,flip);
  ctx.restore();
}
