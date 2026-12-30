// The two households and the shuttered wine shop at 牛家村. Earthen walls,
// heavy fired tiles under uneven snow, green scabbards beside the warm stove.
import {iso as P,brush,brick,walnut} from './ink.mjs';
import {shade} from '../art/cast.mjs';

export function winter(c,q,r){
    const {line,rod,poly,box,grad,oval}=brush(c);
    const beam='#523932',deep='#29272b',ice='#cee0ec',fresh='#fffcf3';
    const fleece=(x,y,z,rx,ry)=>{
        const [u,v]=P(x,y,z);
        oval(u,v+2,rx,ry,'#9cafc4');
        oval(u-1,v,rx,ry,grad([u,v-ry],[u,v+ry],fresh,'#e7eff4','#cbdbe8'));
    };
    if(q.kind==='snowgrass'){
        shade(c,2,1,35,15,.25,0,'42,70,94');
        for(let i=0;i<23;i++){
            const x=r()*50-25,y=r()*11-5;
            line([x,y],[x+(x>0?1:-1)*(r()*5+2),y-r()*14],i%3?'#816952':'#ac9a71',1.1+r());
            if(i%3===0)fleece(x*.5+y,y-x*.5,-2,3+r()*5,1+r()*2);
        }
        return;
    }
    if(q.kind==='snowfence'){
        shade(c,7,5,71,12,.27,-.47);
        for(const z of [8,22]){
            rod([0,-59,z],[0,59,z],deep,6);
            rod([1,-59,z+1],[1,59,z+1],'#92664a',3.5);
            if(z===22)rod([1,-59,z+3],[1,59,z+3],ice,4.6);
        }
        for(let j=-56;j<=56;j+=14){
            const h=28+r()*11;
            box(2,j,0,4,6,h,walnut);
            fleece(4,j+3,h,5,3);fleece(4,j,1,9,4);
        }
        return;
    }
    const inn=q.kind==='snowinn',lit=!inn&&!q.flip,A=68,B=83,H=90;
    shade(c,18,12,203,78,.42,.06,'28,47,68');
    shade(c,2,7,156,66,.41,.05,'28,47,68');
    box(-A-4,-B-4,-4,2*A+8,2*B+8,18,brick,deep,2);
    box(-A,-B,12,A*2,B*2,H-12,['#67504b','#c4ae93','#927e6b'],deep,2);
    for(const sign of [0,1]){
        const W=sign?A:B;
        const wall=(v,z,offset=0)=>sign?P(v,B+offset,z):P(A+offset,v,z);
        const rect=(x,w,z,h,color,edge=null,k=1.5)=>poly([wall(x,z),wall(x+w,z),wall(x+w,z+h),wall(x,z+h)],color,edge,k);
        rect(-W,W*2,13,H-12,grad(wall(0,11),wall(0,H),sign?'#b69979':'#846b56',sign?'#d8ccb2':'#c2aa90',sign?'#896f57':'#54433c'));
        for(let j=0;j<132;j++){
            const a=r()*2*W-W,v=r()*68+16;
            line(wall(a,v),wall(a+r()*3,v+r()*3),j%3?'#7850332b':'#f6d89b4b',.7+r());
        }
        for(const z of [2,7,12]){
            line(wall(-W,z),wall(W,z),'#3c3b3d',1);
            for(let x=-W+z;x<W;x+=17)line(wall(x,z),wall(x,z+5),'#45464a',.8);
        }
        function post(a,z,h,w){
            line(wall(a,z),wall(a,z+h),deep,w+2.6);
            line(wall(a,z),wall(a,z+h),beam,w);
            line(wall(a-1,z),wall(a-1,z+h),'#a3744f',1.5);
        }
        for(const v of [-W,W,...(sign?[0]:[-27,27])])post(v,6,H-5,6);
        for(const h of [17,H-6]){
            line(wall(-W,h),wall(W,h),deep,6);
            line(wall(-W,h+1),wall(W,h+1),beam,3.8);
        }
        for(const m of sign?[-32,32]:[-54,54]){
            const w=sign?20:16;
            rect(m-w-2,2*w+4,32,38,deep,beam,3.3);
            const bright=lit||(!inn&&!sign);
            rect(m-w+2,2*w-4,35,32,grad(wall(m,35),wall(m,65),...(bright?['#f49841','#ffd47d','#a85b37']:['#616866','#969686','#514d44'])));
            for(let j=0;j<=6;j++){
                const x=m-w+j*w/3;
                line(wall(x,34),wall(x,68),beam,j%3===0?3.2:1.6);
                if(j<6)line(wall(x,46),wall(x+w/3,54),beam,1.2);
            }
            for(const z of [37,45,55,65])line(wall(m-w,z),wall(m+w,z),beam,1.85);
            line(wall(m-w-3,31),wall(m+w+3,31),deep,5.5);
            line(wall(m-w-3,33),wall(m+w+3,33),ice,3.8);
        }
        if(!sign){
            rect(-23,46,11,64,grad(wall(0,74),wall(0,12),'#1c1e24','#483226','#996240'),deep,3.4);
            for(let j=-22;j<22;j+=5.5){
                if(lit&&j>-20&&j<16)continue;
                rect(j,5.4,13,60,j===0?'#684436':r()>.5?'#74503d':'#805c45',deep,.9);
            }
            box(A+1,-29,0,22,58,5,brick);
            box(A+1,-27,5,12,54,6,brick);
            if(!lit){
                for(const m of [-6,6])oval(...wall(m,42),2.6,3.2,'#bc8d5a',deep,1.1);
                line(wall(-20,31),wall(20,31),'#442b24',4);
                line(wall(-20,32),wall(20,32),'#986b42',2.3);
            }
            if(lit){
                // The little stove stands just inside the open threshold.
                const [x,y]=wall(-1,26);
                shade(c,x,y,53,47,.51,0,'235,117,38');
                oval(x,y+6,12,6,'#362924',deep,1.4);
                oval(x,y+1,12,5.5,'#b15828',deep,1.4);
                oval(x,y,9,3.5,'#ffd674');
                for(let i=-2;i<=2;i++)oval(x+i*3,y-1-r()*3,1.5,3+r()*4,i%2?'#fde796':'#f69831');
                oval(x,y-8,10,5,'#463932','#271f1a');
                oval(x,y-11,11,4,'#bb8351',deep,1.2);
                oval(x,y-12,8,2.6,'#f6c477');
                for(const j of [0,8]){
                    const l=j?-14:10;
                    const tip=wall(24+j,14,5),base=wall(24+j+l,49,3);
                    line(tip,base,deep,5.8);line(tip,base,j?'#367062':'#3b8174',3.7);
                    line(wall(24+j+l-4,47,3),wall(24+j+l+4,47,3),'#f1ca7b',2.7);
                    line(base,wall(24+j+l*1.28,58,3),'#583426',3.5);
                }
            }
        }
    }
    // Pitched gables, rafters, closely spaced cap tiles and irregular snow caps.
    poly([P(-A,B,H-3),P(0,B,H+56),P(A,B,H-3)],'#ab8a6d',beam,3);
    for(let a=-60;a<=60;a+=10)rod([a,B,H-2],[a,B,H+46-Math.abs(a)*.75],'#70513c',2.8);
    const eave=81,len=98;
    for(const s of [-1,1]){
        const R=(x,y,lift=0)=>P(x*s,y,H+57-x*.74+(x/eave)**3*3.6+(y/len)**8*6+lift);
        for(let j=-len;j<len;j+=4){
            line(R(eave,j,-8),R(eave,j+4,-8),'#352924',8);
            line(R(eave,j,-6),R(eave,j+4,-6),'#866248',2.65);
        }
        for(let j=-len;j<len;j+=7){
            const dx=r()*1.85;
            poly([R(0,j),R(eave,j),R(eave,j+7),R(0,j+7)],'#45505b','#2b3035',1.5);
            const x1=eave-2-r()*5;
            poly([R(0,j,8),R(x1,j,4+dx),R(x1,j+7,4+dx),R(0,j+7,7)],grad(R(0,j),R(eave,j),fresh,'#e8f1f4','#c6d7e4'),'#c3d1dc',.85);
            line(R(0,j,8),R(x1,j,5+dx),'#ffffffb0',1.28);
            const [x,y]=R(eave,j+2);
            oval(x,y,4.2,3.9,'#7f8f9e',deep,1);
            oval(x,y,1.6,1.9,'#3f4a57');
            if(r()<.27)poly([[x-3,y+3],[x,y+10+r()*12],[x+1,y+2]],ice,'#acbdcd',.7);
            oval(...R(x1,j,5+dx),6,3,'#eff6f9');
        }
        for(const y of [len]){
            line(R(0,y),R(eave,y),'#30363e',9);
            line(R(0,y,3),R(eave,y,3),'#7990a2',4.7);
            line(R(0,y,6),R(eave,y,6),fresh,4);
        }
    }
    rod([0,-len,H+57],[0,len,H+57],deep,12);
    rod([0,-len,H+61],[0,len,H+61],'#9eabb8',9);
    rod([0,-len,H+63],[0,len,H+63],fresh,7);
    for(let i=0;i<39;i++){
        const y=r()*164-82;
        if(Math.abs(y)>26)fleece(A+5,y,3,6+r()*9,4+r()*4);
        fleece(r()*136-68,B+5,3,7+r()*10,4+r()*4);
    }
    if(inn){
        box(80,-70,2,5,6,113,walnut);
        rod([80,-96,101],[80,-51,101],beam,5);
        poly([P(80,-94,98),P(80,-74,98),P(80,-74,61),P(80,-94,57)],'#8e3022',deep,1.5);
        rod([80,-94,65],[80,-74,69],'#d9a84a',3);
    }
}
