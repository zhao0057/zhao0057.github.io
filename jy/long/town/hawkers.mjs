// Stalls are a single-cell piece. No tutorial labels, invented shop
// names or vendors; baskets, cloth lengths and bowls set the scale.
import {fade} from './finish.mjs';
import {shade} from '../art/cast.mjs';
export function hawker(t){
    const {q,P,c,box,bar,line,poly,oval,ink,teak,sun,post,r,variant:v}=t;
    const produce=v===0||v===3||v===6,tea=v===2||v===7,pots=v===5||v===8;
    const mask=t.arch==='maskstall';
    const canopy=!!q.key||[0,1,2,5,6].includes(v);
    const frame=canopy||!pots&&!produce;
    const red=['#6e3027','#af5038','#d99e5c'],jade=['#25443d','#41705e','#aaad77'],blue=['#303543','#465878','#81939f'];
    const cloth=[jade,red,blue,red,blue,jade,blue,red,red][v];
    shade(c,9,4,79,26,.5);
    function bowl(x,y,z,k,stuff){
        const [u,v]=P(x,y,z);shade(c,u,v,16*k,7*k,.51);
        c.save();c.translate(u,v);c.scale(k,k);
        poly([[-13,-13],[-9,-2],[-4,1],[5,1],[10,-2],[13,-13]],'#bf8747',ink,1.42);
        for(let j=0;j<2;j++)line([-10-j,-4-j*4],[10+j,-4-j*4],'#71482d',1.46);
        oval(0,-12,13,6,'#563021',ink,1.34);
        if(stuff){
            const palette=[['#a94731','#ed973e','#debb5d'],['#45612e','#7f9f53','#aec169'],['#bb7c3c','#e2ac4a','#eecb75']][stuff-1];
            for(let i=0;i<9;i++){
                const angle=i*2.37,a=Math.cos(angle)*(i/1.07),b=-17+Math.sin(angle)*4+i*.45;
                oval(a,b,4.1,4.2,palette[i%3],'#493125',.87);
                oval(a+1,b-1.5,1.2,.99,'#fbdca7a6');
            }
        }
        poly([[-13,-12],[-9,-8],[-1,-6],[9,-8],[13,-12]],null,'#e6b764',1.7);
        c.restore();
    }
    function crock(x,y,z,k,material,leaf=false){
        const [u,v]=P(x,y,z);shade(c,u,v,13*k,6*k,.43);
        c.save();c.translate(u,v);c.scale(k,k);
        const f=fade(c,-12,0,13,0,...material);
        poly([[0,1],[-7,0],[-12,-13],[-11,-21],[-6,-26],[-6,-32],[6,-32],[6,-26],[11,-21],[12,-14],[7,0]],f,ink,1.39);
        oval(0,-32,7.5,3.7,ink,teak,1.31);
        oval(0,-33,6.4,2.7,'#3c2a24',material[2],1.36);
        if(leaf){
            for(let k=0;k<6;k++){
                const x=(k-2)*5,y=-44-12*r();
                line([0,-32],[x,y],'#30462d',1.5);
                oval(x,y,4,5,k%2?'#7d9245':'#587442','#394a2a',1.02);
            }
        }else{
            line([-11,-19],[11,-19],sun,1.01);
            line([-11,-15],[11,-15],ink,1.7);
            line([-5,-22],[-7,-18],'#ffe1aa9d',2.25);
        }
        c.restore();
    }
    const y=38;
    for(let x of [-15,17])for(let j of [-y,y])post(x,j,0,40,2.4);
    if(!produce){
        box(-19,-39,6,37,79,30,'#bb8548','#824926','#613823',ink,1.59);
        for(let u of [-36,-17,2,21])box(18,u,9,2,17,23,'#b27541','#985b31','#502e1d');
    }
    box(-23,-43,36,47,86,5,'#cc9457','#996336','#73432b',ink,1.76);
    for(let j=-33;j<43;j+=9.8)bar([-21,j,41],[24,j,41],'#75432899',1.1);
    if(frame){
        for(let j of [-40,40])post(-18,j,40,68,2.25);
        bar([-17,-42,106],[-17,42,106],ink,4);
        bar([-17,-42,107],[-17,42,107],sun,1.6);
    }
    if(mask){
        for(const y of [-29,-10,10,29]){
            const [x,z]=P(19,y,64);
            oval(x,z,7.8,12,y%2?'#e1c193':'#b54330',ink,1.73);
            for(const j of [-1,1]){
                line([x+j,z-2],[x+6*j,z-6],ink,2);
                line([x+j,z+2],[x+4*j,z+1],sun,1.68);
            }
            line([x-2,z+6],[x+2,z+6],ink,2.12);
        }
    }else if(produce){
        for(let j=0;j<3;j++)bowl(7,-26+j*26,42,.99,1+(j+v)%3);
        bowl(21,48,1,1.31,2);
    }else if(tea){
        for(let j=0;j<4;j++)bowl(12,-25+j*17,42,.55);
        crock(-12,26,41,.78,jade);
        if(!canopy)crock(-10,-11,41,.88,blue,true);
    }else if(pots){
        crock(-10,-26,42,.94,blue);
        crock(6,-6,42,.73,red);
        crock(11,21,42,.9,jade,!canopy);
        crock(23,43,1,1.23,red);
        crock(33,21,1,.88,blue);
    }else{
        for(let j=0;j<4;j++){
            const y=-32+j*17,h=j===2?54:48;
            for(let z=41;z<h;z+=5){
                const k=[red,blue,jade,['#963926','#c5853f','#f3c767']][(j+z+v)%4];
                box(-9,y,z,32,16,5,k[2],k[1],k[0],ink,1);
            }
        }
        for(let j of [-23,2,24]){
            const k=j<0?blue:j>20?jade:red;
            const pt=t.face(-17,j,103);
            poly([pt(-8,0),pt(8,0),pt(8,-32),pt(-8,-32)],k[1],ink,1.23);
            for(let i of [-3,-26,-29])line(pt(-7,i),pt(7,i),k[2],1.15);
        }
    }
    if(canopy){
        const z=v%2?96:92;
        for(let j of [-40,40])post(26,j,40,z-40,1.91);
        for(let i=0;i<7;i++){
            const y=-48+i*14;
            const k=fade(c,...P(-27,y,111),...P(31,y,z),cloth[0],cloth[1],cloth[2],cloth[1]);
            poly([P(-27,y,111),P(3,y,z+3),P(34,y,z),P(34,y+14,z),P(3,y+14,z+3),P(-27,y+14,111)],k,cloth[0],1.1);
            poly([P(34,y,z),P(34,y+14,z),P(34,y+14,z-8),P(34,y+7,z-11),P(34,y,z-8)],cloth[1],ink,.86);
            bar([34,y,z-6],[34,y+14,z-6],sun,1.45);
        }
        bar([34,-48,z],[34,50,z],ink,2.47);
        if((v%2)&&!mask)t.lantern(34,43,z-9,.57);
    }
}
