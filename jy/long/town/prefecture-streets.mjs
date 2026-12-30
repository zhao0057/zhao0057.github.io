import {blocks,wood,fields,green,bank,alleys} from './prefecture-blocks.mjs';

function foshan(...args){
    // The temple faces an open market and a three-bay wine house
    // (飞狐外传上 1567, 1763). No made-up shop dialogue or shop inventory.
    const B=blocks(...args,31,[15,16],[['庙前',14,11],['街市',19,20],['河埠',7,22]]);
    const {city,ground,road,water,bridge,wall,building,house,sign,exit,float,group,fill,ready}=B;
    city.promenade=(x,y)=>y>11&&y<26&&x>=6&&x<=25;
    ground('stone',5,3,27,26);ground('slate',8,5,20,14);ground('trail',12,22,23,26);
    water(2,-7,4,38);water(5,25,9,37);water(10,27,27,40);
    road(6,14,26,16);road(14,10,16,26,'slate');road(7,21,25,22);
    road(22,6,23,26);road(1,10,8,11,'trail');bridge(1,10,5,11,'stone');
    bridge(1,20,5,21,'wood');
    wall(8,3,8,11,[9],'screenwall');wall(20,3,20,11,[8],'screenwall');
    house('144.2',14,7,true,'mansion','shrine','庙前','北帝庙');
    building(23,12,true,'shop','tower');building(25,6,true,'white');
    building(10,18,false,'shop','shop');building(7,13,false,'white');
    building(19,18,true,'shop','inn');building(25,18,true,'cottage');
    building(19,24,false,'house');building(10,23,false,'shop','shop');
    sign(0,17,13);sign(1,22,20);exit(15,26,true,'dock');
    group('pine',[[11,6],[17,6],[10,9],[18,9]]);group('drum',[[12,10],[16,10]]);
    group('lantern',[[11,12],[18,12],[26,16],[22,16]]);
    group('stall',[[12,15],[18,15,true],[12,20],[22,18],[17,23],[9,15]]);
    group('basket',[[11,15],[13,15],[17,15],[12,19],[11,20],[23,18],[8,15]]);
    group('cart',[[9,17],[20,15],[14,23],[7,23]]);group('well',[[21,23]]);
    group('bench',[[13,17],[17,17],[23,15],[9,20]]);
    group('willow',[[5,8],[5,17],[5,24],[11,26],[20,26],[24,26]]);
    group('crate',[[13,25],[12,25],[17,25],[8,24],[6,18]]);
    float(3,6,'boat',true);float(3,15,'boat',true);float(8,28,'skiff');float(20,28);
    fill((x,y)=>x<5||y>25?bank:x>26||y<5?green:alleys);
    return ready();
}

function cang(...args){
    // The Cangzhou inn is in the countryside, outside the dense town.
    // Its back entrance and the front room share one walled yard.
    const B=blocks(...args,31,[14,17],[['客店',12,12],['乡间',15,21],['胡氏墓',24,6]]);
    const {city,ground,road,wall,yard,building,house,spot,sign,exit,group,fill,ready}=B;
    city.promenade=(x,y)=>x>5&&x<22&&y>=16&&y<=25;
    ground('trail',4,13,22,24);ground('stone',7,7,16,15);ground('moss',20,3,27,11);
    road(3,17,24,18,'trail');road(13,14,14,28,'trail');road(18,10,19,19,'trail');
    road(11,9,16,9,'trail');road(18,9,23,9,'trail');road(9,13,15,13);
    yard(6,6,17,15,{s:[13],e:[9]});
    wall(5,21,5,26,[24],'screenwall');wall(20,19,20,25,[22],'screenwall');
    house('145.2',10,12,false,'shop','inn','客店','客店');
    house('145.3',13,8,false,'cottage','home','客店','后门');
    spot('144.s2.3',24,6,'inscription',false,'胡氏墓','胡氏墓');
    building(8,8,true,'cottage');building(10,21,true,'house');
    building(17,21,false,'shop','shop');building(23,22,false,'cottage');
    building(4,13,true,'white');
    exit(14,28,true);sign(1,16,18);
    group('cart',[[8,16],[13,21],[18,16],[7,22]]);group('barrel',[[9,10],[15,11],[10,15]]);
    group('stall',[[12,19],[16,16]]);group('basket',[[12,18],[15,16]]);
    group('sack',[[14,11],[16,10],[7,10],[3,16]]);group('bench',[[7,13],[10,16],[15,21]]);
    group('well',[[8,19]]);group('pine',[[21,5],[26,4],[27,8],[22,3],[25,9]]);
    group('rock',[[23,4],[26,6],[25,8],[22,10]]);
    fill((x,y)=>x<4||y<3||x>27?wood:x>=20&&y<12?fields:y>25||x>=21?green:x<18&&y<=16?null:alleys);
    return ready();
}

