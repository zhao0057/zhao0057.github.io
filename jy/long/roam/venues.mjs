// These are the exploration boards only. Scene ids, the evidence order and the
// chapter cursor come from stories.mjs. Named rooms may share materials but not
// a seed-shuffled set of locations. All coordinates are in the floor grid.
import {Ground,at,distance,random} from './terrain.mjs';
import {courtyards} from './courtyards.mjs';
import {crossings} from './crossings.mjs';
import {interiors} from './interiors.mjs';
import {wilds} from './wilds.mjs';

const p=(kind,x,y,scale=1)=>({kind,x,y,flip:scale<0,scale:Math.abs(scale)});
const room=(wall,props,options={})=>({
    area:'room',size:10,wall,pave:'timber',time:'day',zoom:1,props,
    start:[7,7],exit:[2,2],sites:[[8,4],[5,3],[3,7]],...options
});
const yard=(pave,props,options={})=>({
    area:'yard',size:12,pave,time:'day',zoom:1,props,
    start:[8,8],exit:[2,2],sites:[[9,5],[5,3],[3,8]],...options
});
const cottage=['snowhome','cottage','shop','house','white','yamen','mansion','imperial','pagoda','camp','platform','highstand','tower'];
const broad=new Set([...cottage,'doublecage','waterfall','feltTent']);
const onFloor=new Set(['stain','snowgrass','scatter','petals','ashes','lotus','rush','shadow','leaves','straw','meadow','steam','wheelmark','darts','chain','hooves','axes','biscuit',
    'puddle','millet','pairedshapes','longblade','tilecap','brokencrook','shortblade','rift']);
export const houses=new Set(cottage);

// A pair of neighbouring homes and a wine shop closed for the snow.
// The two blades are shown by the hearth, never as loose loot on the road.
const snowfall=yard('snow',[
    p('snowhome',4,8,1.06),p('snowhome',8,4,-.94),p('snowinn',1,2,.84),
    p('woodpile',5,10),p('pine',2,6,.86),p('pine',1,9,1.1),p('pine',11,3,1.06),
    p('snowfence',4,11),p('snowfence',12,2,-.85),p('snowfence',1,5,-.86),
    p('pine',1,11,1.25),p('pine',11,1,.87),p('pine',7,1,1.14),p('snowfence',12,4,-.83),
    p('snowgrass',7,11),p('snowgrass',9,12),p('snowgrass',12,7),
    p('snowgrass',11,9),p('snowgrass',8,11),p('snowgrass',2,10),
    p('stain',9.18,6.18),p('snowgrass',9.2,5.84),p('woodpile',10,4,-.84),
    p('snowgrass',6,2),p('snowgrass',3,4),p('snowgrass',5,7)
],{stage:'winter',size:13,start:[9,9],exit:[2,3],sites:[[10,6],[6,5],[6,8]],time:'winter',zoom:1.02});
const prison=room('dungeon',[
    p('doublecage',4,5,1.08),p('hatch',9,4,-1.06),p('barrels',8,1,-1),p('barrels',3,1),
    p('barrels',1,7,.94),p('barrels',5,10,-.93),p('torch',2,6),p('torch',7,3),
    p('post',2,9),p('post',9,2),p('torch',10,8),p('ropes',6,4)
],{pave:'shale',stage:'prison',size:11,start:[8,8],sites:[[9,5],[7,2],[6,6]],exit:[1,4],time:'night',zoom:.99});
const altar=(later)=>room('shrine',[
    p('memorial',3,3,1.08),p('twocups',5,6,1.14),p('basket',4,7,.97),
    p('column',2,6,1.18),p('column',6,2,1.18),p('column',8,2,1.18),
    p('column',2,9,1.18),p('seat',4,4),p('seat',5,3),p('seat',3,5),
    p('incense',2,3,.86),p('incense',3,2,.86),p('urn',1,8,.8),
    p('shrinecandles',4,3),p('shrinecandles',3,4)
],{pave:'stone',stage:later?'shrine':'mourning',size:10,time:'moon',start:later?[8,6]:[8,8],
    sites:later?[[7,4],[4,5],[3,7]]:[[9,5],[5,5],[5,7]],exit:[1,2],zoom:.94});
