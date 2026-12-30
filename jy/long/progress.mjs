import {observeEvent,validEvents} from './chronicle/acts.mjs';
import {accountMiddle,accountReply} from './pace.mjs';
import {nearCity} from './landmarks/parcels.mjs';
import {placedFace} from './casting.mjs';
import {originOpen} from './chronicle/anchors.mjs';
import {castLocations,applyCast} from './chronicle/presence.mjs';
// The player keeps a separate cursor per story, including independent side stories.
// Only IDs and evidence of past actions are persisted. No saved value becomes markup.
import {routes,allRoutes,byId,byKey,key,stories,segments,mainOf} from './routes.mjs';
import {itemName,partyName,diversions} from './catalog.mjs';
import {points} from './points.mjs';
import {encounters,visitText,countLines,hasVisit} from './streets.mjs';
export {byId,byKey,key,mainOf};
export const places=new Map(points.map(p=>[p.id,p]));
export const homeOf=(id,n)=>places.get(stories[id]?.[n]?.at);
export const stages=new Map(segments.map(q=>[q.key,homeOf(q.id,q.n)]));
export const ranges=[6,24,60,126,210];
export const ordinal='一二三四五六七八九十';
const mainIds=routes.map(r=>r.id), ids=allRoutes.map(r=>r.id);
const placeNodes=new Map(),roomNodes=new Map();
const add=(a,x)=>{if(!a.includes(x))a.push(x)};
const at=(map,k,segment)=>{if(!map.has(k))map.set(k,[]);map.get(k).push(segment)};
const invite=189;
const proofs=new Set([invite,...mainIds,...segments.map(q=>q.node.gate?.item).filter(Number.isInteger)]);
const letterIds=new Set(segments.map(q=>q.node.gate?.item).filter(Number.isInteger));
export const pastime=new Map(diversions.map(d=>[d.key,d]));
// Existing story keys stay stable even as districts gain independent houses.
const addresses={
 '144.5':['王府','hall',true],'144.6':['西郊','hall',true],
 '144.s1.2':['王府','court',true],'144.s1.3':['西郊','court',false],
 '147.7':['王府','gate',true],
 '150.2':['宫城','court',true],'150.3':['宫城','hall',true],'150.4':['城中','hall',true],
 '150.6':['城中','stage',false],'150.s1.1':['王府','hall',true],'150.s1.2':['城外','court',true],
 '152.6':['城中','hall',true],'152.s2.3':['宫城','tower',true],
 '155.5':['万安寺','hall',true],'155.6':['万安寺','court',true],'155.7':['万安寺','tower',false],
 '156.4':['宫城','hall',true],'156.s1.2':['城外','camp',false],
 '156.s1.3':['宫城','gate',false],'156.s2.1':['宫城','court',true],
 '148.1':['牛家村','hall',true],'148.s2.1':['宫苑','hall',true],'148.s2.2':['牛家村','shop',true],
 '152.2':['御街','hall',true],'152.3':['六和塔','tower',true],
 '153.5':['校场','stage',false],'153.6':['城外','stage',false],
 '153.s1.1':['郭府','hall',true],'153.s1.2':['城外','camp',true]
};
export function address(q){
 const {district,landmark,inside}=q.node;
 if(district)return {district,landmark,inside};
 const entry=addresses[q.key];
 return entry?{district:entry[0],landmark:entry[1],inside:entry[2]}:{};
}
const alias=new Map([[14,15]]);
export const inScene=q=>q.node.insideScene??places.get(q.node.at)?.scene;
for(const q of segments){
   at(placeNodes,q.node.at,q);
   const scene=inScene(q);
   if(Number.isInteger(scene))at(roomNodes,scene,q);
}
export const attached=p=>placeNodes.get(p?.id)||[];
const flag=v=>v===0||v===1;
const simple=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const exact=(v,names)=>simple(v)&&Object.keys(v).length===names.length&&names.every(k=>Object.hasOwn(v,k));
const distinct=(a,test,max=200)=>Array.isArray(a)&&a.length<=max&&new Set(a).size===a.length&&a.every(test);
const idStrings=ids.map(String);
export const fresh=()=>({
 schema:3,current:mainIds.includes(148)?148:mainIds[0],guide:null,seen:[],books:[],proof:[],visited:[],
 journal:[],outings:[],addenda:[],talks:{},companions:[],records:Object.fromEntries(allRoutes.map(r=>[r.id,{steps:[],inFlight:null}]))
});
const phases=['start','explore','investigate','choose','answer','battle','after'];
const committed=['answer','battle','after'];
const observations=['a','b','c'];
function legitimate(p,r,id){
 if(p===null)return true;
 if(!exact(p,['n','phase','choice','line','found'])||p.n!==r.steps.length||
    !phases.includes(p.phase)||!Number.isInteger(p.line)||p.line<0||!Number.isInteger(p.n))return false;
 const c=stories[id][p.n];
 if(!c||(committed.includes(p.phase)?!flag(p.choice):p.choice!==-1))return false;
 if(p.phase==='battle'&&!c.battle&&!(p.choice===1&&c.alt))return false;
 const block=p.phase==='start'?c.before:p.phase==='investigate'?accountMiddle(key(id,p.n),c):
     p.phase==='answer'?accountReply(key(id,p.n),c,p.choice):p.phase==='after'?c.after:'';
 if(p.line>=block.trim().split(/\r?\n/).length)return false;
 // A clue only counts once the reading has been dismissed.
 return distinct(p.found,x=>observations.includes(x),3)&&
   (p.phase==='start'?!p.found.length:p.phase==='explore'||p.found.length===c.need)&&
   (!['order','trace'].includes(c.kind)||p.found.every((x,i)=>x===observations[i]));
}
const visited=a=>distinct(a,x=>Number.isInteger(x)&&x>=0&&x<84);
const recordAt=(v,id,n)=>{
 const q=byKey.get(key(id,n)),p=q&&places.get(q.node.at);
 if(!p||!v.seen.includes(p.id))return false;
 if(p.original&&!v.visited.includes(inScene(q)))return false;
 const g=q.node.gate;
  return v.proof.includes(invite)||((!g?.item||v.proof.includes(g.item))&&(!g?.party||v.companions.includes(g.party)));
};
// The core game still saves on its own world tile. Only a position in the
// adjoining extension is optional here. Inventory, triggers and visits are
// always rebuilt from the ordinary save and the journal, never from this pin.
const validSpot=q=>exact(q,['x','y','dir'])&&[q.x,q.y].every(n=>Number.isFinite(n)&&n>=0&&n<128)&&
   Array.isArray(q.dir)&&q.dir.length===2&&q.dir.every(n=>Number.isFinite(n)&&Math.abs(n)<=1.01);
