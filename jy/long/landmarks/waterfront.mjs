import {brush,trail,shale} from './wash.mjs';
import {grass} from './thickets.mjs';
const ink='#38251e',oak='#5e3821',coil='#d1ae6f';
// All coordinates in this file are local to the cached waterline. The jetty
// is built out from the bank rather than sitting under a generic pavilion.
function jetty(b,x,y,n,s=1){
    const {shape,wash,pen,oval,at,rand}=b;
    const plank=['#986339','#b4814e','#bc8953','#a77746'];
    at(x,y,Math.abs(s),()=>{
        for(let i=0;i<n;i++){
            const a=i*7.2,pt=(u,v,h=0)=>[a+u+v,(a+u-v)*.5-h];
            const q=[pt(0,-14),pt(0,14),pt(7.4,14),pt(7.4,-14)];
            const p=q.map(t=>t.join(' '));
            shape('M'+p.join(' ')+'Z',plank[i%4],oak,.86);
            pen('M'+pt(1,-12)+' '+pt(1,13),'#ecc486',.9);
            pen('M'+pt(3,-8+rand(i)*8)+' '+pt(3,8+rand(i)*4),'#815129ad',.75);
            for(let v of [-10,10])oval(...pt(4,v),.72,.51,ink);
            wash('M'+p[0]+' '+p[3]+'v4l-7.4-3.7Z','#593622');
        }
        const u=n*7.2;
        shape('M'+(u-14)+' '+(u/2+7)+'l28-14v4l-28 14Z','#71462c',ink,1.15);
        for(const side of [1,-1])for(const i of [0,n-1]){
            const a=i*7.2+side*13+2,j=(i*7.2-side*13)/2;
            shape('M'+(a-2.7)+' '+(j+6)+'v-18h5.4v18l-3 1Z','#84502e',ink,1.2);
            oval(a,j-12,3,1.6,'#deb37b',ink,1.2);
            pen('M'+(a-2.5)+' '+(j-8)+'l5 2m-5 0 5 2',coil,1.25);
        }
    },[],s<0);
}
function ripples(b,x,y,w){
    const {oval,pen,rand}=b;
    for(let i=0;i<18;i++){
        const t=rand(i+8)*w,a=x+t,u=y-.5*t+rand(i+19)*5;
        oval(a,u,1+rand(i)*4,.46,'#133e4177');
        if(i%3===0)pen('M'+(a+1)+' '+(u+2)+'l'+(rand(i)*9+3)+' -1','#9ae0c5',.86);
    }
}
function junk(b){
    const {shape,pen,wash,oval,shade,blend}=b;
    // 飞狐外传（上）2387,2417,2441,2459. A single moored, masted
    // vessel. The bow, cabin, standing rigging and yards share one keel.
    shade(6,-3,85,22,'#132e329c');
    wash('M-98-7-69 18Q1 20 73-42L69-59Z','#10373875');
    ripples(b,-66,17,112);
    trail(b,47,7,134,46);
    jetty(b,-16,-23,11);
    shape('M-96-24-76-23-54-29 25-68 46-80 65-73 61-61 46-43-46 3-81 0Z','#764327',ink,2);
    shape('M-92-17-73-17-41-34 34-72Q55-73 74-91L80-84 68-51Q44-29-14-2L-55 14-82 9Z',blend(-19,-24,0,13,'#965a35','#5d3928','#382a24'),ink,2);
    wash('M-90-13-68-7-57-2-55 13-79 8Z','#794028');
    pen('M-87-7-58 0Q-32 0 12-24L62-55 75-76','#d19951',2.1);
    pen('M-84 0-58 7Q-28 2 23-27L61-49 70-62','#241c1a',1.65);
    pen('M-82 6-56 11Q-11-1 25-24L63-48','#ae7840',1.11);
    shape('M-96-24-70-29Q-26-45 9-64L46-82 73-87 60-68 37-49-32-15-57-5-85-13Z','#d39c5c',ink,1.71);
    for(let j=0;j<11;j++){
        const x=-73+j*9.8,y=-27-j*4.85;
        pen('M'+x+' '+y+'l22 11','#855634',1.07);
    }
    pen('M-91-22-57-8-26-21 53-60 70-82','#f7d388',1.65);
    // Cabin and upper rails nearest the traveller.
    shape('M-54-23-54-40-8-62 19-49 19-33-27-11Z','#633623',ink,1.5);
    wash('M-51-36-30-27-30-14-51-24Z','#98633d');
    for(let i=0;i<5;i++){
        const x=-25+i*8.6,y=-14-i*4.3;
        shape('M'+x+' '+y+'v-13l7-3.5v13Z','#312625',oak,1);
        pen('M'+(x+3)+' '+(y-14)+'v12m-3-5 6-3','#c0884a',.92);
    }
    shape('M-62-41-55-46-12-68 3-66 25-51 17-48-28-27Z','#49352a',ink,1.65);
    wash('M-61-42Q-46-53-38-51L-2-69 21-53-27-30Q-39-48-61-42Z',blend(-37,-49,-26,-30,'#cfa56a','#e3c38b','#ab7a43'));
    for(let i=0;i<6;i++){
        let x=-58+i*8.7,y=-43-i*4.35;
        pen('M'+x+' '+y+'q16-7 29 12','#5a402b',1.41);
    }
    pen('M-59-41-28-28 24-53','#e5b458',1.76);
    pen('M-83-26-82-16M-71-29-70-22M-94-25-71-27-53-34M-84-15-66-8-51-12M23-47 47-60 63-81','#553220',2.75);
    pen('M-94-26-72-28-53-35M-84-16-66-9-51-13M23-48 46-61 63-82','#db9f52',1.12);
    pen('M-79-21Q-47-33 13-109M14-109Q43-69 71-84M6-98-43-41',ink,1.02);
    pen('M13-112 12-48',ink,5.35);pen('M13-112 12-48','#ad6d3c',2.8);
    shape('M13-110Q24-117 39-111L33-107 44-104Q28-103 13-106Z','#bb4525',oak,1.12);
    oval(13,-113,2,2,'#f6c671',ink);
    shape('M-6-100 30-93Q52-79 55-53L-9-61Q3-79-6-100Z',
        blend(-5,-90,45,-65,'#bd9159','#f5daa2','#f2cf8e','#a17142'),ink,1.7);
    pen('M-9-100 33-93M-12-61 57-53',ink,2.25);
    pen('M-4-92 38-85M-3-84 45-77M-4-76 50-69M-6-68 53-61','#70462d',1.25);
    pen('M26-92Q39-77 37-57M15-96Q22-76 18-58','#91654086',1.15);
    pen('M-10-61Q-29-28-28-14M56-53 60-73M-76-5Q-32 32 48 19','#49301f',1.21);
    pen('M-34 15Q-18 19-8 17M-53 17-46 17','#bbebd9',1.46);
}
function ferry(b){
    const {shape,pen,wash,oval,shade,blend,at,rand}=b;
    // 神雕侠侣（四）771. A cart halted at the snowy landing. The ferry
    // is tied up, its short thwarts showing beneath the winter matting.
    shade(-39,6,64,27,'#322e20c9');
    wash('M-103 14Q-79 2-75-8L-69-17-59-20-36-16-22-13-14-5-18 23-41 29-68 26Z',
        blend(-100,12,-15,8,'#ffffff00','#7d8370','#d1d9d3','#dec4a1'));
    wash('M-91 11-76 6-61-4-36-6-30-8-21-6-23 5-48 4-61 16-79 17Z M-65 21-53 13-50 17-29 14-20 19-33 25Z','#dce6e5');
    for(let j=0;j<18;j++){
        const x=rand(j)*74-91,y=19+rand(j+13)*9;
        oval(x,y,1+rand(j+39)*2.23,.94,j%2?'#fff':'#dab479');
    }
    trail(b,-118,49,-49,19);
    for(let i=0;i<14;i++){
        const x=1+rand(i+6)*88,y=17+rand(i+2)*34-x*.23,s=.3+rand(i+3)*.62;
        at(x,y,s,()=>{
            wash('M-12 0-6-4 3-3 10-5 16-1 6 3-3 5Z','#7ea5b7aa');
            wash('M-12-1-6-5 3-4 10-6 16-2 6 1-3 3Z','#dae6ee');
            pen('M-11-1 4-3 10-5','#fff',1);
        });
    }
    wash('M-11 8Q-14 20 18 20L76-12Q97-33 98-47L70-57 2-9Z','#18373977');
    ripples(b,13,22,68);
    shape('M-13-5-3-21 57-51 78-55 96-53 90-29 66-10 13 16-8 14Z',blend(22,-21,42,3,'#a46d3d','#573729','#3e2a24'),ink,1.98);
    pen('M-10 3 11 9 65-18 89-37M-6 10 10 13 60-12 83-27','#c48a4f',1.12);
    shape('M-13-5-2-23 54-52 83-58 96-53 82-34 24-4 9 1Z','#b38253',ink,1.7);
    shape('M-7-7 0-20 55-48 81-54 88-51 78-38 24-7 9-3Z','#422b23',oak,1.3);
    for(let j=0;j<6;j++){
        const x=6+j*11,y=-21-j*5.47;
        pen('M'+x+' '+y+'l20 11','#966344',3.81);
        pen('M'+x+' '+y+'l20 10',coil,1.1);
    }
    shape('M21-29Q19-46 28-50L52-62Q71-71 76-38L47-21Z',blend(36,-51,56,-25,'#e9cea0','#a78961','#926943'),oak,1.56);
    shape('M21-29Q24-49 34-45Q44-40 47-21Z','#443022',ink,1.24);
    for(let j=0;j<4;j++){
        const x=23+j*7,y=-33-j*3.5;
        pen('M'+x+' '+y+'q5-21 19-9l7 17','#694330',1.35);
    }
    wash('M24-45 30-52 51-63Q65-69 69-57L57-55 46-48 34-48Z','#dae3e2');
    pen('M32-52 54-63 60-63','#fbfff7',1.45);
    pen('M-11-5 9 1 25-6 75-32 89-45','#e0b772',1.76);
    pen('M56-23 102 0',ink,3.1);pen('M56-24 102-1','#d1a262',1.46);
    shape('M90-6 106-2 107 5 93-1Z','#ab713a',ink,1.46);
    jetty(b,-1,-11,10,-1.02);
    pen('M14 12Q9 27-40 16M-6-11Q-4 1-17-9','#493223',1.7);
    // Cart, two spoked wheels and a pair of waiting shafts.
    function wheel(){
        oval(0,0,9,11,'#563828',ink,1.84);oval(0,0,6.7,8.3,'#2a241f','#b07941',1);
        for(let j=0;j<8;j++){
            const t=j*Math.PI/4;
            pen('M0 0L'+(7*Math.cos(t))+' '+(8*Math.sin(t)),'#ad7741',1.22);
        }
        oval(0,0,2.9,3.4,'#e2ac62',ink,1.1);
    }
    at(-77,-4,.88,wheel);
    pen('M-77-14-35 6M-64-20-22 0',ink,3.4);
    pen('M-77-14-35 6M-64-20-22 0','#ba8959',1.46);
    shape('M-92-22-76-32-46-19-61-8-89-20Z M-89-20-62-8-62 3-89-9Z M-62-8-46-19-46-8-62 3Z','#8c5730',ink,1.68);
    shape('M-89-21Q-88-43-77-43L-52-33Q-44-31-45-20L-61-9Z',blend(-67,-41,-78,-17,'#d2b674','#855334'),ink,1.5);
    shape('M-61-9Q-60-41-50-33Q-45-29-45-20Z','#472f20',ink,1.6);
    wash('M-86-35Q-82-45-75-43L-53-34-56-32-61-31-68-34-75-33Z','#e2ebee');
    pen('M-87-16-67-7M-87-11-65-1','#bd8450',1.36);
    at(-74,-1,1,wheel);
    // Small weather-beaten wine pennant by the inn side of the pier.
    pen('M-37 7-37-74',ink,4.31);pen('M-38 6-38-74','#ad8150',1.83);
    pen('M-39-74-63-62',ink,3);pen('M-39-75-63-63',coil,1.15);
    shape('M-41-71-58-63-58-30-50-39-41-39Z','#8e2920',ink,1.5);
    wash('M-43-68-56-61-56-39-43-46Z','#efc47e');
    b.c.save();b.c.transform(1,-.47,0,1,-50,-54);
    b.c.fillStyle=ink;b.c.font='bold 13px KaiTi, serif';b.c.textAlign='center';
    b.c.fillText('酒',0,5);b.c.restore();
    oval(-37,-75,2.2,2.2,'#d1ad6b',ink);
    for(const [x,y,s]of [[-83,12,.58],[-91,10,.72],[-84,17,.38]])shale(b,x,y,s,true);
}
function arch(b){
    const {c,shape,wash,pen,shade,blend,rand}=b;
    // 天龙八部 4658,4662–64. The bridge spans the brook which drains
    // into the lake. Garden bamboo and reeds meet the existing shoreline.
    shade(-33,-15,65,23,'#282d23a1');
    wash('M-92 1-70-19-58-47-17-46 40-47 76-32 73-22 40-6 2 10-42 32-87 25Z',blend(-49,-37,-24,26,'#63723b11','#567033','#898a4d','#dab578'));
    wash('M-51-46Q-15-41 10-26T50-23L10-6-17 19-53 13-33-5Z','#373b25');
    wash('M-54-55Q-44-48-39-36L-30-33-7-40 9-30 10-13 40 27 20 33 6 24-2 10-26 9-24-5-38-9-33-25Z',blend(0,-55,0,34,'#4d724e00','#4a9480','#2f7069','#38888100'));
    pen('M-28 16-11 18-4 21 6 19M7 13 19 14M20 25 33 24','#80c2b4',1.25);
    pen('M-47 28-40 31-21 31-12 24M-4 27 9 28M13 35 23 34','#d9f3dd',1.19);
    trail(b,-124,-50,-74,12);
    // Back stalks have squared sections and alternating lanceolate leaves.
    for(let i=0;i<11;i++){
        const x=i<6?-81+6*i:23+i*4.1,y=i<6?5-Math.abs(x+76)*.49:-21-i*.35;
        const h=40+rand(i+12)*22,dx=i%2?-8:6;
        const stem='M'+x+' '+y+'l'+dx+' -'+h;
        pen(stem,'#2c4930',3.34);pen(stem,i%2?'#929447':'#6a8441',1.55);
        for(let j=1;j<6;++j){
            const a=x+dx*j/6,r=y-h*j/6;
            pen('M'+(a-1.4)+' '+r+'h3','#313b24',1);
            if(j<3)continue;
            c.save();c.translate(a,r);c.scale((j+i)%2?.72:-.68,.72);
            wash('M0 0Q-6-10-18-5L-11-4-4-2Q-16-4-19 5L-8 1-3-1Q-11 1-9 8Z',j%2?'#315135':'#45643a');
            pen('M-3-3-13-5','#83914b',1.21);
            c.restore();
        }
    }
    wash('M-54 2Q-35-14-13-6L41-14 66-11 22 4-4 9-28 23Z','#13342ea1');
    pen('M-17 10-9 11-2 8 11 10M18 7 32 5M34 8 46 7','#69a29a',1.46);
    const stone='#303c40';
    c.save();c.transform(1,-.36,0,1,11,4);
    shape('M-86-14Q-73-29-57-44Q-18-68 23-45L46-26 47-6 18-3Q7-36-17-36T-58-5Z','#465553',stone,1.5);
    shape('M-72 0Q-55-40-16-42T64-13L67 2 32 4Q29-33-7-30T-40 4L-72 5Z',blend(-11,-43,0,4,'#8a9893','#658183','#495e63'),stone,1.83);
    shape('M-72 1-89-9-82-19Q-76-28-58-43Q-25-67 22-46Q35-41 47-27L64-13Q50-16 39-23Q9-46-20-36T-72 1Z',
        blend(-7,-50,-4,-3,'#d2cdb2','#bdb69a','#93896e'),stone,1.31);
    // Flagstones and hand-cut arch joints.
    for(let j=0;j<=17;j++){
        const x=-69+j*7.7,y=(x+6)**2*.008-38;
        pen('M'+x+' '+y+'l-14-10','#665d4baa',.89);
    }
    const arc=(x,y,w,h,t)=>[x+Math.cos(t)*w,y-Math.sin(t)*h];
    for(let j=0;j<15;j++){
        const t=j*Math.PI/15,u=(j+1)*Math.PI/15;
        const q=[arc(-5,4,37,34,t),arc(-5,4,37,34,u),arc(-5,4,44,40,u),arc(-5,4,44,40,t)];
        shape('M'+q.join(' ')+'Z',j%3===0?'#a7b3aa':'#8da29d','#475d5e',.85);
    }
    for(let side=0;side<2;side++){
        c.save();
        if(!side)c.translate(-16,-10);
        pen('M-72-4Q-10-72 60-17',stone,5.3);
        pen('M-72-5Q-10-73 60-18','#d3d3b7',3);
        pen('M-72-14Q-10-82 60-27',stone,4.11);
        pen('M-72-15Q-10-83 60-28','#c3c5b2',2.28);
        for(let i=0;i<=8;i++){
            const x=-72+124*i/8+8*(i/8)**2,y=-5-136*i/8+123*(i/8)**2;
            pen('M'+x+' '+y+'v-13',stone,5.04);
            pen('M'+x+' '+y+'v-13','#a6b6b2',3.33);
            b.oval(x,y-13,2.9,2.21,'#d9d3b7',stone,.82);
        }
        c.restore();
    }
    c.restore();
    const riverstone=['#47544a','#45514c','#5e695a','#94a077','#cec19e'];
    for(const [x,y,s]of [[-68,25,.97],[-56,27,.81],[-46,25,.57],[-74,19,.72],[52,-2,.93],[73,-14,1.01],[66,-6,.7],[81,-10,.55]])shale(b,x,y,s,false,riverstone);
    for(const [x,y,s]of [[-87,18,.86],[-74,25,.5],[-58,28,.92],[-45,30,.68],[55,-1,1.04],[79,-8,.89]])grass(b,x,y,s);
}

export function waterfront(c,id){
    const b=brush(c);
    if(id==='yijia')junk(b);
    if(id==='fengling')ferry(b);
    if(id==='xiaojing')arch(b);
}