const hang={
 '临安·牛家村':snowfall,
 '临安·翠寒堂':yard('moss',[
    p('imperial',3,4,-.84),p('waterfall',8,3),p('willow',4,9,1.36),
    p('boulder',2,7,1.4),p('bamboo',1,8),p('rock',6,3,.82),p('bush',6,4),
    p('lotus',2.2,10),p('lantern',5,4),p('lotus',4,10),p('lotus',1,10)
 ],{stage:'cascade',time:'moon',exit:[2,2],sites:[[5,5],[8,6],[10,3]],wall:'garden'}),
 '临安·牛家村野店':room('inn',[
    p('cupboard',3,5),p('hearth',2,7),p('crock',1,5),p('coffin',8,3,-1),
    p('stonebox',4,3),p('board',6,4),p('bench',7,4),p('stool',5,5,.8),p('woodpile',2,8)
 ],{stage:'backroom',sites:[[4,6],[5,3],[9,4]],time:'dusk'}),
 '牛家村·野店大堂':room('inn',[
    p('counter',2,5),p('crock',2,6),p('crock',3,5),p('board',6,2),p('bench',7,2),
    p('hearth',1,8),p('column',4,4),p('column',8,4),p('rack',2,1),p('bench',3,8)
 ],{stage:'formation',time:'night',sites:[[9,5],[5,5],[3,7]]}),
 '牛家村·野店后园':yard('moss',[
    p('cottage',3,7),p('plum',9,3),p('tree',8,1,1.2),p('bamboo',1,4),
    p('stone',7,3),p('bush',6,2),p('urn',5,7,.83),p('woodpile',4,9),
    p('screenwall',1,6),p('screenwall',1,5),p('pine',3,1)
 ],{wall:'garden',time:'moon',stage:'aftergarden',sites:[[7,4],[4,4],[6,8]]}),
 '杭州提督府':prison,
 '六和塔':room('tower',[
    p('pledge',4,5),p('mirror',7,2),p('seat',4,6),p('seat',5,5),
    p('column',2,5,1.1),p('column',5,2,1.1),p('column',1,8,1.1),p('column',8,1,1.1),p('lantern',8,3)
 ],{stage:'tower',sites:[[6,5],[7,3],[3,8]],time:'late'}),
 '杭州·上天竺道旁':yard('grass',[
    p('cottage',8,4,-1),p('winestandard',9,6),p('bamboo',7,2),p('tree',3,3,1.2),
    p('bush',4,2),p('pine',1,9),p('kiosk',4,8,1.08),p('bench',5,8),p('bamboo',2,7),p('bamboo',3,10),p('flowers',6,3)
 ],{stage:'hills',sites:[[9,7],[5,4],[4,9]]}),
 '杭州·巡抚衙门':yard('slate',[
    p('yamen',4,4),p('gate',9,3,-1),p('screenwall',10,3,-1),p('screenwall',8,3,-1),
    p('plum',3,8),p('bamboo',4,9),p('lantern',2,7),p('lantern',6,4),p('moon',1,5)
 ],{stage:'yamen',sites:[[9,5],[6,6],[3,6]],time:'night',wall:'court'}),
 '杭州·西湖花艇':room('barge',[
    p('zither',4,6),p('vase',3,6),p('twocups',6,4,-1),p('seat',5,6),p('cushion',7,4),
    p('lantern',2,8),p('lantern',8,2),p('lantern',1,4),p('lantern',4,1)
 ],{stage:'barge',time:'moon',sites:[[8,3],[3,4],[4,7]]}),
 '杭州·湖心小舟':yard('timber',[
    p('oars',2,4),p('ropes',7,2),p('bench',4,4),p('chips',7,4),
    p('bench',2,7),p('ropes',9,5),p('boat',-1,2,1.35)
 ],{size:[10,7],stage:'boat',time:'moon',start:[8,5],sites:[[7,5],[4,2],[2,5]],exit:[1,3],zoom:1.08}),
 '杭州·孤山马宅':room('manor',[
    p('writing',3,6),p('bench',3,7),p('bookcase',6,1),p('screen',2,4),
    p('plum',9,1,.94),p('crock',2,8),p('column',6,3),p('vase',2,6)
 ],{stage:'lakeside',time:'late',rug:'sage',sites:[[8,3],[4,6],[6,5]]}),
 '杭州·提督府客厅':room('office',[
    p('letterdesk',3,5),p('bench',4,5),p('bench',3,7),p('screen',6,1),
    p('column',6,3),p('column',2,7),p('vase',8,2),p('bookcase',1,4),p('writing',7,3)
 ],{stage:'visitor',time:'day',pave:'stone',rug:'jade',sites:[[6,4],[5,6],[3,8]]}),
 '杭州·狮子峰':yard('shale',[
    p('pine',3,8,1.4),p('tree',8,3,1.14),p('rock',7,3),p('boulder',4,2),p('bush',6,2),
    p('stone',5,9),p('bamboo',2,6),p('boulder',9,4),p('pine',11,5)
 ],{stage:'ridge',time:'late',sites:[[5,3],[8,6],[4,7]]})
};