function chengji(...args){
    // The north-bank market opens onto a working ferry. 江陵 lies elsewhere.
    const B=blocks(...args,29,[14,14],[['市集',14,12],['渡口',14,19]],'river');
    const {city,ground,road,water,bridge,wall,building,spot,sign,exit,float,group,fill,ready}=B;
    city.promenade=(x,y)=>y<20&&y>6&&x>7&&x<24;
    ground('trail',7,5,25,19);ground('stone',10,10,19,17);
    water(-7,20,35,36);water(-8,15,9,19);water(5,-8,6,14);
    water(22,17,35,19);water(19,19,21,19);water(10,18,11,19);
    road(13,3,15,19);road(3,11,22,12,'trail');road(10,15,22,16,'timber');
    bridge(4,11,7,12,'wood');wall(8,5,18,5,[14],'screenwall');
    spot('146.3',15,19,'dock',true,'渡口','渡口');
    building(10,8,false,'shop','shop');building(18,8,true,'house');
    building(21,13,true,'shop','inn');building(9,13,false,'cottage');
    building(23,6,true,'cottage');building(3,7,true,'white');
    sign(0,16,13);exit(14,3,true);
    group('stall',[[12,13],[17,11,true],[18,15]]);group('tray',[[12,14],[17,12],[17,15]]);
    group('crate',[[12,18],[18,17],[19,17],[21,16]]);group('barrel',[[12,17],[20,17],[11,16]]);
    group('cart',[[11,11],[16,16],[20,11]]);group('willow',[[7,9],[7,13],[10,16],[20,18],[24,16]]);
    float(15,21,'barge');float(7,18);float(21,24,'skiff');float(23,19);float(12,25);
    fill((x,y)=>x<7||y>14?bank:y<=6||x>=23?green:alleys);
    return ready();
}

function ganting(...args){
    // 贩酒小镇, the northbound road and two distinct woods on the route.
    const B=blocks(...args,35,[17,18],[['甘亭镇',17,18],['紫竹庵',8,11],['松林',9,27],['枣香林',26,8],['马道',23,28]]);
    const {city,ground,road,wall,yard,building,house,spot,sign,exit,group,fill,ready}=B;
    city.promenade=(x,y)=>x>=7&&x<=28&&y>=14&&y<=25;
    ground('trail',10,12,26,22);ground('stone',11,13,22,20);
    ground('moss',4,6,10,12);
    road(16,11,18,23,'trail');road(18,23,24,24,'trail');road(22,24,23,32,'trail');
    road(7,17,26,18,'stone');road(7,10,8,26,'trail');road(19,8,20,13,'trail');
    road(20,8,26,9,'trail');road(25,3,26,8,'trail');road(9,25,20,26,'trail');
    yard(3,4,11,13,{s:[8]});wall(13,11,25,11,[20],'screenwall');
    house('157.1',14,15,true,'shop','inn','甘亭镇','汾安客店');
    house('157.2',7,7,true,'mansion','shrine','紫竹庵','紫竹庵');
    spot('157.s1.1',8,27,'pine',false,'松林','镇外松林');
    spot('157.s1.2',23,29,'marker',true,'马道','南来马道');
    spot('157.s2.1',26,7,'tree',true,'枣香林','枣香林');
    building(23,14,true,'house');building(13,21,false,'shop','shop');
    building(20,21,true,'cottage');building(25,20,false,'white');
    building(10,16,true,'cottage');
    exit(22,32,true);sign(0,19,17);
    group('bamboo',[[5,6],[10,7],[10,10],[9,6],[5,11]]);
    group('stall',[[15,20],[19,15],[22,18]]);group('well',[[24,16]]);
    group('cart',[[13,18],[18,22],[24,22]]);group('barrel',[[12,15],[15,17],[15,16],[12,20]]);
    group('rock',[[11,25],[28,8],[28,4],[7,24]]);
    fill((x,y)=>x<=13&&y>=20?[.36,['pine','pine','rock'],['stone','bush']]:
        x>=19&&y<11?[.29,['tree','tree','bush'],['flowers','stone']]:y<14&&x<12?green:
        x<10||x>26||y>22||y<11?fields:alleys);
    return ready();
}

