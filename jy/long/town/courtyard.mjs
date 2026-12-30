// The painted wall and arch spans stay exactly on the centres used by
// the street planner. Only the eaves and corner finials may overhang.
import {shade} from '../art/cast.mjs';
import {stamp} from './finish.mjs';

export function enclosure(t,type){
    const {c,P,box,body,poly,line,bar,oval,masonry,stone,lime,slate,cap,blue,gray,hip,rails,lattice,woodBox,ink,lantern,roundel,post}=t;
    const minor=type==='sideGate'||type==='battlements',garden=type.startsWith('garden');
    const town=type==='wall'||type==='gate'||minor,gate=type==='gate'||type==='porch'||type==='gardenGate'||minor;
    const garrison=t.town==='xiang',h=town?(garrison?127:102):garden?86:64,a=town?32:7;
    const wall=(y,d)=>{
        if(town){
            masonry(-a,y,0,a*2,d,h,slate,10.2);
            box(-a-1,y,h-6,a*2+2,d,6,...stone,ink,1.46);
            for(const x of [-a,a-7]){
                for(let k=0;k<d;k+=32){
                    masonry(x,y+k+1,h,7,17,15,stone,8);
                    box(x-.75,y+k+.2,h+14,9,19,2.6,'#a9a592','#737265','#626059');
                }
            }
            box(a-1,y,0,5,d,11,...stone,ink,1);
            if(t.q.flag&&t.variant%3===0)t.standard(17,y+d*.4,h+1,garrison?92:76);
            for(let i=0;i<d;i+=17){
                bar([-21,y+i,h],[-1,y+i,h],'#5349418c',1.2);
                bar([0,y+i,h],[21,y+i,h],'#64564680',1.09);
            }
            bar([0,y,h],[0,y+d,h],'#54473475',1.2);
        }else{
            // Flush skirting: do not leave a visible horizontal slab
            // every time a run of garden wall crosses a cell boundary.
            masonry(-a,y,0,2*a,d,15,slate,7.5);
            body(-a,y,15,2*a,d,h-15,lime);
            bar([a+1,y,15],[a+1,y+d,15],'#50483f',2.2);
            bar([a+1,y,16.5],[a+1,y+d,16.5],'#ac9e88',1.1);
            cap(0,y,h,d,false,1.23);
            bar([a,y,h-7],[a,y+d,h-7],'#685c4c',2);
            if(garden){
                const tile=t.river?t.green:gray;
                box(-a-1,y,h-8,2*a+2,d,5,...stone);
                const roof=(x,b)=>P(x,b,h+11-x*.91);
                poly([roof(0,y),roof(0,y+d),roof(15,y+d),roof(15,y)],tile[1],ink,1.42);
                for(let j=y;j<y+d;j+=5.35)line(roof(0,j),roof(14,j),tile[3],1.55);
                if(type==='gardenWindow'&&d>60)roundel(a,y+d/2,46,16);
            }
        }
    };
    if(!gate){wall(-32,64);return}
    if(!town){
        // A moon gate with genuine open air, even when backlit.
        const radius=garden?74:57,side=96-radius;
        wall(-96,side);
        const curve=(x,r,i)=>P(x,r*Math.cos(Math.PI*i/30),77+r*Math.sin(Math.PI*i/30));
        for(let i=0;i<30;i++){
            const A=curve(a,radius,i),B=curve(a,radius,i+1),D=curve(-a,radius,i),E=curve(-a,radius,i+1);
            poly([A,B,E,D],'#77705e','#77705e',1.1);
            poly([A,B,curve(a,radius+11,i+1),curve(a,radius+11,i)],i%3?'#cfc8af':'#c2bca8','#595545',.78);
        }
        for(let r of [radius,radius+11])poly(Array.from({length:31},(_,i)=>curve(a,r,i)),null,'#514b41',2.2);
        wall(radius,side);
        for(const s of [-1,1]){
            const y=s<0?-radius-9:radius;
            box(-a,y,0,2*a,9,78,...lime);
            for(let k=0;k<2;k++)box(-a-2+k,y-4+k*2,6*k,2*a+4-2*k,16-k*4,6,...stone);
        }
        if(!garden)for(let k of [-77,77])roundel(a+1,k,37,12);
        else{
            const tile=t.river?t.green:gray;
            hip(0,0,159,23,58,21,31,.63,tile);
            for(let s of [-1,1])bar([6,s*53,144],[6,s*45,153],ink,3.6);
        }
        return;
    }
    // Raised barbican. At the crown there are 186 units of clear air
    // under the voussoirs, with the two flanking lanes also left open.
    const A=40,R=77,spring=116;
    const curve=(x,r,i)=>P(x,r*Math.cos(Math.PI*i/32),spring+.91*r*Math.sin(Math.PI*i/32));
    function pier(y){
        box(-A-2,y-1,0,A*2+4,33,11,...stone,ink,1.6);
        masonry(-A,y,11,A*2,31,96,slate,12);
        box(-A-2,y-1,107,A*2+4,33,7,...stone,ink,1.6);
        masonry(-A,y,114,A*2,31,85,slate,12);
        box(-A-2,y-1,199,A*2+4,33,7,...stone,ink,1.6);
        t.grille(A+1,y+8,146,15,36);
    }
    pier(-108);
    for(let i=0;i<32;i++){
        const p=curve(A,R,i),b=curve(A,R,i+1);
        poly([p,b,curve(-A,R,i+1),curve(-A,R,i)],
            ['#333136','#3b3938','#464240'][i%3],'#292524',.68);
    }
    // Trim the wedge field to the masonry bridge. Keystones sit just
    // below the stringcourse, picking up light over the dark tunnel.
    c.save();
    c.beginPath();c.moveTo(...P(A,-108,207));c.lineTo(...P(A,108,207));
    for(let i=0;i<=32;i++)c.lineTo(...curve(A,R+13,i));
    c.closePath();c.clip();
    masonry(-A,-108,114,A*2,216,93,slate,12);
    c.restore();
    for(let i=0;i<32;i++){
        const p=curve(A,R,i),b=curve(A,R,i+1),u=curve(A,R+15,i),v=curve(A,R+15,i+1);
        poly([p,b,v,u],i%3?'#a59f8e':'#b2ab95','#48443f',1.22);
        line(u,v,'#d5c7ac',1.92);
    }
    pier(77);
    box(-47,-114,205,94,228,11,...stone,ink,2.15);
    if(type==='battlements'){
        // Smaller sally ports support an uninterrupted stone fighting
        // platform in lieu of a full watch house at every opening.
        for(let y=-104;y<107;y+=19)bar([-39,y,216],[40,y,216],'#645e55',1.1);
        for(let x of [-45,34]){
            masonry(x,-109,216,11,218,20,slate,9);
            for(let j=0;j<7;j++){
                const y=-108+j*33;
                masonry(x,y,236,11,17,18,stone,9);
                box(x-1,y-1,254,13,19,3,...stone,ink,1.14);
            }
        }
        for(let j=-32;j<=29;j+=28)masonry(j,98,216,16,11,31,slate,8);
        t.standard(5,-63,216,106);
        return;
    }
    for(const [z,k]of minor?[[216,.82]]:[[216,1],[332,.81]]){
        const d=89*k,w=39*k;
        box(-w-11,-d-15,z,2*w+22,2*d+30,7,...t.timber);
        body(-w,-d,z+7,2*w,2*d,83*k,t.red);
        for(let n=0;n<5;n++){
            const y=-d+2*d*n/5;
            if(garrison)t.grille(w,y+5,z+22,2*d/5-9,41*k);
            else lattice(w,y+5,z+23,2*d/5-9,46*k);
            post(w+6,y,z+7,85*k,3.79,true);
        }
        post(w+6,d,z+7,85*k,3.79,true);
        for(let x of [-w,1])lattice(x+5,d,z+23,w-9,47*k,true);
        rails(w+10,-d-10,z+7,2*d+20,23);
        rails(-w-10,d+10,z+7,2*w+20,23,true);
        woodBox(w-7,-d-14,z+78*k,25,2*d+28,13);
        t.polish.beams(w+18,-d-12,z+80*k,2*d+24);
        hip(0,0,z+101*k,86*k,133*k,z===216?40:64,69*k,1.21*k,garrison?gray:blue);
    }
    for(let s of [-1,1]){
        if(!minor)t.standard(24,s*106,218,s<0?124:107);
        lantern(minor?52:61,s*(minor?59:76),minor?274:286,minor?.97:1.12);
    }
    if(t.q.name&&!/离开|出口|街|返回|前往/.test(t.q.name)&&t.q.name.length<=4)t.plaque(50,0,206,t.q.name,64,20);
}

