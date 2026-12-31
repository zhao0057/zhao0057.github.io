// 战棋 rules are independent of the canvas. Field coordinates are the original one's 64 × 64 cells.
import {DIR,dirOf,clamp,manhattan} from './game.mjs';
import {skillLv,grow,study,medicate,requirements} from './progression.mjs';
export const cell=(p)=>p.x+64*p.y;
export const inside=(x,y)=>x>=0&&x<64&&y>=0&&y<64;
export const allySlots=w=>w.slice(15,21).some(i=>i>=0);
const int=Math.trunc;
export function cells(p,d){
  const out=[];
  const left=Math.max(0,p.x-d),right=Math.min(63,p.x+d);
  for(let x=left;x<=right;x++){
    const dx=Math.abs(x-p.x),h=d-dx;
    const top=Math.max(0,p.y-h),bottom=Math.min(63,p.y+h);
    for(let y=top;y<=bottom;y++)out.push({x,y,d:dx+Math.abs(y-p.y)});
  }
  return out;
}
export function area(p,t,m){
  if(m.shape===0)return [t];
  if(m.shape===3){
    const out=[];
    for(let x=t.x-m.size;x<=t.x+m.size;x++)for(let y=t.y-m.size;y<=t.y+m.size;y++)if(inside(x,y))out.push({x,y});
    return out;
  }
  const dirs=m.shape===2?DIR:[DIR[dirOf(t.x-p.x,t.y-p.y)]],out=[];
  for(const [dx,dy] of dirs)for(let d=1;d<=m.range;d++){
    const x=p.x+dx*d,y=p.y+dy*d;if(inside(x,y))out.push({x,y});
  }
  return out;
}
export function contains(p,t,m,v){
  if(m.shape===0)return v.x===t.x&&v.y===t.y;
  if(m.shape===3)return Math.max(Math.abs(t.x-v.x),Math.abs(t.y-v.y))<=m.size;
  const d=manhattan(v,p);
  return (p.x===v.x||p.y===v.y)&&d>0&&d<=m.range&&(m.shape===2||dirOf(v.x-p.x,v.y-p.y)===dirOf(t.x-p.x,t.y-p.y));
}
export function moveInfo(db,r,j,level=j===-1?1:skillLv(r[73+j])){
  const id=j===-1?0:r[63+j],q=db.skill[id];
  const base=Math.max(0,q[16]),cost=Math.ceil(level/2)*base;
  const effective=r[41]>=cost?level:Math.min(level,2*int(r[41]/base));
  return {kind:'skill',id,j,name:db.skillName[id],level,type:q[12],drain:q[14]===1,shape:q[15],range:q[27+level],size:q[37+level],
    base,cost,mp:Math.ceil(effective/2)*base,effective,fx:q[13],sound:q[11],power:effective?q[(q[14]?57:17)+effective]:0};
}
export class Duel{
  constructor(g,id,selection=null,random=Math.random){
    this.g=g;this.db=g.db;this.random=random;this.id=id;this.units=[];this.mended=[];
    const w=this.w=this.db.war[id],f=this.field=w[6];
    this.map=g.bin.subarray(this.db.offset[7+f],this.db.offset[7+f]+8192);
    this.round=0;this.actor=null;this.queue=[];this.result=null;this.logs=[];this.ledger=null;
    const add=(i,x,y,ally)=>{
      if(i<0)return;
      if(!g.db.role[i])throw Error('该战斗缺少人物资料 · '+i);
      const r=ally?[...g.role(i)]:[...(g.s.actors[i]||g.db.role[i])];
      r[17]=Math.max(1,r[17]);
      const u={i,x,y,r,ally,name:g.name(i),uid:this.units.length,dir:ally?[-1,0]:[1,0],exp:0,waited:false,steps:0,pose:'idle',frame:0,
        get hp(){return this.r[17]}};
      if(this.blocked(x,y)){
        const dst=cells(u,8).sort((a,b)=>a.d-b.d).find(p=>!this.blocked(p.x,p.y));
        if(dst){this.mended.push([i,x,y,dst.x,dst.y]);u.x=dst.x;u.y=dst.y}
      }
      this.units.push(u);
    };
    const fixed=allySlots(w);
    if(fixed)for(let j=0;j<6;j++)add(w[15+j],w[21+j],w[27+j],true);
    else{
      const chosen=selection?.length?selection:g.s.party;
      for(const [j,i]of g.s.party.entries())if(chosen.includes(i))add(i,w[21+j],w[27+j],true);
      for(let j=0;j<6;j++)if(w[9+j]>0&&!this.units.some(u=>u.i===w[9+j]))add(w[9+j],w[21+j]+1,w[27+j],true);
    }
    for(let j=0;j<20;j++)add(w[33+j],w[53+j],w[73+j],false);
    if(!this.units.some(u=>u.ally)||!this.units.some(u=>!u.ally))throw Error('双方人马未到齐');
    this.next();
  }
  rand(n){return int(this.random()*n)}
  unit(x,y){return this.units.find(u=>u.x===x&&u.y===y&&u.hp>0)}
  blocked(x,y){return !inside(x,y)||this.map[4096+64*y+x]>0||!!this.unit(x,y)}
  gear(u,k){return (this.db.item[u.r[23]]?.[k]||0)+(this.db.item[u.r[24]]?.[k]||0)}
  speed(u){return u.r[44]+this.gear(u,53)}
  alive(ally){return this.units.filter(u=>u.hp>0&&u.ally===ally)}
  check(){
    if(!this.alive(false).length)this.result=true;
    else if(!this.alive(true).length)this.result=false;
    return this.result;
  }
  tickPoison(){
    for(const u of this.units)if(u.r[20]>0&&u.hp>0)u.r[17]=Math.max(1,u.hp-int(u.r[20]/2)-1);
  }
  next(){
    if(this.check()!==null)return;
    while(!this.queue.length||!this.queue.some(u=>u.hp>0)){
      if(this.round)this.tickPoison();
      this.round++;this.queue=this.units.filter(u=>u.hp>0).sort((a,b)=>b.r[44]-a.r[44]);
      for(const u of this.queue){u.waited=false;u.steps=Math.max(0,int(this.speed(u)/15))}
    }
    do{this.actor=this.queue.shift()}while(this.actor.hp<=0);
    this.origin={x:this.actor.x,y:this.actor.y,steps:this.actor.steps};
  }
  moves(u=this.actor){
    // The MOD uses Manhattan distance to an unoccupied endpoint. Shortest walk is used for animation.
    return cells(u,u.steps).filter(p=>p.d&&!this.blocked(p.x,p.y));
  }
  move(p,u=this.actor){
    const d=manhattan(p,u);
    if(!d||d>u.steps||this.blocked(p.x,p.y))return false;
    u.dir=DIR[dirOf(p.x-u.x,p.y-u.y)];u.steps-=d;u.x=p.x;u.y=p.y;return true;
  }
  undo(){Object.assign(this.actor,this.origin)}
  arts(u=this.actor){
    const r=u.r;
    const a=r.slice(63,73).flatMap((s,j)=>s>0?[moveInfo(this.db,r,j)]:[]);
    if(!a.length)a.push(moveInfo(this.db,r,-1));
    return a;
  }
  other(kind,id=-1,u=this.actor){
    const [n,j,need]=({poison:['用毒',47,30],cure:['解毒',48,50],heal:['医疗',46,50],throw:[this.db.itemName[id],54,0]})[kind];
    return {kind,id,name:n,shape:0,range:int(u.r[j]/15)+1,size:0,need,disabled:u.r[21]<need||!u.r[j]||
      (kind==='throw'&&(!this.g.count(id)||requirements(this.g,id,u.i).some(t=>!t.ok)))};
  }
  aimable(m,t,u=this.actor){
    if(!t||!inside(t.x,t.y))return false;
    if(m.shape===2)return true;
    if(m.shape===1)return manhattan(t,u)>0;
    return manhattan(t,u)<=m.range;
  }
  targets(m,t,u=this.actor,pos=u){
    const ally=m.kind==='heal'||m.kind==='cure'?u.ally:!u.ally;
    return this.alive(ally).filter(v=>contains(pos,t,m,v));
  }
  knowledge(side){return this.alive(side).reduce((n,t)=>n+(t.r[55]>80?t.r[55]:0),0)}
  damage(u,v,m,estimate=false,pos=u,knowledge=[this.knowledge(u.ally),this.knowledge(v.ally)]){
    const [attackKnowledge,defendKnowledge]=knowledge;
    let a=int((100-int(u.r[19]/2))*(int(m.power/3)+u.r[43]+int(1.5*attackKnowledge))/100)+this.gear(u,52);
    const d=int((100-int(v.r[19]/2))*(v.r[45]*2+defendKnowledge*3)/100)+this.gear(v,54);
    for(let j=0;j<this.db.match.length;j+=3)if(u.r[23]===this.db.match[j]&&m.id===this.db.match[j+1]){
      a+=int(this.db.match[j+2]*2/3);break;
    }
    const n=int((100-3*(Math.min(10,manhattan(pos,v))-1))*(a-d+(estimate?0:this.rand(20)-this.rand(20)))/100);
    return !m.effective||n<1?estimate?5:this.rand(10)+1:Math.min(9999,n);
  }

