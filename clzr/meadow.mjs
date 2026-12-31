import {makeCanvas} from './art/cast.mjs';

const step=4;
let scratch;

const lerp=(a,b,t)=>a+(b-a)*t;
function transition(t){
  const u=Math.max(0,Math.min(1,(t-.1)/.8));
  return u*u*(3-2*u);
}

// Ground 37–66 includes individual sods and grassy margins. Treating
// every margin as solid dirt turns a path into stair steps. Each value
// is a soil fraction at a tile centre, not a different walkable tile.
const soil=[
 .63,.72,.66,.64,.00,.54,.21,.58,.63,.83,
 .58,.61,.35,.52,.57,.71,.32,.34,.55,.56,
 .43,.54,.68,.65,.32,.76,.78,.47,.67,.94
];
function cover(a){
  if(a<67)return soil[a-37]??0;
  if(a<521)return 1;
  return a>=529?1:[.39,.65,.65,.39,.65,.39,.65,.39][a-521];
}

// Feather grass and moss in map space. The nearby tile centres determine the
// colour, and off-axis variation keeps their straight grid edges from showing.
export function paintMeadow(c,tiles,pattern,left,top,size,scale,dirt=false){
  const x0=Math.floor((top/32+left/64)/2)-2;
  const y0=Math.floor((top/32-(left+size)/64)/2)-2;
  const width=Math.ceil(size*3/128)+6;
  const cells=dirt?new Float32Array(width*width):new Uint8Array(width*width);
  const beds=dirt?new Uint8Array(width*width):null;
  for(const {x,y,m,z,a} of tiles){
    const i=x-x0,j=y-y0,k=i+j*width;
    if(i<0||j<0||i>=width||j>=width||z)continue;
    if(m==='grass')cells[k]=1;
    else if(!dirt&&m==='moss')cells[k]=2;
    else if(dirt&&m==='trail'){cells[k]=1+cover(a);beds[k]=a>=521}
  }

  // The same lattice is sampled on both sides of a chunk border and at each zoom.
  const samples=size/step,pixels=size*scale;
  if(!scratch||scratch.mask.canvas.width!==samples){
    const mask=makeCanvas(samples,samples).getContext('2d');
    const layer=makeCanvas(pixels,pixels).getContext('2d');
    scratch={mask,layer,alpha:mask.createImageData(samples,samples)};
  }
  const {mask,layer,alpha}=scratch;
  const data=alpha.data;
  let marked=false;
  for(let j=0,k=3;j<samples;j++){
    const Y=top+(j+.5)*step;
    for(let i=0;i<samples;i++,k+=4){
      const X=left+(i+.5)*step;
      const x=(Y/32+X/64)/2-x0,y=(Y/32-X/64)/2-y0;
      const index=Math.round(x)+Math.round(y)*width,cell=cells[index];
      data[k]=0;
      if(!cell)continue;

      const u=x+.18*Math.sin(X*.065+Y*.093);
      const v=y+.18*Math.sin(X*.043-Y*.107);
      const a=Math.floor(u),b=Math.floor(v),p=a+b*width;
      const fx=transition(u-a),fy=transition(v-b);
      const nw=(cells[p]||cell)-1,ne=(cells[p+1]||cell)-1;
      const sw=(cells[p+width]||cell)-1,se=(cells[p+width+1]||cell)-1;
      let strength=lerp(lerp(nw,ne,fx),lerp(sw,se,fx),fy);
      if(dirt&&strength>0){
        // A tilled bed has short irregular strips of grass in its furrows.
        // Keep these parallel to the garden, never to the screen.
        if(beds[index]){
          const h=Math.sin((Y+X*.5)*.237+.34*Math.sin(X*.028+Y*.019));
          strength*=.96-.33*Math.max(0,h)**3;
        }else{
          const grain=.06*Math.sin(X*.179-Y*.299)+.047*Math.sin(Y*.111+X*.073);
          strength*=.94+grain;
        }
      }
      data[k]=255*strength;
      if(data[k])marked=true;
    }
  }
  if(!marked)return;
  mask.putImageData(alpha,0,0);
  if(layer.canvas.width!==pixels){
    layer.canvas.width=pixels;
    layer.canvas.height=pixels;
  }
  layer.setTransform(scale,0,0,scale,-left*scale,-top*scale);
  layer.globalCompositeOperation='copy';
  layer.drawImage(mask.canvas,left,top,size,size);
  layer.globalCompositeOperation='source-in';
  layer.fillStyle=pattern;
  layer.fillRect(left,top,size,size);
  c.drawImage(layer.canvas,left,top,size,size);
}