export function gaol(t){
    const {P,c,box,ground,gray,slate,stone,masonry,hip,rails,grille,steps,door,cap,stoneBase,woodBox,bar,post,plaque,ink}=t;
    ground();
    // Set the timber watch loft back from the street. A narrow barred
    // cell block and lower side-yard wall read as separate volumes.
    masonry(-85,-87,5,100,173,117,slate,9);
    for(let x of [-73,-29])grille(x,87,70,29,31,true);
    // Staggered stone paving around the loft. Beneath the tiles of the
    // guard walk lies a timber grate set back into the parapet.
    for(let j=0;j<6;j++){
        const x=-85+j*16.4;
        bar([x,6,122],[x,85,122],'#464345',1.3);
        for(let y=j%2?13:24;y<84;y+=23){
            bar([x,y,122],[x+16,y,122],'#434246',1.27);
            bar([x,y+1.3,122],[x+15,y+1.3,122],'#d4cdb461',1.1);
        }
    }
    box(-55,29,122,49,31,2,ink,'#52463b','#49403b');
    for(let y=32;y<59;y+=4.7)bar([-53,y,124],[-8,y,124],'#88705a',2.4);
    bar([-33,29,125],[-33,60,125],ink,3.2);
    for(let y=10;y<75;y+=24)masonry(-84,y,122,11,13,11,stone,6);
    cap(-85,86,123,100,true,1.16);
    box(-85,-84,122,102,99,7,...stone);
    box(-73,-74,129,76,76,46,'#866145','#382930','#332831');
    for(let y of [-74,-36,0]){
        post(4,y,128,53);
        post(y,3,128,53);
    }
    rails(10,-80,129,95,18);rails(-83,14,129,93,18,true);
    woodBox(-75,-77,176,84,83,11);
    hip(-35,-35,188,64,65,44,20,.95,gray);
    for(let x of [-67,-38,-9])masonry(x,74,122,15,12,15,slate,7);
    for(let y of [-84,48]){
        masonry(10,y,5,63,36,101,slate,9.2);
        grille(74,y+6,63,24,28);
        cap(72,y,107,36);
    }
    masonry(12,75,5,64,12,100,slate,9);
    cap(12,87,106,64,true);
    grille(26,88,62,34,27,true);
    for(let x of [18,48])masonry(x,75,104,17,12,15,stone,7.5);
    stoneBase(40,-50,42,100,10);
    steps(81,10,68,3);
    masonry(40,-49,10,33,98,121,stone);
    door(75,0,11,59,100,'iron');
    for(let s of [-1,1]){
        masonry(67,40*s-6,8,14,12,115,slate);
        for(let z of [15,91,119])bar([82,s*40-6,z],[82,s*40+6,z],ink,5.5);
    }
    hip(58,0,138,33,62,28,40,.75,gray);
    plaque(85,0,124,'大牢',46,21);
}

