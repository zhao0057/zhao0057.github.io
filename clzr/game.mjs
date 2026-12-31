// 苍龙逐日 · persistent game model. Numeric fields are the supplied MOD's 16 bit tables.
import {pathTo} from './path.mjs';
import {repairMuster,reserveSlot} from './muster.mjs';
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
  valid(int(s.scene,-1,db.scene.length-1)&&int(s.dir,0,3));
  const world=n=>int(n,1,478);
  valid(world(s.wx)&&world(s.wy)&&(s.scene<0?world(s.x)&&world(s.y):int(s.x,0,63)&&int(s.y,0,63)),'存档位置超出地图边界');
  for(const key of ['delta','tiles','actors','bag']){
    const v=s[key];valid(v&&typeof v==='object'&&!Array.isArray(v));
    for(const [k,a]of Object.entries(v)){
      valid(k===String(Number(k))&&int(+k,0,{delta:21199,tiles:106*24576-1,actors:db.role.length-1,bag:db.item.length-1}[key]));
      if(key==='actors'){
        // The MOD stores accumulated experience in unsigned words. Leave
        // room for legacy counters without accepting unlimited combat stats.
        valid(Array.isArray(a)&&a.length===91&&a.every(v=>int(v,-32768,65535)));
        valid(a[18]>0&&a[42]>=0&&[23,24,61].every(i=>a[i]===-1||db.item[a[i]]));
        valid(a.slice(63,73).every(id=>id<=0||db.skill[id]));
      }else if(key==='delta'){
        valid(Array.isArray(a)&&a.length===11&&a.every(v=>int(v,-32768,32767)));
        valid(a.slice(2,5).every(id=>id<=0||db.events[id]?.length),'存档引用的剧情不存在');
        valid(int(a[9],-1,63)&&int(a[10],-1,63),'场景事件位置无效');
      }else valid(int(a,key==='bag'?0:-32768,32767));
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
  valid(Array.isArray(s.journal)&&s.journal.every(e=>Array.isArray(e)&&int(e[0],0,db.events.length-1)&&int(e[1],-1,db.scene.length-1)&&Array.isArray(e[2])&&e[2].every(p=>int(p,0,db.events[e[0]].length-1)&&db.events[e[0]][p]===1&&typeof db.talk[db.events[e[0]][p+1]]==='string')));
  valid(Number.isFinite(s.elapsed)&&s.elapsed>=0&&int(s.won,0,Number.MAX_SAFE_INTEGER)&&Number.isFinite(s.started));return s;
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
    this.repairCliff();
    this.repairSpiderDen();
    this.repairStoryEntrances();
    this.evtMap=new Map();this.reindex();
    repairMuster(this);
    this.repairBooks();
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
  // Two branches write a live step trigger with an all-zero location.
  // The original map still addresses it by the slot number in layer 3.
  // Reuse just those marked squares. A cleared or completed event stays gone.
  storyEntrance(sc,id,d){
    if(!(sc===24&&id===0&&d[4]===33||sc===38&&id===1&&d[4]===243))return d;
    if(d.some((v,i)=>i!==4&&v!==0))return d;
    const [x,y]=this.baseEvent(sc,id).slice(9);
    if(this.bin[sc*24576+3*4096+y*64+x]!==id)return d;
    return [...d.slice(0,9),x,y];
  }
  repairStoryEntrances(){
    for(const [sc,id] of [[24,0],[38,1]]){
      const key=sc*200+id,d=this.s.delta[key];
      if(!d)continue;
      const fixed=this.storyEntrance(sc,id,d);
      if(fixed!==d)this.s={...this.s,delta:{...this.s.delta,[key]:fixed}};
    }
  }
  repairCliff(){
    // An older release ran the Golden Snake Cave burial against Blackwood
    // coordinates if Wen Qingqing talked to a particular disciple. Repair
    // only its exact paired tomb tiles with proof of the Ren Woxing stage.
    const d=this.s.delta,k=26*200;
    if(d[k+1]?.[2]!==319||d[k+1][5]!==6700||d[k+9]?.[2]!==319||d[k+9][5]!==6696||
       d[k+94]?.[2]!==896||d[k+94][5]!==7218)return;
    if(!this.s.journal.some(([event,scene])=>event===318&&scene===26))return;
    const corrected={...d};
    const restore=(id,sprite)=>{
      const a=[...this.baseEvent(26,id)];
      a.splice(0,8,1,0,895,0,0,sprite,sprite,sprite);
      corrected[k+id]=a;
    };
    restore(1,5908);
    if(d[k]?.[2]===320||d[k]?.[5]===4736)restore(0,5910);
    if(d[k+7]?.[2]===321&&d[k+7][5]===5288)delete corrected[k+7];
    delete corrected[k+9];
    this.s={...this.s,delta:corrected};
  }
  bookReturned(i){
    return i>=144&&i<=157&&this.event(79+i-144,25)?.[5]===4664;
  }
  repairSpiderDen(){
    // Older builds could create a solid, opened chest under the player
    // by stepping onto one of the spider triggers. Keep the inventory.
    const key=10*200+28,d=this.s.delta[key];
    if(d?.[0]!==1||d[5]!==3500||d[9]!==19||d[10]!==22||this.baseEvent(10,28)[4]!==222)return;
    const delta={...this.s.delta};
    if(this.event(27,10)[4]===222)delete delta[key];
    else delta[key]=[0,0,0,0,0,0,0,0,0,19,22];
    this.s={...this.s,delta};
  }
  repairBooks(){
    // A duplicate in an older save could leave the two original barriers
    // standing after all fourteen pedestals had accepted their books.
    const scene=25;
    const barriers=[75,76].filter(id=>{
      const base=this.baseEvent(scene,id),current=this.event(id,scene);
      return base[5]===3684&&base.every((field,index)=>current[index]===field);
    });
    if(!barriers.length)return;
    for(let item=144;item<=157;item++)if(!this.bookReturned(item))return;
    this.s={...this.s,delta:{...this.s.delta}};
    for(const id of barriers)this.setEvent(scene,id,Array(11).fill(0));
  }
  baseEvent(sc,id){
    const p=this.db.offset[1]+(sc*200+id)*11,d=this.bin.subarray(p,p+11);
    // Outdoor informants and traders have a live script but no source
    // picture. A restored actor needs a solid cell as well. In scene 24
    // script 5 later reuses this slot for Miao Renfeng.
    if(d[0]===0&&((sc===3&&id===13&&d[2]===663&&d[5]===-1&&d[9]===15&&d[10]===34)||
       ((sc===24||sc===102)&&id===1&&d[2]===31&&d[5]===0&&d[9]===34&&d[10]===31))){
      const npc=d.slice();npc[0]=1;return npc;
    }
    // Unlike the matching sockets in 5 and 85, map 226 points to a
    // copy of script 18 in the talk column. Its first opcode needs an item.
    if(sc===84&&id===8&&d[2]===18&&d[3]===0&&d[9]===20&&d[10]===21){
      const socket=d.slice();socket[2]=0;socket[3]=18;return socket;
    }
    // 223 introduces Xiao Longnu beside Zhou Botong and removes both.
    // The dormant 372 requires the wine in Longmen, not this actor.
    if(sc===10&&id===0&&d[2]===372&&d[5]===6068&&d[9]===14&&d[10]===28){
      const spectator=d.slice();spectator[2]=0;return spectator;
    }
    // 222 clears this whole spider pack, including 27..31. Only this
    // one step had the opened-chest effect of Lingxiao (97:1) attached.
    if(sc===10&&id===28&&d[4]===378&&d[5]===-1&&d[9]===19&&d[10]===22){
      const ambush=d.slice();ambush[4]=222;return ambush;
    }
    // Slot 11 completes the row of disciples 6–11. Source action 318
    // belongs exclusively to cave slot 46:1 installed by 316 or 317.
    if(sc===26&&id===11&&d[2]===318&&d[5]===5890){
      if(!this.cliffDisciple){this.cliffDisciple=d.slice();this.cliffDisciple[2]=889}
      return this.cliffDisciple;
    }
    return d;
  }
  event(id,sc=this.sc){
    if(sc<0||id==null||id<0||id>=200)return null;
    const d=this.s.delta[sc*200+id]||this.baseEvent(sc,id);
    // 63 changes the centre of Hong's throne to 88 but leaves the
    // two sleeves on the old encounter. All three cells are one NPC.
    if(sc===71&&(id===2||id===4)&&d[2]===65&&d[5]===(id===2?6790:6794)){
      const host=this.s.delta[sc*200+3];
      if(host?.[2]===88&&host[5]===6792){
        const side=d.slice();side[2]=88;side[3]=host[3];return side;
      }
    }
    return d;
  }
  placed(id,d=this.event(id)){
    if(!d||d[9]<0||d[10]<0||d[9]>=64||d[10]>=64)return false;
    // 227 stages two additional disciples. Both endings dismiss 23 and
    // the rest of the troupe but leave the silent, walk-through 22.
    // Test the paired pose so the disciple is still present during 227.
    if(this.sc===19&&id===22&&d[5]===6108&&!d[2]&&!d[3]&&!d[4]&&this.event(23)?.[5]!==6112)return false;
    // Manor desks have a second talk/offer cell one tile behind them.
    // 790 and 802 move the hosts but leave those cells in the source.
    if(this.sc===55){
      if(id===7&&d[2]===789&&d[5]<=0){
        // 801 seats him again with line 797. Never re-open his first
        // challenge and loot from the obsolete tile behind the desk.
        const host=this.event(6);
        if(!(host?.[5]>0&&host[2]===d[2]&&host[3]===d[3]))return false;
      }
      if(id===15&&[793,795].includes(d[2])&&d[5]<=0&&this.event(13)?.[5]<=0)return false;
    }
    // Two legacy, invisible copies of Hu Fei point at his conversation and
    // leave/rejoin actions. The actual actors are 0:4 and 70:5. Do not let
    // an empty floor tile recruit a companion or skip his story.
    return !((this.sc===70&&id===59&&d[2]===101||this.sc===0&&id===0&&d[2]===1)
      &&d[5]===0&&d[6]===0&&d[7]===0&&d[3]<=0&&d[4]<=0);
  }
  setEvent(sc,id,patch){
    const spare=reserveSlot(sc,id,patch);
    if(spare){id=spare.id;patch=spare.patch}
    const old=this.event(id,sc);if(!old)return;
    const d=this.storyEntrance(sc,id,Array.from(old,(v,i)=>patch[i]==null||patch[i]===-2?v:patch[i]));
    this.s.delta[sc*200+id]=d;
    if(sc===this.sc){
      const prev=old[10]*64+old[9],next=d[10]*64+d[9];
      if((prev!==next||!this.placed(id,d))&&this.evtMap.get(prev)===id)this.evtMap.delete(prev);
      if(next&&this.placed(id,d))this.evtMap.set(next,id);
      if(sc===55&&(id===6||id===13)||sc===19&&id===23)this.reindex();
    }
    this.revision++;
  }
  reindex(){
    this.revision++;this.evtMap.clear();if(this.sc<0)return;
    const v=this.sc*24576+3*4096;
    for(let k=0;k<4096;k++){
      const id=this.s.tiles[v+k]??this.bin[v+k];
      if(id>=0&&id<200&&!this.s.delta[this.sc*200+id]&&this.placed(id))this.evtMap.set(k,id);
    }
    for(let i=0;i<200;i++){
      const d=this.event(i),k=d[10]*64+d[9];if(k>0&&this.s.delta[this.sc*200+i]&&this.placed(i,d))this.evtMap.set(k,i);
    }
  }
  idAt(x,y){return x<0||y<0||x>=64||y>=64?-1:(this.evtMap.get(y*64+x)??-1)}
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
  // A JSON file can have a valid layout but still place the player inside
  // a solid mass. Preserve original scripted cells, usable objects and exits.
  checkPosition(){
    if(this.s.completed)return;
    // Saves before 0.9.1 can be right on a restored actor. Face the
    // same person from an adjacent empty cell without firing events.
    const p=this.s,npc=this.sc<0?null:this.at(p.x,p.y);
    if(npc?.[0]===1&&npc[5]<=0&&(this.sc===3&&npc[2]===663||
       (this.sc===24||this.sc===102)&&npc[2]===31)){
      for(const dir of [0,2,1,3]){
        const [dx,dy]=DIR[dir],x=p.x-dx,y=p.y-dy;
        if(this.pass(x,y)&&this.idAt(x,y)<0){Object.assign(p,{x,y,dir});break}
      }
    }
    const {x,y}=this.s,near=this.near(x,y);
    if(near.some(p=>this.pass(p.x,p.y)))return;
    if(this.sc>=0){
      if(this.ports().some(p=>p.x===x&&p.y===y))return;
      if([this.s,...near].some(p=>this.at(p.x,p.y)?.slice(2,4).some(id=>id>0&&this.db.events[id]?.length)))return;
    }
    throw Error('存档中的位置无法离开，请选择其他存档。');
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
