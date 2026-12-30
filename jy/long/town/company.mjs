import {placedFace} from '../casting.mjs';

// One set of people per authored encounter. Offsets use the two isometric
// axes col-row and col+row. Supporting actors share their host's key, route,
// condition and action. A missing original portrait leaves its place empty.
const layouts={
    'hz-mask':[['郭靖',-1.04,.55]],
    'hz-wine':[['郭靖',-1.99,1.24],['黄蓉',-.98,.48]],
    'hz-stove':[['周伯通',-1.91,1.36],['黄蓉',-.93,.64]],
    'hz-ghost':[['郭靖',-1.06,1.33],['黄蓉',.12,1.75]],
    'hz-tide':[['陈家洛',-.51,1.51],['乾隆',-1.63,1.03],['白振',.59,1.12]],
    'xy-city':[['郭靖',-1.08,.57]],
    'xy-door':[['黄蓉',.95,.71]],
    'xy-camp':[['郭靖',-.86,2.27],['黄蓉',.25,2.32]],
    'xy-han':[['杨过',-1.82,.92]],
    'xy-stars':[['郭靖',.51,2.46]],
    'bj-tea':[['高彦超',-1.18,.87]],
    'bj-street':[['韦小宝',-1.10,1.10]],
    'bj-sword':[['无尘道长',-1.69,1.12]],
    // Only people actually standing in the room at the indicated scene.
    // Neither a recollection nor a later revelation populates the room.
    '148.1':[['郭啸天',-1.88,1.34],['杨铁心',-.92,.62]],
    '149.2':[['李文秀',-.61,.72]],
    '149.s1.1':[['李文秀',.89,.97]],
    '152.s4.1':[['陈家洛',-1.95,1.24],['乾隆',-.97,.6]],
    '153.s1.1':[['杨过',-1.27,.81]],
    '153.s1.2':[['郭靖',-1.06,.77],['忽必烈',-2.08,1.21]]
};
export const supporting=k=>Object.hasOwn(layouts,k)?layouts[k].map(a=>a[0]):[];
function roster(s){
    if(!s||!['ready','active','side'].includes(s.status)||!Object.hasOwn(layouts,s.key))return [];
    return layouts[s.key].filter(([name])=>!s.cast||s.cast.includes(name)).map(([name,u,v])=>[placedFace(s.key,name),u,v]).filter(([id])=>Number.isSafeInteger(id)&&id>=0);
}
export const companyFaces=stops=>stops.flatMap(s=>roster(s).map(a=>a[0]));

export function setCompany(sites,hero){
    for(const q of sites){
        if(q.house||q.alias)continue;
        const cast=roster(q.stop).filter(([id])=>id!==hero.id&&id!==q.face&&id!==q.person?.face);
        if(!cast.length)continue;
        q.company=cast.map(([face,s,d])=>({
            x:q.x+(s+d)*.5,y:q.y+(d-s)*.5,kind:'speaker',face
        }));
        const lead=q.person||(q.kind==='speaker'?q:null);
        const group=lead?[lead,...q.company]:q.company;
        for(const [i,p]of group.entries()){
            const to=group[i===0?1:0]||q;
            p.towards=[to.x-p.x,to.y-p.y];
        }
    }
}

