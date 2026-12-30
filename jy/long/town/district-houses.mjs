// Compact architectural elevations for the four market districts.
// Coordinates are the same as townshell: +X faces the street, and 64
// art units make one cell. A doorway always meets the original steps at Y=0.
import {shell} from './townshell.mjs';
import {fade} from './finish.mjs';
import {shade} from '../art/cast.mjs';
import {streetCraft} from './district-crafts.mjs';

const byDoor={
    '150.4':mansions,'152.6':mosque,'bj-tea':teaHouse,'bj-sword':lane,
    'xy-city':market,'155.s3.1':inn,'hz-mask':masks
};
export function districtHouse(a,type){
    const {town,q}=a;
    if(town!=='jing'&&town!=='xiang'&&town!=='hang'&&town!=='capital')return false;
    const v=(q.seed>>>0)%9;
    if(type==='hawker'&&(!q.key||q.key==='150.6')&&a.arch==='stall')return streetCraft(a,v);
    if(town==='jing'&&type==='porch'&&v%3===2){
        courtGate(shell(a));return true;
    }
    if(!q.house)return false;
    // Match named doors first. Unnamed scenery is keyed by the variant
    // already used by TownView so that camera order never affects a design.
    let paint=byDoor[q.key];
    if(!q.key){
        if(town==='jing'){
            if(type==='terrace')paint=dyeHouse;
            if(type==='annex')paint=porch;
            if(type==='shop')paint=dispensary;
        }else if(town==='xiang'){
            if(type==='workshop')paint=forge;
            if(type==='shop'&&v===3)paint=granary;
            if(type==='shop'&&v===7)paint=market;
            if(type==='hall'&&v===7)paint=watch;
        }else if(town==='hang'){
            if(type==='farm'&&(v===6||v===2))paint=porch;
            if(type==='shop'&&v===3)paint=dispensary;
        }else if(type==='hutong')paint=lane;
    }
    if(!paint)return false;
    paint(shell(a),v);
    return true;
}

