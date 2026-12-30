// Thin landmarks remain distinct from the things picked up in the original
// inventory. These drawings have no item id or state-changing input handler.
import {makeCanvas,shade} from '../art/cast.mjs';
import {brush,iso as P,brick,walnut,wrought} from './ink.mjs';
import {random} from './terrain.mjs';

const known=new Set(('shields jadebed blades parchment yellowroses ironbed swordtomb mossfoot '+
    'blueherb glassrock redflower paperfold emptycliff bamboobook grave').split(' '));
export function relic(q){
    const k=q.kind;
    if(!known.has(k))return null;
    const w=347,h=334,foot=246,res=1.82;
    const img=makeCanvas(w*res,h*res),c=img.getContext('2d');
    c.setTransform(res*(q.flip?-1:1),0,0,res,w*res*.5,foot*res);
    const r=random(q.seed),{ink,line,oval,poly,grad,box,rod}=brush(c);
    if(k==='shields'){
        shade(c,13,3,122,37,.54,-.42);
        for(let i=-2;i<3;i++){
            const x=i*31,y=-i*15.5;
            line([x-20,y-6],[x-40,y-92],ink,5);
            line([x-18,y-6],[x-39,y-92],'#95583a',2.7);
            poly([[x-40,y-85],[x-46,y-96],[x-45,y-113],[x-36,y-96]],'#a1b0ac',ink,1.25);
            oval(x,y-26,19,31,'#4f3225',ink,2.2,.17);
            oval(x,y-26,16.5,28,'#82482c','#c5944a',2.2,.17);
            for(let i=0;i<12;i++)oval(x+15*Math.cos(i*.524)+4*Math.sin(i*.524),y-26+23*Math.sin(i*.524),1.7,2,'#dec392');
            oval(x,y-27,9,13,'#37352c','#e7b85e',2,.21);
            oval(x+1,y-27,5.5,8,'#827968',ink,1.4,.21);oval(x+2,y-32,2.3,3,'#e9deb8');
        }
    }else if(k==='bamboobook'){
        shade(c,0,3,45,16,.54);
        for(let i=-8;i<=8;i++){
            const x=i*3.94,y=4*Math.sin(i*.7);
            rod([x,-18,y+4],[x,18,y+4],i%3?'#965f32':'#c48c45',3.3);
            for(let j=-14;j<17;j+=4)rod([x,j,y+4],[x,j+2.6,y+4],'#422d20',1);
        }
    }else if(k==='jadebed'||k==='ironbed'){
        const jade=k==='jadebed';
        const col=jade?['#edf8eb','#adcfcc','#7aa4ac']:wrought;
        shade(c,12,5,95,41,.52,.45);
        box(-51,-24,0,102,48,18,col);
        box(-54,-26,18,108,52,7,col);
        if(jade){
            for(let i=0;i<56;i++){
                const x=r()*86-48,y=r()*43-21;
                rod([x,y,25],[x+5,y+r()*3,25],i%3?'#6897a82a':'#fcfffed6',1+r());
            }
            box(-49,-19,25,9,38,7,col,'#48726d',1.3);
            rod([-52,-26,24],[52,-26,24],'#ffffff',2);
            rod([51,-25,24],[51,26,24],'#ffffff',2);
        }else{
            for(let j=-17;j<=17;j+=6)for(let i=-44;i<44;i+=6){
                const x=i+r()*1.3;
                rod([x,j,25],[x+r()*3,j+4,25],'#b7c4b462',1.2);
                if(r()>.46)rod([x,j+3,25],[x+4,j+2,25],'#b7c4b476',1.3);
            }
            for(let i=0;i<12;i++)oval(...P(48-i*3,-6-i*2,26),4.7,2,null,ink,2.3,.96);
        }
    }else if(k==='blades'||k==='swordtomb'){
        const tomb=k==='swordtomb';
        shade(c,7,1,108,41,.58,-.45);
        if(tomb){
            box(-48,-45,0,96,90,19,['#819488','#68776e','#495858']);
            box(-41,-19,19,74,11,5,brick);
            for(let n=0;n<84;n++){
                let x=r()*92-44,y=r()*84-42;
                rod([x,y,19],[x+2,y+1,19],'#272f306e',1.11);
            }
        }
        for(const [ix,y] of (tomb?[-30,4,30]:[-24,8,27]).entries()){
            const t=tomb?23:2,blade=ix===0?'#dfe3e6':ix===1?'#303944':'#99653d';
            c.save();
            if(!tomb){c.rotate((ix-1)*.54);c.scale(.94,.87)}
            const w=ix===1&&tomb?10:4;
            const xy=(x,o)=>P(x,y+o,t);
            poly([xy(37,-w*.49),xy(-33,-w*.49),xy(-38,0),xy(-33,w*.49),xy(37,w*.49)],blade,ink,1.4);
            rod([-35,y,t],[36,y,t],ix===0?'#f9fffd':ix===1?'#718289':'#be9454',1.18);
            rod([29,y-9,t],[29,y+9,t],ink,5);rod([29,y-9,t],[29,y+9,t],'#c6994f',2.8);
            rod([31,y,t],[44,y,t],ink,6);rod([31,y,t],[44,y,t],'#60311c',3);
            oval(...xy(45,0),3,2,'#c68c48',ink);
            c.restore();
        }
    }else if(k==='parchment'||k==='paperfold'){
        const pale=k==='paperfold';
        shade(c,0,1,48,16,.48);
        box(-20,-18,0,40,36,3,pale?['#f9f1dc','#dfc494','#c2ad8c']:['#cd9358','#986331','#96633c']);
        if(!pale){
            for(const y of [-16,16])rod([-23,y,4],[23,y,4],'#643a1a',6);
            for(let y=-13;y<14;y+=5)for(let x=-15;x<16;x+=6)rod([x,y,4],[x+2+r()*2,y+r(),4],'#733f29',1.3);
        }else rod([-13,-18,3],[-13,18,3],'#b88759',1.34);
    }else if(k==='yellowroses'||k==='blueherb'||k==='redflower'){
        const roses=k==='yellowroses',wild=k==='blueherb';
        shade(c,0,2,37,14,.5);
        if(roses){
            poly([[-20,-22],[20,-22],[14,-1],[7,2],[-11,1]],'#a55b2d',ink,1.8);
            oval(0,-23,22,7,'#442c1e','#d89455',3.9);
        }
        for(let j=0;j<(roses?3:wild?2:1);j++){
            const x=roses?j*21-21:wild?j*24-12:0,y=roses?[-56,-63,-51][j]:-29-r()*15;
            line([0,roses?-19:0],[x,y],'#2f5438',3.9);
            for(let a=0;a<8;a++){
                const sign=a%2?1:-1;
                oval(x*.72+sign*(r()*11+4),y+13+r()*10,9,4,a%3?'#487138':'#7ca65c','#33452b',1.2,sign*-.62);
            }
            for(let a=0;a<(roses&&j===2?4:5);a++){
                const t=a*1.256;
                oval(x+Math.cos(t)*6,y+Math.sin(t)*6,6,4.5,roses?'#ffd443':wild?'#63a4ff':'#dd322e',roses?'#a25c13':wild?'#274386':'#822134',1.24,t);
            }
            oval(x,y,4,4,'#ffac2d','#a2530e');
        }
    }else if(k==='mossfoot'||k==='emptycliff'||k==='glassrock'){
        const ice=k==='glassrock',moss=k==='mossfoot';
        shade(c,4,6,127,40,.62);
        const stone=ice?['#f4fcfb','#b9ced3','#829ca7']:['#797571','#5c5855','#363639'];
        for(let m=0;m<3;m++){
            const x=(m-1)*67,base=6+r()*12;
            const ht=(m===1?148:64)+r()*(m===1?42:62),tilt=r()*14-7;
            const top=[x+tilt,-ht],u=x-42,v=x+42;
            const points=[[u-11,base-8],[u+6,-ht*.48],[u+11,-ht*(.57+r()*.19)],top,[v-11,-ht*.72],[v,-ht*.26],[v+14,base-5],[x+12,base]];
            poly(points,grad([x,-ht],[x-14,base],...stone),ink,1.98);
            c.save();c.clip();
            const salts=ice?['#718d9a6b','#eef9ff96','#7499a744','#e1f5f746']:['#221e2369','#f0f3ef30','#80684345','#17191bd4'];
            for(let j=0;j<11;j++){
                const offset=j*8-39;
                const fracture=[[x+tilt+offset*.5,-ht+3],[x+offset*.72,-ht*.73],[x+offset*.73-4,-ht*.66],[x+offset*.83+6,-ht*.41],[x+offset*.91,-ht*.36],[x+offset-4,base+1]];
                const len=fracture.length;
                poly([...fracture,...fracture.map(([u,v])=>[u+6+r()*4,v]).reverse()],salts[Math.floor(r()*salts.length)]);
                for(let i=1;i<len;i++)line(fracture[i-1],fracture[i],ice?'#63828e82':'#2c2628a6',.58+r()*1.21);
            }
            for(let i=0;i<113;i++){
                const p=x-44+r()*88,y=-ht+r()*ht;
                line([p,y],[p+r()*5-1,y+4*r()+(i%3?2:8)],i%3?'#fff6e132':'#18282931',1+r()*2);
            }
            c.restore();
            line([x-7,-ht+8],[x+tilt,-ht],ice?'#eefafe':'#979689',2.36);
        }
        if(moss)for(let i=0;i<5;i++){
            const x=-11+r()*16,y=-22-i*26;
            oval(x,y,11,5.6,'#182424');
            for(let m=0;m<16;m++)oval(x+r()*30-16,y-3-r()*5,r()*7,3.2,m%2?'#4a6237':'#758854');
        }
    }else{
        shade(c,1,3,70,29,.52);
        box(-33,-23,0,66,46,8,brick);
        box(-24,-10,8,48,20,79,brick,ink,1.5);
        box(-26,-12,87,52,24,6,brick);
    }
    return {img,w,h,foot};
}
