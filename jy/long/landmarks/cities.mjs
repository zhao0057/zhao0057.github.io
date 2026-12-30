import {brush} from './city-brush.mjs';
import {district} from './city-wards.mjs';
import {marketTown} from './city-markets.mjs';

const ink='#28221e';
const blueStone=['#afa98c','#7d7a6b','#585a53'];
const whiteStone=['#dfcd9f','#ae9977','#786b5d'];
const redStone=['#d3985e','#a84e29','#763621'];

// No external art or map mutation. The caller owns bitmap caching and maps
// this local diamond to the same world cells as the walking surface.
export function drawCity(c,point,shape){
    const id=point.id,flip=shape.gate==='y';
    const cols=flip?shape.rows:shape.cols,rows=flip?shape.cols:shape.rows;
    const scale=shape.market?Math.min(cols,rows)/3:Math.min(1.12,Math.min(cols,rows)/5);
    const X=cols*25/scale,Y=rows*25/scale;
    let seed=42711;
    for(const s of id)seed=(Math.imul(seed,137)+s.charCodeAt(0))>>>0;
    const g=brush(c,seed);
    const {p,line,seg,oval,grad,path,rect,shadow,tree,prism,flag,hall,roof,lantern,rand}=g;
    const queue=[];
    const put=(x,y,draw)=>queue.push({z:x+y,draw});
    const ward=district(c,g,id,X,Y,put);
    const {imperial,lake,military,formal,roofTile,big,kind}=ward;
    const stone=imperial?redStone:kind==='sand'?whiteStone:blueStone;
    const h=military?25:imperial?24:21;
    c.save();c.scale(flip?-scale:scale,scale);
    c.lineJoin='round';c.lineCap='round';
    if(shape.market){
        marketTown(c,g,id,X,Y);
        c.restore();
        return;
    }
    function wall(axis,sign){
        const a=(axis?X:Y)*sign,n=axis?Y:X;
        const outer=sign===1,inner=a-9*sign;
        const pt=(u,z,shift=0)=>axis?p(a+shift,u,z):p(u,a+shift,z);
        const front=(u,z)=>pt(u,z,outer?0:9);
        const face=(u,t,z,b,color,edge=null,w=.67)=>path([front(u,z),front(t,z),front(t,b),front(u,b)],color,edge,w);
        const lit=outer===axis;
        const base=lit?stone[1]:stone[2];
        face(-n,n,0,h,grad(front(0,h),front(0,0),base,lit?stone[1]:stone[2],
            imperial?lit?'#863b27':'#57281b':kind==='sand'?'#76604a':lit?'#544e40':'#3b3933'),ink,1.23);
        for(let j=0;j<5;j++){
            const z=j*(h-2)/5,b=z+(h-2)/5;
            line(front(-n,z),front(n,z),'#2826218f',.62);
            for(let t=-n+((j%2)*4);t<n;t+=8.2){
                const end=Math.min(n,t+8.2);
                if(rand()<.52)face(t,end,z,b,rand()<.45?'#ece1ab18':'#28191020');
                line(front(t,z+.31),front(t,b),'#32271f8d',.5);
                if(j>0)line(front(t+.2,b-.34),front(end,b-.34),'#ede6c72d',.48);
            }
        }
        for(const z of [2,h-3,h-1])line(front(-n,z),front(n,z),z===h-1?stone[0]:'#342b25',z===2?1.26:.91);
        const innerPt=(v,z)=>axis?p(inner,v,z):p(v,inner,z);
        path([pt(-n,h),pt(n,h),innerPt(n,h),innerPt(-n,h)],stone[0],ink,.78);
        line(innerPt(-n,h),innerPt(n,h),'#524737',1.08);
        const step=2*n/Math.round(2*n/8.2);
        for(let a1=-n;a1<n-.3;a1+=step){
            line(pt(a1,h),innerPt(a1,h),'#604e3a',.62);
            if(Math.abs(a1+step*.33)<(outer&&axis?21:16))continue;
            const u=outer?a-3:a;
            if(axis)prism(u,a1,3,step*.66,h,4.31,stone,ink,.64);
            else prism(a1,u,step*.66,3,h,4.31,stone,ink,.64);
            line(front(a1+1.73,h+1.55),front(a1+2.93,h+1.55),'#282521',1.04);
        }
        if(outer){
            const step=n/2.26;
            for(const center of [-step,step]){
                if(axis)prism(a-9,center-6,10,12,0,h+2,stone,ink,.82);
                else prism(center-6,a-9,12,10,0,h+2,stone,ink,.82);
                for(let z=2;z<h;z+=4.22){
                    const foot=(v,d=1)=>pt(center+v,z,d);
                    line(foot(-6),foot(6),'#3c382e93',.57);
                    line(foot(6),foot(6,-9),'#423a319f',.57);
                    line(foot(-6),foot(-6+(z%8<4?6:3)),'#e7d4a84b',.49);
                }
                if(axis)prism(a-9.3,center-6.36,10.7,12.7,h+1,1,stone,ink,.77);
                else prism(center-6.36,a-9.3,12.7,10.7,h+1,1,stone,ink,.77);
                for(const t of [-4,1.5]){
                    if(axis)prism(a-2,center+t,3,3.16,h+2,3.92,stone);
                    else prism(center+t,a-2,3.16,3,h+2,3.92,stone);
                }
                if(military||imperial||axis)flag(axis?a-4:center,axis?center:a-4,h+2,.63,military?'#832621':'#aa3221');
            }
        }
    }
    function corner(x,y,i){
        const w=11,high=h+6;
        prism(x-w,y-w,w*2,w*2,0,high,stone,ink,.94);
        for(let z=5;z<high;z+=4.8){
            seg([x+w,y-w,z],[x+w,y+w,z],'#362d27af',.7);seg([x+w,y+w,z],[x-w,y+w,z],'#332a259e',.7);
            const a=z%9.6<5.1?-4:0;
            for(let k=a-5;k<w;k+=8.2){
                seg([x+w,y+k,z],[x+w,y+k,z-4.5],'#342e269b',.61);
                seg([x+k,y+w,z],[x+k,y+w,z-4.5],'#312c248e',.61);
            }
        }
        for(const f of [-4,4]){
            seg([x+w,y+f,h-6],[x+w,y+f,h-1.8],'#2d2925',1.46);
            seg([x+f,y+w,h-6],[x+f,y+w,h-1.8],'#2d2925',1.46);
        }
        prism(x-w-1,y-w-1,w*2+2,w*2+2,high-2,2.7,stone,ink,.87);
        hall(x,y,high+1,7.4,8,8.7,roofTile,1);
        if(military||imperial||i===1)flag(x,y,high+18,i===1?.9:.69);
    }
    function backSteps(axis){
        c.save();
        if(!axis)c.scale(-1,1);
        const a=axis?X:Y;
        for(let i=4;i>=0;i--)rect(-a-2.56*i-2.56,-7.8,2.7,15.6,.4,i%2?'#c7b38e':'#b1a17e','#695438',.52);
        c.restore();
    }
    function smallGate(axis,far=false){
        const a=axis?X:Y,b=far?-a+12:a+.25;
        c.save();
        if(!axis)c.scale(-1,1);
        c.translate(...p(b,0));
        const high=h+(far?1.7:3);
        prism(-13,-16,13,32,0,high,stone,ink,.95);
        for(let z=3;z<high-.5;z+=4.3){
            seg([0,-16,z],[0,16,z],'#31281983',.68);
            seg([0,16,z],[-13,16,z],'#3728209f',.68);
            for(let t=-13+(z%8.6<4.3?3:0);t<15;t+=6.8)seg([0,t,z],[0,t,z+3.5],'#332d2580',.49);
        }
        const arch=(s,scale)=>{
            const pts=[p(0,-s)];
            for(let i=0;i<=20;i++)pts.push(p(0,-s*Math.cos(i*.157),6+s*Math.sin(i*.157)*scale));
            pts.push(p(0,s));return pts;
        };
        path(arch(8.8,1.06),'#b4a486',ink,.75);
        for(let i=0;i<=9;i++){
            const a=i*Math.PI/9;
            seg([0,6*Math.cos(a),6+6*Math.sin(a)],[0,8.7*Math.cos(a),6+9.2*Math.sin(a)],'#5c5141',.67);
        }
        path(arch(6.76,1.06),'#221c1a',ink,.83);
        path([p(0,-6.5),p(0,6.5),p(-6,0)],'#8e7352');
        prism(-13.8,-16.5,14.6,33,high-1,1.5,stone,ink,.8);
        hall(-6.5,0,high+1,5.9,10.55,7.25,roofTile,1);
        for(const sign of [-1,1])lantern(.5,sign*11.2,high-1.45,.72);
        if(!far)for(let i=0;i<4;i++)rect(i*3.05,-7.88,3.12,15.76,.32,i%2?'#c4b089':'#b4a180','#6b583c',.56);
        c.restore();
    }
    function gate(){
        const z=h+6;
        prism(X-23,-23,23,46,0,z,stone,ink,1.1);
        for(let l=0;l<z-2;l+=4.2){
            seg([X,-23,l],[X,23,l],'#382e27ae',.57);
            seg([X-23,23,l],[X,23,l],'#382e27ae',.57);
            for(let t=-22+(l%8<4?3:0);t<23;t+=7.25)seg([X,t,l],[X,t,l+4.2],'#3b332aab',.62);
        }
        prism(X-23.5,-23.4,24,46.8,z-2,2.9,stone,ink,.8);
        const arch=(v,width,ht,offset=0)=>{
            const pts=[p(X+offset,v-width,0)];
            for(let j=0;j<=20;j++){
                const a=j*Math.PI/20;
                pts.push(p(X+offset,v-width*Math.cos(a),ht+width*Math.sin(a)));
            }
            pts.push(p(X+offset,v+width,0));return pts;
        };
        path(arch(0,11.42,8),imperial?'#e9bb6f':'#b7a384',ink,1.12);
        for(let j=0;j<=12;j++){
            const q=j*Math.PI/12;
            seg([X,8*Math.cos(q),8+8*Math.sin(q)],[X,11.45*Math.cos(q),8+11.45*Math.sin(q)],'#665541',.84);
        }
        const opening=arch(0,8.75,8);
        path(opening,'#211c18',ink,1.3);
        c.save();c.clip();
        path(arch(0,9,8,-3.5),'#4d301d');
        path(arch(0,8,8,-4.5),'#241b18');
        path([p(X,-9),p(X,9),p(X-12,9),p(X-12,-9)],grad(p(X,0),p(X-14,0),'#9b825d','#39261b'));
        c.restore();
        for(let i=-1;i<=1;i+=2){
            lantern(X+1,i*15.3,z,1.18);
            seg([X,i*19,z-2],[X+1,i*19,z-18],'#57311a',1.55);
        }
        hall(X-11,0,z+.94,10,18,11.5,roofTile,2);
        if(imperial||military)hall(X-11,0,z+16,7.5,14.5,7,formal,1);
        for(let t=0;t<5;t++){
            const a=X+t*3.31,d=9.86+t*.49;
            rect(a,-d,3.42,d*2,.28,t%2?'#b9a57e':'#c7b28d','#5c503c',.54);
            seg([a+.24,-d,.38],[a+.24,d,.38],'#ead3a9',.69);
        }
        for(const s of [-1,1])seg([X+1,10.8*s,1],[X+15.3,13*s,.3],'#755133',2.5);
    }
    const plant=(x,y,h,t=0,willow=false)=>put(x,y,()=>tree(x,y,h,t,willow));
    const home=(x,y,w,d,tint,shop=false,rotate=false)=>{
        if(!ward.open(x,y,w,d))return;
        shadow(x+2,y+4,(w+d)*1.61,(w+d)*.63,.48);
        const h=8.18+rand()*3.53,attached=rand()>.72;
        put(x,y,()=>{
            c.save();c.translate(...p(x,y));
            if(rotate)c.scale(-1,1);
            const a=rotate?d:w,b=rotate?w:d;
            hall(0,0,0,a,b,h,tint,shop?-1:0);
            if(attached&&!shop)prism(a-2,b*.18,4,b*.6,0,h*.62,whiteStone,ink,.5);
            c.restore();
        });
    };
    // Continuous paving between the open gate and the raised drum hall.
    for(const s of [-1,1]){
        const a=Array.from({length:22},(_,i)=>-.95+i*.09);
        for(const v of a){
            shadow((X+2)*s,Y*v,17,7,.39,-.46);
            shadow(X*v,(Y+2)*s,18,7,.4,.46);
        }
    }
    rect(-X,-Y,X*2,Y*2,0,'#716446',ink,1.1);
    rect(-X+9,-Y+9,2*X-18,2*Y-18,0,'#9a8863');
    ward.base();
    const street=(x,y,w,d,color)=>{
        rect(x,y,w,d,0,color,'#655338',.94);
        const vx=w>d?7.2:w/4,vy=w>d?d/4:7.2;
        for(let i=x;i<x+w-.2;i+=vx)for(let j=y;j<y+d-.2;j+=vy){
            rect(i,j,Math.min(vx,x+w-i),Math.min(vy,y+d-j),.01,rand()<.5?'#fffac619':'#78543413','#77573869',.39);
        }
    };
    street(-8,-Y+10,18,Y*2-20,'#c6ae82');
    street(-X+11,-14,X*2-22,28,'#d2bd93');
    ward.river();ward.court();ward.accent();
    backSteps(false);backSteps(true);
    wall(false,-1);wall(true,-1);
    smallGate(false,true);smallGate(true,true);
    corner(-X+11,-Y+11,0);
    for(const s of [-1,1]){
        const tones=lake?['slate','jade','blue']:military?['ash','slate','blue']:kind==='sand'?['ash','plum','ash']:['slate','blue','ash'];
        for(const i of [-1,1]){
            const m=i*(X-13)*.5;
            const district=Y-36,band=(X-35)/3;
            for(let j=-1;j<=1;j++){
                const a=m+j*band,b=s*(28+rand()*4);
                const w=band*(.31+.067*rand()),d=district*(.091+.019*rand());
                home(a,b,w,d,tones[Math.floor(rand()*3)],j===0||i>0&&j===-1,s<0||j===0);
                if(j!==1||i<0)home(a+1.5,s*(Y*.51),w*.79,d*1.1,tones[Math.floor(rand()*2)],false,s>0);
            }
            const a=m-(X*.13),b=s*(Y-37);
            home(a,b,13.56,10.4,tones[0],false,true);
            home(m+14,b+2,9.72,12.3,tones[1]);
            for(let j=0;j<4;j++){
                const u=m+X*(j*.155-.24),v=s*(Y-19-rand()*4);
                if(ward.open(u,v,2,2))plant(u,v,15+rand()*11,j===1?ward.foliage:Math.floor(rand()*3),lake);
            }
            for(const [a,b] of [[m+17,s*Y*.54],[m-18,s*Y*.35],[m+7,s*Y*.69],[m-4,s*Y*.42]]){
                if(ward.open(a,b,1,1))plant(a,b,17+rand()*8,rand()>.24?ward.foliage:i>0?2:1,lake);
            }
        }
    }
    const palace=ward.center;
    shadow(palace+6,2,78,35,.71);
    put(palace,0,()=>{
        const a=big?26:id==='jing'?22:21,b=big?34:id==='jing'?32:27;
        const deep=id==='jing'||imperial;
        const level=deep?10:6;
        prism(palace-a-1,-b-1,a*2+2,b*2+2,0,3.5,whiteStone);
        prism(palace-a,-b,a*2,b*2,3.5,level-3.5,whiteStone);
        for(let j=0;j<6;j++)prism(palace+a+j*1.55,-8.5,1.55,17,0,(6-j)*level/6,whiteStone);
        for(const s of [-1,1]){
            const top=level+3.4;
            for(let v=8.5;v<=b;v+=4.32)seg([palace+a,s*v,level],[palace+a,s*v,top],'#fce8bc',1.25);
            seg([palace+a,s*8.5,top],[palace+a,s*b,top],ink,1.56);
            seg([palace+a,s*8.5,top+.37],[palace+a,s*b,top+.37],'#eee4c2',.78);
            seg([palace+a,s*9,top],[palace+a+9,s*9,3],ink,2.3);
            seg([palace+a,s*9,top+.34],[palace+a+9,s*9,3.27],'#ddc596',1.26);
        }
        hall(palace,0,level,a-6,b-6,16.6,formal,2);
        if(deep){
            prism(palace-a+7,-b+6,a*2-14,b*2-12,level+22.8,1.7,redStone);
            hall(palace,0,level+23.3,a-9,b-10,12.4,formal,1);
            hall(palace,0,level+41.3,a-13,b-16,9.37,formal,1);
            if(id==='jing')for(const s of [-1,1]){
                lantern(palace+a-8,s*(b-13),level+36,.68);
            }
        }else hall(palace,0,level+22,a-10,b-10,10,formal,1);
    });
    for(let y of [-1,1]){
        plant(X*.44,18*y,17,1);
        if(!lake)plant(21,18*y,19,0);
    }
    for(const node of queue.sort((a,b)=>a.z-b.z))node.draw();
    corner(X-11,-Y+11,1);corner(-X+11,Y-11,2);
    wall(false,1);wall(true,1);smallGate(false);gate();
    corner(X-11,Y-11,3);
    c.restore();
}
