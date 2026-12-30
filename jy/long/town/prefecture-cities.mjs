import {blocks,wood,green,bank,fields,alleys} from './prefecture-blocks.mjs';

// The join between city, suburb and the specific episode matters more
// than scale here. Coordinates describe streets within each local scene.
function jiaxing(...args){
    // 射雕英雄传（一）531、（四）1019/1051/1393. The inn looks over
    // South Lake, the second tower stands separately on its island.
    const B=blocks(...args,39,[16,15],[['南湖',16,17],['城中',12,8],['湖心',18,26],['铁枪庙',32,30]],'river');
    const {city,ground,road,water,bridge,wall,building,house,spot,sign,exit,float,group,fill,ready}=B;
    city.promenade=(x,y)=>y<20&&x>3&&x<32;
    ground('stone',2,2,33,18);ground('moss',3,3,12,10);
    ground('slate',6,13,20,18);ground('trail',28,19,34,31);
    ground('moss',13,22,22,30);
    water(-8,20,12,46);water(13,20,24,22);water(23,23,26,32);
    water(13,31,22,46);water(12,28,14,33);water(21,29,22,31);
    water(23,33,29,46);water(25,18,26,22);
    water(21,-7,22,19);water(27,22,28,25);
    road(7,7,30,8);road(5,14,30,16);road(14,2,16,18);
    road(27,6,29,18);road(29,19,30,32,'trail');road(15,18,17,24,'timber');
    road(15,25,21,25,'stone');
    bridge(20,7,23,8,'jade');bridge(20,14,23,16,'stone');
    bridge(15,19,17,23,'wood');
    wall(1,12,20,12,[6,15]);wall(23,12,37,12,[28]);
    wall(2,3,2,10,[],'screenwall');wall(3,10,12,10,[8],'screenwall');
    house('148.2',11,16,true,'shop','inn','南湖','醉仙楼');
    house('148.6',19,27,false,'mansion','water','湖心','烟雨楼');
    house('148.7',33,28,true,'mansion','shrine','铁枪庙','铁枪庙');
    building(7,5,true,'mansion','shrine');building(11,5,false,'white');
    building(18,6,true,'white');building(18,10,true,'shop','shop');
    building(5,15,false,'house');building(25,9,false,'white');
    building(25,4,true,'house');building(32,8,true,'shop','inn');
    building(33,16,false,'cottage');building(31,34,false,'pagoda','');
    exit(15,3,true);sign(0,18,17);sign(1,12,8);
    group('willow',[[6,19],[13,19],[19,19],[23,20],[14,24],[21,24],[17,30],[3,18],[29,24]]);
    group('plum',[[7,8],[10,9],[23,12],[23,17],[9,5],[5,9]]);
    group('pine',[[31,27],[35,27],[36,31],[31,31],[34,35]]);
    group('barrel',[[8,17],[7,17],[24,15]]);group('stall',[[13,14],[18,14,true],[28,10],[7,9]]);
    group('bench',[[9,17],[19,24],[30,17]]);group('lantern',[[16,18],[20,18],[20,25],[18,29],[28,18],[10,17]]);
    for(const [x,y]of [[4,23],[10,25],[20,21],[9,31],[24,27],[17,34]])float(x,y);
    for(const [x,y]of [[6,21],[8,20],[12,27],[14,30],[16,31],[21,29],[23,23],[23,27],[24,27],[25,29]])float(x,y,'lotus');
    fill((x,y)=>y>18?(x>28?wood:bank):x<4||x>33?green:alleys);
    return ready();
}