  strike(m,t,u=this.actor){
    // Called once per strike. 左右互搏 consumes the second strike's actual MP as well.
    const victims=this.targets(m,t,u),r=u.r,out=[];
    if(!victims.length)return out;
    const delta=(v,n,type='hp')=>out.push({v,n,type});
    if(m.kind==='skill'){
      const q=this.db.skill[m.id],use=moveInfo(this.db,r,m.j,m.level);
      // Each strike uses the formation that was alive when the hit began.
      const knowledge=[this.knowledge(u.ally),this.knowledge(!u.ally)];
      if(m.j>=0)r[73+m.j]=Math.min(999,r[73+m.j]+1+this.rand(2));
      r[41]-=use.mp;r[21]=Math.max(0,r[21]-3);
      for(const v of victims){
        const s=v.r;
        if(!use.drain){
          const n=this.damage(u,v,use,false,u,knowledge);
          s[17]-=n;s[19]=Math.min(99,s[19]+int(n/10));
          u.exp+=int(n/2)*(s[17]<=0?2:1);delta(v,-n);
        }else{
          const n=Math.max(0,use.power+this.rand(5)-this.rand(5));
          s[41]=Math.max(0,s[41]-n);r[42]=Math.min(9999,r[42]+this.rand(int(n/2)));
          r[41]=Math.min(r[42],r[41]+n);delta(v,-n,'mp');
        }
        if(s[49]<99)s[20]=Math.min(99,s[20]+Math.max(0,int(r[57]/5)+int(q[17]*use.effective/2)-s[49]));
      }
    }else{
      const v=victims[0],s=v.r;
      if(m.kind==='poison'){
        const n=clamp(int(r[47]/3)-int(s[49]/4),0,99-s[20]);
        r[21]-=3;s[20]+=n;delta(v,n,'poison');
      }else if(m.kind==='heal'){
        const n=Math.min(r[46],s[18]-s[17]);s[17]+=n;r[21]-=5;
        s[19]=Math.max(0,s[19]-int(n/10));delta(v,n);
      }else if(m.kind==='cure'){
        const n=Math.min(s[20],r[48]);s[20]-=n;r[21]-=5;delta(v,-n,'poison');
      }else if(m.kind==='throw'){
        const q=this.db.item[m.id],n=(1+int(s[19]/33))*(int(r[54]/2)-int(q[45]/3));
        this.g.give(m.id,-1);s[17]-=n;delta(v,-n);
      }
    }
    this.check();return out;
  }
  drink(id){
    const u=this.actor;
    if(this.db.item[id]?.[41]!==3||!u.ally||!this.g.count(id))return [];
    const saved=this.g.role(u.i);this.g.s.actors[u.i]=u.r;
    try{return medicate(this.g,id,u.i)}finally{this.g.s.actors[u.i]=saved}
  }
  delay(){
    const u=this.actor;
    if(u.waited||!this.queue.some(t=>t.hp>0&&!t.waited))return false;
    u.waited=true;this.queue.push(u);this.next();return true;
  }
  rest(){
    const r=this.actor.r;
    r[21]=Math.min(100,r[21]+10+this.rand(5));
    r[17]=Math.min(r[18],r[17]+int(r[18]/20));
    r[41]=Math.min(r[42],r[41]+int(r[42]/20));
  }
  pursue(u,direct,foes,nearest){
    if(u.ally||!u.steps||!foes.length)return direct;
    const start=cell(u),targets=foes.map(v=>v.uid+':'+cell(v)).join(',');
    const saved=u.detour,savedIndex=saved?.route.indexOf(start)??-1;
    const next=saved?.route[savedIndex+1];
    if(saved?.targets===targets&&savedIndex>=0&&next!=null&&!this.blocked(next%64,next>>6)){
      return {x:next%64,y:next>>6,d:1};
    }
    delete u.detour;
    if(direct.d){delete u.stall;return direct}
    const last=u.stall;
    let count=1;
    if(last?.start===start&&last.targets===targets){
      if(last.round===this.round)count=last.count;
      if(last.round===this.round-1)count=last.count+1;
    }
    u.stall={start,targets,round:this.round,count};
    if(count<3)return direct;
    // A wall can make every closer square inaccessible from the current turn.
    // After several identical rounds, look for a way around it. Keep the route
    // until it clears the wall, so the next turn cannot simply turn back.
    const prev=new Int16Array(4096).fill(-1),queue=new Uint16Array(4096);
    prev[start]=start;queue[0]=start;
    const distance=nearest(u);
    let end=1;
    for(let at=0;at<end;at++){
      const k=queue[at];
      for(const [dx,dy]of DIR){
        const x=k%64+dx,y=(k>>6)+dy,to=x+64*y;
        if(this.blocked(x,y)||prev[to]>=0)continue;
        prev[to]=k;
        if(nearest({x,y})<distance){
          const route=[to];
          while(route.at(-1)!==start)route.push(prev[route.at(-1)]);
          route.reverse();
          u.detour={targets,route};
          return {x:route[1]%64,y:route[1]>>6,d:1};
        }
        queue[end++]=to;
      }
    }
    return direct;
  }
  plan(u=this.actor){
    const foes=this.alive(!u.ally);
    const moves=[{x:u.x,y:u.y,d:0},...this.moves(u)];
    const nearest=p=>foes.reduce((n,v)=>Math.min(n,manhattan(p,v)),Infinity);
    moves.sort((a,b)=>nearest(a)-nearest(b)||a.d-b.d);
    const fallback=()=>({pos:this.pursue(u,moves[0],foes,nearest),m:null});
    if(u.r[21]<10)return fallback();
    const arts=this.arts(u);
    let best=-Infinity,action=null;
    const dist=nearest(moves[0]);
    for(const m of arts){
      if(m.range+2*m.size<dist)continue;
      if(m.drain&&arts.length>1&&!foes.some(t=>t.r[41]>20))continue;
      const scores=new Map(foes.map(v=>[v,m.drain?Math.min(m.power,v.r[41])*.13:this.damage(u,v,m,true)]));
      for(const p of moves){
        const d=nearest(p);if(d>m.range+2*m.size)continue;
        let aims;
        if(m.shape===2)aims=[p];
        else if(m.shape===1)aims=DIR.map(([dx,dy])=>({x:p.x+dx,y:p.y+dy})).filter(t=>inside(t.x,t.y));
        else if(m.shape===0)aims=foes.filter(v=>manhattan(p,v)<=m.range);
        else{
          const possible=foes.filter(f=>manhattan(f,p)<=m.range+2*m.size);
          aims=possible.map(v=>({x:clamp(p.x,v.x-m.size,v.x+m.size),y:clamp(p.y,v.y-m.size,v.y+m.size)})).filter(t=>manhattan(p,t)<=m.range);
          if(possible.length>1)for(let i=0;i<possible.length;i++)for(let j=i+1;j<possible.length;j++){
            const a=possible[i],b=possible[j];
            if(Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))>2*m.size)continue;
            const t={x:clamp(p.x,Math.max(a.x,b.x)-m.size,Math.min(a.x,b.x)+m.size),
                     y:clamp(p.y,Math.max(a.y,b.y)-m.size,Math.min(a.y,b.y)+m.size)};
            if(manhattan(p,t)<=m.range)aims.push(t);
          }
        }
        for(const t of aims){
          let score=-.05*p.d,hits=0;
          for(const v of foes)if(contains(p,t,m,v)){
            hits++;const power=scores.get(v);
            score+=Math.min(power,v.hp)+(power>=v.hp&&!m.drain?35:0)-.01*manhattan(v,p);
          }
          if(hits&&score>best){best=score;action={pos:p,m,t:{x:t.x,y:t.y}}}
        }
      }
    }
    if(!action)return fallback();
    delete u.detour;
    delete u.stall;
    return action;
  }
  simulate(){
    const u=this.actor,{pos,m,t}=this.plan(u);
    this.move(pos);
    if(m){
      this.strike(m,t);
      if(u.r[58]===1&&this.result==null)this.strike(m,t);
    }else this.rest();
    this.next();
  }
  finish(flag=0){
    if(this.result===null)throw Error('战斗尚未结束');
    if(this.ledger)return this.ledger;
    this.tickPoison();
    const ledger=[],share=int(this.w[7]/Math.max(1,this.alive(true).length));
    for(const u of this.units){
      if(!u.ally){
        // Some first encounters have deliberately depleted HP or MP. The
        // original resets opponents after the fight, not at initial placement.
        if(this.db.role[u.i]&&!this.g.s.party.includes(u.i)){
          const enemy=this.g.role(u.i);
          enemy[17]=enemy[18];enemy[41]=enemy[42];enemy[19]=0;enemy[20]=0;enemy[21]=90;
        }
        continue;
      }
      const r=u.r,winner=u.hp>0;
      r[17]=clamp(r[17]+int(r[18]/2),1,r[18]);
      r[41]=Math.min(r[42],r[41]+int(r[42]/20));r[21]=Math.min(100,r[21]+10);
      this.g.s.actors[u.i]=r;
      const info={i:u.i,name:u.name,exp:0,notes:[]};
      if(this.result||flag!==0){
        for(const xp of [u.exp,winner?share:0]){
          info.exp+=xp;r[16]=Math.min(65535,r[16]+xp);
          r[62]=Math.min(65535,r[62]+int(xp/5)*4);
          r[22]=Math.min(65535,r[22]+int(xp/5)*3);
        }
        info.notes.push(...grow(this.db,r,this.random),...study(this.g,u.i,this.random));
      }
      ledger.push(info);
    }
    return this.ledger=ledger;
  }
}
