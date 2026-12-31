import {clamp} from './game.mjs';
export const names={14:'身份',15:'等级',16:'阅历',17:'生命',18:'生命上限',19:'伤势',20:'中毒',21:'体力',40:'内力属性',41:'内力',42:'内力上限',
  43:'攻击',44:'轻功',45:'防御',46:'医疗',47:'用毒',48:'解毒',49:'抗毒',50:'拳掌',51:'御剑',52:'耍刀',53:'特殊',54:'暗器',55:'武学常识',56:'品德',57:'攻带毒',58:'左右互搏',59:'声望',60:'资质'};
export const yin=['阴','阳','调和'];
export const limits={15:60,16:65535,17:999,18:999,19:100,20:100,21:100,22:65535,40:2,41:9999,42:9999,55:100,56:100,58:1,60:100,62:65535};
const index=[17,18,20,21,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,58,57];
const req=[41,43,44,47,46,48,50,51,52,53,54,60];
export const skillLv=n=>clamp(1+Math.floor(n/100),1,10);
export const slot=q=>q[41]===1?q[39]+23:q[41]===2?61:-1;
export const special=i=>i===78||i===93;
export function holder(g,id){
  const j=slot(g.db.item[id]);if(j<0)return -1;
  return Number(Object.keys(g.s.actors).find(i=>g.s.actors[i][j]===id)??-1);
}
export function nextLevel(db,r){return r[15]<60?db.level[Math.max(0,r[15]-1)]:0}
export function trainCost(db,r,id=r[61]){
  const q=db.item[id];if(!q||q[41]!==2)return null;
  const j=q[36]>0?r.slice(63,73).indexOf(q[36]):-1,l=j<0?1:skillLv(r[73+j]);
  if(l===10||id===235&&r[58])return null;
  return Math.max(1,7-Math.floor(r[60]/15))*q[82]*l;
}
export function requirements(g,id,i){
  const q=g.db.item[id],a=i==null?null:g.role(i),ret=[];
  if(q[41]!==1&&q[41]!==2&&q[41]!==4)return ret;
  const add=(text,ok)=>ret.push({text,ok:!a||ok});
  const known=q[36]>0&&a?.slice(63,73).includes(q[36]);
  if(a&&q[36]>0&&!known&&a.slice(63,73).every(m=>m>0))add('武功已满十门',false);
  if(!known){
    if(q[68]>=0)add('限'+g.name(q[68]),q[68]===i);
    if(q[69]===0||q[69]===1)add(yin[q[69]]+'性内力',a?.[40]===2||a?.[40]===q[69]);
    for(const [j,n]of req.entries()){
      const v=q[70+j];if(!v)continue;
      add(names[n]+(v>0?' ≥ ':' ≤ ')+Math.abs(v),a&&Math.sign(v)*a[n]>=v);
    }
  }
  if(q[41]===2&&a&&trainCost(g.db,a,id)===null)add('已练成',false);
  return ret;
}
export function effects(q){
  return index.flatMap((k,j)=>{
    const v=q[j+45];
    if(k===40)return v===2?['内力调和']:[];
    if(k===58)return v===1?['左右互搏']:[];
    if(!v)return [];return [names[k]+(v>0?' +':' ')+v];
  });
}
export function assign(g,id,i){
  const q=g.db.item[id],r=g.role(i),j=slot(q),who=holder(g,id);
  if(j<0||!g.count(id))return false;
  if(who===i){r[j]=-1;return true}
  if(requirements(g,id,i).some(t=>!t.ok))return false;
  if(who>=0)g.role(who)[j]=-1;
  r[j]=id;
  if(special(id))r[14]=2;
  return true;
}
export function apply(r,q){
  const before=[...r];
  for(const [j,k] of index.entries()){
    const v=q[45+j];if(!v)continue;
    if(k===40){if(v===2)r[k]=2;continue}
    r[k]=clamp(r[k]+v,0,limits[k]??999);
  }
  r[19]=clamp(r[19]-Math.trunc(q[45]/10),0,100);
  r[17]=Math.min(r[17],r[18]);r[41]=Math.min(r[41],r[42]);
  return changes(before,r);
}
export function changes(old,r,keys=[...index,19]){
  return keys.flatMap(k=>{
    if(old[k]===r[k])return [];
    if(k===40)return ['内力调和'];
    if(k===58)return ['学会左右互搏'];
    return [names[k]+' '+(old[k]<r[k]?'+':'')+(r[k]-old[k])];
  });
}
export function medicate(g,id,i){
  if(!g.count(id)||g.db.item[id][41]!==3)return [];
  const result=apply(g.role(i),g.db.item[id]);if(result.length)g.give(id,-1);return result;
}
export function assist(r,target,detox=false){
  const value=r[detox?48:46];if(value<=0)return [];
  const old=[...target];
  if(detox)target[20]=Math.max(0,target[20]-value);
  else if(target[19]<=value+20){
    const n=Math.trunc((10-Math.trunc(target[19]/15))*value/10);
    target[19]=Math.max(0,target[19]-Math.trunc(n/10));
    target[17]=Math.min(target[18],target[17]+n);
  }
  return changes(old,target);
}
export function study(g,i,random=Math.random){
  const r=g.role(i),id=r[61],q=g.db.item[id],notes=[],rand=n=>Math.floor(random()*n);
  if(!q)return notes;
  const cost=trainCost(g.db,r);
  if(cost!=null&&r[62]>=cost){
    const k=q[36],j=r.slice(63,73).indexOf(k);
    if(k>0&&j<0&&!r.slice(63,73).some(v=>v<=0))return notes;
    const stats=apply(r,q);
    if(k>0){
      if(j===-1)g.teach(i,-1,k);else r[73+j]=Math.min(999,r[73+j]+100);
      const level=skillLv(r[r.slice(63,73).indexOf(k)+73]);notes.push(g.db.skillName[k]+' · '+level+' 级');
    }else if(stats.length)notes.push(stats.join('，'));
    r[62]=0;
  }
  if(q[83]>0&&r[22]>=q[83]){
    const items=q.slice(85,90).filter(v=>v>=0);
    if(items.length){
      const idx=rand(items.length),item=items[idx],n=q[90+idx];
      if(g.count(q[84])>=n){
        const granted=g.give(item,rand(5)+1);
        if(granted){g.give(q[84],-n);r[22]=0;notes.push('制成'+g.db.itemName[item]+' × '+granted)}
      }
    }
  }
  return notes;
}
export function grow(db,r,random=Math.random){
  const before=[...r],rand=n=>Math.floor(random()*n);
  while(nextLevel(db,r)>0&&r[16]>=nextLevel(db,r)){
    r[16]-=nextLevel(db,r);r[15]++;
    r[18]=Math.min(999,r[18]+r[2]*3+rand(6));r[17]=r[18];
    const v=rand(Math.floor(r[60]/15)+1)+1;
    r[42]=Math.min(9999,r[42]+(9-v)*3);r[41]=r[42];
    for(let j=43;j<=45;j++)r[j]+=v;
    for(let j=46;j<=54;j++)if(r[j]>0)r[j]+=1+rand(3);
    for(let j=43;j<=58;j++)r[j]=Math.min(r[j],limits[j]??999);
    r[21]=100;r[19]=r[20]=0;
  }
  return before[15]!==r[15]?['升至 '+r[15]+' 级',...changes(before,r,[18,42,43,45,44])]:[];
}
