// The encounters in this town are drawn from the supplied chapter stops only.
// The novel fixes the relative bearings below, not a surveyed street plan.
// No loss of control or fast travel at a ward boundary.
import {blocks,wood,fields,green,bank,alleys} from './prefecture-blocks.mjs';

export function jingzhou(place,stops,seed,kit){
    const B=blocks(place,stops,seed,kit,45,[17,19],[
        ['市街',17,19],['万宅',10,10],['府衙',25,10],['废园',9,28],['江岸',20,36],['东门外',39,18]
    ]);
    const {city,ground,road,water,bridge,wall,yard,building,house,spot,sign,exit,float,group,fill,ready,spare,byId}=B;
    const planted=byId.get('146.s1.2')?.planted;
    city.region=p=>city.zones[p.x>=31?5:p.y>=33?4:p.x<=14&&p.y>=25?3:
        p.x<16&&p.y<16?1:p.x>=20&&p.y<16?2:0];
    city.promenade=(x,y)=>x>3&&x<31&&(y>=16&&y<25||x>=16&&y>=25&&y<=36||x>=16&&x<=19&&y>=7);

    // The eastern causeway alone crosses to the burial hill. The other
    // way out passes under the south tower and leads down to the landing.
    ground('stone',3,3,31,33);ground('moss',4,4,15,15);
    ground('slate',6,6,14,13);ground('slate',20,4,30,15);
    ground('moss',4,25,14,32);ground('trail',4,34,29,37);
    ground('trail',36,17,41,20);ground('trail',38,15,42,19);
    ground('sand',39,15,41,17);ground('sand',40,14,41,15);
    water(-9,-8,2,53);water(3,-8,52,2);
    water(32,3,34,38);water(3,38,52,54);water(26,36,52,37);
    water(35,3,40,7);water(35,29,38,36);water(3,35,8,37);
    road(5,18,35,20);road(16,6,18,36);
    road(4,16,29,16,'trail');road(8,23,28,24);
    road(15,27,28,28,'trail');road(20,30,21,34,'slate');
    road(11,34,25,35,'trail');road(27,15,27,30);
    road(11,10,12,17,'slate');road(7,10,13,11,'stone');
    road(23,9,24,16);road(22,10,28,10,'slate');
    road(13,28,15,28,'trail');road(35,19,38,19,'trail');
    bridge(31,18,35,20,'stone');
    // The wall fronts are traversable at their actual arch spans.
    yard(3,3,31,33,{e:[19],s:[17]},'parapet');
    wall(4,15,15,15,[11],'screenwall');wall(15,4,15,14,[],'screenwall');
    wall(20,15,30,15,[23],'screenwall');wall(20,4,20,14,[],'screenwall');

    // 高墙朱门, 书房西壁 and the upstairs room belong to one Wan compound
    // (连城诀 109, 437, 4527–29). The courtyard joins all three thresholds.
    house('146.1',11,8,true,'mansion','wan','万宅','万宅');
    house('146.5',6,11,false,'white','study','万宅','书房');
    house('146.s3.2',6,6,false,'house','tower','万宅','楼上');
    // The prison is in the prefectural compound, not in the main street
    // (853). Its east cell faces the same court as the government offices.
    building(23,7,true,'mansion','yamen');
    house('146.2',28,12,true,'house','prison','府衙','大牢');
    building(28,6,true,'white','home');

    // 狄云 stays *inside* the guarded gates, far from the market (1179).
    // Leave the eastern break in the garden wall open. The plum by the
    // hiding place also figures in the later return to the garden (4659).
    wall(4,25,14,25,[],'screenwall');
    wall(14,26,14,32,[28],'screenwall',true);
    spare(10,28,0);spare(9,27,0);
    const flower=spot('146.s1.1',8,28,'stone',false,'废园','废园');
    if(flower){flower.design='wildflower';flower.wildLabel='小紫花'}
    // At the burial there is a promise (4701, 4727). The chrysanthemums
    // belong to the later visit after the temple (4883), in either play order.
    spot('146.s1.2',40,16,'inscription',true,'东门外','东门外十二里');

    // The shop fronts and river lanes have no invented speakers or errands.
    building(6,17,false,'shop','shop');building(6,22,false,'white','home');
    building(11,22,true,'house','inn');building(22,22,true,'white','home');
    building(29,23,true,'cottage','home');building(22,26,false,'house','home');
    building(28,26,true,'white','home');building(24,31,false,'cottage','home');
    building(12,35,false,'cottage','home');
    exit(20,36,false,'dock');sign(0,19,17);sign(4,15,35);
    // Protect all the sightlines across the two central thoroughfares.
    spare(11,14);spare(23,14);spare(31,19,2);spare(17,33);
    group('stall',[[10,17,true],[14,21],[25,17,true],[24,24]]);
    group('basket',[[9,17],[13,21],[24,17],[24,23]]);
    group('cart',[[8,20],[21,17],[29,30],[14,36]]);
    group('lantern',[[14,16],[9,13],[13,13],[25,13],[20,25],[13,30],[29,17],[29,21]]);
    group('plum',[[7,26],[12,5],[9,6],[5,13],[13,21],[19,23]]);
    group('willow',[[22,35],[25,35],[9,36],[5,24],[18,7]]);
    group('bannerstand',[[15,21],[21,15],[19,28]]);
    group('bamboo',[[16,12],[16,9],[19,13],[25,21]]);
    group('pine',[[21,9],[26,8],[29,9],[21,13],[26,14]]);
    group('bamboo',[[5,27],[10,31],[12,30],[6,31],[13,24],[13,6],[14,11]]);
    group('boulder',[[5,29],[11,26],[8,31],[36,12],[42,22]]);
    group('stone',[[42,13],[39,14],[42,16],[42,19],[39,20],[37,21]],.94,true);
    group('rock',[[11,30],[10,26],[38,15],[41,13],[42,18],[37,24],[12,8]]);
    group('bench',[[14,18],[20,20],[9,10],[17,25],[22,36]]);
    group('well',[[19,29],[28,31]]);group('tray',[[19,22],[25,18]]);
    group('crate',[[14,37],[18,37],[21,36],[22,37],[24,35]]);group('sack',[[13,37],[21,37]]);
    group('bush',[[8,26],[6,26],[9,30],[13,27],[12,31],[9,31]],.92,true);
    float(17,40,'boat');float(23,39,'skiff',true);float(7,39);float(1,20,'boat',true);
    fill((x,y)=>{
        if(x>=35)return y<=11||y>=24?wood:Math.abs(y-16)<=4?[.087,['rock','boulder'],['stone']]:fields;
        if(y>=34)return bank;
        if(y>=26&&x<=13)return green;
        if(y<16)return x===4||y<6?green:null;
        return alleys;
    });
    // Dressing is a final, non-solid pass. Returning from the hill must
    // never reseed later foliage or shift an existing walking route.
    if(planted)group('flowers',[[38,16],[39,14],[37,17],[42,14],[42,17],[40,14],[41,18]],.81,true);
    return ready();
}
