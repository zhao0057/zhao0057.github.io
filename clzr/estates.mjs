const width=480;
// Scripts 16/33 and 94 choose one location per treasure. Unselected
// alternatives are ordinary mountains. Recheck after story changes or loads.
const treasureSites=new Set([5,84,85,67,90,91]);
export function visibleGate(game,id){
  return treasureSites.has(id)&&!game.canEnter(id)?undefined:id;
}
const instances=new WeakMap();
const cell=(x,y)=>x+y*width;
const screen=(x,y,z=0)=>[(x-y)*64,(x+y)*32-z];
const restored=[
  [51,221,1446,12,'w1412'],
  [223,285,1447,40,'w1423'],
  [225,306,1448,103,'w1371'],
  [343,206,1449,69,'w1435'],
];
const palettes={
  courtyard:['#b8aa8b','#d9c69f','#8b7660','#5b5446','#99825e','#ded0aa','#6e4037'],
  garden:['#a99c81','#c7be9b','#7c7761','#494a3f','#8d805f','#d9d3ad','#5c6053'],
  market:['#b7a17c','#d1ba93','#8a755d','#594c3f','#a3895b','#ead3a0','#76513c'],
  inn:['#b79b72','#dbc298','#8d7255','#624a33','#a88b5b','#e6cf9e','#754e38'],
};

// These footprints follow the stationary original building cells and the
// last approach tile in each district. Coordinates are only used for drawing.
const districts=[
  {style:'courtyard', anchor:[343,206,1449],
    slabs:[[340.49,204.48,344.55,206.56]],
    routes:[[[342,207.28],[342,206.98],[342,206.38],[342,205.66]],[[342,205.84],[343.09,205.84]]],
    walks:[[341.77,206.45,342.23,206.86],[341.54,205.53,343.47,206.11]],
    steps:[[341.77,206.49,342.23,206.83]],
    lanterns:[[341.54,206.53,1],[342.53,206.53,-1]],
    walls:[[[340.55,204.54],[344.47,204.54]],[[340.55,204.54],[340.55,206.47]],[[344.47,204.54],[344.47,206.47]],
      [[340.55,206.47],[341.56,206.47]],[[342.54,206.47],[344.47,206.47]]],
    beds:[[340.85,204.77,.16],[344.18,204.77,.19],[340.8,206.22,.16],[344.22,206.25,.15],
      [341.38,206.26,.16],[342.7,206.37,.15]],
    plants:[[341,205,-.36,-.33,'w1014',.72],[344,205,.35,-.31,'w1100',.52],[341,206,-.36,.26,'w1014',.45],
      [341,206,.36,.25,'w844',.53],[343,206,-.32,.36,'w844',.5],[344,205,.38,.36,'w843',.42]],
  },
  {style:'garden',anchor:[332,195,1385],
    slabs:[[323.49,196.64,326.52,198.55],[326.56,195.52,327.48,199.44]],
    routes:[[[329.0,201.86],[328.27,201.86],[328.27,200.88],[326.02,200.88],[326.02,199.55]],
      [[330,195.98],[330,195.43],[330,195.06],[331.02,195.06]]],
    walks:[[325.84,199.32,326.21,199.72]],
    walls:[[[324.57,198.46],[325.46,198.46]],[[327.43,196.4],[327.43,198.42]]],
    beds:[[324.07,198.15,.17],[326.03,197.23,.22],[327.13,198.8,.15]],
    plants:[[324,198,-.34,.28,'w1014',.55],[327,196,.35,-.32,'w1100',.52]],
  },
  {style:'market',anchor:[359,228,1392],
    slabs:[[361.46,226.45,362.57,227.54]],
    routes:[[[362,230.95],[362,229.52],[362,228.32],[362,227.53]],[[359,229.28],[359,228.65],[358.96,228.14]]],
    walks:[[361.83,227.42,362.16,227.78]],
    walls:[[[361.51,226.5],[362.53,226.5]],[[362.53,226.5],[362.53,227.46]]],
    beds:[[362.33,227.32,.17],[361.69,226.7,.14]],
    plants:[[362,227,.37,-.29,'w1014',.65]],
  },
  {style:'inn',anchor:[102,373,1370],
    slabs:[[103.42,370.48,104.58,371.55],[101.52,368.53,103.49,370.52]],
    routes:[[[102,374.13],[102,373.45]],[[104,375.0],[104,373.76],[104,372.43],[104,371.5]]],
    walks:[[103.82,371.3,104.18,371.76]],
    walls:[[[103.49,370.56],[104.5,370.56]],[[104.5,370.56],[104.5,371.42]],[[101.57,370.44],[102.45,370.44]]],
    beds:[[103.67,370.74,.18],[104.29,371.37,.13],[102.24,369.69,.16]],
    plants:[[104,371,.38,-.32,'w1032',.58]],
  },
  {style:'market',anchor:[141,432,1391],
    slabs:[[135.5,431.5,138.54,434.46],[142.55,431.45,144.49,432.53],[143.47,433.47,144.54,435.46]],
    routes:[[[144,435.96],[144,435.42]],[[141,433.43],[141,432.85],[141,432.42]],
      [[134.86,434.34],[134.86,433.13],[135.6,433.13]]],
    walks:[[143.8,435.13,144.2,435.66],[135.35,432.94,135.71,433.28]],
    walls:[[[136.52,431.56],[137.44,431.56]],[[136.55,434.4],[137.44,434.4]],[[144.48,433.56],[144.48,435.32]],[[143.51,434.47],[143.51,435.34]]],
    beds:[[136.69,431.94,.17],[138.2,433.24,.17],[144.26,433.79,.16],[143.75,435.2,.16]],
    plants:[[136,433,-.38,-.32,'w1014',.56],[144,434,.37,-.22,'w1014',.63]],
  },
  {style:'inn',anchor:[51,221,1446],
    slabs:[],routes:[[[51,218.96],[51,219.7],[51,220.26],[51,220.63]]],
    walks:[[50.82,220.15,51.18,220.63]],walls:[],beds:[],plants:[],
  },
  {style:'courtyard',anchor:[223,285,1447],
    slabs:[],routes:[[[221,286.35],[221,285.41],[221,285.12]]],
    walks:[[220.77,285.13,221.23,285.7]],steps:[[220.75,285.20,221.25,285.57]],walls:[],beds:[],plants:[],
  },
  {style:'garden',anchor:[225,306,1448],
    slabs:[],routes:[[[224,307.26],[224,306.68],[224,306.33]],[[224.13,306.53],[225.2,306.53]]],
    walks:[[223.82,306.29,224.19,306.74]],walls:[],beds:[],plants:[],
  },
];