const lacquer=['#b35c32','#842822','#57241f'];
const pine=['#889c83','#435e52','#2c463e'];
const darkwood=['#92623f','#633d2b','#432c24'];
function foot(t,x,y,w,d,h=11){
    t.ground(x-5,y-4,w+9,d+8);
    t.stoneBase(x,y,w,d,h);
    const level=h+2,u=x+w-1;
    t.poly([t.P(x,y,level),t.P(u,y,level),t.P(u,y+d,level),t.P(x,y+d,level)],'#baa888',null);
    for(let i=15;i<w;i+=15)t.bar([x+i,y,level],[x+i,y+d,level],'#7153396b',1.23);
    for(let j=19;j<d;j+=31)t.bar([x,y+j,level],[u,y+j,level],'#59483957',1.02);
}
function blind(t,x,y,z,w,h,side=false){
    const f=t.face(x,y,z,side),a=f(0,0),b=f(w,0);
    t.poly([a,b,f(w,-h),f(0,-h)],fade(t.c,...a,...f(0,-h),'#66432d','#c08f52','#ac7740'),t.teak,1.65);
    for(let i=3;i<h;i+=3.4)t.line(f(1,-i),f(w-1,-i),'#eecb8d91',1);
    for(const i of [4,w-4])t.line(f(i,0),f(i,-h),t.teak,1.32);
    t.line(f(-1,-h),f(w+1,-h),t.ink,4);t.line(f(-1,1-h),f(w+1,1-h),'#ce9d58',2.08);
}
function band(t,x,y,z,w,col=t.timber){
    t.box(x-8,y,z,10,w,10,...col);
    t.bar([x+3,y,z+2],[x+3,y+w,z+2],'#ddae69',1.4);
}
function trimBoard(t,x,y,z,len,side=false){
    const f=t.face(x,y,z,side);
    t.poly([f(0,0),f(0,10),f(len,10),f(len,0)],'#245044',t.ink,1.5);
    for(const a of [1.8,8])t.line(f(.4,a),f(len-.4,a),'#d7af6c',1.06);
    const n=Math.max(1,Math.floor(len/23));
    for(let j=0;j<n;j++){
        const u=(j+.5)*len/n;
        t.poly([f(u-7,5),f(u,8),f(u+7,5),f(u,2)],'#c49459',null);
    }
}
// A deep red street entrance and low brick side walls enclose the
// viscount's courtyard. The rear tiled hall is seen over the walls.
function mansions(t){
    const {body,door,post,box,bar,lattice,cap,steps,lantern,hip,slate,red,masonry,gray}=t;
    foot(t,-82,-89,157,178,14);
    body(-79,-78,14,81,156,142,red);
    for(const y of [-70,-23,24])lattice(3,y,45,44,78);
    for(const y of [-74,-25,23,72])post(5,y,14,143,4,true);
    for(const x of [-74,-37])lattice(x,79,44,31,79,true);
    band(t,7,-80,143,160,lacquer);
    trimBoard(t,10,-77,143,154);
    hip(-38,0,165,57,101,53,71,.84,gray);
    // Outward faces of a grey-brick screen with pale stone string courses.
    for(const yy of [-87,43]){
        masonry(55,yy,14,17,44,87,slate,13);
        cap(64,yy,103,44,false,1.34);
        const p=t.face(72,yy,64);
        t.poly([p(8,0),p(22,16),p(36,0),p(22,-16)],'#686862','#b4a28a',1.7);
        t.oval(...p(22,0),4.5,6,'#a5a08e',t.ink,1.1);
    }
    masonry(-78,74,14,151,14,87,slate,13);
    for(const z of [25,96])bar([-78,89,z],[73,89,z],'#a09d8b',3);
    cap(-78,81,103,151,true,1.32,gray);
    box(31,-44,13,38,88,121,...lacquer);
    door(70,0,16,63,102,'red');
    for(const y of [-40,40])post(74,y,12,122,4.6,true);
    for(const y of [-40,40])for(const z of [14,27])box(76,y-6,z,13,12,12,...t.stone);
    steps(75,15,66,4);
    band(t,78,-47,119,94,red);
    trimBoard(t,81,-45,119,90);
    for(const y of [-45,45])lantern(88,y,126,.81);
    hip(52,0,137,44,60,44,35,.87,t.blue);
}
// Chinese courtyard prayer hall. A recessed pointed arch and arched
// side lights are visible below the double eaves. No invented inscription.
function mosque(t){
    const {ink,body,post,bar,box,steps,hip,poly,line,face,green}=t;
    function arch(f,w,h,grille){
        const z=h-w*1.35;
        const rim=[f(-w,0),f(-w,z),f(-w*.93,z+.38*w),f(-w*.69,z+.78*w),f(0,h),
            f(w*.69,z+.78*w),f(w*.93,z+.38*w),f(w,z),f(w,0)];
        poly(rim,fade(t.c,...f(0,h),...f(0,0),'#171e20',grille?'#625939':'#182220',grille?'#bca66d':'#534231'),ink,6);
        poly(rim,null,'#bfab80',3);poly(rim,null,'#335d4c',1.22);
        if(grille){
            for(let j=-2;j<=2;j++)line(f(j*w*.27,2),f(j*w*.27,h-Math.abs(j)*w*.28-4),'#20352e',1.9);
            for(let j=10;j<z+6;j+=10)line(f(-w+2,j),f(w-2,j),'#27453a',1.7);
        }
    }
    foot(t,-82,-90,147,180,18);
    body(-76,-77,18,102,154,132,t.lime);
    for(const x of [-55,-24,7])arch(face(x,78,54,true),12,66,true);
    bar([-76,78,44],[26,78,44],'#897a5d',3.1);
    for(const y of [-52,52])arch(face(27,y,41),14,83,true);
    arch(face(27,0,20),29,105,false);
    box(26,-29,18,41,58,2,'#c3b597','#867761','#655849');
    for(let i=34;i<66;i+=8)bar([i,-29,20],[i,29,20],'#88775e',1.22);
    for(const y of [-74,-33,33,74])post(56,y,18,132,4);
    trimBoard(t,60,-77,135,154);
    trimBoard(t,-73,77,135,126,true);
    hip(-7,0,163,83,97,36,57,.8,green);
    t.plaque(65,0,130,'礼拜寺',65,19);
    body(-53,-50,178,80,100,36,pine);
    for(const y of [-44,-15,14])t.grille(28,y,183,25,24);
    for(const x of [-49,-23,3])t.grille(x,51,183,22,24,true);
    trimBoard(t,29,-50,207,100);trimBoard(t,-52,51,207,80,true);
    hip(-13,0,220,62,71,49,19,.92,green);
    const sp=t.P(-13,0,271);
    line(sp,[sp[0],sp[1]-27],ink,4);
    for(const [i,j]of [7,13,19].entries())t.oval(sp[0],sp[1]-j,5-i,3.54,'#c6994d',ink,1.2);
    steps(66,17,66,5);
    for(const y of [-88,33])t.rails(65,y,18,55,24,false,true);
    t.rails(-81,89,18,147,24,true,true);
}

