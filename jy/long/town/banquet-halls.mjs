// 连城诀 63–181、219–261，荆州万宅。鸳鸯刀 313–351，晋阳萧府。
// Each side of a cutaway has its own view transform. Counter-flip every
// inscription to avoid the mirrored signs that occur on a west wall.
import {fade,block} from './finish.mjs';
import {commission} from './roomPieces.mjs';

const dark='#321820',wood='#572725',gold='#eaba62',brass='#aa622e';
const walnut=['#92503c','#66352a','#40242a'],lacquer=['#b94930','#902c27','#652029'];
const ribbon=['#ffd691','#d38a36','#b65b26'];

function disk(c,x,y,r,color,edge,width=1.4){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}

function write(c,side,x,y,value,size){
    c.save();c.translate(x,y);c.scale(side,1);
    c.font='700 '+size+'px "STKaiti","KaiTi","Noto Serif CJK SC","Songti SC",serif';
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#4b201d';c.fillText(value,1.35,2.5);
    c.fillStyle=fade(c,0,-size*.55,0,size*.47,'#f5b144','#fff8bd','#ffc75a','#c5762a');
    c.fillText(value,0,0);
    c.restore();
}

// The Wan family hang two silk presents with the separate donors' titles.
function scroll(c,side,x,legend){
    c.save();c.translate(x,16);
    block(c,-32,3,72,133,'#27161591');
    block(c,-35,0,70,135,fade(c,-35,0,35,0,'#68191c','#bf4930','#8c211f','#b93522','#702028'),dark,1.75);
    block(c,-29,6,58,123,'#93231e',gold,1.6);
    block(c,-25,10,50,115,'#7d161d','#cf7b39',1.3);
    for(const y of [0,134]){
        block(c,-39,y-2,78,5,brass,dark);
        for(const left of [-43,38])block(c,left,y-3,5,7,gold,wood);
    }
    for(const j of [-1,1]){
        for(let y=18;y<122;y+=12){
            c.save();c.translate(j*29,y);c.rotate(Math.PI/4);
            block(c,-2.25,-2.25,4.5,4.5,gold,dark,.85);c.restore();
        }
        disk(c,j*15,16,3,'#cd8436');
        disk(c,j*15,117,3,'#cd8436');
    }
    for(let i=0;i<legend.length;i++)write(c,side,0,36+31*i,legend[i],26);
    c.restore();
}

// Red brocade, an unbroken square of gold, no quest text on the silk.
function brocade(c,x,side){
    c.save();c.translate(x,84);
    block(c,-85,-74,170,151,fade(c,-85,0,85,0,'#5f171a','#a12620','#ff8040','#89171e','#5d201f'),dark,3);
    block(c,-77,-68,154,139,'#991a20','#edbc66',2.6);
    block(c,-70,-63,140,128,'#72151e','#c86532',1.7);
    for(let x=-67;x<71;x+=15)for(let y=-57;y<61;y+=14){
        c.save();c.translate(x,y);c.rotate(Math.PI/4);
        block(c,-5,-5,10,10,'#ca3b2714','#e287432b',1);c.restore();
    }
    for(const j of [1,-1])for(const k of [1,-1]){
        c.save();c.scale(j,k);c.translate(55,48);c.fillStyle='#e2a738';
        for(let i=0;i<4;i++){
            c.rotate(Math.PI/2);c.beginPath();c.ellipse(0,-6,3.25,5.7,0,0,Math.PI*2);c.fill();
        }
        disk(c,0,0,3,'#ffdb72',dark,.8);c.restore();
    }
    disk(c,0,0,60,'#aa3021','#e9aa48',2.5);
    disk(c,0,0,56,'#94211c','#edc666',1.25);
    write(c,side,0,1,'寿',88);
    for(const y of [-74,76]){
        block(c,-92,y-3,184,6,brass,dark);
        block(c,-89,y-1.5,178,1,'#ffe995');
        for(const a of [-96,90])block(c,a,y-4,6,8,gold,dark);
    }
    c.restore();
}

