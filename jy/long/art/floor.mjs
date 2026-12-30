import {image,makeCanvas,shade,ellipse} from './cast.mjs';
import {drawProp} from './dress.mjs';

export const biomes=['inn','grass','desert','snow','cave','temple','city','river','court','woods','ship','peak'];
const surfaces={
  inn:['timber','stone','#583828'],grass:['grass','grass','#547646'],
  desert:['sand','sand','#b88157'],snow:['snow','snow','#bed2de'],
  cave:['cave','rock','#262c34'],temple:['stone','moss','#556654'],
  city:['slate','stone','#6b6860'],river:['grass','water','#1b6262'],
  court:['slate','slate','#595d62'],woods:['moss','moss','#3c6348'],
  ship:['timber','water','#1a6567'],peak:['shale','snow','#8babc1']
};
const sin=Math.sin,cos=Math.cos,pi=Math.PI;
function stream(seed){
  let n=(seed|0)^0x5a17c2d3;
  return ()=>{n=(Math.imul(n,1664525)+1013904223)|0;return (n>>>0)/4294967296;};
}
function idSeed(id){
  let n=316324;
  for(const s of String(id??''))n=Math.imul(n^s.charCodeAt(0),16777619);
  return n;
}
const project=(u,v)=>[(u-v)*64,(u+v)*32];
const select=(a,r)=>a[Math.floor(r()*a.length)];
function shape(c,v){
  c.beginPath();c.moveTo(...v[0]);for(let i=1;i<v.length;i++)c.lineTo(...v[i]);c.closePath();
}
function stroke(c,color,w){
  c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function line(c,a,b,ink,w){
  c.beginPath();c.moveTo(...a);c.lineTo(...b);stroke(c,ink,w);
}
function paint(c,m,left,top,w,h,scale=1,dx=0,dy=0){
  const pic=image('t-'+m);
  if(!pic)return;
  const p=c.createPattern(pic,'repeat');
  p.setTransform(new DOMMatrix([scale,0,0,scale,dx,dy]));
  c.fillStyle=p;c.fillRect(left,top,w,h);
}
function bounds(u,v,a,b){
  return [project(u,v),project(a,v),project(a,b),project(u,b)];
}
function coast(corners,r,width,tide){
  const pts=[];
  for(let k=0;k<4;k++){
    const a=corners[k],b=corners[(k+1)%4];
    const count=Math.max(18,Math.floor(Math.abs(a[0]-b[0])/5.6));
    for(let j=0;j<count;j++){
      const t=j/count;
      const f=Math.pow(sin(t*pi),.6)*width*(.5*sin(t*13+tide)+.27*sin(t*35)+.2*sin(t*67+tide)+.24*(r()-.4));
      pts.push([a[0]+(b[0]-a[0])*t+f*(a[1]>b[1]?1:-1),a[1]+(b[1]-a[1])*t+f*(a[0]>b[0]?-1:1)]);
    }
  }
  return pts;
}
function mapPaint(spec,cols,rows) {
  const biome=biomes.includes(spec?.biome)?spec.biome:'grass';
  const seed=Number.isFinite(spec?.seed)?spec.seed|0:idSeed(spec?.id);
  const rand=stream(seed);
  const [ground,surround,ink]=surfaces[biome];
  const mx=(cols-1)*.5,my=(rows-1)*.5,[cx,cy]=project(mx,my);
  const left=-rows*64-548,top=-554;
  const width=(cols+rows)*64+1096,height=(cols+rows)*32+1044;
  // A single opaque stage is shared by every animation frame. Cap its
  // physical dimensions so mobile browsers keep room for live characters.
  const ratio=Math.min(1.26,2930/width,2270/height);
  const canvas=makeCanvas(width*ratio,height*ratio);
  const c=canvas.getContext('2d');
  c.imageSmoothingQuality='high';
  c.scale(ratio,ratio);c.translate(-left,-top);
  if(biome!=='peak'){c.fillStyle=ink;c.fillRect(left-2,top-2,width+4,height+4)}
  const natural=['grass','woods','river','desert','snow'].includes(biome);
  const nautical=biome==='ship', frost=biome==='snow',cavern=biome==='cave', peak=biome==='peak';
  const indoor=biome==='inn',formal=biome==='temple'||biome==='court'||biome==='city';
  const shore=biome==='river';
  const decorations=[];
  function prop(col,row,kind,scale=1,extra={}){
    const [x,y]=project(col,row);
    decorations.push({x,y,o:{kind,scale,biome,seed:(rand()*1e7)|0,...extra}});
  }
  function still(col,row,key,size,extra={}){
    prop(col,row,'scenery',1,{key,size,...extra});
  }
  function flat(material,scale=1,dx=0,dy=0){
    paint(c,material,left-3,top-3,width+6,height+6,scale,dx,dy);
  }
  const offset=()=>Math.floor(rand()*260);
  // Queue the distant ridges in the original seed order. Paint them behind
  // the mist after the cliff, without allocating a second terrain canvas.
  let horizon;
  if(peak){
    horizon=[];
    for(let d=0;d<3;d++){
      const previous=[left-900,left-900],last=[];
      const forms=['a1201','a1205','a1210'];
      for(let x=left-40;x<left+width+200;x+=172+rand()*110){
        const centre=x,y=-148+d*176+rand()*98;
        for(let i=0;i<2;i++){
          const draw=select(forms,rand),size=(i?2.5:2.6)+rand()*1.8;
          // Keep gaps between the peaks, including the ones across the far bank.
          if(centre-previous[i]<340)continue;
          const key=draw===last[i]?forms[(forms.indexOf(draw)+1)%forms.length]:draw;
          previous[i]=centre;last[i]=key;
          const alpha=i?.12+d*.048:.16+d*.078;
          const base=y+(i?height*.67+sin(centre*.009)*112:sin(centre*.008)*75);
          horizon.push(()=>{
            // The undersides of the stone sprites must fade into the valley.
            c.save();c.globalAlpha=1;
            c.translate(centre,base-size*8);c.scale(size*168,size*54);
            const mist=c.createRadialGradient(0,0,.43,0,0,1);
            mist.addColorStop(0,'#7399ac');mist.addColorStop(1,'#7399ac00');
            c.fillStyle=mist;c.fillRect(-1,-1,2,2);c.restore();
            c.globalAlpha=alpha;
            drawProp(c,centre,base,{key,size,shadow:false},128);
          });
        }
      }
    }
    for(let i=0;i<65;i++){
      const x=left+width*rand(),y=top+height*rand(),w=120+rand()*360,h=15+rand()*43;
      horizon.push(()=>shade(c,x,y,w,h,.28,-.08,'236,244,238'));
    }
  }else flat(surround,1,0,0);
  if(cavern){
    c.fillStyle='#101725bf';c.fillRect(left,top,width,height);
  }
  let margin=nautical?.96:shore?1.98:peak?1.39:cavern?1.25:1.34;
  const rim=bounds(-margin,-margin,cols-1+margin,rows-1+margin);
  const outline=shore||cavern||peak?coast(rim,rand,shore?43:21,rand()*10):rim;
  if(shore||formal||nautical||cavern||peak||indoor){
    c.save();
    c.lineJoin='round';
    if(shore){
      shape(c,outline);
      // Bands fade into silt instead of tracing each segment of the bank.
      for(let b=70;b>=3;b-=4)stroke(c,b>=38?'#57977516':b>=16?'#88aa751d':'#dfd19930',b);
    }
    if(peak){
      // Continue the ledge into a layered, mist-covered cliff below the path.
      const face=outline.filter(([x,y])=>y>=cy-.26).sort((a,b)=>a[0]-b[0]);
      const cliff=[...face],edge=face[face.length-1],edgeL=face[0];
      for(let d=1;d<16;d++)cliff.push([edge[0]+d*8+12*sin(d*1.43),edge[1]+28*d]);
      cliff.push([edge[0]+180,cy+height],[edgeL[0]-180,cy+height]);
      for(let d=15;d>=1;d--)cliff.push([edgeL[0]-d*8+11*sin(d*2.04),edgeL[1]+28*d]);
      c.save();shape(c,cliff);c.clip();
      paint(c,'rock',left,top,width,height,1.73);
      for(let i=0;i<face.length-2;i+=3){
        const [x,y]=face[i],[xx,yy]=face[i+2];
        shape(c,[[x,y],[xx,yy],[xx+18,yy+145],[x+5,y+323]]);
        c.fillStyle=i%5?'#1e213225':'#bfccd122';c.fill();
      }
      // Fill two large slopes with fog, keeping haze continuous across
      // neighbouring stones instead of banding at every change of elevation.
      const [u,v]=rim[2];
      for(let side of [-1,1]){
        const fog=c.createLinearGradient(u,v,u+side*137,v+274);
        fog.addColorStop(0,'#11233340');fog.addColorStop(.57,'#7891a6aa');
        fog.addColorStop(1,'#90aaba');
        c.fillStyle=fog;c.fillRect(side<0?u-width:u,top,width,height);
      }
      for(let k=0;k<20;k++){
        const [x,y]=face[Math.floor(rand()*face.length)];
        shade(c,x,y+180+rand()*120,179+rand()*97,12+rand()*36,.25,-.1,'238,241,244');
      }
      c.restore();
      // Fade perpendicular to each face. The two masks meet on a physical
      // pixel boundary, so neither double erasure nor a join shows on zoom.
      const split=left+Math.round((u-left)*ratio)/ratio;
      c.save();c.globalCompositeOperation='destination-out';
      for(const side of [-1,1]){
        const wash=c.createLinearGradient(u,v,u+side*156,v+312);
        wash.addColorStop(0,'#0000');wash.addColorStop(.35,'#0000');
        wash.addColorStop(.7,'#0007');wash.addColorStop(1,'#000');
        c.fillStyle=wash;c.fillRect(side<0?split-width:split,top,width,height);
      }
      c.globalCompositeOperation='destination-over';
      for(let j=horizon.length-1;j>=0;j--)horizon[j]();
      c.globalAlpha=1;c.fillStyle='#7399ac';c.fillRect(left-2,top-2,width+4,height+4);
      c.restore();
    }
    if(nautical||formal||peak){
      for(const dy of peak?[8,3]:[nautical?34:20,12,4]){
        shape(c,outline.map(([x,y])=>[x,y+dy]));
        c.fillStyle=nautical?dy>13?'#312225':'#543224':dy>13?'#343637':'#555252';c.fill();
        stroke(c,dy>13?'#262128':'#937654',1.7);
      }
    }
    if(cavern){
      const back=outline.filter(([x,y])=>y<cy+.01).sort((a,b)=>a[0]-b[0]);
      for(let i=0;i<back.length-1;i++){
        const [x,y]=back[i],[xx,yy]=back[i+1];
        const h=98+sin(x*.02)*22+4*sin(y*.14);
        c.save();shape(c,[[x-.5,y],[xx+.5,yy],[xx+.5,yy-h],[x-.5,y-h]]);c.clip();
        paint(c,'rock',x-2,y-146,xx-x+5,184,1.48);
        if(xx>x&&i%3===0){c.fillStyle='#25172016';c.fillRect(x,y-150,xx-x+1,170);}
        c.restore();
      }
    }
    shape(c,outline);c.clip();flat(ground);
    if(shore||cavern){
      shape(c,outline);
      for(const [size,color] of shore?[[74,'#a78f5e1a'],[34,'#9e865235'],[13,'#c6a37378']]:[[109,'#19203214'],[57,'#14121a32'],[23,'#15192562'],[8,'#181c23ae']])stroke(c,color,size);
    }
    c.restore();
  }
  if(natural){
    // Dust paths are soft brush masks tied to world space. No navigation
    // hint, doorway or collectible is inferred from the ground colour.
    const tracks=biome==='woods'||biome==='grass'||shore;
    if(tracks){
      const w=Math.ceil(width/3),h=Math.ceil(height/3),matte=makeCanvas(w,h);
      const m=matte.getContext('2d');
      m.scale(1/3,1/3);m.translate(-left,-top);
      const angle=(rand()-.5)*.69,larger=rand()>.48;
      const len=(cols+rows)*41,step=10;
      for(let j=-len;j<len;j+=step){
        const f=sin(j*.007+seed)*38+cos(j*.017)*9,wx=cx+j,wy=cy+j*angle+f;
        const size=32+rand()*19+12*cos(j*.02);
        shade(m,wx,wy,size*1.6,size,.76,angle);
        if(larger)shade(m,cx+f-j*.52,cy+j*.61,size*.85,size*.6,.43,-.35);
      }
      m.globalCompositeOperation='source-in';
      paint(m,'trail',left,top,width+2,height+2,.91,offset(),offset());
      c.save();
      if(shore){shape(c,outline);c.clip();}
      c.globalAlpha=biome==='woods'?.63:.9;
      c.drawImage(matte,left,top,width,height);c.restore();
      matte.width=matte.height=1;
    }
    const loose=biome==='desert';
    const n=Math.round(cols*rows*1.7);
    for(let i=0;i<n;i++){
      const u=rand()*(cols+3)-2,v=rand()*(rows+3)-2;
      const [x,y]=project(u,v);
      if(shore&&(u<-.5||v<-.5||u>=cols||v>=rows))continue;
      if(loose||frost){
        const len=3+rand()*28;
        c.beginPath();c.moveTo(x-len,y+2);c.quadraticCurveTo(x,y-3,x+len,y+1);
        stroke(c,rand()>.51?'#fff2bf55':loose?'#88512a25':'#7398b12c',rand()*1.8+.42);
      }else{
        const f=rand();
        const key=f<.48?'p1144':f<.91?'p1145':f<.96?'p1161':'p2233';
        drawProp(c,x,y,{key,size:.035+rand()*(f<.91?.034:.078),shadow:false,alpha:.47+rand()*.33},128);
      }
    }
  }
  if(indoor||formal||nautical){
    const carpet=indoor||biome==='court';
    const f=indoor?1.46:biome==='court'?1.12:.46;
    const border=bounds(-f,-f,cols-1+f,rows-1+f);
    if(carpet){
      const a=indoor?.36+.52*rand():.12;
      const rug=bounds(a,a,cols-1-a,rows-1-a);
      c.save();shape(c,rug);c.clip();c.globalAlpha=indoor?.82:.93;
      flat('rug');c.restore();
      stroke(c,'#4c2023',4.3);stroke(c,'#c59951',1.35);
      for(const inset of [.1,.16]){
        shape(c,bounds(a+inset,a+inset,cols-a-1-inset,rows-a-1-inset));
        stroke(c,'#d9ae629c',inset>.12?.87:1.7);
      }
    }else if(!nautical){
      shape(c,border);stroke(c,'#413730a6',18);stroke(c,'#c0a78285',14);stroke(c,'#46403695',2);
    }
    if((formal&&!nautical)||indoor){
      const radius=32*Math.min(cols,rows)*(.56+rand()*.22);
      c.save();c.translate(cx,cy);c.scale(1,.5);c.globalAlpha=carpet?.27:.19;
      c.strokeStyle=carpet?'#ebbc66':'#403633';c.lineWidth=1.4;
      for(const k of [1,.974,.891,.876,.42,.39]){
        c.beginPath();c.arc(0,0,radius*k,0,pi*2);c.stroke();
      }
      for(let i=0;i<16;i++){
        c.rotate(pi/8);c.beginPath();c.moveTo(0,0);
        c.bezierCurveTo(-radius*.16,-radius*.53,-radius*.05,-radius*.58,0,-radius*.844);
        c.bezierCurveTo(radius*.05,-radius*.58,radius*.16,-radius*.53,0,0);c.stroke();
        for(let j=0;j<3;j++){
          const q=radius*(.907+j*.022);line(c,[-radius*.05,-q],[radius*.05,-q],c.strokeStyle,1.8);
        }
      }
      c.restore();
    }
    if(nautical){
      shape(c,outline);stroke(c,'#4c291d',15);stroke(c,'#b67840',11);stroke(c,'#4f291d',5);
      for(let i=0;i<2;i++){
        const [x,y]=rim[i*2],s=i?1:-1;
        for(const sign of [-1,1]){
          line(c,[x,y],[x+sign*126,y-s*63],'#29180e',5);
          line(c,[x,y],[x+sign*126,y-s*63],'#d49a5b',2.5);
        }
      }
    }
  }
  if(!natural||frost)for(let i=0;i<cols*rows*.41;i++){
    const u=rand()*cols,v=rand()*rows,[x,y]=project(u,v);
    shade(c,x,y,8+rand()*53,5+rand()*14,.045,rand()-.5,cavern?'253,186,113':'50,39,41');
  }
  return {canvas,ratio,c,left,top,width,height,ink,seed,rand,biome,cols,rows,mx,my,cx,cy,decorations,prop,still,offset};
}

function dressMap(map){
  const {c,biome,cols,rows,mx,my,cx,cy,left,top,width,height,seed,rand,decorations,prop,still}=map;
  const back=(side,t,depth)=>side?[depth,t]:[t,depth];
  const isHall=['inn','city','court','temple'].includes(biome);
  const isDeck=biome==='ship';
  const tree=biome==='woods',isSnow=biome==='snow',peak=biome==='peak';
  if(isHall||isDeck){
    // Project half-cell modules along both rear runs. The corner post is
    // painted last so its trim hides the joined ends of the two structures.
    const d=isDeck?-.92:-1.27;
    if(isDeck)gunwale(c,cols,rows,false);
    let previous=-1;
    for(const side of [0,1]){
      const count=side?rows:cols;
      const mid=Math.floor(count/2);
      for(let i=0;i<2*(count+2);i++){
        const t=d+.25+.5*i;
        const [u,v]=back(side,t,d),close=Math.abs(t-mid)<.86;
        let key=isDeck?'w1511':biome==='inn'?pickWindow(i):biome==='city'?(i%7===0?'w1015':'w890'):
          biome==='temple'?(i%3===0?'w917':'w924'):pickWindow(i);
        if(!isDeck&&i%7===1&&!close)key='w974';
        if(!isDeck&&close)key=biome==='temple'?'w1952':'w1134';
        const [xx,yy]=project(u,v);
        shade(c,xx+(side?23:-23),yy+12,81,24,.26,side?.34:-.34);
        if(!isDeck)still(u,v,key,.544,{axis:'width',shadow:false,flip:!!side});
        if(i%6===4){
          const [aa,bb]=back(side,t,d+.48);
          if(!isDeck)prop(aa,bb,'lantern',.93,{seed:2});
        }
      }
      const bank=biome==='inn'?[1202,1217,1317,1247,1261,1375]:biome==='city'?[1392,1245,1210,1355,1261]:
        biome==='temple'?[1345,1284,1292,1325,1302,1279]:biome==='court'?[1351,1345,1279,1202,1310]:[1247,1355,1245,1260];
      for(let j=.32;j<count-.2;j+=2.1+rand()*.52){
        if(Math.abs(j-mid)<.9)continue;
        const [u,v]=back(side,j,d+.52);
        let id=select(bank,rand);
        if(id===previous)id=bank[(bank.indexOf(id)+1)%bank.length];
        previous=id;
        const h=id===1247?.395:id===1392?.51:id===1261||id===1260?.43:.54+rand()*.28;
        still(u,v,'p'+id,h,{flip:!!side});
      }
      for(let i=0;i<count*2+1;i++){
        const t=i*.5-.07;
        const [u,v]=back(side,t,(side?cols:rows)+.18);
        if(Math.abs(t-mid)<.77)continue;
        if(isDeck)continue;
        const key='w1413';
        still(u,v,key,.534,{axis:'width',flip:!!side,shadow:false});
      }
    }
    if(!isDeck)still(d,d,'w974',1.77,{shadow:false});
    if(!isDeck){
      const treeKind=biome==='city'?'tree':biome==='temple'?'pine':'plum';
      for(let i=0;i<Math.max(cols,rows)+10;i++){
        const [u,v]=back(i%2,rand()*(i%2?rows:cols)+1,-1.93-rand()*3);
        prop(u,v,treeKind,1.14+rand()*.48);
      }
      for(const [u,v] of [[cols+1.78,1],[.18,rows+1.78],[cols+2.64,rows+2.64]]){
        prop(u,v,treeKind,.84+rand()*.18);still(u+.54,v-.6,'p1474',.55);
      }
      still(mx,-4.7,biome==='temple'?'a1393':biome==='city'?'a1424':'a1429',3.2);
      still(-4.4,my,'a1424',2.42,{flip:true});
    }else{
      still(-.36,-.3,'p2750',1.37);
      still(cols+3,1,'boat',1.65,{flip:true,shadow:false});
      still(1,rows+3.4,'boat',1.83,{shadow:false});
    }
  }else{
    const plans={
      grass:['tree','tree','plum','bush','rock','pine','flowers'],
      snow:['pine','pine','pine','rock','boulder'],
      desert:['rock','stone','stone','boulder','flag'],
      woods:['tree','pine','bamboo','pine','tree','bush','rock'],
      peak:['pine','rock','boulder','stone'],
      cave:['stone','rock','column','boulder'],
      river:['bamboo','tree','stone','flowers','bush']
    };
    const pool=plans[biome]||plans.grass;
    const reach=biome==='river'?2.2:peak?.76:biome==='cave'?.68:6;
    for(let i=0;i<(cols+rows)*(tree?6.2:biome==='desert'?1.7:peak?1.2:biome==='cave'?1.6:3.55);i++){
      const side=i%4,t=rand()*((side%2?rows:cols)+2)-1;
      const near=side>1;
      const depth=(peak||biome==='cave'?.51:.6)+rand()*reach;
      const [u,v]=back(side%2,t,near?(side%2?cols:rows)-1+depth:-depth);
      let kind=select(pool,rand);
      if((peak||biome==='cave')&&(t<-.18||t>=(side%2?rows:cols)-.5))continue;
      if(biome==='cave'&&near&&rand()<.68)continue;
      if(biome==='desert'&&kind==='flag'&&rand()<.68)continue;
      if(near&&t>0&&t<(side%2?rows:cols)&&depth<1.02)continue;
      if(near&&depth<2.41&&['tree','pine','bamboo','plum','column'].includes(kind))kind=isSnow?'rock':'stone';
      if(biome==='river'&&depth>1.42)kind='lotus';
      if(near&&depth<1.75&&(peak||biome==='cave'))kind='stone';
      if(biome==='river'&&side===1&&Math.abs(t-my)<1.25)continue;
      prop(u,v,kind,(near?.75:.91)+rand()*(tree?.66:.49),{flip:rand()<.38});
    }
    if(isSnow||peak||biome==='desert'){
      const arid=biome==='desert';
      for(let i=0;i<(peak?0:6);i++){
        const [u,v]=back(i%2,(i>>1)*3.65,-3.5-rand()*1.4);
        still(u,v,arid?'a1194':isSnow?'a1205':select(['a1205','a1201'],rand),2+rand()*1.86,{flip:i%2===1});
      }
      if(arid){
        still(-2,my,'a1445',2.14);
        still(mx+3,-2.4,'a1394',1.77);
      }else if(peak)still(-1.36,my,'a1436',1.79,{dy:37,shadow:false});
    }
    if(biome==='grass')still(-3,my,'a1429',2.31);
    if(biome==='river'){
      still(-2.6,my,'bridge',2.56,{axis:'width',shadow:false});
      still(cols+2.82,1.4,'boat',1.91,{flip:true,shadow:false});
      still(1,rows+2.72,'boat',1.26,{shadow:false});
      still(mx+1,-3.48,'a1378',1.31,{shadow:false});
      const shoreRand=stream(seed^751381);
      for(let i=0;i<135;i++){
        const side=i%4,dist=-1.68+shoreRand()*.61,near=side%2?cols:rows;
        const [u,v]=back(side%2,shoreRand()*(side%2?rows:cols),side>1?near-1-dist:dist);
        const k=shoreRand(),size=.039+shoreRand()*.047;
        if(k<.65)still(u,v,k<.32?'p1144':'p1145',size,{shadow:false,alpha:.72,flip:i%2===0});
        else if(k<.85)still(u,v,i%2?'p1870':'p1639',size*.55,{shadow:false,alpha:.82});
        else if(k<.925)still(u,v,'p1182',size*1.63,{shadow:false});
      }
    }
    if(biome==='cave'){
      for(let i=0;i<cols+rows;i++){
        const [u,v]=back(i%2,rand()*(i%2?rows:cols),-.72-rand()*.53);
        still(u,v,select(['p1639','p1640','p1873','p1874'],rand),.54+rand()*.52,{axis:'width',shadow:false});
      }
      prop(cols-1,-.64,'fire',1.12);prop(-.78,rows-1,'fire',1.22);
      still(-.42,.18,'p2037',1.31);
    }
  }
  const score=o=>o.y-(o.o.key?.startsWith('a')?24:0);
  decorations.sort((a,b)=>score(a)-score(b));
  const spire=peak&&project(-1.36,my);
  for(const {x,y,o} of decorations){
    // Keep scattered rocks and pines out of the tower's apron.
    if(spire&&!o.key&&Math.abs(x-spire[0])<79&&Math.abs(y-spire[1])<61)continue;
    if(o.key==='w1413'){
      // Lower the rail in world height only. Preserve the ±1:2 floor slope
      // and horizontal length so the balusters stay vertical and join up.
      const z=.4;
      c.save();c.translate(x,y);
      c.transform(1,(o.flip?-.5:.5)*(1-z),0,z,0,0);
      drawProp(c,0,0,o,128);c.restore();
      continue;
    }
    if(o.key==='a1436')towerFoot(c,x,y);
    drawProp(c,x,y,o,128);
  }
  if(isDeck)gunwale(c,cols,rows,true);
  function pickWindow(i){return i%4===1?'w1124':i%4===2?'w1134':'w917';}
  const cave=biome==='cave',night=cave||biome==='woods';
  const sideLight=rand()<.5?-1:1;
  c.save();
  const g=c.createLinearGradient(cx+sideLight*700,cy-440,cx-sideLight*360,cy+580);
  g.addColorStop(0,night?'#e8c27b43':'#f8d18e3c');g.addColorStop(.56,'#cde8ed02');g.addColorStop(1,cave?'#14172d65':'#18294636');
  c.fillStyle=g;c.fillRect(left,top,width,height);
  if(tree||biome==='grass'||biome==='river')for(let i=0;i<22;i++){
    const [u,v]=project(rand()*(cols+3)-2,rand()*(rows+3)-2);
    shade(c,u,v,65+rand()*140,15+rand()*70,.095,-.1,rand()>.54?'10,32,49':'250,224,152');
  }
  if(isHall||cave)for(let i=0;i<7;i++){
    const [u,v]=back(i%2,rand()*(i%2?rows:cols),-.15);
    const xy=project(u,v);shade(c,xy[0],xy[1],170,96,.14,-.12,'238,158,68');
  }
  if(cave||isHall||tree){
    const rim=c.createRadialGradient(cx,cy,Math.min(cols,rows)*22,cx,cy,Math.max(cols,rows)*76);
    rim.addColorStop(0,'#15202a00');rim.addColorStop(1,cave?'#0a131bc2':'#12223354');
    c.fillStyle=rim;c.fillRect(left,top,width,height);
  }
  c.restore();

  // Blend an enlarged camera view into matching continuous terrain. The
  // fade lies outside reach of the walkable grid and never erases a role.
  c.save();c.globalCompositeOperation='destination-out';
  for(const [x,y,dx,dy] of [[left,0,198,0],[left+width,0,-198,0],[0,top,0,162],[0,top+height,0,-162]]){
    const feather=c.createLinearGradient(x,y,x+dx,y+dy);
    feather.addColorStop(0,'#000');feather.addColorStop(.08,'#000');
    feather.addColorStop(1,'#0000');
    c.fillStyle=feather;
    c.fillRect(dx?Math.min(x,x+dx):left,dy?Math.min(y,y+dy):top,Math.abs(dx)||width,Math.abs(dy)||height);
  }
  c.restore();
}
export function createMap(spec={},options={}){
  const cols=Math.max(1,options.cols|0||9),rows=Math.max(1,options.rows|0||8),tile=options.tile||128;
  const props=options.obstacles||[];
  let state;
  function bake(){
    if(state)return state;
    if(!image('land')||!image('t-water')||!image('t-grass'))return;
    const map=mapPaint(spec,cols,rows);dressMap(map);
    const {canvas,left,top,width,height,ink,biome}=map;
    return state={canvas,left,top,width,height,ink,biome};
  }
  function draw(ctx,ox,oy,scale=1){
    if(!(scale>0))return;
    const z=tile*scale/128;
    const s=bake();
    ctx.save();ctx.translate(ox,oy);ctx.scale(z,z);
    if(!s){ctx.fillStyle=surfaces[spec.biome]?.[2]||'#587457';ctx.fillRect(-9000,-9000,18000,18000);ctx.restore();return;}
    const {canvas,left,top,width,height,ink,biome}=s;
    const m=ctx.getTransform(),w=ctx.canvas.width,h=ctx.canvas.height;
    const x=-m.e/m.a,y=-m.f/m.d,ww=w/m.a,hh=h/m.d;
    if(x<left+200||y<top+165||x+ww>left+width-200||y+hh>top+height-165){
      ctx.fillStyle=ink;ctx.fillRect(x-4,y-4,ww+8,hh+8);
      paint(ctx,surfaces[biome][1],x-4,y-4,ww+8,hh+8);
      if(biome==='cave'){ctx.fillStyle='#0e1522d9';ctx.fillRect(x-4,y-4,ww+8,hh+8);}
      else if(biome==='peak'){ctx.fillStyle='#799badab';ctx.fillRect(x-4,y-4,ww+8,hh+8);}
    }
    ctx.drawImage(canvas,left,top,width,height);ctx.restore();
  }
  function dispose(){if(state){state.canvas.width=state.canvas.height=1;state=undefined;}}
  return {cols,rows,tile,props,draw,dispose};
}
export function background(spec={},width=1280,height=720){
  if(typeof spec==='string')spec={biome:spec};
  const out=makeCanvas(width,height),ctx=out.getContext('2d');
  const map=createMap(spec,{cols:9,rows:8});
  const z=Math.max(width/1460,height/990);
  map.draw(ctx,width*.5-z*32,height*.54-z*240,z);
  map.dispose();return out;
}

// The spire's world-map anchor sits below its visible base. A stone
// buttress carries the outer half of the building back into the cliff.
function towerFoot(c,x,y){
  c.save();c.translate(x,y);
  const face=(p,ink)=>{
    shape(c,p);c.fillStyle=ink;c.fill();stroke(c,'#30343e',1.4);
  };
  shade(c,18,14,85,25,.4,.13);
  shade(c,-16,35,53,15,.44,-.1);
  face([[-64,-3],[0,29],[0,42],[-21,35],[-40,33],[-58,38],[-64,33]],'#454750');
  face([[0,29],[64,-3],[64,11],[0,43]],'#575659');
  line(c,[-63,17],[-31,33],'#2d3545',1.2);
  line(c,[-49,26],[-49,35],'#2d3545',1.2);
  line(c,[-56,17],[-56,21],'#2d3545',1.2);
  for(let k=0;k<3;k++){
    const h=4-k*4.5,w=64-k*5;
    face([[-w,h],[0,h+w*.5],[w,h],[w,h+4],[0,h+w*.5+4],[-w,h+4]],k===2?'#a09075':'#797269');
    line(c,[-w,h],[0,h+w*.5],'#d6b489',1.5);
    line(c,[0,h+w*.5],[w,h],'#a79a89',1.5);
  }
  face([[-54,-5],[0,-32],[54,-5],[0,22]],'#918575');
  shade(c,0,-2,58,26,.64);
  drawProp(c,-54,42,{key:'p1640',size:.31,axis:'width',shadow:false},128);
  c.restore();
}

function gunwale(c,cols,rows,front=false){
  const deck=bounds(-.96,-.96,cols-.04,rows-.04);
  const lift=([x,y],z)=>[x,y-z];
  function timber(a,b,w){
    line(c,a,b,'#39201a',w+3);line(c,a,b,'#8f4831',w);
    line(c,lift(a,w*.26),lift(b,w*.26),'#e7ab68',.9+w*.11);
  }
  for(let edge of (front?[1,2]:[0,3])){
    const a=deck[edge],b=deck[(edge+1)%4],steps=edge%2?rows:cols;
    const along=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const h=front?19:42;
    for(let i=0;i<=steps;i++){
      const foot=along(i/steps);
      timber(foot,lift(foot,h+6),7.3);
      ellipse(c,foot[0],foot[1]-h-6,5,2,'#e5b575');
      if(i===0||i===steps)continue;
      for(const j of [-3,2,6])line(c,[foot[0]-5,foot[1]-h*.5-j],[foot[0]+4,foot[1]-h*.5-j+1],'#dbc185',1.4);
      if(front)continue;
      for(let j=1;j<=2;j++){
        const p=along((i-j/3)/steps);timber(p,lift(p,h),3.5);
      }
    }
    timber(a,b,9.2);
    timber(lift(a,h),lift(b,h),6.3);
    if(!front)timber(lift(a,h*.34),lift(b,h*.34),3);
  }
  if(front)return;
  const a=deck[0],mast=lift(a,350);
  timber(a,mast,17);
  const boom=[lift([a[0]-234,a[1]+91],262),lift([a[0]+112,a[1]-53],262)];
  timber(...boom,10);
  for(const dir of [-1,1]){
    const foot=dir>0?deck[1]:deck[3];
    const end=[foot[0]*.58+a[0]*.42,foot[1]*.58+a[1]*.42-37];
    line(c,mast,end,'#482a1f',3.6);line(c,lift(mast,1),lift(end,1),'#d7ad74',1.7);
  }
  const l=boom[0],r=boom[1],height=122;
  c.beginPath();c.moveTo(...l);c.lineTo(...r);
  c.quadraticCurveTo(r[0]+10,r[1]+61,r[0]-4,r[1]+height);
  c.lineTo(l[0]+13,l[1]+height);c.quadraticCurveTo(l[0]-13,l[1]+56,...l);
  const sun=c.createLinearGradient(...l,...r);
  sun.addColorStop(0,'#c59051');sun.addColorStop(.41,'#edd194');sun.addColorStop(1,'#bd7b44');
  c.fillStyle=sun;c.fill();stroke(c,'#6e4426',2);
  for(let i=1;i<=6;i++)timber([l[0]+i*.57,l[1]+height*i/6],[r[0]+1,r[1]+height*i/6],i===6?4.2:2.24);
  for(let j=0;j<8;j++){
    const q=(j+.5)/8,x=l[0]+(r[0]-l[0])*q,y=l[1]+(r[1]-l[1])*q;
    line(c,[x,y],[x+3,y+height],'#84593268',.91);
  }
}
