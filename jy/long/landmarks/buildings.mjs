import {highlands} from './highlands.mjs';
import {thickets} from './thickets.mjs';
import {waterfront} from './waterfront.mjs';
import {vista} from './outcrops.mjs';
import {estate} from './estates.mjs';
// Local three-quarter drawing. One bitmap per newly visible destination, with
// a foot point shared by the map cell and the bronze threshold on the ground.
const ink='#251e1c',edge='#3c2a20';
const palettes={
    jade:['#273c3c','#365753','#4f6f61','#7d9580','#abb39a'],
    slate:['#253034','#3e5053','#556b6e','#788689','#a4aaa3'],
    ochre:['#512b20','#86411d','#a3622d','#c48639','#f7ca77'],
    blue:['#21303e','#334553','#465e6c','#678792','#a2aeb3'],
    snow:['#33414b','#637a89','#adc6cc','#dee9e7','#fff8df'],
    bronze:['#3b3927','#56553a','#716741','#9a884f','#cfb774']
};
const mix=(p,q,t)=>p.map((n,i)=>n+(q[i]-n)*t);
const frac=(n,s)=>((Math.imul(n+1,123457+s)^0x65f21)>>>0)%97/97;
function profile(point){
    const {id,biome,terrain}=point;
    const gold=id==='capital'||id==='luoyang'||biome==='temple';
    const snow=biome==='snow',sand=biome==='desert';
    const gate=biome==='city'||id==='yanmen'||id==='oldwall'||id==='hengyang';
    const court=biome==='court'||biome==='inn'||biome==='woods';
    const pier=terrain==='shore'||biome==='river'||id==='fengling'||id==='pass';
    let hash=0;
    for(const a of String(id))hash=(Math.imul(hash,31)+a.charCodeAt(0))>>>0;
    const tint=id==='foshan'?'jade':id==='xiang'?'bronze':gold?'ochre':sand?'bronze':snow?'snow':biome==='peak'?'slate':
        pier||biome==='woods'?'jade':hash%2?'blue':'slate';
    return {gold,snow,sand,gate,court,pier,tint,hash,deck:pier||sand||!gate&&!court&&!snow,
        plum:snow||id==='apricot',banner:biome==='inn'||sand||id==='yanmen'};
}