function windowPanel(c,x,w,h,night){
    const a=x+4,b=18,y=h-44;
    block(c,a,b,w-8,y-b,night?'#294552':'#8e6948',dark,3);
    block(c,a+4,b+5,w-16,y-b-11,fade(c,0,b,0,y,night?'#143242':'#d7ad71',night?'#42605d':'#ffe3a0'),gold,1.2);
    c.save();c.beginPath();c.rect(a+5,b+6,w-18,y-b-12);c.clip();
    for(let j=0;j<3;j++){
        c.beginPath();c.moveTo(a+2,y-37+j*16);
        c.bezierCurveTo(a+24,y-17-j*22,x+w*.52,b+11+j*16,x+w-11,y-56+j*21);
        c.lineTo(x+w,y);c.lineTo(a,y);c.closePath();
        c.fillStyle=night?'#102b339a':'#70564253';c.fill();
    }
    c.restore();
    for(const u of [.19,.5,.81]){
        block(c,x+w*u-2,b+2,4,y-b-4,wood);
    }
    for(const v of [b+16,y-16]){
        block(c,a+1,v,w-10,4,wood);
        for(let u=x+16;u<x+w-12;u+=13)block(c,u,v===b+16?b+2:v,2.5,16,wood);
    }
    c.save();c.translate(x+w/2,b+(y-b)/2);c.rotate(Math.PI/4);
    block(c,-12,-12,24,24,night?'#37605d':'#dfb071',wood,3);
    block(c,-6,-6,12,12,wood,brass,1.3);c.restore();
}

function familyWall(c,L,H,d,xiao){
    const trim=xiao?'#942f25':'#2a5149',body=xiao?'#64302c':'#a26b43';
    block(c,-2,-1,L+4,H+3,fade(c,0,0,0,H,dark,body,wood,dark));
    if(H<70||L<90){
        block(c,4,6,L-8,H-12,trim,brass,2);block(c,9,10,L-18,H-20,wood,gold,1);return;
    }
    const n=Math.max(2,Math.round(L/109)),w=L/n;
    for(let i=0;i<n;i++){
        const x=w*i;
        if(d===1||xiao&&(i===0||i===n-1))windowPanel(c,x+6,w-12,H,xiao);
        else{
            block(c,x+5,11,w-10,H-21,xiao?'#622421':'#345346',dark,1.4);
            block(c,x+9,15,w-18,H-29,xiao?'#461722':'#163636',brass,1.4);
            for(let u=x+16;u<x+w-11;u+=9)block(c,u,18,2,H-39,xiao?'#7f3324':'#21564a');
        }
        block(c,x+5,H-39,w-10,32,trim,dark);
        block(c,x+12,H-33,w-24,20,wood,brass);
    }
    for(let i=0;i<=n;i++){
        const x=i*w;
        block(c,x-6,0,12,H,fade(c,x-6,0,x+6,0,dark,'#ad5232',wood,dark),dark);
        for(let j=0;j<2;j++)block(c,x-7,H-43+j*5,14,2,gold);
    }
    block(c,0,-1,L,10,trim,dark,2);
    block(c,0,9,L,2.35,gold);
    block(c,0,H-8,L,6,wood,dark);
    if(d===-1&&L>280){
        if(xiao)brocade(c,L/2,d);
        else{
            scroll(c,d,L*.26,'江陵县');scroll(c,d,L*.74,'荆州府');
        }
    }
    // Double silk swags, split over the central hanging.
    for(let i=0;i<n;i++){
        if(d===-1&&xiao&&Math.abs(i+.5-n/2)<1.46)continue;
        const a=i*w,b=a+w;
        for(const [y,col,seam] of [[3,'#8a1e22','#42101c'],[-1,'#c44027','#f2ac45']]){
            c.beginPath();c.moveTo(a,y);
            c.bezierCurveTo(a+w*.27,y+22,b-w*.27,y+22,b,y);
            c.lineTo(b,y+5);c.bezierCurveTo(b-w*.07,y+34,a+w*.07,y+34,a,y+5);
            c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=seam;c.lineWidth=1.4;c.stroke();
        }
        disk(c,a,11,7.2,'#a42724',dark);disk(c,a,11,3,gold);
    }
}

function candle({c,p,oval,line,box,path},x,y,z,tall){
    const [u,v]=p(x,y,z);
    box(x-5,y-5,z,10,10,3,ribbon);box(x-1.5,y-1.5,z+3,3,3,12,ribbon);
    oval(u,v-15,10,4.5,brass,dark);oval(u,v-17,10,4.1,gold,dark);
    oval(u,v-17,7,3,'#973819');
    const a=v-17-tall;
    line([u,v-17],[u,a],dark,10);
    line([u,v-17],[u,a],'#b62522',8);
    line([u-2,v-18],[u-2,a+2],'#ff8b4c',1.6);
    oval(u,a,4.2,1.85,'#ffe596','#782821');
    line([u,a],[u+1,a-4],dark,1.4);
    const haze=c.createRadialGradient(u,a-8,0,u,a-8,37);
    haze.addColorStop(0,'#fff385ee');haze.addColorStop(.34,'#ff9b2263');haze.addColorStop(1,'#fb9e1500');
    oval(u,a-8,37,37,haze);
    path([[u+1,a-19],[u+1,a-12,u+10,a-5,u,a-3],[u-8,a-5,u,a-13,u+1,a-19]],'#ffb124','#914425',.85);
    oval(u,a-9,2.35,5.1,'#fffcd9');
}