function hengyang(...args){
    // 回雁楼 and 刘府 are within the walls. The trail to the waterfall
    // runs outside them; the cave and the imperial road are separate stops.
    // Arrive on the avenue, off the sign's projected axis. On the same
    // screen column the nearby sign fades and steals the first action.
    const B=blocks(...args,39,[17,18],[['街市',17,18],['刘府',11,10],['官道',18,31],['山道',32,12]]);
    const {city,ground,road,water,bridge,wall,yard,building,house,spot,sign,exit,group,fill,ready}=B;
    city.promenade=(x,y)=>x>=4&&x<=24&&y>=16&&y<=24;
    ground('stone',3,3,25,25);ground('slate',6,5,15,13);
    ground('moss',5,5,8,13);ground('trail',26,12,30,21);
    water(32,-7,34,12);water(31,8,31,12);water(35,9,36,14);
    water(31,13,34,20);water(33,21,46,23);water(35,18,45,20);
    road(15,5,17,30);road(5,17,28,19);road(7,22,23,23,'slate');
    road(11,11,12,16,'slate');road(14,29,16,37,'trail');road(15,29,28,30,'trail');
    road(28,11,29,30,'trail');road(27,17,36,18,'trail');
    bridge(30,17,35,18,'wood');
    yard(3,3,25,25,{s:[16],e:[18],w:[9]},'parapet');
    wall(4,15,14,15,[11],'screenwall');wall(14,4,14,14,[],'screenwall');
    house('151.1',10,8,true,'mansion','wan','刘府','刘府');
    house('151.s1.2',20,15,true,'shop','tower','街市','回雁楼');
    spot('151.2',30,10,'rock',false,'山道','瀑布旁');
    spot('151.s1.1',30,27,'boulder',false,'山道','山洞');
    spot('144.s2.1',17,32,'marker',true,'官道','官道');
    building(6,11,false,'white');building(20,6,true,'shop','inn');
    building(21,10,true,'house');building(7,20,false,'shop','shop');
    building(12,21,true,'house');building(21,21,false,'white');
    building(7,29,false,'cottage');building(22,33,true,'cottage');
    exit(15,36,true);sign(0,18,19);sign(2,14,27);
    group('lantern',[[8,13],[13,13],[16,16],[18,15],[22,17],[23,19]]);
    group('stall',[[19,19],[10,17],[14,21]]);group('tray',[[20,19],[11,17]]);
    group('cart',[[13,19],[24,16],[13,29],[18,27]]);
    group('pine',[[12,11],[8,6],[5,6],[20,24],[31,8],[27,12]]);
    group('willow',[[27,15],[29,22],[31,21],[29,9]]);
    group('rock',[[29,7],[30,8],[31,6],[31,26],[30,25],[27,27],[32,26]]);
    group('boulder',[[30,6],[31,4],[31,25],[33,27],[32,28]]);
    fill((x,y)=>x>25?(y>6&&y<22?bank:wood):y>25?fields:x<4||y<4?wood:x<15&&y<15?green:alleys);
    return ready([16,19],[16,16]);
}

function yangzhou(...args){
    // 鹿鼎记（一）445 explicitly puts the hill to the west. The isolated
    // ruined shrine (侠客行（上）2065) lies outside the built-up quarter.
    const B=blocks(...args,35,[19,17],[['城西',19,17],['得胜山',6,10],['城外',8,26],['河埠',28,20]],'river');
    const {city,ground,road,water,bridge,wall,building,house,spot,sign,exit,float,group,fill,ready}=B;
    city.promenade=(x,y)=>x>=16&&x<=32&&y>=7&&y<=27;
    ground('stone',14,4,33,28);ground('moss',15,5,21,11);
    ground('trail',5,8,10,14);ground('slate',19,14,24,23);
    water(24,-9,26,43);water(27,24,42,25);
    water(13,30,23,43);water(5,30,12,32);water(10,24,12,29);
    road(7,16,32,18);road(17,6,18,27);road(14,22,31,22);road(27,8,29,29,'slate');
    road(10,11,11,24,'trail');road(6,20,9,21,'trail');road(7,21,7,26,'trail');
    bridge(23,16,27,18,'jade');bridge(23,7,27,8,'wood');bridge(28,23,29,26,'stone');
    wall(14,1,14,29,[17]);wall(15,28,23,28,[18]);
    spot('150.1',7,10,'rock',false,'得胜山','得胜山');
    house('154.s1.2',5,26,false,'house','shrine','城外','土地庙');
    building(17,9,true,'mansion','garden');building(22,12,true,'white');
    building(17,14,true,'shop','shop');building(22,20,false,'shop','inn');
    building(18,24,false,'house');building(30,10,true,'shop','inn');
    building(31,14,true,'white');building(31,21,true,'cottage');
    exit(31,17);sign(0,17,19);sign(3,28,19);
    group('willow',[[23,5],[23,15],[23,23],[27,11],[27,17],[27,23],[22,27],[16,29]]);
    group('pine',[[5,8],[6,12],[8,7],[10,7],[7,24],[3,26],[9,27]]);
    group('boulder',[[3,9],[6,8],[4,11],[7,5],[8,13],[10,6]]);
    group('stall',[[20,15,true],[18,20],[29,19],[22,23]]);group('basket',[[20,16],[19,21]]);
    group('cart',[[16,16],[22,15],[12,20]]);group('crate',[[22,13],[27,14],[28,23]]);
    float(25,11,'boat',true);float(25,22,'skiff',true);float(15,31);
    fill((x,y)=>x<14?(y<13?wood:y<18?fields:green):y<5||y>28?bank:alleys);
    return ready();
}

