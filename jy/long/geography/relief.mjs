// Data-only cartography. No textures, fonts, names, or symbols from the old game.
// The pixel centers are project(x,y), in a 1920 x 960 SVG viewBox.
export async function drawRelief(canvas, def, scale=2) {
  const N=480, size=N*N, W=1920*scale, H=960*scale;
  canvas.width=W;canvas.height=H;
  const raw=Uint8Array.from(atob(def.data),c=>c.charCodeAt(0));
  const buf=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  if(buf.length!==size*5||def.width!==N||def.height!==N)throw Error('unexpected terrain');
  const layers=Array.from({length:5},(_,i)=>buf.subarray(i*size,(i+1)*size));
  const [k,f,s,h,road]=layers;
  const ctx=canvas.getContext('2d',{alpha:false});
  const paper=ctx.createImageData(W,H),rgba=paper.data;
  let seed=24101982;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const field=Float32Array.from({length:65536},()=>rand()-.5);
  function noise(x,y) {
    let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
    u=u*u*(3-2*u);v=v*v*(3-2*v);
    let a=(j&255)<<8,b=(j+1&255)<<8,p=i&255,q=i+1&255;
    return (field[a+p]*(1-u)+field[a+q]*u)*(1-v)+(field[b+p]*(1-u)+field[b+q]*u)*v;
  }
  const pal=[
    [162,166,134], [182,189,146],[159,179,133],[208,188,137],[220,197,146],
    [190,202,177],[231,230,211],[81,143,149],[136,177,161],[104,154,154]
  ];
  function smooth(a) {
    let b=new Float32Array(a.length);
    for(let j=N+1;j<size-N-1;j++)b[j]=(a[j]*4+(a[j-1]+a[j+1]+a[j-N]+a[j+N])*2+a[j-N-1]+a[j-N+1]+a[j+N-1]+a[j+N+1])/16;
    return b;
  }
  let wet=Float32Array.from(f,v=>v&1);
  let sea=smooth(wet),shore=smooth(smooth(sea));
  let wood=smooth(smooth(Float32Array.from(f,v=>v&8?1:0)));
  let hill=smooth(Float32Array.from(h,(n,j)=>wet[j]?0:n/255));
  let depth=smooth(Float32Array.from(h,(n,j)=>wet[j]?n/255:0));
  let r=smooth(smooth(Float32Array.from(k,v=>pal[v][0]))),g=smooth(smooth(Float32Array.from(k,v=>pal[v][1]))),b=smooth(smooth(Float32Array.from(k,v=>pal[v][2])));
  function mix(a,i,u,v) {
    return ((1-u)*a[i]+u*a[i+1])*(1-v)+((1-u)*a[i+N]+u*a[i+N+1])*v;
  }
  const clamp=t=>Math.min(1,Math.max(0,t));
  for(let j=0,pos=0;j<H;j++)for(let i=0;i<W;i++,pos+=4){
    const X=(i+.5)/scale,Y=(j+.5)/scale,U=(X-960)*.5,V=Y-1;
    const x=(V+U)*.5,y=(V-U)*.5;
    const rim=Math.min(x,y,479-x,479-y);
    const a=noise(.008*X,.015*Y),m=noise(.06*X,.095*Y),grain=(rand()-.5)*7;
    const fibers=noise(X*.12,Y*1.72)*5+noise(X*.9,Y*.28)*3;
    const rough=a*10+m*5+grain+fibers;
    let R=241+rough,G=226+rough,B=197+rough;
    if(rim>1.2) {
      let X2=x+.27*m,Y2=y+.28*noise(.11*X,.06*Y),xi=X2|0,yi=Y2|0,t=X2-xi,q=Y2-yi,idx=xi+yi*N;
      let land=1-mix(sea,idx,t,q),near=1-mix(shore,idx,t,q);
      let cliff=mix(hill,idx,t,q),thick=mix(wood,idx,t,q);
      let grad=hill[idx+1]-hill[idx-1]+.5*(hill[idx+N]-hill[idx-N]);
      let shade=rough*.85+a*11+m*6+grad*38+2;
      if(land>.51) {
        const fade=clamp(.95-1.45*(near-.5)),border=clamp(1-(land-.5)*6);
        const contour=(Math.abs((cliff*7)%1-.5)<.034&&cliff>.18)?5:0;
        shade-=contour;
        R=mix(r,idx,t,q)-93*cliff-51*thick+33*fade-21*border+shade;
        G=mix(g,idx,t,q)-47*cliff-29*thick+24*fade-24*border+shade;
        B=mix(b,idx,t,q)-17*cliff-11*thick+10*fade-21*border+shade;
      }else{
        const deep=clamp(mix(depth,idx,t,q)*1.45);
        const foam=clamp(1.65-(.51-land)*7);
        const stripe=clamp(1-Math.abs(near-.27)*65)*5+clamp(1-Math.abs(deep-.39)*220)*5;
        const waves=noise(X*.095,Y*.92)*3+stripe+rough*.54+m*4+a*8;
        R=113-44*deep+72*foam+14*near+waves;
        G=166-34*deep+37*foam+10*near+waves;
        B=161-23*deep+17*foam+7*near+waves;
      }
      const alpha=clamp((rim-2+m*2+a*4)/12);
      R=241+rough+(R-241-rough)*alpha;G=226+rough+(G-226-rough)*alpha;B=197+rough+(B-197-rough)*alpha;
    }
    rgba[pos]=R;rgba[pos+1]=G;rgba[pos+2]=B;rgba[pos+3]=255;
  }
  ctx.putImageData(paper,0,0);
  ctx.scale(scale,scale);
  ctx.lineJoin='round';ctx.lineCap='round';
  function at(i){const x=i%N,y=i/N|0;return [960+2*(x-y),1+x+y]}
  function line(color,width,points){
    ctx.beginPath();ctx.moveTo(points[0],points[1]);for(let j=2;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1]);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function face(color,points){
    ctx.beginPath();ctx.moveTo(points[0],points[1]);for(let j=2;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1]);
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  const cells=Array.from({length:size},(_,i)=>i).filter(i=>s[i]||road[i]||f[i]&32)
      .sort((a,b)=>(a%N+(a/N|0))-(b%N+(b/N|0)));
  for(let i=0;i<size;i++){
    if(!wet[i]||i%N<16||i%N>463||i/N<16||i/N>463||depth[i]<.33||rand()>.016)continue;
    const [x,y]=at(i),len=2+rand()*5;
    line('rgba(225,235,199,.32)',.45,[x-len,y+.4,x,y,x+.8,y-.6,x+len*.7,y]);
    if(rand()>.6)line('rgba(218,236,202,.23)',.4,[x-len*.5,y+1.2,x+len*.45,y+1.1]);
  }
  // Preserve the old road graph at its cell centers.
  for(const [col,width]of [['rgba(117,79,43,.61)',1.98],['rgba(246,210,141,.96)',1.10]]){
    ctx.beginPath();
    for(const i of cells){
      if(!road[i])continue;
      const [x,y]=at(i);
      for(const [b,dx,dy]of [[1,-1,-.5],[2,1,.5],[4,1,-.5],[8,-1,.5]])if(road[i]&b){
        ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);
      }
    }
    ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();
  }
  for(const i of cells){
    const [X,Y]=at(i),snow=k[i]===5||k[i]===6;
    if(i%N<9||i%N>470||i/N<9||i/N>470)continue;
    if(f[i]&32){
      const dir=(f[i-N]&32||f[i+N]&32)?-1:1;
      line('#876446',2.7,[X-1.1,Y-.55*dir,X+1.1,Y+.55*dir]);
      line('#dac096',1.65,[X-1.1,Y-.55*dir,X+1.1,Y+.55*dir]);
    }else if(s[i]===1){
      const x=X+(rand()-.5)*1.4,y=Y+(rand()-.5)*1.2,L=1.6+rand()*2;
      const green=rand()>.52?['#637d58','#415e4d','#94a16d']:['#819059','#526a48','#a9ad70'];
      for(let q=0;q<2;q++){
        const w=(.36+rand()*.31)*L,dx=x+(q?1.45:-1.45),dy=y-q*.4;
        face('rgba(55,79,56,.23)',[dx-w,dy,dx+2*w,dy+.6,dx+w,dy-1]);
        face(green[1],[dx,dy-L,dx-w,dy-.6,dx,dy,dx+w,dy-.55]);
        face(green[0],[dx,dy-L,dx-w,dy-.6,dx-.1,dy-.3]);
        if(snow||rand()>.36)line(snow?'#efefe4':green[2],.4,[dx-w*.8,dy-1,dx,dy-L]);
      }
    }else if(s[i]===2){
      const x=X,y=Y+.7,width=4.5+rand()*5.7,height=5.5+rand()*7.5;
      const tipX=x+(rand()-.5)*width*.55,tipY=y-height;
      const ridge=[x-width,y,x-width*.62,y-height*.24,x-width*.42,y-height*.64,tipX-1,tipY+1.1,tipX,tipY];
      const shadow=[x+width*.55,y-height*.26,x+width,y];
      face('rgba(63,90,80,.3)',[x-width,y-.1,x,y-2,x+width*1.5,y+.35,x+1,y+1.2]);
      face(snow?'#c9d6c9':'#93a382',[...ridge,...shadow]);
      face(snow?'#809d9c':'#516e60',[tipX,tipY,...shadow,x+width*.3,y-.32,tipX-.2,y-2,tipX+.55,y-height*.5]);
      line(snow?'#4b7376':'#395e52',.52,[...ridge,...shadow]);
      const bright=snow?'#f4f0da':'#c3bd8d';
      face(bright,[tipX,tipY,tipX-1.5,tipY+2,tipX-.6,tipY+1.7,tipX,tipY+2.6,tipX+.26,tipY+.88,tipX+2,tipY+2.3]);
      for(let j=1;j<=3;j++){
        const a=j*.19;
        line('rgba(223,218,164,.46)',.35,[tipX-1-a*width*.48,tipY+1.5+a*height*.56,x-1-a*width*.66,y-height*(.42-.24*a),x-2-a*width*.76,y-.6]);
      }
    }
  }
  return canvas;
}