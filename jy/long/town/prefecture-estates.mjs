import {blocks,wood,fields,green,bank} from './prefecture-blocks.mjs';

// A private estate does not inherit anonymous market traffic from the town.
function estate(...args){
    const B=blocks(...args);
    B.g.village=false;
    return B;
}
const conifers=[.27,['pine','pine','rock','boulder'],['stone']];
const orchard=[.233,['plum','plum','bamboo','tree'],['flowers','bush']];
function yubi(...args){
    // 雪山飞狐 97, 299, 1319 and 2243. A single compound, its front
    // gallery, east and west rooms, and the snowy approaches beyond it.
    const B=estate(...args,35,[15,23],[['庄前',15,22],['山庄',15,12],['雪谷',8,28],['悬岩',29,9]],'snow');
    const {ground,road,yard,wall,building,house,spot,sign,exit,group,fill,ready}=B;
    ground('snow',-22,-22,57,57);ground('slate',7,5,24,18);
    ground('timber',14,10,16,19);ground('snow',8,10,12,17);ground('snow',18,11,23,16);
    road(14,9,16,20,'timber');road(8,14,22,15,'timber');
    road(12,9,19,9,'slate');
    yard(6,4,25,20,{s:[15],e:[15]});
    wall(7,10,11,10,[9],'screenwall');wall(18,10,24,10,[20],'screenwall');
    house('145.s1.1',15,8,true,'mansion','fort','山庄','前厅');
    house('145.4',22,13,true,'white','study','山庄','东厢');
    house('145.s1.2',21,7,true,'white','garden','山庄','琴席');
    house('145.s2.1',9,13,false,'house','home','山庄','炉边');
    house('145.s2.2',9,7,false,'house','study','山庄','茶席');
    building(9,17,false,'cottage');building(21,18,false,'cottage');
    spot('145.1',7,27,'rock',false,'雪谷','雪谷');
    spot('145.5',30,9,'boulder',true,'悬岩','悬岩');
    exit(16,31,true,'boulder');sign(0,17,22);
    group('brazier',[[13,12],[17,12],[13,18],[17,18]]);
    group('lantern',[[12,14],[18,14],[12,8],[18,8]]);
    group('pine',[[7,6],[12,6],[18,6],[24,6],[7,16],[19,13],[23,17],[11,23],[21,24],[25,24],[19,28]]);
    group('boulder',[[29,6],[31,7],[32,9],[30,12],[32,12],[27,8],[26,4],[27,17],[10,25],[5,25],[6,30]]);
    group('stone',[[4,27],[8,25],[8,28],[14,23],[19,26],[28,10],[30,14]],.9,true);
    fill((x,y)=>x<6||x>25||y<=4||y>26?conifers:y>=21?[.104,['pine','rock'],['stone']]:null);
    return ready();
}

function apricot(...args){
    // 天龙八部 2856, 3461, 3687–99. A stream drives the mill wheel
    // northeast of the grove. A bridge and boats mark the route west.
    const B=estate(...args,35,[16,19],[['杏子林',16,19],['碾坊',24,9],['马郎桥',9,21],['天宁寺',7,9]],'river');
    const {ground,road,water,bridge,wall,yard,building,house,spot,sign,exit,float,group,fill,ready}=B;
    ground('moss',11,14,24,25);ground('trail',13,17,19,20);ground('stone',4,5,11,11);
    ground('trail',21,6,25,12);
    water(26,-8,27,16);water(28,15,41,16);water(10,14,11,23);
    water(-6,14,9,15);water(12,22,14,23);water(12,24,13,44);water(5,23,9,24);
    road(6,10,7,21,'trail');road(8,20,14,20,'trail');
    road(13,17,19,17,'trail');road(19,11,20,17,'trail');road(20,11,30,11,'trail');
    bridge(6,13,7,16,'stone');bridge(9,19,12,20,'stone');bridge(9,23,11,26,'wood');
    bridge(25,11,28,11,'wood');bridge(30,14,31,17,'wood');bridge(11,28,14,29,'wood');
    yard(3,4,12,12,{s:[7]});wall(19,5,19,11,[9],'screenwall');
    spot('147.1',15,16,'plum',false,'杏子林','杏子林');
    house('147.s1.1',24,8,true,'cottage','mill','碾坊','碾坊');
    house('147.s1.2',7,7,true,'mansion','shrine','天宁寺','天宁寺');
    building(10,9,true,'house');building(5,18,true,'cottage');building(7,28,true,'white');
    building(16,27,false,'cottage');building(16,6,true,'cottage');
    sign(0,19,21);exit(17,31,true);
    group('plum',[[13,16],[18,15],[21,15],[19,18],[13,18],[13,21],[17,22],[20,23],[22,20],[24,21],[16,13]]);
    group('willow',[[25,14],[25,4],[28,8],[12,17],[9,17],[5,22],[7,25]]);
    group('pine',[[5,7],[10,6],[4,10],[10,11]]);
    group('sack',[[21,8],[23,10],[23,12],[21,10]]);group('crate',[[22,8],[21,9],[20,10]]);
    float(11,16,'skiff',true);float(6,24,'boat');
    fill((x,y)=>x>=12&&x<=25&&y>=13&&y<=24?orchard:x<13&&y<12||x>=21&&x<26&&y<13?null:x<13&&y>13||x>=26&&y<17?bank:wood);
    return ready();
}

