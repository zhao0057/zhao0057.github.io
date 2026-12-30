import {districtHouse} from './district-houses.mjs';
import {plaqueName} from './venue.mjs';
import {felt} from '../landmarks/felt.mjs';
import {random} from '../roam/terrain.mjs';
import {fade} from './finish.mjs';
import {tileCourse,trim} from './trimwork.mjs';
import {makeCanvas,shade} from '../art/cast.mjs';
import {frontage,drawFrontage} from './frontages.mjs';
import {flowerStones} from './prefecture-herbs.mjs';
const rail='#382820',dark='#201e1c',wood='#7d3822',elm='#ab6133',edge='#d69352',brass='#d9ab61';
const glaze=[
    ['#202b31','#30414b','#4e6268','#779294','#a5b2a5'],
    ['#24322d','#30504a','#54746b','#799784','#aebe94'],
    ['#40251d','#693721','#995526','#c27833','#ebb664'],
    ['#2b3740','#486271','#718e9b','#abc2c9','#edeede'],
    ['#3e342b','#594535','#897052','#b18c61','#dec08a']
];
const blend=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
const P=(x,y,z=0)=>[x-y,(x+y)*.5-z];

// A broad arch contains open air. An upper roof can also reach a
// little way past a character's feet. Test three bands of the painted
// silhouette with a summed-area mask; no per-frame pixel readback.
function silhouette(img,w,h,foot){
    const W=Math.ceil(w/4),H=Math.ceil(h/4),stride=W+1;
    let sum;
    function prepare(){
        const m=makeCanvas(W,H),c=m.getContext('2d',{willReadFrequently:true});
        c.drawImage(img,0,0,W,H);
        const pixels=c.getImageData(0,0,W,H).data;
        sum=new Uint16Array(stride*(H+1));
        for(let j=0;j<H;j++){
            let n=0;
            for(let i=0;i<W;i++){
                if(pixels[(j*W+i)*4+3]>115)n++;
                sum[(j+1)*stride+i+1]=sum[j*stride+i+1]+n;
            }
        }
    }
    // Interpolate at the edge of a cell to avoid a visible flash every
    // four art pixels while the hero moves diagonally under an eave.
    function integral(x,y){
        const u=Math.max(0,Math.min(W,x*W/w)),v=Math.max(0,Math.min(H,y*H/h));
        const i=Math.min(W-1,Math.floor(u)),j=Math.min(H-1,Math.floor(v)),k=j*stride+i;
        const l=sum[k]+(sum[k+1]-sum[k])*(u-i);
        const m=sum[k+stride]+(sum[k+stride+1]-sum[k+stride])*(u-i);
        return l+(m-l)*(v-j);
    }
    function coverage(x,y,r,top,bottom){
        const x0=x-r,x1=x+r,y0=y-top,y1=y-bottom;
        return (integral(x1,y1)-integral(x1,y0)-integral(x0,y1)+integral(x0,y0))*w*h/(W*H*2*r*(top-bottom));
    }
    return (u,v)=>{
        const x=u+w*.5,y=v+foot;
        if(x<-24||x>w+24||y<3||y>h+128)return 0;
        if(!sum)prepare();
        const face=coverage(x,y,15,124,87),coat=coverage(x,y,22,87,30),boots=coverage(x,y,16,30,5);
        const overlap=Math.max(face*1.44,coat,boots*.62);
        const t=Math.max(0,Math.min(1,(overlap-.045)*1.055));
        return t*t*(3-2*t);
    };
}

