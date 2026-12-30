// 神雕侠侣（四）1681–1705。这里是夜筵，廊外可见有人追去的树林。
// Keep the old door, seating and the event hotspot. Change the light and
// the state of the dishes after the party leaves, without an extra quest.
import {fade,block} from './finish.mjs';
import {commission} from './roomPieces.mjs';

const ink='#171820',dusk='#1a2334',wood='#5d3432',bright='#d08f49';
const beam=['#97613b','#693c32','#452329'];
const elm=['#aa7349','#7d4e34','#5a3030'];

function forest(c,L,H,side){
    const seed=side>0?4:1;
    block(c,0,0,L,H,fade(c,0,0,0,H,'#101f40','#456484','#78a098','#315d6d'));
    const moonX=L*.42;
    if(side>0&&L>240){
        const halo=c.createRadialGradient(moonX,59,3,moonX,59,94);
        halo.addColorStop(0,'#fcffffd8');halo.addColorStop(.31,'#d4ffed44');halo.addColorStop(1,'#e6eaca00');
        block(c,moonX-95,-19,190,162,halo);
        // Counteract the wall projection for objects at infinity.
        c.save();c.translate(moonX,59);c.transform(1,-.5,0,1,0,0);
        c.fillStyle='#f3f6de';c.beginPath();c.arc(0,0,20,0,Math.PI*2);c.fill();
        c.fillStyle='#b7dfce6b';
        for(const [x,y,r]of [[10,4,5],[-4,11,4],[10,-6,3]]){
            c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
        }
        c.restore();
    }
    for(let d=0;d<3;d++){
        c.beginPath();c.moveTo(0,H);
        for(let j=0;j<L+13;j+=6){
            const h=86+d*18+11*Math.sin(j*.04+seed+d*3)+8*Math.cos(j*.029)+4*Math.sin(j*.23+seed);
            c.lineTo(j,h);
        }
        c.lineTo(L,H);c.closePath();c.fillStyle=['#34536abb','#24435cd4','#1e354b'][d];c.fill();
    }
    for(let j=0;j<L;j+=21){
        const h=56+19*Math.cos(j*.072+seed)+30*Math.sin(j*.023+seed);
        if(side===1&&Math.abs(moonX-j)<48&&L>240)continue;
        c.fillStyle='#102939';
        c.beginPath();c.moveTo(j-4,H);c.quadraticCurveTo(j+6,98,j,h);
        c.quadraticCurveTo(j+10,95,j+3,H);c.fill();
        for(let i=0;i<10;i++){
            const u=j+Math.sin(i*2.2+j)*16,v=h+27*Math.sin(i*.823+j)*.65+9*Math.sin(i*2.1);
            c.fillStyle=['#244452','#1a4850','#325d62','#122f40','#132c3a'][i%5];
            c.beginPath();c.ellipse(u,v,8+8*(i/10),7,i*.35,0,Math.PI*2);c.fill();
        }
    }
}
function bay(c,L,H,side){
    if(H<90||L<167){
        block(c,0,0,L,H,fade(c,0,0,0,H,'#241e25','#6a4433','#382425'),ink);
        for(let x=2;x<L;x+=17)block(c,x,2,1,H-5,'#130d1a8a');
        block(c,0,0,L,5,'#86654b',ink);block(c,0,H-7,L,7,'#523531',ink);
        return;
    }
    c.save();c.beginPath();c.rect(0,0,L,H);c.clip();
    forest(c,L,H,side);c.restore();
    // An oak rail and paired brackets separate the raised hall and the forest.
    block(c,0,H-30,L,30,fade(c,0,H-31,0,H,'#2a1d23','#68473b','#31272a'),ink,1.9);
    for(let j=6;j<L;j+=18){
        block(c,j,H-58,6,28,wood,ink,1.7);
        block(c,j,H-58,1.45,27,'#a78662');
        block(c,j,H-49,19,2.5,wood,ink,.77);
    }
    for(const k of [H-61,H-34,H-12]){
        block(c,0,k,L,7,wood,ink,1.65);block(c,1,k,L-2,2.12,'#c48850');
    }
    const n=Math.max(1,Math.round(L/167));
    for(let i=0;i<=n;i++){
        const x=L*i/n;
        block(c,x-9,9,18,H-12,fade(c,x-9,0,x+9,0,'#311f24','#8e5030','#674032','#241d29'),ink,1.8);
        for(let j=0;j<3;j++){
            const b=36-j*9;
            block(c,x-b,13+j*7,b*2,7,j===1?'#8e5d3d':wood,ink);
            block(c,x-b+3,14+j*7,b*2-6,1,'#eeb87b80');
        }
        for(const k of [36,48,H-28])block(c,x-10,k,20,5,bright,ink,1.4);
        block(c,x-13,H-18,26,18,'#34363b',ink);
        block(c,x-11,H-16,22,4,'#656165');
    }
    block(c,0,0,L,17,fade(c,0,0,0,16,'#312329','#995b3b','#452525'),ink);
    block(c,0,4,L,1.9,'#d69351');
    for(let j=0;j<n;j++){
        if(j===1&&n>2)continue;
        const x=(j+.54)*L/n;
        c.save();c.translate(x,0);c.transform(1,-.5,0,1,0,0);
        c.beginPath();c.rect(-47,13,94,H-13);c.clip();lamp(c,66);c.restore();
    }
}
function lamp(c,y){
    const light=c.createRadialGradient(0,y,3,0,y,61);
    light.addColorStop(0,'#ffa344c5');light.addColorStop(1,'#fe883400');
    block(c,-62,y-62,124,124,light);
    block(c,-1,9,2.6,y-23,ink);
    for(let i=-1;i<=1;i++){
        block(c,i*2-1,y+24,2,16-(i===0?0:4),'#cc582a');
    }
    block(c,-8,y+17,16,7,bright,ink,1.65);
    c.fillStyle=fade(c,-14,0,14,0,'#a3381b','#ff9133','#ffe497','#ffaf4a','#bc481e');
    c.strokeStyle=ink;c.lineWidth=1.84;
    c.beginPath();c.ellipse(0,y,15.3,21,0,0,Math.PI*2);c.fill();c.stroke();
    for(let i=-1;i<=1;i++){
        c.beginPath();c.ellipse(0,y,Math.abs(i)*9+1,21,0,0,Math.PI*2);
        c.strokeStyle='#a8482385';c.lineWidth=1.1;c.stroke();
    }
    block(c,-8,y-24,16,6,bright,ink,1.53);
}

