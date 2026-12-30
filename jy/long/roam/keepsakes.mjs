// Small, fixed parts of the staging. These are not pickups. A fact may
// refer to something that happened elsewhere or earlier. It stays in the
// text unless the object itself is present at the visit.
import {makeCanvas,shade} from '../art/cast.mjs';
import {brush,iso as P,walnut,wrought} from './ink.mjs';
import {random} from './terrain.mjs';

const known=new Set(('remedy kerchief combedcot swing pole stepladder handmill shortblade wick goban tilecap brokencrook woodenmast '+
    'millet butterflies grassbook pairedshapes longblade puddle rift').split(' '));
export function keepsake(q){
    const k=q.kind;
    if(!known.has(k))return null;
    const w=348,h=344,foot=248,res=1.82;
    const img=makeCanvas(w*res,h*res),c=img.getContext('2d');
    c.setTransform(res*(q.flip?-1:1),0,0,res,w*res*.5,foot*res);
    const r=random(q.seed),{ink,line,oval,poly,grad,box,rod}=brush(c);
    const oak=['#b77746','#835033','#543326'],gold='#eaba63';
    const staff=(x,y,z,t=0)=>{
        const a=P(x,y),b=P(x+t,y,z);
        line(a,b,'#312923',8);line(a,b,'#666765',5);
        line([a[0]-1,a[1]],[b[0]-1,b[1]],'#beb9a8',1.2);
        for(const l of [.79,.8,.87,.9,.92,.94]){
            const [u,v]=P(x+l*t,y,l*z);line([u-2,v-1],[u+3,v],l<.85?'#b28b58':'#7c4831',2.8);
        }
    };
    function table(z){
        shade(c,6,6,72,27,.48);
        for(const x of [-30,25])for(const y of [-21,16])box(x,y,0,5,5,z);
        box(-31,-21,z-9,62,42,9,walnut);
        box(-36,-24,z-4,72,48,5,oak);
    }
    if(k==='combedcot'){
        shade(c,5,5,95,39,.5,.27);
        for(const x of [-49,44])for(const y of [-25,20])box(x,y,0,6,6,21);
        box(-51,-28,16,102,56,8,walnut);
        for(let i=0;i<5;i++)box(-50,-27+i*11,24,100,10,3,['#c8905e','#69412a','#643225']);
        box(-49,-26,28,98,52,7,['#dfd3ae','#b69b7b','#c9b186']);
        box(-46,-18,34,17,36,8,['#edd5a3','#caa273','#997551']);
        const quilt=(x,y,z)=>P(x,y,29+11*Math.sin((y+30)*.051)+z);
        for(let i=0;i<29;i++){
            const y=i*2-29;
            const t=i<2||i>25?'#b1d1b5':i%7===5?'#487571':i<10?'#618b84':i>19?'#356363':'#52847e';
            poly([quilt(-22,y,1),quilt(49,y,3),quilt(49,y+2,3),quilt(-22,y+2,1)],t,t,.75);
        }
        for(let i=0;i<18;i++){
            const a=P(-20+r()*62,30,29);line(a,[a[0]+3,a[1]+4],'#eee2b8',1);
        }
    }else if(k==='swing'){
        for(const x of [-57,57]){
            shade(c,...P(x,0),40,18,.4);
            for(const y of [-34,34]){
                rod([x,y,0],[x,0,157],ink,11);rod([x,y,0],[x,0,157],'#88492d',8);
                rod([x-2,y,0],[x-2,0,157],'#d1a569',1.7);
            }
        }
        shade(c,1,2,60,24,.39);
        box(-70,-4,152,140,8,8,oak);
        for(const x of [-31,31]){
            for(const y of [-10,10])rod([x,y,35],[x,0,74],'#b28952',2.8);
            rod([x,0,74],[x,0,157],ink,4);rod([x,0,74],[x,0,157],'#d9af64',2.5);
            for(let i=-3;i<=3;i++)rod([x+i,-6,161],[x+i,-6,149],'#ffe6a1',1.2);
        }
        box(-36,-12,30,72,24,5,['#cc7140','#962b17','#591b11']);
    }else if(k==='handmill'){
        shade(c,3,4,88,34,.54);
        for(const x of [-26,21])for(const y of [-26,21])box(x,y,0,6,6,23);
        box(-40,-41,22,81,82,6,walnut);
        for(let i=0;i<2;i++){
            const y=-34-i*19;
            for(let j=0;j<13;j++)oval(0,y-j,42,20,j<12?(i?'#7f7666':'#756a54'):'#b6ac96',j===12?ink:null);
            for(let j=1;j<34;j++){
                const x=Math.sin(j*.09-1.5)*42,py=y+20*Math.cos(j*.09-1.5);
                line([x,py-3],[x+1,py-9],j%3?'#6f695c':'#998b74',2);
            }
        }
        oval(0,-65,9,4,ink);rod([20,-18,63],[20,-18,88],'#66391d',7);rod([20,-18,88],[-34,-54,86],ink,6);
    }else if(k==='stepladder'){
        shade(c,2,3,46,24,.51);
        for(const x of [-20,20]){
            rod([x,15,0],[x,-36,155],ink,8);rod([x,15,0],[x,-36,155],'#9f6835',6);
            rod([x-1,15,0],[x-1,-36,155],'#e2b873',1.6);
        }
        for(let i=1;i<=8;i++){
            const y=15-6*i,z=i*18;
            rod([-22,y,z],[22,y,z],ink,6);rod([-22,y,z+1],[22,y,z+1],'#bf8e52',4);
        }
    }else if(k==='woodenmast'){
        shade(c,6,3,70,31,.6);box(-15,-15,0,30,30,10,oak);
        box(-6,-6,10,12,12,201,walnut);
        for(const z of [32,37,39,190,194])box(-7,-7,z,14,14,2,['#f0c587','#c59c5e','#85633e']);
        for(const s of [-1,1]){
            rod([0,0,190],[82*s,0,2],ink,3);rod([0,0,190],[82*s,0,2],'#dbc180',1.6);
        }
        rod([-49,0,181],[54,0,181],'#523621',7);
    }else if(k==='pole'){
        shade(c,0,0,26,13,.47);staff(-8,0,109,24);
    }else if(k==='tilecap'){
        box(-32,-8,2,64,16,13,['#93a094','#435458','#303e46']);
        for(let x=-32;x<32;x+=8){
            box(x,-9,15,8,18,5,['#76807b','#5d6668','#4b5959'],ink,.85);
            rod([x,-9,20],[x,9,20],'#899392',.95);
        }
    }else if(k==='brokencrook'){
        const pieces=[[[-42,-7,4],[2,-7,4]],[[6,-4,4],[36,18,4]]];
        for(const [a,b] of pieces){
            rod(a,b,ink,7);rod(a,b,'#877160',4);
            rod([a[0],a[1],5],[b[0],b[1],5],'#f0d892',1.25);
        }
        const [x,y]=P(-46,-7,5);
        oval(x,y,13,6,null,'#554031',4);oval(x,y,13,6,null,gold,2);
        for(let j=0;j<3;j++)oval(x-12+j*6,y-j*1.7,4,3,null,gold,1);
    }else if(k==='grassbook'){
        shade(c,3,3,59,22,.45);
        for(const side of [-1,1]){
            c.save();c.scale(side,1);
            box(0,-18,1,26,38,4,['#f4d890','#9f714c','#a37a48']);
            for(let j=-14;j<=14;j+=5)for(let x=5;x<21;x+=5){
                const y=j+r();rod([x,y,5],[x+1+r()*2,y,5],'#875635',1.27);
            }
            c.restore();
        }
    }else if(k==='millet'){
        for(let i=0;i<58;i++){
            const a=6.28*r(),d=32*r();
            oval(d*Math.cos(a),d*.5*Math.sin(a),1.8,.93,i%3?'#f3d185':'#a77635','#8a6233',.48,a);
        }
    }else if(k==='rift'){
        const parts=[[-128,-26],[-91,-10],[-82,-11],[-54,1],[-25,-6],[-5,7],[14,4],[46,22],[81,20],[103,37],[139,39]];
        for(let j=1;j<parts.length;j++){
            const a=parts[j-1],b=parts[j],w=(.2+Math.sin(j*.305))*5;
            line(a,b,'#889fbe8a',w*3.2);
            line(a,b,'#3d4a5f',w);
            line([a[0],a[1]-w*.5-2],[b[0],b[1]-w*.5-2],'#faffff',w*.7);
            if(j%3===0){
                const s=j%2?-1:1,t=[b[0]+s*5,b[1]+s*16];
                line(b,t,'#536274',w*.58);line(t,[b[0]+s*23,b[1]+s*24],'#586675',1.3);
            }
        }
    }else if(k==='puddle'){
        const points=[];
        for(let i=0;i<38;i++){
            const a=.165*i,d=52+6*Math.sin(a*6)+4*r();
            points.push([d*Math.cos(a),d*.5*Math.sin(a)]);
        }
        poly(points,grad([0,-32],[0,32],'#354f4ebf','#92aeaccc','#719493bb'),'#3f594b',1.76);
        for(let i=0;i<7;i++)oval(55*r()-28,23*r()-11,r()*10+4,r()*4+1,null,'#d0e2e37d',1.75);
    }else if(k==='butterflies'){
        for(const [x,y,d] of [[-9,-39,.7],[17,-57,-.52]]){
            shade(c,x,1,14,5,.42);
            c.save();c.translate(x,y);c.rotate(d);
            for(const side of [-1,1]){
                oval(5*side,-5,6,10,'#e1ac26',ink,2,.63*side);
                oval(5*side,4,5,6,'#ffc244',ink,1.64,-side*.26);
                oval(8*side,-7,1.4,2,ink);
                oval(5*side,6,1.4,1.4,ink);
                line([0,-4],[side*4,-10],ink,1.2);
            }
            oval(0,0,1.4,5,ink);c.restore();
        }
    }else if(k==='pairedshapes'){
        const s=21;
        for(let i=0;i<28;i++){
            const a=i*6.283/28;
            line([s+15*Math.cos(a),8+7.5*Math.sin(a)],[s+15*Math.cos(a+.23),8+7.5*Math.sin(a+.23)],'#e6dcb8',2.14);
        }
        poly([[-38,-9],[-20,-18],[-2,-9],[-20,0]],null,'#e5daba',2.16);
    }else if(k==='longblade'){
        shade(c,3,1,76,17,.31,.35);
        poly([P(-20,-3,2),P(41,-3,2),P(59,1,2),P(40,4,2),P(-20,4,2)],'#aec2bd',ink,1.35);
        rod([-20,0,3],[53,0,3],'#fbffff',1.6);rod([-40,0,2],[-20,0,2],ink,6);rod([-21,-10,3],[-21,10,3],gold,4);
    }else if(k==='shortblade'){
        shade(c,4,2,51,18,.36,.1);
        const a=P(-11,2,2),b=P(31,5,2);
        poly([P(-11,-2,3),P(26,0,3),P(34,7,3),P(-11,8,3)],grad(a,b,'#4c6970','#cde0db','#637784'),ink);
        rod([-14,5,2],[27,5,2],'#fbffff',1.5);rod([-32,3,3],[-12,3,3],ink,7);
        rod([-12,-4,4],[-12,10,4],gold,3.5);
    }else{
        const z=34;table(z);
        if(k==='remedy'){
            oval(9,-34,16,8,'#39251f');
            for(let i=0;i<21;i++)oval(0,-37-i,10.5-(i>15?i-15:0),5,'#162026');
            oval(0,-58,5,3,'#525858',ink);
            line([-6,-42],[-6,-54],'#657777',1.95);
            oval(0,-59,3,1.9,ink);oval(17,-29,6,3.1,'#ac8552',ink);
            poly([[7,-37],[10,-34],[27,-43],[25,-45]],'#bb8d53',ink);
        }else if(k==='kerchief'){
            const pts=[[-29,-10],[-2,-19],[24,-13],[26,5],[29,22],[5,14],[-24,19]];
            poly(pts.map(([x,y])=>P(x,y,36)),grad([-20,-55],[15,-22],'#c49039','#ffdc78','#bb8432'),ink);
            poly(pts.map(([x,y])=>P(x*.84,y*.84,36)),null,'#ffefb1',1.3);
            for(let i=0;i<12;i++){
                const x=-9+15*r(),y=-7+r()*9;
                oval(...P(x,y,36),4+r()*5,2+r()*3,'#80201694');
            }
            line([4,-36],[20,-44],'#fffaca70',1.3);
        }else if(k==='goban'){
            // An empty board and the two lidded bowls. The game record
            // belongs in the clue, not a fabricated position on the board.
            box(-23,-23,z+1,46,46,5,['#e7b86b','#b49050','#906130']);
            for(let i=-9;i<=9;i++){
                rod([-21,i*2.3,z+6],[21,i*2.3,z+6],'#533824',.45);
                rod([i*2.3,-21,z+6],[i*2.3,21,z+6],'#533824',.45);
            }
            for(let x of [-1,1]){
                oval(31*x,-24,6,4,'#372319',ink);
                oval(31*x,-27,6,3,x<0?'#38332b':'#dfd9c0',ink);
            }
        }else{
            oval(0,-36,16,7,'#b2874b',ink);box(-3,-3,37,6,6,14,wrought);
            oval(0,-53,14,6,'#987349',ink);oval(0,-54,12,4,'#51331d',gold);
            shade(c,2,-66,44,48,.61,0,'255,161,37');
            const fire=grad([0,-82],[0,-54],'#fffbc3','#fff69f','#fc7722');
            poly([[-3,-55],[-6,-64],[-2,-71],[3,-83],[3,-71],[6,-61],[2,-55]],fire);
            oval(0,-61,2.8,6,'#fffee5');
        }
    }
    return {img,w,h,foot};
}
