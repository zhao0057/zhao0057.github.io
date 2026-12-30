import {shade} from '../art/cast.mjs';
import {fade} from './finish.mjs';

// Street objects fit the original one-cell counter. Ties, spokes and
// shade are painted into its cached bitmap with the rest of the frame.
export function streetCraft(a,v){
    if((a.town==='jing'&&v===4&&!a.q.flip)||(a.town==='hang'&&v===6)){paperShop(a,v);return true}
    if(a.town==='capital'&&(v===0||a.q.key==='150.6')){produce(a);return true}
    if(a.town==='xiang'&&v===8){porter(a);return true}
    return false;
}
const ink='#302126',oak=['#bb844b','#7e4829','#5c3425'];
function paperShop(t,v){
    const {P,line,poly,oval,c,box}=t;
    c.save();
    // Leave a sliver of pavement between the umbrella poles and the
    // independent wayfinding flag beside the Jingzhou stall.
    if(v===4)c.translate(-20,0);
    shade(c,3,7,76,28,.46);
    function umbrella(x,y,z,r,bright){
        const [u,w]=P(x,y,z);
        const pt=k=>[u+Math.cos(k*Math.PI/9)*r,w+Math.sin(k*Math.PI/9)*r*.42];
        const peak=[u,w-r*.48];
        const cloth=bright?['#ab3828','#c44829','#d35b31','#eb7544']:['#aa7239','#c8904b','#cfaa68','#eac07a'];
        const edge=bright?'#74372b':'#705037';
        for(let i=0;i<18;i++){
            const a=pt(i),b=pt(i+1);
            const key=Math.round(1.5+Math.sin((i-1)*Math.PI/9)*1.5);
            poly([peak,a,b],cloth[key],edge,1.04);
            line(a,b,ink,1.4);
            const f=p=>[p[0]*.84+peak[0]*.16,p[1]*.84+peak[1]*.16];
            line(f(a),f(b),bright?'#f2b458':'#e3ca9b',1.42);
        }
        oval(u,peak[1]-2,3.7,3.2,'#bb824a',ink,1.42);
    }
    box(-17,-37,2,30,74,16,...oak);
    for(const y of [-31,27])box(-20,y,0,37,6,4,...oak);
    for(const y of [-25,25])t.bar([-2,y,16],[-2,y,y<0?116:68],ink,4);
    for(let i=0;i<4;i++){
        const x=15+i*5,y=14-i*12,a=P(x,y,3),b=P(x-14,y+4,61+i*4);
        line(a,b,ink,5);line(a,b,'#b37a41',2.6);
        poly([[a[0]-4,a[1]-9],[a[0]+4,a[1]-10],[b[0]+2,b[1]+12],[b[0]-7,b[1]+14]],i%2?'#8f3523':'#5d7259',ink,1.39);
    }
    umbrella(-2,-25,116,48,v===4);
    umbrella(-2,25,68,35,v!==4);
    c.restore();
}
function porter(t){
    const {c,P,line,poly,oval}=t;
    function pannier(y){
        const [x,v]=P(0,y,0);
        shade(c,x,v,34,15,.58);
        c.save();c.translate(x,v);
        poly([[-20,-34],[-15,-3],[-6,2],[8,2],[15,-3],[20,-34]],fade(c,-20,0,20,0,'#744324','#b7783c','#d7a356','#8d572e'),ink,1.5);
        for(const j of [-25,-20,-14,-8])poly([[-17,j],[-8,j+5],[7,j+5],[17,j]],null,'#7d4526',1.3);
        for(const i of [-12,0,12])line([i,-28],[i*.9,0],'#eabf80',1.39);
        oval(0,-34,20,9,'#533123',ink,1.58);
        for(let i=0;i<8;i++){
            const x=Math.cos(i*2.3)*i*2,y=-37+Math.sin(i*2.3)*i;
            oval(x,y,4.9,5.6,i%2?'#c7b552':'#aebf6e',ink,.94);
        }
        c.restore();
        for(const d of [-1,1])line([x+d*18,v-33],P(0,y,65),ink,2.2);
    }
    t.box(-11,-7,0,21,14,6,...oak);
    for(const i of [-1,1]){
        line(P(9*i,0,4),P(0,0,69),ink,5);line(P(9*i,0,4),P(0,0,69),'#ab6740',2.3);
    }
    pannier(-35);pannier(35);
    const path=[P(0,-43,64),P(1,-18,68),P(0,10,69),P(0,44,64)];
    poly(path,null,ink,5.86);poly(path.map(([x,y])=>[x,y-1.1]),null,'#b27e48',3.04);
}

function produce(t){
    const {P,c,oval,box}=t;
    shade(c,5,2,69,25,.48);
    // A pair of low slatted crates leaves the roofline behind them clear.
    for(const [x,y,n]of [[-4,-22,0],[7,21,1]]){
        box(x-19,y-20,0,38,39,14,...oak);
        for(const h of [5,10]){
            t.bar([x+19,y-19,h],[x+19,y+19,h],ink,1.05);
            t.bar([x-18,y+19,h],[x+19,y+19,h],ink,1.05);
        }
        if(!t.q.key){
            // Keep nearby produce covered along the avenue. Bright fruit
            // would read as part of the blossom canopy in the next cell.
            box(x-19,y-20,14,39,40,4,'#b7824e','#6b422c','#4a3126');
            for(const i of [-9,9]){
                t.bar([x+i,y-19,18],[x+i,y+20,18],'#433529',3.5);
                t.bar([x+i,y+20,18],[x+i,y+20,1],'#493324',3.5);
                t.bar([x+i,y-19,19],[x+i,y+20,19],'#b79862',1.5);
            }
            continue;
        }
        for(let i=0;i<3;i++)for(let j=0;j<3;j++){
            const [u,v]=P(x-11+i*11,y-11+j*11,18+t.r()*6);
            oval(u,v,6,6,n?'#bd612b':'#71904a',ink,1.3);
            oval(u+1,v-1,4.6,4,n?'#d88131':'#9bab53');
            oval(u+2,v-3,2.05,1.71,n?'#efae50':'#d4c977');
        }
        box(x+17,y-20,14,3,40,6,...oak);
        box(x-19,y+17,14,38,3,6,...oak);
    }
}