function validStay(stay,seen){
   if(stay===null)return true;
   if(!exact(stay,['place','street','room','indoor'])||!validSpot(stay.street))return false;
   const target=places.get(stay.place);
   if(!target||target.original||!seen.includes(stay.place))return false;
   if(stay.room===null)return stay.indoor===null;
   if(typeof stay.room!=='string'||!validSpot(stay.indoor))return false;
   const k=stay.room;
   return byKey.get(k)?.node.at===stay.place||pastime.get(k)?.at===stay.place||
      k==='#hall'||/^#room-\d{1,2}$/.test(k);
}
export function rememberTown(v,s,position){
   const target=places.get(position?.place);
   if(!target||target.original||!near(target,s)||!s.free)return null;
   const spot=({x,y,dir})=>({x,y,dir:dir.slice()});
   const stay={place:position.place,street:spot(position),room:position.room||null,
      indoor:position.indoor?spot(position.indoor):null};
   if(!validStay(stay,v.seen))return null;
   return stay;
}
export function resumeTown(v,s){
   const stay=v.stay;
   if(!stay||!s.free||s.kind!=='world'||!validStay(stay,v.seen))return null;
   const place=places.get(stay.place);
   if(!near(place,s))return null;
   return {place,position:{place:place.id,...stay.street,room:stay.room,indoor:stay.indoor}};
}

