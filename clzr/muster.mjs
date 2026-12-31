// Only a manual roster change before battle can put a volunteer back on
// the island. The scripted removal in 996–999 still exhausts every fighter.
const rows=new WeakMap();
const key=id=>104*200+id;
const cleared=row=>row?.length===11&&row.every(n=>n===0);
const heard=(s,code,scene,line)=>s.journal.some(([k,room,lines])=>k===code&&room===scene&&(line==null||lines.includes(line)));

// The two branches write the very same map slot AND body for Song Qingshu
// and Huo Du. Slot 86 is the unused space in the island's last muster row.
export function reserveSlot(sc,id,patch){
  if(sc!==104||id!==70||patch[2]!==985||patch[5]!==7040)return null;
  return {id:86,patch:[...patch.slice(0,5),7016,7016,7016,...patch.slice(8)]};
}

function instructions(db,script,visit){
  const row=db.events[script];
  if(!row)return;
  for(let p=0;p<row.length;){
    const op=row[p],width=op===-1?1:db.sizes[op];
    if(!width)break;
    if(op===3||op===10)visit(op,row.slice(p+1,p+width));
    p+=width;
  }
}
// Derive every volunteer and the art from their original placement.
// The companion's party id can differ from the face on the first line.
function roster(db){
  if(rows.has(db))return rows.get(db);
  // Li Yuanzhi starts in the map table itself, not an op-3 assignment.
  const list=new Map([[1083,{id:90,invite:1083,role:92,patch:Array(11).fill(-2)}]]);
  for(let k=0;k<db.events.length;k++)instructions(db,k,(op,args)=>{
    if(op!==3||args[0]!==104)return;
    const [sc,slot,...changes]=args;
    const invite=changes[2];
    if(!(invite>=945&&invite<=992||invite===1084||invite===1085)||list.has(invite))return;
    const {id,patch}=reserveSlot(sc,slot,changes)??{id:slot,patch:changes};
    instructions(db,invite,(code,[role])=>{
      if(code===10)list.set(invite,{id,role,patch,invite});
    });
  });
  rows.set(db,list);
  return list;
}
function position(g,{id,patch}){
  return Array.from(g.baseEvent(104,id),(n,i)=>patch[i]===-2?n:patch[i]);
}
export function waitingSpot(g,role){
  if(g.sc!==104||!role||!g.s.party.includes(role)||g.s.completed)return;
  for(const a of roster(g.db).values()){
    if(a.role!==role||!cleared(g.s.delta[key(a.id)])||!heard(g.s,a.invite,104))continue;
    return {id:a.id,row:position(g,a)};
  }
}
function moveAside(g){
  const {x,y}=g.s;
  const p=g.near(x,y).find(p=>g.pass(p.x,p.y)&&!(g.at(p.x,p.y)?.[4]>0));
  if(!p)return false;
  Object.assign(g.s,p);
  return true;
}
export function standDown(g,role){
  const spot=waitingSpot(g,role);
  if(!spot)return false;
  const {x,y}=g.s;
  if(x===spot.row[9]&&y===spot.row[10]&&!moveAside(g))return false;
  g.s.party=g.s.party.filter(i=>i!==role);
  g.setEvent(104,spot.id,spot.row);
  return true;
}
export function enlistHuo(g){
  const spot=roster(g.db).get(985);
  if(spot&&!g.s.delta[key(86)])g.setEvent(104,spot.id,position(g,spot));
}
export function repairMuster(g){
  const s=g.s;
  if(s.completed)return;
  const originalRow=s.delta[key(70)],early=heard(s,589,60,133);
  if(!originalRow&&!early&&g.sc!==104)return;
  const d={...s.delta},previous=originalRow;
  let changed=false;
  const restore=entry=>{
    d[key(entry.id)]=position(g,entry);
    changed=true;
  };
  // Legacy saves never write 86. After the split, even a consumed volunteer
  // leaves an explicit cleared row. Do not revive anyone who already fought.
  if(early&&!d[key(86)])restore(roster(g.db).get(985));
  if(previous&&!d[key(86)]){
    const song=heard(s,309,33,240),huo=heard(s,590,60,90);
    const original=previous[2]===985&&previous[5]===7040;
    if(original||huo&&(previous[2]===983||cleared(previous))){
      const list=roster(g.db);
      if(original||previous[2]===983||heard(s,983,104))restore(list.get(985));
      else if(heard(s,985,104)){d[key(86)]=previous;changed=true}
      if(original)delete d[key(70)];
      if(song&&(original||cleared(previous)&&heard(s,985,104)))restore(list.get(983));
    }
  }
  // Old "暂别" sent the fighter to the inaccessible home map. Require both
  // journal lines, a used muster point, and the exact home invitation.
  if(g.sc===104){
    for(const [idx,role] of g.db.leave.entries()){
      const leave=100+idx*2;
      if(s.party.includes(role)||!heard(s,leave,104))continue;
      for(const a of roster(g.db).values()){
        if(a.role!==role||!cleared(d[key(a.id)])||!heard(s,a.invite,104))continue;
        instructions(g.db,leave,(op,[sc,id,...patch])=>{
          if(op!==3||sc!==70||patch[2]!==leave+1)return;
          const home=d[70*200+id];
          if(!home||!patch.every((n,i)=>n===-2||home[i]===n))return;
          restore(a);
          d[70*200+id]=home.map((n,i)=>i<8?0:n);
        });
      }
    }
  }
  if(!changed)return;
  g.s={...s,delta:d};
  g.reindex();
  if(g.sc===104&&!g.pass(s.x,s.y)&&g.at(s.x,s.y)?.[2]>=945)moveAside(g);
}
