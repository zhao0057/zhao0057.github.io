// Cut exposed faces out of the rock layer. Grid vertices are shared by
// neighbouring tiles and by independently cached chunks, including odd corners.
const tones=[
  ['#543e36','#907464','#c8ad88','#574239','#241f23'],
  ['#465465','#768999','#afc6cb','#3d5260','#162737'],
  ['#624e3c','#9c8461','#c5b68e','#584638','#242527'],
  ['#484943','#777869','#b2a687','#494948','#252626']
];
function h(x,y,seed){
  let a=(Math.imul(x,128171)+Math.imul(y,253907)+Math.imul(seed,4733))|0;
  a=Math.imul(a^a>>>16,0x45d9f3b);a=Math.imul(a^a>>>16,0x45d9f3b);
  return ((a^a>>>16)>>>0)/4294967296;
}
function path(c,pts){
  c.beginPath();c.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)c.lineTo(...pts[j]);c.closePath();
}
const lerp=([a,b],[x,y],t)=>[a+t*(x-a),b+t*(y-b)];
const cornersWide=65,cornerCount=cornersWide*cornersWide,maxWallHeight=139;

// Each projected grid edge advances by 32 px in depth. Limit the rise along
// connected edges so a narrow rock shelf cannot fold over the bank behind it.
function limitSlopes(heights,links){
  const rise=26;
  let current=heights,next=new Float32Array(cornerCount);
  for(let pass=0;pass<Math.ceil(maxWallHeight/rise);pass++){
    let changed=false;
    for(let k=0;k<cornerCount;k++){
      let z=current[k];
      const mask=links[k];
      if(mask&1)z=Math.min(z,current[k-1]+rise);
      if(mask&2)z=Math.min(z,current[k+1]+rise);
      if(mask&4)z=Math.min(z,current[k-cornersWide]+rise);
      if(mask&8)z=Math.min(z,current[k+cornersWide]+rise);
      next[k]=z;
      if(next[k]<current[k])changed=true;
    }
    if(!changed)return current;
    [current,next]=[next,current];
  }
  return current;
}

