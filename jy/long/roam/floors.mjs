import {plate as P,brush} from './ink.mjs';
import {makeCanvas,shade} from '../art/cast.mjs';
import {random} from './terrain.mjs';
import {edge} from './edges.mjs';
import {relic} from './relics.mjs';
import {raft,tiles,distant} from './landforms.mjs';
import {facade} from '../town/houses.mjs';

const carpet={gold:'#9a5727b8',berry:'#8b2849be',jade:'#145854c8',ochre:'#98502acf',crimson:'#962f23bb',sage:'#4c6146cc'};
const riverfront=new Set(['boat','barge','winter','drawbridge','lakeside','pond','lion','cascade','remembrance','willowhall','ravine','duet','crossing','bluestone','wharf','lakeboat','coldpool','icebeach',
    'baqiao','misttower','marsh','tworivers','ferrypond','snowstream']);
const washes={moon:'#10243b7c',winter:'#36597b17',day:'#e9bd710b',late:'#d4883024',night:'#0f162772',dusk:'#713b2945',fire:'#45242b6c'};
const lights={moon:['#315474','#7bb7d4','#f8edbe'],night:['#222f43','#538397','#7999a0'],fire:['#652313','#ff722e','#ffd280']};
const slate=new Set(['slate','stone','shale']);
const A=.5;

