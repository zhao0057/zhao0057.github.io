// Imperial precinct. The central gateway, side entrances, private library
// and great hall share a family of roof tiles but have different plans.
import {fade} from './finish.mjs';

export function forbidden(t,type){
    const {q,c,P,box,body,masonry,bar,line,poly,oval,post,door,shade,ground,steps,stoneBase,rails,
        pillar,woodBox,hip,gable,polish,lattice,plaque,lantern,ink,sun,red,gold,green,gray,slate}=t;
    const pale=['#eee2c1','#cbb996','#afa386'];
    function terrace(x,y,z,w,d,h){
        box(x,y,z,w,d,h,...pale,ink,1.61);
        for(let v of [z+3,z+h-5]){
            box(x-.7,y-1,v,w+2,d+2,3,...pale,ink,1);
        }
        for(let j=y+7;j<y+d-3;j+=26)bar([x+w,j,z+5],[x+w,j,z+h-4],'#86776b',.98);
    }
    function twin(x,y,z){
        const [u,v]=P(x,y,z);
        for(let i=0;i<3;i++){
            const k=1-i*.15,dx=7*(i-1);
            oval(u+dx,v-i*4,k*6,k*5,i===2?'#f7ce63':'#ce8f39',ink,1.18);
            oval(u+dx+1,v-i*4-1,k*2.2,k*1.8,'#ffdf8c');
        }
        poly([[u+7,v-6],[u+2,v-16],[u+8,v-12],[u+12,v-17],[u+10,v-5]],'#cb8b35','#75421e',1.14);
    }
    function roof(x,y,z,w,d,h,R,k,tile=gold){
        hip(x,y,z,w,d,h,R,k,tile);
        for(let side of [-1,1])twin(x,y+R*side,z+h+2);
        for(let s of [-1,1])for(let i=1;i<=3;i++){
            const f=i*.09,n=s*(d+f*(R-d));
            const a=w*(1-f),b=z+10*k+(h-10*k)*f-4*Math.sin(f*Math.PI);
            oval(...P(x+a,y+n,b+4),2.9,4.1,'#edb957','#783713',1.12);
            oval(...P(x+a+1,y+n,b+6),2.1,2.1,'#f9d17f','#723518',.82);
        }
    }
    function beam(x,y,z,d){
        woodBox(x-12,y,z,18,d,17);
        polish.beams(x+6,y,z+4,d);
        for(let j=6;j<d-3;j+=24){
            const b=y+j;
            for(let i=0;i<2;i++){
                const w=3+i*2;
                box(x-1+i*3,b-w,z+13+i*4,10,2*w,4,'#da984a','#416856','#27524b',ink,.87);
            }
        }
    }
    function wall(){
        masonry(-13,-32,0,26,64,24,slate,8);
        body(-11,-32,24,22,64,99,red);
        bar([11,-32,32],[11,32,32],'#ce692f',2.9);
        bar([11,-32,114],[11,32,114],'#633222',3.1);
        woodBox(-13,-32,122,26,64,6);
        const pitch=(a,b)=>P(a,b,144-a*.86);
        poly([pitch(0,-32),pitch(0,32),pitch(19,32),pitch(19,-32)],
            fade(c,...pitch(0,0),...pitch(19,0),gold[1],gold[3],gold[2]),ink,1.27);
        for(let j=-31;j<32;j+=5.36){
            line(pitch(0,j),pitch(19,j),gold[0],2.63);
            line(pitch(.3,j+.65),pitch(18,j+.65),gold[4],1.35);
            oval(...pitch(19,j),1.93,2.31,gold[3],gold[0],.83);
        }
        bar([0,-32,144],[0,32,144],ink,5.3);
        bar([0,-32,145],[0,32,145],gold[3],2.7);
    }
    if(type==='palaceWall'){wall();return}
    const arch=type==='palaceGate'||type==='palaceSide';
    if(arch){
        const state=type==='palaceGate',H=state?201:172;
        // Three original passable cells under the beam. Slender piers
        // and the turned-back doors stand outside their centre lines.
        for(let s of [-1,1]){
            const Y=s*93;
            terrace(-32,Y-12,0,64,24,19);
            body(-23,Y-7,19,45,14,H-19,red);
            for(let x of [-25,26])pillar(x,Y,18,H-17,state?6.1:5.2);
            for(let z of [56,118])bar([19,Y+6,z],[-20,Y+6,z],'#6f2d24',3);
            for(let j=0;j<4;j++)for(let i=0;i<6;i++)oval(...P(-17+j*10.7,Y+7,39+18*i),1.9,1.9,'#e9b85c',ink,.7);
        }
        box(-38,-105,H-22,76,210,22,'#b8733e','#792b23','#6c2f24',ink,2);
        beam(34,-105,H-15,210);
        woodBox(41,-90,H-14,8,180,9);
        for(let y of [-78,-45,45,78]){
            woodBox(-43,y-4,H-8,87,8,11);
            if(Math.abs(y)===78){
                bar([32,y,H-11],[32,y,H-21],ink,2.48);
                bar([32,y,H-12],[32,y,H-21],sun,1.03);
                lantern(32,y,H-21,1.08);
            }
        }
        roof(0,0,H+20,70,134,state?37:61,85,1.03);
        if(state){
            terrace(-39,-87,H+43,78,174,9);
            body(-28,-72,H+52,56,144,68,red);
            for(let y of [-68,-34,0,34]){
                lattice(29,y+2,H+62,30,46);post(35,y,H+52,68,3.44,true);
            }
            lattice(-20,73,H+64,40,41,true);
            rails(42,-85,H+51,170,19,false,true);
            rails(-38,87,H+51,80,19,true,true);
            beam(34,-89,H+106,178);
            roof(0,0,H+136,62,111,61,66,.95);
        }
        return;
    }
    const study=type==='academy',terraced=type==='reception',state=type==='palace';
    ground(-88,-90,165,180);
    const base=state?39:study?14:23,H=state?160:142;
    if(study)stoneBase(-72,-80,134,160,base);
    else{
        terrace(-77,-91,0,145,182,base*.46);
        terrace(-73,-86,base*.46,139,172,base*.54);
    }
    steps(64,base,76,state?7:4);
    const dx=study?18:31;
    body(-64,-73,base,dx+64,146,H,study?t.lime:red);
    for(let x=-59;x<dx-19;x+=27){
        lattice(x,73,base+32,23,study?67:86,true);
        post(x-2,74,base,H,2.7,true);
    }
    for(let y of [-70,35]){
        for(let u of [1,17])lattice(dx+1,y+u,base+23,15,study?71:96);
    }
    door(dx+2,0,base+2,57,study?116:125,study?'wood':'red');
    if(study){
        // The study has a long sheltered reading verandah, stone
        // grille and a single gilt flush gable kept below the throne hall.
        for(let y of [-73,-36,36,73])post(52,y,base,123,3.94,true);
        for(let y of [-69,36])rails(52,y,base,33,26);
        rails(18,75,base,35,26,true);
        gable(-22,0,base+H+2,55,87,47,'beam',green);
        beam(48,-82,base+109,164);
        hip(44,0,base+135,43,99,34,71,.86,gold);
        plaque(58,0,base+112,'上书房',65,24);
        t.reed(47,77,5,83);
        t.reed(42,-75,5,72);
        return;
    }
    for(let y of [-73,-32,32,73])pillar(53,y,base,H-1,5.8);
    for(let x of [-60,-22,13])pillar(x,79,base,H-1,4.17);
    beam(59,-89,base+H-17,178);
    woodBox(-67,74,base+H-13,125,13,12);
    for(let y of [-85,39])rails(67,y,base,46,25,false,true);
    rails(-70,86,base,138,25,true,true);
    for(let y of [-64,64])lantern(75,y,base+H-21,state?1.16:.88);
    const z=base+H+19;
    roof(-2,0,z,97,113,state?45:62,70,1.1,terraced?green:gold);
    if(state){
        body(-59,-66,z+33,110,132,36,red);
        for(let y=-61;y<=65;y+=9)bar([52,y,z+36],[52,y,z+65],gold[4],3.18);
        beam(47,-76,z+49,152);
        roof(-4,0,z+79,79,104,67,53,.99);
        plaque(70,0,base+134,'乾清宫',81,28);
        for(let s of [-1,1]){
            const y=43*s;
            bar([68,y,base],[97,y,5],'#6c6458',8);
            bar([68,y,base+2],[97,y,6],'#dac9ad',4.9);
            oval(...P(71,y,base+3),5.4,6.2,pale[0],ink,1.35);
        }
    }else if(terraced&&/福府/.test(q.name))plaque(67,0,base+116,'福府',51,24);
}
