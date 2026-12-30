// The courts and the lake are drawn in map space, once per room. The
// architectural cutaways below share this plane. Water stays horizontal
// across corners, even when the oblique gallery has several short returns.
import {random} from '../roam/terrain.mjs';
import {makeCanvas,shade} from '../art/cast.mjs';
import {fade,block} from './finish.mjs';

const scenes={
    '144.s1.2':{manor:true,night:true,bridge:true,tint:'#0b192ce6',wood:['#b56339','#823627','#471f20','#dea761']},
    '155.1':{willow:true,bridge:true,tint:'#134443a1',wood:['#a27643','#755236','#382922','#c5af65']},
    '152.s4.1':{boat:true,night:true,tint:'#0d1c2ad6',wood:['#bb6336','#942f22','#50191a','#ebbb5a']},
    '148.6':{lake:true,tint:'#274956b0',wood:['#976338','#5b3828','#33202a','#c88947']}
};
export const waterside=key=>scenes[key];
const ink='#2b1c1b',moon='#bce9e7',pi=Math.PI;
function stroke(c,x,y,u,v,col,lw=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=lw;c.stroke();
}
function oval(c,x,y,a,b,col,edge=null,lw=1,rot=0){
    c.beginPath();c.ellipse(x,y,a,b,rot,0,2*pi);
    if(col){c.fillStyle=col;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
}
function poly(c,pts,col,edge=null,lw=1){
    c.beginPath();for(const v of pts)c.lineTo(...v);c.closePath();
    c.fillStyle=col;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
}
// Broken, horizontal reflections under the bright objects. The bright
// centre of a light survives farther along the water than its red fringe.
function glint(c,x,y,a,h,col,r){
    c.save();
    const op=c.globalAlpha;
    for(let i=0;i<h*.51;i++){
        const t=i/(h*.51),w=a*(1-t*.54)*(.12+r()*.74);
        const dx=x+(r()-.5)*a*(.33+t),v=y+t*h;
        c.globalAlpha=op*(.22+r()*.58)*(1-t*.87);
        stroke(c,dx-w,v,dx+w,v,col,.4+r()*2.25);
    }
    c.restore();
}
function lantern(c,x,y,k=1){
    c.save();c.translate(x,y);c.scale(k,k);
    shade(c,0,3,46,54,.63,0,'255,129,27');
    block(c,-1,10,2,12,'#9e2e1e');oval(c,0,17,2,2,'#ffc877');
    for(const j of [-1,1])stroke(c,j*1.7,19,j*2.6,26,'#e64e27',1.8);
    oval(c,0,0,10.5,13,fade(c,-11,0,11,0,'#902117','#fd521d','#ffbe47','#fe6020','#af2418'),'#713021',1.45);
    for(const a of [4.6,8.1])oval(c,0,0,a,12,null,'#951813a3',.8);
    for(const h of [-14,11]){
        block(c,-5.8,h,11.6,3.4,'#6e361a',ink,.9);
        stroke(c,-5,h+1,5,h+1,'#f5b349',1.1);
    }
    oval(c,-2,0,2.6,7,'#fffec783');
    c.restore();
}
function willowBough(c,x,y,r,night){
    c.save();c.translate(x,y);
    const palette=night?['#264543','#345a4b','#284e44','#476953']:['#667d36','#537343','#92a351','#b8be65'];
    for(let i=0;i<12;i++){
        const u=i*7-34,v=r()*16-4,d=r()*18-8,h=36+r()*78;
        const pos=t=>[u+d*t+Math.sin(3*t+i)*4,v+t*h];
        c.beginPath();for(let t=0;t<1.1;t+=.1)c.lineTo(...pos(t));
        c.strokeStyle=night?'#1b3132':'#465636';c.lineWidth=1.1;c.stroke();
        for(let j=0;j<12;j++){
            const [a,b]=pos(j/11),k=(j%2?1:-1)*(1.7+r()*3.6),m=8+r()*11;
            c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+1.5*k,b+4,a+k,b+m);
            c.quadraticCurveTo(a+k*.18,b+m*.54,a,b);
            c.fillStyle=palette[(i+j*3)%4];c.fill();
        }
    }
    c.restore();
}
function crown(c,x,y,a,b,r,night){
    const p=night?['#11212c','#18343b','#244842','#416058']:['#294b43','#3c694d','#719044','#b8b659'];
    oval(c,x,y,a,b,p[0]);
    for(let i=0;i<25;i++){
        const d=r()*pi*2,k=Math.sqrt(r()),v=y+Math.sin(d)*b*k;
        const u=x+Math.cos(d)*a*k;
        oval(c,u,v,6+r()*6,3+r()*5,p[1],null,0,d*.5);
        if(i%2)continue;
        for(let j=-2;j<=2;j++)oval(c,u+j*3,v-5+r()*5,3+r()*3,1.2+r()*1.5,p[j===1?3:2],null,0,j*.36);
    }
}
// Reuse a few hand-drawn clusters across both distant banks. None of
// these temporary canvases live in the active frame or in the town cache.
function foliage(night){
    const rng=random(night?747:816);
    const leaves=Array.from({length:5},()=>{
        const leaf=makeCanvas(112,92);
        crown(leaf.getContext('2d',{willReadFrequently:true}),56,46,39,29,rng,night);
        return leaf;
    });
    return (c,x,y,a,b)=>c.drawImage(leaves[Math.floor(rng()*5)],x-1.44*a,y-1.59*b,2.88*a,3.18*b);
}
function bank(c,side,s,r,leaves){
    const {night,manor}=s;
    const y=x=>x*.455-(manor?52:42)+Math.sin(x*.024+side)*10;
    const edge=[];
    for(let x=0;x<=720;x+=12)edge.push([x,y(x)]);
    poly(c,[[0,-245],[720,-245],...edge.reverse()],fade(c,100,-96,12,135,night?'#152333':'#3e6062',night?'#26383d':'#324b3f'));
    for(let i=0;i<16;i++){
        const x=15+i*46;
        leaves(c,x,y(x)-37,39,37);
        glint(c,x,y(x),26,26,night?'#071726':'#244242',r);
    }
    if(manor){
        // Screened walk of the residence seen across the pool.
        c.save();c.transform(1,.455,0,1,0,-79);
        block(c,0,-62,716,65,'#271f28');
        for(let i=0;i<16;i++){
            const x=46*i;
            block(c,x+3,-58,40,38,fade(c,x,-58,x+40,-22,'#452d2a','#8b5436','#4b322e'));
            for(let j=0;j<5;j++)block(c,x+7+j*8,-58,1.4,38,'#321f23');
            for(let j=1;j<5;j++)block(c,x+3,-58+j*7.6,42,1.4,'#321f23');
            block(c,x,-64,6,67,'#633226',ink);
        }
        for(let i=0;i<42;i++){
            const u=17*i;
            const b=-82-r()*17;
            leaves(c,u,b,27,18);
            block(c,u,-87,17,17,'#2c3942','#0b1823');
            stroke(c,u+1,-86,u+5,-71,'#536069',2.43);
        }
        block(c,0,-72,724,11,'#6b3624',ink);
        block(c,0,-70,724,2,'#c7854e');
        c.restore();
        for(let i=0;i<4;i++){
            const x=108+i*165+side*17,h=x*.455-122;
            stroke(c,x,h-19,x,h,'#281c19',2);
            lantern(c,x,h,.67);
            glint(c,x,Math.max(y(x)+4,h+66),11,60,'#fab768',r);
        }
    }
    for(let i=0;i<30;i++){
        const x=22*i+12,b=y(x),k=r()*23+(manor?6:10);
        const a=13+r()*12,verts=[[x-a,b-3],[x-a*.68,b-k*.73],[x+2,b-k],[x+a*.63,b-k+5],[x+a,b-4],[x+a*.35,b+1],[x-a*.4,b+3]];
        poly(c,verts,night?'#243441':'#576359',night?'#0b1621':'#303e33',1.4);
        poly(c,[verts[1],verts[2],verts[3],[x+2,b-k*.53]],night?'#475260':'#999982');
        stroke(c,x-a*.53,b-k*.78,x,b-k,night?'#7b8078':'#c4ba90',1.1);
        if(i%3===1)leaves(c,x,b-k+3,17,6);
        stroke(c,x-a,b+4,x+a*.58,b+4,night?'#90b5b74a':'#badaac8c',1.2);
    }
    if(!night){
        for(const x of [142,352+23*side,550]){
            const v=y(x)-21;
            const h=v-138-r()*37;
            c.beginPath();c.moveTo(x,v);c.bezierCurveTo(x-23,v-70,x+52,h+63,x+26,h);
            for(const [color,w]of [['#2e2d28',22],['#514638',17],['#796346',4]]){
                c.strokeStyle=color;c.lineWidth=w;c.stroke();
            }
            for(const d of [-1,1]){
                c.beginPath();c.moveTo(x+9,v-75);
                c.bezierCurveTo(x+d*31,v-131,x+d*66,h+80,x+d*97,h+35);
                c.strokeStyle='#443b2e';c.lineWidth=8;c.stroke();
                c.strokeStyle='#6b5641';c.lineWidth=3;c.stroke();
            }
            leaves(c,x+10,v,27,9);
            for(const [u,t,a]of [[-61,41,57],[83,30,52],[4,14,66],[44,-7,51],[-29,19,59]]){
                leaves(c,x+u,h+t,a,32);
            }
            willowBough(c,x-67,h+42,r,false);
            willowBough(c,x+81,h+38,r,false);
            if(x===550)willowBough(c,x+9,h+25,r,false);
        }
    }
}
function lilies(c,x,y,r,white,count){
    const dark=white?'#265446':'#153536',mid=white?'#658842':'#27595a',hi=white?'#adbf63':'#668579';
    for(let j=0;j<count+4;j++){
        const a=x+(r()-.5)*100,b=y+(r()-.5)*26;
        const s=8+r()*9;
        oval(c,a,b+3,s+5,.44*s,null,white?'#daebc54b':'#78b0ba66',1.15);
        oval(c,a,b+1,s,.4*s,dark,'#153739',1.2);
        oval(c,a,b-1,s,.39*s,mid);
        for(let i=0;i<6;i++)stroke(c,a,b-1,a+s*.92*Math.cos(i*1.03),b-1+s*.39*Math.sin(i*1.03),hi,.67);
        stroke(c,a-.55*s,b-s*.32,a+.34*s,b-s*.44,hi,1.45);
    }
    for(let i=0;i<count;i++){
        const a=x+(i-(count-1)*.5)*27,b=y+r()*9-4;
        glint(c,a,b+4,5,20,white?'#ffffe1':'#f8ac88',r);
        stroke(c,a,b,a+2,b-21,dark,2.2);
        if(white)for(let j=-2;j<=2;j++){
            const u=a+j*4.6;
            poly(c,[[a-2,b],[u-1,b-15],[u+j*1.5,b-30+r()*13],[u+2,b-12],[a+2,b]],j%2?hi:mid,dark,.73);
        }
        c.save();c.translate(a+2,b-22);c.rotate(i*.31-.24);
        for(let j=0;j<6;j++){
            c.rotate(pi/3);
            c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-6,-7,0,-11.5);
            c.quadraticCurveTo(5,-8,0,0);c.fillStyle=white?'#fffce6':'#ed9b8f';c.fill();
            c.strokeStyle=white?'#73916d':'#98555f';c.lineWidth=.67;c.stroke();
        }
        oval(c,0,0,3.4,3.5,'#f5c651','#b17b2a',.78);oval(c,-.6,-.7,1.7,1.8,'#fff2aa');
        c.restore();
    }
}
function skiff(c,x,y,k,r,night,angle=1){
    c.save();c.translate(x,y);c.scale(k*angle,k);
    const body=night?'#341f21':'#3c4340',wood=night?'#97512e':'#6b6b5b',trim=night?'#d29447':'#ac9c71';
    shade(c,1,1,102,13,.49,.16,'6,20,29');
    for(let i=0;i<23;i++){
        const t=r()*137-76,j=r()*9;
        stroke(c,t,t*.19+j,t+12+r()*21,t*.19+j,moon+'54',.84);
    }
    poly(c,[[-86,-39],[-62,-24],[75,1],[88,-6],[79,10],[61,14],[-58,-8],[-76,-19]],body,'#20272b',1.7);
    stroke(c,-77,-26,74,3,wood,6);stroke(c,-77,-27,74,2,trim,1.6);
    if(night){
        const light=['#d1612e','#f49f3e','#ffd36f','#ef9b46','#ca5525'];
        c.save();c.transform(1,.183,0,1,0,-16);
        block(c,-49,-39,91,39,'#331e1c',ink);
        for(let j=0;j<5;j++){
            block(c,j*17-46,-32,14,20,light[j],ink,.85);
            stroke(c,j*17-39,-32,j*17-39,-12,body,1);
            stroke(c,j*17-46,-24,j*17-32,-24,body,1);
        }
        poly(c,[[-66,-50],[-52,-42],[-6,-53],[28,-49],[58,-50],[47,-39],[-55,-39]],'#1c2427','#18242a',1.4);
        stroke(c,-56,-38,48,-38,'#ae7339',2);
        c.restore();
        shade(c,-1,-35,78,46,.5,.15,'231,129,43');
        for(const u of [-53,45]){
            lantern(c,u,-37+u*.18,.54);
            glint(c,u,u*.18+6,11,64,'#ed8132',r);
        }
        glint(c,-4,13,34,40,'#f3a04e',r);
    }else{
        poly(c,[[-39,-23],[-37,-42],[-32,-47],[22,-38],[28,-26],[29,-10]],'#6a7063','#2f4242',1.6);
        for(let j=0;j<6;j++){
            const u=j*10;
            stroke(c,-36+u,-24+u*.19,-34+u,-42+u*.19,body,2);
        }
        stroke(c,-34,-46,18,-37,'#b8ae8a',1.8);
        stroke(c,-67,-37,-95,-5,body,3);stroke(c,-95,-5,-102,2,wood,5);
        glint(c,12,7,28,29,'#546762',r);
    }
    c.restore();
}
function lake(c,s,side,r){
    const {boat}=s;
    if(boat){
        for(let i=0;i<22;i++){
            const x=72+24*i+r()*19,y=x*.47-80-r()*105;
            const k=r()*2+.75;
            oval(c,x,y,k,k*.8,'#ffe592');
            shade(c,x,y,k*6,k*6,.61,0,'255,149,43');
            glint(c,x,y+6,k*2,23,'#efb056',r);
        }
        for(const [x,y,k]of side<0?[[168,-13,.58],[377,106,.81],[538,115,.46]]:[[207,8,.42],[446,127,.79]])
            skiff(c,x,y,k,r,true,side);
    }else{
        for(let n=0;n<3;n++){
            const path=[];
            for(let j=0;j<=34;j++){
                const x=j*20,y=x*.44-126+n*30+Math.sin(x*.019+n*3+side)*23+r()*6;
                path.push([x,y]);
            }
            poly(c,[[0,-233],...path,[681,-233]],['#99b4ad','#739897','#537b7b'][n]);
        }
        const bank=[];
        for(let i=0;i<=65;i++){
            const x=i*11,y=x*.44-71+Math.sin(x*.024)*8+Math.cos(x*.037+side)*4;
            bank.push([x,y+r()*7]);
            if(i%3===1)stroke(c,x-22,y+13,x+28,y+13,'#dae3d173',1.04);
        }
        const treeLine=bank.map(([x,y])=>[x,y-r()*24-5]).reverse();
        poly(c,[...bank,...treeLine],'#547b72');
        for(const [x,y]of treeLine){
            for(let j=0;j<6;j++){
                const u=x-7+r()*14,v=y+r()*11;
                oval(c,u,v,4.8+r()*7,2+r()*5,j%2?'#426a62':'#648179');
            }
        }
        skiff(c,side<0?313:400,side<0?126:170,side<0?.65:.39,r,false,-side);
        for(let i=0;i<6;i++)shade(c,80+i*107,i*48-4,137,63,.31,.39,'184,214,210');
    }
}
// Yanyu stands on a small island in the lake. Its far shore recedes into
// mist, the near shore anchors the cutaway and the foot of the stairs.
function island(c,floor,entry,r){
    // The ground extends beyond the projecting balconies. Leave a cove
    // below the west wing, and a broader landing at the foot of the stair.
    const deck=[[-570,312],[-564,379],[-496,407],[-417,417],[-341,469],[-271,502],
        [-205,519],[-116,594],[-39,569],[44,591],[107,632],[164,655],[221,647],
        [293,615],[364,582],[418,544],[399,522],[457,492],[495,460],[557,428],
        [577,396],[568,332],[526,270],[360,245],[89,156],[-141,131],[-353,215]];
    const earth=[],waterline=[];
    for(let j=0;j<deck.length;j++){
        const [x,y]=deck[j],[u,v]=deck[(j+1)%deck.length];
        const n=Math.ceil(Math.hypot(u-x,v-y)/18);
        for(let i=0;i<n;i++){
            const a=x+(u-x)*i/n,b=y+(v-y)*i/n;
            const e=a+r()*10-5,f=b+r()*12-6;
            earth.push([e,f]);waterline.push([e,f+6+r()*8]);
        }
    }
    poly(c,waterline,'#263d39','#223534',1.56);
    poly(c,earth,fade(c,0,340,0,665,'#4d6041','#384534','#5e6843'),'#61715b',1);
    for(const [x,y]of earth){
        if(y<187)continue;
        const v=y+8+r()*4,w=6+r()*12;
        stroke(c,x-w,v+6,x+w,v+6,'#98b3a69e',1.12);
        if(r()<.51){
            poly(c,[[x-w,v-6],[x-w*.74,v-12],[x+2,v-15],[x+w,v-9],[x+w*.76,v-2],[x-5,v]],'#41534c','#253633',1);
            stroke(c,x-w*.65,v-11,x+1,v-14,'#849178',1.7);
        }
        if(y>558&&x>206&&x<362)continue;
        if(r()<.24)continue;
        for(let i=0;i<9;i++){
            const a=x+r()*16-8,b=v-8-r()*5,t=a-7+r()*13,h=4+r()*19;
            poly(c,[[a-1,b],[a,b-h*.53],[t,b-h],[a+2,b]],i%3?'#6a7844':'#95a063');
        }
    }
    // A paved landing just below the last visible tread.
    const p=(x,y)=>floor(entry[0]+x,entry[1]+y,-49);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
        const u=.91+i*.33,v=-.96+j*.64;
        poly(c,[p(u,v),p(u+.33,v),p(u+.33,v+.64),p(u,v+.64)],i===1?'#626758':'#73735f','#353932',1.35);
        stroke(c,...p(u+.31,v+.02),...p(u+.31,v+.62),'#a29a80',1.13);
    }
}
export function waterCourt(c,s,sides,floor,entry){
    const r=random(s.manor?14412:s.willow?1551:s.boat?15241:1486);
    const {night,manor,willow,boat}=s;
    shade(c,0,208,738,482,.84,0,night?'13,29,49':willow?'60,134,111':'105,151,155');
    // Wash out the far bank at the boundary of the baked picture. Pan
    // beyond it and the exact same water tile continues under the camera.
    const surface=makeCanvas(1472,678),b=surface.getContext('2d',{willReadFrequently:true});
    const clusters=s.bridge&&foliage(night);
    b.translate(736,244);b.lineJoin=b.lineCap='round';
    for(const side of [-1,1]){
        b.save();b.scale(side,1);
        b.beginPath();b.rect(-.5,-245,724,678);b.clip();
        shade(b,334,109,447,223,.64,.42,night?'40,77,87':willow?'150,175,105':'176,196,185');
        if(s.bridge)bank(b,side,s,r,clusters);
        else lake(b,s,side,r);
        b.restore();
    }
    b.globalCompositeOperation='destination-in';
    const mask=(x,y,u,v)=>block(b,-736,-244,1472,678,fade(b,x,y,u,v,'#000','#000000bf','#0000002d','#0000'));
    for(const d of [-1,1])mask(519*d,0,669*d,0);
    mask(0,-62,0,-194);mask(0,342,0,428);
    if(s.lake){
        b.save();b.translate(0,334);b.scale(1,.75);
        const mist=b.createRadialGradient(0,0,400,0,0,673);
        mist.addColorStop(0,'#000');mist.addColorStop(.6,'#000a');mist.addColorStop(1,'#0000');
        block(b,-736,-780,1472,942,mist);
        b.restore();
    }
    c.drawImage(surface,-736,-244);surface.width=1;
    for(const side of [-1,1]){
        c.save();c.scale(side,1);
        for(let i=0;i<312;i++){
            const x=r()*687,y=x*.48-52+r()*(690-x*.48),d=r()*21;
            stroke(c,x,y,x+d,y,night?i%4?'#97c6b637':'#0d1e2f95':i%4?'#def8e763':'#2c565378',.65+r()*.9);
            if(i%4===1)stroke(c,x+3,y+2,x+d*.56+9,y+2,'#dcebe960',.66);
        }
        if(willow){
            // Seven to eight conspicuous, large white blooms on the pool.
            lilies(c,side<0?140:249,side<0?62:117,r,true,2);
            lilies(c,side<0?346:528,side<0?153:247,r,true,side<0?1:2);
            if(side===1)lilies(c,595,374,r,true,1);
        }else if(manor){
            lilies(c,side<0?305:383,side<0?132:170,r,false,1);
            lilies(c,side<0?528:509,side<0?336:359,r,false,0);
        }
        c.restore();
    }
    // Reflections and the submerged posts of the platform follow the
    // actual profile, even on an indented bay. There is no walkable ledge.
    if(s.lake)island(c,floor,entry,r);
    const piers=[];
    for(const {front,alongY,axis,lo,hi}of sides){
        if(!front)continue;
        c.save();c.scale(alongY?1:-1,1);
        const d=s.lake?56:22,n=Math.max(1,Math.round((hi-lo)/2.12));
        const pos=(y,z)=>floor(axis-.07,y,-z);
        const middle=(hi+lo)*.5;
        shade(c,...pos(middle,d+12),(hi-lo)*48,55,.7,-.464,'4,19,25');
        shade(c,...pos(middle,d),(hi-lo)*49,24,.78,-.464,'7,17,23');
        if(s.lake){c.restore();continue}
        for(let i=0;i<=n;i++){
            const a=lo+.08+(hi-lo-.16)*i/n,[x,y]=pos(a,d+(boat?19:28));
            if(!boat){
                const tx=alongY?x:-x;
                if(piers.some(([u,v])=>Math.hypot(tx-u,y-v)<42))continue;
                piers.push([tx,y]);
                shade(c,x,y,36,9,.58,0,'8,25,29');
                stroke(c,x,y-d-30,x,y,ink,17);stroke(c,x,y-d-30,x,y,'#4c3026',13);
                stroke(c,x-4,y-d-30,x-4,y-3,'#8c5742',2.3);
                stroke(c,x-8,y-6,x+8,y-6,'#21272a',3.4);
                stroke(c,x-7,y-8,x-2,y-8,'#76634a',1.5);
                for(let j=0;j<2;j++){
                    const angle=pi*r(),a=11+j*8+r()*7;
                    c.beginPath();c.ellipse(x,y,a,a*.24,0,angle,angle+pi*.87);
                    c.strokeStyle=j?'#90c9c44e':'#bbdec672';c.lineWidth=1;c.stroke();
                }
            }
            glint(c,x,y+2,12,25+r()*20,night?'#462d22':'#233339',r);
        }
        if(boat){
            poly(c,[pos(lo,9),pos(hi,9),pos(hi-.1,39),pos(lo+.1,39)],'#3f1e1d',ink,2.6);
            for(const z of [24,31,38])stroke(c,...pos(lo+.1,z),...pos(hi-.1,z),z===31?'#9e4431':'#cd8e4a',z===31?5:1.3);
            for(let i=1;i<n;i++){
                const a=lo+(hi-lo)*i/n,[x,y]=pos(a,31);
                oval(c,x,y,6,6,'#6a4120',ink,1.8);
                oval(c,x,y+5,5.6,6.7,null,'#d2a569',1.4);
                if(i%2)glint(c,x,y+13,12,64,'#bd7546',r);
            }
        }
        c.restore();
    }
}
export function reflectedLight(c,s,floor){
    const warm=s.manor||s.boat,light=warm?'253,158,65':s.lake?'164,213,226':'203,238,156';
    for(const side of [-1,1]){
        c.save();c.scale(side,1);
        shade(c,...floor(4.2,1),238,72,warm?.22:.32,.45,light);
        shade(c,...floor(6.75,.71),142,38,warm?.31:.37,.45,light);
        c.restore();
    }
    if(s.manor)shade(c,...floor(7,4),157,88,.62,-.39,'255,150,47');
    if(s.boat)shade(c,...floor(7,3),187,98,.43,-.39,'255,179,52');
}
// The stream on the outskirts of Wuxi feeds the wheel, which remains a
// separate, depth-sorted sprite. The narrow race never occupies a square.
export function sluice(c,floor){
    const r=random(14711);
    const p=(x,y)=>floor(x,y);
    const edge=[[.43,1.74],[.79,2.01],[1.21,2.48],[1.28,3.22],[.84,3.92],[.42,4.4]];
    poly(c,edge.map(a=>p(...a)),fade(c,-81,77,-144,137,'#3b5547','#355956','#4c7069'));
    for(let j=1;j<edge.length;j++){
        const a=edge[j-1],b=edge[j];
        stroke(c,...p(...a),...p(...b),'#653922',5);
        stroke(c,...p(a[0],a[1]-.01),...p(b[0],b[1]-.01),'#b18550',1.5);
    }
    for(let i=0;i<46;i++){
        const d=.55+r()*.31,[x,y]=p(d,2.32+r()*1.32);
        stroke(c,x,y,x+6+r()*9,y-1.25-r()*4,i%2?'#caebe4bd':'#a1b9b5aa',1.04);
    }
    for(let i=0;i<9;i++){
        const [x,y]=p(.87+r()*.2,3.2+r()*.29);
        oval(c,x,y,5+r()*4,1.8,null,'#dff3ea98',.88,-.44);
    }
}
function wheelBay(c,w,h){
    const r=random(14722),leaves=foliage(true);
    block(c,0,0,w,h,fade(c,0,0,0,h,'#3c3127','#694532','#543323'),ink);
    for(let j=0;j<w;j+=22){
        block(c,j,0,1.3,h,'#271b18');
        stroke(c,j+3,14,j+3,h-6,'#c795623e',1.5);
        for(let i=0;i<4;i++){
            const x=j+5+r()*15,y=r()*h*.8;
            stroke(c,x,y,x,y+r()*38,i%2?'#935a3e57':'#36222165',.83);
        }
    }
    const span=196;
    c.save();c.beginPath();c.rect(8,16,span-14,h-16);c.clip();
    c.transform(1,-.5,0,1,0,0);
    block(c,0,0,span,h+span*.5,fade(c,0,34,-71,211,'#92a59b','#536e60','#325855'));
    for(let i=0;i<10;i++){
        const x=i*23,y=57+x*.5;
        leaves(c,x,y-17,17,24);
        const b=y+8+r()*16;
        poly(c,[[x-15,b],[x-9,b-19],[x+6,b-23],[x+15,b-10],[x+11,b]],'#475f58','#263f3d',1.5);
        stroke(c,x-9,b-19,x+6,b-23,'#829987',2.3);
        for(let j=0;j<6;j++){
            const v=x-6+r()*18;
            stroke(c,v,b-3,v+r()*9-4,b-7-r()*16,j%2?'#7a8959':'#5f794b',1.45);
        }
    }
    for(let j=0;j<86;j++){
        const x=r()*span,y=80+x*.5+r()*78;
        stroke(c,x,y,x+8+r()*17,y-1+r()*3,j%4?'#96c5b99c':'#ebf7e8db',.76+r()*.98);
        if(j%5===1)oval(c,x,y,6+r()*5,2.7,null,'#cce5df7d',.76);
    }
    for(let j=0;j<70;j++){
        const x=r()*span,y=12+x*.5+r()*h*.72;
        stroke(c,x,y,x+3,y+4+r()*15,'#dbe8e471',.95);
    }
    c.restore();
    // Partially open the lower gate only in front of the wheel.
    for(const x of [0,span-7,w-11]){
        block(c,x,0,12,h,fade(c,x,0,x+12,0,'#3a2419','#a1754c','#573828'),ink,1.65);
        for(const y of [17,h-22])block(c,x-1,y,14,5,'#394341',ink,.83);
    }
    block(c,0,1,w,13,fade(c,0,0,0,15,'#926345','#593120','#40271d'),ink,1.57);
    block(c,0,27,span,7,'#4d2f20',ink,1.39);
    for(let j=0;j<2;j++)block(c,j?177:9,h-35,13,35,'#4d2f20',ink,1.24);
    block(c,7,h-9,10,9,'#775d40',ink,1.21);
    block(c,span-10,h-10,w-span+8,9,'#512f22',ink);
    if(w>304){
        const a=span+29,b=w-39-a;
        block(c,a-8,24,b+16,h-61,'#3f3129',ink,1.42);
        block(c,a,31,b,h-74,fade(c,a,31,a,h-43,'#6d8a80','#98b4a0','#456356'),ink);
        for(let i=0;i<12;i++)stroke(c,a+6+i*8,39,a+10+i*8,57+i%6*3,'#d0e3c885',.93);
        for(let i=1;i<9;i++)block(c,a+i*b/9-1.4,30,3,h-72,'#563929',ink,.73);
        for(const y of [38,h-50])block(c,a,y,b,4,'#442e22',ink,.72);
    }
}
const roses=[['#802338','#cb3243','#ff8d81'],['#93979a','#eee5d5','#fffdea'],['#b86530','#f5b644','#ffe890']];
function rose(c,x,y,a,p){
    c.save();c.translate(x,y);c.scale(a,a*.89);
    const [low,base,hi]=p;
    for(let j=0;j<5;j++){
        c.rotate(2*pi/5);
        oval(c,0,-2.6,3.5,3.2,base,low,.92);
        oval(c,.5,-4.5,1.84,.73,hi);
    }
    c.beginPath();c.arc(0,0,2.84,2,7);c.strokeStyle=low;c.lineWidth=1.32;c.stroke();
    oval(c,-.2,-.39,1.7,1.12,hi);
    c.restore();
}
function roseGarden(c,w,h,side){
    // Red, pale and golden roses on the hillside in moonlight. The plants
    // belong outside the pavilion rather than along the player's path.
    const r=random(1562+side*w),leaves=foliage(true);
    c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
    c.transform(1,-.5,0,1,0,0);
    block(c,0,0,w,h+w*.5,fade(c,0,22,-71,190,'#708c96','#304359','#172335'));
    for(let j=0;j<8;j++){
        const x=j*w/7,y=x*.5+49;
        leaves(c,x,y-1,36,39);
        stroke(c,x+9,y-38,x,y+37,'#283536',6);
        stroke(c,x+5,y-12,x-31,y-41,'#2d3838',4);
        if(j%2===0)shade(c,x,y-17,88,34,.37,.35,'148,176,181');
    }
    for(let j=0;j<Math.floor(w/20);j++){
        const x=j*20+4,y=x*.5+111+r()*10;
        leaves(c,x,y,31,36);
    }
    // Each bush flowers in one colour. The individual stems branch off
    // in different directions; empty space lets some leaves catch light.
    for(let row=0;row<2;row++)for(let j=0;j<w/61;j++){
        const x=j*61+18+r()*21+row*11,v=x*.5+116+row*36+r()*8;
        const hue=roses[(j+2*row+Math.floor(w/44))%3];
        const n=4+Math.floor(r()*3),tips=[];
        for(let s=0;s<n;s++){
            const u=x-24+s*51/(n-1),y=v-7-r()*27+(u-x)*.31;
            stroke(c,x,v+5,u,y,'#4c6c49',1.42);
            for(let i=0;i<4;i++){
                const t=i/4,b=u*(1-t)+x*t+(i%2?4:-3),m=y*(1-t)+v*t+4;
                oval(c,b,m,2.2+r()*1.63,4+r()*3,i%2?'#6e8851':'#496f59','#203c38',.52,(i%2?1:-1)*.79);
            }
            tips.push([u,y,.46+r()*.43+row*.27]);
        }
        for(const [u,y,a]of tips)rose(c,u,y,a,hue);
    }
    shade(c,w*.5,w*.25+72,w*.83,48,.29,.47,'194,212,233');
    c.restore();
}