function course({c,p,oval,line,box,rod,path,bowl},x,y,index,empty){
    let [u,v]=p(x,y,41);
    oval(u+2,v+2,21,10,'#1c0c16a3');
    oval(u,v-.3,19.8,10.2,'#478081',ink,1.6);
    oval(u,v-2,19.8,9.6,'#cbd7bc',ink,1.22);
    oval(u,v-2,17.2,8.1,'#e7e4c7','#47917f');
    const n=empty?3:index%2?10:7;
    for(let i=0;i<n;i++){
        let a=(index*2+i*4)*1.936;
        oval(u+Math.cos(a)*12,v-3+Math.sin(a)*5.1,3.55,2.4,i%2?'#638c45':'#9ca843','#485b32',.85,i);
    }
    if(empty){
        oval(u+4,v-2,5,2.5,'#95502b77');
        line([u-7,v-1],[u+4,v-6],'#a77953',2);
    }else if(index%3===0){
        line([u+4,v-5],[u+17,v-16],ink,5.6);line([u+4,v-5],[u+17,v-16],'#ecd5a3',3.4);
        for(const i of [-1,1])oval(u+17+i*1.7,v-16+i*1.25,2.36,2,'#fceac8',ink,.94);
        oval(u-1,v-7,13.8,7.4,'#ac4b25','#622817',1.5,-.43);
        oval(u-4,v-8,6.9,3.7,'#d77531',null,1,-.38);
        for(let i=-1;i<=1;i++)line([u-6+i*4.6,v-10-i*1.8],[u-3+i*4.6,v-5-i*1.8],'#f6b967',1.77);
    }else if(index%3===1){
        for(let i=0;i<6;i++){
            const xx=u+Math.sin(i*2.3)*8,yy=v-4+Math.cos(i*2.4)*4;
            oval(xx,yy,5.65,3.4,'#b75b28','#6f2f1e',1,i*.4);
            oval(xx-1,yy-1.6,2.8,1.3,'#e3984a');
        }
    }else{
        for(let i=0;i<6;i++){
            let a=3.37+i*.47;
            oval(u+12*Math.cos(a),v-3+5*Math.sin(a),5,3.4,i%2?'#e6b370':'#d78940','#8f4f2b',.9,a+.37);
        }
        oval(u,v-2,5.4,2.8,'#a53925');
    }
}

