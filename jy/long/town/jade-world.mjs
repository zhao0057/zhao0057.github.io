// 书剑恩仇录（下）十六至十八回，原文 797–803、833–835、965–971、1033–1041。
// The two existing events keep their keys, order and footprints. The stone
// chamber and its passage are optional scenery. Neither grants a journal
// entry nor supplies an item that could bypass a story prerequisite.
import {at} from '../roam/terrain.mjs';

function rock(g,kit,x,y,kind,scale=1){
    const q=kit.prop(g,x,y,kind,true,scale);
    // A small set of reusable silhouettes. Do not put a different random
    // drawing in the cache for every stone on the slope.
    q.arch='vein';q.design=kind+'-'+((q.seed>>>0)%4);
    return q;
}
function checked(g,finish){
    if(!g.connected())throw Error('玉峰通道受阻');
    return finish(g);
}
export function jadeGorge(stops,seed,kit){
    const {board,hill,reserve,hash,finish}=kit;
    const g=board(23,'cave',seed);
    g.start=at(12,12);g.jade='gorge';g.village=false;
    // The mountain faces on the NW and NE sides are part of the slope,
    // including the breast of rock that holds the door in the western wall.
    for(let y=1;y<22;y++)for(let x=1;x<22;x++){
        if(x<7||y<6||x+y<15||x+y>38||y-x>11||x-y>12)reserve(g,{x,y});
    }
    hill(g,{x:20,y:16,key:'#exit',kind:'gate',arch:'windGap',role:'exit',name:'离开'});
    hill(g,{x:14,y:11,key:'#sign',kind:'sign',arch:'surveyStone',role:'sign',name:'石刻'});
    const gate=hill(g,{x:8,y:12,key:'#hall',role:'hall',kind:'hall',arch:'jadeDoor',
        seed:hash('yufeng/gate'),flip:false,name:'玉室'});
    for(const stop of stops){
        const {key}=stop;
        const ridge=key==='152.s2.2';
        if(!ridge&&key!=='152.5')throw Error('玉峰缺少位置 '+key);
        hill(g,{x:ridge?8:12,y:8,key,role:'stop',kind:'boulder',arch:ridge?'windRock':'ironSand',
            flip:!ridge,seed:hash(seed+key),name:stop.label||stop.title,
            wildLabel:ridge?'山石':'黑石',stop});
    }
    for(const [x,y,k,s]of [[9,6,'rock'],[10,7,'boulder',1.2],
         [13,6,'stone'],[14,7,'rock'],[16,7,'boulder',1.2],[16,8,'stone'],[16,13,'rock'],
         [18,10,'boulder'],[18,12,'stone'],[19,10,'rock'],[21,14,'boulder'],[11,17,'rock'],
         [12,17,'stone'],[9,15,'stone'],[8,17,'boulder'],[9,19,'boulder'],[11,21,'rock'],
         [16,20,'boulder'],[14,20,'stone'],[18,19,'rock'],[15,15,'stone'],[12,14,'stone']]){
        rock(g,kit,x,y,k,s);
    }
    // These use the same local room IDs as the existing save schema. On a
    // restored visit a player on the far side always has a way back upstairs.
    const open={key:'#room-2',name:'玉室'};
    const pool={key:'#room-1',name:'翡翠池',up:open.key,landing:{x:4,y:3,dir:[1,0]}};
    g.passage=new Map([[open.key,open],[pool.key,pool]]);
    g.gate=gate;
    return checked(g,finish);
}

function chamber(size,door,seed,kit,scene){
    const g=kit.board(size,'cave',seed);
    g.room=door.key;g.jade=scene;
    g.interior={theme:'jade',light:true};
    return g;
}
export function jadeRoom(door,seed,kit){
    const {hill,reserve,finish,prop}=kit;
    if(door.key==='#room-1'){
        // The round pool lies in an open basin, several bends down flight.
        const g=chamber(13,door,seed,kit,'pool');
        g.start=at(9,6);
        for(let x=1;x<=11;x++)for(let y=1;y<=11;y++){
            if(Math.hypot(x-5.4,y-5.4)<2.95||Math.hypot(x-6,y-6)>6.08)reserve(g,{x,y});
        }
        hill(g,{x:10,y:8,kind:'threshold',name:'回玉室',key:'#door',role:'exit'});
        hill(g,{x:8,y:6,kind:'stone',arch:'ripple',name:'池水',key:'#water',role:'scenery',
            text:'池底有一线细沙，给泉水冲得轻轻翻动。'});
        for(const [x,y,k]of [[2,4,'boulder'],[2,8,'rock'],[6,1,'rock'],[7,1,'rock'],
            [8,2,'boulder'],[10,4,'rock'],[9,10,'rock'],[6,10,'boulder'],[4,10,'stone']])rock(g,kit,x,y,k);
        return checked(g,finish);
    }
    const open=door.key==='#room-2';
    const g=chamber(10,door,seed,kit,open?'open':'room');
    g.start=at(6,6);
    hill(g,{x:8,y:5,kind:'threshold',name:'出门',key:'#door',role:'exit'});
    const table=hill(g,{x:4,y:5,key:'#wheel',name:'白玉圆桌',kind:'table',arch:open?'camelDisc':'camelTable',
        role:'scenery',text:open?'日光落在桌上。一只只飞驼，颈项与身躯恰好相合。':'桌沿刻着驼首，桌心一圈有翼的驼身却错开了。'});
    if(!open){
        table.turn={link:'#room-2',text:'飞驼合拢了。身后传来轧轧声。'};
    }
    const bed=hill(g,{x:3,y:2,key:'#couch',name:open?'石阶':'白玉床',role:'scenery',kind:'bench',
        arch:open?'jadeSteps':'jadeBed',text:'通体莹白。手掌挨近床沿，只觉一股寒气。'});
    if(open)bed.link='#room-1';
    reserve(g,at(2,2));reserve(g,at(4,2));
    for(const [x,y,flip]of [[2,5,false],[4,7,true],[6,2,true]]){
        const q=prop(g,x,y,'jadeChair');
        q.arch='jadeChair';q.flip=flip;q.design=flip?'chair-right':'chair-left';
    }
    return checked(g,finish);
}