function geometry(plan){
  const points=plan.routes.flat();
  for(const [x0,y0,x1,y1] of plan.slabs)points.push([x0,y0],[x1,y0],[x1,y1],[x0,y1]);
  const projected=points.map(([x,y])=>screen(x,y));
  const xs=projected.map(p=>p[0]),ys=projected.map(p=>p[1]);
  return {...plan,box:[Math.min(...xs)-100,Math.min(...ys)-125,Math.max(...xs)+100,Math.max(...ys)+90]};
}
const plans=districts.map(geometry);

export function worldEstates(game){
  let result=instances.get(game);
  if(result)return result;
  const replacements=new Map();
  const scenes=new Map();
  const sprites=new Map();
  const lamps=new Map();
  // The last four world buildings have source markers but no HD atlas entries.
  // Reuse nearby architectural styles at the original symbol coordinates.
  for(const [x,y,building,scene,key] of restored){
    const at=cell(x,y);
    if(game.symbols.get(at)===scene&&(game.world[2][at]>>1)===building)replacements.set(at,key);
  }
  // The third map points to a walkable tile in front of its mountain.
  // Attach the drawing to the summit, not the avatar's approach tile.
  if(game.symbols.get(cell(45,34))===85&&(game.world[2][cell(44,33)]>>1)===1206)
    scenes.set(cell(44,33),85);
  const symbol=cell(343,206);
  if(replacements.has(symbol)){
    for(const [x,y] of [[341,205],[341,206],[343,206],[344,205],[344,206]]){
      scenes.set(cell(x,y),69);
    }
  }
  const nearby=plans.filter(({anchor:[x,y,id]})=>(game.world[2][cell(x,y)]>>1)===id);
  for(const {plants,lanterns=[]} of nearby){
    for(const [x,y,dx,dy,key,scale] of plants){
      const at=cell(x,y),list=sprites.get(at)??[];
      list.push({key,x:x+dx,y:y+dy,scale});
      sprites.set(at,list);
    }
    for(const [x,y,side] of lanterns){
      const at=cell(Math.floor(x),Math.floor(y)),list=lamps.get(at)??[];
      list.push({x,y,side});
      lamps.set(at,list);
    }
  }
  result={replacements,scenes,sprites,lamps,plans:nearby};
  instances.set(game,result);
  return result;
}

