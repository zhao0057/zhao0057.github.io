import {pathTo} from './path.mjs';

// Script coordinates remain authoritative for triggers, saves, and later lines.
// The old one-tile figures can share an endpoint. The HD bodies need an aisle.
export function standingPoint(g,script,at){
  if(g.sc===25&&script===928&&at.x===25&&at.y===25)return {...at,y:27};
  if(g.sc===62&&script===52&&at.x===36&&at.y===25&&g.event(4)?.[5]===6804)return {...at,x:37};
  return at;
}

export function walkTrack(g,e){
  const current=standingPoint(g,e.code,g.s);
  // Walk from the actual trigger (including an adjacent interaction tile),
  // avoiding an initial one-square snap from the MOD's fixed starting point.
  const start=Math.abs(current.x-e.x)+Math.abs(current.y-e.y)<=4?current:e;
  const first={x:start.x,y:start.y};
  const last=standingPoint(g,e.code,{x:e.toX,y:e.toY});
  const d=Math.abs(first.x-last.x)+Math.abs(first.y-last.y);
  // The MOD's scripted march at the tournament heads down an occupied row.
  // Enter the empty aisle before crossing the audience.
  const via=g.sc===25&&e.code===928?[{x:first.x,y:last.y}]:[];
  const points=[first];
  for(const end of [...via,last]){
    const from=points.at(-1);
    const path=pathTo(g,[end],from,[],512);
    if(!path||path.length>d+6)return {points:[first,last],distance:Math.max(1,d),cut:true};
    points.push(...path);
  }
  return {points,distance:points.length-1};
}

export function stride(track,t){
  const {points,distance}=track;
  if(distance===0)return points[0];
  if(track.cut)return points[t<.5?0:1];
  const u=t*distance,j=Math.min(Math.floor(u),distance-1),f=u-j;
  const a=points[j],b=points[j+1],dx=b.x-a.x,dy=b.y-a.y;
  return {x:a.x+dx*f,y:a.y+dy*f,dir:[dx,dy],walk:true,frame:Math.floor(u*1.6)%4};
}
