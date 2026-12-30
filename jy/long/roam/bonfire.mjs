// Moonlit supper outside the tents in 书剑恩仇录（中）, chapter 14.
// Figures and walkers still use the public game's depth ordering. Only the
// tongues of flame, embers and light vary. No new marker, event or sound.
import {makeCanvas,shade} from '../art/cast.mjs';
import {felt} from '../landmarks/felt.mjs';
import {brush} from './ink.mjs';
import {random} from './terrain.mjs';

const kinds=new Set(['feltTent','supper','blaze','roast']);
export function campArt(q){
    if(!kinds.has(q.kind))return null;
    const {kind:k}=q,w=k==='feltTent'?320:211,h=k==='feltTent'?243:170,foot=h-64,res=1.8;
    const img=makeCanvas(w*res,h*res),c=img.getContext('2d');
    c.setTransform(res*(q.flip?-1:1),0,0,res,w*res*.5,foot*res);
    const r=random(q.seed),{ink,oval,poly,line,grad}=brush(c);
    if(k==='feltTent'){
        shade(c,4,7,141,53,.58);
        c.save();c.scale(1.69,1.69);
        felt(c,q.flip?'steppe':'west');
        c.restore();
        c.save();c.globalCompositeOperation='source-atop';
        c.fillStyle=grad([-108,-79],[111,-19],'#1e1d38a8','#332a4965','#5b381600','#fcbd642b');
        c.fillRect(-150,-170,300,232);c.restore();
        poly([[51,32],[62,-28],[73,-35],[86,15]],grad([60,-25],[81,25],'#a33d11','#f5a543','#fff1b2'));
        shade(c,66,29,68,31,.38,-.42,'255,170,58');
    }else if(k==='supper'){
        shade(c,2,0,78,42,.5);
        const rose='#98472c',jade='#245057',corn='#dbab69';
        const mat=(a,col,lineCol)=>{
            const p=(x,y)=>[(x-y)*a,(x+y)*a*.5];
            poly([p(-36,-31),p(36,-31),p(36,31),p(-36,31)],col,lineCol,1.5);
        };
        mat(1.13,jade,ink);mat(1.02,rose,corn);mat(.86,jade,corn);
        for(let i=-5;i<=5;i++){
            const x=i*6.3;
            line([x-38,x*.5+19],[x-44,x*.5+22],i%2?'#cb7843':corn,1.8);
            line([x+38,x*.5-19],[x+44,x*.5-22],i%2?'#cb7843':corn,1.8);
        }
        // Rice platter and salt bowls, a whole melon and milk in a skin.
        for(const [x,y,size] of [[10,3,16],[-16,9,7],[7,17,6],[29,-5,7]]){
            oval(x,y+2,size,.47*size,'#b0744c',ink,1.5);
            oval(x,y-1,size,.46*size,'#ecdcac','#482c22',1.52);
            oval(x,y-2,size*.8,.35*size,size>9?'#ffbb57':'#fff4d1');
            if(size>9)for(let j=0;j<26;j++)
                oval(x+r()*18-9,y-2+r()*8-4,1.8,.9,j%4?'#ffeb96':'#993418',null,0,r()*2);
        }
        oval(-26,-8,14,12,'#5a753e',ink,1.5);
        for(const s of [-2,-1,0,1,2]){
            c.beginPath();c.moveTo(-25,-19);c.quadraticCurveTo(-27+s*11,-9,-27,2);
            c.strokeStyle='#aec462';c.lineWidth=1.5;c.stroke();
        }
        poly([[-9,-19],[-5,-33],[2,-32],[2,-23],[7,-11],[-10,-10]],'#c58449',ink,1.3);
        oval(-3,-15,9,10,'#b0743a',ink,1.2);
        line([-11,-18],[4,-12],'#714122',2);line([-6,-32],[2,-32],'#e4b049',3);
    }else{
        shade(c,1,2,82,36,.78);
        oval(0,1,54,22,'#2d2022','#30252a',2);
        for(let j=0;j<17;j++){
            const a=j*6.283/17,x=Math.cos(a)*51,y=Math.sin(a)*21;
            const dx=5+r()*4;
            poly([[x-9,y+3],[x-7,y-3],[x+2,y-8],[x+8,y-5],[x+dx,y+4],[x-5,y+6]],'#473d3a','#2c2220',1.6);
            poly([[x-7,y-3],[x+2,y-8],[x+8,y-5],[x+4,y+1]],j%3?'#a86c42':'#cf935f');
        }
        for(let i=0;i<43;i++){
            const a=r()*6.28,d=42*Math.sqrt(r());
            oval(Math.cos(a)*d,Math.sin(a)*d*.36-3,2+r()*4,1+r()*2,i%2?'#a93706':'#ed882c');
        }
        for(const [x,y,u,v] of [[-36,8,31,-17],[35,9,-29,-15],[-34,-6,35,5],[29,16,-7,-31],[-24,15,9,-37]]){
            line([x,y],[u,v],ink,11);line([x,y],[u,v],'#783719',8);
            line([x,y-3],[u,v-3],'#c16323',2.6);
            oval(x,y,5,4,'#d48845',ink,1.4);
        }
        if(k==='roast'){
            for(const x of [-42,42]){
                line([x-7,5],[x+5,-60],ink,5);line([x+7,5],[x-3,-62],ink,5);
                line([x-7,4],[x+5,-60],'#935425',2);
            }
            line([-54,-51],[54,-51],'#281916',5);
            for(let j=-3;j<=3;j++){
                const x=j*8,h=11-r()*5;
                oval(x,-51,8,h,'#9b3f12','#572d1a',1.63);
                line([x-2,-50-h],[x+3,-51-h*.54],'#ffae45',2);
            }
        }
    }
    return {img,w,h,foot};
}
export function flame(c,now,small){
    c.save();
    const t=now*3.2;
    if(small)c.scale(.78,.38);
    shade(c,0,-39,97,100,.41+.04*Math.sin(t*1.4),0,'255,112,14');
    const colors=['#e34608','#ff8522','#ffcd45','#fff4ad'];
    for(let i=0;i<4;i++){
        const base=1-i*.18;
        for(let j=-2;j<=2;j++){
            const u=t+i*2+j*8,x=j*16*base;
            const peak=-6-base*(111-21*Math.abs(j)+12*Math.sin(u)+6*Math.cos(2.61*u));
            const a=base*21,tip=x+base*(15*Math.sin(u*.85)+8);
            c.beginPath();
            c.moveTo(x-a,0);
            c.bezierCurveTo(x-a*1.65,-19*base,x+a,peak*.79,tip,peak);
            c.bezierCurveTo(x+8,peak*.49,x+a*2,peak*.34,x+a,0);
            c.quadraticCurveTo(x,9*base,x-a,0);
            c.fillStyle=colors[i];c.fill();
        }
    }
    if(!small)for(let i=0;i<19;i++){
        const v=(i*.367+t*.067*(1+i%4*.3))%1;
        c.globalAlpha=1-v*v;
        c.fillStyle=i%2?'#ffe592':'#ffad4a';
        c.fillRect(Math.sin(7*i)*34+19*Math.sin(t*.53+i)+v*19,-37-v*125,1.5+i%2,3+i%3);
    }
    c.restore();
}