// The railing tiles remain where the player meets them. A narrow sill
// replaces a second set of bars on those sides of the building.
export function openBay(c,key,w,h,side,axis){
    if(key==='147.s1.1'&&side<0&&axis<1&&w>240){
        wheelBay(c,w,h);return true;
    }
    const wine=key==='148.2';
    if(wine&&(side>0||w<210||h<100))return false;
    const rose=key==='156.2'&&w>85;
    const s=rose?{wood:['#94644d','#593832','#2c1921','#d8a468']}:wine?scenes['148.6']:scenes[key];
    if(!s||h<82||axis>2.5)return false;
    const {manor,willow,boat,lake}=s,[hi,base,sideInk,trim]=s.wood;
    if(wine){
        c.save();c.beginPath();c.rect(0,0,w,h);c.clip();c.transform(1,-.5,0,1,0,0);
        block(c,-2,-5,w+5,h+w*.5+11,fade(c,0,0,-61,336,'#cad3bd','#819f98','#5f9297','#3c676e'));
        const r=random(1482);
        for(let j=0;j<115;j++){
            const x=r()*w,y=x*.5+r()*h;
            stroke(c,x,y,x+r()*20,y,j%2?'#dcf8e474':'#527e813b',1);
        }
        for(const [x,v,k]of [[.26,71,.41],[.66,90,.58]]){
            const u=x*w;
            skiff(c,u,u*.5+v,k,r,false,x<.5?-1:1);
        }
        c.restore();
    }
    if(rose)roseGarden(c,w,h,side);
    const rail=rose||boat||willow&&side>0||manor&&side<0;
    const bays=Math.max(1,Math.round(w/(boat?162:179)));
    const step=(w-12)/bays,top=boat?18:20;
    const beam=(x,y,a,b)=>{
        block(c,x,y,a,b,fade(c,x,y,x,y+b,hi,base,sideInk),ink,1.45);
        stroke(c,x+1,y+1,x+a-1,y+1,trim,1.06);
    };
    const slab=rail?31:9;
    block(c,0,h-9,w,9,sideInk,ink,1.25);
    if(rail){
        const bars=Math.round(w/(boat?28:39)),step=(w-12)/bars;
        for(let i=0;i<bars;i++){
            const u=6+i*step,v=h-slab;
            const rect=(x,y,w,h,ink)=>{c.beginPath();c.rect(x,y,w,h);c.strokeStyle=ink;c.lineWidth=1.4;c.stroke()};
            block(c,u,v,3,slab-6,base,sideInk,1.1);
            if(boat||manor){
                rect(u+4,v+3,step-6,slab-15,sideInk);
                block(c,u+step*.5-1,v+2,3,slab-14,base);
            }
        }
        beam(0,h-slab-3,w,6);
    }
    beam(0,h-8,w,7);
    const pole=(u)=>{
        block(c,u-6.5,-4,13,h+7,fade(c,u-7,0,u+7,0,sideInk,hi,base,sideInk),ink,1.8);
        for(const y of [top,top+5,h-16]){
            block(c,u-7.5,y,15,4,base,sideInk,.9);
            stroke(c,u-6.8,y+1,u+6.8,y+1,trim,1.1);
        }
        block(c,u-9,h-10,18,10,fade(c,u-9,0,u+9,0,sideInk,hi,sideInk),ink,1);
        if(w>100)for(const dir of [-1,1]){
            c.save();c.translate(u,top-3);c.scale(dir,1);
            const pts=[[5,0],[44,0],[39,8],[30,9],[26,13],[19,13],[17,20],[12,23],[10,29],[5,32]];
            poly(c,pts,base,ink,1.25);
            stroke(c,10,19,26,4,trim,1.42);
            oval(c,13,8,4,4,sideInk,trim,1.4);oval(c,13,8,1.8,1.8,trim);
            c.restore();
        }
    };
    for(let i=0;i<bays;i++){
        const x=6+i*step,m=x+step*.5;
        if(w>97){
            if(lake||willow){
                const blind=wine||i===(side>0?bays-1:0);
                const n=blind?32:11;
                block(c,x+4,top,step-8,n,'#b4814a89');
                for(let y=top;y<top+n;y+=3.7)stroke(c,x+6,y,x+step-6,y,'#4d36239e',1.25);
                for(let j=0;j<5;j++)stroke(c,x+step*(j+.5)/5,top,x+step*(j+.5)/5,top+n,'#725832da',1.1);
                beam(x+6,top+n-2,step-12,3.7);
            }else{
                for(let j=0;j<8;j++)block(c,x+step*j/8,top,3,10,base,ink,.95);
                beam(x+6,top+10,step-12,4);
            }
            if(boat||manor&&i===1){
                c.save();c.translate(m,top+37);c.transform(1,-.5,0,1,0,0);
                stroke(c,0,-26,0,-13,ink,1.75);lantern(c,0,0,boat?.92:1.12);
                c.restore();
            }
        }
    }
    for(let j=0;j<=bays;j++)pole(j*step+6);
    beam(0,0,w,top);
    block(c,0,4,w,top-8,boat?'#4f3221':manor?'#5c211c':willow?'#255442':'#37261d',ink,1.12);
    for(let i=0;i<bays;i++){
        const u=6+step*(i+.5),v=top*.5;
        for(const a of [-8,0,8])poly(c,[[u-4+a,v],[u+a,v-3],[u+4+a,v],[u+a,v+3]],a?hi:trim,trim,.64);
    }
    return true;
}
// A foreshortened bridge begins at the unchanged exit. Both rails stop
// outside the walking floor so that the yellow doorway and feet stay clear.
export function landing(c,s,t,edge,floor){
    const [hi,base,side,trim]=s.wood;
    const p=(x,y,z=0)=>floor(edge+x,t+y,z-3);
    const length=s.manor?2.58:2.09,span=.83;
    const n=s.manor?12:10,r=random(s.manor?9168:8561);
    shade(c,...p(length*.54,0,-27),154,67,.75,.41,'12,21,30');
    for(const y of [-span,span]){
        const a=p(length-.15,y,-51),b=p(length-.15,y,1);
        stroke(c,...a,...b,ink,13);stroke(c,...a,...b,side,10);
        oval(c,...a,16,4,null,'#a5ddce56',1);
        glint(c,...a,7,44,'#a58b5b',r);
    }
    poly(c,[p(0,span),p(length,span),p(length,span,-15),p(0,span,-15)],side,ink,1.8);
    poly(c,[p(length,-span),p(length,span),p(length,span,-15),p(length,-span,-15)],base,ink,1.8);
    for(let j=0;j<n;j++){
        const a=j*length/n,b=(j+1)*length/n;
        poly(c,[p(a,-span),p(a,span),p(b,span),p(b,-span)],s.manor?j%2?'#72432e':'#713e2a':j%2?'#96623f':'#855439',ink,1.12);
        stroke(c,...p(a+.019,-span),...p(a+.019,span),'#eac18b8c',1.05);
        for(let i=0;i<7;i++){
            const u=a+.033+r()*.12,v=r()*1.3-.75;
            stroke(c,...p(u,v),...p(u,v+r()*.24),i%3?'#34151277':'#e2a36f61',.81);
        }
        for(const t of [-.72,.72])oval(c,...p(a+.12,t),1.61,1.03,side);
    }
    poly(c,[p(-.17,-span,4),p(-.17,span,4),p(.13,span,4),p(.13,-span,4)],base,ink,1.5);
    stroke(c,...p(.12,-span,4),...p(.12,span,4),trim,2.1);
    for(const y of [-span,span]){
        for(const h of [5,27]){
            for(const [k,w]of [[ink,7],[base,4.3]])stroke(c,...p(0,y,h),...p(length,y,h),k,w);
            stroke(c,...p(0,y,h+2),...p(length,y,h+2),hi,1.35);
        }
        for(let i=0;i<6;i++){
            const d=(i+.5)*length/6;
            stroke(c,...p(d,y,6),...p(d,y,25),ink,5);
            stroke(c,...p(d,y,6),...p(d,y,25),hi,2.4);
        }
        for(let i=0;i<=2;i++){
            const d=i*length/2,h=34;
            stroke(c,...p(d,y),...p(d,y,h),ink,11);
            stroke(c,...p(d,y),...p(d,y,h),base,9);
            stroke(c,...p(d,y+.036),...p(d,y+.036,h),hi,2);
            for(const z of [2,30,34])stroke(c,...p(d-.04,y,z),...p(d+.04,y,z),side,5.5);
            poly(c,[[-.065,-.065],[.065,-.065],[.065,.065],[-.065,.065]].map(([a,b])=>p(d+a,y+b,h+3)),hi,ink,1.12);
            if(s.manor)oval(c,...p(d,y,h+7),3,4.6,trim,ink,1.12);
        }
    }
}