export function mansion(t,type){
    const {body,box,ground,steps,stoneBase,door,lime,slate,red,bar,polish,hip,plaque,woodBox,
        rails,post,lattice,lantern,reed,gable,gray,green,roundel,masonry,cap}=t;
    ground(-91,-91,169,182);
    const tower=type==='tower',study=type==='study',garden=type==='garden'||type==='water';
    const x=tower?-18:-37,half=tower?58:43,d=tower?70:77;
    const front=x+half;
    stoneBase(x-half-3,-d-4,half*2+8,2*d+8,12);
    body(x-half,-d,13,2*half,d*2,124,lime);
    for(const j of [-d+5,-32,32,d-5])post(front,j,13,128,3.7);
    for(let s of [-1,1])lattice(front+1,s>0?36:-d+10,44,d-46,62);
    door(front+1,0,13,53,107,study?'wood':'open');
    for(let v of [35,120])bar([x-half,d,v],[front,d,v],v===35?'#988b75':'#493428',v===35?2.1:6);
    if(tower){
        for(let j of [-68,-24,20])lattice(j,d,40,31,63,true);
        steps(front+3,12,65);
        hip(x,0,142,75,92,34,62,.8,gray);
        box(-84,-80,153,136,160,7,...t.timber);
        body(-67,-65,160,100,130,72,lime);
        for(let j of [-60,-19,22]){
            lattice(34,j,167,37,49);
            post(45,j-2,160,76);
        }
        for(let j of [-61,-14])lattice(j,66,174,38,46,true);
        for(let j of [-75,-37,6,45])post(j,76,160,76);
        rails(51,-79,159,158,22);rails(-83,79,159,134,22,true);
        hip(-17,0,235,83,96,48,51,.96,green);
        for(let y of [-63,67])lantern(56,y,220,.74);
        reed(47,75,5,49,true);
        return;
    }
    roundel(x,d+1,78,21,true);
    if(garden)hip(x,0,146,64,98,62,53,1,green);
    else gable(x,0,138,half+9,85,47,'horse',study?green:gray);
    if(study||garden){
        // A projecting study verandah and folded bamboo blinds, not
        // another street-facing shop or identical copy of the entry.
        box(front,-77,6,53,154,8,...t.timber);
        for(let y of [-72,-31,31,72])post(front+49,y,14,116,3.42);
        for(let y of [-69,33]){
            const h=study?44:23,ax=front+48;
            box(ax-1,y,119-h,2,36,h,'#b08647','#b08d51','#705233');
            for(let i=0;i<h;i+=3)bar([ax+1,y,119-i],[ax+1,y+36,119-i],'#e2c384',.83);
            for(let u of [y+6,y+30])bar([ax+1,u,119],[ax+1,u,119-h],'#463426',1.44);
            rails(ax+1,y,14,36,26);
        }
        rails(front,76,14,49,27,true);
        hip(front+27,0,134,37,86,31,68,.74,study?gray:green);
        steps(front+53,14,60);
        reed(56,73,6,study?111:72,garden);
        reed(63,-70,6,65,garden);
        if(garden)lantern(front+54,-62,122,.82);
        return;
    }
    // White plaster boundary and the deep lacquered inner entrance.
    for(let s of [-1,1]){
        const y=s<0?-88:38;
        body(60,y,6,12,50,83,lime);
        masonry(59,y,5,14,50,19,slate,9);
        cap(64,y,89,50,false,1.26,gray);
        roundel(72,y+24,57,13);
    }
    body(1,80,6,63,9,82,lime);
    masonry(1,80,5,63,11,18,slate,9);
    cap(1,87,89,63,true,1.15,gray);
    roundel(29,89,57,15,true);
    stoneBase(43,-40,35,80,12);steps(78,11,65);
    body(45,-38,14,23,76,122,red);
    door(69,0,14,55,101,'red');
    for(let s of [-1,1]){
        post(74,s*35,12,122,4.6,true);
        lantern(88,s*45,125,.82);
    }
    woodBox(61,-48,125,19,96,9);polish.beams(80,-47,125,94);
    hip(56,0,141,40,57,35,34,.88,gray);
    const name=t.q.name?.match(/(?:万宅|刘府|萧府|马宅|郭府|温家庄)/u)?.[0];
    if(name)plaque(83,0,125,name,46,20);
    reed(42,84,8,105);
}

