import {faces} from './catalog.mjs';

// A later likeness must not stand in for a childhood recollection. The stage
// number is shared by the actors, speech portraits, and investigation scene.
// The game record keeps the original names, so no save depends on art IDs.
const late=new Set(['153-3','153-4','153-5','153-6','15302-2',
   '15304-1','15304-2','15304-3','15305-1','15305-2','15305-3','xy-stars']);
const children=new Set(['149-1','149-2','14901-1']);
export function stageId(key){
   const m=/^(\d+)(?:\.s(\d+))?\.(\d+)$/.exec(String(key));
   return m?(m[2]?Number(m[1])*100+Number(m[2]):m[1])+'-'+m[3]:String(key);
}
export function placedFace(key,name){
   if(!name)return null;
   const stage=stageId(key);
   let variant;
   if(name==='郭靖'){
      if(stage==='148-3')variant='郭靖·童年';
      else if(late.has(stage))variant='郭靖·晚年';
   }else if(name==='陈家洛'&&stage==='15202-1')variant='陈家洛·回疆';
   else if(name==='李文秀'&&children.has(stage))variant='李文秀·幼年';
   else if(name==='苏普'&&!children.has(stage))variant='苏普·成年';
   else if(name==='胡斐'&&(stage==='144-1'||stage==='14401-1'))variant='胡斐·少年';
   // 小玄子 has not yet disclosed his identity in the little court.
   else if(name==='康熙'&&stage==='150-2')variant='小玄子';
   else if(name==='拖雷'&&stage==='148-3')variant='拖雷·童年';
   else if(name==='平阿四'&&stage==='144-1')variant='平阿四·商家堡';
   else if(name==='张无忌'&&stage==='15501-1')return null;
   else if(name==='张无忌'&&stage==='15501-2')variant='张无忌·冰火岛';
   else if(name==='张无忌'&&stage==='15502-1')variant='张无忌·蝴蝶谷';
   else if((name==='袁紫衣'||name==='圆性')&&stage==='14402-3')variant='圆性·墓前';
   else if(name==='圆性'&&stage==='144-5')variant='圆性·掌门会';
   else if(name==='萧半和'&&stage!=='157-4')return null;
   if(variant)return faces[variant]??null;
   if(!Object.hasOwn(faces,name))return null;
   return faces[name]??null;
}