// Every façade has its own timber frame, tiled eaves and shadow, drawn
// once in local coordinates. Horizontal reversal never mirrors a sign.
export function facade(q,biome,town=q.town){
    if(q.design==='wildflower')return flowerStones(q);
    const arch=q.arch||q.kind,large=!!(q.large||q.house);
    const design=frontage(q,biome,town);
    const special=['willow','parapet','screenwall','vermillion','moon','arch','royalArch','gatehouse','drum','camp','pagoda','platform','inscription','barge','embark','skiff','boat','bannerstand','festoon'];
    const full=q.house,gate=arch==='gate',well=arch==='well';
    const board=q.kind==='sign';
    const deck=arch==='dock',open=arch==='kiosk'||arch==='pavilion'||deck;
    if(!design&&!full&&!gate&&!well&&!open&&!board&&!special.includes(arch))return null;
    const r=random(q.seed||12);
    const snow=biome==='snow',sand=biome==='desert';
    const tiles=glaze[arch==='imperial'||arch==='royalArch'||arch==='vermillion'?2:arch==='cottage'?4:arch==='parapet'||arch==='arch'||arch==='white'?0:snow?3:sand?4:q.stop?.biome==='temple'?2:biome==='river'?1:r()<.34?1:0];
    const flip=q.flip?-1:1;
    const detailed=design&&!['wall','courtyard','porch','hawker','palaceWall','gardenWall','gardenWindow'].includes(design);
    const pagoda=arch==='pagoda',double=!!detailed;
    const high=large||detailed||q.flag&&design==='wall'||['festoon','arch','gatehouse','royalArch'].includes(arch);
    const passage=['gate','sideGate','battlements','palaceGate','palaceSide','gardenGate','porch'].includes(design);
    const bastion=design==='gate'||design==='sideGate'||design==='palaceGate'||design==='palace';
    const w=bastion?518:high?462:gate?274:250,h=bastion?654:pagoda?635:double?465:high?418:278;
    const foot=bastion?542:pagoda?531:double?364:high?309:195;
    const res=q.key?1.53:1.21;
    // Each facade is painted once, then read for silhouettes and pointer
    // masks. Keep this offscreen image local; the visible canvas stays fast.
    const img=makeCanvas(w*res,h*res),c=img.getContext('2d',{willReadFrequently:true});
    c.setTransform(res*flip,0,0,res,w*.5*res,foot*res);
    c.lineJoin='round';c.lineCap='round';
    function poly(p,fill,stroke=rail,width=1.8){
        c.beginPath();for(const v of p)c.lineTo(...v);
        if(fill){c.closePath();c.fillStyle=fill;c.fill()}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
    }
    const line=(a,b,t=dark,z=1.6)=>poly([a,b],null,t,z);
    const bar=(a,b,t,z)=>line(P(...a),P(...b),t,z);
    function oval(x,y,a,b,color,k,lw=1.5){
        c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill();
        if(k){c.strokeStyle=k;c.lineWidth=lw;c.stroke()}
    }
    const polish=trim(c,{poly,line,bar},random((q.seed||19)^6327));
    function box(x,y,z,w,d,h,top,front,side,outline=rail,lw=1.5){
        const l=P(x,y+d,z+h),a=P(x+w,y+d,z+h),b=P(x+w,y,z+h);
        poly([l,a,P(x+w,y+d,z),P(x,y+d,z)],side,outline,lw);
        poly([b,a,P(x+w,y+d,z),P(x+w,y,z)],front,outline,lw);
        poly([l,a,b,P(x,y,z+h)],top,outline,lw);
        polish.bevel(x,y,z,w,d,h);
    }
    function woodBox(x,y,z,w,d,h){
        box(x,y,z,w,d,h,edge,elm,'#673421',rail,1.6);
    }
    function pillar(x,y,z,h,size=5){
        box(x-size-1,y-size-1,z,size*2+2,size*2+2,6,'#ab9e83','#887d69','#605447');
        box(x-size,y-size,z+6,size*2,size*2,h-5,'#ba7b3d','#993b29','#57261c');
        const face=fade(c,...P(x+size,y+size,z),...P(x+size,y-size,z),'#622527','#bf5334','#80301e');
        poly([P(x+size,y+size,z+7),P(x+size,y-size,z+7),
              P(x+size,y-size,z+h-3),P(x+size,y+size,z+h-3)],face,null);
        bar([x+size,y+.3,z+9],[x+size,y+.3,z+h-3],'#df9059a1',1.17);
        if(size>=4.1){
            for(const j of [z+8,z+h-19,z+h-15]){
                bar([x+size,y+size,j],[x+size,y-size,j],'#301d20',3.32);
                bar([x+size,y+size,j],[x+size,y-size,j],'#d5a756',1.51);
                bar([x+size,y+size,j],[x-size,y+size,j],'#392329',3.3);
                bar([x+size,y+size,j],[x-size,y+size,j],'#9c6939',1.53);
            }
        }
        for(let j=0;j<2;j++){
            woodBox(x-(size+j*3),y-(size+j*3),z+h-14+j*6,(size+j*3)*2,(size+j*3)*2,4);
        }
    }
    function lantern(x,y,z,k){
        const [u,v]=P(x,y,z);
        c.save();c.translate(u,v);c.scale(k,k);
        shade(c,0,16,39,36,.32,0,'255,168,62');
        line([0,0],[0,9],dark,2.1);
        oval(0,20,10,12,'#9f2019',dark,1.8);oval(2,18,7.4,10,'#db3e21');
        oval(4,17,3.8,8,'#f58132');
        for(const a of [-.51,.48]){
            c.beginPath();c.moveTo(3*a,9);c.quadraticCurveTo(20*a,18,5*a,31);c.strokeStyle='#812821';c.lineWidth=.75;c.stroke();
        }
        for(const j of [9,30]){line([-6,j],[6,j],dark,3.3);line([-5,j],[5,j],brass,1.7)}
        line([0,32],[0,43],'#7e1a13',3.8);line([1,32],[1,42],'#d64b26',1.6);
        c.restore();
    }
    function plaque(x,y,z,name,width,height,suspended=false){
        name=plaqueName(q,name);
        if(!name)return;
        // The swept gate eave covers the beam. Suspend the board just below it.
        if(suspended)for(const side of [-22,20])woodBox(x-5,y+side,z+6,3,3,16);
        c.save();c.translate(...P(x,y,z));c.transform(flip,-.5*flip,0,1,0,0);
        c.fillStyle=rail;c.fillRect(-width*.5-2,-height*.5-2,width+4,height+4);
        c.fillStyle=fade(c,0,-height*.5,0,height*.5,'#111921','#21433b','#142a2c');c.fillRect(-width*.5,-height*.5,width,height);
        c.strokeStyle=brass;c.lineWidth=1.4;c.strokeRect(-width*.5+1,-height*.5+1,width-2,height-2);
        polish.gold(width,height);
        c.fillStyle='#ffe6ad';c.font='bold '+Math.round(height*.72)+'px STKaiti,KaiTi,serif';
        c.textAlign='center';c.textBaseline='middle';c.fillText(name,0,.75,width-10);c.restore();
    }
    function roof(w,d,z,h,ridge,scale=1,palette=tiles){
        const tiles=palette;
        const peak=P(0,-ridge,z+h),tip=P(0,ridge,z+h);
        const a=P(-w,d,z+13*scale),b=P(w,d,z+10*scale),f=P(w,-d,z+14*scale);
        function curve(p,q,t,v){
            const u=blend(p,q,t);
            u[1]+=Math.sin(t*Math.PI)*scale*v;
            return u;
        }
        const along=(p,q,t)=>curve(p,q,t,13);
        for(const [x,y,m,n,side] of [[a,b,tip,tip,true],[b,f,tip,peak,false]]){
            const count=Math.round((side?w:d)*.34);
            const end=Array.from({length:count+1},(_,i)=>along(x,y,i/count));
            poly([m,n,...end.slice().reverse()],tiles[0],dark,3.4);
            const glaze=fade(c,...blend(m,n,.5),...blend(x,y,.5),tiles[0],tiles[side?1:2],tiles[side?2:3],tiles[side?1:2]);
            for(let j=0;j<count;j++){
                const p=end[j],q=end[j+1],u=blend(m,n,j/count),v=blend(m,n,(j+1)/count);
                const rise=side?8:7;
                const c1=curve(u,p,.36,rise),c2=curve(u,p,.75,rise);
                const d1=curve(v,q,.36,rise),d2=curve(v,q,.75,rise);
                poly([u,c1,c2,p,q,d2,d1,v],glaze,tiles[0],.89);
                poly([u,c1,c2,p],null,tiles[side?2:r()>.65?4:3],1.3*scale);
                if(snow){
                    poly([u,c1,c2,blend(c2,p,r()*.67),blend(d2,q,r()*.67),d2,d1,v],j%2?'#ebf0e7':'#dfe9e7',null);
                }
            }
            tileCourse(c,m,n,end,scale,tiles,side,q.seed||0,snow);
            const low=end.map(([x,y])=>[x,y+5*scale]);
            poly([...end,...low.reverse()],tiles[0],dark,1.8);
            poly(end,null,tiles[3],1.85*scale);
            for(const [u,v]of end){
                oval(u,v+2*scale,1.86*scale,1.95*scale,tiles[side?2:3],tiles[0],.85);
                if(scale>.71)oval(u+.45*scale,v+1.72*scale,.73*scale,.7*scale,tiles[4]);
            }
        }
        for(const [s,t]of [[tip,a],[tip,b],[peak,f],[tip,peak]]){
            const l=[s,curve(s,t,.38,6),curve(s,t,.78,6),t];
            poly(l,null,tiles[0],6.3*scale);
            poly(l.map(([x,y])=>[x,y-2*scale]),null,snow?tiles[4]:tiles[3],2.1*scale);
        }
        for(const [k,[u,v]]of [a,b,f,tip,peak].entries()){
            const dir=k===0||k===3?-1:1;
            const p=[[u-dir*10*scale,v+7*scale],[u,v],[u+dir*6*scale,v-10*scale],[u+dir*7*scale,v-4*scale],[u+dir*4*scale,v+1*scale],[u-dir*4*scale,v+7*scale]];
            poly(p,tiles[2],tiles[0],1.9);
            oval(u+dir*4*scale,v-5*scale,1.4*scale,1.4*scale,brass);
        }
    }
    function lattice(x,y,z,w,h,side=false){
        const a=(u,v)=>side?P(x+u,y,z+v):P(x,y+u,z+v);
        poly([a(0,0),a(w,0),a(w,h),a(0,h)],side?'#54362b':'#673c28',dark,2.2);
        const glass=fade(c,...a(w*.5,h),...a(w*.5,0),
            side?'#5b3731':'#895038',side?'#be9058':'#ffe1a2',side?'#81624b':'#cb7f3e');
        poly([a(3,4),a(w-3,4),a(w-3,h-4),a(3,h-4)],glass,dark,1.4);
        if(h>25&&w>21){
            for(let i=5;i<w-1;i+=5.8){
                line(a(i,3),a(i,h*.26),'#50251f',1.71);
                line(a(i,h*.77),a(i,h-3),'#50251f',1.71);
            }
            for(const i of [4,w*.5]){
                const step=w*.5-4;
                for(const span of [.27,.77]){
                    line(a(i,h*span),a(i+step*.5,h*.52),'#491d1a',1.24);
                    line(a(i+step*.5,h*.52),a(i+step,h*span),'#491d1a',1.24);
                }
            }
            line(a(w*.5,3),a(w*.5,h-3),'#44251f',2);
        }else for(let i=6;i<w-2;i+=6)line(a(i,3),a(i,h-3),'#57291c',1.8);
        for(const f of [.26,.55,.78])line(a(2,h*f),a(w-2,h*f),'#56291c',1.75);
        line(a(1,1),a(w-2,1),edge,1.65);
    }
    function roofs(a,z,v=1,gold=false){
        box(-a,-a,z,2*a,2*a,25*v,'#c18c49',gold?'#ac462c':'#99643e','#693e28');
        const n=Math.max(3,Math.floor(a/9));
        for(let i=0;i<n;i++){
            const y=i*(2*a/n)-a,span=2*a/n;
            lattice(a+.2,y+1,z+3,span-2,18*v);
            lattice(y+1,a+.2,z+3,span-2,18*v,true);
        }
        for(const p of [-a,0,a]){
            pillar(a,p,z,24*v,2.85*v);pillar(p,a,z,24*v,2.85*v);
        }
        roof(a+24*v,a+26*v,z+24*v,33*v,Math.max(1,a*.42),.79*v);
    }
    function standard(x,y,z,h=95){
        const [u,v]=P(x,y,z);
        line([u,v],[u,v-h],dark,5.1);line([u+.6,v],[u+.6,v-h],edge,2.4);
        const q=[u,v-h];
        c.save();c.translate(...q);
        poly([[-2,4],[-24,1],[-33,6],[-54,3],[-41,18],[-56,31],[-28,34],[-12,28],[-2,29]],'#a03120',dark,1.8);
        poly([[-4,7],[-24,5],[-32,10],[-44,8],[-37,18],[-46,28],[-29,29],[-15,23],[-4,25]],null,brass,1.7);
        poly([[-22,10],[-29,17],[-22,23],[-16,17]],'#f1c875',dark,1);
        oval(0,0,4,5,'#e0b859',dark,1.45);c.restore();
    }
    function stoneBase(x,y,w,d,h){
        box(x,y,0,w,d,h,'#b1a893','#857b6d','#67655d',dark,2.35);
        for(let z=0;z<h;z+=11){
            bar([x+w,y,z],[x+w,y+d,z],'#48423c',1.4);
            bar([x,y+d,z],[x+w,y+d,z],'#514737',1.21);
            for(let j=y+((z/11)%2?17:7);j<y+d;j+=23)bar([x+w,j,z],[x+w,j,Math.min(z+11,h)],'#5a5146',1.18);
            for(let j=x+((z/11)%2?12:4);j<x+w;j+=22)bar([j,y+d,z],[j,y+d,Math.min(z+11,h)],'#4a433a',1.18);
        }
        box(x-1,y-2,h-3,w+2,d+4,5,'#cfc6b1','#a69883','#776e5e',dark,1.65);
    }
    function drum(x,y,z,s){
        const [a,b]=P(x,y,z);
        c.save();c.translate(a,b);c.scale(s,s);
        poly([[-24,-6],[-20,-57],[14,-69],[28,-18],[16,-16],[-13,-41],[-14,0]],'#703e28',dark,2.2);
        oval(-11,-46,22,26,'#ac4f33',dark,2.18);
        poly([[-9,-72],[13,-58],[13,-5],[-13,-20]],'#923620',null);
        oval(9,-34,22,26,'#e4ba79',dark,2.5);
        oval(9,-34,17,21,'#dfb578','#a44d2a',2.3);
        for(let i=0;i<16;i++){
            const a=i*Math.PI/8;
            oval(9+19*Math.cos(a),-34+23.5*Math.sin(a),1.6,1.63,'#633321');
        }
        line([28,-20],[36,-53],wood,3);oval(36,-53,4,4,'#9d3527',inkColor);
        c.restore();
    }
    const inkColor=dark;
    const nut='#65381e';
    if(design){
        const detail={q,c,town,biome,arch,P,r,snow,flip,box,woodBox,bar,poly,line,oval,polish,
            roof,drum,plaque,lattice,lantern,pillar,stoneBase,standard};
        if(!districtHouse(detail,design))drawFrontage(detail,design);
    }else if(arch==='festoon'){
        // Hanging row over the cross street. People can pass underneath.
        for(const y of [-138,138]){
            pillar(0,y,0,226,3.7);lantern(0,y,216,.83);
            const [j,k]=P(0,y,228);
            oval(j,k,4,6,brass,rail);
        }
        const cord=[];
        for(let j=0;j<=12;j++)cord.push(P(0,j*23-138,217-Math.sin(j*Math.PI/12)*14));
        poly(cord,null,rail,2.6);
        poly(cord.map(([x,y])=>[x,y-1]),null,'#c38c54',1.2);
        // Preserve the passing lanes on either side of the central lamp.
        for(const j of [1,3,5]){
            const z=217-Math.sin(j*Math.PI/6)*14;
            lantern(0,j*46-138,z,j===3?.98:.81);
        }
    }else if(arch==='bannerstand'){
        box(-11,-11,0,23,23,13,'#aa9478','#7b6550','#735a47');
        standard(0,0,12,116);
        for(let n of [13,24,35])bar([-11,0,n-6],[11,0,n+6],brass,1.45);
    }else if(arch==='skiff'||arch==='boat'){
        // An empty moored boat should not carry the travelling hero.
        const sail=arch==='boat'&&q.seed%3===0;
        const m=arch==='skiff'?1:r()*.23+.72;
        c.save();c.scale(m,m);
        for(let n=0;n<3;n++){
            const a=n*13;
            line([-84+a,4+a*.5],[20+a,31+a*.3],'#aff6dd55',1.54);
        }
        shade(c,4,2,99,34,.46,.24);
        const hull=[[-93,-36],[-66,-41],[-24,-34],[13,-19],[54,3],[91,25],[55,25],[22,21],[-15,9],[-55,-11]];
        poly(hull.map(([x,y])=>[x*.95,y+11]),'#5d3421',dark,2.15);
        poly(hull,'#b0773b',dark,2.39);
        poly(hull.map(([x,y])=>[x*.82,y*.75-2]),'#54311f','#edb468',1.73);
        for(let i=0;i<11;i++){
            const x=-68+i*12;
            line([x,x*.4-13],[x+5,x*.4+6],i%3?'#98623b':'#d29a5f',3.8);
        }
        for(const x of [-36,9,40]){
            line([x-13,x*.42+3],[x+11,x*.42-14],dark,6.36);
            line([x-13,x*.42+3],[x+11,x*.42-14],'#c79854',4.21);
        }
        line([-57,-35],[11,36],rail,5);line([-57,-35],[11,36],edge,2.44);
        poly([[-3,23],[4,22],[21,41],[14,42],[5,36]],'#a46d33',rail,1.46);
        if(sail){
            line([-17,-15],[-17,-122],rail,4.76);
            line([-17,-15],[-17,-122],edge,2.56);
            poly([[-30,-113],[16,-91],[27,-58],[23,-29],[-23,-51],[-29,-81]],'#d5b983',rail,2.1);
            for(let j=0;j<5;j++)line([-29+j,-107+13*j],[17+Math.sin(j*.63)*8,-84+12*j],nut,1.58);
            line([-17,-119],[-74,-35],rail,1.24);
        }else{
            oval(-19,-31,11,8,'#976433',dark);oval(-19,-34,11,4,'#be9a62',rail);
            for(let n=0;n<4;n++)oval(24,1-n*1.4,11-n*.77,4.8,'#d0ab65',nut,1.04);
            oval(24,-3,6,2.3,'#604329',rail);
            if(arch==='skiff'){
                line([59,16],[59,-22],rail,3.5);line([59,-22],[45,-22],nut,2.9);
                oval(45,-11,6,8,'#c23922',rail,1.4);oval(46,-12,3,6,'#ffb528');
            }
        }
        c.restore();
    }else if(arch==='barge'||arch==='embark'){
        shade(c,10,5,118,42,.42);
        const hull=[[119,2],[92,14],[23,28],[-41,21],[-91,10],[-112,-3],[-41,-18],[22,-21],[80,-13]];
        poly(hull.map(([x,y])=>[x*.95,y+11]),'#663d2c',dark,2.4);
        poly(hull,'#b27a40',dark,2.4);
        for(let j=0;j<13;j++){
            const x=-67+j*11;line([x,-10],[x,14],'#81522d',1.4);
        }
        for(const x of [-62,-20,26,61])for(const y of [-6,8]){
            line([x,y+5],[x,y-56],dark,5.4);line([x,y+5],[x,y-56],wood,2.9);
            if(x<60)poly([[x,y-48],[x+33,y-48],[x+33,y-9],[x+20,y-20],[x+3,y-12]],y>0?'#934738':'#b97551',rail,1.6);
        }
        for(let j=-69;j<60;j+=14){
            poly([[j,-54],[j+14,-54],[j+14,-42],[j,-42]],j%4?'#c0673c':'#c89242',dark,1.35);
        }
        poly([[-82,-55],[-58,-72],[47,-72],[77,-53],[44,-58],[-51,-58]],tiles[1],dark,2.1);
        for(let j=-5;j<5;j++)line([j*10,-70],[j*14,-60],tiles[3],1.57);
        for(const x of [-65,61]){
            oval(x,-37,7,10,'#ba321d',dark);oval(x+1,-39,4,6,'#feac42');
            line([x,-27],[x,-23],brass,1);
        }
        line([-97,-29],[-86,28],wood,4.1);line([-103,-33],[-95,-24],edge,2.1);
    }else if(arch==='camp'){
        shade(c,14,2,133,54,.51);
        const scale=large?1.86:q.role==='exit'?1.1:1.17;
        c.save();c.scale(scale,scale);felt(c,q.tint||'camp');c.restore();
        if(large)standard(-3,102,0,117);
    }else if(arch==='willow'){
        shade(c,12,3,93,37,.32);
        poly([[-15,2],[-8,-20],[-13,-73],[-8,-93],[-23,-120],[-36,-133],[-18,-123],[-1,-107],[13,-137],
            [30,-149],[19,-126],[3,-93],[7,-70],[3,-29],[8,-4],[17,1],[0,4]],'#684631',dark,2.8);
        poly([[3,-7],[-4,-37],[2,-95],[11,-118]],null,'#af8356',2.5);
        poly([[-9,-1],[-4,-21],[-8,-44],[-5,-57],[-6,-84],[-2,-61],[-4,-38],[-3,-21]],'#38252b',null);
        poly([[5,-9],[-1,-29],[2,-50],[5,-62],[3,-34],[3,-19],[12,-1]],'#966340',null);
        for(let i=0;i<12;i++)line([-5+i*.66,-8],[-9+i*1.5,-2],i%2?'#805c36':'#493325',1.05);
        for(let j=0;j<11;j++){
            const a=Math.sin(j*6.8)*44,b=-127+r()*34;
            oval(a,b,24,17,'#234938','#243931',2);
            oval(a+3,b-6,23,12,'#467651');oval(a+6,b-9,16,7,'#7d9845');
            const tuft=random((((q.seed||13)+j)*4747)|0);
            for(let k=0;k<22;k++){
                const u=a+tuft()*39-19,v=b+tuft()*20-16;
                oval(u,v,2.7+tuft()*3.1,2.5+tuft()*2.6,v<b-10?k%2?'#6d9549':'#71a056':k%2?'#396344':'#487849');
            }
        }
        for(let j=0;j<41;j++){
            const a=r()*116-63,b=-116-r()*20,h=53+r()*67;
            const sign=j%2?1:-1;
            const p=[];
            for(let i=0;i<=9;i++){
                const t=i/9;
                p.push([a+sign*(Math.sin(t*Math.PI)*12+t*11),b+h*t]);
            }
            poly(p,null,'#274733',2.3);
            for(let i=1;i<p.length;i++){
                const [x,y]=p[i];
                const s=(i+j)%3?sign:-sign;
                poly([[x,y-3],[x+5.5*s,y+2],[x+3.6*s,y+11],[x-1,y+3]],j%3===0?'#4a7639':i%2?'#76984a':'#6b8c3d',null);
                if((j+i)%4===0)line([x,y],[x+4*s,y+5],'#ccd172ad',.96);
            }
            poly(p,null,j%4?'#709249':'#b3b35c',1.03);
        }
    }else if(arch==='parapet'||arch==='screenwall'||arch==='vermillion'){
        shade(c,7,2,77,26,.43);
        if(arch==='parapet'){
            stoneBase(-18,-33,36,66,67);
            for(const y of [-32,1])stoneBaseTop(7,y,12,18,67);
            if(q.flag)standard(-2,7,65,83);
        }else{
            const red=arch==='vermillion';
            box(-7,-33,0,14,66,red?74:48,'#b9a991',red?'#a7442b':'#e5d8b8',red?'#783121':'#98836a');
            box(-9,-33,0,18,66,11,'#827563','#695b54','#4b413b');
            const z=red?70:46;
            polish.cornice(-7,-33,0,14,66,z,red,!red);
            box(-10,-33,z-4,22,66,7,'#8c7354','#6e4935','#523128');
            poly([P(0,-34,z+13),P(0,34,z+13),P(15,34,z),P(15,-34,z)],tiles[1],dark,2);
            for(let y=-33;y<34;y+=6)bar([0,y,z+13],[15,y,z],tiles[3],1.4);
            bar([0,-34,z+13],[0,34,z+13],red?'#ddae52':'#304341',3.4);
        }
        function stoneBaseTop(x,y,w,d,z){
            box(x,y,z,w,d,14,'#b9b09a','#7c7566','#60574b',dark,1.52);
            bar([x+w,y,z+12],[x+w,y+d,z+12],'#d2c2a0',1.6);
        }
    }else if(arch==='moon'){
        // Garden arch with a clear, walkable centre.
        const arch=(r,off=0)=>Array.from({length:32},(_,i)=>{
            const a=Math.PI*(i/31);
            return P(off,r*Math.cos(a),r*Math.sin(a)*1.27);
        });
        const a=arch(70);
        a.unshift(P(0,70,-1));a.push(P(0,-70,-1));
        for(const [col,lw]of [[dark,22],['#ded4ba',18],['#7c7766',6]])poly(a,null,col,lw);
        for(let y of [-71,71])stoneBase(-9,y-16,18,32,22);
        roof(16,44,89,19,23,.45);
    }else if(arch==='arch'||arch==='royalArch'||arch==='gatehouse'){
        const garden=arch==='royalArch';
        const small=arch==='gatehouse'&&!q.large;
        c.save();if(small)c.scale(.71,.71);
        shade(c,8,4,149,64,.46);
        if(!small){
            for(let s of [-1,1])stoneBase(-32,s<0?-108:58,64,50,71);
            for(let y of [-61,61])pillar(25,y,4,116,6.4);
        }else for(const y of [-73,73])for(const x of [-20,20])pillar(x,y,0,104,5.6);
        for(let y of [-96,-53,53,96])pillar(-25,y,small?0:69,small?111:48,4.8);
        woodBox(-28,-106,98,57,212,21);
        polish.beams(30,-104,99,208);
        for(let y of [-82,-57,-28,0,28,57,82])woodBox(-33,y-3,99,81,6,11);
        roof(48,126,120,42,81,.88);
        if(!small)roofs(38,149,.78,garden);
        for(let y of [-48,48])lantern(33,y,102,.96);
        if(!garden&&!small)standard(-16,99,77,104);
        if(q.name&&q.role!=='exit')plaque(37,0,104,q.name,83,22);
        c.restore();
    }else if(arch==='inscription'){
        shade(c,7,4,76,26,.43);
        stoneBase(-22,-34,44,68,12);
        box(-8,-23,11,16,46,80,'#aaa998','#868579','#686761');
        for(let y of [-13,-5,3,11])bar([9,y,24],[9,y,80],rail,1.7);
        roof(14,31,92,19,16,.41);
    }else if(arch==='drum'){
        shade(c,9,2,56,23,.45);
        drum(0,0,0,1.29);
    }else if(arch==='platform'){
        shade(c,0,0,176,64,.46);
        stoneBase(-72,-78,144,156,18);
        for(let j=-58;j<=70;j+=16)bar([-70,j,20],[72,j,20],'#afa794',1);
        for(const x of [-60,54])for(const y of [-63,63])standard(x,y,20,x>0?93:113);
        for(let j=0;j<4;j++)box(73+j*7,-20,0,7,40,15-j*3,'#a09176','#6f665b','#544d3f');
        drum(-20,1,20,1.34);
    }else if(arch==='pagoda'){
        shade(c,26,4,202,86,.52);
        stoneBase(-77,-77,154,154,17);
        box(-56,-56,19,112,112,48,'#bb8c4a','#d7ae65','#90553c');
        for(let j of [-54,-17,17,54]){
            pillar(56,j,17,58,5.5);pillar(j,56,17,58,5.5);
        }
        poly([P(57,-14,17),P(57,-14,60),P(57,14,60),P(57,14,17)],'#241c19',dark,2);
        // Shallow, splayed eaves with a separate gallery under each.
        // Four visible faces follow the cut of an octagonal tower.
        const gl=/万安/.test(q.name)?glaze[0]:glaze[1];
        const ring=(r,z)=>[[-r,0],[-r*.67,r*.248],[0,r*.348],[r*.67,r*.248],[r,0]].map(([x,y])=>[x,y-z]);
        const lip=(a,b,t,bend=4)=>{
            const [x,y]=blend(a,b,t);return [x,y+Math.sin(t*Math.PI)*bend];
        };
        for(let j=0;j<7;j++){
            const z=83+54*j,r=153-12*j,v=1-j*.052;
            const base=ring(r*.665,z-42),top=ring(r*.67,z+2);
            const cap=ring((r-12)*.706,z+24),edge=ring(r,z+5);
            for(let i=0;i<4;i++){
                const a=base[i],b=base[i+1],u=top[i],h=top[i+1];
                poly([a,b,h,u],i<2?'#783326':'#9e422c',dark,2.18);
                const p=(s,t)=>blend(blend(a,b,s),blend(u,h,s),t);
                const n=i===1||i===2?5:2;
                for(let k=0;k<n;k++){
                    const l=(k+.12)/n,m=(k+.88)/n;
                    poly([p(l,.18),p(m,.18),p(m,.86),p(l,.86)],i<2?'#422e25':'#573920',dark,1.29);
                    poly([p(l,.58),p(m,.58),p(m,.79),p(l,.79)],i<2?'#795335':'#c49759',dark,.78);
                    line(p((l+m)*.5,.2),p((l+m)*.5,.77),'#956234',1.11);
                    line(p(m,.15),p(m,.84),'#da914e',1);
                }
                line(a,u,rail,5.4*v);line(a,u,'#bf5832',3.4*v);
                line(p(0,.22),p(1,.22),rail,5.96*v);line(p(0,.24),p(1,.24),brass,1.11*v);
            }
            for(let i=0;i<4;i++){
                const a=edge[i],b=edge[i+1],u=cap[i],h=cap[i+1];
                const n=Math.ceil(Math.abs(a[0]-b[0])/4.4);
                const arc=Array.from({length:n+1},(_,k)=>lip(a,b,k/n,6.9*v));
                poly([...arc,...arc.slice().reverse().map(([x,y])=>[x,y+5*v])],gl[0],dark,1.55);
                poly([u,h,...arc.slice().reverse()],gl[i<2?1:2],gl[0],1.86);
                for(let k=1;k<n;k++){
                    const p=blend(u,h,k/n),t=arc[k];
                    poly([p,lip(p,t,.5,2.52*v),t],null,k%2?gl[i<2?2:3]:gl[0],1.12*v);
                    oval(t[0],t[1]+1.4,1.54*v,1.38*v,gl[3],gl[0],.74);
                }
                poly(arc,null,gl[3],1.2);
                for(const [p,t]of [[u,a],[h,b]]){
                    const tip=[t[0]+Math.sign(t[0])*5*v,t[1]-7*v];
                    poly([p,lip(p,t,.6,2.6),t,tip],null,gl[0],4.9*v);
                    poly([p,lip(p,t,.6,2.1),t,tip],null,gl[3],1.45*v);
                    oval(tip[0],tip[1],1.41*v,2.15*v,brass,rail,.72);
                }
            }
            if(j===6)for(let i=0;i<4;i++)poly([cap[i],cap[i+1],[0,-453]],gl[i<2?1:2],gl[0],1.75);
        }
        const apex=[0,-448];
        line(apex,[0,-512],dark,6.6);line(apex,[0,-512],brass,3);
        for(let j=0;j<7;j++)oval(0,-456-6.3*j,15-j*1.68,3.3,'#d29b40',dark,1.5);
        oval(0,-511,3.8,6.5,'#edc47e',dark,1.7);
        if(q.name)plaque(60,0,66,q.name,83,19);
    }else if(board){
        shade(c,14,3,43,15,.37,.18);
        box(-10,-10,0,20,20,6,'#af9b74','#7b6854','#574639');
        woodBox(-4,-4,6,8,8,96);
        for(const [y,z,a]of [[6,84,1],[-5,58,-1]]){
            c.save();c.translate(...P(0,y,z));c.transform(a,-a*.18,0,1,0,0);
            poly([[-33,-11],[26,-11],[42,0],[26,11],[-33,11]],'#85502c','#312019',2.2);
            line([-29,-9],[25,-9],'#dbac67',1.6);
            line([-31,9],[26,9],'#4e2c19',1.5);
            for(let j=-1;j<=1;j++)line([-24,j*4],[23,j*4],'#b37b47',.83);
            for(let j=-1;j<=1;j+=2)oval(-5,4*j,2,2,'#dec48a',dark,1.3);
            poly([[15,-6],[25,0],[15,6]],null,'#f3d093',2.7);
            c.restore();
        }
    }else if(well){
        shade(c,14,4,75,29,.44);
        for(let i=0;i<2;i++){
            oval(0,-i*9,43,23,'#7f715c',dark,2.2);
            oval(0,-9-i*9,43,23,'#bcb093',dark,2.1);
            for(let a=0;a<3.25;a+=.39)line([43*Math.cos(a),23*Math.sin(a)-i*9],[43*Math.cos(a),23*Math.sin(a)-9-i*9],rail,1.45);
        }
        oval(0,-18,32,16,'#252c2b',dark,2);
        oval(0,-15,28,11,'#265454','#305d57');
        for(const y of [-35,35])pillar(0,y,2,80,3);
        woodBox(-3,-47,75,6,94,7);
        line([0,-74],[0,-11],wood,2.1);line([1,-74],[1,-14],edge,1.2);
    }else{
        const span=gate?57:41;
        shade(c,16,5,92,27,.4);
        if(!gate)woodBox(-30,-43,1,62,86,7);
        for(const y of [-span+5,span-5])for(const x of (gate?[0]:[-26,26]))pillar(x,y,0,82,3.9);
        woodBox(-17,-span,76,34,span*2,7);
        if(!gate&&deck)woodBox(-26,-40,9,12,78,16);
        if(gate)plaque(19,0,54,q.role==='exit'?'':q.name,68,18,true);
        if(gate||!deck)for(const y of [-span+4,span-4])lantern(gate?10:34,y,78,.74);
        roof(gate?29:40,span+12,84,gate?34:48,span-7,.78);
    }
    return passage||design&&full?{img,w,h,foot,occlusion:silhouette(img,w,h,foot)}:{img,w,h,foot};
}