const xiang={
 '襄阳·大校场':yard('sand',[
    p('platform',3,4,-1),p('drum',6,2),p('drum',2,8),p('bannerstand',1,7),
    p('sack',8,5,.88),p('sack',9,4,.9),p('sack',8,4,.84),p('sack',10,4,.91),p('sack',10,5,.82),
    p('sack',3,7,1.12),p('torch',5,5),p('torch',1,6),p('torch',7,1),
    p('bannerstand',9,2,-1),p('bannerstand',2,10)
 ],{stage:'parade',time:'dusk',sites:[[7,6],[6,4],[4,8]],wall:'fort'}),
 '襄阳城外·高台':yard('sand',[
    p('highstand',4,4,1.11),p('camp',10,3,-.88),p('camp',2,10,.84),p('flag',9,4),
    p('greenflag',9,6),p('greenflag',10,5),p('greenflag',8,4),p('torch',2,5),p('torch',5,2),
    p('fire',5,3,.84),p('fire',3,5,.89),p('ashes',4,7),p('ashes',7,4)
 ],{stage:'highstand',sites:[[9,7],[4,8],[6,5]],time:'late',exit:[1,3],zoom:.9}),
 '襄阳·郭府':room('home',[
    p('canopy',3,4,1.16),p('screen',6,2,-1),p('screen',6,3,-1),p('screen',6,4,-1),
    p('lantern',8,2),p('board',3,7),p('seat',4,7),p('vase',1,6),p('column',6,5)
 ],{stage:'sickroom',time:'night',rug:'sage',sites:[[8,4],[4,6],[4,3]]}),
 '襄阳城外·蒙古大营':yard('grass',[
    p('camp',4,4,1.31),p('camp',3,9,-1),p('camp',9,3,-1),p('camp',-1,7,1),
    p('torch',6,3),p('bannerstand',7,1),p('flag',3,6,-1),p('brazier',5,6),
    p('flag',10,5),p('brazier',7,4),p('drum',2,7),p('woodpile',2,11),p('wheelmark',7,8)
 ],{stage:'steppe',sites:[[8,5],[9,7],[5,9]],time:'late'}),
 '郭府养伤房门':yard('slate',[
    p('mansion',4,4,.98),p('bamboo',8,2,1.1),p('bamboo',9,3),p('bamboo',1,6),
    p('plum',3,9),p('bush',4,9),p('teapot',3,6),p('column',6,3),p('lantern',6,5),
    p('screenwall',1,9),p('screenwall',1,8)
 ],{stage:'doorway',wall:'garden',sites:[[5,6],[8,5],[3,7]],time:'night'}),
 '城西北里巷':yard('shale',[
    p('white',4,8,1.03),p('house',8,3,-1),p('white',3,2,.96),p('well',6,5),p('urn',6,4),
    p('fire',3,7,1.3),p('fire',4,8,1.8),p('fire',3,3,1.2),p('fire',1,7,.91),
    p('woodpile',4,10),p('woodpile',9,5),p('ashes',4,6),p('ashes',7,6),p('ashes',6,7)
 ],{stage:'firelane',time:'fire',sites:[[8,5],[6,6],[4,5]],exit:[1,4]}),
 '北门吊桥':yard('timber',[
    p('gatehouse',2,3,1.07),p('parapet',2,1),p('parapet',2,6),p('drum',3,6),p('torch',3,1),p('torch',5,6),
    p('parapet',1,8),p('wheelmark',8,4),p('wheelmark',4,3)
 ],{size:[12,6],stage:'drawbridge',time:'moon',start:[10,4],sites:[[5,3],[9,2],[6,5]],exit:[1,5]}),
 '城南羊太傅庙':altar(false),
 '羊太傅庙大殿':altar(true),
 '岘山堕泪碑':yard('moss',[
    p('inscription',5,5,1.13),p('pine',2,5,1.29),p('pine',4,3,1.35),p('bush',5,3),
    p('rock',4,6),p('rock',1,8),p('pine',9,2,1.15),p('boulder',9,4,.95),p('bamboo',2,8),p('tree',3,10),
    p('stone',5,9),p('bush',6,7),p('bush',3,7),p('leaves',6,5),p('leaves',5,8)
 ],{stage:'stele',time:'moon',sites:[[5,6],[8,4],[4,8]]}),
 '郭襄绣房':room('silk',[
    p('lowtable',5,5,1.18),p('giftbox',4,6),p('canopy',2,7),p('screen',2,5),
    p('cushion',4,5),p('cushion',5,4),p('cushion',6,5),p('cushion',5,6),p('urn',8,2),
    p('urn',9,2),p('lantern',1,8),p('lantern',7,2),p('vase',3,2)
 ],{stage:'birthday',rug:'berry',time:'night',sites:[[8,3],[4,2],[4,7]]}),
 '内堂窗外天井':yard('slate',[
    p('white',4,3,-1.07),p('ginkgo',4,8,1.2),p('bush',3,8),p('moon',9,2,-1),
    p('screenwall',10,2,-1),p('screenwall',8,2,-1),p('screenwall',7,2,-1),p('lantern',6,3),
    p('leaves',4,7),p('leaves',5,8),p('leaves',6,8),p('bamboo',1,6)
 ],{stage:'ginkgo',time:'night',wall:'court',sites:[[5,5],[9,4],[5,8]]}),
 '后花园芍药亭':yard('grass',[
    p('pavilion',5,5,1.22),p('white',9,2,-.85),p('boulder',3,8,1.07),p('boulder',4,9,1.03),
    p('willow',2,4,1.2),p('tree',2,9),p('lantern',4,6),p('lantern',6,4),p('peony',6,3),p('peony',2,6),
    p('peony',3,7),p('peony',5,9),p('peony',7,5),p('peony',7,4),p('peony',9,3)
 ],{stage:'peonies',wall:'garden',time:'moon',sites:[[6,6],[9,5],[4,7]]}),
 '襄阳客店':room('inn',[
    p('counter',2,5),p('board',6,4),p('bench',6,5),p('bench',6,3),p('crock',3,5),p('hearth',1,7),
    p('tigerflag',8,3),p('craneflag',4,2),p('swallowflag',3,7),p('column',2,8),p('column',8,2)
 ],{stage:'escorts',sites:[[8,4],[4,3],[4,7]],time:'day'}),
 '襄阳南门':yard('sand',[
    p('gatehouse',4,4),p('parapet',4,1),p('parapet',1,4),p('parapet',1,5),p('drum',2,6),p('drum',6,2),
    p('tigerflag',9,4),p('craneflag',8,4),p('swallowflag',7,4),
    p('boulder',4,10,.9),p('bush',3,9),p('bush',5,9),p('wheelmark',5,6),p('wheelmark',8,8)
 ],{stage:'southgate',wall:'fort',sites:[[8,5],[5,6],[3,8]]})
};