function polygon(c,points,ink){
  c.beginPath();c.moveTo(...points[0]);
  for(let k=1;k<points.length;k++)c.lineTo(...points[k]);
  c.closePath();
  if(ink){c.fillStyle=ink;c.fill()}
}
function corners([x0,y0,x1,y1],z=0){
  return [screen(x0,y0,z),screen(x1,y0,z),screen(x1,y1,z),screen(x0,y1,z)];
}
function stroke(c,points,width,ink){
  c.beginPath();c.moveTo(...points[0]);
  for(let k=1;k<points.length;k++)c.lineTo(...points[k]);
  c.lineWidth=width;c.strokeStyle=ink;c.stroke();
}
function seam(c,a,b){
  stroke(c,[a,b],1.35,'#50433252');
  stroke(c,[[a[0],a[1]+1.1],[b[0],b[1]+1.1]],.65,'#f7e5ba64');
}
function terrace(c,rect,palette,pattern,trim=true){
  const [base,light,side,dark]=palette;
  const z=trim?4:1.7;
  const ground=corners(rect),top=corners(rect,z);
  polygon(c,ground,'#292a1f35');c.lineWidth=9;c.strokeStyle='#30261e21';c.stroke();
  polygon(c,[top[1],top[2],ground[2],ground[1]],side);
  polygon(c,[top[2],top[3],ground[3],ground[2]],dark);
  polygon(c,top,base);
  c.globalAlpha=.26;c.fillStyle=pattern;c.fill();c.globalAlpha=1;
  c.save();c.clip();
  const [x0,y0,x1,y1]=rect;
  const stride=trim?.237:.164;
  for(let j=0,y=y0+stride*.62;y<y1;y=y0+stride*(++j+.62)){
    seam(c,screen(x0,y,z),screen(x1,y,z));
    let i=0;
    for(let x=x0+stride*(j%2?.27:.77);x<x1;x+=stride,i++){
      if(trim&&(i*11+j*7)%5<2){
        const shade=(i*3+j*13)%7<3?'#624b362b':'#eee1bd33';
        polygon(c,corners([x+.012,y+.012,Math.min(x+stride-.012,x1),Math.min(y+stride-.012,y1)],z),shade);
      }
      seam(c,screen(x,y,z),screen(x,Math.min(y+stride,y1),z));
    }
  }
  c.restore();
  if(trim){
    const rim=corners([x0+.08,y0+.08,x1-.08,y1-.08],z);
    polygon(c,rim);c.lineWidth=3;c.strokeStyle=side;c.stroke();
    polygon(c,top);c.strokeStyle=dark;c.lineWidth=2;c.stroke();
    stroke(c,[top[3],top[0],top[1]],1.8,light);
    stroke(c,[top[1],top[2],top[3]],1.25,'#e6cd9b9c');
  }
}

function stairs(c,[x0,y0,x1,y1],palette){
  const tread=(y1-y0)/3;
  for(let i=0;i<3;i++){
    const z=(3-i)*1.3,y=y0+tread*i;
    const top=corners([x0,y,x1,y+tread],z);
    polygon(c,top,i%2===0?palette[0]:palette[1]);
    stroke(c,[top[2],top[3]],2,palette[2]);
    stroke(c,[top[0],top[1]],.9,'#ffebc6b8');
  }
}

