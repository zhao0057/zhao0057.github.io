// Cutaway interiors. Furnishings, lamps and actors are drawn separately
// in walk order, so a table always occludes the feet on its back side.
import {makeCanvas,shade,image} from '../art/cast.mjs';
import {random} from '../roam/terrain.mjs';
import {gatheringFloor} from './gatherings.mjs';
import {ashFloor} from './banquet-halls.mjs';
import {lodgeFloor} from './beast-lodge.mjs';
import {yardLight} from './palace-practice.mjs';
import {wenFloor} from './wen-hall.mjs';
import {manorPlate} from './iron-manor.mjs';
import {court as sparring} from './court.mjs';
import {firebox,vessel,crafted,workshop} from './workshop.mjs';
import {fade,inkWash,siding,stamp,surround,block,daylight,carpet} from './finish.mjs';
import {waterside,waterCourt,openBay,landing,reflectedLight,sluice} from './waterRooms.mjs';

const floor=(x,y,z=0)=>[(x-y)*64,(x+y)*32-z];
const ink='#2a1e19',nut='#67422e',copper='#b77645';
function brush(c){
    function shape(points,fill=null,stroke=ink,w=1.6){
        c.beginPath();for(const p of points)c.lineTo(...p);
        if(fill){c.closePath();c.fillStyle=fill;c.fill()}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
    }
    const line=(a,b,col=ink,w=1.6)=>shape([a,b],null,col,w);
    function oval(x,y,u,v,fill,stroke=null,w=1.6){
        c.beginPath();c.ellipse(x,y,u,v,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
        if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
    }
    return {shape,line,oval};
}
// Walls are drawn in their own flat coordinates. These are fixed parts of
// the cutaway; sliding or opening a story door never depends on this art.
function masonry(c,L,H,r,prison,side){
    const {line,shape,oval}=brush(c);
    block(c,0,0,L,H,'#25252a');
    let y=0,row=0;
    while(y<H){
        const h=Math.min(H-y,18+r()*7);
        let x=0;
        while(x<L){
            const w=Math.min(L-x,!x&&row%2?23:36+r()*40);
            if(w<4)break;
            const col=side>0?['#60666b','#636564','#77736b','#695f5b']:['#4e5053','#504d50','#555758','#555052'];
            const a=col[Math.floor(r()*col.length)];
            shape([[x+2,y+1],[x+w-2,y+.5],[x+w-.6,y+2],[x+w-1,y+h-2],
                [x+w-4,y+h-.7],[x+2,y+h-.8],[x+.6,y+h-3],[x+.5,y+2]],fade(c,x,y,x,y+h,a,'#444246'),null);
            line([x+2,y+1.5],[x+w-3,y+1.5],'#ebd7ae52',1.15);
            for(let j=0;j<14;j++)block(c,x+2+r()*(w-4),y+1+r()*(h-2),r()*4,.4+r(),j%2?'#10212b2d':'#cfb78d27');
            if(r()>.82&&w>28){
                const i=x+w*.5;
                shape([[i,y],[i-3,y+5],[i-1,y+8],[i-8,y+h-2]],null,'#22262ba8',.95);
            }
            x+=w;
        }
        y+=h;row++;
    }
    block(c,0,0,L,H,fade(c,0,0,0,H,'#181a26b8','#15162406','#18202c22','#080d19a3'));
    for(let j=0;j<35;j++){
        const u=r()*L,h=r()*65+8;
        block(c,u,7,2+r()*4,h,fade(c,0,9,0,h,'#1f292c66','#29343000'));
    }
    for(const z of [0,H-10])block(c,0,z,L,10,fade(c,0,z,0,z+10,'#746d65','#453f3d','#27232a'),dark);
    for(const x of [3,L-14])block(c,x,0,11,H,fade(c,x,0,x+11,0,'#2b2728','#5b4e3d','#443937'),dark);
    const blooms=prison&&side===-1;
    const x=blooms?L*.205:L*.59,w=blooms?123:87,h=blooms?83:62,t=blooms?44:32;
    block(c,x-10,t-10,w+20,h+21,'#68645f','#222026',2);
    block(c,x-6,t-5,w+12,h+11,'#29252a','#938979',1.15);
    block(c,x,t,w,h,fade(c,x,t,x,t+h,'#92acb5','#dddacc','#7e978e'),'#151922',2);
    c.save();c.beginPath();c.rect(x,t,w,h);c.clip();
    c.globalAlpha=.52;stamp(c,'p1813',x+w-7,t+h+29,120);c.globalAlpha=1;
    if(blooms){
        // A distant windowsill beyond the bars. Only the three yellow
        // roses are visible from the cell, never a clue drawn on the floor.
        block(c,x+12,t+11,w-24,32,'#665649','#675742');
        block(c,x+18,t+13,w-36,27,'#433c3a','#ccaa77');
        block(c,x+8,t+41,w-16,6,'#c29f71','#6c5d51');
        for(const n of [0,1,2]){
            const a=x+w*(2.5+n)/8,b=t+26+n%2*5;
            line([a,b],[a+2,t+40],'#556431',2);
            oval(a-3,b+8,3.4,1.8,'#677839');oval(a+3,b+6,3,1.5,'#748347');
            for(let i=0;i<6;i++)oval(a+2.9*Math.cos(i*1.047),b+2.9*Math.sin(i*1.047),2.7,2.35,i%2?'#f6cf45':'#f2b837');
            oval(a,b,2.15,2.15,'#be712e');
        }
    }
    c.restore();
    for(let j=1;j<8;j++){
        const a=x+w*j/8;
        block(c,a-2.3,t-2,4.6,h+4,fade(c,a-3,0,a+2,0,'#625a50','#3e4145','#20212a'),'#222027',1);
        block(c,a-1.8,t-2,.87,h+4,'#aab1ad75');
    }
    for(const z of [t-6,t+h+3])block(c,x-12,z,w+24,7,'#65615d','#171920',1.3);
    block(c,x-12,t+h+3,w+24,1.8,'#baa888');
}
const dark='#271d23';
// Intersecting roof poles and three visible facets of the command tent.
// The front is rolled away along the clipped corners, with no house stairs.
function tent(c,deck,r){
    const {shape,line,oval}=brush(c);
    const [ax,ay]=deck[0],[bx]=deck[1],mouth=(bx-ax)/2;
    const peak=[0,ay-220];
    for(const i of [7,0,1]){
        const [x,y]=deck[i],[u,v]=deck[(i+1)%8],L=u-x,H=144;
        const beam=i===0?'#5f3725':'#644530';
        c.save();c.translate(x,y);c.transform(1,(v-y)/L,0,1,0,0);
        block(c,0,-H,L,H,fade(c,0,-H,0,0,'#593827',i?'#b89163':'#dfbe86','#bd996f','#523c33'),ink,1.8);
        c.save();c.beginPath();c.rect(0,-H,L,H);c.clip();
        const width=L/5;
        for(let j=0;j<5;j++){
            const x=j*width;
            block(c,x,-H,width,H,fade(c,x,0,x+width,0,'#1d12163d','#fbe9a522','#fbe9a518','#2019265c'));
            for(let a=0;a<42;a++)block(c,x+r()*width,-r()*H,.65+r(),.5+r()*3,a%2?'#26191721':'#fbe4b21f');
        }
        for(let x=-64;x<L+24;x+=20)for(const t of [-1,1]){
            line([x,-9],[x+52*t,-73],'#422616',3.6);line([x,-9],[x+52*t,-73],'#9f643a',1.8);
        }
        for(const [z,height]of [[-H+10,18],[-77,9],[-16,16]]){
            block(c,0,z,L,height,'#3c5452','#4c2721',1.65);
            for(const j of [z+2,z+height-3])block(c,0,j,L,1.3,'#bd8f61');
            if(height>12)for(let a=0;a<L;a+=23){
                const b=z+height*.5;
                shape([[a,b],[a+11,b-6],[a+22,b],[a+11,b+6]],'#9d3f27','#e0b678',1.13);
            }
        }
        c.restore();
        if(i===0){
            const u=L*.5;
            for(const h of [-1,1]){
                const m=u+72*h;
                shape([[m-37,-H+12],[m+37,-H+12],[m+31,-37],[m,-15],[m-31,-37]],'#652827','#47211b',2.25);
                shape([[m-31,-H+15],[m+31,-H+15],[m+25,-39],[m,-22],[m-25,-39]],'#942e20','#bf8a49',1.85);
                shape([[m,-108],[m+17,-77],[m,-44],[m-17,-77]],'#2e5750','#d49643',2.45);
                oval(m,-77,7,7,'#d79e54',beam,1.55);
                line([m-36,-H+10],[m+36,-H+10],beam,5.2);
            }
        }
        for(const x of [3,L-5])block(c,x-4,-H-7,9,H+8,fade(c,x-4,0,x+5,0,'#59311f','#b67b4c','#43261c'),ink,1.7);
        c.restore();
    }
    for(const i of [7,0,1]){
        const [x,y]=deck[i],[u,v]=deck[(i+1)%8];
        const a=[x,y-144],b=[u,v-144],p=[x*.86,y-176],q=[u*.86,v-176];
        shape([a,b,q,p],fade(c,x,y-166,u,v-160,'#684530','#ca9b67','#745132'),ink,1.64);
        for(let j=0;j<6;j++){
            const f=j*.2,E=x+(u-x)*f,F=y+(v-y)*f;
            line([E,F-144],[E*.86,F-176],'#5b321f',3.2);
            line([E,F-146],[E*.86,F-176],'#d89d59',1.2);
        }
        line(a,b,'#371e1a',9.3);line(a,b,'#9b5631',6.6);
        line([x,y-146],[u,v-146],'#dca466',1.66);
    }
    // A shallow ridge above the far seam, kept open over the figures.
    shape([[-mouth*.86,ay-176],peak,[mouth*.86,ay-176]],'#946239',dark,1.7);
    for(const x of [-mouth*.66,-mouth*.31,0,mouth*.31,mouth*.66])line([x,ay-176],peak,'#573021',3.4);
    for(const i of [3,4,5]){
        const [x,y]=deck[i],[u,v]=deck[(i+1)%8];
        line([x,y],[u,v],'#422322',7.5);
        line([x,y],[u,v],'#c08d55',3.4);
    }
    for(const t of [4.12,5.88]){
        const [x,y]=floor(t,9.49);
        shade(c,x,y,29,9,.61);
        line([x,y],[x,y-38],ink,10.4);line([x,y],[x,y-38],'#91532b',7.6);
        for(const z of [16,20,24])oval(x,y-z,6.4,2.5,'#daa266',ink,1);
        oval(x,y-39,6,5,'#bd8946','#35221f',1.6);
    }
}
function woven(c){
    const {oval,shape,line}=brush(c);
    c.save();c.translate(...floor(5,5));c.scale(1,.5);
    for(const [a,col]of [[292,'#502b24'],[286,'#b67448'],[279,'#243f3e'],[245,'#db9455'],[241,'#873326'],[227,'#b18354']])oval(0,0,a,a,col,'#48251f',2.1);
    const mark=(a,d)=>[Math.cos(a)*d,Math.sin(a)*d];
    for(let j=0;j<48;j++){
        const a=j*Math.PI/24;
        shape([mark(a-.061,262),mark(a,274),mark(a+.061,262),mark(a,250)],j%2?'#bd6433':'#ba9366','#d4aa69',1.3);
        line(mark(a,288),mark(a,299),'#dcc19482',3);
    }
    oval(0,0,222,222,'#883927','#623121',1.6);
    for(let j=0;j<16;j++){
        const a=j*Math.PI/8;
        for(const r of [210,197]){
            shape([mark(a-.181,157),mark(a,r),mark(a+.181,157),mark(a,109)],r>200?'#c79b61':'#32504c','#603126',2.2);
        }
    }
    for(const sz of [142,132,117,111])oval(0,0,sz,sz,sz>132||sz===117?'#c69b5e':'#773121','#502d24',2);
    c.restore();
}
// The throne-room doors occupy full bays between paired, painted columns.
// Only lattice and silk panels are used. There is no identifying inscription.
function courtBay(c,L,H,high,r){
    const {line,shape,oval}=brush(c),cornice=high?38:25;
    const gold='#e3b369',vermilion=high?'#963123':'#7b3026',sage=high?'#285752':'#506353';
    block(c,0,0,L,H,'#542620',dark,2);
    const n=Math.max(1,Math.round((L-12)/100)),w=(L-15)/n;
    for(let i=0;i<n;i++){
        const x=7.5+i*w,u=x+w*.5,y=cornice+5,h=H-y-54;
        block(c,x,cornice,w,H-cornice,fade(c,x,0,x+w,0,'#431e1c',vermilion,'#57251f'),ink,1.6);
        block(c,x+7,y,w-14,h,fade(c,0,y,0,h+y,'#816344','#e7c277','#e5b369','#905642'),dark,1.5);
        c.save();c.beginPath();c.rect(x+7,y,w-14,h);c.clip();
        for(let a=-5;a<=6;a++){
            const t=u+a*16;
            for(let b=0;b<h+16;b+=16){
                const v=b+y;
                line([t,v],[t+8,v+8],'#853e22',1.52);
                line([t+8,v+8],[t+16,v],'#853e22',1.52);
                line([t+8,v+8],[t+8,v+24],'#70351f',1.48);
            }
        }
        if(high){
            const t=h*.49+y;
            oval(u,t,19.3,19.3,'#61231a',gold,2.1);oval(u,t,16,16,sage,'#d69953',1.2);
            for(let j=0;j<8;j++){
                const a=Math.PI*j/4,X=Math.cos(a),Y=Math.sin(a);
                shape([[u,t],[u+8*X-3*Y,t+8*Y+3*X],[u+14*X,t+14*Y],[u+8*X+3*Y,t+8*Y-3*X]],gold,'#8b5a30',.8);
            }
            oval(u,t,4.6,4.6,'#e3953f','#712919',1);
        }
        c.restore();
        block(c,x+6,H-46,w-12,32,'#6d2820','#df9c49',1.4);
        block(c,x+9,H-43,w-18,26,vermilion,'#4d221b',1.4);
        for(const t of [H-37,H-28])for(const a of [x+15,x+w-15])oval(a,t,1.8,1.8,gold);
        for(const y of [H-55,H-11])block(c,x,y,w,5,'#7c422a',dark,1);
    }
    const stone=fade(c,0,0,0,cornice,'#142930',sage,'#1c3536');
    block(c,0,0,L,cornice,stone,'#2a1719',1.4);
    for(const y of [2,cornice*.5,cornice-5])block(c,0,y,L,1.8,gold);
    const m=Math.max(1,Math.round(L/54)),step=L/m;
    for(let i=0;i<m;i++){
        const a=(i+.5)*step,b=cornice*.5;
        shape([[a-step*.42,b],[a,b-cornice*.33],[a+step*.42,b],[a,b+cornice*.33]],'#347974',gold,1.25);
        oval(a,b,7,4,'#bd643b','#f8cd76',1.2);
    }
    const columns=Math.max(1,Math.ceil(n/2));
    for(let i=0;i<=columns;i++){
        const x=7+(L-14)*i/columns;
        block(c,x-8,1,16,H,fade(c,x-8,0,x+8,0,'#4b1d1b','#c55331','#913222','#4c201d'),ink,1.3);
        for(const [y,w,h]of [[4,20,7],[12,14,7],[21,10,5],[H-22,9,5],[H-16,11,5],[H-10,13,10]]){
            block(c,x-w,y,w*2,h,y>H-14?'#7d7468':y<20?sage:'#b0582d',ink,1.1);
            block(c,x-w+1,y+1,w*2-2,1.7,y>H-14?'#b7ad93':gold);
        }
    }
}
function boarded(c,L,H,r,kind,snow){
    const {line}=brush(c);
    const paper=['sickroom','shrine','hall','garden'].includes(kind);
    const cold=kind==='snow'||kind==='north';
    const bright=cold?'#906144':paper?'#ac7047':'#af7140';
    block(c,0,0,L,H,fade(c,0,0,L,14,'#392524',bright,'#5e3626'),dark,2);
    const count=Math.max(1,Math.round(L/20)),w=L/count;
    for(let i=0;i<count;i++){
        block(c,i*w,0,w,H,i%2?'#2b19141b':'#44221a30','#3a201b',1);
        block(c,i*w+1,3,1,H-6,'#f1cf9648');
        for(let a=0;a<7;a++){
            const x=i*w+2+r()*(w-3),y=r()*(H-17);
            line([x,y],[x+r()*2-1,y+3+r()*14],a%2?'#4e241e32':'#f9b57530',.85);
        }
    }
    if(H>86&&L>78&&(paper||cold)){
        const x=14,y=22,u=L-28,h=H-57;
        block(c,x-3,y-3,u+6,h+6,'#482821',ink,1.1);
        block(c,x,y,u,h,fade(c,0,y,0,y+h,cold?'#80949b':'#b69862',cold?'#cbd7d0':'#f1ddb3',cold?'#e4e3cc':'#d7be88'));
        c.save();c.beginPath();c.rect(x,y,u,h);c.clip();
        if(cold){
            c.globalAlpha=.65;
            for(let i=0;i<1+u/103;i++)stamp(c,'p1815',x+45+i*101,y+h+29,83+r()*26,true);
            c.globalAlpha=1;
            if(snow){
                block(c,x,y+h-12,u,12,'#e1e7dc');
                for(let i=0;i<u*1.2;i++)block(c,r()*u+x,y+r()*h,1+r(),1+r(),'#fffeeea1');
            }
        }
        const n=Math.max(3,Math.round(u/15));
        for(let i=1;i<n;i++)block(c,x+u*i/n,y,i%4?2.3:5,h,'#563123');
        for(const t of [y+9,y+h-11])block(c,x,t,u,3.5,'#69462e');
        if(cold)block(c,x,y+h*.46,u,3.6,'#4c3129');
        c.restore();
    }
    for(const x of [0,L-11])block(c,x,0,11,H,fade(c,x,0,x+11,0,'#3d211d',bright,'#4c2c24'),ink,1.3);
    for(const t of [0,H-12])block(c,0,t,L,12,fade(c,0,t,0,t+12,bright,'#68412c','#411e1b'),ink,1.65);
}
function regionalWall(c,w,side,L,H,r,short){
    const {theme,style,rustic}=w.interior;
    if(short)return boarded(c,L,H,r,style,false);
    const royal=style==='royal'||style==='official'||style==='command';
    if(royal)return courtBay(c,L,H,style==='royal',r);
    if(L<104)return boarded(c,L,H,r,style,false);
    if(style==='snow'||style==='north')return boarded(c,L,H,r,style,style==='snow');
    if((style==='gallery'||style==='garden')&&L>176)return loftWindow(c,L,H,r,true);
    if(style==='tavern'&&side===-1&&L>160)return windowBay(c,L,H,r);
    if(style==='upstairs'&&side===-1&&L>236)return loftWindow(c,L,H,r,false);
    if(style==='sickroom'&&L>230)return windowBay(c,L,H,r);
    if(L<324)return boarded(c,L,H,r,style,false);
    return panel(c,theme,L,H,side,r,w.seed,rustic);
}
// The near return of a cutaway wall carries only a low rail. Exposed
// posts tie its section to the room rather than a floating wall panel.
function sill(c,{theme,style,t,edge}){
    const {shape,line,oval}=brush(c);
    const stone=theme==='prison'||['official','shrine','mill','cook'].includes(style);
    const red=theme==='wan'||['command','royal'].includes(style);
    const [hi,base,side,trim]=stone?['#736e69','#4d494b','#333036','#958c72']:
        red?['#ba6845','#882c23','#511e1e','#ffcb72']:['#bf8950','#84532f','#472922','#dcb87d'];
    const royal=style==='royal',depth=stone?.18:red?.13:.22,n=royal?5:stone?4:red?3:2,rise=stone?6:5,w=royal?1.2:stone?.78:red?1.02:.93;
    const p=(x,y,h=0)=>floor(edge+x,t+y,h);
    const block=(x,y,u,v,z,h,a,b,d)=>{
        shape([p(x,v,z),p(u,v,z),p(u,v,z+h),p(x,v,z+h)],b,ink,1.28);
        shape([p(u,y,z),p(u,v,z),p(u,v,z+h),p(u,y,z+h)],d,ink,1.28);
        shape([p(x,y,z+h),p(x,v,z+h),p(u,v,z+h),p(u,y,z+h)],a,ink,1.4);
    };
    shade(c,...p(n*.5*depth,0,-12),90,24,.7,-.46,'13,14,18');
    for(let i=0;i<n;i++){
        const a=i*depth,b=(i+1)*depth,z=-i*rise;
        block(a,-w,b,w,-32,z+32,red?'#b39872':hi,red?'#79604e':base,red?'#503d33':side);
        line(p(b-.026,-w+.02,z),p(b-.026,w-.02,z),red?'#ebd7b1':trim,1.64);
        if(red){
            block(a,-.71,b,.71,z-rise,rise,'#8e241d','#742322','#652128');
            for(const y of [-.65,.65])line(p(a,y,z),p(b,y,z),trim,2.2);
        }else if(stone){
            for(const y of [-.43,.36])line(p(a,y+i*.08,z),p(b,y+i*.08,z),'#181e27ba',1.3);
        }else for(let j=0;j<3;j++){
            const x=a+.05+j*.05;
            line(p(x,-w+.05,z),p(x,w-.05,z),'#5134205f',1.04);
        }
    }
    const h=stone?39:red?42:34;
    block(-.15,-w,0,w,-5,5,stone?'#46413e':base,side,side);
    for(const j of [-1,1]){
        const v=j*(w+.058),s=stone?.118:.085;
        block(-.18,v-s-.03,.1,v+s+.03,0,8,stone?hi:'#948167','#5f5243','#463832');
        block(-.125,v-s,.05,v+s,8,h-8,hi,base,side);
        for(const z of [10,h-8]){
            block(-.14,v-s-.014,.063,v+s+.014,z,3,stone?'#68625a':trim,stone?'#26282d':side,stone?'#24272e':side);
            if(stone)oval(...p(.064,v,z+2),1.75,1.9,'#bc9a66');
        }
        block(-.163,v-s-.023,.086,v+s+.023,h,5,hi,base,side);
        if(red){
            oval(...p(-.035,v,h+10),6,7,'#ad813c',ink,1.2);
            oval(...p(-.06,v,h+12),2.75,3.21,'#ffd780');
        }
    }
}
// A side that faces the camera is cut just below the deck. A side facing
// into the room carries a full wall. Concave returns use the same rule.
function sections(outline){
    return outline.map(([x,y],i)=>{
        const [u,v]=outline[(i+1)%outline.length],alongY=x===u;
        return {front:u<x||v>y,axis:alongY?x:y,lo:Math.min(alongY?y:x,alongY?v:u),
            hi:Math.max(alongY?y:x,alongY?v:u),alongY,depth:x+y+u+v};
    }).sort((a,b)=>a.depth-b.depth);
}
function windowBay(c,L,H,r){
    const {line}=brush(c);
    block(c,0,0,L,H,'#543224',ink,1.6);
    const x=17,y=17,w=L-34,h=H-51;
    block(c,x,y,w,h,fade(c,0,y,0,y+h,'#93afb0','#e7e0c0','#a5b8a3'),ink,2);
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    c.globalAlpha=.5;
    for(let j=0;j<5;j++)stamp(c,j%2?'p1813':'p1815',j*w/4+8,H+8+r()*31,150+j*9,j%2===1);
    c.globalAlpha=1;
    block(c,x,y,w,h,'#b4d3d82b');
    for(const t of [y+5,y+21,y+h-20,y+h-5]){
        block(c,x,t,w,3.5,nut,ink,.8);block(c,x,t,w,1,'#daa66d');
    }
    for(let j=0;j<=4;j++){
        const a=x+j*w*.25;
        block(c,a-3,y,6,h,nut,ink,1);block(c,a-2,y,1.2,h,'#dcae70');
        if(j===4)continue;
        const d=w*.25;
        for(let n=1;n<=5;n++)for(const z of [y+8,y+h-18])block(c,a+n*d/6,z,1.7,13,'#553226');
        for(let n=0;n<2;n++){
            const u=a+4+n*(d*.5-4),b=d*.5-4;
            line([u,y+23],[u,y+h-20],nut,1.84);
            for(const z of [y+23,y+h-20]){
                const dy=z===y+23?1:-1;
                line([u,z],[u+b*.5,z+15*dy],nut,2.2);line([u+b*.5,z+15*dy],[u+b,z],nut,2.2);
            }
        }
    }
    c.restore();
    for(const t of [0,12,H-34,H-11])block(c,0,t,L,t===12?4:11,fade(c,0,t,0,t+10,'#a46b48','#774233','#44271f'),ink,1.5);
    for(const x of [0,L-16])block(c,x,0,16,H,fade(c,x,0,x+16,0,'#3d211b','#855438','#472a21'),ink,1.55);
}
function wing(c,world,walls,r){
    const {theme,style,rustic}=world.interior;
    const {shape,line,oval}=brush(c);
    const banquet=theme==='wan',study=theme==='westStudy';
    for(const {front,alongY,axis,lo,hi}of walls){
        if(front)continue;
        const flip=alongY?-1:1,L=(hi-lo)*64;
        // A foreground return stands in front of the far recess in this
        // projection. Cut it at rail height, preserving continuous back walls.
        const cap=style?(axis>3.5&&hi>3.5||axis>1.6&&lo>4.4):
            banquet&&(axis>3||L<74&&lo>4)||study&&alongY&&axis>4;
        const H=cap?37:theme==='prison'?175:style==='royal'?185:rustic?146:171;
        c.save();c.scale(flip,1);c.translate(...floor(lo,axis,H));
        c.transform(1,.5,0,1,0,0);c.beginPath();c.rect(-1,-9,L+2,H+11);c.clip();
        if(openBay(c,world.interior.identity,L,H,flip,axis)){c.restore();continue}
        if(world.interior.wallArt)world.interior.wallArt(c,L,H,flip);
        else if(style){
            regionalWall(c,world,flip,L,H,r,cap);
        }else if(study&&axis<1&&alongY){
            panel(c,theme,L,H,flip,r,world.seed,false);
        }else if(study&&axis<1){
            windowBay(c,L,H,r);
        }else if(theme==='prison'){
            masonry(c,L,H,r,true,flip);
        }else if(banquet&&L>249){
            siding(c,{theme,seed:world.seed},flip,L/5,H,r);
            drape(c,L,H,r,true);
        }else{
            // Deep jambs of the west book bay and the red return panels
            // at the head of the reception hall.
            const wood=banquet?'#7f3022':'#704734';
            block(c,0,0,L,H,fade(c,0,0,L,20,'#452723',wood,'#42231d'),ink,2);
            const panels=Math.max(1,Math.round((L-16)/43)),w=(L-18)/panels;
            for(let i=0;i<panels;i++){
                const x=9+i*w,h=H-28;
                block(c,x,15,w,h,fade(c,x,15,x+w*.6,15,'#43221e',wood),dark,1.28);
                if(!banquet&&axis>2&&!cap){
                    for(let j=1;j<8;j++)block(c,x+j*w/8,21,1.6,h-10,'#f1c18836');
                    block(c,x+3,22,w-6,h-14,'#2b1c1317','#b6845c',1);
                }else if(!cap&&i%2===0){
                    block(c,x+3,18,w-6,h-6,'#38261928','#b07e50',1.6);
                    const m=x+w*.5,n=H*.48;
                    for(const t of [10,7]){
                        shape([[m-t,n],[m,n-t*1.6],[m+t,n],[m,n+t*1.6]],null,'#d2a361',1);
                        line([m,n+t*1.6],[m-t,n],'#d2a361',1);
                    }
                    oval(m,n,3,3,'#dfbd78',ink,.7);
                }else if(!cap)block(c,x+4,21,w-8,h-12,'#4a231d','#bb8346',1);
            }
            for(const x of [0,L-11])block(c,x,0,11,H,fade(c,x,0,x+11,0,'#47251f','#a66642','#43231e'),ink);
            for(const t of [0,H-11])block(c,0,t,L,11,fade(c,0,t,0,t+11,'#a66c40','#693824','#44231e'),dark,1.7);
            if(banquet&&!cap&&L>85){
                c.save();
                for(const j of [0,1,2]){
                    c.beginPath();c.moveTo(0,5);c.quadraticCurveTo(L*.5,55-j*7,L,5);
                    c.lineWidth=6;c.strokeStyle=['#541722','#bc3323','#de4f29'][j];c.stroke();
                }
                c.restore();
            }
        }
        c.restore();
    }
}
function loftWindow(c,L,H,r,pavilion){
    const {line,shape}=brush(c);
    const y=19,b=H-43;
    block(c,0,0,L,H,fade(c,0,0,0,H,'#7f6043','#3d3028'));
    c.save();c.beginPath();c.rect(12,y,L-24,b-y);c.clip();
    block(c,0,y,L,b-y,fade(c,0,y,0,b,'#abd0ca','#f6e2b0',pavilion?'#729892':'#bcad91'));
    for(let i=0;i<8;i++)stamp(c,i%3?'p1815':'p1813',i*L/7,b+63-r()*34,74+r()*65);
    if(!pavilion)for(let i=0;i<4;i++){
        const x=i*L*.3-20,w=L*.39,a=y+25+r()*17;
        shape([[x,a],[x+w,a+6],[x+w+24,a+42],[x-20,a+37]],'#5f6a68','#383c3a');
        for(let j=1;j<23;j++)line([x+j*w/23,a+j*.29],[x-20+j*(w+44)/23,a+37+j*.23],j%2?'#949d8e':'#404e52',1.8);
        line([x-1,a-1],[x+w+1,a+5],'#d3c496',3.2);
        line([x-20,a+37],[x+w+24,a+42],'#33362f',3.6);
    }
    c.restore();
    const n=pavilion?3:5;
    for(let i=0;i<=n;i++){
        const a=9+(L-18)*i/n;
        block(c,a-7,0,14,H,fade(c,a-7,0,a+7,0,'#4b3223','#ab7250','#543225'),ink,1.5);
        block(c,a-8,8,16,12,'#87513a',ink);
        if(i===n)break;
        const w=(L-18)/n;
        for(let j=1;j<=7;j++){
            const x=a+w*j/8;
            block(c,x-1,19,2,17,nut);
            block(c,x-1.5,b,3,H-b-4,nut,'#1c1513',.8);
            if(!pavilion&&i%2===1)block(c,x-1,34,2,b-34,'#4a3325');
        }
        block(c,a,34,w,3,nut,ink,.7);
        if(!pavilion&&i%2===0){
            for(let j=0;j<7;j++)block(c,a+10,y+2+j*3,w-20,2.9,j%2?'#b88c57':'#cfaa71','#7d5734',.4);
            for(const s of [18,w-18])line([a+s,y],[a+s,y+25],nut,1.4);
        }
    }
    for(const z of [0,b-2,H-7])block(c,0,z,L,z?7:14,fade(c,0,z,0,z+7,'#c38453','#663b2c','#402721'),ink,1.45);
}
function drape(c,L,H,r,gala){
    const {line,oval,shape}=brush(c);
    for(let i=0;i<5;i++){
        const w=L/5,x=i*w;
        for(let j=0;j<4;j++){
            c.beginPath();c.moveTo(x,8);c.quadraticCurveTo(x+w*.5,76-j*11,x+w,8);
            c.strokeStyle=['#601b22','#b12c24','#d8452e','#91251f'][j];c.lineWidth=j?6:9;c.stroke();
        }
        const u=x+w*.5;
        if(!gala||i%2===0)continue;
        line([u,41],[u,58],dark,1.8);
        shade(c,u,74,71,68,.4,0,'255,151,38');
        oval(u,74,19,21,fade(c,u-14,66,u+14,78,'#ab3020','#ffb350','#d32f1e'),'#682019',1.55);
        for(const a of [-12,-5,5,12]){
            c.beginPath();c.moveTo(u+a*.53,55);c.quadraticCurveTo(u+a*1.56,72,u+a*.5,93);
            c.strokeStyle='#93411d';c.lineWidth=.96;c.stroke();
        }
        for(const t of [53,91])block(c,u-10,t,20,5,'#99542c',dark,1.2);
        line([u,97],[u,108],nut,2);shape([[u-4,120],[u,100],[u+4,120]],'#bc2e21','#86331e',1);
    }
    for(let j=1;j<5;j++){
        const x=j*L/5;
        for(let i=-1;i<=1;i+=2){
            shape([[x,14],[x+i*11,42],[x+i*3,39],[x,44]],'#a6231c','#671f1b',1);
            oval(x+i*6,14,6.5,5.8,'#c93320','#70221c',1.2);
        }
        oval(x,14,4,4.5,'#e9502a','#822420');
    }
}
function panel(c,theme,L,H,side,r,seed,rustic){
    if(theme==='prison'||theme==='stoneRoom')return masonry(c,L,H,r,theme==='prison',side);
    if(['pavilion','guestGarden','lakeHall','riverFeast'].includes(theme)||['eastLoft','duel','moonLoft','tower'].includes(theme)&&side===-1)return loftWindow(c,L,H,r,!['eastLoft','duel','moonLoft','tower'].includes(theme));
    if((theme==='westStudy'&&side===-1)||(theme==='buddhist'&&side===-1)){
        // This wall must look like white plaster in moonlight. No painting,
        // potted plant, crack or visible secret door marks its centre.
        block(c,0,0,L,H,fade(c,0,0,0,H,'#9c9885','#dedbcd','#c6c7bc','#7a7774'),nut,1.6);
        block(c,0,0,L,H,fade(c,0,0,L,0,'#22253784','#2d45551a','#47577404','#2c394e59'));
        for(let j=0;j<1500;j++)block(c,r()*L,r()*H,.54+r()*2,.55+r(),j%2?'#7c6d571d':'#fffbdb21');
        for(const t of [0,H-16,H-7])block(c,0,t,L,t?7:14,fade(c,0,t,0,t+9,'#955c3d','#633e31','#3e2824'),ink,1.3);
        for(const x of [0,L-13])block(c,x,0,13,H,fade(c,x,0,x+13,0,'#3b2723','#885338','#3a2820'),ink,1.25);
        return;
    }
    const cook=theme==='kitchen'||theme==='bakery',temple=['shrine','memorial','prayer','buddhist','hermitage','sanctuary'].includes(theme);
    const mode=cook?'kitchen':temple?'shrine':rustic?'inn':theme==='yamen'?'palace':theme;
    siding(c,{theme:mode,seed},side,L/5,H,r);
    if(theme==='wan'||theme==='feast'||theme==='goldBasin')drape(c,L,H,r,theme==='wan');
    if((theme==='yamen'&&side===-1||temple&&side===1)&&theme!=='prayer'){
        const a=L*.5,w=L*.25,y=20;
        block(c,a-w*.5-7,y-6,w+14,H-42,'#522e24',dark,2.2);
        block(c,a-w*.5-2,y-1,w+4,H-52,'#d1a467','#311f1a',1.6);
        inkWash(c,a-w*.5,y,w,H-55,theme==='yamen'?2:1,r);
        for(const x of [a-w*.5-17,a+w*.5+4]){
            block(c,x,12,12,H-33,'#652321',dark,1.3);
            for(const t of [14,H-27])block(c,x,t,12,3,'#bd8847');
        }
    }
    if(cook||theme==='market'||theme==='maskshop'||theme==='teahouse'){
        const {line,oval}=brush(c);
        const x=L*(side===-1?.06:.41),w=L*.29;
        block(c,x,28,w,6,'#6b412a',dark,1.3);
        for(let i=0;i<6;i++){
            const a=x+13+(w-26)*i/5,h=37+Math.round(12*r());
            line([a,32],[a,h+11],nut,1.75);
            if(cook||theme==='teahouse'){
                if(i%3===0)oval(a,h+18,6.5,8.5,'#a88557',ink,1.4);
                else for(let j=-2;j<=2;j++){
                    oval(a+j*2,h+11+Math.abs(j)*3,2.4,6+r()*5,i%2?'#a73e26':'#ad8d40','#5e4227',.68);
                }
            }else{
                const col=['#8c3731','#2f645e','#b98a54','#455569'][i%4];
                block(c,a-7,33,14,h,col,nut,1);block(c,a-6,29+h,12,1.8,'#e3bc83');
            }
        }
    }
}
export function chamber(world){
    if(world.interior.manor)return manorPlate(world);
    const {theme,style,rustic,cols=9,rows=9,entry=[9,9]}=world.interior;
    const water=waterside(world.interior.identity);
    const swords=theme==='swordhall',camp=theme==='camp',boat=theme==='barge';
    const closed=theme==='prison'||theme==='stoneRoom',loft=['eastLoft','tower','moonLoft','duel','lakeHall'].includes(theme)||style==='upstairs';
    const temple=['shrine','memorial','prayer','buddhist','hermitage','sanctuary'].includes(theme),royal=theme==='palace';
    const r=random(world.seed),min=.47,xm=cols+.52,ym=rows+.52,max=9.52;
    const pic=makeCanvas(1998,1332),c=pic.getContext('2d',{alpha:false,willReadFrequently:true});
    c.scale(1.35,1.35);c.translate(740,269);c.lineJoin='round';c.lineCap='round';
    const {shape,line,oval}=brush(c);
    const material=(name,s=1)=>{
        const p=c.createPattern(image('t-'+name),'repeat');p.setTransform(new DOMMatrix().scale(s));return p;
    };
    const pad=image('t-'+(water||boat||theme==='lakeHall'||theme==='riverFeast'?'water':theme==='snowInn'||theme==='winterHut'?'snow':camp?'trail':rustic||swords?'grass':'slate'));
    const tiled=temple||royal||closed||['kitchen','bakery','court','yamen','ironhall','wan','reception','feast','fieldHall','goldBasin','scrollRoom'].includes(theme);
    const skin=material(style==='felt'?'rug':temple||closed?'stone':tiled?'slate':'timber',tiled?.99:.77);
    const box=(x,y,u,v,col,rim=null,lw=1.4,z=0)=>shape([floor(x,y,z),floor(x,v,z),floor(u,v,z),floor(u,y,z)],col,rim,lw);
    const wide=(a,b,u,v,s,k,z=0)=>line(floor(a,b,z),floor(u,v,z),s,k);
    const outside=theme==='lakeHall'||theme==='riverFeast'?'#0c324d61':theme==='watermill'?'#22363cd1':theme==='snowInn'||theme==='winterHut'?'#14283ec1':boat?'#09313866':camp?'#69462755':swords?'#26211767':closed?'#0a101be6':loft?'#171924d7':'#0e161de0';
    const skirt=swords||boat||camp?world:{...world,interior:{theme:'camp'}};
    const yard=surround(c,pad,water?.tint||outside,skirt);
    if(!swords&&!boat&&!camp){
        // Darken towards the cutaway perimeter. Keep the far tile colour
        // unchanged, so neither camera pan nor zoom reveals a hard seam.
        const a=floor((cols+1)*.5,(rows+1)*.5);
        c.save();c.translate(...a);c.scale(1,.56);
        const dusk=c.createRadialGradient(0,0,126,0,0,641);
        dusk.addColorStop(0,closed?'#56697f56':'#9e71465a');
        dusk.addColorStop(.6,closed?'#58677833':'#85664238');
        dusk.addColorStop(1,'#3c2a1600');
        c.fillStyle=dusk;c.fillRect(-660,-660,1320,1320);c.restore();
    }
    shade(c,...floor(cols/2+.7,rows/2+.55),cols*76,rows*39,.67);
    const {outline}=world.interior;
    const corners=outline?.map(a=>a.map(n=>n===0?min:n+.52))||[[min,min],[xm,min],[xm,ym],[min,ym]];
    const sides=sections(corners),deck=corners.map(a=>floor(...a));
    if(water)waterCourt(c,water,sides,floor,entry);
    // Section through a deck, stone foundation or full storey.
    if(!camp)for(const {front,axis:a,lo,hi,alongY}of sides){
        if(!front)continue;
        c.save();c.scale(alongY?1:-1,1);
        const depth=loft?56:22;
        shape([floor(a,lo),floor(a,hi),floor(a,hi,-depth),floor(a,lo,-depth)],closed?'#34303a':rustic?'#593625':'#573829',ink,3.2);
        line(floor(a,lo,-6),floor(a,hi,-6),closed?'#786f63':'#a2835d',3);
        for(let j=lo+.2;j<hi;j+=.6)line(floor(a,j,-5),floor(a,j,-depth+1),ink,1.45);
        if(loft)for(let j=lo+.09;j<hi;j+=.6){
            line(floor(a,j,-9),floor(a,j,-50),'#855537',4);
            line(floor(a,j-.05,-10),floor(a,j-.05,-48),'#af8951',1.1);
        }
        c.restore();
    }
    shape(deck,skin,ink,6);
    c.save();c.beginPath();for(const p of deck)c.lineTo(...p);
    c.closePath();c.clip();
    const tone=closed?'#1823357d':boat?'#8a513d37':tiled?'#6044272e':rustic?'#b2794752':'#3f241e68';
    if(outline)shape(deck,tone,closed?'#555159':'#e2b97d',5.3);
    else box(min+.035,min+.035,xm-.035,ym-.035,tone,closed?'#555159':'#e2b97d',3.3);
    if(!tiled&&!swords&&!camp){
        const n=Math.floor(cols*3.5),step=(xm-min)/n;
        for(let j=1;j<n;j++){
            const x=min+j*step;
            line(floor(x,min),floor(x,ym),'#2f20184a',2.2);
            for(let i=min+.4+r()*1.9;i<ym;i+=2.7)line(floor(x,i),floor(x+step,i),'#2a180e67',1.6);
        }
    }
    if(closed){
        // Earth in the joints, faint damp patches and a cold shaft of
        // light through the barred opening, distinct from the watch fire.
        for(let j=1;j<cols;j++){
            wide(min+j,min,min+j,ym,'#10182751',1.65);
            for(let i=min+(j%2?.7:0);i<ym;i+=1.37)wide(min+j-1,i,min+j,i,'#10182664',1.4);
        }
        for(let i=0;i<80;i++)shade(c,...floor(.9+r()*(cols-.9),.9+r()*(rows-.9)),13+r()*62,5+r()*21,.17,-.37,'6,22,26');
        if(theme==='prison'){
            box(.57,.56,4.95,ym,'#16233239');box(5.12,.56,xm,ym,'#95643b23');
            const back=outline?1.65:.65;
            box(5.7,back,9.35,back+3.01,material('timber',.42),'#372720',3.25);
            for(let j=1;j<11;j++)wide(5.7,back+.27*j,9.34,back+.27*j,'#39271783',1.5);
            for(let i=0;i<8;i++)shape([[.74,1.97+i*.235],[.74,2.15+i*.235],[3.8,2.69+i*.235],[3.8,2.53+i*.235]].map(a=>floor(...a)),
                fade(c,...floor(1,2.17),...floor(3.9,3.12),'#c4e5f58f','#bfddee42','#d4e5ee04'),null);
            for(let j=0;j<98;j++){
                const x=.7+r()*3.5,y=.8+r()*8.1;
                wide(x,y,x+r()*.11,y+r()*.21,j%2?'#b998675e':'#21171970',1.34);
            }
            for(const y of [2.5,4.5,6.5,8.5])wide(4.8,y,5.15,y,'#302829',4);
            for(const j of [.02,.16])for(const y of [2.5,6.5])wide(4.7+j,y,4.7+j,y+2,'#282934a4',2.5);
        }
    }
    const carpetPlan=({
        scrollRoom:[2.85,2.47,5.31,6.14,'#943829bf'],fieldHall:[3.71,2.15,6.28,8.1,'#3c6065b5'],moonLoft:[2.45,3.61,5.51,6.92,'#823848bd'],wan:world.interior.identity==='146.1'?[2.6,3.72,9.1,6.28,'#13504aea']:[2.6,3.32,9.1,6.68,'#8b241ccc'],yamen:[2.2,3.9,9.24,6.1,'#79261ad9'],
        camp:[2.26,2.26,7.74,7.74,'#854235a1'],palace:[3.18,1.93,6.82,9.1,'#9b2118ab'],
        court:[1.82,2.43,6.75,5.57,'#21504dc4'],reception:[3.72,2.65,6.28,9.1,'#244d49cd'],
        shrine:[3.56,1.38,6.44,4.62,'#ae6e2baa'],memorial:[.85,3.62,3.76,6.38,'#a76625ad'],
        bower:[3.53,2.69,6.46,5.23,'#85404dcc'],music:[2.2,1.68,5.85,4.54,'#42605fc8'],
        chamber:[.9,1.25,2.64,4.84,'#835242db'],eastLoft:[2.12,3.1,5.58,6.18,'#365653b4']
    })[theme];
    if(style==='felt'){
        woven(c);
        box(4.25,7.61,5.75,9.52,'#8a3828','#40251e',3);
        for(const j of [4.35,5.65])wide(j,7.61,j,9.52,'#c49a5f',3);
    }else if(style==='night-feast'){
        lodgeFloor(c,world,{box,floor});
    }else if(style==='leather'){
        yardLight(c,{box,floor},r);
    }else if(style==='practice'){
        wenFloor(c,world,{box,floor},r);
    }else if(style==='brothers'||style==='tournament'){
        gatheringFloor(c,world,{box,floor});
    }else if(world.interior.lightFloor){
        world.interior.lightFloor(c,world,{box,floor,wide,material});
    }else if(world.interior.ashes){
        ashFloor(c,{floor,box});
    }else if(carpetPlan){
        const [x,y,u,v,wash]=carpetPlan;
        box(x,y,u,v,material('rug',.66),ink,3.6);box(x,y,u,v,wash,'#cba66b',2.1);
        for(let j=0;j<3;j++){
            const d=.066+j*.059;
            box(x+d,y+d,u-d,v-d,null,j===1?'#ffe39e':'#4f231d',j===1?2.28:1.45);
        }
        if(camp)for(let i=0;i<5;i++)oval(0,320,146-21*i,73-11*i,i%2?'#9f422a':'#225451','#dfb766',1.6);
        else if(Math.min(u-x,v-y)>2.97)carpet(c,box,floor,x,y,u,v);
        else{
            const along=u-x>v-y,n=Math.round(Math.max(u-x,v-y)*1.6);
            for(let j=0;j<n;j++)for(let i=0;i<2;i++){
                const t=(j+.5)/n,a=along?x+t*(u-x):i?x+.3:u-.3,b=along?i?y+.3:v-.3:y+t*(v-y);
                shape([floor(a,b-.09),floor(a-.07,b),floor(a,b+.09),floor(a+.07,b)],'#f6c979',null);
            }
        }
    }
    const mat=({bambooHut:[2.83,3.74,5.22,6.39],market:[2.5,5.5,6.4,8.7],countryInn:[3.5,6.9,7.65,8.85],teahouse:[1.39,5.63,4.6,8.4],
        inn:[1.49,5.8,4.65,8.4],village:[2.78,2.75,5.52,5.68],fireside:[2,2.2,4.3,5.84],backInn:[.92,1.46,2.67,4.67],
        maskshop:[3.28,2.15,5.18,5.05],pavilion:[1.82,2.53,4.35,5.53],barge:[2.5,2.45,5.7,5.63]})[theme];
    if(mat){
        const [x,y,u,v]=mat;
        box(x,y,u,v,'#c1a06a69','#49362696',3);
        for(let k=y+.075;k<v;k+=.08)wide(x+.04,k,u-.04,k,Math.round(k*12.5)%3?'#e4c77e66':'#7153379c',1.4);
        for(const k of [x+.08,u-.08])wide(k,y,k,v,'#53664aaa',4);
    }
    if(!world.interior.lightFloor&&!['practice','leather','night-feast','brothers','tournament'].includes(style)&&!swords&&!camp&&!closed&&theme!=='ironhall'){
        // No window pattern against the unpierced west wall.
        if(world.interior.ashes){
            const [a,b]=floor(5.2,1.86);
            shade(c,a,b,258,87,.39,.46,'196,214,208');
        }else if(theme==='wan'){
            for(const x of [2,4,6])shade(c,...floor(x,1.89),102,63,.28,0,'254,185,87');
        }else if(theme==='westStudy'){
            shade(c,...floor(4,4.35),238,130,.42,0,'255,173,74');
            for(let i=0;i<9;i++)box(4.71+i*.23,.59,4.89+i*.23,2.46,'#c6e3fa31');
            for(const q of world.props)shade(c,...floor(q.x,q.y),67,22,.39);
        }else if(theme==='watermill'){
            // The waterwheel is fed by the stream beyond the wall.
            shade(c,...floor(1.72,3.21),168,68,.49,-.45,'145,192,191');
            sluice(c,floor);
        }else if(world.interior.identity==='156.2'){
            box(min,min,xm,ym,'#16233a56');
            shade(c,...floor(2.9,3.2),231,140,.38,-.41,'194,218,236');
        }else if(water)reflectedLight(c,water,floor);
        else daylight(c,world,{floor,box,min,max,rustic});
    }
    if(!swords){
        for(const q of [...world.spots,...world.props]){
            if(q.kind==='threshold'||q.kind==='speaker')continue;
            const [a,b]=floor(q.x,q.y);
            const bars=['bars','jamb','joint','gateLeaf'].includes(q.kind);
            if(bars){
                const d=q.flip?1:-1;
                shade(c,a,b,59,14,.77,d*.46,'12,11,20');
                shade(c,a+9,b+6,58,21,.35,d*.46,'12,11,20');
            }else{
                const shelf=['scrollCoffer','folioCabinet','curlShelf','folioChest','watchRack'].includes(q.kind);
                const table=['watchDesk','lampDesk','docket','meal','oblation','rail'].includes(q.kind)||outline&&['banquet','welcome','fret'].includes(q.kind);
                if(shelf||table||closed||theme==='westStudy'||style==='felt'){
                    shade(c,a+3,b+3,shelf?81:table?66:48,shelf?27:24,.49,q.flip?.46:-.46,'20,14,23');
                    shade(c,a+18,b+9,shelf?79:table?77:54,25,.24,.19,'22,16,29');
                }
            }
        }
    }
    c.restore();
    if(swords)sparring(c,{shape,line,oval,material,box,floor,min,max,r});
    else if(style==='felt')tent(c,deck,r);
    else if(outline)wing(c,world,sides,r);
    else for(const flip of [-1,1]){
        c.save();c.scale(flip,1);
        const H=boat?125:rustic?143:camp?128:closed?175:171;
        const piece=((flip===1?xm:ym)-min)/5;
        const loc=(p,z)=>floor(p,min,z),side='#39241c';
        const plane=(a,b,z,h,t,col=ink,w=1.5)=>shape([loc(a,z),loc(b,z),loc(b,z+h),loc(a,z+h)],t,col,w);
        const bar=(j,z,v,col=side,w=6)=>line(loc(j,z),loc(j,v),col,w);
        if(!camp){
            c.save();c.translate(...loc(min,H));c.transform(1,.5,0,1,0,0);
            c.beginPath();c.rect(-2,-5,piece*320+4,H+8);c.clip();
            if(world.interior.wallArt)world.interior.wallArt(c,piece*320,H,flip);
            else if(!openBay(c,world.interior.identity,piece*320,H,flip,min))
                panel(c,theme,piece*320,H,flip,r,world.seed,rustic);
            c.restore();
        }else for(let j=0;j<5;j++){
            const a=min+j*piece,b=a+piece;
            plane(a,b,0,H,'#b89e75');
            plane(a,b,0,27,'#433124',side,2);
            for(let i=1;i<6;i++)bar(a+i*piece/6,1,24,'#482c1e',1.13);
            plane(a,b,36,H-81,j%2?'#973e28':'#245351','#71431d',2.8);
            for(let i=1;i<9;i++){
                const x=a+i*piece/9;
                line(loc(x,39),loc(x+.04,H-47),'#d7ae766b',2.49);
            }
            for(const j of [a,b]){
                bar(j,0,H+4,side,15);bar(j,1,H+6,'#433124',10);
                bar(j-.046,1,H+2,'#bc8153',1.8);
            }
            plane(a,b,H-14,17,'#433124',side,2.6);plane(a,b,H-6,2,copper,null);
        }
        if(boat&&!water){
            const end=flip===1?xm:ym;
            for(let j=min;j<end-.2;j+=.85)bar(j,H,H+14,side,4);
            bar(end,H,H+14,side,4);
            plane(min,end,H+11,4,'#ce9054',side);
        }
        c.restore();
    }
    if(!outline)for(const a of [[min,min],[xm,min],[min,ym]])shade(c,...floor(...a),143,63,.36);
    // A short stepped threshold opens exactly on the exit hotspot. On the
    // east storey the treads face the courtyard, down one flight.
    if(!boat&&!camp&&!swords){
        // A recessed gate can face the street partway along a side wall.
        const gate=sides.find(({front,axis,lo,hi,alongY})=>{
            const i=alongY?0:1;
            return front&&Math.abs(axis-entry[i]-.5)<.04&&entry[1-i]>lo&&entry[1-i]<hi;
        });
        const right=gate?.alongY??(entry[0]===cols),t=entry[right?1:0],edge=gate?.axis??(right?xm:ym);
        c.save();c.scale(right?1:-1,1);
        if(water?.bridge)landing(c,water,t,edge,floor);
        else if(outline&&!loft)sill(c,{theme,style,t,edge});
        else{
            const steps=loft?6:3;
            for(let i=steps-1;i>=0;i--){
                const d=edge+i*.146,h=i*(loft?8:5);
                shape([floor(d+.15,t-.79,-h),floor(d+.15,t+.79,-h),floor(d+.15,t+.79,-h-7),floor(d+.15,t-.79,-h-7)],loft?'#4f3024':'#585458',ink,1.6);
                box(d,t-.79,d+.15,t+.79,loft?'#9c6242':'#938d82',ink,1.55,-h);
                wide(d+.14,t-.78,d+.14,t+.78,'#e1c08b',1.5,-h);
            }
            box(edge-.33,t-.83,edge,t+.83,closed?'#544e4d':'#7a472e',dark,1.7);
            for(const t0 of [t-.81,t+.81])wide(edge-.38,t0,edge+.03,t0,'#ad8357',2.2);
        }
        c.restore();
    }
    return {
        draw(c,x,y,s){
            c.save();c.translate(x,y);c.scale(s,s);
            yard.borders(c);
            c.drawImage(pic,-740,-269,1480,986.67);c.restore();
        },
        dispose(){pic.width=1;yard.clear()}
    };
}

const types=['stool','snack','ledger','mixing','clothwall','trader','hearth','brazier','board','bench','writing','desk','inkcase','counter','screen',
    'canopy','cushion','vase','crock','sack','basket','woodpile','splitwood','rack','ropes','incense',
    'swordstand','longswords','goldflute','armchair',
    'silkcase','kettle','pantry','teapot','tea','maskwall','maskrack','tray','tools','kitchen','scrolls','porcelain'];
// In sprite coordinates these pieces reach only the pawn's lower body.
// The existing foreground fade should engage only if there is overlap.
const lowFurniture={
    bench:[64,46],cushion:[27,19],stool:[32,32],prayerMat:[36,19],
    folioChest:[52,54],incense:[28,63],basin:[38,50],washbasin:[36,56],
    strawBed:[65,41],rushBed:[65,38],kettle:[33,52],bucket:[22,36],
    bowl:[25,22],windowSeat:[72,68],remedies:[48,59],basket:[34,51]
};
export function furnish(q){
    if(q.indoor&&q.furnitureArt)return q.furnitureArt(q);
    if((q.kind==='stool'||q.kind==='altar')&&!q.indoor)return null;
    if(!types.includes(q.kind)&&q.kind!=='bookChair'&&!crafted(q.kind))return null;
    const w=246,h=258,foot=192,res=1.77,img=makeCanvas(w*res,h*res),c=img.getContext('2d',{willReadFrequently:true});
    c.setTransform(res,0,0,res,w*res*.5,foot*res);
    if(q.design==='garden-jamb')c.translate(26,1);
    c.lineJoin='round';c.lineCap='round';
    const {shape,line,oval}=brush(c);
    const p=(x,y,z)=>[x-y,(x+y)*.5-z];
    const rod=(a,b,col,lw=2)=>line(p(...a),p(...b),col,lw);
    function box(x,y,z,w,d,h,t='#bc804b',f='#91512b',s='#65361f',rim=ink){
        const a=p(x,y+d,z+h),b=p(x+w,y+d,z+h),k=p(x+w,y,z+h);
        shape([a,b,p(x+w,y+d,z),p(x,y+d,z)],s,rim);
        shape([b,k,p(x+w,y,z),p(x+w,y+d,z)],f,rim);
        shape([a,b,k,p(x,y,z+h)],t,rim);
        if(w+d<18&&h<18)return;
        const g=z+h;
        if(h>4){
            rod([x+w,y+.9,g-1.45],[x+w,y+d-.9,g-1.45],'#ffcb864f',1.28);
            rod([x+w-.8,y+d,g-1.45],[x+.8,y+d,g-1.45],'#ffd68338',1.27);
            rod([x+w,y+1,z+1],[x+w,y+d-1,z+1],'#1a102248',1.4);
            rod([x+w-1,y+d,z+1],[x+1,y+d,z+1],'#1a10224e',1.4);
        }
        if(h>15){
            rod([x+w,y+d-1.5,z+2],[x+w,y+d-1.5,g-2],'#fedd9140',1.6);
            rod([x+w-1.6,y+d,z+2],[x+w-1.6,y+d,g-2],'#1d10234c',1.35);
        }
        if(w>=15&&d>=15){
            let n=Math.min(22,Math.ceil(w*d/113));
            const rng=random((w*74+d*67+z*41)|0);
            rod([x+w-1,y+1,g],[x+w-1,y+d-1,g],'#fdce8589',1.25);
            rod([x+w-1,y+d-1,g],[x+1,y+d-1,g],'#eaca8b70',1.3);
            rod([x+1,y+2,g],[x+1,y+d-1,g],'#21132669',1.26);
            for(let j=0;j<n;j++){
                const a=x+1.7+(w-3.4)*rng(),b=y+1+rng()*(d-5);
                rod([a,b,g+.1],[a+rng()-.5,Math.min(y+d-1,b+4+rng()*19),g+.1],
                    j%3?'#47243355':'#f4cf835e',.57+rng()*.57);
            }
        }
    }
    function cup(x,y,z,r=5,colour='#b9d5c0'){
        const [u,v]=p(x,y,z);
        oval(u,v,r*.64,r*.37,colour,ink,1.25);
        shape([[u-r,v-r*1.2],[u+r,v-r*1.2],[u+r*.59,v],[u-r*.59,v]],colour,ink,1.24);
        oval(u,v-r*1.2,r,r*.44,'#f0e3b5',ink,1.05);oval(u,v-r*1.2,r*.65,r*.28,'#884823');
    }
    const r=random(q.seed);
    const k=q.kind;
    const stroke=(col,w,...points)=>shape(points,null,col,w);
    const celadon=['#b7cdb6','#718e7b','#50675b'];
    const rosewood=['#995e3e','#6d3927','#4c2d22'];
    const ebony=['#605248','#403123','#352722'];
    const cloth=['#41665f','#963d33','#35455f','#c28749','#78734a'];
    function teapot(x,y,z=0,iron=false){
        const [cx,cy]=p(x,y,z);
        c.save();c.translate(cx,cy);
        const [light,middle,dark]=iron?['#917969','#58483b','#403431']:celadon;
        c.beginPath();c.ellipse(-8,-14,8,7,-.35,0,Math.PI*2);
        c.strokeStyle=ink;c.lineWidth=4.7;c.stroke();
        c.strokeStyle=light;c.lineWidth=2.2;c.stroke();
        pathSpout();
        function pathSpout(){
            shape([[4,-14],[11,-15],[16,-23],[20,-22],[17,-12],[10,-7]],middle,ink,1.25);
            shape([[6,-12],[12,-13],[16,-21],[14,-15]],light,null);
        }
        oval(1,-3,8,4,dark,ink,1.38);
        oval(1,-11,10,10,middle,ink,1.7);
        oval(3,-13,7.7,8,light,null);
        oval(1,-19,7,3.2,middle,ink,1.26);
        oval(1,-20,6.5,2.2,light,ink,1.18);oval(1,-23,2.4,2.3,middle,ink,1.09);
        stroke('#e3e2c1',1.25,[6,-15],[7,-12],[7,-10]);c.restore();
    }
    function flasks(x,y,z,scheme=0){
        const [u,v]=p(x,y,z);
        const [light,dark]=scheme?['#b76533','#73391d']:['#e2d5b2','#667e72'];
        oval(u,v,5.7,3,dark,ink,1);
        oval(u,v-7,8,8,dark,ink,1);
        oval(u+1,v-8,6.1,7.3,light,null);
        shape([[u-4,v-12],[u-3,v-18],[u+3,v-18],[u+4,v-12]],light,ink,1.04);
        oval(u,v-18,4.8,2.5,scheme?'#c65433':dark,ink,1.1);
        stroke(dark,1,[u-5,v-7],[u-1,v-4],[u+6,v-7]);
    }
    function mask(x,y,z,n,scale=1){
        const [u,v]=p(x,y,z);c.save();c.translate(u,v);c.transform(1,-.35,0,1,0,0);c.scale(scale,scale);
        const paper=n%2?'#ecd9b4':'#ba483c';
        const trim=n%2?'#98331f':'#f6ca7b';
        shape([[-10,-10],[-5,-14],[5,-14],[10,-10],[11,1],[6,9],[3,12],[-3,12],[-9,4]],paper,ink,1.4);
        for(const d of [-1,1]){
            shape([[d,-4],[d*7,-8],[d*9,-3],[d*6,-1],[d*3,0]],ink,null);
            stroke(trim,1.4,[d*4,-3],[d*6,-4]);
            stroke(trim,1.55,[d*1.9,-5],[d*6,-10]);
            stroke(trim,1.27,[d*2,1],[d*7,0],[d*5,4]);
        }
        shape([[-3,-12],[3,-12],[0,-6]],trim,null);
        stroke(ink,1.65,[-3,6],[0,4],[4,6]);stroke(trim,1.33,[-2,8],[2,8]);c.restore();
    }
    function silk(x,y,z,n){
        const col=cloth[n%5];
        box(x,y,z,28,17,4.6,col,col,'#534030');
        rod([x+2,y+4,z+5],[x+25,y+4,z+5],'#f0ce90',1);
        rod([x+2,y+12,z+5],[x+25,y+12,z+5],'#dbaa70',1);
        for(let i=0;i<5;i++)rod([x+2+i*5,y+7,z+5],[x+5+i*5,y+8,z+5],'#f1c47d',1.14);
    }
    shade(c,5,2,71,32,.53);
    if(q.flip&&q.indoor)c.scale(-1,1);
    if(crafted(k)){
        workshop(c,k,{p,box,rod,shape,line,oval,r,cup,teapot,flasks,rosewood,ebony});
    }else if(k==='armchair'||k==='bookChair'){
        for(const x of [-18,15])for(const y of [-17,17]){
            box(x-2,y-2,0,4,4,x<0?69:47,...rosewood);
            box(x-2.6,y-2.6,3,5.2,5.2,3,...ebony);
        }
        box(-22,-21,23,42,42,6,...rosewood);
        box(-16,-17,29,32,34,3,'#a2482d','#83361f','#572c1e');
        if(k==='bookChair'){
            box(-8,-13,32,20,27,4,'#d5b266','#e8d59a','#94713a');
            rod([-6,-12,36.5],[-6,13,36.5],'#764f28',2.2);
            for(let y=-10;y<=12;y+=5)rod([-8,y,37],[-4,y,37],'#efe1a7',1);
            box(3,-10,36,5,14,.85,'#efe2b4','#be914e','#d8b96b','#8e713d');
        }
        box(-18,-8,29,4,16,37,...rosewood);
        for(const h of [35,52,59])rod([-13,-6,h],[-13,6,h],'#d8a15a',1.4);
        oval(...p(-13,0,46),4.5,6,'#ac7440',ink,1.2);
        for(const y of [-17,17])box(-19,y-3,45,40,6,4,...rosewood);
        box(-22,-24,65,8,48,6,...rosewood);
        rod([-14,-21,69],[-14,21,69],'#d1a663',1.5);
    }else if(k==='swordstand'||k==='longswords'){
        const tall=k==='swordstand';
        if(tall)c.scale(-1,1);
        for(const y of [-36,36]){
            box(-16,y-5,0,31,10,5,...ebony);
            box(-8,y-3,4,6,6,86,...rosewood);
            box(-10,y-6,88,10,12,6,...rosewood);
            box(-8,y-4,92,7,8,4,'#c5a054','#ad7843','#6a452a');
        }
        for(const z of [7,59])box(-8,-42,z,6,84,5,...rosewood);
        if(tall){
            box(-8,-42,12,17,84,8,...rosewood);
            for(const [j,y]of [-33,-16,0,16,33].entries()){
                const [u,v]=p(2,y,19);
                c.save();c.translate(u,v);c.rotate(j%2?.058:-.043);
                const length=84-j%3*6;
                const shine='#f2eac6';
                shape([[-4,0],[-4,-length],[0,-length-14],[4,-length],[4,0]],'#8ea1a0',ink,1.5);
                shape([[.3,-1],[.3,-length-13],[3.1,-length],[3.1,-1]],shine,null);
                line([-2,-4],[-2,-length+2],'#52595b',1.4);
                shape([[-9,-length+7],[-8,-length+3],[0,-length+1],[8,-length+3],[9,-length+7],[0,-length+6]],'#c69242',ink,1.5);
                line([0,-length],[0,-length-21],ink,7.3);
                line([0,-length],[0,-length-21],j%2?'#87312a':'#225955',4.6);
                for(let m=0;m<5;m++)line([-2,-length-m*4],[2,-length-m*4-2],'#ebbd6c',1);
                oval(0,-length-21,4.1,3,'#c59345',ink,1.3);
                stroke('#9c2923',1.9,[3,-length-22],[10,-length-15],[8,-length+2]);
                line([8,-length-4],[7,-length+3],'#bd3829',3.8);
                c.restore();
            }
            box(3,-43,57,4,86,5,...rosewood);
        }else for(let j=0;j<3;j++){
            const z=26+j*27;
            for(const y of [-36,36]){
                box(-3,y-3,z-10,13,6,5,...rosewood);
                box(7,y-3,z-10,4,6,10,...rosewood);
            }
            const l=p(4,55,z),b=p(4,-24,z),a=p(4,-56,z);
            line(l,b,ink,10);
            line(l,b,['#244844','#803125','#59696b'][j],6.8);
            line(p(4,55,z+2),p(4,-24,z+2),j===2?'#fff6da':'#dbad5e',1.6);
            for(const y of [52,19,-21])rod([4,y,z+3.7],[4,y,z-3.7],'#e3b366',3.5);
            line(b,a,ink,7.4);line(b,a,'#603224',5);
            for(let n=0;n<6;n++)rod([4,-31-n*4,z+1.8],[4,-34-n*4,z-1.8],'#c6a26d',1.1);
            for(const [w,t]of [[6,ink],[3.7,'#d3a559']])rod([4,-27,z-10],[4,-27,z+10],t,w);
            oval(...a,4.2,4.2,'#d2a053',ink);
            stroke('#a93421',2.2,a,[a[0]+6,a[1]+11],[a[0]+4,a[1]+18]);
            line([a[0]+4,a[1]+16],[a[0]+4,a[1]+28],'#c03b27',4);
        }
    }else if(k==='hearth'||k==='brazier'){
        firebox(c,{p,box,rod,shape,line,oval,r},k==='hearth');
    }else if(k==='scrolls'||k==='pantry'||k==='maskwall'||k==='clothwall'){
        const masks=k==='maskwall',food=k==='pantry';
        box(-15,-47,1,30,94,19,...rosewood);
        box(-15,-47,20,4,94,84,...rosewood);
        for(const j of [-47,43])box(-12,j,19,27,4,87,...rosewood);
        for(let j=0;j<3;j++){
            const z=23+j*27;box(-14,-47,z-4,31,93,4);
            for(let i=0;i<5;i++){
                const x=2,y=i*17-35;
                if(masks)continue;
                if(k==='clothwall'){for(let n=0;n<=j;n++)silk(-7,y-8,z+4*n,(i+j+n)%5)}else if(food){
                    if(j===1||i===2)flasks(x,y,z+2,i%2);
                    else{
                        for(let n=0;n<=i%3;n++){
                            oval(...p(x,y,z+n*3+5),9,4.2,'#637b6f',ink,1.01);
                            oval(...p(x,y,z+n*3+7),10,4.2,'#e7ddbd',ink,1.02);
                            oval(...p(x,y,z+n*3+7),8,3,'#accaaf',null);
                        }
                    }
                }else if((i+j)%3===0){
                    for(let n=0;n<4;n++)box(-6,y-6,z+4*n,21,13,4,cloth[(i+n)%5],'#cfb78a','#44585a');
                }else{
                    for(let n=0;n<4;n++){
                        const b=-5+y+n%2*6,h=z+5+(n>1?7:0);
                        rod([-8,b,h],[11,b,h],ink,6.5);rod([-8,b,h],[11,b,h],'#dcc992',4.3);
                        oval(...p(11,b,h),2.6,2.9,'#ddc393',ink,.86);
                    }
                }
            }
        }
        box(-17,-51,103,35,100,5,...rosewood);
        // Masks hang from the front lip, in the clear gap between shelves.
        if(masks)for(let j=0;j<3;j++)for(let i=0;i<3;i++){
            mask(16,i*29-29,34.7+j*27,i+j,.78);
        }
        for(let n=0;n<4;n++){
            box(15,n*22-44,4,1.6,20,12,...rosewood);
            oval(...p(17,n*22-35,11),2.4,2.7,'#cc9f47',ink,1.05);
        }
    }else if(['porcelain','vase','crock','sack','incense'].includes(k)){
        vessel(c,{line,oval,r},k);
    }else if(k==='kettle'){
        box(-15,-18,0,29,34,14,'#9a7658','#865733','#79533f');
        teapot(-2,1,15,true);
        cup(8,10,15,4.5);
    }else if(k==='tools'){
        for(let j=0;j<4;j++){
            const x=-15+j*10;
            rod([x,0,4],[x+6,-4,73-5*(j%3)],ink,4.66);
            rod([x,0,4],[x+6,-4,73-5*(j%3)],'#b57946',2.8);
            if(j%2===0)oval(...p(x+6,-4,73-5*(j%3)),6,8,'#7b6958',ink,1.72);
        }
        box(-19,-10,0,38,20,26);
        for(const z of [5,22])rod([-18,10,z],[18,10,z],'#503420',2);
    }else if(k==='screen'){
        for(let j=-1;j<=1;j++){
            box(-4,j*35-18,0,8,33,110,'#aa7253','#a06843','#683b27');
            box(4,j*35-14,14,2,26,86,'#e5c48c','#dcc191','#a88c71');
            c.save();c.translate(...p(6,j*35+12,100));c.transform(1,-.5,0,1,0,0);
            inkWash(c,1,1,24,84,j+1,r);
            for(const y of [1,81])block(c,1,y,24,4,'#684633','#3d2822',.8);
            c.restore();
            for(const y of [j*35-15,j*35+10])box(1,y,0,7,5,5,...ebony);
        }
    }else if(k==='canopy'){
        // Three-quarter curtained frame, with a quilt folded at the foot.
        const wood=['#884c35','#713a2a','#452721'];
        for(const x of [-26,20])for(const y of [-46,40]){
            box(x,y,0,7,7,23,...wood);box(x-1,y-1,2,9,9,4,...ebony);
        }
        box(-27,-46,11,53,92,12,...wood);
        for(const y of [-43,-14,15]){
            box(26,y,12,2,27,9,...wood);
            rod([28,y+2,19],[28,y+25,19],'#bf8655',1.1);
            oval(...p(28,y+13,16),1.5,1.75,'#d89f59',ink,.79);
        }
        box(-25,-44,23,50,88,7,'#f1dcad','#c99e72','#976444');
        box(-22,-40,30,34,14,7,'#ebd7aa','#b59562','#864c36');
        for(const x of [-18,8])rod([x,-39,37.5],[x,-27,37.5],'#b97b54',1.4);
        box(-24,3,30,47,40,7,'#638076','#425952','#39514d');
        box(-24,-2,37,48,12,4,'#85998a','#546c5d','#3a544b');
        for(const y of [11,34]){
            rod([-22,y,37.5],[21,y,37.5],'#e4b979',1.5);
            for(let x=-18;x<18;x+=8)rod([x,y-3,37.5],[x+4,y+2,37.5],'#d5b979',1);
        }
        for(const x of [-24,24])for(const y of [-43,43]){
            box(x-2,y-2,20,5,5,88,...wood);
            box(x-3,y-3,88,7,7,6,...ebony);
        }
        for(const side of [-1,1]){
            const a=side*42,t=side;
            shape([p(24,a,102),p(25,a-t*28,102),p(26,a-t*16,79),p(26,a-t*5,55),
                p(28,a-t*10,21),p(29,a+5*t,21),p(26,a+t,56)],'#863d3b',ink,1.27);
            for(let j=0;j<4;j++){
                rod([27,a-t*(3+j*6),99],[28,a-t*(1+j),56],j%2?'#652733':'#c7664c',2.33);
                rod([28,a-t*(1+j),54],[29,a-t*(j*4-3),23],j%2?'#652733':'#be5d48',1.83);
            }
            rod([28,a+t*3,56],[28,a-t*7,56],'#e4b262',3.7);
        }
        box(-29,-48,96,58,96,10,...wood);
        for(let j=0;j<10;j++){
            const y=-42+9.3*j;
            rod([29,y,97],[29,y+4,103],'#cf9761',1.15);rod([29,y+4,103],[29,y+8,97],'#bf8f5b',1.15);
        }
        box(-30,-49,106,60,98,3,'#985039','#794431','#64312a');
        for(const x of [-27,26])rod([x,-46,109.5],[x,46,109.5],'#cf925e',1.7);
        for(const y of [-46,46])rod([-27,y,109.5],[26,y,109.5],'#bd7748',1.5);
    }else if(k==='cushion'||k==='ropes'){
        for(let j=0;j<4;j++)oval(0,-4-j*2,27-j,13,k==='ropes'?'#c99d60':'#b85339','#653e2a');
        oval(0,-11,18,9,k==='ropes'?'#554134':'#cf6449','#dbb064');
    }else if(k==='woodpile'||k==='splitwood'||k==='rack'){
        if(k==='rack'){
            for(const y of [-22,22])box(-3,y-3,0,6,6,73);
            for(let z=23;z<70;z+=24){
                box(-2,-29,z,6,58,5);rod([4,-37,z+6],[4,40,z+6],'#392c22',5);
                rod([4,-33,z+7],[4,39,z+7],'#d3a674',2.1);
            }
        }else stamp(c,'p1355',0,1,k==='splitwood'?75:85,false,true);
    }else if(k==='basket'){
        oval(0,-6,19,7,'#8d522c',ink,1.2);
        for(let j=0;j<6;j++)oval(0,-9-j*4.3,19+j,8+j*.55,j%2?'#ba8241':'#d89f53','#7e4d29',.88);
        for(let j=-4;j<=4;j++)line([j*4,-5],[j*5,-24],j%2?'#9c6138':'#a86e37',1.33);
        oval(0,-31,24,11,'#c38b51',ink,1.16);oval(0,-31,21.5,9,'#563a21',nut,.83);
        for(let j=0;j<10;j++){
            const x=r()*31-16,y=-28-r()*10;
            oval(x,y,5.6,4.7,['#80964b','#d96532','#b6a250'][j%3],'#583922',.91);
            oval(x+1,y-2,1.8,1.1,'#f4c371');
        }
        for(const [col,t]of [[ink,4.6],['#be8547',2.6]]){
            c.beginPath();c.moveTo(-18,-25);c.bezierCurveTo(-20,-74,12,-76,19,-38);
            c.strokeStyle=col;c.lineWidth=t;c.stroke();
        }
    }else if(k==='stool'){
        for(const x of [-11,8])for(const y of [-11,9]){
            box(x-2,y-2,0,5,5,20,...rosewood);
            box(x-2.5,y-2.5,2,6,6,3,...ebony);
        }
        for(const y of [-11,9])box(-11,y-1,8,20,3,3,...rosewood);
        box(-15,-15,17,30,30,5,...rosewood);
        for(let j=-12;j<=12;j+=4)rod([-13,j,22.3],[12,j,22.3],'#3a271e80',1.25);
    }else{
        const small=k==='bench',counter=k==='counter'||k==='maskrack'||k==='ledger'||k==='trader',desk=['writing','desk','inkcase'].includes(k);
        const office=k==='inkcase', tea=k==='tea'||k==='teapot';
        const a=small?9:office?27:23,b=small?34:counter?51:office?49:36,z=small?19:counter?45:tea?26:35;
        for(const j of [-a+3,a-3])for(const m of [-b+4,b-4])box(j-3,m-3,0,6,6,z);
        const wood=office?rosewood:tea?['#ad6b42','#995435','#6f3d25']:['#bc804b','#91512b','#65361f'];
        if(counter||office)box(-a,-b,5,a*2,b*2,z-4,...wood);
        box(-a-2,-b-2,z-7,a*2+4,b*2+4,8,...wood);
        for(let i=-a;i<a;i+=11)rod([i,-b,z+1],[i,b,z+1],nut,1.1);
        if(counter||office){
            for(let j=-b+6;j<b;j+=13){
                rod([a+.2,j,7],[a+.2,j,z-7],office?'#422820':'#5d361e',1.34);
                rod([a+.2,j+1.6,7],[a+.2,j+1.6,z-7],'#b97644',.95);
            }
            for(const v of [-1,1])for(const n of [0,1]){
                const j=v*(b-8);
                const l=n?z-8:9;
                rod([a+1,j,l],[a+1,j-v*7,l],'#d5a150',1.45);
                rod([a+1,j,l],[a+1,j,l+(n?-6:6)],'#d5a150',1.45);
            }
        }
        if(k==='goldflute'){
            box(-12,-36,z+1,24,72,2,'#623132','#4e2a25','#41211f');
            rod([-3,-34,z+8],[-3,34,z+8],ink,8);
            rod([-3,-34,z+8],[-3,34,z+8],'#d7a849',6.2);
            rod([-3,-32,z+10],[-3,32,z+10],'#f9e6a2',1.47);
            for(let i=0;i<6;i++)oval(...p(-3,-15+5*i,z+10),1.3,1,ink);
            for(const y of [-29,28])rod([-6,y,z+10],[-.3,y,z+8],nut,2);
            cup(13,22,z+2);
        }else if(k==='maskrack'){
            for(const y of [-b,b])box(-19,y,z,3,4,42,...rosewood);
            rod([-17,-b-2,z+42],[-17,b+2,z+42],ink,6);
            rod([-17,-b-2,z+42],[-17,b+2,z+42],'#b96734',3.1);
            for(let j=0;j<4;j++){
                const y=-39+25*j;
                rod([-17,y,z+42],[-17,y,z+26],nut,1.3);
                mask(-16,y,z+21,j);
                if(j%2===0)mask(15,y,z+14,j+1);
            }
            silk(-4,27,z+2,2);
        }else if(k==='mixing'){
            for(const j of [-1,1]){
                const [x,y]=p(0,j*17,z+8);
                oval(x,y,17,7,'#876350',ink,1.2);
                oval(x,y-6,19,8,'#e6c088',ink,1.3);oval(x,y-6,16,6.6,j<0?'#f2d9a4':'#955c37',nut,1.2);
                if(j>0)for(let i=0;i<13;i++)oval(x+r()*20-10,y-9+r()*5,3.3,1.7,i%2?'#71904f':'#974926');
                if(j<0)rod([-4,-18,z+14],[-10,-31,z+29],'#654835',4);
            }
            for(const y of [-6,3])rod([14,y-14,z+3],[14,y+9,z+3],nut,2.25);
        }else if(k==='ledger'){
            box(-10,-5,z+1,29,41,2,...ebony);
            for(let i=0;i<8;i++){
                const y=i*4.7-1;
                rod([-8,y,z+4],[16,y,z+4],'#d1994a',1.42);
                for(let j=0;j<6;j++)oval(...p(-7+(j<2?j*3.4:6+j*3.1),y,z+5),1.94,1.73,j<2?'#be8a46':'#ac5730',dark,.8);
            }
            box(-12,-41,z+2,27,26,3,'#dfca98','#997552','#a77844');
            for(let j=-8;j<=9;j+=4)rod([j,-36,z+6],[j,-26-r()*5,z+6],nut,1.03);
        }else if(k==='trader'){
            for(let y=-39;y<42;y+=13){
                const n=(y+39)/13,col=cloth[(n+(q.seed%5))%5];
                rod([-16,y,z+8],[16,y,z+8],ink,12.5);
                rod([-16,y,z+8],[16,y,z+8],col,10.1);
                rod([-1,y,z+12],[2,y,z+12],'#e8c780',6.4);
                oval(...p(16,y,z+8),5.19,5.3,col,dark,1.1);oval(...p(16,y,z+8),2.45,2.48,'#eab971',dark,1);
            }
        }else if(k==='snack'){
            box(-24,-37,5,48,74,z-3,'#98262b','#803124','#723226');
            for(let y=-32;y<34;y+=9)rod([24.1,y,6],[24.1,y,z-3],'#b75636',2.15);
            rod([24,-37,10],[24,37,10],'#e5b867',1.67);
            teapot(-6,-16,z+3);cup(11,-14,z+4,5.6);
            const [x,y]=p(2,14,z+3);
            oval(x,y,20,9,'#dac596',dark,1.37);
            for(let i=0;i<7;i++)oval(x+10*Math.cos(i*.92),y-4+3*Math.sin(i*.92),5.4,3.3,'#e3a458',nut,1.1);
        }else if(k==='silkcase'){
            for(let j=0;j<3;j++)for(let i=0;i<=j;i++)silk(-14,-30+j*22,z+i*5+1,i+2*j);
        }else if(k==='kitchen'||k==='tray'){
            for(let i=0;i<3;i++){
                const [x,y]=p(-9,i*21-21,z+3);
                oval(x,y,13.5,6,'#977759',ink,1.37);
                oval(x,y,12,4.9,'#f8dea4',null);
                for(let j=0;j<9;j++)oval(x+r()*15-7,y-r()*6,3.2,2.5,['#d97640','#769551','#deb45f'][i],'#623a20',.68);
            }
            box(4,-23,z+1,17,39,2.6,'#cba772','#a77b45','#936144');
            for(let j=0;j<5;j++)rod([8,-8+j*4,z+4],[14,-6+j*4,z+4],'#6c9241',2.7);
            rod([11,-20,z+4],[12,-8,z+4],'#b3c1b0',5);
            rod([12,-20,z+4],[12,-30,z+4],ink,3.8);
        }else if(tea){
            box(-21,-29,z+1,42,56,2.1,...ebony);
            box(-19,-27,z+3,38,52,1.2,...rosewood);
            teapot(-5,-7,z+5,k==='tea');
            cup(-7,16,z+6,5);cup(8,14,z+6,5);cup(11,-11,z+6,5);
            const [x,y]=p(5,-28,z+5);oval(x,y,9,4,'#acbfa4',ink,1.34);
            for(let j=0;j<8;j++)oval(x+r()*10-5,y-r()*4,2.2,1.7,'#bd702b',nut,.89);
        }else if(office){
            box(-19,-17,z+1,39,36,2,'#e0c993','#b88b60','#977344');
            for(let j=-15;j<18;j+=4)rod([j,-8,z+3],[j,9-(j%5),z+3],'#633b23',1.07);
            for(const j of [-16,17]){
                rod([-23,j,z+4],[23,j,z+4],ink,5.5);
                rod([-21,j,z+4],[21,j,z+4],'#d0a458',3.63);
            }
            box(4,-38,z+1,15,11,4,...ebony);oval(...p(10,-33,z+5),5,3,'#221c1d',ink,.86);
            rod([-13,-28,z+2],[6,-35,z+5],'#c59e5e',2.8);
            rod([5,-35,z+5],[12,-36,z+5],'#312421',2.4);
            box(-17,25,z+1,17,12,9,...rosewood);
            box(-12,28,z+10,7,6,5,'#cea650','#b0662e','#915123');
            cup(13,31,z+2);
        }else if(k==='desk'){
            for(let j=0;j<3;j++){
                const y=-25+j*11;
                rod([-13,y,z+5],[14,y,z+5],ink,9);
                rod([-12,y,z+5],[14,y,z+5],'#e6c38b',7.34);
                oval(...p(14,y,z+5),3.8,3.8,'#ccb589',ink,1.05);
                rod([-2,y,z+9],[1,y,z+9],'#9a291f',6.5);
            }
            for(let j=0;j<2;j++)box(-15,10,z+2+j*4,28,17,4,...ebony);
            rod([-8,15,z+10],[9,15,z+10],'#cdb67e',2);
        }else if(desk){
            box(-9,-12,z+2,25,27,1.9,'#efd8a8','#b9844d','#ae8055');
            for(let j=-7;j<13;j+=4)rod([j,-7,z+5],[j,9-j%5,z+5],'#705437',1);
            for(let j=0;j<3;j++)box(-18,15,z+3*j,20,13,3,'#3e7765','#c9bf9f','#526961');
            cup(14,24,z+2);
        }else if(!small){
            for(let j=-1;j<=1;j++)cup(-3,21*j,z+2,6);
            oval(...p(11,3,z+2),13,6,'#e2c991',nut);
            for(let j=0;j<8;j++)oval(...p(12+r()*9,3+r()*9,z+5),3,2,j%2?'#ac4526':'#cf8e40');
            if(counter)for(let j=-1;j<=1;j++)cup(11,j*32,z,7.6,'#977452');
        }
    }
    const result={img,w,h,foot};
    if(q.indoor&&lowFurniture[k]){
        const [half,top]=lowFurniture[k];
        result.occlusion=(x,y)=>Math.max(0,Math.min(1,(top+y-31)/46,(half+17-Math.abs(x))/29));
    }
    return result;
}