function houji(...args){
    // Long street, oven on the corner, a lane behind the shop; this is
    // a market settlement outside Kaifeng rather than a county fortress.
    const B=blocks(...args,27,[13,13],[['集市',13,13],['镇口',5,15]]);
    const {city,ground,road,wall,building,house,sign,exit,group,fill,ready}=B;
    city.promenade=(x,y)=>y>=8&&y<=20&&x>=4&&x<=22;
    ground('trail',4,6,22,20);ground('stone',7,9,19,17);
    road(2,12,24,14,'trail');road(8,7,9,20);road(17,5,18,19);
    road(6,17,20,18,'trail');road(9,7,17,7,'trail');
    wall(21,6,21,20,[13],'screenwall');wall(4,6,4,20,[13],'screenwall');
    house('154.1',13,10,true,'shop','shop','集市','烧饼铺');
    building(6,9,true,'cottage');building(18,9,true,'white');
    building(11,16,true,'shop','inn');building(15,16,true,'house');
    building(7,19,false,'cottage');building(18,20,false,'cottage');
    exit(2,13);sign(0,16,12);
    group('stall',[[10,11],[7,13],[19,14],[13,18]]);group('tray',[[10,12],[8,13],[14,18]]);
    group('basket',[[15,12],[12,14],[19,13]]);group('cart',[[6,16],[13,7],[17,15],[22,11]]);
    group('crate',[[7,11],[17,20],[19,11]]);group('well',[[8,16]]);
    fill((x,y)=>y<5||y>21||x<4||x>21?wood:y<9||y>17?fields:alleys);
    return ready();
}

function jinling(...args){
    // A water-transport guild: warehouse yards and launches to the south,
    // the visitors' street to the east and the guild entrance to the north.
    const B=blocks(...args,35,[17,17],[['金龙帮',13,10],['城中',18,17],['市河',23,24]],'river');
    const {city,ground,road,water,bridge,wall,yard,building,house,sign,exit,float,group,fill,ready}=B;
    city.promenade=(x,y)=>x>6&&x<29&&y>=15&&y<27;
    ground('stone',4,3,28,30);ground('slate',7,5,18,14);
    ground('moss',8,6,10,13);ground('trail',21,20,30,27);
    water(-8,23,9,40);water(10,24,20,25);water(19,26,20,43);
    water(21,22,38,25);water(21,17,22,21);water(30,26,38,40);
    road(12,11,14,28);road(5,16,27,18,'slate');road(24,6,25,27);
    road(11,21,20,21);road(17,16,17,23,'timber');
    bridge(20,17,23,18,'jade');bridge(12,23,14,26,'stone');bridge(24,21,25,26,'wood');
    yard(6,4,19,14,{s:[13],e:[10]});wall(30,1,30,21,[17]);
    house('156.s1.1',13,8,true,'mansion','fort','金龙帮','金龙帮');
    building(9,9,true,'white');building(17,8,true,'house');building(22,11,true,'shop','shop');
    building(27,7,true,'house');building(27,13,true,'shop','inn');
    building(6,20,false,'cottage');building(10,19,true,'shop','shop');
    building(17,28,false,'white');building(26,29,false,'cottage');
    exit(32,17);sign(1,19,16);sign(2,23,21);
    group('pine',[[9,6],[15,6],[8,12],[18,12]]);group('swordstand',[[11,12],[15,12]]);
    group('stall',[[19,19],[15,16],[7,17],[23,16]]);group('cart',[[16,20],[18,21],[24,15]]);
    group('crate',[[11,22],[15,22],[16,22],[19,22],[18,23],[26,21]]);
    group('barrel',[[12,21],[17,22],[20,21],[14,21],[16,23],[27,21]]);
    group('willow',[[5,22],[11,23],[16,26],[21,14],[28,21],[28,26],[23,28]]);
    float(7,26,'barge');float(5,31);float(27,23,'skiff');float(20,31,'boat',true);
    fill((x,y)=>x<6||x>29||y<4?green:y>22?bank:y<14&&x<=18?null:alleys);
    return ready();
}

