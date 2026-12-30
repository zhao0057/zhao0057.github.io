import {brush,shale,trail} from './wash.mjs';

const ink='#243827';
const apricot=['#693c39','#a65150','#d97769','#f4aa8a','#ffdbb0'];
const blush=['#6a4940','#b26b5e','#df8b7e','#f6c1ab','#fff3d7'];
const evergreen=['#192f28','#29493a','#3c6242','#5c8146','#9cad59'];
const green=['#283d29','#385333','#577341','#77904c','#b6c260'];

function canopy(b,palette,t){
    const {c,shape,wash,pen,oval,rand}=b;
    // Lobed outer crown, interlocking shadows and the sunlit shoot tips.
    const [line,shadow,core,light,tip]=palette;
    if(t%2)c.transform(.94,.14,.08,1,0,0);
    shape('M-19 0Q-24-8-15-12L-9-11Q-10-18-3-18L1-17Q9-21 13-14L13-11Q22-12 20-4L18-1Q24 5 17 10L12 10Q7 16 1 11L-3 14Q-9 15-11 11L-16 11Q-24 8-21 2Z',shadow,line,1.55);
    wash('M-20-2Q-20-10-15-11L-8-10Q-9-17-1-16L4-16Q12-19 12-10Q22-12 18-5L14-2 16 3 8 2 4 6-2 3-7 8-10 4-16 4Z',core);
    wash('M-19-4Q-19-11-12-9L-8-9Q-6-17 0-15Q7-18 10-11L6-9 2-10-2-7-8-6-11-2Z M10-5 14-10 19-7 16-5Z',light);
    if(palette===apricot||palette===blush){
        for(let j=0;j<19;++j){
            const a=j*4.14+t,r=(.2+.75*rand(j+t))*15,x=r*Math.cos(a),y=r*Math.sin(a)*.75-4;
            const s=j%3===1?tip:light;
            oval(x,y,j%2?1.8:1.2,1.23,s);
            if(j%3===1){oval(x-1,y-1.3,1,1,tip);oval(x-1.8,y+.39,.92,.95,tip);oval(x-.3,y,.59,.67,'#ab5342')}
        }
    }else {
        pen('M-13-7-10-6-8-9M-4-11 0-14 4-12M13-6 15-8',tip,1.42);
        wash('M-15 7-9 5-11 9 M2 7 8 4 4 9 M9 8 16 5 13 9Z',core);
    }
}
function tree(b,flower,seed){
    const {shape,pen,at,shade}=b;
    const pal=flower?(seed%2?blush:apricot):(seed%2?green:evergreen);
    const group=(x,y,s,n)=>at(x,y,s,canopy,[b,pal,seed+n],n===2);
    shade(6,0,33,8,'#1f2c1fb0');
    group(-19,-39,.82,1);
    group(10,-55,1.04,3);
    shape('M-14 1-5-7-3-18-14-33-26-38-29-46-22-41-14-40-17-53-8-42 1-32 8-42 9-54 17-61 13-47 16-39 30-51 29-43 20-33 10-30 5-21 2-15 6-4 14 0 4-1-1 4-4 1Z',
        '#593b2a','#281e19',1.67);
    pen('M-6-4-1-12-1-21-11-34-21-39M1-26 8-36 13-51M10-33 20-36','#b8824c',1.55);
    pen('M3-3 1-8M-2-14-3-23-10-31M-11-36-13-45','#342419',1.2);
    group(-30,-48,.59+.22*b.rand(seed),2);group(25,-48,.68+.21*b.rand(seed+1),0);
    group(-12,-54,.74+.28*b.rand(seed+4),2);
    if(seed%3)group(seed%2?7:-7,-67,.84+.24*b.rand(seed+2),4);
    if(!(seed%2))group(-2,-42,.72,6);
    if(flower)pen('M12-26 8-35 18-41M-17-27-26-31-32-40M-27-31-31-32','#493026',1.5);
}
export function grass(b,x,y,s=1){
    b.at(x,y,s,()=>{
        b.wash('M-9 0-14-8-6-4-5-12 0-7 4-16 5-6 12-11 9-4 14-4 8 0 3-1-2 2Z','#3d5736');
        b.pen('M-7-2-8-4M-3-2-4-8M0-2 3-9M4-3 9-7','#97aa4e',1.68);
    });
}
function orchard(b){
    const {oval,at,shade,rand,wash,pen}=b;
    shade(0,0,107,42,'#26361bad');
    wash('M-94 1-80-15-46-29 9-32 70-23 90 0 66 19 14 31-34 22-51 23Z',
         b.blend(0,-30,0,31,'#394c26bd','#71813b','#799348c2','#a9ad5c44'));
    trail(b,36,4,132,47);
    pen('M-35-22Q-43-3-23 0T3 1Q17-2 43 6','#ccb77d9c',7);
    for(const [x,y,k,i]of [[-44,-16,.93,11],[-3,-21,1.05,12],[44,-18,.92,15],[71,-4,.72,17]]){
        at(x,y,k,tree,[b,true,i],i%2===1);
    }
    for(let j=0;j<84;++j){
        const x=rand(j)*154-77,y=(rand(j+36)-.46)*38+4;
        oval(x,y,1.22,.74,j%5===1?'#f47956':'#ffdcbc');
    }
    for(const [x,y,k,i]of [[-68,-1,.81,32],[-31,11,1.08,23],[23,23,.81,34]]){
        at(x,y,k,tree,[b,true,i],i%2===1);
    }
    for(const [x,y,k]of [[-71,13,.76],[-47,15,.94],[-14,24,.82],[30,26,.74],[60,7,.89],[74,6,.66]]){
        at(x,y-6,k*.5,canopy,[b,green,x]);
        grass(b,x+10,y+4,.61);
    }
    for(const [x,y,k]of [[-57,16,.72],[-43,21,.52],[11,29,.56],[69,12,.43],[84,9,.56]])shale(b,x,y,k);
}
function ridge(b){
    const {shape,wash,pen,shade,at,rand,oval}=b;
    const shaleGreen=['#384332','#424737','#777361','#929064','#cfc18b'];
    shade(4,-2,86,36,'#2d3b28a4');
    trail(b,47,7,126,44);
    shape('M-77 1-68-21-55-28-41-40-37-56-19-64 1-62 18-47 41-38 53-29 69-21 82-5 75 6 44 16 9 24-31 24Z',b.blend(0,-66,0,20,'#5e7041','#455932','#55513a','#6b783b'),ink,1.45);
    wash('M-62-4-54-23-44-30-43-37-35-50-30-39-33-25-15-28-5-25 0-18-2-6-27-11-33 1Z M25-14 42-23 60-19 78-5 52-9 39 3 25 0Z','#85805d');
    wash('M-41-43-34-56-16-63-5-51 14-54 22-41-3-33-25-34Z M11-20 18-38 44-35 62-25 45-25 35-20 18-22Z','#698441');
    // A stream, coming down the hillside to meet the original riverbank.
    shape('M-13-41-4-34-8-28-7-22 3-16 1-6-14-3-17 6-41 10-47 14-72 16-88 11-82 4-59 3-38 0-36-6-24-9-14-13-17-18-18-24-14-33Z',
        b.blend(-6,-24,-41,14,'#294848','#437e75','#518f83','#259486'),'#425d44',1.33);
    wash('M-14-34-9-29-12-21-7-17-4-10-22-6-24 0-38 6-63 9-78 6-41 2-34-3-11-13-16-19Z','#81bbb0');
    wash('M-61 6-72 3-86-4-100-12-110-12-108 0-97 3-89 11-72 16Z',b.blend(-107,-9,-78,12,'#35978700','#437f73','#2e776d'));
    pen('M-88 11-96 3-102 2M-86-5-79 0-67 2','#736441',1.5);
    pen('M-95-3-87 2-78 8-72 9M-102-6-96-5','#b8d9c5',1.12);
    shale(b,-78,1,.72,false,shaleGreen);shale(b,-88,16,.61,false,shaleGreen);
    grass(b,-72,21,.87);grass(b,-94,9,.54);
    pen('M-13-27-12-20-7-17M-6-11-14-10-16-8M-25-4-28 0-40 5M-58 7-65 7M-47 10-59 12','#daf5d5',1.43);
    for(const [x,y,k]of [[-49,-6,1.4],[-58,1,1],[-23,-17,1.36],[2,-13,.84],[11,3,.89],[-6,9,1.07],[-30,19,1.19],[-55,19,.69],[56,10,.77]])shale(b,x,y,k,false,shaleGreen);
    for(const [x,y,s,j]of [[-42,-25,.81,13],[-20,-37,.79,14],[21,-36,.9,8],[49,-20,.73,5],[63,3,.83,6]]){
        at(x,y,s,tree,[b,false,j],j%2===1);
    }
    for(const [x,y,k]of [[-56,-9,.61],[-20,-23,.49],[33,-3,1.16],[25,7,.84],[76,4,.58],[8,18,.74],[-25,24,.64],[-45,21,.5]]){
        at(x,y-6,k,canopy,[b,x%2?green:evergreen,x]);grass(b,x+10,y+4,.77);
    }
    for(let i=0;i<26;i++){
        const x=rand(i+81)*70-12,y=rand(i)*8+13;
        oval(x,y,1.1,.65,i%2?'#94a957':'#b6ac79');
    }
}
export function thickets(c,id){
    const b=brush(c);
    if(id==='apricot')orchard(b);else ridge(b);
}
