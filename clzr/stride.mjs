// One input advances exactly one cell on the original isometric map.
// The same facing is used for walking, examining objects and aiming in battle.
import {DIR,dirOf} from './game.mjs';

export const directions={up:0,right:1,left:2,down:3};
export const headings={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'};

export function stepRule(g,dir,p=g.s){
  const face=directions[dir], [dx,dy]=DIR[face];
  const to={x:p.x+dx,y:p.y+dy};
  if(g.sc<0&&to.x>=0&&to.y>=0&&to.x<480&&to.y<480){
    const enter=g.gates.get(to.y*480+to.x);
    if(enter!=null)return {to,face,enter};
  }
  return g.pass(to.x,to.y)?{to,face}:{face};
}

// A click straight down the screen alternates +x and +y. The route and
// its triggers must still visit those squares, but following their centres
// would swing the camera 64 world pixels sideways and flip the sprite at
// every step. Fit the drawing through the same cells at the original times.
export function walkLine(g,view,start,path,drawn){
  if(path.length<2)return null;
  const points=[start,...path],line=new Array(path.length);
  const world=g.sc<0,ports=g.ports();
  const stop=(x,y)=>world?g.gates.has(y*480+x):g.at(x,y)?.[4]>0||ports.some(p=>p.x===x&&p.y===y);
  const level=(x,y)=>world?!!g.water?.(x,y):view.height?.(x,y)??0;
  // In a monotone run, progress along x determines y. A half-cell
  // allowance keeps each leg inside its two adjacent, passable tiles.
  // Leave extra space at a blocked corner and never mix height planes.
  function room(p,dx,dy,z){
    let radius=.5;
    for(const [x,y] of [[p.x+dx,p.y],[p.x,p.y+dy],[p.x+dx,p.y+dy]]){
      if(level(x,y)!==z)return 0;
      // An outside corner is farther from the centre than a side wall.
      if(!g.pass(x,y)||stop(x,y))radius=Math.min(radius,x!==p.x&&y!==p.y ? .375 : .25);
    }
    return radius;
  }
  for(let i=0;i<path.length;){
    const first=points[i],z=level(first.x,first.y);
    let sx=0,sy=0,end=i;
    while(end<path.length){
      const a=points[end],b=points[end+1],dx=b.x-a.x,dy=b.y-a.y;
      if(Math.abs(dx)+Math.abs(dy)!==1||sx*dx<0||sy*dy<0||level(b.x,b.y)!==z)break;
      sx||=dx;sy||=dy;end++;
      if(stop(b.x,b.y))break;
    }
    if(!sx||!sy){i=Math.max(i+1,end);continue}
    const n=end-i,limits=[];
    for(let j=1;j<=n;j++){
      const p=points[i+j],x=(p.x-first.x)*sx;
      limits[j]=j===n?[x,x]:[x-room(p,-sx,sy,z),x+room(p,sx,-sy,z)];
    }
    // Intersect the permissible slopes. If the next square is outside
    // that interval, turn at the limiting corner and continue from there.
    const last=points[end],prev=points[end-1];
    const dx=last.x-first.x,dy=last.y-first.y;
    let face=Math.abs(dx)===Math.abs(dy)?dirOf(last.x-prev.x,last.y-prev.y):dirOf(dx,dy);
    // A second click can extend the route while the actor is between
    // centres. Continue the same line from the actual drawn endpoint.
    let offset=0;
    if(i===0&&drawn){
      const x=(drawn.x-first.x)*sx,y=(drawn.y-first.y)*sy;
      if(Math.abs(x+y)<1e-8)offset=x;
      const old=drawn.face??drawn.walkFace,dir=DIR[old];
      if(dir&&(dir[0]===sx||dir[1]===sy))face=old;
    }
    for(let k=0,u=offset;k<n;){
      let lo=-Infinity,hi=Infinity,left,right,j=k+1,target;
      for(;j<=n;j++){
        const [a,b]=limits[j],low=(a-u)/(j-k),high=(b-u)/(j-k);
        if(low>hi+1e-10){j=right;target=limits[j][1];break}
        if(high<lo-1e-10){j=left;target=limits[j][0];break}
        if(j===n){target=a;break}
        if(low>lo){lo=low;left=j}
        if(high<hi){hi=high;right=j}
      }
      const slope=(target-u)/(j-k);
      // On a nearly vertical or horizontal screen line either facing is
      // valid. Retain it through small corrections beside a wall.
      if(Math.abs(slope-.5)>.1)face=slope>.5?dirOf(sx,0):dirOf(0,sy);
      for(let t=k+1;t<=j;t++){
        const dx=t===j?target:u+slope*(t-k);
        line[i+t-1]={x:first.x+sx*dx,y:first.y+sy*(t-dx),face};
      }
      k=j;u=target;
    }
    i=end;
  }
  return line;
}

// A held stick near a screen axis must not alternate between two map axes.
export function stickDirection(dx,dy,old=''){
  const distance=Math.hypot(dx,dy);
  if(distance<9)return '';
  const band=.12*distance;
  if(old){
    if(Math.abs(dx)<band)dx=old==='up'||old==='right'?1:-1;
    if(Math.abs(dy)<band)dy=old==='right'||old==='down'?1:-1;
  }
  if(dx===0)return dy<0?'up':'down';
  if(dy===0)return dx<0?'left':'right';
  return dx>0?(dy<0?'up':'right'):(dy<0?'left':'down');
}
