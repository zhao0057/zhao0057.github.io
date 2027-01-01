// Canvas primitives shared by attack trails, foreground accents and ground layers.
export const CONTACT=.36;
const TAU=2*Math.PI;
const sat=t=>Math.max(0,Math.min(t,1)),out=t=>1-(1-sat(t))**3;
const phase=(p,a,b)=>sat((p-a)/(b-a));
const pulse=(p,a,b,d,e)=>phase(p,a,b)*(1-phase(p,d,e));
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
export {TAU,sat,out,phase,pulse,brush,light,shard,crescent,ring,flyingSword,texture};
