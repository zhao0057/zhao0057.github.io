import {volumes} from './catalog.mjs';
import {conversation} from './conversations/index.mjs';
// Each side story has its own cursor. Finishing or ignoring it can never gate a book.
export const mainOf=id=>id>10000?Math.floor(id/100):id;
export const thread=(book,num)=>num?book*100+num:book;
export const key=(id,index)=>mainOf(id)+(id>10000?'.s'+id%100:'')+'.'+(index+1);
const route=(v,part,i)=>({
 id:thread(v.id,i),volume:v.id,book:v.book,route:i?part.name:v.route,hook:part.hook,
 side:i,locations:(i?part.nodes:v.main).length,gate:i?part.nodes[0].gate:null,
 children:i?[]:v.sides.map((_,j)=>thread(v.id,j+1))
});
export const routes=volumes.map(v=>route(v,v,0));
export const allRoutes=volumes.flatMap((v,i)=>[routes[i],...v.sides.map((part,n)=>route(v,part,n+1))]);
const chapters=(id,nodes)=>[id,nodes.map((node,i)=>conversation(key(id,i),node))];
export const stories=Object.fromEntries(volumes.flatMap(v=>[chapters(v.id,v.main),...v.sides.map((s,i)=>chapters(thread(v.id,i+1),s.nodes))]));
export const byId=new Map(allRoutes.map(r=>[r.id,r]));
export const segments=allRoutes.flatMap(r=>stories[r.id].map((node,n)=>({route:r,id:r.id,n,key:key(r.id,n),node})));
export const byKey=new Map(segments.map(q=>[q.key,q]));

