import {shell} from './townshell.mjs';
import {xiaoHouse} from './jinyang-gate.mjs';
import {gaol,mansion,court,enclosure} from './courtyard.mjs';
import {shopfront} from './shopfront.mjs';

import {residence} from './rowhouse.mjs';
import {hawker} from './hawkers.mjs';
import {forbidden} from './imperial.mjs';

const works=new Set(['wan','tower','study','garden','water','prison','yamen','palace','shrine','fort','gate','wall','courtyard','porch']);
const shops=new Set(['shop','kitchen','masks','baker','tea','wine','inn']);
// Scene keys, rather than caption text, distinguish rooms with similar
// street names and keep the choice stable when a dialogue is completed.
const byScene={
    '144.1':'fort','144.s1.1':'garden','144.s1.2':'water','144.2':'shrine','144.5':'reception','144.6':'shrine',
    '145.2':'inn','145.3':'workshop','145.4':'annex','145.s1.1':'snow','145.s1.2':'balcony',
    '145.s2.1':'hearth','145.s2.2':'study','146.1':'wan','146.5':'study','146.s3.2':'tower','146.2':'prison',
    '147.3':'hall','147.7':'fort','147.s1.1':'mill','148.1':'thatched','148.2':'wine','148.6':'water','148.7':'shrine',
    '148.s2.1':'garden','148.s2.2':'farm','149.4':'adobe',
    '150.4':'hutong','150.2':'annex','150.3':'academy','150.s1.1':'garrison','150.s1.2':'hutong',
    '151.1':'wan','151.5':'garden','151.s1.2':'wine',
    '152.2':'yamen','152.6':'hall','152.s1.1':'garden','152.s1.2':'adobe','152.s2.3':'tower','152.s5.1':'wan',
    '153.s1.1':'fort','153.s3.1':'annex','153.s4.1':'shrine','153.s5.1':'silk','153.4':'hall',
    '154.1':'baker','154.s1.2':'shrine','154.3':'study','154.4':'fort','154.s1.1':'terrace',
    '155.1':'water','155.5':'shrine','155.6':'cloister','155.s3.1':'inn',
    '156.2':'garden','156.3':'hall','156.4':'palace','156.s1.1':'tower','156.s2.1':'hutong',
    '157.1':'inn','157.2':'shrine','157.3':'wan','157.s1.3':'garden',
    'hz-mask':'masks','hz-stove':'kitchen','bj-tea':'tea','bj-sword':'workshop','hz-wine':'wine',
};
const riverTown=(biome,id)=>biome==='river'||['jing','jiaxing','zhenjiang','yangzhou','hang','foshan','hengyang','jinling','wen'].includes(id);
// Original district entrances span three passable cells. The capital
// has a central ceremonial axis with lower paired entrances to its sides.
export function gateway(q,town){
    const arch=q.arch||q.kind;
    if(!['capital','xiang','hang'].includes(town))return '';
    if(q.decoration&&arch==='screenwall')return (q.x+q.y)%4===1?'gardenWindow':'gardenWall';
    if(!q.over)return '';
    if(arch==='royalArch')return q.flip&&q.x===20?'palaceGate':'palaceSide';
    if(arch==='moon')return 'gardenGate';
    if(arch==='arch'){
        // Keep the parade drum visible above the south-east postern.
        if(town==='xiang'&&q.flip&&q.x===45&&q.y===48)return 'battlements';
        const main=town==='xiang'?(q.flip?q.x===45:q.y===32):(q.flip?q.x===23:q.y===35);
        if(main)return 'gate';
        const i=q.flip?q.x:q.y;
        return (town==='xiang'?[26,14]:[18,33,42]).includes(i)?'battlements':'sideGate';
    }
    return '';
}
export function frontage(q,biome,town){
    const arch=q.arch||q.kind,v=(q.seed>>>0)%9;
    if(arch==='stall'||arch==='maskstall')return 'hawker';
    const portal=gateway(q,town);
    if(portal)return portal;
    if(q.decoration&&['capital','xiang','hang'].includes(town)){
        if(arch==='parapet')return 'wall';
        if(arch==='vermillion')return 'palaceWall';
    }
    if(q.house&&byScene[q.key])return byScene[q.key];
    if(works.has(q.design)||shops.has(q.design)||q.design==='mill')return q.design;
    if(!q.house||['dock','pagoda','camp','pavilion','barge'].includes(arch))return '';
    if(arch==='shop')return /客店|客栈|酒家/.test(q.name)?'inn':'shop';
    if(arch==='yamen')return 'yamen';
    if(arch==='cottage')return v%2?'thatched':'farm';
    if(arch==='imperial')return v%3===2?'reception':v<5?'hutong':'cloister';
    if(arch==='mansion')return v%2?'tower':'garden';
    if(biome==='snow')return v%2?'hearth':'snow';
    if(biome==='desert')return 'adobe';
    if(town==='xiang')return ['garrison','terrace','workshop','balcony','annex','hutong','terrace','hall','garrison'][v];
    if(riverTown(biome,town)){
        return arch==='white'?['terrace','workshop','balcony','gallery','annex','terrace','balcony','study','annex'][v]:
            ['balcony','workshop','annex','gallery','workshop','balcony','hall','terrace','annex'][v];
    }
    return ['gallery','hutong','workshop','balcony','annex','hutong','hall','terrace','garrison'][v];
}
export function drawFrontage(a,type){
    const t=shell(a);
    t.variant=(a.q.seed>>>0)%9;
    t.river=riverTown(a.biome,a.town);
    if(['wall','gate','sideGate','battlements','courtyard','porch','gardenGate','gardenWall','gardenWindow'].includes(type))enclosure(t,type);
    else if(['palaceWall','palaceGate','palaceSide','reception','academy','palace'].includes(type))forbidden(t,type);
    else if(type==='hawker')hawker(t);
    else if(shops.has(type))shopfront(t,type);
    else if(type==='prison')gaol(t);
    else if(['yamen','shrine','fort'].includes(type))court(t,type);
    else if(a.q.key==='157.3'&&type==='wan')xiaoHouse(t);
    else if(works.has(type))mansion(t,type);
    else residence(t,type);
}