function walls(c,g,r,X,Y){
    const {line,poly,grad,oval}=brush(c);
    const {wall:k,stage,time}=g.venue;
    if(!k)return;
    const prison=k==='dungeon'||k==='iron',fort=k==='fort',prayer=k==='prayer',lake=k==='barge'||k==='tower',inn=k==='inn';
    const palace=['study','palace','audience','silk','office','court'].includes(k);
    const shrine=['shrine','buddhist','oldtemple'].includes(k);
    const exterior=g.venue.area==='yard';
    const height=exterior?fort?99:89:prison?176:inn?137:lake?131:shrine?202:185;
    const color=palace?'#8e3825':prison?'#3d4343':shrine?'#713521':inn?'#674732':'#614238';
    const dark=prison?'#1f2d36':'#302423',bright=prison?'#899393':palace?'#dd9b59':'#aa7952';
    for(const side of [-1,1]){
        c.save();c.scale(side,1);
        const max=side===1?X:Y,h=height;
        const p=(s,z=0)=>P(s,A,z);
        const slab=(a,b,z,t,col,e=null,w=1.2)=>poly([p(a,z),p(b,z),p(b,t),p(a,t)],col,e,w);
        const band=(a,b,z,col,d=1.5)=>line(p(a,z),p(b,z),col,d);
        const post=(a,z,t,col,d)=>line(p(a,z),p(a,t),col,d);
        const N=Math.max(4,Math.round((max-A)/2.15)),pitch=(max-A)/N;
        if(k==='jade'){
            const rim=side===1?'#426c75':'#3c736e';
            slab(A,max,0,h,grad(p(A,h),p(A,0),'#6b979d','#d5e8d6','#9cc5c1','#619298'),rim,2);
            for(let i=0;i<9;i++){
                const z=i*21;
                band(A,max,z,rim,1.4);
                band(A,max,z+1.6,'#ddf4e2',1.15);
                for(let a=A+(i%2?.47:0);a<max;a+=.94){
                    post(a,z,z+21,rim,1.14);
                    for(let j=0;j<9;j++){
                        const x=Math.min(max-.21,a+r()*.74),v=z+2+r()*17;
                        line(p(x,v),p(x+.18*r(),v+r()*3),'#f4fff644',1.1+r()*2.2);
                    }
                }
            }
            for(let i=0;i<N;i++){
                const a=A+i*pitch,b=a+pitch,m=(a+b)*.5;
                slab(a+.16,b-.16,31,h-24,'#72aaaa86',rim,3);
                slab(a+.21,b-.21,34,h-27,'#ebffef3d','#dff6e8',2.35);
                if(i===2){
                    slab(a+.33,b-.33,46,h-38,'#d9f2e7','#75a79f',2.2);
                    for(let t=0;t<16;t++)line(p(a+.45+t*.08,46),p(b+.96+t*.08,1),'#eafffa1a',9);
                }
                post(a,0,h,'#3a7171',14);post(a+.06,0,h,'#c9eee0',10);
                for(const z of [8,20,h-22,h-8])band(Math.max(A,a-.13),a+.18,z,rim,3);
                for(let t=-2;t<3;t++){
                    const x=m+t*.33,z=h-12;
                    poly([p(x-.15,z),p(x,z-6),p(x+.15,z),p(x,z+6)],'#74a9aa','#eff9de',1.2);
                }
            }
            band(A,max,0,rim,7);band(A,max,2,'#d9f6dd',2);
            c.restore();continue;
        }
        slab(A,max,0,h,grad(p(A,0),p(A,h),...(prison||fort?['#252a2c','#535954','#696d67']:inn?['#76543d','#ba9062','#866b4a']:shrine?['#543932','#9c7042','#614334']:['#938677','#dbccae','#bcaa89'])),dark,2.3);
        if(prison||fort){
            for(let i=0;i<h;i+=15){
                band(A,max,i,'#141920a0',2.1);band(A,max,i+2,'#ffffff29',1);
                for(let a=A-(i%2?.31:0);a<max;a+=.69){
                    const start=Math.max(A,a),end=Math.min(max,a+.69);
                    post(start,i,i+15,'#13161491',1.9);
                    slab(start,end,i+2,i+14,r()<.51?'#fffcdf0d':'#101a1d0d');
                }
            }
        }
        for(let j=0;j<N;j++){
            const a=A+j*pitch,b=a+pitch,m=(a+b)*.5;
            const gate=k==='round'&&j===3&&side===-1;
            const window=!exterior&&(lake||prayer||j===1||j===3||(!prison&&j===4&&k==='study'));
            if(gate){
                c.save();
                c.translate(...p(m,74));c.transform(1,.5,0,1,0,0);
                oval(0,0,62,71,'#22281d','#69372b',9);
                oval(0,0,55,65,grad([0,-66],[0,60],'#f9df9b','#819760','#334137'),bright,3);
                c.clip();
                for(let i=0;i<52;i++)oval(r()*108-54,r()*54+7,r()*16+6,5+r()*12,i%2?'#93a263':'#516b48');
                for(let i=0;i<7;i++)line([r()*52+16,55],[r()*9+49,-75],'#405b36',2.8);
                c.restore();
            }else if(window){
                const w0=a+.18,w1=b-.18,lo=prison?76:lake?22:41,hi=h-(prison?24:31);
                const tint=lights[time]||['#f2e5bd','#fff3ca',inn?'#90a178':'#e7ba76'];
                slab(w0,w1,lo,hi,grad(p(m,hi),p(m,lo),...tint),dark,6.4);
                if(lake||k==='tower'){
                    slab(w0,w1,lo,lo+26,'#3d6976');
                    for(let i=0;i<19;i++){
                        const s=w0+(w1-w0-.32)*r(),z=lo+3+r()*19;
                        line(p(s,z),p(s+.23,z+6.6),'#bddecc8c',1.45);
                    }
                }
                if(!prison&&!prayer&&!inn&&!lake){
                    for(let i=0;i<26;i++){
                        const s=w0+.1+(w1-w0-.2)*r(),z=lo+5+r()*49;
                        oval(...p(s,z),3+r()*12,2+r()*6,'#495d3e24',null,1,r()*2-1);
                    }
                }
                if(stage==='roses'&&side===-1&&j===3){
                    // Ding Dian can see the far windowsill through his bars.
                    const f=relic({kind:'yellowroses',seed:g.seed});
                    const [x,y]=p(m,lo+12),s=.78;
                    slab(w0+.03,w1-.03,lo+1,hi-2,'#386462');
                    band(w0+.01,w1-.01,lo+11,'#9b7655',7);
                    c.drawImage(f.img,x-s*f.w*.5,y-s*f.foot,s*f.w,s*f.h);
                    f.img.width=f.img.height=1;
                }
                const count=lake?3:prison?6:7;
                for(let i=0;i<=count;i++){
                    const x=w0+(w1-w0)*i/count;
                    post(x,lo,hi,dark,prison?5:3.2);
                    post(x-.009,lo+1,hi-1,bright,prison?1.24:1);
                    if(prayer&&i<count){
                        for(let h=lo;h<hi-18;h+=19){
                            line(p(x,h),p(x+.21,h+15),dark,2);
                            line(p(x,h+15),p(x+.21,h),dark,2);
                        }
                    }
                }
                if(!prison&&!lake){
                    for(const z of [lo+8,lo+21,hi-25,hi-10])band(w0,w1,z,dark,2.4);
                    for(let n=0;n<count;n++){
                        const x=w0+(w1-w0)*(n+.5)/count;
                        post(x,lo,lo+21,dark,1.55);post(x,hi-25,hi,dark,1.55);
                    }
                }
                slab(w0-.02,w1+.02,lo-8,lo-1,color,dark,2);band(w0,w1,lo-2,bright,1.86);
            }else if(!prison&&!fort&&!exterior){
                if(inn){
                    for(let l=a+.1;l<b-.1;l+=.21)post(l,15,h-10,'#5337217d',1.7);
                }else{
                    slab(a+.14,b-.14,26,h-24,shrine?'#653a27':'#9b734c',dark,3.5);
                    slab(a+.22,b-.22,33,h-31,shrine?'#8d4b2b':palace?'#733621':'#cbae7a',bright,2.55);
                    if(shrine||palace){
                        const mid=h/2;
                        poly([p(m-.45,mid),p(m,mid+34),p(m+.45,mid),p(m,mid-34)],null,bright,2.3);
                        const [x,y]=p(m,mid);oval(x,y,13,16,null,bright,1.7,-.38);
                        for(let l=0;l<6;l++)oval(x+5*Math.cos(l*Math.PI/3),y+6*Math.sin(l*Math.PI/3),3,4,bright,null,0,l);
                    }
                }
            }
            if(!prison&&!fort){
                slab(a,b,0,gate?5:exterior?17:20,color,dark,2);band(a,b,4,bright,1.5);
                if(exterior){
                    for(let s=a;s<b;s+=.15){
                        line(p(s,h-7),p(s+.024,h+7),'#252e35',8);
                        line(p(s-.02,h-6),p(s+.012,h+7),'#607170',3.5);
                    }
                }
            }
            if(fort)slab(a,b-.68,h,h+29,'#6d706a',dark,2);
            else{
                slab(a,b,h-15,h+1,color,dark,2.7);
                band(a,b,h-11,bright,1.6);
                for(const n of [a,b]){
                    post(n,0,h+1,dark,17);
                    post(n,1,h+1,color,12.5);
                    post(n-.046,1,h+1,bright,2.35);
                    for(const z of [4,h-13])band(n-.112,n+.112,z,bright,3.6);
                    if(!exterior&&!prison){
                        slab(n-.17,n+.17,h-18,h-10,color,dark);
                        slab(n-.29,n+.29,h-9,h-3,color,dark);
                    }
                }
            }
        }
        band(A,max,1,dark,5.5);band(A,max,4,bright,1.36);
        if(!fort){band(A,max,h+2,dark,4.5);band(A,max,h,bright,2.2)}
        c.restore();
    }
}