function casket({box,rod},x,y,z,w,d,palette){
    box(x,y,z,w,d,10,palette);
    box(x-.6,y-.6,z+10,w+1.2,d+1.2,3,palette);
    for(const t of [.16,.84]){
        const v=y+d*t;
        rod([x,v,z+13.4],[x+w,v,z+13.4],gold,2.3);
        rod([x+w,v,z+13],[x+w,v,z+1],brass,2.3);
    }
    box(x+w,y+d/2-2.2,z+6,1.5,4.4,5,ribbon,dark,.8);
}

function gifts(art,q){
    const {stand,bowl}=art;
    const parcel=['#508b7e','#336b61','#29463f'];
    if(q.x===1){
        stand(17,48,29,walnut);
        candle(art,0,-37,29,34);candle(art,0,37,29,34);
        if(q.bearer)casket(art,-10,-22,29,19,45,lacquer);
        else for(let i=-1;i<=1;i++)bowl(0,i*14,29,5,'#bc7f35');
        return [106,57];
    }
    if(q.x===2){
        stand(17,20,36,walnut);
        casket(art,-12,-15,36,20,29,parcel);
        return [60,40];
    }
    stand(23,35,33,walnut,2);
    candle(art,-11,-24,33,23);candle(art,-11,24,33,23);
    casket(art,-6,-25,33,15,50,lacquer);
    bowl(15,-18,33,5);bowl(15,17,33,5);
    return [88,54];
}

function layered(art){
    const {stand,bowl}=art;
    stand(24,31,28,walnut);
    const teal=['#5e968a','#39685d','#2e4143'];
    const apricot=['#ffce68','#c38935','#935524'];
    casket(art,-20,-24,28,24,25,teal);
    casket(art,-20,-21,41,23,18,apricot);
    casket(art,-20,5,28,33,20,lacquer);
    bowl(15,-15,28,6);
    return [66,55];
}

// A long brocaded case is the clickable object. No name or invisible
// clue about what it contains appears in the hover caption.
export function prepareBirthday(g,host){
    const xiao=g.interior.identity==='157.3';
    g.interior.wallArt=(c,L,H,d)=>familyWall(c,L,H,d,xiao);
    if(!xiao)return;
    if(host?.stop?.status==='done'){
        g.interior.ashes=true;
        g.interior.wallArt=oldWall;
        g.interior.light=false;
        for(const q of [...g.props,host]){
            if(q.kind==='speaker')continue;
            commission(q,'remains-'+q.kind+'-'+q.x+'-'+q.y,litter);
        }
        host.wildLabel='残案';
        return;
    }
    for(const q of g.props){
        if(q.kind==='screen'||q.kind==='teapot'){
            q.bearer=host?.kind==='speaker';
            commission(q,'birthday-stand-'+q.x+(q.bearer?'-with-case':''),gifts);
        }else if(q.kind==='porcelain')commission(q,'birthday-silk-'+q.y,silk);
        else if(q.kind==='banquet'&&q.y===2)commission(q,'guest-gifts',layered);
        else if(q.kind==='banquet')commission(q,'wine-stands',wine);
    }
    if(host?.kind==='teapot')commission(host,'birthday-case',gifts);
}

// Guests' stands occupy the old vase tiles. Vary the height and direction
// of the wrapped rolls to keep the door-side sight line open.
function silk(art,q){
    const {p,stand,box,poly,oval,line,rod}=art;
    stand(16,29,38,walnut,1);
    const left=q.y===9;
    const rolls=left?['#2b6569','#af3239','#d6993f']:['#81518b','#397960'];
    for(let j=0;j<rolls.length;j++){
        const h=39+j*7,b=-22+j;
        const top=rolls[j];
        box(-11,b,h,20,43,6,[top,top,'#502633'],dark,1);
        for(let i=0;i<4;i++)rod([8,b+41-i,h+5],[9,b+7+i,h+5],i%2?'#edbf69':'#702c25',.75);
        for(const u of [13,29]){
            poly([[-11,b+u,h+6],[-11,b+u+3,h+6],[9,b+u+3,h+6],[9,b+u,h+6]],gold,brass,.7);
            rod([9,b+u+1,h],[9,b+u+1,h+6],brass,2.9);
        }
    }
    const h=39+rolls.length*7;
    for(const j of [-1,1]){
        const x=j*6,a=p(x,-24,h+4),b=p(x,left?13:18,h+4);
        line(a,b,dark,11);line(a,b,left?'#d89462':'#d6b885',9);
        line([a[0],a[1]-2],[b[0],b[1]-2],'#fbe5ad',2);
        oval(...b,3.6,4.5,gold,dark,.95,.3);oval(...b,1.7,2.45,'#573c32');
        for(const y of [-14,5])rod([x-4,y,h+4],[x+3,y,h+8],left?'#651515':'#275053',3);
    }
    return [80,42];
}