export function court(t,type){
    const {c,P,q,body,box,red,stone,stoneBase,ground,steps,bar,lantern,door,polish,hip,rails,drum,lattice,plaque,
        pillar,ink,woodBox,blue,green,gold,gray,reed}=t;
    const office=type==='yamen',temple=type==='shrine',fort=type==='fort';
    const material=fort?t.slate:temple?t.timber:red;
    const tile=temple?green:fort?gray:blue;
    const H=office?18:13;
    ground(-88,-91,155,182);
    stoneBase(-71,-89,136,178,H);
    steps(64,H,73,5);
    body(-61,-74,H+2,86,148,138,material);
    const lacquer=office;
    for(let j of [-51,-18])lattice(j,75,H+27,27,73,true);
    for(let j of [-68,34])lattice(26,j,H+28,32,76);
    door(27,0,H+2,57,109,lacquer?'red':'open');
    for(let j of [-73,-33,33,73]){
        if(fort)t.post(53,j,H,134,5);
        else pillar(53,j,H,134,5.1);
    }
    for(let j of [-58,-25,12])t.post(j,80,H+1,133,3.53,lacquer);
    woodBox(40,-90,H+112,22,180,18);
    woodBox(-64,77,H+114,105,11,15);polish.beams(62,-89,H+114,178);
    for(let y of [-73,-33,33,73])for(let k=0;k<2;k++)woodBox(48+k*5,y-7-k*4,H+125+6*k,20,14+8*k,6);
    hip(-4,0,H+147,84,107,temple?39:61,62,1.08,tile);
    if(temple){
        body(-49,-53,H+172,90,106,22,material);
        for(let y=-51;y<52;y+=15)bar([42,y,H+173],[42,y,H+196],'#d99d54',4.8);
        hip(-4,0,H+202,70,89,54,49,1.02,tile);
        for(const y of [-88,40])rails(64,y,H,48,24);
        rails(-69,89,H,133,24,true);
    }else if(fort){
        for(let s of [-1,1]){
            t.masonry(58,s*65-20,0,20,40,61,t.slate);
            t.cap(66,s*65-20,62,40);
        }
        t.standard(68,73,62,104);
        t.standard(68,-73,62,104);
    }
    if(!fort)for(let y of [-64,64])lantern(76,y,H+118,office?1.25:1.03);
    if(office){
        for(let y of [-58,58]){
            stoneBase(67,y-12,26,24,24);
            const [x0,y0]=P(80,y,26);shade(c,x0,y0,21,8,.5);
            stamp(c,y<0?'p1345':'p1806',x0,y0,49,y>0);
        }
        drum(16,92,H+3,.88);
    }
    if(temple){drum(68,67,5,1);reed(34,-82,5,86)}
    const name=q.name?.match(/(?:北帝庙|铁枪庙|万安寺|药王庙|羊太傅庙|紫竹庵|土地庙|提督府|巡抚衙门|乾清宫|郭府|湘妃神祠|上书房|宝月楼|知府衙门)/)?.[0];
    if(name)plaque(68,0,H+109,name,Math.min(93,name.length*19+14),25);
}
