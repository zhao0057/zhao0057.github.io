// Chapter-specific subjects for the opening locations outside the three cities.
import {makeCanvas,shade} from '../art/cast.mjs';
import {brush,iso as P,walnut,brick,wrought} from './ink.mjs';
import {random} from './terrain.mjs';

const names=new Set(['irondoor','breach','chain','metalbox','darts','hooves','washbasin','commandflag','fault','axes','carving','swordhilt','buns','biscuit','blossom','sheath','lampstand']);
export function subjectArt(q){
    const k=q.kind;
    if(!names.has(k))return null;
    const w=310,h=285,foot=212,res=1.85,r=random(q.seed);
    const img=makeCanvas(w*res,h*res),c=img.getContext('2d');
    c.setTransform(res*(q.flip?-1:1),0,0,res,w*.5*res,foot*res);
    const {ink,oval,poly,line,rod,box,grad}=brush(c);
    const gold='#e5b345',brass='#946025',iron='#30393e',wine='#813225';
    function table(a,b,l){
        shade(c,8,3,73,30,.55);
        for(const x of [-a+2,a-6])for(const y of [-b+2,b-6])box(x,y,0,5,5,l,walnut);
        box(-a,-b,l-4,2*a,2*b,4,walnut);
    }
    function biscuit(x,y){
        oval(x,y,10,6,'#9d5424',ink,1.14);
        oval(x,y-2,10,5.4,'#edbc64','#b77633',1.3);
        for(let j=0;j<12;j++)oval(x+r()*14-7,y-4+r()*4.5,1.34,.64,j%2?'#d68a36':'#ffdf8e',null,0,r());
    }
    if(k==='irondoor'||k==='breach'){
        const gate=k==='irondoor';
        const a=gate?54:39;
        shade(c,7,1,91,27,.48,-.42);
        box(-8,-a,1,12,2*a,gate?131:83,wrought,ink,2.56);
        if(gate){
            for(let i=-48;i<49;i+=8)rod([4,i,6],[4,i,126],'#172129',1.62);
            for(const z of [7,31,96,123]){
                box(4,-53,z,4,106,6,wrought);
                for(let j=-47;j<51;j+=12)oval(...P(8,j,z+3),2,2,'#b7b1a2',iron);
            }
            box(7,-3,3,4,6,119,wrought);
            for(const y of [-12,12]){
                const [x,z]=P(7,y,68);
                oval(x,z,9,14,'#99502c',ink,1.72);
                oval(x,z,6,8,null,gold,2.2);
            }
        }else{
            poly([P(5,-23,0),P(5,-23,33),P(5,-14,42),P(5,13,42),P(5,23,33),P(5,23,0)],'#121515',iron,3);
            for(let j=-33;j<33;j+=13)rod([5,j,49],[5,j,74],iron,3.64);
        }
    }else if(k==='chain'){
        shade(c,5,1,56,15,.34);
        for(let j=0;j<19;j++){
            const x=-38+j*4.1,y=10*Math.sin(j*.45);
            oval(x,y,5.21,j%2?2.89:1.76,null,ink,3.5,Math.cos(j*.45)*.65);
            oval(x,y,5,j%2?2.7:1.6,null,'#7c878c',1.55,Math.cos(j*.45)*.65);
        }
    }else if(k==='metalbox'){
        shade(c,3,1,56,25,.52);
        box(-15,-26,1,30,52,18,wrought);
        box(-17,-27,19,34,54,5,['#8d969a','#475762','#293136']);
        for(const y of [-19,19]){
            rod([-16,y,25],[16,y,25],'#1b252c',4.45);
            rod([16,y,24],[16,y,3],'#1b252c',4.45);
        }
        box(17,-5,11,4,10,9,[gold,brass,'#795020']);
    }else if(k==='darts'){
        for(let n=0;n<3;n++){
            const x=n*17-19,y=Math.sin(n*4)*12;
            oval(x+9,y,17,3,'#161b1c5c');
            poly([[x,y],[x-5,y-23],[x+1,y-19]],'#c6c4bb',iron,1.5);
            line([x-4,y-21],[x-2,y-17],'#e2c97e',2);
        }
    }else if(k==='hooves'){
        for(let j=-3;j<=3;j++){
            const x=j*15,y=j*7+(j%2===0?6:-6);
            c.beginPath();c.ellipse(x,y,5,2.6,.2,1.24,6.31);
            c.strokeStyle='#57372199';c.lineWidth=2.1;c.stroke();
        }
    }else if(k==='washbasin'){
        table(24,29,37);
        const gilded=grad([-28,-44],[26,-38],'#82521e','#f3bc44','#ffeb9c','#db9229','#875525');
        oval(0,-42,24,12,brass,ink,1.44);
        for(let i=0;i<9;i++)oval(0,-43-i,24+i*.51,12+i*.18,gilded);
        oval(0,-54,31,14,'#f8ca55',ink,2);oval(0,-54,27,11.7,brass,ink,1.15);
        oval(0,-53,24,9.7,grad([-14,-62],[13,-44],'#6d938a','#b9d8ba','#eee2a0'));
        line([-9,-55],[12,-55],'#f8f0ce',1.4);
    }else if(k==='commandflag'){
        shade(c,6,1,31,9,.34);
        line([0,0],[0,-102],ink,5);line([0,0],[0,-102],'#ab6935',2.5);
        poly([[0,-93],[53,-72],[0,-51]],'#dca039',wine,2.1);
        poly([[4,-87],[42,-72],[4,-57]],null,'#9e3925',1.86);
        for(let j=0;j<5;j++)line([8,-80+j*5],[22,-71+j*.62],wine,1.23);
    }else if(k==='fault'||k==='carving'||k==='swordhilt'){
        shade(c,0,4,135,55,.51);
        const grey=['#747269','#574f48','#8d8678','#3d3935'];
        for(let j=0;j<10;j++){
            const x=-74+j*15,y=-98-r()*33+Math.abs(x)*.34;
            poly([[x-15,5],[x-24,y+20],[x+7,y-4],[x+24,y+14],[x+29,-3]],grey[j%4],ink,1.67);
        }
        poly([[-75,-11],[-83,-57],[-62,-107],[-19,-125],[41,-99],[79,-48],[54,-6],[-22,18]],grad([-28,-91],[42,-11],'#887f70','#584e49','#423e36'),ink,2.3);
        for(let j=0;j<136;j++){
            const x=r()*100-50,y=-r()*84-11;
            line([x,y],[x+3+r()*9,y+5],j%3?'#160c0d24':'#fff4cb20',1.47);
        }
        if(k==='fault'){
            poly([[-19,11],[-28,-57],[-12,-87],[8,-93],[14,-46],[36,-5]],'#141c20',ink,2.1);
            line([-9,-87],[-11,-111],'#362f2b',3.05);
        }else if(k==='carving'){
            for(let i=-2;i<=2;i++){
                const x=i*17;
                for(let j=0;j<13;j++){
                    const y=-81+r()*56;
                    line([x,y],[x+r()*9+2,y+r()*6-3],'#d1c29b80',1.57);
                }
            }
        }else{
            line([12,-56],[-42,-16],ink,8);line([12,-56],[-42,-16],gold,5);
            line([-17,-49],[2,-24],ink,8);line([-17,-49],[2,-24],gold,5);
            line([-15,-35],[-37,-20],wine,5);
        }
    }else if(k==='axes'){
        shade(c,4,4,68,26,.55);
        for(const m of [-1,1]){
            line([m*38,21],[-m*32,-14],ink,7);line([m*38,21],[-m*32,-14],'#885732',3.85);
            const x=m*30,y=-14;
            poly([[x-4,y+5],[x-5,y-6],[x+m*14,y-13],[x+m*20,y+5],[x+m*17,y+12]],'#707c78',ink,1.43);
            line([x+m*14,y-13],[x+m*20,y+5],'#c1cabb',2.1);
        }
    }else if(k==='buns'||k==='biscuit'){
        if(k==='buns'){
            table(21,26,32);
            for(let j=0;j<4;j++)biscuit(...P(-6+j%2*14,-12+Math.floor(j/2)*18,34));
            for(let j=0;j<2;j++)line([-21,-24],[16,-47+j*7],ink,3.2);
        }else biscuit(0,-4);
    }else if(k==='blossom'){
        for(let j=-3;j<=3;j++)line([j*4,0],[j*7,-r()*31-3],'#4b773f',4.4);
        for(let j=-1;j<=1;j++){
            const x=j*17,y=-24-r()*10;
            line([j*5,1],[x,y],'#6b9845',2.13);
            for(let i=0;i<6;i++)oval(x+Math.cos(i)*4,y+Math.sin(i)*4,5,3.6,'#f0eee0','#8f9d79',.7,i);
            oval(x,y,3.3,2.7,'#dfb54d');
        }
    }else if(k==='sheath'){
        table(15,38,26);
        rod([0,-32,28],[0,32,28],ink,8.7);
        rod([0,-32,28],[0,32,28],'#3d7460',5.7);
        rod([-9,13,29],[9,13,29],gold,4);
    }else{
        box(-9,-9,0,18,18,4,walnut);
        line([0,0],[0,-55],ink,5.6);oval(0,-52,12,5,'#af7637',ink,2);
        shade(c,2,-64,42,51,.58,0,'242,145,43');
        oval(0,-62,4,9,'#ffe485');
    }
    return {img,w,h,foot};
}
