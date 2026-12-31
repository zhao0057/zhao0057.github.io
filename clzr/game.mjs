// 苍龙逐日 · persistent game model. Numeric fields are the supplied MOD's 16 bit tables.
import {pathTo} from './path.mjs';
export const DIR=[[0,-1],[1,0],[-1,0],[0,1]];
export const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
export const manhattan=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y);
export const dirOf=(x,y)=>Math.abs(x)>Math.abs(y)?(x<0?2:1):(y<0?0:3);
export const heroFace=i=>i===0||i>=244&&i<=248;
export const SAVEKEY='clzr.solo.v1.';
export function roll(db,random=Math.random){
  const a=[...db.role[0]],r=max=>Math.floor(random()*max);
  a[17]=a[18]=25+r(26);a[41]=a[42]=25+r(26);a[40]=r(2);a[2]=1+r(10);
  for(const i of [43,44,45,46,47,48,50,51,52,53,54])a[i]=25+r(6);
  a[60]=1+r(100);return a;
}
export function create(db,name='徐小侠',hero=roll(db)){
  return {game:'clzr',format:1,name,party:[0],actors:{0:[...hero]},bag:Object.fromEntries(db.inventory),
    scene:70,x:16,y:31,dir:2,wx:db.base[2],wy:db.base[3],last:70,seen:[70],opened:[],delta:{},tiles:{},
    shop:db.shop.map(a=>a.slice(5,10)),journal:[],elapsed:0,won:0,completed:false,started:Date.now()};
}
const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
export function validate(db,s){
  const valid=(v,msg='存档内容不完整')=>{if(!v)throw Error(msg)};
  valid(s&&s.game==='clzr'&&s.format===1,'请使用《苍龙逐日》的独立存档');
  valid(typeof s.name==='string'&&s.name.trim().length>0&&s.name.length<=20);
  valid(typeof s.completed==='boolean'&&int(s.last,0,db.scene.length-1));
  valid(s.saved==null||Number.isFinite(s.saved)&&s.saved>0);
  valid(Array.isArray(s.party)&&s.party[0]===0&&s.party.length<=6&&new Set(s.party).size===s.party.length&&s.party.every(i=>int(i,0,db.role.length-1)));
  valid(int(s.scene,-1,db.scene.length-1)&&int(s.x,0,s.scene<0?479:63)&&int(s.y,0,s.scene<0?479:63)&&int(s.wx,0,479)&&int(s.wy,0,479)&&int(s.dir,0,3));
  for(const key of ['delta','tiles','actors','bag']){
    const v=s[key];valid(v&&typeof v==='object'&&!Array.isArray(v));
    for(const [k,a]of Object.entries(v)){
      valid(k===String(Number(k))&&int(+k,0,{delta:21199,tiles:106*24576-1,actors:db.role.length-1,bag:db.item.length-1}[key]));
      if(key==='delta'||key==='actors')valid(Array.isArray(a)&&a.length===(key==='delta'?11:91)&&a.every(n=>int(n,-32768,100000000)));
      else valid(int(a,key==='bag'?0:-32768,100000000));
    }
  }
  valid(s.actors[0]&&s.actors[0][18]>0&&s.actors[0][42]>0);
  for(const i of s.party){
    const a=s.actors[i]||db.role[i];
    valid(a[18]>0&&a[42]>=0&&[23,24,61].every(k=>a[k]===-1||db.item[a[k]]));
    valid(a.slice(63,73).every(skill=>skill<=0||db.skill[skill]));
  }
  for(const k of ['seen','opened'])valid(Array.isArray(s[k])&&s[k].every(id=>int(id,0,db.scene.length-1)));
  valid(Array.isArray(s.shop)&&s.shop.length===db.shop.length&&s.shop.every(a=>Array.isArray(a)&&a.length===5&&a.every(v=>int(v,0,10000))));
  valid(Array.isArray(s.journal)&&s.journal.every(e=>Array.isArray(e)&&int(e[0],0,db.events.length-1)&&int(e[1],-1,db.scene.length-1)&&Array.isArray(e[2])&&e[2].every(p=>int(p,0,db.events[e[0]].length-1)&&db.events[e[0]][p]===1)));
  valid(Number.isFinite(s.elapsed)&&s.elapsed>=0&&Number.isFinite(s.won)&&Number.isFinite(s.started));return s;
}
// Unsigned exp, actual equipment slots and carried stock are kept separately from shared possessions.
export class Game {
  constructor(db,buf,s){
    this.db=db;this.bin=buf instanceof Int16Array?buf:new Int16Array(buf);
    if(this.bin.length!==db.offset.at(-1))throw Error('地图数据不完整');
    this.s=s||create(db);this.revision=0;this.terrain=0;
    this.world=[];for(let i=2;i<7;i++)this.world.push(this.bin.subarray(db.offset[i],db.offset[i+1]));
    this.gates=new Map();this.symbols=new Map();
    for(let i=0;i<db.scene.length;i++)for(const j of [10,12]){
      const a=db.scene[i],x=a[j],y=a[j+1];if(!x||!y)continue;
      const k=y*480+x;this.gates.set(k,i);
      const ax=this.world[3][k]||x,ay=this.world[4][k]||y;
      this.symbols.set(ax+ay*480,i);
    }
    this.evtMap=new Map();this.reindex();
  }
  get sc(){return this.s.scene}
  get size(){return this.sc<0?480:64}
  get location(){return this.sc<0?'江湖':this.db.place[this.sc]}
  get hero(){return this.s.actors[0]}
  get books(){return Array.from({length:14},(_,i)=>i+144).filter(i=>this.count(i)>0)}
  // A book remains part of the player's journey after it has been placed.
  get collectedBooks(){
    return Array.from({length:14},(_,j)=>j+144).filter(i=>
      this.count(i)>0||this.s.delta[25*200+79+i-144]?.[5]===4664);
  }
  role(i){return this.s.actors[i]??(this.s.actors[i]=[...this.db.role[i]])}
  name(i){return i===0?this.s.name:this.db.roleName[i]}
  speaker(face,scene=this.sc){return scene===36&&face===209?200:face}
  who(face,scene=this.sc){face=this.speaker(face,scene);return heroFace(face)?this.s.name:this.db.names[face]||'侠客'}
  roleFace(i){return this.db.roleName[i]==='大鳄鱼'?267:(this.s.actors[i]||this.db.role[i])[1]}
  face(i){return this.db.faces[this.roleFace(i)]??91}
  count(i){return this.s.bag[i]||0}
  // The paired sockets test ownership (op 18). The Ming hand-off uses no
  // item test at all. A different selected object must never conclude the quest.
  accepts(code,id){
    if(this.count(id)<1)return false;
    const required=({203:217,204:217,205:218,206:218,285:219})[code];
    return required==null||required===id;
  }
  give(i,n){
    if(!this.db.item[i])return 0;
    const old=this.count(i),v=clamp(n+old,0,32767);
    if(v)this.s.bag[i]=v;
    else if(old){
      delete this.s.bag[i];
      if([1,2].includes(this.db.item[i][41])){
        for(const r of Object.values(this.s.actors))for(const k of [23,24,61])if(r[k]===i)r[k]=-1;
      }
    }
    return v-old;
  }
  baseEvent(sc,id){
    const p=this.db.offset[1]+(sc*200+id)*11;return this.bin.subarray(p,p+11);
  }
  event(id,sc=this.sc){
    if(sc<0||id==null||id<0||id>=200)return null;
    return this.s.delta[sc*200+id]||this.baseEvent(sc,id);
  }
  setEvent(sc,id,patch){
    const old=this.event(id,sc);if(!old)return;
    const d=Array.from(old,(v,i)=>patch[i]==null||patch[i]===-2?v:patch[i]);
    this.s.delta[sc*200+id]=d;
    if(sc===this.sc){
      const prev=old[10]*64+old[9],next=d[10]*64+d[9];
      if(prev!==next&&this.evtMap.get(prev)===id)this.evtMap.delete(prev);
      if(next)this.evtMap.set(next,id);
    }
    this.revision++;
  }
  reindex(){
    this.revision++;this.evtMap.clear();if(this.sc<0)return;
    const v=this.sc*24576+3*4096;
    for(let k=0;k<4096;k++){
      const id=this.s.tiles[v+k]??this.bin[v+k];
      if(id>=0&&id<200&&!this.s.delta[this.sc*200+id])this.evtMap.set(k,id);
    }
    for(let i=0;i<200;i++){
      const d=this.event(i),k=d[10]*64+d[9];if(k>0&&this.s.delta[this.sc*200+i])this.evtMap.set(k,i);
    }
  }
  idAt(x,y){return this.evtMap.get(y*64+x)??-1}
  at(x,y){return this.event(this.idAt(x,y))}
  layer(l,x,y,sc=this.sc){
    const k=y*64+x+4096*l+24576*sc;return this.s.tiles[k]??this.bin[k];
  }
  setTile(sc,l,x,y,v){
    this.s.tiles[sc*24576+l*4096+y*64+x]=v;this.revision++;if(l!==3)this.terrain++;
    if(l===3&&this.sc===sc)this.reindex();
  }
  canEnter(id){
    const a=this.db.scene[id];return !!a&&(a[9]===0||this.s.opened.includes(id)||a[9]===2&&this.s.party.some(i=>this.role(i)[44]>70));
  }
  water(x,y){
    const g=this.world[0][y*480+x];return g>=358&&g<=362||g>=506&&g<=670||g>=1016&&g<=1022;
  }
  pass(x,y){
    if(this.sc===-1){
      if(x<1||y<1||x>478||y>478)return false;
      const k=y*480+x,g=this.world[0][k];
      return this.world[3][k]===0&&this.world[2][k]===0&&g!==838&&(g<612||g>670);
    }
    if(x<0||y<0||x>=64||y>=64||this.layer(1,x,y)!==0)return false;
    const g=this.layer(0,x,y);if(g>=358&&g<=362||g===522||g===1022||g>=1324&&g<=1330||g===1348)return false;
    return this.at(x,y)?.[0]!==1;
  }
  ports(sc=this.sc){
    if(sc<0)return [];
    const a=this.db.scene[sc],ports=[];
    for(let i=0;i<3;i++){
      const x=a[16+i],y=a[19+i];if(x>=0&&y>=0&&(x||y)&&!ports.some(p=>p.x===x&&p.y===y))ports.push({x,y,to:-1});
    }
    if(a[8]>=0&&(a[22]||a[23]))ports.push({x:a[22],y:a[23],to:a[8]});return ports;
  }
  arrive(sc,x,y){
    if(sc>=0&&!this.s.seen.includes(sc))this.s.seen.push(sc);
    Object.assign(this.s,{scene:sc,x,y});this.reindex();
  }
  enter(id){
    if(!this.canEnter(id)||this.sc>=0)return false;
    const a=this.db.scene[id];this.s.wx=this.s.x;this.s.wy=this.s.y;this.s.last=id;
    this.arrive(id,a[14],a[15]);
    if(id===94&&!this.pass(a[14],a[15])&&this.pass(a[14]+1,a[15])&&!(this.at(a[14],a[15])?.[4]>0))this.s.x++;
    return true;
  }
  travel(port){
    if(port.to<0){this.arrive(-1,this.s.wx,this.s.wy);return}
    const a=this.db.scene[port.to],j=this.db.scene[this.sc][11]===0?24:14;
    this.arrive(port.to,a[j],a[j+1]);
  }
  // A goal is a real cell or the side of a solid object. Exit cells only end a route.
  route(...args){return pathTo(this,...args)}
  near(x,y){return DIR.map(([dx,dy])=>({x:x+dx,y:y+dy}))}
  doors(i){
    const a=this.db.scene[i];return [10,12].map(j=>({x:a[j],y:a[j+1]})).filter(p=>p.x&&p.y);
  }
  rank(i){
    const a=this.role(i),gear=[a[23],a[24]].map(v=>this.db.item[v]).filter(Boolean);
    return {atk:a[43]+gear.reduce((n,q)=>n+q[52],0),def:a[45]+gear.reduce((n,q)=>n+q[54],0),spd:Math.max(0,a[44]+gear.reduce((n,q)=>n+q[53],0))};
  }
  rest(){
    for(const i of this.s.party){
      const a=this.role(i);
      if(a[19]<34&&!a[20]){a[17]=a[18];a[41]=a[42];a[21]=100}
    }
  }
  addRole(i){
    if(this.s.party.length>=6||this.s.party.includes(i)||!this.db.role[i])return [];
    this.s.party.push(i);const a=this.role(i),items=[];
    for(let n=83;n<87;n++)if(a[n]>=0&&a[n+4]>0){
      items.push([a[n],this.give(a[n],a[n+4])]);a[n]=-1;a[n+4]=0;
    }
    return items;
  }
  teach(i,slot,skill,exp=0){
    const a=this.role(i);
    if(slot<0||slot>9){slot=a.slice(63,73).findIndex(k=>k<=0);if(slot<0)slot=0}
    a[63+slot]=skill;a[73+slot]=exp;
  }
  remember(id,sc,lines){
    if(!lines.length)return;
    const old=this.s.journal.findIndex(e=>e[0]===id&&e[1]===sc&&String(e[2])===String(lines));
    if(old!==-1)this.s.journal.splice(old,1);
    this.s.journal.push([id,sc,lines]);
  }
}