export function drawBuilding(el,point){
    const c=el.getContext('2d');
    const v=profile(point),tiles=palettes[v.tint];
    el.width=840;el.height=666;
    c.setTransform(3,0,0,3,(vista(point)?.origin||112)*3,411);
    c.lineJoin='round';c.lineCap='round';
    if(point.id==='yufeng'||point.id==='valley'||point.id==='luding')return highlands(c,point.id);
    if(point.id==='apricot'||point.id==='wubagang')return thickets(c,point.id);
    if(point.id==='fengling'||point.id==='yijia'||point.id==='xiaojing')return waterfront(c,point.id);
    function path(points,fill,stroke=ink,w=1.8,close=true){
        c.beginPath();for(const [x,y]of points)c.lineTo(x,y);
        if(close)c.closePath();
        if(fill){c.fillStyle=fill;c.fill()}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
    }
    const line=(a,b,t=ink,w=1.5)=>path([a,b],null,t,w,false);
    function oval(x,y,w,h,fill,stroke=null,lw=1){
        c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
        if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
    }
    function grad(y1,y2,top,low){
        const g=c.createLinearGradient(0,y1,0,y2);g.addColorStop(0,top);g.addColorStop(1,low);return g;
    }
    const p=(x,y,z=0)=>[x-y-4,(x+y)*.5-z-13];
    const seg=(a,b,color=ink,w=1.45)=>line(p(...a),p(...b),color,w);
    function box(x,y,z,w,d,h,top,front,side,stroke=edge,lw=1.45){
        const a=p(x,y,z+h),b=p(x+w,y,z+h),e=p(x+w,y+d,z+h),f=p(x,y+d,z+h);
        path([f,e,p(x+w,y+d,z),p(x,y+d,z)],side,stroke,lw);
        path([b,e,p(x+w,y+d,z),p(x+w,y,z)],front,stroke,lw);
        path([a,b,e,f],top,stroke,lw);
    }
    function slab(x,y,z,w,d,h){
        box(x,y,z,w,d,h,'#ae9c7d','#7c6d5e','#63594d',ink,1.6);
        for(let i=15;i<d;i+=15)seg([x+w,y+i,z],[x+w,y+i,z+h],'#493e32',1);
        for(let i=17;i<w;i+=17)seg([x+i,y+d,z],[x+i,y+d,z+h],'#4a433b',1);
        seg([x+w,y,z+h],[x+w,y+d,z+h],'#ddc599',1);
    }
    function post(x,y,z,h,wood=false){
        box(x-4,y-4,z,8,8,3,'#b5a989','#6f6456','#53483d',edge,1);
        box(x-2.45,y-2.45,z+3,4.9,4.9,h-2,'#bc7047',wood?'#986039':'#ae3925',wood?'#563120':'#682417',ink,1.6);
        seg([x+2,y+1,z+6],[x+2,y+1,z+h-5],wood?'#c99763':'#e17742',.9);
        box(x-3.7,y-3.7,z+h-4,7.4,7.4,4,'#95683c','#b57943','#644029',edge,1.2);
    }
    function lantern(x,y,z,r=5){
        const [a,b]=p(x,y,z);
        line([a,b],[a,b+6],edge,1.5);
        oval(a,b+11,r,r*1.22,'#93231b',ink,1.4);
        oval(a+1,b+10,r*.75,r*.97,'#df4423','#e48137',.65);
        oval(a+2,b+9,r*.41,r*.62,'#f48535');
        line([a-r*.55,b+5],[a+r*.55,b+5],'#f2bc4d',1.65);
        line([a-r*.48,b+17],[a+r*.48,b+17],'#f3b54a',1.4);
        line([a,b+18],[a+.5,b+24],'#76251b',2.3);
        line([a,b+18],[a+.5,b+23],'#dd5230',1.1);
    }
    function roof(w,d,base,height,ridge,small=false,tiles=palettes[v.tint]){
        const a=p(-w,d,base+5),b=p(w,d,base+5),r=p(w,-d,base+5),
              l=p(0,ridge,base+height+3),t=p(0,-ridge,base+height+3);
        const curved=(i,j,f,depth=4)=>{
            const [x,y]=mix(i,j,f);return [x,y+Math.sin(f*Math.PI)*depth];
        };
        const lip=(i,j,drop=0)=>Array.from({length:13},(_,k)=>{
            const [x,y]=curved(i,j,k/12,small?4:6);return [x,y+drop];
        });
        // Build the curved eave, then fan glazed ribs over the two planes.
        for(const [i,j,side] of [[a,b,true],[b,r,false]]){
            path([...lip(i,j),...lip(j,i,6)],side?'#442b23':'#65321e',ink,1.7);
            path(lip(i,j,4),null,side?'#745137':'#b37840',1.7,false);
            path(lip(i,j,2),null,'#372b21',1,false);
            const n=small?10:15;
            for(let k=1;k<n;k++){
                const [x,y]=curved(i,j,k/n,small?4:6);
                path([[x-1.9,y+3],[x,y+6],[x+2,y+3]],k%2?'#cf9354':'#755030',ink,.6);
            }
        }
        const a1=lip(a,b),b1=lip(b,r);
        const g=grad(t[1],b[1],tiles[3],tiles[1]);
        path([l,...a1],tiles[0],ink,1.9);
        path([l,...b1,t,...lip(t,l).slice(1)],g,ink,1.9);
        const rows=small?10:17;
        for(let k=1;k<rows;k++){
            let u=k/rows;
            const start=curved(l,t,u,small?4:6),bottom=curved(b,r,u,small?4:6);
            const mid=curved(start,bottom,.52,3.8);
            path([start,mid,bottom],null,tiles[0],small?1:1.4,false);
            path([start,mid,bottom].map(([x,y])=>[x+1.35,y-.2]),null,tiles[3],small?.8:1.15,false);
            if(k%2===1)line(l,curved(a,b,u,small?4:6),tiles[1],1.25);
        }
        for(const [i,j]of [[a,l],[b,l],[t,r]]){
            const tip=[j,curved(j,i,.55,4),i];
            path(tip,null,ink,3.6,false);path(tip,null,tiles[3],1.9,false);
        }
        for(const [i,j]of [[a,b],[b,r]]){
            path(lip(i,j),null,ink,2.8,false);
            path(lip(i,j,-1),null,v.snow?'#f5f4dc':tiles[3],1.55,false);
        }
        path(lip(l,t),null,ink,5,false);path(lip(l,t,-.55),null,tiles[3],2.2,false);
        for(const [x,y]of [l,t]){
            path([[x-4,y+1],[x-4,y-6],[x,y-2],[x+4,y-4],[x+3,y+2]],tiles[2],ink,1.25);
            oval(x-.6,y-2.8,1.5,1.4,v.gold?'#fbd67a':tiles[4]);
        }
    }
    function railing(x,y,z,width,front=true){
        const pos=(i,h)=>front?[x,y+i,z+h]:[x+i,y,z+h];
        for(let h of [5,11]){
            seg(pos(0,h),pos(width,h),ink,3);seg(pos(0,h+.38),pos(width,h+.38),'#b66c40',1.5);
        }
        const n=Math.ceil(width/12);
        for(let j=0;j<=n;j++){
            const i=width*j/n;
            seg(pos(i,0),pos(i,14),edge,4.1);seg(pos(i,1),pos(i,14),'#905536',2.2);
            oval(...p(...pos(i,14)),2,1.2,'#d9ad72',edge,.9);
        }
    }
    function screen(x,y,z,w,h,front=true){
        const plane=(i,j)=>front?p(x,y+i,z+j):p(x+i,y,z+j);
        path([plane(0,0),plane(w,0),plane(w,h),plane(0,h)],front?'#bf9966':'#967042',ink,1.6);
        for(let i=4;i<w;i+=4)line(plane(i,0),plane(i,h),'#5d3420',1);
        for(let i=4;i<h;i+=5)line(plane(0,i),plane(w,i),'#664124',.9);
        line(plane(0,h-2),plane(w,h-2),'#54301d',2.6);
    }
    function flag(x,y,z,road){
        const [a,b]=p(x,y,z),h=road?53:67;
        c.save();c.translate(a,b-h);c.scale(1.38,1);c.translate(-a,h-b);
        line([a,b],[a,b-h],edge,4);line([a+.6,b],[a+.6,b-h],'#b57e46',1.5);
        const u=a-15,j=b-h+12;
        line([u-5,j+1],[a+3,j-9],edge,3);
        path([[u,j],[u+12,j-6],[u+12,j+20],[u+5,j+26],[u+2,j+22],[u,j+26]],road?'#984524':'#a52c1d',ink,1.5);
        path([[u+2,j+1],[u+10,j-3],[u+10,j+17],[u+2,j+21]],road?'#dea552':'#e7c290','#75301e',.9);
        c.save();c.translate(u+6,j+9);c.transform(.72,-.28,0,1.1,0,0);
        c.font='bold 12px KaiTi,serif';c.fillStyle='#462a20';c.textAlign='center';c.fillText(road?'驿':'酒',0,3);c.restore();
        oval(a,b-h,2.3,2.4,'#d2a156',ink,.9);c.restore();
    }
    function branch(x,y,plum){
        const [a,b]=p(x,y);
        path([[a-4,b+1],[a-1,b-18],[a-10,b-30],[a-8,b-39],[a-6,b-30],[a+2,b-24],
            [a+7,b-38],[a+16,b-45],[a+10,b-35],[a+3,b-13],[a+4,b]],'#60452c',ink,1.8);
        for(let i=0;i<9;i++){
            const u=a+frac(i,72)*36-17,r=b-45+frac(i,13)*21;
            if(plum){
                line([a-4,b-27],[u,r],edge,1.5);
                for(let k=0;k<6;k++){
                    let j=frac(i*6+k,44);
                    oval(u+Math.sin(j*35)*5,r+Math.cos(j*42)*5,1.75,1.6,k%2?'#f4bfa4':'#dc7060','#942f31',.55);
                }
            }else{
                oval(u,r,7.9,6.8,'#293f2b','#172d24',1.6);
                oval(u,r-2.4,6.5,4.4,'#4e6939');
                oval(u+1,r-4,4.5,2.5,'#71834a');
            }
        }
    }
    // Regional details are placed individually. Keep timbers and lanterns
    // in the same local perspective as their stone or plank foundation.
    function pennon(x,y,z,h,color='#a42d1f',direction=-1){
        const [a,b]=p(x,y,z);
        line([a,b],[a,b-h],ink,4);
        line([a+.45,b],[a+.45,b-h],'#c78d52',1.75);
        c.save();c.translate(a,b-h);c.scale(direction,1);
        path([[0,5],[8,4],[17,7],[30,4],[24,11],[31,20],[17,18],[8,14],[0,17]],color,edge,1.5);
        path([[2,7],[10,6],[17,9],[24,7],[19,13],[10,10],[2,12]],'#ffd582',null);
        oval(0,1,3,3,'#e2b760',ink,1.25);c.restore();
    }
    function upper(w,d,z,ridge=12){
        box(-w+6,-d+6,z,w*2-12,d*2-12,14,'#673825','#c9975e','#9c6740',ink);
        for(let i=0;i<4;i++){
            const j=-d+6+i*(d*2-12)/3;
            box(w-8,j-1.8,z,4,3.6,13,'#63311a','#9c3920','#582210',ink,.95);
            if(i<3)screen(w-5,j+2,z+2,(d*2-12)/3-4,9);
        }
        screen(-w+10,d-5,z+2,2*w-19,9,false);
        roof(w+2,d+2,z+12,18,ridge,true);
    }
    function wall(x,y,span,right,h=20){
        const a='#b5a37e',b='#a18a6b',d='#756250';
        const front=right?y+span:y;
        box(x,y,-1,11,span,h,a,b,d,ink);
        for(let n=1;n<4;n++){
            seg([x+11,y,n*5],[x+11,y+span,n*5],'#76634d',.8);
            for(let j=4+(n%2)*6;j<span;j+=13)seg([x+11,y+j,(n-1)*5],[x+11,y+j,n*5],'#6a5946',.75);
        }
        box(x-1,y-1,h-1,13,span+2,3,a,b,d,edge);
        for(let t=0;t<=span-6;t+=10)box(x,y+t,h+2,10,6,6,a,b,d,edge,1.05);
        seg([x,front,h+2],[x+10,front,h+2],'#d9bd8a',1.05);
    }
    function spruce(x,y,s=1,frost=false){
        const [a,b]=p(x,y);
        c.save();c.translate(a,b);c.scale(s,s);
        line([0,0],[0,-58],ink,6);line([-1,0],[-1,-58],'#684836',3);
        for(let i=0;i<4;i++){
            const r=19-i*3.1,e=-13-i*12;
            path([[0,e-29],[r*.6,e-9],[r,e-4],[r*.6,e-3],[r*.8,e+2],[r*.45,e],[0,e+5],[-r*.4,e],
                [-r*.7,e+1],[-r*.54,e-2],[-r,e-3],[-r*.6,e-10]],'#1f4938','#152e29',1.5);
            path([[0,e-27],[r*.6,e-10],[r*.87,e-5],[r*.39,e-7],[r*.08,e-3],[-r*.23,e-5],[-r*.71,e-4],
                [-r*.47,e-11]],frost?'#afc8c8':'#466854',null);
            path([[0,e-26],[r*.54,e-10],[r*.27,e-12],[0,e-7],[-r*.4,e-11]],frost?'#f4f0d8':'#7a9264',null);
        }
        c.restore();
    }
    function willow(x,y){
        const [a,b]=p(x,y);
        path([[a-5,b],[a-1,b-28],[a-6,b-49],[a-13,b-56],[a+2,b-50],[a+10,b-59],
            [a+4,b-42],[a+6,b-26],[a+2,b]],'#614730',ink,1.5);
        for(let i=0;i<6;i++){
            const r=a+Math.sin(i*4.9)*13,j=b-50-frac(i,4)*12;
            oval(r,j,14,7,'#3a5c34','#263c25',1.3);
            oval(r,j-3,12,5,'#668043');
        }
        for(let j=0;j<16;j++){
            const bx=a+j*2.89-21,by=b-58+6*Math.sin(j*1.1),len=16+33*frac(j,70);
            c.beginPath();c.moveTo(bx,by);
            c.bezierCurveTo(bx-7,by+1,bx-3,by+len*.8,bx-5,by+len);
            c.lineWidth=j%3?2.5:1.3;c.strokeStyle=j%3?'#394f2b':'#263a24';c.stroke();
            c.strokeStyle=j%2?'#9faa4c':'#6d8d44';c.lineWidth=1.3;c.stroke();
        }
    }
    function mast(x,y){
        const [a,b]=p(x,y);
        path([[a,b],[a-2,b-91],[a+2,b-91],[a+3,b]],'#995e33',ink,1.8);
        const cloth=[[a+2,b-85],[a+22,b-79],[a+29,b-56],[a+24,b-36],[a-18,b-34],[a-8,b-60]];
        path(cloth,'#e6bd80',edge,1.7);
        for(let j=0;j<5;j++)line([a-13+j*3,b-41-j*10],[a+24+(j===2?4:0),b-42-j*9],'#895936',1.4);
        path([[a-8,b-87],[a+23,b-82],[a+21,b-77],[a-8,b-82]],'#8c4323',ink,1.2);
        line([a-18,b-34],[a-29,b-1],'#4f3628',1);
        line([a+29,b-54],[a+26,b-8],'#4f3628',1);
        path([[a,b-91],[a+27,b-95],[a+14,b-89],[a+20,b-85],[a,b-87]],'#a83b1a',edge,1);
    }
    function sacks(x,y){
        for(let i=0;i<3;i++){
            const [u,j]=p(x+[0,9,5][i],y+[0,-9,-4][i],[5,5,14][i]);
            oval(u,j,9.3,6.7,i===1?'#b08a5b':'#ceb17e',edge,1.3);
            path([[u-4,j-4],[u-5,j-9],[u+5,j-8],[u+4,j-4]],'#a97745',edge,1);
            line([u-4,j-5],[u+3,j-6],ink,1.65);
            line([u-5,j-1],[u-6,j+2],'#e1cc94',1.1);
        }
    }
    function shrine(x,y,s=1){
        const [a,b]=p(x,y);
        c.save();c.translate(a,b);c.scale(s,s);
        path([[-6,0],[-4,-4],[-3,-16],[3,-16],[4,-4],[6,0]],'#a09983',edge,1.3);
        path([[-7,-14],[-7,-27],[7,-27],[7,-14]],'#6b6a60',edge,1.2);
        path([[-4,-16],[-4,-24],[4,-24],[4,-16]],'#f7c878',edge,1);
        path([[-11,-26],[-5,-29],[0,-34],[5,-29],[11,-26]],'#939786',edge,1.4);
        oval(0,-34,2,2.5,'#c1ae8e',edge,1.25);c.restore();
    }
    function shadeTent(){
        for(let y of [-33,33])for(let x of [-22,24])post(x,y,6,33,true);
        box(-23,-35,36,51,70,3,'#8e6133','#6d3c26','#4d2b1c',ink);
        for(let j=0;j<7;j++){
            const y=-38+11*j;
            const t=j%2?'#d8bc84':'#b84e33';
            path([p(0,y,61),p(0,y+11,61),p(16,y+11,47),p(34,y+11,42),p(34,y,42),p(16,y,47)],t,edge,.9);
            path([p(34,y,42),p(34,y+11,42),p(34,y+10,34),p(34,y+5,32),p(34,y,34)],j%2?'#bd965c':'#88351f',edge,1.1);
        }
        path([p(0,39,61),p(34,39,42),p(-29,39,42)],'#815236',edge,1.5);
        path([p(-24,35,40),p(23,35,40),p(23,35,19),p(-24,35,12)],'#a3622f',edge,1.4);
        seg([-24,35,17],[23,35,23],'#e4c562',2.4);
        seg([0,-42,62],[0,43,62],edge,2.7);
        pennon(0,1,58,29,'#ad4722',1);
        lantern(29,-29,37,5);sacks(32,29);flag(-6,43,2,true);
    }
    function crossing(){
        for(let x of [-23,23])for(let y of [-34,34])post(x,y,4,39,true);
        for(let x of [-23,23]){
            box(x-3,-38,42,6,76,6,'#b6874a','#83512d','#56391f',ink);
            box(x-3,-31,34,6,62,4,'#af7745','#7e4925','#432a1b',ink);
        }
        box(21,-12,29,6,24,15,'#925a31','#87371f','#4c2c1a',ink);
        seg([28,-9,40],[28,9,40],'#edcb75',1.3);
        seg([28,-9,31],[28,9,31],'#edcb75',1.3);
        lantern(24,25,34,5);lantern(24,-25,34,5);
        railing(-24,34,4,47,false);
    }

    const id=point.id;
    if(['willow','shangbao','dasheng','wen','juxian','yubi','yanmen','mobei','tieyan'].includes(id))
        return estate(c,id,{p,path,box,seg,oval,line,roof,screen,post,lantern,
            shrine,slab,railing,sacks,pennon,palettes,spruce,ink,edge,frac});
    // Short contact shadow, stepped stone or split-plank threshold.
    c.save();c.translate(-7,-10);c.scale(1,.46);
    const shadow=c.createRadialGradient(0,0,10,0,0,109);
    shadow.addColorStop(0,'#15170e97');shadow.addColorStop(.57,'#211d156c');shadow.addColorStop(1,'#181d1300');
    oval(0,0,110,110,shadow);c.restore();
    if(id==='valley'||id==='luoming')spruce(26,-57,id==='valley'?1.1:.9,v.snow);
    if(id==='hang'||id==='xiang'||id==='yanmen')wall(-14,-78,40,false,id==='yanmen'?31:20);
    // Leave room for a full-height traveller in front of the threshold.
    // The stones end at the actual walking cell; no extra obstacle is added.
    for(let i=0;i<9;i++){
        const x=43+i*10.4,y=Math.sin(i*.47)*2;
        const w=12+frac(i,53)*3;
        const light=(v.pier?['#ac7f4e','#b28454','#b28b54','#b9986a']:
             v.gate||v.snow?['#b6ab98','#aaa292','#ad9b85','#ab9d85']:
             ['#c2a97e','#b4a079','#c2ab80','#b5a078'])[i%4];
        const rim=['#745940','#877152','#957f5a','#8b6d45'][i%4];
        const q=[[x,y-w],[x+7,y-w+1],[x+9,y+w-5],[x+7,y+w],[x,y+w-1],[x-1,y]].map(([a,b])=>p(a,b));
        path(q.map(([a,b])=>[a,b+1.9]),'#503e266b',null);
        path(q,light,rim,.95);line(q[0],q[1],'#e1be8b',.9);
        for(let j=0;j<3;j++){
            const [a,b]=p(x+1+frac(i*3+j,17)*6,y+(j%2?1:-1)*(w+frac(i+j,7)*6));
            oval(a,b,1.6,.8,rim);
        }
    }

    if(v.pier){
        for(let i=-37;i<37;i+=8)box(i,-40,0,8,80,4,'#b38a5c','#876442','#553922',edge,1.1);
        box(38,-16,-1,17,32,4,'#b28b5f','#795134','#65452b',edge);
        for(let i=40;i<=54;i+=5)seg([i,-16,3],[i,16,3],'#594329',1.1);
        for(const [x,y]of [[-33,37],[39,38],[39,-37],[50,15],[50,-15]]){
            const [a,b]=p(x,y,3);
            path([[a-3,b+4],[a-3,b-7],[a+3,b-7],[a+3,b+4]],'#7c5635',ink,1.1);
            oval(a,b-7,3.2,1.6,'#d6b783',ink,.9);
        }
    }else{
        slab(-30,-43,0,61,86,6);slab(31,-14,0,6,28,4);slab(37,-16,0,6,32,2);
    }
    if(id==='pass'||id==='ferry'||id==='zhigu'){
        if(id==='zhigu'){
            mast(-10,-10);railing(-23,37,4,46,false);
            box(9,-33,5,19,14,14,'#ba925d','#8c5e37','#654223',edge,1.3);
            seg([28,-28,5],[28,-28,19],edge,2);sacks(13,21);shrine(38,-38,.75);
        }else{
            crossing();
            if(id==='ferry'){
                roof(27,43,46,15,29,true);
                pennon(32,36,4,69,'#2e6966',-1);sacks(39,26);
            }else{
                pennon(-21,32,39,38,'#773726',-1);
                for(let y of [-36,36])shrine(39,y,.8);
            }
        }
    }else if(id==='yanfeng'){
        shadeTent();
    }else if(id==='outpost'){
        for(let x of [-18,18])for(let y of [-20,20])post(x,y,6,43,true);
        for(let x of [-18,18]){
            seg([x,-20,10],[x,20,46],'#4b2a18',3.3);
            seg([x,20,10],[x,-20,46],'#714728',3.5);
        }
        seg([-18,20,10],[18,20,46],'#4b2a18',3.5);
        seg([-18,20,46],[18,20,10],'#825431',3.5);
        box(-24,-26,46,48,52,6,'#b58245','#80542b','#412915',ink);
        for(let x of [-19,19])for(let y of [-20,20])post(x,y,51,25,true);
        railing(24,-24,52,48);railing(-23,26,52,47,false);
        for(let j of [-6,6])seg([36,j,4],[26,j,50],edge,3.5);
        for(let j=0;j<7;j++)seg([35-j*1.4,-6,10+j*6],[35-j*1.4,6,10+j*6],'#c89d53',1.9);
        roof(28,33,72,18,13,true);pennon(21,30,4,73,'#ad3520',-1);sacks(23,-31);
    }else if(v.gate){
        const high=point.id==='capital'||point.id==='yanmen';
        // Stone abutments leave a dark passage through the centre.
        for(let y of [-40,13]){
            box(-24,y,6,49,27,30,'#b9a081','#958169','#6b6053',ink);
            for(let i=1;i<=4;i++){
                seg([25,y,6+i*6],[25,y+27,6+i*6],'#594b41',.8);
                seg([-24,y+27,6+i*6],[25,y+27,6+i*6],'#443d34',.8);
                for(let j=0;j<2;j++){
                    let k=y+4+6*(i%2)+13*j;
                    seg([25,k,6+i*6],[25,k,12+i*6],'#504538',.7);
                }
            }
        }
        path([p(4,-13,6),p(4,-13,37),p(4,13,37),p(4,13,6)],'#261e19',ink);
        for(let j of [-13,12])post(24,j,6,34,false);
        slab(-26,-43,36,54,86,6);
        if(id==='oldwall'){

            for(let i=0;i<5;i++)box(14,-40+i*16,42,11,9,14-i%2*4,'#b5a27b','#908362','#806a48',edge,1.3);
            for(let i=0;i<4;i++)box(-24+i*12,33,42,9,10,10-i%2*5,'#b5a27b','#908362','#806a48',edge,1.3);
            box(-19,-25,42,25,38,14,'#af915f','#ac8856','#8a6b42',edge);
            roof(19,26,54,16,7,true);
            pennon(19,25,51,32,'#99512a',-1);
        }else{
            box(-17,-32,42,36,64,21,'#704029','#ac4a2e','#6c281c',ink);
            for(let y of [-29,-8,13])screen(20,y,46,16,13);
            screen(-12,33,46,24,13,false);
            for(let y of [-33,-10,11,33])post(21,y,41,23,!v.gold);
            for(let y of [-27,27])lantern(28,y,36,5);
            if(id==='capital'||id==='hang'||id==='yanmen'){
                roof(34,47,59,14,23);upper(21,id==='capital'?30:23,68,id==='capital'?17:11);
            }else if(id==='foshan'){
                roof(30,48,60,21,33);
                const a=p(0,-32,85),b=p(0,32,85);
                const ridge=[a];
                for(let i=0;i<17;i++){
                    const [u,j]=mix(a,b,i/16);
                    const h=Math.sin(i*Math.PI/8)**2;
                    ridge.push([u,j-5-7*h]);
                }
                path([...ridge,b],tiles[2],edge,1.4);
                path(ridge,null,'#d6ac5f',1.7,false);
                const [u,j]=mix(a,b,.5);
                oval(u,j-7,5.2,5.2,'#a74028',edge,1.4);oval(u,j-8,3.1,3.1,'#ecd77b',null);
            }else roof(34,47,61,high?29:24,28);
        }
        box(28,-10,26,3,20,9,'#d6a653','#593429','#4d3021',ink,1.3);
        seg([31,-6,30],[31,6,30],'#d5a564',1.2);
        if(id==='hang'||id==='xiang'||id==='yanmen'){
            wall(-14,40,38,true,high?31:20);
            if(id!=='hang')pennon(4,54,22,49,id==='xiang'?'#983724':'#773022',-1);
        }
        if(id==='oldwall')sacks(40,38);
        if(id==='hengyang'){branch(-9,52,false);shrine(36,-30,.88)}
        if(id==='foshan'){shrine(36,37,.88);shrine(36,-37,.88)}
        if(id==='jing'){willow(-7,53);shrine(35,-36,1.02)}
        if(id==='capital'){for(let y of [-41,41])pennon(27,y,6,51,'#a43320',y<0?1:-1)}
    }else{
        const z=v.pier?4:6;
        if(!v.deck){
            box(-23,-33,z,43,66,42,'#673625','#b49562','#987344',ink);
            for(let y of [-31,12])screen(20.5,y,z+9,19,24);
            for(let x of [-20,1])screen(x,33.5,z+9,17,24,false);
            path([p(21,-10,z),p(21,-10,z+38),p(21,10,z+38),p(21,10,z)],'#31241b',ink);
            for(let x of [-22,0,20])post(x,34,z,42,true);
            for(let y of [-34,-10,10,34])post(21,y,z,44,false);
            box(17,-37,z+37,8,74,6,'#bd803e','#92311e','#692b20',ink);
            lantern(25,-24,z+39,5);lantern(25,24,z+39,5);
            if(id==='yubi'||id==='luoyang'||id==='juxian'){
                roof(34,47,z+42,17,18);upper(22,26,58,14);
            }else if(id==='apricot'){
                roof(31,46,z+39,22,15);branch(-14,45,true);branch(42,-30,true);
            }else roof(33,46,z+42,31,26);
        }else{
            for(let y of [-31,31])for(let x of [-22,23])post(x,y,z,46,v.sand||v.pier);
            box(-25,-33,z+40,51,66,6,'#b87839','#813a21','#5d2a1d',ink);
            if(v.pier||v.sand)box(-16,-28,z+7,9,56,4,'#bc8657','#6c4527','#5a351e',ink);
            railing(-25,34,z,49,false);railing(26,14,z,19);railing(26,-33,z,19);
            lantern(28,-26,z+40,5);lantern(28,26,z+40,5);
            if(v.sand){
                path([p(-17,33,z+40),p(-17,33,z+22),p(15,33,z+25),p(15,33,z+40)],'#bc562c',edge);
                seg([-17,33,z+25],[15,33,z+28],'#e7af5f',2);
            }
            if(id==='luoming'||id==='jiaxing'){
                roof(33,47,z+45,16,11);upper(20,23,58,9);
            }else roof(35,47,z+45,30,v.pier?12:24);
        }
        if(id==='yubi'){spruce(-12,52,.97,true);shrine(40,-26,.88)}
        else if(id==='valley'){spruce(-6,55,.88,true);pennon(28,36,5,52,'#a13626',-1)}
        else if(id==='luoming'){spruce(-14,53,1.15);shrine(31,29,.9)}
        else if(id==='cang'||id==='fengling'){flag(14,59,z,false);sacks(33,-38)}
        else if(id==='luoyang'){branch(-14,52,false);shrine(38,21,.9)}
        else if(id==='juxian'){pennon(15,53,6,59,'#ad4321',-1);shrine(35,-26,1.05)}
        else if(id==='wen'){branch(-12,52,false);railing(20,42,4,18,false)}
        else if(id==='jiaxing'||id==='yangzhou'){willow(-9,54);post(39,-34,z,29,true);seg([39,-34,z+29],[39,-18,z+29],edge,2.6);lantern(39,-20,z+29,4)}
        else if(v.plum||v.court)branch(-13,52,v.plum);
        else if(v.pier){
            const [a,b]=p(42,35,4);
            for(let j=0;j<10;j++)line([a,b],[a+13*Math.cos(j*5),b-7-9*frac(j,24)],j%2?'#89713f':'#66723b',1.6);
            line([a,b],[a-5,b-24],'#574022',1.6);oval(a-5,b-24,1.6,4.5,'#c39a5e');
        }
    }
}