const capital={
 '福府大会厅':room('audience',[
    p('column',2,4,1.2),p('column',2,8,1.2),p('column',4,2,1.2),p('column',8,2,1.2),
    p('board',3,5),p('board',3,7),p('seat',2,5),p('seat',2,7),p('seat',5,2),p('seat',7,2),p('screen',1,2),p('incense',3,3)
 ],{stage:'contest',rug:'gold',pave:'stone',size:11,start:[8,8],sites:[[9,5],[5,4],[4,7]]}),
 '京郊药王庙':room('oldtemple',[
    p('statue',3,3,1.48),p('column',6,2,1.17),p('column',2,6,1.17),p('altar',3,4),
    p('urn',2,8),p('incense',4,3),p('seat',5,4),p('seat',4,6),p('straw',7,3),p('straw',5,7)
 ],{stage:'medicine',pave:'shale',time:'dusk',sites:[[7,3],[5,5],[3,7]]}),
 '福府水阁':yard('slate',[
    p('pavilion',4,4,1.32),p('willow',9,3,1.08),p('willow',1,5),p('lantern',6,3),p('lantern',3,6),
    p('moon',1,7),p('lotus',2,10),p('lotus',3,10),p('lotus',5,11),p('lotus',10,3),p('lotus',10,2),p('bamboo',5,1)
 ],{stage:'pond',size:9,wall:'garden',time:'moon',start:[7,7],sites:[[6,5],[4,6],[3,8]]}),
 '陶然亭畔与药王庙':yard('moss',[
    p('pavilion',8,3,-1.14),p('pine',4,2,1.15),p('incense',8,5,.8),p('willow',10,2,1.12),
    p('cottage',3,7,.92),p('tree',2,9),p('stone',5,3,.82),p('bush',5,7),p('bush',4,9),p('bamboo',1,4),p('leaves',4,5)
 ],{stage:'remembrance',time:'late',sites:[[9,5],[6,3],[5,8]]}),
 '辽南京南院王府':yard('shale',[
    p('mansion',3,4),p('cage',4,8,1.74),p('spearwall',3,9),p('spearwall',5,8,-1),p('spearwall',4,9),p('spearwall',3,7),
    p('embark',10,2),p('lantern',4,5),p('lantern',7,3),p('bannerstand',1,6),p('screenwall',1,9),p('gate',8,2,-1)
 ],{stage:'lion',time:'moon',wall:'court',sites:[[10,4],[6,4],[5,7]]}),
 '月洞门旁小屋':room('round',[
    p('sweets',6,4),p('training',2,6,1.02),p('training',2,7,.92),p('training',2,5,.97),
    p('bag',3,2,.97),p('bag',4,2,.97),p('bag',5,2,.97)
 ],{stage:'training',time:'day',sites:[[6,5],[4,4],[3,6]]}),
 '上书房':room('study',[
    p('teapot',8,3,.96),p('letterdesk',4,4,1.22),p('chair',3,4),p('bookcase',1,5),
    p('bookcase',1,4),p('incense',3,7,1.08),p('screen',3,2,.93),p('vase',8,2),p('column',6,2),p('column',2,6)
 ],{stage:'study',pave:'stone',rug:'gold',time:'day',sites:[[8,4],[5,4],[4,7]]}),
 '子爵府内室':room('manor',[
    p('bookcase',7,2),p('bookcase',8,2),p('inkcase',7,3),p('patches',4,5,1.33),
    p('bench',3,5),p('seat',4,4),p('cushion',5,5),p('lantern',2,6),p('vase',3,2),p('screen',2,7)
 ],{stage:'map',time:'night',rug:'jade',sites:[[8,3],[5,4],[4,6]]}),
 '菜市口':yard('trail',[
    p('cart',4,8,1.32),p('platform',4,4),p('stall',3,7),p('stall',2,7),p('stall',5,3,-1.08),
    p('shop',9,3,-1),p('spearwall',2,5),p('spearwall',7,3),p('wheelmark',6,7),p('wheelmark',7,8),
    p('straw',6,5),p('straw',3,8)
 ],{stage:'awning',time:'late',sites:[[9,5],[5,6],[5,8]]}),
 '康亲王府石屋':room('iron',[
    p('dish',7,4),p('bench',8,4),p('hatch',7,1),p('ironwindow',1,6),
    p('straw',3,6),p('straw',3,7),p('ropes',1,8),p('torch',7,2),p('torch',2,4)
 ],{stage:'iron',time:'night',pave:'shale',sites:[[7,5],[7,3],[2,6]]}),
 '京郊天地会聚处':room('hall',[
    p('board',4,3),p('seat',3,3),p('bench',3,6),p('bench',3,8),p('bench',7,3,-1),p('bench',9,3,-1),
    p('column',2,5),p('column',5,2),p('incense',4,4),p('crock',1,9),p('lantern',1,4),p('lantern',4,1)
 ],{stage:'meeting',sites:[[7,4],[4,7],[5,3]],time:'dusk'}),
 '西长安街礼拜寺':room('prayer',[
    p('column',2,4,1.2),p('column',2,8,1.2),p('column',4,2,1.2),p('column',8,2,1.2),
    p('brick',4,6),p('leaves',9,4)
 ],{stage:'prayer',pave:'slate',time:'day',sites:[[8,4],[5,3],[4,7]]}),
 '宝月楼':room('silk',[
    p('mirror',4,5,1.24),p('seat',5,5),p('screen',3,3),p('vase',7,2),p('board',7,3,-1),
    p('cushion',7,4),p('canopy',2,7),p('column',2,4),p('lantern',1,8)
 ],{stage:'baoyue',rug:'berry',pave:'stone',time:'late',sites:[[8,3],[5,4],[4,6]]}),
 '大都万安寺大殿':room('buddhist',[
    p('statue',3,3,1.65),p('altar',4,4),p('seat',4,3),p('seat',3,4),p('incense',2,4),p('incense',4,2),
    p('column',2,6,1.23),p('column',2,9,1.23),p('column',6,2,1.23),p('column',9,2,1.23),p('cushion',3,7),p('cushion',7,3)
 ],{stage:'dais',rug:'ochre',pave:'stone',time:'dusk',size:11,start:[8,8],sites:[[9,4],[6,5],[4,8]]}),
 '万安寺宝相精舍':room('monk',[
    p('twocups',5,5,1.15),p('bench',4,5),p('bench',5,4),p('crock',6,3),p('crock',7,3),
    p('hearth',8,2),p('column',2,6),p('lantern',2,5),p('screen',1,7)
 ],{stage:'wine',time:'dusk',sites:[[7,4],[5,6],[3,7]]}),
 '大都万安寺火塔':yard('slate',[
    p('pagoda',4,4,1.05),p('fire',4,4,1.95),p('fire',5,3,1.25),p('fire',3,5,1.25),
    p('bamboo',2,8),p('ashes',5,6),p('ashes',4,8),p('ashes',7,4),p('fire',7,3,.84),p('fire',3,7,.98),
    p('screenwall',9,2,-1),p('screenwall',8,2,-1),p('pine',1,6),p('pine',10,2)
 ],{stage:'firetower',wall:'shrine',time:'fire',sites:[[9,4],[5,6],[3,8]]}),
 '乾清宫与煤山':room('audience',[
    p('screen',3,3),p('chair',5,5,1.11),p('imperialdesk',4,4),p('column',6,2,1.25),p('column',2,6,1.25),
    p('column',9,2,1.25),p('column',2,9,1.25),p('incense',3,7),p('incense',7,3),p('lantern',2,4),p('lantern',4,2)
 ],{stage:'palace',pave:'stone',rug:'crimson',time:'night',size:11,start:[8,8],sites:[[4,7],[8,4],[6,5]]}),
 '京师城外石岗':yard('shale',[
    p('coffin',5,5,1.22),p('pine',3,5,1.03),p('stone',5,6),p('boulder',8,3),p('rock',6,4),p('boulder',4,8),
    p('bush',6,8),p('bamboo',8,2),p('pine',9,2),p('tree',2,8),p('leaves',7,6)
 ],{stage:'coffin',time:'moon',sites:[[8,5],[6,5],[4,5]]}),
 '禁城外与宫中书房':yard('slate',[
    p('sedan',8,5),p('imperial',4,4),p('royalArch',4,8,1.14),p('vermillion',1,6),p('vermillion',1,7),
    p('vermillion',7,1,-1),p('vermillion',8,1,-1),p('lantern',6,4),p('lantern',4,6),p('wheelmark',6,7)
 ],{stage:'palacegate',wall:'palace',sites:[[9,5],[5,8],[6,5]]}),
 '宫中藏身处':room('study',[
    p('screen',3,4),p('screen',4,3,-1),p('bookcase',7,1),p('bookcase',8,1),p('column',6,2),
    p('curtain',2,6),p('canopy',2,8),p('lantern',5,2),p('vase',2,5)
 ],{stage:'retreat',time:'night',sites:[[6,4],[3,7],[4,5]],rug:'jade'})
};
const byCity={hang,xiang,capital,...courtyards(p,room,yard)};
const byChapter={...crossings(p,room,yard),...interiors(p,room,yard),...wilds(p,room,yard)};
export function venue(spec){
    const v=byCity[spec.at]?.[spec.title]||byChapter[spec.id];
    if(!v?.props||spec.facts.length!==3)return null;
    const [width,depth]=Array.isArray(v.size)?v.size:[v.size,v.size];
    const g=Object.assign(Object.create(Ground.prototype),{
        cols:width+2,rows:depth+2,kind:v.climate||spec.biome,seed:spec.seed,venue:v,
        start:at(...v.start),exit:at(...v.exit),rest:at(...v.start),
        sites:v.sites.map(([x,y],index)=>({x,y,index})),
        solids:new Set(),soft:new Set(),interiors:[],props:[]
    });
    const r=random(g.seed^0x49d1fd);
    const reserve=[g.start,g.exit,...g.sites];
    // Keep the walkable mask identical for every clue order and save state.
    // Scenic details outside the cutaway and floor decals never stop movement.
    const block=(x,y)=>{
        if(g.blocked(x,y)||reserve.some(q=>q.x===x&&q.y===y))return;
        const i=g.index(x,y);g.solids.add(i);
        if(!g.connected())g.solids.delete(i);
    };
    for(const q of v.props){
        const {kind,x,y}=q;
        const key=g.index(x,y),flat=onFloor.has(kind);
        const soft=kind==='bush'||kind==='flowers'||kind==='peony';
        if(soft)g.soft.add(key);
        if(!soft&&!flat)block(x,y);
        if(broad.has(kind))for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)block(x+i,y+j);
        g.props.push({...q,col:x,row:y,solid:g.solids.has(key),low:soft||flat,flat,seed:Math.floor(r()*0x7fffffff),biome:spec.biome});
    }
    for(let y=1;y<=depth;y++)for(let x=1;x<=width;x++)if(!g.blocked(x,y))g.interiors.push(at(x,y));
    g.rest=g.interiors.find(q=>distance(q,g.start)===1&&reserve.every(t=>distance(t,q)>.95))||g.start;
    return g;
}