function floor(c,g,r,X,Y){
    const {line,poly,oval,texture}=brush(c);
    const {stage:k,time,pave,rug}=g.venue;
    const surface=(a,b,d,e,color,border=null,width=1.5)=>poly([P(a,b),P(a,e),P(d,e),P(d,b)],color,border,width);
    const seam=(a,b,d,e,s,w)=>line(P(a,b),P(d,e),s,w);
    const square=slate.has(pave)&&k!=='ridge'&&k!=='coffin';
    const timber=pave==='timber',wet=riverfront.has(k),house=g.venue.area==='room';
    const X2=X+.015,Y2=Y+.015;
    if(house||wet||square){
        for(const flip of [0,1]){
            const p=(a,z)=>flip?P(a,Y,z):P(X,a,z),l=flip?X:Y;
            const wood=timber||k==='barge';
            const height=wet?25:18;
            poly([p(A,0),p(l,0),p(l,-height),p(A,-height)],wood?flip?'#684632':'#422e26':flip?'#65594c':'#393e40','#19171a',2.2);
            line(p(A,-3),p(l,-3),wood?'#b68b56':'#b1a58e',2.6);
            for(let m=A;m<l;m+=wood?.44:.73)line(p(m,-3),p(m,-height),'#181715ac',1.56);
        }
    }
    surface(A,A,X2,Y2,texture(pave,k==='winter'?.73:.68),'#392e20',3);
    c.save();c.clip();
    if(square){
        const edge=k==='prison'?.556:k==='prayer'?.48:k==='parade'?1.2:.86;
        const depth=k==='prison'||k==='prayer'?edge*1.89:edge;
        for(let a=A,i=0;a<X;a+=edge,i++){
            for(let b=A-(i%2&&depth>edge?.5*depth:0);b<Y;b+=depth){
                surface(a,b,a+edge,b+depth,r()<.45?'#ffffff0b':'#3325150c',pave==='shale'?'#201a1b72':'#39322e66',1.7);
                seam(a+.02,b+.014,a+edge-.02,b+.014,'#ffffe659',1.5);
                seam(a+.013,b+.02,a+.013,b+depth-.01,'#fff5d63a',1.15);
                if(r()<.23){
                    const t=a+edge*(.1+r()*.67);
                    seam(t,b,t+.06,b+.08,'#201e2443',1);
                    seam(t+.06,b+.08,t+.05,b+.13,'#201e2443',1.2);
                }
            }
        }
    }else if(timber){
        const plank=k==='drawbridge'?.44:house?.325:.38;
        for(let a=A;a<X;a+=plank){
            surface(a,A,a+plank,Y,r()>.64?'#ffe4ac1c':'#4418081a','#39261b91',2.17);
            seam(a+.015,A,a+.015,Y,'#eacc9846',1.7);
            const len=house?2.9:4.46;
            for(let b=A+r()*len;b<Y;b+=len)seam(a,b,a+plank,b,'#2f1f1a99',1.6);
            for(let i=0;i<24;i++){
                const x=a+.023+r()*(plank-.055),y=r()*(Y-A)+A;
                seam(x,y,x,y+r()*.46,i%3?'#3919102a':'#ffdfa137',1);
            }
        }
    }
    surface(A,A,X,Y,washes[time]||'#0000');
    if(k==='jadechamber'){
        surface(A,A,X,Y,'#8cc9c6ab');
        for(let i=0;i<160;i++){
            const x=A+r()*(X-A),y=A+r()*(Y-A);
            const a=P(x,y),b=P(x+.35*r(),y+.51*r());
            line(a,b,i%2?'#166f8021':'#edffff44',r()*3.5+.78);
        }
        shade(c,4,296,313,88,.32,0,'166,255,231');
    }
    if(k==='bonfire'){
        surface(A,A,X,Y,'#101c3c75');
        for(const [n,m,t] of [[430,196,.31],[304,132,.46],[206,82,.53]])
            shade(c,...P(6,6),n,m,t,0,'255,130,44');
        const center=P(6,6);
        for(let i=0;i<530;i++){
            const a=r()*Math.PI*2,rad=113+r()*92;
            const x=center[0]+Math.cos(a)*rad,y=center[1]+Math.sin(a)*rad*.5;
            oval(x,y,r()*6+1,1.3,i%3?'#6133172f':'#ffecc740',null,0,a+Math.PI/2);
        }
    }
    if(timber)surface(A,A,X,Y,house?'#48211835':'#67332037');
    if(!square&&!timber){
        const snow=pave==='snow';
        // A path follows a real route between the courtyard and the eaves.
        // It never points through the footprint of a room.
        for(const b of g.sites){
            const path=g.path(g.start,b,false)||[];
            let prev=P(g.start.x,g.start.y);
            for(const q of path){
                const p=P(q.x,q.y);
                c.save();c.scale(1,.5);
                const a=[prev[0],prev[1]*2],v=[p[0],p[1]*2];
                if(k==='peonies'){
                    const n=Math.ceil(Math.hypot(a[0]-v[0],a[1]-v[1])/18)+1;
                    for(let j=1;j<n;j++){
                        const x=a[0]+j*(v[0]-a[0])/n,y=a[1]+j*(v[1]-a[1])/n;
                        for(let z=0;z<17;z++)oval(x+r()*52-26,y+r()*52-26,4+r()*2,4+r()*2,z%2?'#ac986d':'#beac83','#5a5344',.8);
                    }
                }else if(snow){
                    // Irregular paired impressions follow the actual path.
                    // A broad translucent stroke made square corners in snow.
                    const len=Math.hypot(v[0]-a[0],v[1]-a[1]);
                    const theta=Math.atan2(v[1]-a[1],v[0]-a[0]);
                    for(let j=7;j<len;j+=19){
                        const d=(Math.floor(j/19)%2?1:-1)*(4+r()*2);
                        const x=a[0]+j*Math.cos(theta)-d*Math.sin(theta);
                        const y=a[1]+j*Math.sin(theta)+d*Math.cos(theta);
                        oval(x,y,6,3.3,'#7395ad44',null,0,theta);
                        oval(x,y+2,4,1.9,'#fafeff8c',null,0,theta);
                    }
                }else{
                    for(const w of [84,65,47])line(a,v,pave==='moss'||pave==='grass'?'#ad81451a':'#835f360d',w);
                }
                c.restore();
                prev=p;
            }
        }
        for(let i=0;i<454;i++){
            const x=A+r()*(X-A),y=A+r()*(Y-A);
            const t=snow?'#51698245':'#38281435';
            const [u,v]=P(x,y);
            if(snow&&r()<.41){
                const big=Math.min(x-A,X-x,y-A,Y-y)<.9;
                const s=r()*(big?33:6)+1;
                oval(u,v,s,s*.41,'#7997b732');
                oval(u-2,v-2,s,s*.4,'#fffefd9c');
            }else{
                oval(u,v,.85+r()*3.2,.74+r()*1.1,t);
                if(!snow&&r()<.23)line([u,v+1],[u+5,v],'#ffe6bc77',1.37);
            }
        }
    }
    if(k==='icebeach')raft(c,r);
    if(k==='roof')tiles(c,X,Y,r);
    if(rug){
        const a=rug==='crimson'?2.31:3.12,b=2.27,d=X-2.2,e=rug==='crimson'?Y-.18:Y-2.7;
        surface(a,b,d,e,texture('rug',.45),'#36221b',5.3);
        surface(a,b,d,e,carpet[rug],'#e7bc73',2.7);
        for(const i of [.06,.19,.25])surface(a+i,b+i,d-i,e-i,null,i===.19?'#fdd285':'#3f291e',1.75);
        for(const x of [a+.127,d-.127])for(let y=b+.2;y<e-.1;y+=.25){
            poly([P(x,y-.066),P(x-.056,y),P(x,y+.066),P(x+.056,y)],'#fcdd938c');
        }
        const [x,y]=P((a+d)*.5,(b+e)*.5);
        for(let n=0;n<6;n++)oval(x,y,49+n*5,24.5+n*2.5,null,n%3?'#e8ac5145':'#fedc988f',1.4);
        for(let n=0;n<14;n++){
            const t=n*Math.PI/7;
            oval(x+32*Math.cos(t),y+16*Math.sin(t),8,4,'#d7b4678c','#3625166b',1,t);
        }
    }
    if(g.venue.wall){
        for(const sign of [-1,1]){
            c.save();c.scale(sign,1);
            for(let a=A;a<Math.max(X,Y);a+=1.5){
                if(a>Math.max(X,Y)-.5)break;
                shade(c,...P(a,A+.3),167,79,.29,.39);
            }
            c.restore();
        }
        if(house){
            for(const j of [3.4,7.45]){
                const ha=lights[time]?'#a7e6fc16':'#fee7ab31';
                const fall=k==='prison'?3.2:4.8;
                const cut=(a,b,s,z=fall)=>poly([P(A,a),P(A,b),P(z,b+.36),P(z,a+.36)],s);
                for(let i=0;i<6;i++){
                    cut(j-.73+i*.26,j-.54+i*.26,ha,fall+r()*.11);
                }
            }
        }
    }
    if(k==='winter'){
        for(let j=0;j<48;j++){
            const t=r()*5.9;
            const [x,y]=P(9.05+r()*.37,3.85+t);
            oval(x,y,3.7,1.9,'#748da161',null,1,-.48);
            line([x-1,y+3],[x+2,y+2],'#fff8f0bb',1.8);
        }
    }
    for(const q of g.props){
        const [x,y]=P(q.x,q.y);
        if(q.kind==='fire'||q.kind==='hearth'||q.kind==='roast')shade(c,x,y,137,76,.64,0,'246,103,31');
        else if(q.kind==='feltTent')shade(c,x+(q.flip?-60:60),y+34,98,46,.6,0,'239,111,18');
        else if(['torch','lantern','brazier'].includes(q.kind))shade(c,x,y,112,56,.43,0,'249,178,68');
        else if(q.kind==='snowhome')shade(c,x+57*(q.flip?-1:1),y+45,98,50,.46,0,'253,190,103');
        else if(!q.low)shade(c,x+12,y+2,57,25,.21,.08);
    }
    c.restore();
    if(house||wet||square){
        const col=timber?'#573525':'#423d35';
        for(const w of [8,4.4,1.25]){
            const t=w===8?'#251e1b':w===4.4?col:'#cbac73';
            seam(A,Y,X,Y,t,w);seam(X,A,X,Y,t,w);
        }
    }
}

