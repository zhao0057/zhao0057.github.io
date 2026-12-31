import {duelPortrait} from '../duels.mjs';
import {busts} from './busts.mjs';

// Preserve the HD library for background actors. Only hand-picked speaking
// roles have a new static portrait, keyed by 1000 + MOD face. A line may
// belong to a bystander or travelling companion instead of the trigger NPC.
const gold=[138,85,230,241,94,188,143,142,82,80,179,132];
const goldCode=[342,341,340,339,337,336,338,335,333,334,332,331];
const singers=new Map([[75,225],[76,178],[77,200],[78,247],[79,220],[80,150],[81,167],[82,136],
  [84,202],[85,117],[86,168],[87,213],[871,240],[873,119]]);
const elders={1412:[203,97],1415:[195,82],1417:[191,244],1419:[192,78]};

// Static dialogue expressions in the same costume, selected from the
// original lines. No keyword guessing, script changes or state in the save.
const rongWorried=new Set([1690,1692,1696,1700,1702,2004,1756,1829,1831,1842,1850,1856,1858,1868,1880,1885,1938,2055,2094,2096,2114]);
const rongAngry=new Set([1694,1704,1706,1717,1754,1854,1870,2008,2011,2042,2047,2091]);
export function speakerPortrait(g,e){
  const sc=g.sc,face=g.speaker(e.face),code=e.code,n=e.n;
  const duel=duelPortrait(g,e);
  if(duel!=null)return duel;
  if(face===56){
    if(rongWorried.has(n))return 2056;
    if(rongAngry.has(n))return 3056;
  }
  if(face===74)return 112;
  if(face===111&&code===1002)return 152;
  if(face===229&&sc===76&&code===89)return 175;
  if(face===224&&sc===69){
    if(code===871&&n===3398)return 119;
    if(singers.has(code))return singers.get(code);
  }
  if(face===201){
    if(sc===59){
      const i=code===330?e.id-2:goldCode.indexOf(code);
      return gold[i]??85;
    }
    if(sc===105)return 233;
  }
  if(sc===94){
    if(face===196)return 86;
    const who=elders[n];
    if(code===375&&who?.[0]===face)return who[1];
  }
  if(sc===60&&face===199)return [76,95,81][e.id-22]??95;
  if(face===193){
    if(sc===76)return 94;
    if(code>=1019&&code<=1033)return 94;
  }
  if(face===208){
    if(sc===48)return 94;
    if(sc===17||sc===8)return 88;
    if(sc===56)return 94;
    if(sc===40&&code>=761&&code<=766)return 88;
  }
  return busts[1000+face]?1000+face:(g.db.faces[face]??0);
}

export function nearbyPortrait(g,tip){
  const code=tip.d[2],pair=g.db.events[code];
  // A warm-up is speculative. Only take the first matching line, never
  // evaluate a branch, inspect the player's choices or advance the story.
  if(pair)for(let i=0;i<pair.length;){
    const op=pair[i],size=g.db.sizes[op];
    if(op<0||!size)break;
    if(op===1&&pair[i+3]!==2&&g.speaker(pair[i+2])===tip.face)
      return speakerPortrait(g,{code,id:tip.id,n:pair[i+1],face:pair[i+2]});
    i+=size;
  }
  return speakerPortrait(g,{code,id:tip.id,face:tip.face});
}

// Use a square viewport in both layouts. The atlas is scaled isotropically
// and clipped at its cell before the whole figure is mirrored for stage right.
export function closeup(id,img){
  const box=busts[id];
  if(!box)return null;
  const [sheet,w,h,x,y,size,l,t,r,b,left]=box;
  const pc=(n,d=size)=>n*100/d+'%';
  Object.assign(img.style,{width:pc(w),height:'auto',left:pc(-x),top:pc(-y),
    maxWidth:'none',maxHeight:'none',transform:'none',
    clipPath:'inset('+[pc(t,h),pc(w-r,w),pc(h-b,h),pc(l,w)].join(' ')+')'});
  return {url:new URL('speech/'+sheet+'.webp',import.meta.url).href,left:!!left};
}