function shangbao(...args){
    // The training hall, the courtyard of the fort and the garden behind
    // it are separated by two real gates (飞狐外传上 99–107, 867).
    const B=estate(...args,29,[14,18],[['堡门',14,21],['铁厅',14,14],['后园',10,7]]);
    const {ground,road,yard,wall,building,house,sign,exit,group,fill,ready}=B;
    ground('stone',4,4,24,22);ground('slate',9,11,20,18);ground('moss',4,4,24,9);
    road(13,14,15,26,'slate');road(6,16,22,17,'stone');road(18,6,19,13,'trail');
    road(11,7,18,8,'trail');yard(3,3,25,23,{s:[14]},'parapet');
    wall(4,10,24,10,[8,19],'screenwall');
    house('144.1',14,13,true,'mansion','fort','铁厅','铁厅');
    house('144.s1.1',9,6,false,'pavilion','garden','后园','后园');
    building(7,14,false,'house');building(22,13,true,'white');
    building(8,20,false,'cottage');building(21,20,true,'house');
    sign(0,16,21);exit(14,26,true);
    group('swordstand',[[11,14],[17,14],[20,16]]);group('drum',[[10,16],[18,16]]);
    group('rack',[[6,17],[18,20]]);group('bench',[[13,7],[11,9],[18,8]]);
    group('plum',[[6,6],[12,5],[15,8],[20,6]]);group('pine',[[4,16],[5,11],[23,16],[24,21]]);
    group('cart',[[11,21],[18,22],[16,25]]);group('barrel',[[6,19],[23,20]]);
    fill((x,y)=>x<4||x>24||y<4||y>23?wood:y<10?orchard:null);
    return ready();
}

function willow(...args){
    // 倚天屠龙记三 1077–97: paved approach, encircling river, lowered
    // drawbridge, rows of willows and an inner pool with a waterside hall.
    const B=estate(...args,33,[16,23],[['庄门',16,23],['前院',17,16],['水阁',10,10]],'river');
    const {ground,road,water,bridge,yard,wall,building,house,exit,sign,group,fill,ready}=B;
    ground('sand',-18,-18,51,51);ground('moss',2,2,30,29);
    ground('stone',7,7,25,23);ground('moss',7,7,17,14);
    water(3,3,29,5);water(3,26,29,28);water(3,6,5,25);water(27,6,29,25);
    water(7,8,9,13);water(10,11,14,12);water(15,8,16,12);
    road(15,17,17,32,'slate');road(10,19,23,20);road(12,13,13,18,'trail');
    road(16,9,23,10,'stone');bridge(15,25,17,29,'wood');bridge(12,10,13,13,'jade');
    yard(6,6,26,24,{s:[16]});wall(7,14,14,14,[12],'screenwall');wall(18,7,18,14,[10],'screenwall');
    house('155.1',12,8,true,'mansion','water','水阁','水阁');
    building(17,16,true,'mansion','wan');building(22,11,true,'white');
    building(10,18,false,'house');building(22,18,true,'house');building(22,22,false,'cottage');
    exit(16,31,true);sign(0,18,21);
    group('willow',[[2,5],[2,9],[2,15],[2,22],[2,27],[7,2],[13,2],[18,2],[25,2],[30,5],
        [30,11],[30,18],[30,23],[30,27],[9,29],[13,29],[19,29],[25,29],[11,13],[14,10],[17,8]]);
    group('rock',[[10,9],[15,13],[17,11],[8,10],[9,13],[17,13]]);
    group('lantern',[[11,21],[20,21],[14,17],[19,17],[10,15]]);
    group('bamboo',[[7,16],[9,22],[24,10],[22,8],[25,14],[24,22]]);
    fill((x,y)=>x<3||x>29||y<3||y>28?[.11,['stone','rock','willow']]:x>=18||y>16?green:null);
    return ready();
}