function fringe(c,g,r,X,Y){
    const {line,poly,oval}=brush(c);
    const k=g.venue.stage,time=g.venue.time;
    if(k==='drawbridge'||k==='boat'||k==='barge'){
        for(const edge of [A,Y]){
            const post=(a,h)=>P(a,edge,h);
            const draw=k==='drawbridge',color=draw?'#343c42':'#49352a';
            let prev;
            const h=draw?33:k==='boat'?14:22;
            for(let a=A;a<=X+.1;a+=.5){
                const el=post(a,draw?h+Math.cos(a*.72)*6:h);
                if(draw){
                    oval(...el,8.2,4.25,null,color,3.2,a%1?-.4:.5);
                    oval(...el,7.9,4.5,null,'#969c94',.92,a%1?-.4:.5);
                }
                if(prev){
                    line(prev,el,color,draw?3.2:7);
                    line([prev[0],prev[1]-1],[el[0],el[1]-1],draw?'#929495':'#ae7e48',1.55);
                }
                if(a%2===.5||a===X){
                    line(post(a,0),post(a,h+5),color,10);
                    line(post(a,0),post(a,h+5),draw?'#747b75':'#ac6a3c',4);
                    oval(...post(a,h+5),5,2.72,draw?'#a7a58e':'#d2965c',color,1.45);
                }
                prev=el;
            }
        }
    }
    edge(c,g,r,X,Y);
    if(k==='winter'||k==='boat'||k==='barge'||k==='drawbridge'){
        for(let i=0;i<236;i++){
            const [x,y]=r()<.5?P(r()*X,Y+2+r()*6):P(X+2+r()*7,r()*Y);
            line([x,y],[x+r()*22+6,y-.5],'#d1efeca0',.83+r()*1.65);
            if(i%4)line([x+6,y-4],[x+14,y-4],'#b5d2d598',1);
        }
    }
}