function xian(...args){
    // 碧血剑下 2229. Orders are heard beyond the eastern wall at Bashui.
    const B=blocks(...args,35,[15,17],[['城东',14,15],['坝桥',24,17],['河岸',29,23]]);
    const {city,ground,road,water,bridge,wall,building,spot,sign,exit,float,group,fill,ready}=B;
    city.promenade=(x,y)=>x>=3&&x<=15&&y>=6&&y<=26;
    ground('stone',2,2,18,31);ground('slate',8,9,15,23);
    ground('trail',25,12,33,23);ground('sand',27,15,33,19);
    water(21,-8,24,42);water(25,2,26,10);water(19,22,20,42);
    road(4,16,32,18);road(9,5,11,29);road(5,12,16,12);
    road(19,8,20,21,'trail');road(26,13,27,31,'trail');
    bridge(20,16,25,18,'stone');bridge(20,9,27,10,'wood');
    wall(18,1,18,33,[17,9]);wall(1,27,17,27,[10]);
    spot('156.5',26,18,'bannerstand',false,'坝桥','坝桥');
    building(7,8,true,'mansion','yamen');building(14,6,true,'house');
    building(14,13,true,'shop','shop');building(6,14,true,'white');
    building(7,21,false,'shop','inn');building(14,22,true,'house');
    sign(0,12,19);exit(10,30,true);
    group('banner',[[19,15],[19,19],[28,14],[29,20],[32,14],[31,21]],1.35);
    group('drum',[[27,15],[30,19]]);group('rack',[[32,20],[29,14]]);
    group('stall',[[7,17],[12,15],[12,22]]);group('cart',[[5,18],[11,20],[13,25]]);
    group('willow',[[20,7],[20,13],[20,20],[25,12],[25,21],[25,24],[26,28]]);
    float(23,5,'skiff',true);float(22,27,'boat',true);
    fill((x,y)=>x>18?(x<=27?bank:y<13||y>22?fields:null):x<3||y<4||y>28?wood:alleys);
    return ready();
}

function fengling(...args){
    // 神雕侠侣四 771. The blocked ferry and its crowded inn are on
    // the north bank. The upland paths lead inland from the same road.
    const B=blocks(...args,37,[18,23],[['渡头',18,24],['山庄',11,10],['乱石冈',29,9]],'snow');
    const {city,ground,road,water,wall,yard,building,house,spot,sign,exit,float,group,fill,ready}=B;
    city.promenade=(x,y)=>x>=9&&x<28&&y>=19&&y<=27;
    ground('snow',-21,-21,59,59);ground('trail',10,21,25,25);
    ground('stone',6,6,16,14);
    water(-12,29,47,50);water(-12,25,8,28);water(26,27,45,28);
    water(9,27,11,28);water(30,25,44,26);
    road(7,23,28,24,'trail');road(17,16,19,28,'trail');
    road(11,14,17,15,'stone');road(11,11,12,16,'trail');
    road(20,13,27,14,'trail');road(25,10,26,21,'trail');
    yard(5,4,17,15,{s:[12],e:[12]});wall(21,19,32,19,[26],'screenwall');
    house('153.3',15,21,true,'shop','inn','渡头','客店');
    house('153.4',11,8,true,'mansion','fort','山庄','万兽山庄');
    spot('157.4',29,8,'boulder',true,'乱石冈','乱石冈');
    building(7,11,false,'cottage');building(15,7,true,'house');building(10,20,true,'cottage');
    building(23,22,true,'white');building(27,22,true,'cottage');
    sign(0,20,23);exit(18,28,true,'dock');
    group('cart',[[12,24],[15,25],[20,21],[23,25],[28,24]]);
    group('barrel',[[14,23],[12,22],[25,24],[21,26]]);group('sack',[[14,24],[16,25],[21,24]]);
    group('crate',[[15,27],[22,25],[22,26],[11,26]]);group('brazier',[[13,23],[20,26],[21,23]]);
    group('pine',[[8,7],[14,10],[7,13],[21,18],[12,17],[10,24],[25,26]]);
    group('boulder',[[27,6],[32,6],[33,9],[31,11],[26,8],[25,5],[32,13]]);
    group('rock',[[28,10],[27,8],[30,5],[32,7],[31,10],[27,11]]);
    float(13,30);float(23,31,'barge');float(5,28,'skiff');
    fill((x,y)=>x<7||y<5||x>27?[.29,['pine','rock','boulder'],['stone']]:
        y<17&&x>17?[.23,['rock','pine','pine'],['stone']]:y<19||x<9?[.092,['pine','rock'],['stone']]:null);
    return ready();
}

export const streets={jinling,xian,fengling,foshan,cang,chengji,ganting,houji};