function table(art,q){
    const {p,stand,rod,box,oval,bowl,poly,line,path}=art;
    const end=q.phase==='over',dark=q.phase==='before';
    const turn=q.kind==='banquet',size=turn?53:54;
    stand(31,size,40,turn?elm:beam);
    box(-22,-size,40,44,size*2,1,turn?
        ['#24504f','#193335','#182535']:['#923a29','#6c3321','#4d2520'],ink);
    for(let x of [-1,1]){
        rod([x*19,-size,41],[x*19,size,41],bright,1.2);
        for(let y of [-19,17]){
            rod([x*26,y,40],[x*26,y+22,40],ink,3.23);
            rod([x*26,y,40],[x*26,y+22,40],'#efc882',1.29);
            rod([x*29,y,40],[x*29,y+22,40],ink,3);
            rod([x*29,y,40],[x*29,y+22,40],'#bf9f63',1.16);
        }
    }
    const ix=turn?q.x:3;
    for(const [x,y,k] of [[-4,-33,0],[-6,1,1],[4,34,2],[11,-14,3]]){
        if(!dark||k===0)course(art,x,y,ix+k,end&&k!==1||dark);
    }
    for(const [x,y]of [[23,-38],[-23,-34],[21,9],[-23,17],[22,39]]){
        bowl(x,y,41,6.43,end||dark?'#ebdaba':'#ae5a2d',['#f9e9be','#bec4a8','#6b836d']);
    }
    if(!dark){
        const [u,v]=p(-15,37,42);
        oval(u,v,11,5,'#36202a',ink);
        path([[u-6,v],[u-12,v-6,u-10,v-16,u-6,v-16],[u+6,v-16],[u+10,v-11,u+11,v-3,u+6,v],[u,v+3,u-6,v]],fade(art.c,u-9,v,u+8,v,'#28494a','#779680','#c4cf97','#24443b'),ink,1.5);
        oval(u,v-16,7,3.65,'#a6b992',ink,1.4);
        oval(u,v-17,4.75,2,dusk);
        oval(u+2,v-10,4.3,4.68,'#b2452b','#713327',1);
        line([u-6,v-11],[u-6,v-7],'#e4d7a9',1.5);
    }
    return [57,78];
}

function sharingTable(art,q){
    const {p,box,oval,pit,shadow,rod,bowl,line}=art;
    const end=q.phase==='over',dormant=q.phase==='before';
    shadow(73,33,-.05);
    for(let i of [-20,20])for(let j of [-20,20]){
        pit(i,j,1);
        box(i-3,j-3,1,6,6,36,beam,ink,1.4);box(i-4,j-4,2,8,8,4,elm,ink,1.5);
    }
    for(let i of [0,5]){
        oval(0,-30-i,58,29,wood,ink,1.75);
        oval(0,-32-i,58,29,i?'#713934':'#9b6639',ink,1);
    }
    oval(0,-41,60,30,'#874b32',ink,1.8);
    oval(0,-41,56,28,'#65402f',bright,1.3);
    oval(0,-41,53,26,'#965735',ink,1);
    if(!dormant){
        course(art,-17,-10,5,end);
        course(art,-3,17,4,false);
        course(art,18,-11,3,end);
    }
    for(let j=0;j<4;j++){
        const a=j*Math.PI/2+.1,x=32*Math.sin(a),y=32*Math.cos(a);
        bowl(x,y,41,6.1,dormant?'#fddda4':'#9a4724',['#f9e9be','#bec4a8','#6b836d']);
    }
    return [52,58];
}

function banquetLight(c,x,y,w,col,alpha){
    c.save();c.translate(x,y);c.scale(1,.51);
    const rad=c.createRadialGradient(0,0,3,0,0,w);
    rad.addColorStop(0,col+alpha+')');rad.addColorStop(1,col+'0)');
    block(c,-w,-w,2*w,2*w,rad);c.restore();
}
export function lodgeFloor(c,world,{box,floor}){
    const phase=world.interior.lightState;
    box(.43,.43,9.6,9.6,phase==='before'?'#202338a8':'#1522408c');
    // The entrance aisle stays empty. A russet runner and a pine border
    // surround the host's seat, interrupted by the open wing on the right.
    for(const [x,y,u,v]of [[1.56,2.7,5.88,5.13],[5.95,.86,8.22,3.84],[2.58,6.55,5.42,9.44]]){
        box(x,y,u,v,'#351f29','#221925',4);
        for(let j=0;j<3;j++){
            const inset=.04+j*.087;
            box(x+inset,y+inset,u-inset,v-inset,(x>5?['#305159','#be9050','#214046']:['#7b352c','#395050','#6e312a'])[j],j===1?bright:'#caa46584',2);
        }
        for(let a=x+.4;a<u-.34;a+=.28)for(let b=y+.38;b<v-.3;b+=.26){
            box(a,b,a+.07,b+.07,'#dd934052');
        }
    }
    banquetLight(c,...floor(3,1.33),301,'rgba(95,190,211,',.42);
    for(let a=2.5;a<6.8;a+=.67)box(a,.53,a+.45,2.38,'#9cdce817');
    for(const [x,y]of [[2,6],[8,5],[4.4,3],[4,8],[7,1.77]]){
        banquetLight(c,...floor(x,y),204,'rgba(255,148,40,',phase==='before'?.18:phase==='over'?.34:.47);
    }
}

export function prepareLodge(g,host){
    const s=host?.stop?.status;
    const phase=g.interior.lightState=s==='done'?'over':s==='later'?'before':'supper';
    g.interior.wallArt=bay;
    const speaker=host?.kind==='speaker';
    for(const q of [...g.props,host]){
        if(!q)continue;
        const head=q===host?!speaker:speaker&&q.kind==='armchair';
        if(!head&&q.kind!=='banquet')continue;
        q.phase=phase;
        commission(q,'supper-'+phase+'-'+q.x+'-'+q.y,q.y===8?sharingTable:table);
    }
}