function juxian(...args){
    // The feast in the main hall, the smaller room behind it and an open
    // approach wide enough for the cart (天龙八部 4011–12 and following).
    const B=estate(...args,27,[13,16],[['庄前',13,20],['聚贤庄',13,10]]);
    const {ground,road,yard,wall,building,house,sign,exit,group,fill,ready}=B;
    ground('stone',4,4,22,20);ground('slate',9,9,17,17);
    road(12,13,14,25,'stone');road(6,14,20,15,'timber');
    yard(3,3,23,21,{s:[13]});wall(4,8,22,8,[8,18],'screenwall');
    house('147.3',13,11,true,'mansion','fort','聚贤庄','大厅');
    building(13,5,true,'house');building(6,12,false,'white');
    building(20,12,true,'house');building(6,18,false,'cottage');
    building(20,18,true,'cottage');
    exit(13,24,true);sign(0,16,19);
    group('cart',[[10,19],[16,22]]);group('table',[[9,14],[17,14],[9,17],[17,17]]);
    group('bench',[[8,14],[18,14],[10,17],[18,17]]);
    group('jar',[[11,14],[15,14],[7,16],[19,16]]);
    group('drum',[[10,12],[16,12]]);group('swordstand',[[6,10],[20,10],[9,12]]);
    group('pine',[[5,5],[10,5],[17,4],[21,5],[5,16],[21,16]]);
    fill((x,y)=>x<4||x>22||y<4||y>=22?wood:y<8?green:null);
    return ready();
}

function dasheng(...args){
    // 神雕侠侣二 191. A small pass and then a dense, tree-ringed estate.
    const B=blocks(...args,37,[17,22],[['陆家庄',16,13],['庄外',17,22],['大胜关',22,29]]);
    const {city,ground,road,yard,wall,building,house,sign,exit,group,fill,ready}=B;
    city.promenade=(x,y)=>x>=9&&x<=26&&y>=12&&y<=24;
    ground('stone',7,5,27,19);ground('slate',12,9,21,16);ground('trail',14,24,28,29);
    road(16,15,18,25);road(16,25,24,26,'trail');road(22,26,24,35,'trail');
    road(10,15,24,16,'slate');road(12,10,13,16,'timber');road(20,8,21,16,'timber');
    yard(6,4,28,20,{s:[17],w:[13]});wall(7,9,27,9,[13,21],'screenwall');
    wall(1,30,35,30,[23]);
    house('153.1',17,12,true,'mansion','fort','陆家庄','陆家庄');
    building(10,11,false,'white');building(24,11,true,'house');
    building(9,17,false,'house');building(25,17,true,'white');
    building(15,6,true,'white');building(23,6,false,'cottage');building(9,6,false,'house');
    building(27,27,false,'cottage');building(19,28,false,'shop','inn');
    exit(23,34,true);sign(1,20,22);
    group('tree',[[7,22],[10,23],[12,21],[14,23],[21,24],[24,23],[27,21],[29,18],[30,13],[4,15]]);
    group('lantern',[[14,18],[20,18],[15,14],[19,14],[13,9],[21,9]]);
    group('table',[[12,16],[21,15],[10,14],[23,18]]);
    group('bench',[[12,17],[21,16],[11,14],[22,18]]);group('jar',[[14,16],[19,15],[14,17]]);
    group('drum',[[14,12],[20,12]]);group('rack',[[8,13],[27,14]]);
    group('cart',[[23,22],[25,28],[15,26],[13,22]]);
    fill((x,y)=>x<6||x>28||y<4||y>20&&y<=24?[.39,['tree','tree','pine','bamboo'],['bush','stone']]:y>=25?fields:null);
    return ready();
}