function wine(art){
    const {c,p,box,pit,stand,oval,bowl,rod}=art;
    stand(22,29,29,walnut);
    for(const [x,y,r] of [[-7,-12,12],[5,-8,9],[-9,6,11]]){
        pit(x,y,29,r*1.1);
        const [a,b]=p(x,y,29);
        oval(a,b-r,r,r*1.12,fade(c,a-r,b,a+r,b,'#51211c','#b36032','#713c22','#462326'),dark,1.3);
        oval(a-r*.4,b-r*1.11,r*.14,r*.25,'#ffc7768c');
        oval(a,b-r*1.88,r*.64,r*.32,'#cc843a',dark);
        oval(a,b-r*2.07,r*.6,r*.33,'#b32a1b',dark,.9);
        oval(a,b-r*2.23,r*.32,r*.18,'#ed6541');
    }
    box(2,3,29,17,22,2,lacquer);
    bowl(10,9,31,5);bowl(10,19,31,5);
    rod([-.5,21,32],[17,21,32],gold,.9);
    return [62,50];
}

// 鸳鸯刀 411。冲出东门后才见烟痕。保留原入口、碰撞和回看落点。
const coal=['#7a6751','#49403a','#30272a'];
function soot(c,x,y,w,h,a){
    c.save();c.translate(x,y);c.scale(w,h);
    const s=c.createRadialGradient(0,0,0,0,0,1);
    s.addColorStop(0,'rgba(23,18,24,'+a+')');
    s.addColorStop(.47,'rgba(34,30,32,'+(a*.81)+')');s.addColorStop(1,'rgba(45,38,35,0)');
    block(c,-1,-1,2,2,s);
    c.restore();
}
function oldWall(c,L,H,side){
    block(c,-1,-3,L+2,H+6,fade(c,0,0,0,H,'#242021','#483f3e','#342a2b'));
    const count=7,w=L/count;
    for(let i=0;i<count;i++){
        const x=w*i;
        block(c,x+3,10,w-6,H-28,side>0?'#263334':'#463734','#271917',3);
        if(side>0){
            block(c,x+8,17,w-16,H-62,fade(c,0,17,0,H,'#928476','#597072','#3e504d'),'#73553f');
            for(let j=0;j<7;j++){
                const h=(i*27+j*13)%73+14;
                block(c,x+9+j*(w-20)/7,15,3,i===1||i===2?h:H-58,dark);
            }
            for(const v of [29,109])block(c,x+5,v,w-10,4,'#332428');
        }else for(let j=9;j<w-7;j+=8)block(c,x+j,14,2,H-35,'#261e23');
        block(c,x-6,0,12,H,fade(c,x-6,0,x+6,0,'#26191a','#684335','#211d20'),dark);
        block(c,x,9,1,H-33,'#b9977154');
        block(c,x+5,H-40,w-10,31,'#3f3431','#281e20',2);
    }
    if(side===-1){
        c.save();c.beginPath();c.moveTo(L/2-95,7);c.lineTo(L/2+95,7);
        c.lineTo(L/2+91,89);
        for(let i=0;i<=29;i++){
            const dx=90-i*6.2;
            c.lineTo(L/2+dx,93-Math.sin(i*.18)*29+(i*11)%27+.26*Math.abs(dx));
        }
        c.closePath();c.clip();brocade(c,L/2,side);
        block(c,L/2-100,10,200,H,'#2b2220a8');
        soot(c,L/2,81,98,52,.73);
        c.restore();
    }
    for(let i=0;i<=14;i++){
        const x=(i*57+39)%L,y=(i*31)%106;
        soot(c,x,y,42+i%4*14,117,.46);
        for(let j=0;j<=8;j++)block(c,x-22+(j*9)%44,y+43+(j*5)%34,2,(i*17+j*7)%21,'#1a15153c');
    }
    block(c,0,H-7,L,6,'#392821','#23151a');
    block(c,0,-2,L,13,fade(c,0,0,0,13,'#483b37','#211a1d','#51372f'),dark,1.6);
}