// The new timber lintel leaves the entire central opening transparent.
// The piers meet the 64-unit courtyard wall and stop inside its two solids.
function courtGate(t){
    for(const y of [-56,56])shade(t.c,...t.P(3,y),28,12,.54);
    for(const y of [-96,56]){
        t.body(-7,y,15,14,40,49,t.lime);
        t.masonry(-7,y,0,14,40,15,t.slate,7.5);
        t.cap(0,y,64,40,false,1.2);
        t.bar([7,y,57],[7,y+40,57],'#685c4c',2);
    }
    for(const side of [-1,1]){
        t.post(3,side*56,1,142,5,true);
        t.box(-8,side*56-9,0,21,18,14,...t.stone);
        t.lantern(12,side*58,134,.7);
    }
    // Keep the lintel clear of the hero's face at the front depth switch.
    band(t,8,-71,131,142,lacquer);
    trimBoard(t,11,-62,131,124);
    t.hip(-3,0,146,18,76,18,39,.52,t.gray);
}
// Covered side stalls, a gap at the entrance and a second floor over
// the street. The upper gallery is open on two sides in the tea house.
function teaHouse(t){
    const {door,post,lattice,box,body,steps,hip,bar,rails}=t;
    foot(t,-78,-83,143,166);
    body(-70,-75,11,99,150,116,t.slate);
    for(const x of [-65,-17])lattice(x,76,38,40,60,true);
    for(const y of [-67,31])lattice(30,y,31,37,74);
    door(31,0,11,52,99);
    for(const y of [-70,-29,29,70])post(57,y,11,115,4);
    steps(65,11,53);
    rails(60,-72,11,43,27);rails(60,29,11,43,27);
    bar([-69,77,117],[57,77,117],t.ink,9);
    band(t,61,-76,111,152,darkwood);
    hip(-4,0,132,85,100,32,66,.72,t.gray);
    box(-62,-71,137,112,142,11,...darkwood);
    body(-62,-60,145,77,120,79,t.wattle);
    for(const y of [-56,-18,20])lattice(16,y,151,34,58);
    for(const x of [-57,-23])lattice(x,61,158,30,51,true);
    for(const y of [-67,-22,22,67])post(48,y,145,85,3.4);
    for(const x of [-56,-22,13])post(x,69,146,83,3.3);
    for(const y of [-65,25])blind(t,52,y,219,40,y<0?53:26);
    blind(t,-51,70,219,59,49,true);
    rails(53,-71,147,142,23);rails(-59,71,147,112,23,true);
    band(t,53,-76,217,152,darkwood);
    t.gable(-6,0,229,68,80,56,'beam',t.gray);
    t.plaque(67,0,106,'高升茶馆',74,22);
    for(const y of [-61,61])t.lantern(70,y,114,.74);
}
function lane(t,v){
    // Narrow courtyard entrance along a north China alley. The projecting
    // gate is flanked by inward-sloping grey tile caps and blank brickwork.
    const {cap,door,steps,post,body,slate,lime,masonry}=t;
    foot(t,-80,-78,147,156,9);
    body(-74,-69,9,84,138,123,lime);
    for(const y of [-63,-18,27])t.lattice(11,y,40,36,73);
    for(const x of [-67,-30])t.lattice(x,70,44,29,50,true);
    t.gable(-32,0,132,52,78,47,'end',t.gray);
    for(const y of [-76,33]){
        masonry(58,y,9,9,43,82,slate,13);cap(62,y,92,43,false,1.1);
    }
    masonry(-73,69,9,141,9,82,slate,13);cap(-73,74,92,141,true,1.1);
    body(35,-33,8,28,66,108,darkwood);
    door(64,0,9,51,91,v===5?'wood':'open');
    steps(69,10,57);
    for(const y of [-32,32])post(70,y,9,105,3.6);
    band(t,72,-37,102,74,darkwood);
    t.gable(51,0,116,30,44,33,'beam',t.gray);
    t.reed(81,59,1,68);
}
function jar(t,x,y,z,k=1){
    const {P,ink,oval,poly,c,line}=t,[a,b]=P(x,y,z);
    shade(c,a,b,k*22,k*9,.47);
    c.save();c.translate(a,b);c.scale(k,k);
    poly([[-9,0],[-17,-17],[-15,-27],[-9,-31],[-9,-34],[9,-34],[9,-31],[15,-27],[17,-17],[9,0],[0,2]],fade(c,-16,0,16,0,'#302829','#744937','#ad7750','#593626'),ink,1.76);
    for(const y of [-22,-19])line([-15,y],[15,y],y===-22?'#241c20':'#d3a36b',1.4);
    oval(0,-34,12,5.2,'#964431',ink,1.7);oval(2,-35,7,2,'#bf6954');
    line([-9,-29],[-12,-24],'#e0b781',1.8);c.restore();
}
function inn(t){
    // The Xiangyang inn fronts onto a colonnade. Exposed woodwork under
    // the floor and a solid side gable give it a heavier profile than a
    // canal inn, with the rooms set back beyond a short roofed balcony.
    const {body,box,steps,post,rails,hip,lantern,lattice}=t;
    foot(t,-83,-84,148,168,12);
    body(-75,-76,12,107,152,113,t.timber);
    for(const x of [-67,-19])lattice(x,77,45,40,56,true);
    for(const y of [-66,31])lattice(33,y,37,37,64);
    t.door(33,0,13,52,97);
    for(const y of [-73,-28,28,73])post(60,y,12,115,4.1,true);
    steps(65,11,60);
    for(const y of [-69,31])rails(62,y,12,37,23);
    jar(t,59,83,5,.94);jar(t,77,72,2,.76);
    box(-79,-85,122,151,170,12,...darkwood);
    for(const y of [-71,-28,28,71])box(53,y-3,115,23,6,9,...t.timber);
    body(-73,-76,134,109,152,81,t.wattle);
    for(const x of [-66,-33,0])lattice(x,77,150,29,54,true);
    for(const y of [-69,-22,25])lattice(37,y,142,41,55);
    for(const y of [-75,-25,25,75])post(65,y,134,83,3.35);
    for(const x of [-69,-35,0,34])post(x,77,134,83,3.3);
    blind(t,68,-70,204,41,31);
    rails(69,-80,134,160,25);
    rails(33,80,134,36,25,true);
    band(t,69,-82,205,164,darkwood);
    hip(-2,0,220,89,100,63,61,.95,t.blue);
    hip(59,0,129,26,91,22,68,.67,t.gray);
    for(const y of [-61,61])lantern(78,y,108,.81);
    t.plaque(78,0,108,'客店',55,22);
}
// A roofed market hall, open on two sides. The outer arcade steps back
// at the central bay to keep a clear line from the street to the doorway.
function market(t){
    const {box,body,post,steps,lattice}=t;
    foot(t,-78,-90,145,180,10);
    body(-73,-82,10,67,164,142,t.wattle);
    t.door(-5,0,11,54,106);
    for(const y of [-75,30])lattice(-4,y,43,44,59);
    for(const x of [-69,-37])lattice(x,83,48,27,54,true);
    for(const y of [-81,-28,28,81])post(58,y,10,130,4.1);
    for(const x of [-5,29])post(x,81,10,129,3.1);
    for(const y of [-73,31]){
        box(26,y,11,32,42,32,...darkwood);
        box(24,y-2,43,37,46,4,...t.timber);
        if(y>0){
            for(let i=0;i<3;i++){
                const k=[pine,t.red,t.wattle][i];
                box(30,y+2+i*12,47,28,12,7,...k);
                if(i===0)box(30,y+2,54,28,12,6,...t.wattle);
            }
        }else {jar(t,35,-57,48,.69);jar(t,47,-43,48,.54)}
    }
    steps(67,10,53);
    band(t,61,-89,129,178,darkwood);
    for(const y of [-78,33])blind(t,62,y,122,46,y<0?22:15);
    t.gable(-36,0,155,55,93,54,'beam',t.gray);
    const edge=u=>[0,.19,.53,.78,1].map(k=>t.P(6+66*k,u,154-25*k-9*Math.sin(k*Math.PI)));
    for(let u=-87;u<87;u+=29){
        const a=edge(u),b=edge(u+29),h=t.face(72,u,129);
        const dye=fade(t.c,...a[0],...a[4],'#5d362a','#ac5737','#c4864c','#a55234');
        t.poly([...a,...b.reverse()],dye,'#552f29',1.21);
        t.poly(edge(u+.92),null,'#ebba73',1.28);
        t.poly([h(0,0),h(29,0),h(29,-9),h(14,-12),h(0,-9)],'#834329','#4c2920',1.4);
        t.line(h(1,-6),h(28,-6),'#e2b673',1.47);
    }
    if(t.q.key)t.plaque(76,0,111,'市集',51,20);
}
// A work shed with a stone fireback, hearth and anvil. Its
// covered work area occupies the front half of the old shop footprint.
function forge(t){
    const {box,body,post,line,ink,steps,door,masonry,slate}=t;
    foot(t,-79,-80,143,160,9);
    body(-76,-75,9,64,150,115,darkwood);
    for(const x of [-67,-42])t.grille(x,76,43,19,42,true);
    door(-11,0,10,49,102);
    for(const y of [-68,-27,27,68])post(-7,y,9,115,3.4);
    t.gable(-43,0,127,43,84,41,'beam',t.brown);
    masonry(-24,30,10,43,48,193,slate,14);
    box(-28,26,203,51,56,8,...t.stone);
    box(-24,30,211,43,48,6,...slate);
    t.poly([t.P(-18,37,218),t.P(13,37,218),t.P(13,71,218),t.P(-18,71,218)],'#30272a',ink,1.5);
    masonry(17,29,10,36,49,32,slate,12);
    const p=t.face(21,54,43);
    t.poly([p(-17,0),p(-14,23),p(-9,27),p(8,27),p(14,23),p(17,0)],'#34221f',ink,2);
    t.poly([p(-12,0),p(-8,12),p(-4,8),p(1,20),p(6,8),p(11,13),p(13,1)],
        fade(t.c,...p(0,0),...p(0,19),'#ffcb59','#dd5026','#772b27'),'#7c291c',1.4);
    for(let i=0;i<9;i++){
        const [x,y]=t.P(22+i%3*5,40+3.4*i,43);
        t.oval(x,y,4.2,2.25,i%2?'#67291e':'#d26529',ink,.7);
    }
    t.box(14,-72,10,28,35,26,...darkwood);
    for(const y of [-70,-35])box(12,y,37,35,4,8,...t.timber);
    for(const y of [-73,-26,25])post(54,y,10,103,3.9);
    band(t,56,-79,101,108);
    t.hip(24,-23,119,51,64,22,48,.67,t.gray);
    steps(65,9,49);
    const f=t.face(77,-50,0);
    box(59,-66,0,28,30,28,...darkwood);
    t.poly([f(-12,30),f(-9,34),f(-7,44),f(-17,47),f(-21,54),f(16,54),f(28,53),f(17,46),f(9,44),f(7,36),f(13,30)],'#475354',ink,2);
    line(f(-20,54),f(25,54),'#c8c5b3',2.3);
}
function granary(t){
    foot(t,-81,-71,141,142,14);
    t.body(-76,-66,14,114,132,117,t.timber);
    for(let i=-67;i<34;i+=10)t.bar([i,67,23],[i,67,123],t.teak,1.4);
    for(const x of [-61,-15])t.grille(x,68,76,35,34,true);
    t.door(39,0,14,63,96,'wood');
    for(const y of [-63,63])t.post(41,y,14,118,4.7);
    band(t,43,-69,121,138);
    t.gable(-19,0,135,70,78,55,'beam',t.gray);
    t.steps(61,14,62);
    for(const y of [-59,51])for(let i=0;i<2;i++){
        t.box(42,y-14,14+i*13,31,31,12,...t.wattle);
        t.bar([73,y-7,14+i*13],[73,y-7,26+i*13],t.teak,2);
        t.bar([73,y+7,14+i*13],[73,y+7,26+i*13],t.teak,2);
    }
}
function watch(t){
    foot(t,-73,-77,137,154,13);
    t.body(-70,-73,13,109,146,128,t.lime);
    t.masonry(-70,-73,12,110,147,31,t.slate,11);
    for(const x of [-60,-20])t.lattice(x,75,53,32,54,true);
    for(const y of [-66,34])t.lattice(40,y,50,32,64);
    t.door(41,0,14,52,101,'wood');
    for(const y of [-70,-30,30,70])t.post(58,y,13,129,4);
    t.steps(65,12,60);
    band(t,60,-76,131,152);
    t.hip(-7,0,149,85,94,48,52,.86,t.gray);
    t.body(-38,-36,171,62,72,53,darkwood);
    for(const x of [-35,-17,1])t.grille(x,37,179,16,33,true);
    for(const y of [-32,-9,14])t.grille(25,y,179,19,33);
    t.hip(-7,0,227,44,54,39,20,.67,t.blue);
}
function dispensary(t){
    const {body,post,box,steps,hip,door,masonry}=t;
    foot(t,-79,-82,145,164,9);
    body(-72,-76,10,90,152,123,t.lime);
    t.roundel(-29,77,69,23,true);
    masonry(-72,68,9,92,9,22,t.slate,11);
    for(const y of [-69,31]){
        box(18,y,29,11,38,81,...darkwood);
        for(let v=34;v<107;v+=12)for(let j of [2,20]){
            box(29,y+j,v,3,16,10,...t.timber);
            t.oval(...t.P(33,y+j+8,v+4),1.5,1.62,t.sun,t.ink,.67);
        }
        box(39,y,10,23,39,40,...darkwood);box(37,y-1,50,28,41,5,...t.timber);
        jar(t,53,y+11,55,.42);jar(t,53,y+27,55,.55);
    }
    door(19,0,10,51,95);steps(66,10,55);
    for(const y of [-70,-27,27,70])post(62,y,10,116,3.5);
    band(t,64,-78,116,156,darkwood);
    t.gable(-25,0,139,58,88,53,'horse',t.gray);
    hip(51,0,132,35,85,21,69,.62,t.green);
}
function porch(t){
    foot(t,-83,-76,143,152,9);
    t.body(-76,-65,9,84,130,119,t.lime);
    t.masonry(-76,53,9,84,13,20,t.slate,10);
    t.lattice(-63,66,41,53,55,true);
    for(const y of [-60,28])t.lattice(9,y,46,31,53);
    t.door(10,0,9,46,94,'wood');
    for(const y of [-62,-24,24,62])t.post(51,y,9,105,3.25);
    for(const y of [-60,26]){
        t.rails(52,y,9,35,24);blind(t,53,y,103,35,y<0?41:23);
    }
    t.steps(60,9,52);
    t.gable(-34,0,131,56,77,57,'end',t.gray);
    t.hip(34,0,118,39,75,32,54,.7,t.green);
    t.reed(58,68,5,78,true);
}
// Dye lengths hang on drying poles outside a plastered riverside workshop.
function dyeHouse(t){
    const {door,post,poly,line,ink,lattice}=t;
    foot(t,-80,-82,140,164,9);
    t.body(-74,-75,10,102,150,126,t.lime);
    t.masonry(-74,63,10,103,13,23,t.slate,12);
    for(const x of [-65,-23])lattice(x,76,46,33,52,true);
    for(const y of [-69,31])lattice(29,y,48,35,56);
    for(const y of [-71,-28,28,71])post(32,y,9,129,3.5);
    door(30,0,10,50,101);
    t.steps(60,9,52);
    band(t,36,-77,127,154,darkwood);
    t.gable(-23,0,140,70,84,57,'horse',t.gray);
    for(const x of [-61,40])post(x,90,1,91,2.4);
    const f=t.face(-61,91,92,true);
    line(f(-4,0),f(107,0),ink,5);line(f(-4,1),f(107,1),'#a67346',2.6);
    for(const [j,color]of ['#40556b','#c9a268','#914233','#47726a'].entries()){
        const u=5+j*23,h=[52,44,59,46][j],pt=(x,y)=>f(u+x,-y);
        poly([pt(0,0),pt(18,0),pt(19,h-4),pt(2,h)],fade(t.c,...pt(0,0),...pt(18,0),color,'#594434',color),ink,1.33);
        for(let z of [6,9])line(pt(1,h-z),pt(19,h-z-4),'#e5c286',1.14);
    }
    jar(t,52,-67,7,1.17);jar(t,63,-47,7,.76);
}
// A slatted mask shop at the entrance to the performance quarter.
// The two display boards hang under a short run of indigo curtains.
function masks(t){
    const {c,box,line,poly,ink,post,lattice}=t;
    foot(t,-79,-84,142,168,11);
    t.body(-71,-73,11,80,146,127,t.timber);
    for(const x of [-65,-28])lattice(x,74,47,31,57,true);
    t.door(11,0,11,55,100);
    t.steps(64,11,49);
    function mask(x,y,z,colour,white,turn){
        t.at(x,y,z,()=>{
            c.rotate(turn);
            c.scale(.9,1);
            poly([[-12,-6],[-10,-14],[-2,-17],[7,-15],[12,-8],[10,6],[3,14],[-3,14],[-10,6]],colour,ink,1.6);
            for(const i of [-1,1]){
                poly([[i,-4],[9*i,-10],[11*i,-3],[4*i,6],[2*i,1]],white,ink,1.1);
                line([i*2,-2],[i*8,-4],ink,2.3);
                line([i*6,3],[i*8,1],t.sun,1.24);
            }
            poly([[-3,-11],[0,-15],[3,-11],[0,-6]],'#efca74',ink,.94);
            line([-3,8],[3,8],ink,2.21);
        });
    }
    for(const y of [-76,27]){
        box(27,y,11,23,49,97,...darkwood);
        const f=t.face(52,y,11);
        t.poly([f(1,1),f(1,95),f(48,95),f(48,1)],'#341e24',ink,1.6);
        for(const z of [8,92])line(f(2,z),f(47,z),'#b5874c',2.2);
        for(let j=0;j<4;j++){
            const k=(j+(y<0?0:1))%4;
            mask(54,y+12+23*(j%2),j<2?82:43,['#b84025','#ded2a3','#203b45','#383130'][k],k===1?'#962922':'#efdaa4',j%2?.11:-.11);
        }
    }
    for(const y of [-77,-26,26,77])post(58,y,11,119,3.65,true);
    band(t,61,-83,117,166,darkwood);
    const f=t.face(68,-78,118);
    for(let i=0;i<8;i++){
        const a=i*19.5;
        poly([f(a,0),f(a+19,0),f(a+17,-19),f(a+3,-22)],i%2?'#364a66':'#35435c',ink,1.06);
        line(f(a+2,-18),f(a+17,-15),'#b19766',1.5);
    }
    t.gable(-28,0,151,56,85,54,'end',t.green);
    t.hip(47,0,131,40,97,24,70,.72,t.gray);
    t.plaque(74,0,114,'面具铺',63,23);
    for(const y of [-81,81])t.lantern(74,y,111,.73);
}