export function board(g){
    const v=g.venue,k=v.stage,X=g.cols-1.5,Y=g.rows-1.5;
    const wet=riverfront.has(k),house=v.area==='room',snow=k==='winter',night=v.time==='night'||v.time==='moon';
    const rng=random(g.seed^0x24110);
    const pixel=1.42,left=Y*64+267,top=258,w=(X+Y)*64+534,h=(X+Y)*32+490;
    const pic=makeCanvas(w*pixel,h*pixel),c=pic.getContext('2d');
    c.setTransform(pixel,0,0,pixel,pixel*left,pixel*top);
    const {texture,poly}=brush(c);
    const padName=wet?'water':house?'shale':k==='ridge'||k==='coffin'||v.pave==='cave'?'rock':
        v.pave==='snow'?'snow':g.kind==='desert'?'sand':v.wall||k==='roof'?'slate':'grass';
    const tint=k==='bonfire'?'#12182cd3':wet?snow?'#25475d4f':night?'#0e24358c':'#1c535350':house?'#120f14a6':night?'#0e2128a5':
        g.kind==='desert'?'#4c331766':g.kind==='snow'?'#34566b55':'#22302559';
    // Join the board to an infinite repeating outside layer. The pad is
    // painted directly on screen, so the map never exposes a canvas edge.
    if(v.summit)distant(c,rng,X,Y,v.pave==='snow',v.time==='late');
    if(k==='roof'){
        // The gate is at street level. The eaves cover the lower part of
        // the gate when looking down from the roof, not the other way round.
        const q=g.props.find(o=>o.kind==='gatehouse');
        const f=facade({...q,key:q.seed,large:true},g.kind);
        c.save();c.translate(...P(q.x,q.y));c.scale(-q.scale,q.scale);
        c.drawImage(f.img,-f.w*.5,-f.foot,f.w,f.h);
        c.restore();
    }
    shade(c,0,(X+Y)*16,(X+Y)*37,(X+Y)*18,.52,0,'20,22,27');
    floor(c,g,rng,X,Y);
    fringe(c,g,rng,X,Y);
    walls(c,g,rng,X,Y);
    if(k==='training'){
        const {line}=brush(c);
        const beam=(u,v)=>line(P(1,2,u),P(6.6,2,u),v[0],v[1]);
        beam(179,['#2d221d',13]);beam(181,['#75442c',8]);beam(184,['#b47c42',2]);
        for(const x of [1,6.6]){
            line(P(x,2,181),P(x,.5,184),'#3f281a',9);
            line(P(x,2,183),P(x,.5,186),'#995a31',4);
        }
    }
    let pad,far;
    return {
        draw(ctx,x,y,s){
            ctx.save();ctx.translate(x,y);ctx.scale(s,s);
            if(!pad){
                if(v.summit){
                    const hues=v.pave==='snow'?['#36526b','#87a9c3','#ccdee8']:v.time==='late'?['#9e7d67','#e0bea1','#92726a']:['#658286','#b9d5d0','#91afa7'];
                    pad=brush(ctx).grad([0,-200],[0,724],...hues);
                }else pad=brush(ctx).texture(padName,.82);
            }
            ctx.fillStyle=pad;ctx.fillRect(-5400,-3600,10800,7200);
            if(!v.summit){ctx.fillStyle=tint;ctx.fillRect(-5400,-3600,10800,7200)}
            if(snow){
                if(!far)far=brush(ctx).texture('snow',.73);
                const bank=[[-5400,-3600],[5400,-3600],[5400,480],[870,320],[505,405],[0,X*60],[-485,405],[-920,356],[-5400,505]];
                const draw=brush(ctx).poly;
                draw(bank,far);draw(bank,'#526d815a');
            }
            ctx.drawImage(pic,-left,-top,w,h);
            ctx.restore();
        },
        dispose(){pic.width=pic.height=1;pad=null}
    };
}