function wen(...args){
    // A lane from Shiliang opens into the courtyard. The garden stands
    // directly outside the family rooms and the flower pavilion is within.
    const B=estate(...args,31,[14,17],[['温家',14,16],['花园',8,8],['石梁',15,24]],'river');
    const {ground,road,water,bridge,wall,yard,building,house,sign,exit,group,fill,ready}=B;
    ground('stone',5,5,23,20);ground('moss',5,5,14,15);
    water(6,11,10,12);water(11,7,12,12);
    water(-6,23,36,24);water(23,25,36,35);
    road(14,14,16,27,'stone');road(14,12,22,13,'slate');road(10,8,16,9,'trail');
    road(15,8,16,14,'timber');bridge(10,8,13,9,'jade');bridge(14,22,16,25,'stone');
    yard(4,4,24,21,{s:[15]});wall(13,5,13,15,[9],'screenwall');wall(5,15,12,15,[9],'screenwall');
    house('156.2',8,8,false,'pavilion','garden','花园','花亭');
    house('156.3',19,10,true,'mansion','fort','温家','温家大厅');
    building(19,6,true,'house');building(21,16,true,'white');
    building(9,18,false,'white');building(8,26,false,'cottage');
    sign(0,17,19);exit(15,27,true);
    group('plum',[[6,6],[10,5],[11,14],[22,12],[17,15]]);
    group('bamboo',[[6,9],[12,6],[6,14],[14,6],[22,7],[22,19],[5,18]]);
    group('lantern',[[12,18],[17,13],[21,13],[18,19]]);group('bench',[[16,10],[10,14],[8,13]]);
    group('swordstand',[[15,15],[19,17]]);group('willow',[[6,22],[11,22],[18,22],[23,22]]);
    fill((x,y)=>x<4||x>24||y>21?bank:y<4?wood:x<13&&y<=15?orchard:null);
    return ready();
}

function anxi(...args){
    // The cart formation is outside the compound. The garden pavilion
    // and back hall adjoin one another (书剑恩仇录上 651–71).
    const B=estate(...args,35,[16,19],[['铁胆庄',12,10],['庄外',17,20],['大漠',26,24]],'desert');
    const {ground,road,yard,wall,building,house,spot,sign,exit,group,fill,ready}=B;
    ground('sand',-23,-23,58,58);ground('trail',5,5,19,16);
    ground('stone',9,12,17,15);ground('moss',6,5,12,10);
    road(14,16,16,25,'trail');road(5,20,27,21,'trail');road(24,22,25,33,'trail');
    road(10,8,17,9,'stone');road(9,9,10,16,'trail');
    yard(4,4,21,17,{s:[15],e:[13]});wall(5,11,20,11,[10,17],'screenwall');
    house('152.s1.1',8,7,false,'pavilion','garden','铁胆庄','花园');
    house('152.s1.2',16,7,true,'house','home','铁胆庄','后厅');
    building(12,14,true,'house');building(18,14,true,'cottage');
    building(7,14,false,'cottage');
    spot('152.1',26,23,'cart',true,'大漠','车阵');
    sign(1,18,20);exit(24,32,true);
    group('cart',[[23,20],[26,19],[29,21],[30,24],[28,27],[25,27],[22,25],[22,22]]);
    group('sack',[[24,20],[29,22],[26,27],[23,25],[18,16]]);
    group('crate',[[28,20],[29,26],[25,26],[21,24],[7,16]]);
    group('stone',[[24,17],[24,19],[26,18],[20,25],[27,29],[24,28]],.86,true);
    group('rock',[[6,6],[11,9],[13,8],[28,16],[30,19],[21,27]]);
    group('plum',[[10,6],[6,9],[12,6]]);group('lantern',[[8,10],[16,15]]);
    fill((x,y)=>x>4&&x<21&&y>4&&y<17?null:x<3||y<3||x>31||y>31?[.18,['rock','boulder'],['stone']]:
        x>21&&y>18?null:[.048,['rock','boulder'],['stone']]);
    return ready();
}

export const estates={yubi,apricot,shangbao,willow,juxian,dasheng,wen,anxi};