function luoyang(...args){
    // A bend in the east lane conceals the bamboo house from the busy
    // cross street. The other side of the lane is ordinary housing.
    const B=blocks(...args,33,[16,17],[['市街',15,17],['东城',25,10],['河岸',11,26]]);
    const {city,ground,road,water,bridge,wall,building,house,sign,exit,float,group,fill,ready}=B;
    city.promenade=(x,y)=>x>3&&x<21&&y>=9&&y<24;
    ground('stone',2,2,30,23);ground('slate',6,5,17,15);ground('moss',21,2,30,14);
    water(-6,25,37,28);water(23,23,36,24);
    road(3,16,28,18);road(14,5,16,30,'slate');
    road(7,5,8,24);road(5,10,20,11);road(6,22,22,22);
    road(24,12,25,16,'trail');road(22,11,25,12,'trail');road(22,7,23,12,'trail');
    bridge(14,24,16,29,'stone');bridge(7,24,8,29,'wood');
    wall(30,1,30,22,[17]);wall(20,2,20,15,[],'screenwall');
    wall(21,15,29,15,[24],'screenwall');wall(26,6,26,13,[9],'screenwall');
    house('151.5',23,5,true,'cottage','home','东城','绿竹巷');
    building(28,6,true,'cottage');building(21,20,true,'shop','shop');
    building(26,20,false,'white');building(17,13,true,'white');
    building(11,13,true,'shop','inn');building(18,7,true,'house');
    building(11,6,true,'mansion','garden');building(5,13,false,'house');
    building(5,20,false,'white');building(11,20,true,'shop','shop');
    sign(0,18,16);sign(2,13,23);exit(15,30,true);
    group('bamboo',[[21,3],[25,4],[28,3],[21,6],[25,7],[21,9],[24,9],[28,10],[23,14],[27,14],[29,12]]);
    group('willow',[[4,24],[9,24],[16,23],[21,24],[23,22],[28,22],[19,29]]);
    group('stall',[[9,15,true],[13,15],[17,19],[22,16],[6,18]]);
    group('cart',[[16,20],[20,13],[8,8],[28,17]]);group('well',[[6,6],[13,21]]);
    group('bench',[[17,15],[18,18],[24,7],[25,10],[13,24]]);
    group('rack',[[9,13],[20,11]]);group('silkcase',[[13,14],[22,17]]);
    float(4,26);float(11,27,'skiff');float(22,26);float(28,24,'skiff');
    fill((x,y)=>x>=21&&y<=14?[.32,['bamboo','rock','bamboo'],['bush','stone']]:y>=23?bank:x<3||y<3||x>29?wood:alleys);
    return ready();
}