// The original wall lamps (2448/2449) have a bronze bracket and a wick.
// Fit them inside the exposed face. Even a very short wall cannot leave
// a detached flame in the room behind it. Painted once in the terrain.
function sconce(c,a,b,d,e,side){
  const base=lerp(d,e,.5),top=lerp(a,b,.5);
  const [x,y]=lerp(base,top,.49),u=Math.min(1.06,(base[1]-top[1])/68);
  if(u<.25)return;
  c.save();c.translate(x,y);c.scale(u*side,u);
  // Leave the glow transparent by the nearest masonry seam. Otherwise
  // the per-face clip would give every other stone a bright square edge.
  const light=c.createRadialGradient(-8,-12,1,-8,-12,23);
  light.addColorStop(0,'#fff6adcf');light.addColorStop(.37,'#f595369a');light.addColorStop(1,'#cc551100');
  c.fillStyle=light;c.fillRect(-32,-36,48,48);
  c.lineJoin='round';c.lineCap='round';
  function piece(p,fill,ink='#38231c',width=2){
    const path=new Path2D(p);
    c.fillStyle=fill;c.fill(path);
    if(ink){c.strokeStyle=ink;c.lineWidth=width;c.stroke(path)}
  }
  piece('M-7 -10L6 -4L6 17L-7 10Z','#76402b');
  piece('M-3 1L3 4L3 12L-3 9Z','#c7894a');
  piece('M1 6L-9 9L-11 -4L-7 -4L-6 4L0 2Z','#93603a');
  piece('M-20 -4Q-11 0 1 -5Q-3 4 -9 2Q-16 2 -20 -4Z','#ba8042');
  piece('M-11 -4C-20 -9 -9 -17 -11 -24C-5 -19 -8 -17 -4 -13Q0 -5 -11 -4Z','#fdae4f','#d67225',1.35);
  piece('M-12 -5Q-14 -9 -9 -16Q-5 -10 -9 -5Z','#ffffcf',null);
  c.restore();
}
export function relief(v,isStone){
  const mass=new Uint8Array(4096),cliff=new Uint8Array(4096),corners=new Map();
  for(let j=0;j<4096;j++){
    const x=j%64,y=j>>6,p=v.read(1,x,y)>>1;
    if(isStone(p)||p>=2204&&p<=2219||p>=2351&&p<=2364||p===7500&&v.read(0,x,y)===0){
      mass[j]=1;cliff[j]=p>=2204&&p<=2219?3:p>=2036&&p<=2115?2:p>=1862&&p<=1941?1:0;
    }
  }
  const solid=(x,y)=>x>=0&&x<64&&y>=0&&y<64&&!!mass[y*64+x];
  // Some maps contain a second ring of blank cells outside the walls.
  // Mark only empty, unconnected regions as void. Keep steps, doors and scripts.
  const visited=new Uint8Array(4096),empty=new Uint8Array(4096);
  const keep=new Set(v.battle?v.battle.units.map(p=>p.x+64*p.y):[
    ...v.g.ports().map(p=>p.x+p.y*64),...v.g.evtMap.keys(),v.g.s.x+v.g.s.y*64]);
  for(let k=0;k<4096;k++){
    if(visited[k]||mass[k])continue;
    const q=[k];visited[k]=1;let edge=false,content=false;
    for(let j=0;j<q.length;j++){
      const a=q[j],x=a%64,y=a>>6;
      if(x===0||x===63||y===0||y===63)edge=true;
      if(keep.has(a)||v.read(0,x,y)>0)content=true;
      const visit=i=>{if(!mass[i]&&!visited[i]){visited[i]=1;q.push(i)}};
      if(x>0)visit(a-1);if(x<63)visit(a+1);if(y>0)visit(a-64);if(y<63)visit(a+64);
    }
    if(!content&&edge)for(const a of q)empty[a]=1;
  }
  for(let k=0;k<4096;k++)if(empty[k])mass[k]=1;
  const candidates=new Float32Array(cornerCount),links=new Uint8Array(cornerCount);
  for(let y=0;y<cornersWide;y++)for(let x=0;x<cornersWide;x++){
    const k=x+y*cornersWide;
    const a=solid(x-1,y-1),b=solid(x,y-1),d=solid(x-1,y),e=solid(x,y),n=+a+b+d+e;
    if(!n)continue;
    const noise=h(x,y,1);
    let z=a&&!e?116+noise*(maxWallHeight-116):n===4?72+noise*12:e&&a?83+noise*17:e?9+noise*7:62+noise*16;
    // Front lips must not occupy the standing space on the far bank of a narrow passage.
    if(!a||!b&&!d)z=Math.min(z,13+noise*6);
    else if(!solid(x-2,y-2)||!solid(x-2,y-1)||!solid(x-1,y-2))z=Math.min(z,55+noise*6);
    else if(!solid(x-3,y-3))z=Math.min(z,111+noise*8);
    candidates[k]=z;
    links[k]=(a||d?1:0)|(b||e?2:0)|(a||b?4:0)|(d||e?8:0);
  }
  const heights=limitSlopes(candidates,links);
  const vertex=(x,y)=>{
    const k=x+y*cornersWide;if(corners.has(k))return corners.get(k);
    const X=(x-y)*64,Y=(x+y-1)*32,noise=h(x,y,7);
    const top=[X+(noise-.5)*11,Y-heights[k]],base=[X,Y+1];
    const vert={top,base};corners.set(k,vert);return vert;
  };
  function face(c,A,B,side,col,mode,x,y){
    const [low,mid,lit,dark,foot]=col;
    const a=A.top,b=B.top,d=A.base,e=B.base;
    const z=(d[1]+e[1]-a[1]-b[1])*.5,top=Math.min(a[1],b[1]);
    const g=c.createLinearGradient(a[0],a[1],a[0]-side*z*.49,a[1]+z);
    g.addColorStop(0,dark);g.addColorStop(.12,mid);g.addColorStop(.55,side>0?low:mid);g.addColorStop(.87,dark);g.addColorStop(1,foot);
    path(c,[a,b,e,d]);c.fillStyle=g;c.fill();c.lineWidth=1.4;c.strokeStyle=dark;c.stroke();
    c.save();c.clip();
    if(mode===3){
      // Dressed masonry in the underground passages.
      for(let j=0;j<8;j++){
        const dy=j*19;
        const start=[d[0],d[1]-dy],end=[e[0],e[1]-dy];
        const join=lerp(start,end,j%2?.27:.8);
        c.beginPath();c.moveTo(...start);c.lineTo(...end);c.moveTo(...join);c.lineTo(join[0],join[1]-19);
        c.strokeStyle='#171914aa';c.lineWidth=1.6;c.stroke();c.translate(0,1);
        c.strokeStyle='#f7deaf52';c.lineWidth=1;c.stroke();c.translate(0,-1);
      }
    }else{
      const points=[0,.36+h(x,y,5)*.22,1];
      let last;
      for(let j=0;j<points.length;j++){
        const t=points[j],from=lerp(a,b,t),to=lerp(d,e,t),kink=lerp(from,to,.25+h(x,y,j+21)*.27);
        kink[0]+=(h(x,y,j+83)-.5)*17;to[0]+=(h(x,y,j+51)-.5)*12;
        if(last){
          const [p,q,r]=last;
          path(c,[p,from,kink,q]);c.fillStyle=h(x,y,j+41)<.56?'#f2e7c018':'#17202b28';c.fill();
          path(c,[p,kink,q]);c.fillStyle='#20202e1f';c.fill();
          path(c,[q,r,to]);c.fillStyle='#06142124';c.fill();
          c.beginPath();c.moveTo(...q);c.lineTo(...kink);c.strokeStyle='#152020a6';c.lineWidth=1.4;c.stroke();
          c.translate(0,1.5);c.strokeStyle='#fff4c54c';c.lineWidth=1;c.stroke();c.translate(0,-1.5);
        }
        c.beginPath();c.moveTo(...from);c.lineTo(...kink);c.lineTo(...to);c.strokeStyle='#121e23b0';c.lineWidth=1.8;c.stroke();
        c.translate(1.5,0);c.lineWidth=1;c.strokeStyle='#fff4d246';c.stroke();c.translate(-1.5,0);
        last=[from,kink,to];
      }
    }
    if(side>0){c.fillStyle='#0d1a233b';c.fillRect(Math.min(a[0],b[0])-6,top-2,83,z+85)}
    if(mode===3&&!v.battle&&(v.read(2,x,y)>>1)===(side>0?2448:2449))sconce(c,a,b,d,e,side);
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=lit;c.lineWidth=3;c.globalAlpha=.5;c.stroke();
    c.restore();
    const shadow=c.createLinearGradient(d[0],d[1],d[0]-side*16,d[1]+29);
    shadow.addColorStop(0,'#08141eb5');shadow.addColorStop(1,'#09162100');
    path(c,[d,e,[e[0],e[1]+46],[d[0],d[1]+46]]);c.fillStyle=shadow;c.fill();
  }
  const draw=(c,all,rock,left,top,w)=>{
    for(const {x,y,X,Y,out} of all){
      if(out||empty[x+y*64]||!solid(x,y)||X+78<left||X-78>left+w||Y-200>top+w||Y+90<top)continue;
      const a=vertex(x,y),b=vertex(x+1,y),d=vertex(x,y+1),e=vertex(x+1,y+1);
      const style=cliff[x+y*64],tone=tones[style],front=!solid(x+1,y),leftside=!solid(x,y+1);
      path(c,[a.top,b.top,e.top,d.top]);c.fillStyle=rock;c.fill();c.lineWidth=2;c.strokeStyle=rock;c.stroke();
      if(front||leftside){c.fillStyle='#47606f20';c.fill()}
      if(front)face(c,e,b,-1,tone,style,x,y);
      if(leftside)face(c,d,e,1,tone,style,x,y);
    }
  };
  return {draw,empty};
}