function track(c,points,palette,pattern){
  const line=points.map(([x,y])=>screen(x,y));
  c.lineCap='round';c.lineJoin='round';
  stroke(c,line,43,'#80603b29');
  stroke(c,line,32,palette[4]+'a8');
  c.globalAlpha=.54;stroke(c,line,28,pattern);c.globalAlpha=1;
  stroke(c,line,18,palette[5]+'34');
}
function buttress(c,[x,y],h,palette){
  const base=corners([x-.055,y-.055,x+.055,y+.055]);
  const top=corners([x-.062,y-.062,x+.062,y+.062],h+2);
  polygon(c,[top[1],top[2],base[2],base[1]],palette[2]);
  polygon(c,[top[2],top[3],base[3],base[2]],palette[3]);
  polygon(c,top,palette[1]);c.lineWidth=1;c.strokeStyle=palette[3];c.stroke();
}
function wall(c,points,palette){
  const [[x0,y0],[x1,y1]]=points;
  const h=13,alongX=y0===y1;
  const a=screen(x0,y0),b=screen(x1,y1),A=screen(x0,y0,h),B=screen(x1,y1,h);
  stroke(c,[[a[0],a[1]+3],[b[0],b[1]+3]],8,'#30251d38');
  polygon(c,[a,b,B,A],alongX?palette[0]:palette[2]);
  stroke(c,[a,b],2.5,palette[3]);
  stroke(c,[[a[0],a[1]-2.8],[b[0],b[1]-2.8]],1.2,'#e8d5ad83');
  stroke(c,[[A[0],A[1]+2],[B[0],B[1]+2]],4,palette[3]);
  stroke(c,[A,B],4,palette[6]);
  stroke(c,[[A[0],A[1]-.9],[B[0],B[1]-.9]],1.15,palette[1]);
  const length=Math.hypot(x1-x0,y1-y0),posts=Math.max(1,Math.ceil(length/.64));
  for(let j=0;j<=posts;j++){
    const t=j/posts;
    buttress(c,[x0+(x1-x0)*t,y0+(y1-y0)*t],h,palette);
  }
}
function garden(c,[x,y,r],palette){
  const points=corners([x-r,y-r,x+r,y+r],1);
  polygon(c,points,'#536044');c.lineWidth=3;c.strokeStyle=palette[3];c.stroke();
  const inner=corners([x-r*.77,y-r*.77,x+r*.77,y+r*.77],1);
  polygon(c,inner,'#6b7951');
  const [u,v]=screen(x,y);
  for(let i=0;i<8;i++){
    const a=i*2.39996,b=Math.sqrt((i+.5)/8);
    const cx=u+Math.cos(a)*r*95*b,cy=v+Math.sin(a)*r*42*b;
    c.beginPath();c.ellipse(cx,cy,2.4+(i%3),1.5,.5,0,Math.PI*2);
    c.fillStyle=i%3===0?'#c59679':i%3===1?'#9c9f68':'#7f8956';c.fill();
  }
}

export function paintEstateLantern(c,u,v,side){
  c.save();
  const tip=[u+side*12,v-43],body=[tip[0],tip[1]+10];
  stroke(c,[[u-4,v+2],[u+7,v+3]],4,'#3b2e2255');
  stroke(c,[[u,v],[u,v-46],[tip[0],v-46],tip],4.5,'#402720');
  stroke(c,[[u-1,v-1],[u-1,v-45],[tip[0],v-47]],1.25,'#af7950');
  stroke(c,[[u,v-37],[u+side*8,v-45]],2.1,'#55392c');
  const silk=c.createLinearGradient(body[0]-7,body[1]-3,body[0]+8,body[1]+5);
  silk.addColorStop(0,'#8f3128');silk.addColorStop(.41,'#d94d38');silk.addColorStop(.77,'#ad372c');silk.addColorStop(1,'#6f2b25');
  c.beginPath();c.ellipse(...body,7.5,8.4,0,0,Math.PI*2);
  c.fillStyle=silk;c.fill();c.lineWidth=1.35;c.strokeStyle='#5e2920';c.stroke();
  const [hx,hy]=body;
  for(const d of [-3,3]){
    c.beginPath();c.moveTo(hx+d*.54,hy-7);c.quadraticCurveTo(hx+d*1.55,hy,hx+d*.54,hy+7);
    c.lineWidth=.75;c.strokeStyle='#ecab65a9';c.stroke();
  }
  stroke(c,[[hx-3.8,hy-8],[hx+3.8,hy-8]],1.8,'#dbac65');
  stroke(c,[[hx-3.1,hy+8],[hx+3.1,hy+8]],1.5,'#d5a15b');
  stroke(c,[[hx,hy+8],[hx,hy+15]],1.85,'#d89e59');
  stroke(c,[[hx+1.2,hy+11],[hx+1.3,hy+15]],.65,'#91372c');
  c.restore();
}

export function paintEstateGround(c,game,left,top,size,pattern){
  const {plans}=worldEstates(game);
  for(const plan of plans){
    const [x0,y0,x1,y1]=plan.box;
    if(x0>left+size||x1<left||y0>top+size||y1<top)continue;
    const palette=palettes[plan.style];
    c.save();
    for(const path of plan.routes)track(c,path,palette,pattern('trail'));
    for(const slab of plan.slabs)terrace(c,slab,palette,pattern('stone'));
    for(const walk of plan.walks)terrace(c,walk,palette,pattern('stone'),false);
    for(const step of plan.steps??[])stairs(c,step,palette);
    for(const bed of plan.beds)garden(c,bed,palette);
    for(const wallEdge of plan.walls)wall(c,wallEdge,palette);
    c.restore();
  }
}
