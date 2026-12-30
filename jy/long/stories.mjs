import {placedFace} from './casting.mjs';
export {routes,allRoutes,stories,byId,byKey,mainOf,key,segments} from './routes.mjs';
export const targets={defeat:'击退',guard:'护送',escape:'突围',hold:'据守',rescue:'救援',seize:'抢占'};
export const activities={survey:'寻访',trace:'循迹',order:'辨序',stealth:'潜行',search:'探寻',escort:'护行'};
export const disciplines={guard:'守势 · 开场护盾二成',dash:'轻身 · 首回合多走一格',heal:'回春 · 首次半血回复一成半'};
export function terrain(id,index,node) {
 const seed=(id*100+index+1)*101;
 return {id:id+'-'+(index+1),title:node.title,biome:node.biome,seed,tier:node.tier,
    at:node.at,speaker:node.speaker,face:placedFace(id+'-'+(index+1),node.speaker),name:node.name,
    kind:node.kind,goal:node.goal,need:node.need,facts:node.facts.map(([title,text],i)=>({id:String.fromCharCode(97+i),title,text}))};
}
export function encounter(id,index,node,pick=0) {
 const variant=pick===1&&node.alt?2:1;
 const raw=variant===2?node.alt:node.battle;
 if(!raw)return null;
 const [title,objective,foe,count,turns,detail]=raw;
 const ground=terrain(id,index,node);
 return {...ground,seed:ground.seed+variant,tier:variant===2?(node.altTier??node.tier):node.tier,title,objective,foe,count,turns,detail,duel:node.duel};
}
export const lines=block=>!block?[]:block.trim().split(/\r?\n/).map(s=>{const i=s.indexOf('|');return [s.slice(0,i).trim(),s.slice(i+1).trim()]});