// Replace high objects by low fragments in place. This leaves paths and
// contact points unchanged while exposing the original floor behind them.
function litter({c,box,p,rod,oval,poly,shadow,stand,bowl},q){
    const desk=q.key==='157.3',n=(q.x*5+q.y*11)%7;
    shadow(62,25);soot(c,1,4,88,33,.74);
    if(desk||q.kind==='banquet'||q.kind==='teapot'){
        const h=desk?29:21;
        stand(19,desk?37:26,h,coal);
        if(desk){
            box(-8,-26,h,16,53,4,coal);
            box(-7,-24,h+4,14,49,1,['#3a2825','#20181c','#291f23']);
            box(-8,-26,h+4,2,53,3,coal);
            box(-8,25,h+4,15,2,3,coal);
            box(6,-25,h+4,2,51,3,coal);
            box(8,-1,h+1,1,4,4,ribbon);
            rod([-7,-24,h+7],[-7,11,h+7],'#ab7650',1.5);
        }else bowl(3,-8,h,6,'#685446',coal);
        soot(c,-5,-h,65,28,.41);
    }else if(q.kind==='armchair'||q.kind==='bench'){
        const long=q.kind==='bench',b=long?38:16;
        for(const y of [-b,b-4])box(-7,y,0,14,5,19,coal);
        box(-10,-b-2,18,20,2*b+4,4,coal);
        if(!long){
            box(-11,-b+2,21,5,5,49,coal);box(-11,b-6,21,5,5,31,coal);
            rod([-9,-b+4,56],[-9,b-4,43],'#211d22',5);
        }
    }else{
        if(q.kind==='lantern'){
            box(-13,-9,0,22,20,4,coal);
            if(q.y===2){
                rod([-4,0,3],[-7,4,59],dark,6);
                rod([-2,0,3],[-5,4,59],'#776251',2);
                bowl(-7,4,54,11,'#171a1b',coal);
                rod([-6,4,64],[-6,4,71],brass,3);
            }else{
                rod([4,2,4],[7,34,6],wood,5);
                box(-9,23,0,16,23,7,coal);
                rod([-5,23,8],[7,42,8],brass,2);
            }
        }else if(q.kind==='screen'){
            for(const y of [-23,-7,9,25])box(-9,y,0,12,16,7,coal);
            box(-3,-37,7,6,86,3,walnut);
            box(5,-37,0,6,88,4,coal);
        }else if(q.kind==='vase'){
            bowl(0,-8,0,17,'#372b27',['#978776','#716058','#444046']);
            poly([[0,-8,12],[7,-7,8],[3,4,15]],'#2c2628');
            for(let j=0;j<3;j++)rod([0,-8,9],[5-j*9,-12+j,32+n+12*j],dark,2);
        }else{
            box(-14,-23,0,20,44,5,coal);
            box(-12,-20,6,15,39,8,coal);
            rod([-11,18,15],[2,-14,15],'#916045',2.7);
            for(let j=0;j<2;j++){
                box(-3,13+7*j,1,9,6,8,walnut);
                rod([5,12+7*j,4],[42,11+6*j,3],j?'#604830':'#2c2121',6);
            }
        }
        rod([3,-28,4],[22,6,4],'#261e24',7);rod([3,-28,6],[22,6,6],'#846548',2);
    }
    for(let i=0;i<13;i++){
        const x=22+(i*13+n)%10,y=(i*17+n*11)%47-24;
        poly([[x,y],[x+4,y-2],[x+1,y+4]],i%4===0?'#a99780':'#43322a','#2e2020',.7);
    }
    return [q.kind==='lantern'||q.kind==='vase'?68:desk?50:33,54];
}
export function ashFloor(c,{floor,box}){
    box(2.6,3.32,9.1,6.68,'#642c22a3','#926139',2);
    box(2.72,3.44,8.98,6.56,null,'#b4946b75',2);
    for(const [x,y,w,h]of [[1.5,5,314,115],[4,2,235,91],[6,8,210,82],[7.3,4.2,100,61]])soot(c,...floor(x,y),w,h,.85);
    for(let i=0;i<188;i++){
        const x=.91+(i*53%191)/25,y=.85+(i*47%179)/23;
        const a=x+((i*13)%12+2)/71,b=y+((i*3)%5+1)/71;
        box(x,y,a,b,i%4?'#291e2198':'#cbad8957');
    }
    for(const [x,y]of [[1.62,4.2],[3.25,2.31],[6.5,7.72],[5.15,5.03]]){
        box(x,y,x+1.46,y+.102,'#422b27','#211718',1.3);box(x,y,x+1.2,y+.017,'#b07b55');
    }
}