function zhenjiang(...args){
    // The bedchamber, main hall and roof encounter share one walled
    // compound. The last can be approached from the courtyard at the eaves.
    const B=blocks(...args,35,[17,19],[['长乐帮',14,12],['码头',25,8],['市街',19,22]],'river');
    const {city,ground,road,water,bridge,wall,yard,building,house,spot,sign,exit,float,group,fill,ready}=B;
    city.promenade=(x,y)=>x>=2&&x<=31&&(y>=19&&y<=28||x>22&&y>6);
    ground('stone',3,6,31,28);ground('slate',6,8,20,16);
    ground('moss',7,9,10,15);ground('trail',15,30,31,33);
    water(-8,-9,43,5);water(27,6,40,9);water(28,10,29,26);
    water(10,26,27,27);water(3,25,9,29);
    road(8,20,31,21);road(15,12,17,32);road(23,6,24,29);
    road(8,13,18,14,'slate');road(9,23,26,23);
    bridge(27,20,31,21,'wood');bridge(15,25,17,28,'stone');bridge(23,25,24,28,'wood');
    yard(5,7,21,17,{s:[16],e:[13]});
    road(6,22,8,32,'trail');road(23,28,24,32,'trail');bridge(6,24,8,30,'wood');
    wall(1,30,33,30,[7,16,24]);
    house('154.3',8,12,false,'white','study','长乐帮','卧房');
    house('154.4',16,10,true,'mansion','fort','长乐帮','总舵大厅');
    building(12,10,true,'house');building(18,15,true,'white');
    spot('154.s1.1',13,12,'stone',true,'长乐帮','屋檐');
    building(8,19,false,'shop','inn');building(12,23,false,'shop','shop');
    building(20,23,true,'house');building(26,12,true,'white');
    building(26,17,false,'shop','shop');building(32,13,true,'cottage');
    exit(24,6,false,'dock');sign(0,13,18);sign(1,25,9);
    group('swordstand',[[7,15],[19,9],[11,15]]);group('drum',[[14,15],[18,15]]);
    group('pine',[[10,9],[6,8],[20,11],[6,14],[19,8]]);
    group('stall',[[10,21],[14,20],[20,19],[25,22]]);
    group('willow',[[3,24],[13,25],[18,25],[27,24],[24,28],[27,11],[5,6],[10,6]]);
    group('crate',[[22,7],[25,6],[23,8],[27,19],[24,13],[27,15]]);
    group('barrel',[[26,6],[23,7],[25,7],[26,23],[11,25]]);group('cart',[[21,19],[19,25],[25,15]]);
    float(10,2);float(4,3,'skiff');float(22,2);float(26,4);float(29,14,'boat',true);float(29,24,'boat',true);
    fill((x,y)=>y>=27||x<=4?green:y<=7||x>=27?bank:y<=16&&x<21?null:alleys);
    return ready();
}

function jinyang(...args){
    // The celebrations are in the front hall. A path beside its east
    // wall leads round to the garden where the paired sabres are practised.
    // Both the welcome post and the visitor must clear the foreground roof.
    const B=blocks(...args,33,[16,21],[['城中',15,22],['萧府',16,14],['后园',16,6]]);
    const {city,ground,road,water,bridge,wall,yard,building,house,sign,exit,group,fill,ready}=B;
    city.promenade=(x,y)=>y>=19&&y<=28&&x>=4&&x<=27;
    ground('stone',2,3,29,29);ground('moss',8,3,23,10);ground('slate',9,11,22,18);
    ground('sand',12,5,18,8);water(19,4,22,6);water(21,7,21,9);
    road(14,15,16,31);road(4,21,28,23);road(5,6,5,26,'trail');
    road(25,4,26,25);road(11,16,20,16,'slate');road(19,8,20,16);
    road(10,8,18,8,'trail');bridge(20,7,22,8,'wood');
    yard(7,2,23,18,{s:[15],w:[14]});wall(8,10,22,10,[19],'screenwall');
    wall(1,29,31,29,[15]);
    house('157.3',15,13,true,'mansion','wan','萧府','萧府寿堂');
    house('157.s1.3',11,6,false,'pavilion','garden','后园','后花园');
    building(10,13,false,'white');building(21,13,true,'house');
    building(5,19,false,'shop','shop');building(10,25,true,'shop','inn');
    building(20,25,true,'house');building(22,20,true,'white');
    building(27,17,false,'cottage');building(28,10,true,'house');
    exit(15,31,true);sign(0,17,22);
    group('plum',[[10,4],[15,4],[18,6],[13,9],[9,6],[8,25]]);
    group('swordstand',[[14,6],[17,7]]);group('drum',[[12,15],[17,15]]);
    group('lantern',[[12,17],[18,17],[13,20],[17,20],[23,23],[8,23]]);
    group('stall',[[10,20],[13,23],[18,23],[25,22]]);group('cart',[[21,21],[6,23],[18,27]]);
    group('pine',[[9,15],[12,12],[17,12],[22,15],[24,11]]);
    fill((x,y)=>x<3||y<3||y>29||x>29?wood:x>7&&x<23&&y<10?green:alleys);
    return ready([15,23],[13,20]);
}

export const cities={jiaxing,hengyang,yangzhou,luoyang,zhenjiang,jinyang};