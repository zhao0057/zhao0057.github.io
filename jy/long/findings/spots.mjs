// ALLSIN prop anchors only. A missing, moved or occupied prop stays missing.
// Never attach a recollection to an actor, a reward, a door event or bare floor.
// [scene, column, row, expected prop id]. The story key is independent of copy.
const props={
    '145.s2.3':[5,36,16,1863],    // 冰壁，避开 K50 雪怪
    '153.2':[7,14,20,1740],       // 石桌
    '155.s2.2':[11,39,33,1484],   // 供灯
    '149.5':[14,33,18,2207],      // 石门外侧墙根，不占 K655
    '149.6':[14,11,38,2207],      // 殿内石墙，不占 K656
    '149.s1.2':[15,19,26,2287],   // 废墟里可坐的旧垫，避开 K653 入口
    '152.4':[17,21,12,1338],      // 帐内木桌
    '152.s2.1':[17,16,17,1298],   // 帐边的木架
    '153.s2.1':[22,35,13,2316],   // 花丛，保留 K399 断肠草
    '153.s2.2':[22,16,34,1338],
    '144.4':[24,21,25,1231],      // 后堂桌案，不占苗人凤
    '147.2':[28,28,28,1262],
    '147.6':[28,33,42,1284],      // 木人桩，寺前石碑属于原版事件
    '147.s2.1':[28,13,25,1217],   // 经架
    '155.2':[28,30,16,1485],      // 供灯
    '154.2':[38,37,16,1487],
    '154.5':[39,24,19,1295],
    '155.3':[43,15,29,1372],      // 书案
    '155.4':[43,10,38,1242],      // 榻
    '155.s2.1':[44,13,27,1339],
    '156.1':[46,21,30,1671],      // 保留金蛇剑 K640 与匣子 K641
    '156.s2.2':[46,27,29,1700],
    '144.3':[49,14,39,1210],      // 井
    '151.7':[55,25,36,2290],      // 梅树
    '151.s2.1':[55,43,33,1207],   // 黄钟公房内屏风
    '151.s2.2':[55,19,22,1218],
    '148.s1.2':[57,19,35,1279],   // 兵器架
    '146.6':[63,20,14,1484],
    '146.s3.1':[65,15,20,1248],   // 包裹，留出 K602 的书箱
    '150.s2.1':[71,17,22,1223],
    '150.s2.2':[71,43,11,1338],   // 竹厅外侧的桌案
    '155.s1.1':[72,11,39,1765],   // 石座
    '155.s1.2':[72,20,43,1867],
    '154.s2.1':[74,35,11,1625],
    '154.s2.2':[74,33,49,1678],
    '148.4':[75,39,40,1740],       // 可从桃林南侧和西侧接近的石桌
    '148.5':[75,21,12,1470],
    '148.s1.1':[75,17,41,1200],
    '151.3':[81,48,34,1495],
    '151.4':[81,48,39,1493]
};

// The original abbot's inner gates may require a different book's quest.
// A traveller can also pause at the plants beside the two sides of the
// approach. These are actual existing tufts, away from the stele and monks.
const approach={
    '147.2':[55,29,1155],
    '147.6':[55,33,1143],
    '147.s2.1':[56,33,1143],
    '155.2':[56,29,1143]
};

// Offsets and radii in tile widths. The two-cell desk uses its sloping
// surface, including the visible manuscript and inkstone, not the floor.
const shape={
    1143:[0,.08,.135,.09],1155:[0,.15,.145,.13],
    1740:[.49,.5,.43,.16],1339:[0,.31,.2,.24],1231:[-.23,.39,.34,.19],
    1298:[0,.48,.11,.43],1338:[0,.33,.26,.23],2316:[0,.12,.2,.14],
    1217:[0,.68,.28,.58],1218:[0,.68,.28,.58],1223:[0,.68,.28,.58],
    1262:[0,.53,.16,.36],1284:[0,.46,.15,.36],1295:[0,.48,.17,.38],
    1372:[.25,.75,.46,.198,'desk'],1242:[0,.28,.32,.22],1210:[0,.4,.28,.33],
    2290:[0,.42,.13,.42],1207:[0,.61,.23,.55],
    1279:[0,.5,.25,.39],1484:[0,.48,.15,.39],1485:[0,.48,.15,.39],
    1248:[0,.22,.21,.19],1765:[0,.38,.22,.27],
    1470:[0,.49,.32,.28],1200:[0,.65,.28,.54],2287:[0,.065,.23,.13],
    2207:[0,.44,.31,.41]
};
const rock=[0,.16,.26,.19];

export function locate(scene,stop){
    const row=props[stop.key];
    if(!row||row[0]!==scene||!['ready','side','active'].includes(stop.status))return null;
    const [,x,y,id]=row;
    return {key:stop.key,x,y,id,shape:shape[id]??rock};
}

export function locations(scene,stop){
    const item=locate(scene,stop);
    if(!item)return [];
    const path=scene===28&&approach[item.key];
    if(!path)return [item];
    const [x,y,id]=path;
    return [item,{key:item.key,x,y,id,shape:shape[id]}];
}

const distance=(m,x,y)=>Math.abs(m[3]-x)+Math.abs(m[4]-y);
const point=(api,scene,x,y)=>api.LongPoint(scene,x,y,-1,0);
export function livePoint(api,m,site,mouse=false){
    const {x,y,id}=site,d=distance(m,x,y);
    if(d<1||d>(mouse?2:1))return null;
    const p=point(api,m[0],x,y);
    if(!(p?.length>=10)||p[2]!==x||p[3]!==y||p[4]!==d||
       p[6]!==-1||p[7]||p[8]!==id||(p[5]&28))return null;
    if(d===1)return p[5]&1?p:null;
    // The cursor can reach across a single clear step. No navigation query,
    // hidden route, step trigger or diagonal through two blocked corners.
    for(const [a,b] of [[m[3]+Math.sign(x-m[3]),m[4]],[m[3],m[4]+Math.sign(y-m[4])]]){
        if(distance(m,a,b)!==1)continue;
        const t=point(api,m[0],a,b);
        if(t?.length>=10&&(t[5]&3)===3&&!(t[5]&28)&&t[6]===-1&&!t[7]&&!t[8]&&
           Math.abs(p[9]-t[9])<=9)return p;
    }
    return null;
}

export const originalHit=kind=>kind===2||kind===3||kind===4||kind===5||kind===7||kind===8;

// Retain real native actions at arm's length, plus invisible inspection
// cells and actors the player is looking at within HotAction's two steps.
// A distant bystander behind the player should not redirect a desk search.
export function reserved(api,m){
    for(let a=-2;a<=2;a++)for(let b=Math.abs(a)-2;b<=2-Math.abs(a);b++){
        const p=point(api,m[0],m[3]+a,m[4]+b);
        if(!p?.length||p[6]<0)continue;
        if(m.length>=12){
            if(!(p[5]&32))continue;
            if(p[4]===2&&(p[5]&16)&&m[11]>=0&&m[11]<4){
                const inFront=m[11]===0?b===-2:m[11]===1?a===2:m[11]===2?a===-2:b===2;
                if(!inFront)continue;
            }
            return true;
        }
        // An older engine cannot identify spent slots. Remain conservative.
        // Shaolin slots 0..2 are walk-only K506. After K506 or K536 the
        // empty slot number survives, but still has no native E action.
        if(m[0]===28&&p[6]<=2&&!p[7]&&p[2]===54&&p[3]===30+p[6])continue;
        return true;
    }
    return false;
}
