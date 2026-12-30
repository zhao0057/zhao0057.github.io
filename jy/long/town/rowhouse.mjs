// A lane is assembled from several plans. The workshop is deep, the
// garden house is set back, and the alley dwelling turns its gable out.
import {fade} from './finish.mjs';
import {shade} from '../art/cast.mjs';

export function residence(t,type){
    const {q,P,c,box,body,bar,post,poly,line,oval,r,steps,ground,teak,ink,stoneBase,masonry,grille,door,roundel,
        hip,gable,rails,lattice,reed,cap,gray,green,brown,blue,timber,lime,wattle,slate,stone,variant:v}=t;
    const river=t.river,snow=t.snow,wheel=type==='mill';
    const winter=type==='hearth'||type==='snow',battlement=type==='garrison',brick=type==='hutong'||battlement;
    const porch=type==='balcony'||type==='silk',paper=type==='silk',flush=type==='terrace'||type==='annex',
          farm=type==='farm'||type==='thatched',reeded=type==='thatched',mill=type==='workshop',
          adobe=type==='adobe',side=type==='annex'||type==='hearth'||type==='workshop'||type==='garrison';
    const tile=snow?t.frost:battlement?blue:river?([gray,green,gray][v%3]):farm||mill?brown:v%2?gray:blue;
    const cx=side?-27:porch?-11:brick?-29:flush?-16:farm?-25:-15;
    const w=side?43:porch?52:brick?50:flush?59:farm?44:54;
    const d=side?73:porch?67:brick?78:flush?69:farm?59:70;
    const xf=cx+w,base=snow?16:mill?7:10,H=porch?119:winter?143:brick?141:farm?118:133;
    const wall=adobe?['#d2a366','#d2ad77','#a46d48']:winter||mill?timber:brick?slate:farm?wattle:lime;
    const z=base+H;
    const name=q.name||'';
    const chimney=type==='hearth'||type==='terrace'||type==='farm';
    const light=paper||winter;
    const work=v%3;
    function flower(x,y,z,h){
        box(x-12,y-13,z,23,25,9,'#978365','#8d6a4d','#664f3d');
        reed(x,y,z+10,h,true);
    }
    function jar(x,y,z,k=1){
        const [u,v]=P(x,y,z);shade(c,u,v,k*21,k*10,.49);
        c.save();c.translate(u,v);c.scale(k,k);
        const patina=fade(c,-13,0,17,0,'#392621','#5d4531','#977344','#584235');
        poly([[-8,1],[-15,-11],[-18,-29],[-14,-36],[14,-36],[18,-29],[15,-11],[8,1]],patina,ink,1.67);
        oval(0,-35,16,7,'#97754c',ink,2);
        oval(0,-35,14,5.2,'#323c3a',teak,1.73);
        line([-7,-35],[-1,-33],'#acc2b0',.9);
        line([-16,-24],[-10,-22],t.sun,1.31);c.restore();
    }
    function fence(x,y,d,side=false){
        const pt=t.face(x,y,0,side);
        for(let u=0;u<d;u+=8){
            line(pt(u,0),pt(u+1,27+3*r()),ink,4.4);
            line(pt(u,0),pt(u+1,27+3*r()),'#9c7443',2.85);
        }
        for(let h of [7,21]){
            line(pt(-1,h),pt(d,h),teak,4);
            line(pt(-1,h+1),pt(d,h+1),'#c5a767',1.26);
        }
    }
    function linens(){
        for(let y of [-61,61]){
            const pt=t.face(59,y-20,z+58);
            const fabric=fade(c,...pt(0,0),...pt(35,0),'#632833','#bf5542','#933236','#cf8052','#743532');
            poly([pt(4,0),pt(36,0),pt(34,-41),pt(17,-44),pt(5,-40)],fabric,ink,1.45);
            for(let j=0;j<3;j++)line(pt(8+j*11,-2),pt(10+j*11,-41),'#f3bd7763',1.26);
            line(pt(6,-37),pt(34,-39),'#e8bb77',1.2);
        }
    }
    if(!farm)ground(-83,-85,side?146:brick?160:149,170,4);
    else shade(c,4,5,174,66,.54);
    stoneBase(cx-w-4,-d-5,w*2+10,2*d+10,base);
    if(brick)masonry(cx-w,-d,base,w*2,d*2,H,wall,8.67);
    else body(cx-w,-d,base,w*2,d*2,H,wall);
    if(winter||mill)for(let i=base+9;i<z;i+=10){
        bar([cx-w,d,i],[xf,d,i],'#452b26',1.7);
        bar([cx-w,d,i+1.5],[xf,d,i+1.5],'#c68b56',1.2);
        bar([xf,-d,i],[xf,d,i],teak,1.9);
    }
    if(adobe){
        for(let j=-d+8;j<d;j+=13){
            const h=31+r()*69;
            bar([xf,j,h],[xf,j+3,h+7],'#a3744e77',.9);
        }
    }
    for(let u of [-d+2,-29,29,d-2])post(xf+1,u,base,H,brick?3.96:3.3,paper);
    if(!adobe)for(let x of [cx-w+2,xf-2])post(x,d+1,base,H,3.09);
    if(flush||paper||farm)roundel(cx,d+1,base+H*.52,Math.min(w*.51,21),true);
    else if(brick||adobe)for(let i of [-30,10])grille(cx+i,d+1,base+62,18,34,true);
    else for(let j=0;j<2;j++)lattice(cx-w+10+j*(w-4),d+1,base+33,w-17,60,true);
    for(let y of [-d+8,34]){
        const span=d-41;
        if(battlement)grille(xf,y,base+50,span,33);
        else lattice(xf+1,y,base+(farm?43:38),span,farm?36:55);
    }
    door(xf+2,0,base+1,50,Math.min(H-15,108),!q.key||mill||brick?'timber':'open');
    // The stove flue, snow cap or high fire walls break the skyline.
    if(chimney){
        const x=cx-w+10,y=-d+20;
        masonry(x,y,z-16,21,20,95,stone,8);
        box(x-2,y-2,z+76,25,24,5,...stone);
        box(x+2,y+1,z+81,17,17,1,ink,ink,ink);
        if(snow)bar([x-1,y+21,z+82],[x+21,y+21,z+82],'#f3f4ec',4.31);
    }
    if(adobe){
        box(cx-w-4,-d-3,z,w*2+9,2*d+7,9,...wall);
        for(const side of [false,true]){
            const len=side?w*2:d*2;
            const x=side?cx-w:xf-3,y=side?d-4:-d;
            for(let j=0;j<len;j+=18)box(x+(side?j:0),y+(side?0:j),z+8,side?10:7,side?7:10,12,...wall);
        }
        for(let y of [-67,-32,32,67])post(68,y,base,119,3);
        const sail=[P(xf,-73,144),P(xf,73,144),P(74,74,127),P(74,-74,127)];
        poly(sail,'#b47843',ink);
        for(let i=-70;i<=69;i+=14)bar([xf,i,145],[74,i,127],'#f6cd8b',1.8);
    }else if(reeded){
        const pt=t.face(cx,d+12,z,true),W=w+15,D=d+13;
        poly([pt(-W,0),pt(0,62),pt(W,0)],fade(c,...pt(0,62),...pt(0,0),'#4b3927','#745134','#b18d53'),ink,2.24);
        for(let j=-W+8;j<W;j+=5.9){
            const h=58*(1-Math.abs(j/W));
            line(pt(j,3),pt(j,h),'#c8a97772',1.21);
        }
        for(const s of [-1,1]){
            line(pt(s*W,1),pt(0,61),ink,5.2);
            line(pt(s*W,3),pt(0,61),'#9c7046',2.5);
            line(pt(s*W*.55,1),pt(0,30),teak,4);
        }
        line(pt(0,1),pt(0,58),teak,5.6);
        line(pt(-W,0),pt(W,0),ink,5);line(pt(-W,1),pt(W,1),'#a47e50',2.2);
        for(let v=0;v<4;v++){
            const x=cx+v*W/4,k=z+62-v*14;
            poly([P(x,-D,k),P(x,D,k),P(x+W*.29,D,k-19),P(x+W*.29,-D,k-19)],v%2?'#b1884b':'#cca763',teak,1.39);
            for(let y=-D;y<D;y+=1.83)bar([x,y,k],[x+W*.28+3*r(),y+1,k-16-r()*7],r()>.5?'#e3c27e':'#77563687',1.34);
        }
        for(let y of [-D+9,-D*.34,D*.34,D-9])bar([cx,y,z+63],[cx+W,y,z+2],teak,3.18);
        bar([cx,-D-3,z+63],[cx,D+3,z+63],ink,6);
        bar([cx,-D-3,z+63],[cx,D+3,z+63],'#b3834a',3.57);
    }else if(porch){
        box(cx-w-4,-77,z,w*2+26,154,10,...timber);
        body(cx-w+1,-d+5,z+10,2*w-17,2*d-10,80,paper?lime:timber);
        for(let u of [-58,-17,22])lattice(xf-15,u,z+21,33,47);
        for(let u of [-50,-9])lattice(u,d-4,z+21,36,47,true);
        for(let u of [-68,-22,22,68])post(xf+12,u,z+8,78,3.51,paper);
        if(paper)linens();
        rails(xf+17,-76,z+9,152,25);rails(cx-w-4,77,z+9,2*w+23,25,true);
        gable(cx+6,0,z+88,w+24,d+21,paper?54:60,paper||river?'horse':'beam',tile);
        t.lantern(xf+21,53,z-5,.84);
    }else if(battlement||wantsHip(t,type)){
        hip(cx,0,z+8,w+16,d+18,50,d-27,.96,tile);
    }else{
        gable(cx,0,z+4,w+11,d+11,48+w*.12,river&&!farm&&!mill?'horse':brick||flush?'end':'beam',tile);
    }
    // Side wings and railings are closer to the observer than the
    // main stair on the centre line. Paint them in that same order.
    steps(brick&&!side?73:xf+6,brick?8:base,54,brick?3:4);
    if(side){
        // A short wing at right angles. The guest entrance stays on the
        // original centre line; the wing uses a shutter or a narrow vent.
        const Y=58,L=60;
        stoneBase(xf,Y-19,L,41,9);
        body(xf,Y-18,9,L,38,89,brick?slate:wall);
        if(brick)grille(xf+13,Y+21,33,36,34,true);
        else lattice(xf+9,Y+21,35,42,41,true);
        for(let x of [xf+4,xf+L-4])post(x,Y+20,9,90,2.9);
        if(mill)roundel(xf+L,Y,51,12);
        hip(xf+29,Y,105,40,36,29,18,.72,tile);
        if(battlement)t.standard(xf+46,-70,9,133);
        if(!battlement&&(mill||winter))jar(xf+31,-61,base,.92);
    }else if(brick){
        for(let y of [-81,33]){
            masonry(60,y,4,13,48,71,stone,9.2);
            cap(66,y,75,48);roundel(73,y+23,44,14);
        }
        masonry(xf,69,4,58,12,71,slate,9.2);cap(xf,78,75,58,true);
        for(let y of [-32,32])post(68,y,7,111,4.3,true);
        box(55,-33,115,21,66,10,...timber);
        hip(63,0,131,32,47,26,32,.81,gray);
        if(!q.key)door(68,0,6,53,105,'red');
        t.lantern(76,-36,110,.81);
    }else if(farm){
        fence(xf+3,d+4,55,true);fence(xf+57,33,d-27);
        jar(xf+18,-d+2,1,.94);
        if(work!==2)reed(xf+29,d-11,0,65,!!work);
        if(/店|酒|茶/.test(name)){
            t.lantern(xf+13,-53,111,.95);
            box(xf+11,31,1,31,24,36,...timber);jar(xf+21,43,37,.56);
        }
    }else if(flush){
        for(let y of [-63,-27,27,63])post(69,y,9,118,3.18);
        hip(xf+14,0,134,28,82,27,67,.74,gray);
        rails(69,-63,9,36,22);
        rails(69,27,9,36,22);
    }
    if(light||paper)t.lantern(xf+10,-39,base+H-14,.77);
    if(snow){
        for(let k=0;k<6;k++){
            const [u,y]=P(58+15*r(),(k%2?1:-1)*(37+39*r()),6);
            oval(u,y,8+12*r(),3+4*r(),'#e1eceb','#899a9d',1.09);
        }
    }else if(!farm&&!adobe){
        if(!side&&(paper||flush||work===1))flower(54,74,4,55);
        if(!side&&!paper&&!brick&&!wheel&&work===0)jar(54,-68,4,.96);
        if(!brick&&!paper&&!wheel&&work===2)reed(43,73,4,68);
        if(brick)reed(36,70,4,95);
    }
    if(wheel)waterWheel(t,cx,d);
}
const wantsHip=(t,kind)=>kind==='snow'||kind==='cloister'||kind==='hall'||kind==='gallery';