// [talk, script, scene, pages actually rendered, number of entries then,
// number of local conversations then]. Repeated visits don't fill the diary.
const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const heardKey=(talk,script)=>talk*4096+script+1;
function validHearings(v){
 const seen=new Set();
 return Array.isArray(v.hearings)&&v.hearings.length<=8192&&v.hearings.every(q=>{
    if(!Array.isArray(q)||q.length!==6)return false;
    const [t,k,p,n,j,o]=q,key=heardKey(t,k);
    if(!integer(t,0,2976)||!integer(k,-1,2047)||!integer(p,-1,83)||!integer(n,1,128)||
       !integer(j,0,v.journal.length)||!integer(o,0,v.outings.length)||seen.has(key))return false;
    seen.add(key);return true;
 });
}
function ordered(v){
 if(v.sequence===null)return true;
 return Array.isArray(v.sequence)&&v.sequence.length===v.journal.length+v.outings.length&&
   v.sequence.every(x=>typeof x==='string')&&
   v.sequence.filter(x=>!x.startsWith('#')).every((k,i)=>v.journal[i]===k)&&
   v.sequence.filter(x=>x.startsWith('#')).every((k,i)=>v.outings[i]===(k.slice(1)));
}
// Keep an unfinished scene at the time it was observed. A wall clock
// breaks on import. This position counts the three recorded streams.
function historySize(v){
 return (v.hearings?.length||0)+(v.events?.length||0)+v.journal.length+v.outings.length;
}
export function mention(v,k){
 const marks=v.reading??={};
 delete marks[k];
 marks[k]=historySize(v);
}
function validReading(v){
 if(!simple(v.reading)||Object.keys(v.reading).length>ids.length+pastime.size)return false;
 const length=historySize(v);
 for(const [k,position] of Object.entries(v.reading)){
    if(!integer(position,0,length))return false;
    if(k.startsWith('#')){
       const id=k.slice(1);
       if(!pastime.has(id)||!v.talks?.[id]||v.outings.includes(id))return false;
    }else{
       const q=byKey.get(k);
       if(!q||v.records[q.id]?.inFlight?.n!==q.n)return false;
    }
 }
 return true;
}
function appendEntry(v,k){
 if(v.reading)delete v.reading[k];
 v.sequence??=[...v.journal,...v.outings.map(x=>'#'+x)];
 v.sequence.push(k);
}
function currentFormat(v){
 // Optional local history and the current physical street position.
 if(simple(v)&&v.schema===3)v={addenda:[],talks:{},stay:null,hearings:[],sequence:null,events:[],reading:{},...v};
 if(!exact(v,['schema','current','guide','seen','books','proof','visited','journal','outings','addenda','talks','companions','records','stay','hearings','sequence','events','reading'])||
    v.schema!==3||!byId.has(v.current)||(v.guide!==null&&!places.has(v.guide))||
    !distinct(v.seen,x=>places.has(x),places.size)||!distinct(v.books,i=>mainIds.includes(i))||
    !distinct(v.proof,x=>proofs.has(x))||!distinct(v.journal,k=>byKey.has(k),segments.length)||
    !visited(v.visited)||!validStay(v.stay,v.seen)||!validHearings(v)||!exact(v.records,idStrings)||
    !distinct(v.companions,k=>Number.isInteger(k)&&k>0&&Object.hasOwn(partyName,k),72)||
    !distinct(v.outings,k=>pastime.has(k)&&v.seen.includes(pastime.get(k).at),pastime.size)||
    !distinct(v.addenda,k=>v.outings.includes(k)&&!!pastime.get(k).returnAfter&&
       v.outings.includes(pastime.get(k).returnAfter),pastime.size))return false;
 if(!ordered(v)||!validEvents(v)||!validReading(v))return false;
 const witnessed=new Set();
 for(const k of v.outings){
    const req=pastime.get(k).requires;
    if(req&&!witnessed.has(req))return false;
    witnessed.add(k);
 }
 if(!simple(v.talks)||Object.keys(v.talks).length>pastime.size)return false;
 for(const [k,t] of Object.entries(v.talks)){
    if(!hasVisit(k)||!pastime.has(k)||!exact(t,['choice','line','coda'])||!Number.isInteger(t.line)||t.line<0||
       !(flag(t.choice)||t.choice===-1)||typeof t.coda!=='boolean')return false;
    const d=pastime.get(k),q=encounters[k],seen=v.outings.includes(k);
    if(!v.seen.includes(d.at)||d.requires&&!v.outings.includes(d.requires))return false;
    if(t.coda&&(!q.coda||!seen||!v.outings.includes(d.returnAfter)||v.addenda.includes(k)))return false;
    if(!t.coda&&seen&&(t.line!==0||!flag(t.choice)))return false;
    if(!seen&&flag(t.choice)&&t.line<countLines(q.before))return false;
    const max=countLines(visitText(q,t.choice,t.coda));
    if(t.line>max||t.line===max&&(t.coda||t.choice!==-1))return false;
 }
 if(mainIds.some(i=>v.books.includes(i)!==v.proof.includes(i)))return false;
 if(v.proof.includes(invite)&&v.books.length!==mainIds.length)return false;
 let count=0;
 for(const id of ids){
    const r=v.records[id];
    if(!exact(r,['steps','inFlight'])||!Array.isArray(r.steps)||r.steps.length>stories[id].length||
       !r.steps.every(flag)||!legitimate(r.inFlight,r,id))return false;
    if(r.inFlight&&!recordAt(v,id,r.inFlight.n))return false;
    count+=r.steps.length;
 }
 if(count!==v.journal.length)return false;
 const cursors=new Map();
 for(const k of v.journal){
    const {id,n}=byKey.get(k);
    if(n!==(cursors.get(id)||0)||v.records[id].steps.length<=n||!recordAt(v,id,n))return false;
    cursors.set(id,n+1);
 }
 return true;
}
export function validate(v){
 try{return currentFormat(v)}catch{return false}
}
export function totals(v){
 let n=0,k=0,finished=0,ends=0;
 for(const r of allRoutes){
   const cnt=v.records[r.id].steps.length;
   if(r.side){k+=cnt;ends+=Number(r.locations===cnt)}
   else{n+=cnt;finished+=Number(r.locations===cnt)}
 }
 const points=n*3+k+v.outings.length,rank=ranges.filter(x=>points>=x).length;
 return {n,k,points,rank,finished,ends,main:segments.filter(q=>!q.route.side).length,
    maxSides:allRoutes.length-routes.length};
}
export function near(p,s){
 if(!p||!s)return false;
 if(!p.original&&s.unlocked!==true)return false;
 if(s.kind==='scene')return p.original&&(alias.get(s.scene)??s.scene)===p.scene;
 if(s.kind!=='world'||s.boat)return false;
 if(!p.original&&nearCity(p,s))return true;
 return (p.gates||[[p.x,p.y]]).some(([x,y])=>Math.abs(s.x-x)+Math.abs(s.y-y)<=1);
}
// When K622 has already exchanged 159 or both K647..650 holes have been used,
// the corresponding book is conclusive evidence even for same-frame transitions.
function inherit(v){
 // K932 only delivers the invitation after the original game has checked
 // every volume. Books can subsequently be placed in the temple.
 if(v.proof.includes(invite))for(const id of mainIds){add(v.books,id);add(v.proof,id)}
 if(proofs.has(159)&&v.books.includes(152))add(v.proof,159);
 if(proofs.has(187)&&v.books.includes(157))add(v.proof,187);
 if(proofs.has(188)&&v.books.includes(157))add(v.proof,188);
}
export function testimony(v,s){
 if(!s||s.run<1||s.slot<0)return;
 for(const u of s.party||[])if(u.id>0&&Object.hasOwn(partyName,u.id))add(v.companions,u.id);
 for(const id of proofs)if(s.items?.[id]>0){
    add(v.proof,id);
    if(mainIds.includes(id))add(v.books,id);
 }
 inherit(v);
}
export function updateWorld(v,s){
 if(!s||s.slot<0||s.run<1||!s.free||!['world','scene'].includes(s.kind))return null;
 if(s.kind==='scene'&&s.scene>=0&&s.scene<84)add(v.visited,s.scene);
 const arrived=points.filter(p=>near(p,s));
 for(const p of arrived){
   add(v.seen,p.id);
   if(p.id===v.guide)v.guide=null;
 }
 testimony(v,s);
 return arrived[0]||null;
}
export const indexOf=(v,id)=>v.records[id].steps.length;
export const started=(v,id)=>!!(indexOf(v,id)||v.records[id].inFlight);
export const complete=(v,id)=>indexOf(v,id)===stories[id].length;
export const destination=(v,id)=>homeOf(id,indexOf(v,id));
export function invitation(v,s){
 return v.proof.includes(invite)||s?.items?.[invite]>0;
}
export function witness(v,s,g){
 if(!g)return '';
 if(g.party&&s?.party?.some(u=>u.id===g.party))return partyName[g.party]+'同行';
 if(g.item&&(s?.items?.[g.item]>0||v.proof.includes(g.item)))return '循「'+itemName[g.item]+'」而来';
 return '';
}
export function gate(v,s,id,n=0){
 const g=stories[id]?.[n]?.gate,r=v.records[id];
 if(!r)return '路途尚未开放';
 if(r.inFlight?.n===n||r.steps.length>n)return '';
 if(!originOpen(v,s,key(id,n)))return '时机未到';
 if(!g)return '';
 // A failed prerequisite is not a quest hint. Some original routes even
 // foreclose an item permanently. Do not point back at a closed branch.
 if(g.party&&!s?.party?.some(u=>u.id===g.party))return '时机未到';
 if(g.item&&!(s?.items?.[g.item]>0)&&!v.proof.includes(g.item))return '时机未到';
 return '';
}
export function lock(v,s,id,n){
 const r=v.records[id],p=homeOf(id,n),q=byKey.get(key(id,n));
 if(!p||!q||!r||s?.unlocked!==true)return '路途尚未开放';
 if(n>r.steps.length)return '先完成前一段';
 if(n<r.steps.length)return '';
 const hint=gate(v,s,id,n);
 if(hint)return hint;
 if(!near(p,s))return '前往'+p.title;
 if(p.original&&(s.kind!=='scene'||inScene(q)!==s.scene))return inScene(q)===14?'进入高昌迷宫':'走进'+p.title;
 return '';
}
export function context(v,s,q){
 const {id,n,node,route}=q,r=v.records[id];
 const hint=gate(v,s,id,n),future=n>r.steps.length,old=n<r.steps.length;
 const active=r.inFlight?.n===n;
 const detail=old?'已经记下，可随时回顾。':active?'接着上次未完的故事。':'';
 return {key:q.key,id,n,title:node.title,label:node.title,name:old||active?node.name:'',
    status:old?'done':future||hint?'later':active?'active':route.side?'side':'ready',
    speaker:future||hint?'':node.speaker,face:future||hint?null:placedFace(q.key,node.speaker),
    detail,clue:old?node.clue||'':'',biome:node.biome,visited:old||active,...address(q)};
}
// A visit is a physical town stop. Following the trail can open a coda at an
// earlier stop, but never a second award or a shortcut into the original story.
export function itinerary(v,d,s){
 const done=v.outings.includes(d.key),previous=pastime.get(d.requires);
 const later=!!previous&&!v.outings.includes(d.requires)||!originOpen(v,s,d.key);
 const returning=done&&!!d.returnAfter&&v.outings.includes(d.returnAfter);
 const coda=returning&&!v.addenda?.includes(d.key);
 const name=later?'尚待前缘':returning?d.returnTitle:d.label;
 const detail=done&&!coda&&!later?(returning?'后话已记下':d.clue)+' · 可重游':'';
 return {name,detail,done,later,coda,returning,status:later?'later':coda?'active':done?'done':'side'};
}
function localVisit(v,s,d){
 const {name,status,detail,done}=itinerary(v,d,s);
 const talk=encounters[d.key],speaker=status==='later'?'':talk?.speaker||'';
 const action=status==='later'?'查看':talk?.action||'查看';
 return {...d,label:d.title,name,status,type:'activity',visited:done,detail,biome:places.get(d.at)?.biome,
    speaker,face:speaker?placedFace(d.key,speaker):null,action};
}
const towns=segments.filter(q=>!places.get(q.node.at)?.original);
export function residences(v,s){
 if(s?.unlocked!==true)return new Map();
 const locations=[];
 for(const q of towns){
    if(q.n!==indexOf(v,q.id))continue;
    locations.push(context(v,s,q));
 }
 for(const d of diversions)locations.push(localVisit(v,s,d));
 return castLocations(v,s,locations);
}
export function townStops(v,s,p){
 if(s?.unlocked!==true||!p)return [];
 const stops=attached(p).map(q=>context(v,s,q));
 for(const d of diversions)if(d.at===p.id)stops.push(localVisit(v,s,d));
 if(p.original||!stops.length)return stops;
 // The garden is in Jingzhou, the planting is told at Tianning Temple.
 // Keep the cue on the transient stop, independent of the grave's own visit.
 if(p.id==='jing'){
    const grave=stops.find(q=>q.key==='146.s1.2');
    if(grave)grave.planted=(v.records[146]?.steps?.length??0)>=6;
 }
 const actors=residences(v,s);
 return stops.map(q=>applyCast(q,actors));
}
export function recordVisit(v,s,k,postscript=false){
 const d=pastime.get(k);
 if(!d||s?.kind!=='world'||!s.free||!(s.run>0)||!(s.slot>=0)||!near(places.get(d.at),s))return false;
 const {later,done,coda}=itinerary(v,d,s);
 if(later||(postscript?!coda:done))return false;
 updateWorld(v,s);
 if(postscript)(v.addenda??=[]).push(k);else{appendEntry(v,'#'+k);v.outings.push(k)}
 return true;
}
export function roomStops(v,s,scene){
 if(!s||s.unlocked!==true||s.kind!=='scene'||s.scene!==scene||scene===21)return [];
 // A future line or an absent companion must not produce a clickable prop.
 return (roomNodes.get(scene)||[]).filter(q=>q.n===indexOf(v,q.id)&&
   !gate(v,s,q.id,q.n)).map(q=>context(v,s,q));
}
export function availableHere(v,s,p){
 if(!p)return [];
 if(p.original&&s.kind==='scene')return roomStops(v,s,s.scene);
 return townStops(v,s,p).filter(q=>!['done','later'].includes(q.status));
}
export function knownSide(v,s,id){
 const g=byId.get(id)?.gate;
 if(started(v,id))return true;
 if(gate(v,s,id))return false;
 return !!g||v.seen.includes(homeOf(id,0)?.id);
}
export function satchel(v,s){
 const items=[...letterIds].filter(id=>v.proof.includes(id)||s?.items?.[id]>0);
 return items.flatMap(id=>segments.filter(q=>q.node.gate?.item===id).map(q=>({
   item:id,title:itemName[id],held:s?.items?.[id]>0,id:q.id,n:q.n,route:q.route,node:q.node,key:q.key
 })));
}
export function start(v,s,id,n,encounterKey){
 const r=v.records[id];
 if(!r||!s?.free||s.slot<0||!(s.run>0)||key(id,n)!==encounterKey||
    n!==r.steps.length||lock(v,s,id,n))return false;
 updateWorld(v,s);
 if(!recordAt(v,id,n))return false;
 if(!r.inFlight)r.inFlight={n,phase:'start',choice:-1,line:0,found:[]};
 mention(v,encounterKey);
 v.current=id;
 return true;
}
export function commit(v,id){
 const r=v.records[id],p=r?.inFlight;
 if(!p||p.phase!=='after'||!legitimate(p,r,id)||!recordAt(v,id,p.n))throw Error('未到本段结尾');
 const was=totals(v);
 appendEntry(v,key(id,p.n));r.steps.push(p.choice);v.journal.push(key(id,p.n));
 r.inFlight=null;
 return {was,now:totals(v)};
}
export function register(){
 let state=fresh(),epoch=0,touched=false;
 const copy=value=>JSON.parse(JSON.stringify(value));
 let spoken=null;
 const api=Object.freeze({
   record(a,id,k,p){
      if(observeEvent(state,a,id,k,p))touched=true;
   },
   hear(t,k,p,n){
      // K481/K483 may repeat the exact directions already bought in K592.
      if(t===2163&&(k===481||k===483))k=592;
      if(!integer(t,0,2976)||!integer(k,-1,2047)||!integer(p,-1,83)||!integer(n,1,128))return;
      const list=state.hearings??=[];
      spoken??=new Map(list.map(q=>[heardKey(...q),q]));
      const key=heardKey(t,k),entry=spoken.get(key);
      if(entry){if(n>entry[3]){entry[3]=n;touched=true}return}
      if(list.length>=8192)return;
      const row=[t,k,p,n,state.journal.length,state.outings.length];
      spoken.set(key,row);list.push(row);touched=true;
   },
   earned:id=>mainIds.includes(id)&&complete(state,id),
   capture:()=>copy(state),
   restore:data=>{
      if(data!==null&&!currentFormat(data))throw Error('此档不属于当前加强版');
      state=data===null?fresh():copy(data);spoken=null;epoch++;touched=false;
   },validate
 });
 Object.defineProperty(globalThis,'jyLongState',{value:api,configurable:true});
 return {get state(){return state},get epoch(){return epoch},get dirty(){return touched},
    touch(){touched=true},saved(){touched=false}};
}