// A water-driven rice mill on the Wuxi creek. Both rims run in the
// x/z plane, with the lower paddles over the adjacent stream cell.
function waterWheel(t,cx,y){
    const {c,ink,P,line,bar,poly,oval}=t;
    const pt=(a,b,k)=>P(cx+48*k*Math.cos(a),b,45+48*k*Math.sin(a));
    function rim(b){
        for(let m=0;m<6;m++){
            const a=m*Math.PI/6;
            line(pt(a,b,1),pt(a+Math.PI,b,1),ink,5.1);
            line(pt(a,b,1),pt(a+Math.PI,b,1),'#b27840',2.91);
        }
        const arc=Array.from({length:49},(_,i)=>pt(i*Math.PI/24,b,1));
        poly(arc,null,ink,7);poly(arc,null,'#895138',4.58);
        poly(arc.map(p=>[p[0]-.8,p[1]-1]),null,'#dfae71',1.38);
    }
    rim(y+13);
    for(let j=0;j<16;j++){
        const a=j*Math.PI/8;
        poly([pt(a,y+11,.92),pt(a,y+11,1.19),pt(a,y+46,1.19),pt(a,y+46,.92)],
            j>8?'#664733':'#986135',ink,1.4);
        line(pt(a,y+11,1.18),pt(a,y+45,1.18),'#cca068',1.4);
    }
    rim(y+43);
    for(let n=0;n<12;n++)oval(...pt(n*Math.PI/6,y+43,1),1.6,1.6,'#d8b483',ink,.75);
    bar([cx,y+30,45],[cx,y+54,45],ink,12);
    bar([cx,y+30,45],[cx,y+54,45],'#775233',8);
    for(let s of [-1,1]){
        bar([cx+s*26,y+51,0],[cx,y+51,45],ink,7);
        bar([cx+s*26,y+51,0],[cx,y+51,45],'#a36f43',4.1);
    }
    oval(...P(cx,y+54,45),6.7,7.2,'#b78850',ink,1.85);
    oval(...P(cx,y+54,45),3,3.2,'#342829',ink,.9);
    for(let i=0;i<5;i++){
        const u=cx-30+16*i;
        bar([u,y+44+i%2*3,0],[u+11,y+43+i%2*3,0],'#a3d7c499',2);
    }
}
