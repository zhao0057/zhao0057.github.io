// 碧血剑·第七回. The five family elders face a single chair, with
// sixteen smaller stools on the outside. Keep the centre and doorway
// at the same coordinates as the house in the street plan.
import {fade,block} from './finish.mjs';
import {commission} from './roomPieces.mjs';

const elders=[[5,2],[3,3],[7,3],[3,5],[7,5]];
const outer=[[3,1],[4,1],[5,1],[6,1],[7,1],[8,3],[8,4],[8,5],[8,6],
             [7,7],[4,7],[3,7],[2,6],[2,5],[2,4],[2,3]];
export const wenSeating=[
    ['column',2,2],['column',8,2],
    ...elders.map(([x,y])=>['armchair',x,y]),
    ...outer.map(([x,y])=>['stool',x,y])
];
const ink='#2c1a1b',dark='#482522',amber='#c18a50',silk='#e4b969';
const plum=['#8e5131','#643525','#4d2522'];
const umber=['#9b653b','#79432c','#553023'];
const stone=['#938474','#6e605a','#554f50'];
const grey=['#6f6a68','#544e4e','#49434a'];
const bronze=['#d9a254','#99602b','#683b1b'];

function chair(art,q){
    const {p,box,rod,oval,shadow,path}=art;
    const main=q.key==='156.3';
    const w=main?18:15,y=main?16:13,z=main?31:26,h=main?83:68;
    const back=q.facing==='back',dir=back?1:-1;
    const wood=main?umber:plum;
    shadow(43,14,q.flip?.45:-.45);
    for(let x of [-w+3,w-4])for(let t of [-y+2,y-3]){
        box(x-1,t-1,1,3,3,z-3,wood,ink,1.45);
        box(x-1.45,t-1.4,1,4,4,3,plum);
        box(x-1.7,t-1.6,z-8,4.3,4,4,wood);
    }
    for(let t of [1,-1]){
        box(-w+3,t*(y-3),8,2*w-7,2,2,wood,ink,.97);
        box(t*(w-4),-y+2,6,2,2*y-5,2,plum,ink,.95);
    }
    box(-w+1,-y+1,z-6,2*w-2,2*y-2,5,plum);
    box(-w,-y,z-3,w*2,y*2,3,wood);
    box(3-w,3-y,z,w*2-6,y*2-6,.8,main?['#b9804e','#81432b','#5b3525']:['#72402c',dark,dark],ink,.85);
    const bend=dir*(w-2);
    function rail(){
        const top=main?5:4;
        for(let t of [-y+1,y-2]){
            box(bend-2,t-1,z,3.5,3,h-z-1,wood,ink,1.1);
            box(bend-2.3,t-1.3,h-8,4,3.65,3,umber,ink,.93);
        }
        box(bend-2,-6,z+2,3,12,h-z-3,wood,ink,1.19);
        const em=p(bend+1.45,0,h-17);
        oval(...em,4.8,6.1,ink,'#bb8047',1,0);
        oval(em[0]+.56,em[1]-.7,2.6,3.55,wood[0],amber,.83);
        path([[em[0]-2,em[1]+1],[em[0],em[1]-1.65],[em[0]+2,em[1]+1]],null,silk,.9);
        rod([bend+1.15,-2,z+7],[bend+1.15,-2,h-25],amber,.83);
        box(bend-3,-y-3,h-top,6,2*y+6,top,wood);
        for(let t of [y+3,-y-3])box(bend-3,t-1,h-top,6,3,top+2,umber);
    }
    if(!back)rail();
    for(let t of [-y+1,y-2]){
        const x=dir*(5-w);
        box(x-1.7,t-1.55,z+.2,3.3,3.1,14,wood);
        box(-w+2,t-1.6,z+13,2*w-3,4,3,wood,ink,1.15);
        box(x-2,t-1.9,z+12,4,4.2,4.9,umber,ink,1);
    }
    if(back)rail();
    return [h,26];
}
function stool({box,shadow,rod}){
    shadow(30,11,-.34);
    const h=18;
    for(let x of [-11,9])for(let y of [-8,6])box(x,y,0,3,3,h-2,plum,ink,1);
    for(let y of [-8,6])box(-11,y,5,22,2.4,2.3,umber,ink,.94);
    for(let x of [-11,10])box(x,-7,7,2,15,2,plum,ink,.83);
    box(-12,-9,h-6,24,18,4,plum);
    box(-14,-10,h-3,28,20,3,umber);
    rod([-13,-1,h],[13,-1,h],'#4c281a',1);
    rod([-12,0,h],[13,0,h],'#d89355',.76);
    for(let t of [-8,9]){
        rod([t,6,h],[t+1,6,h],ink,1.83);
        rod([t,-6,h],[t+1,-6,h],ink,1.83);
    }
    return [18,21];
}
// Two halberds pierce the timbers only after the encounter is resolved.
function column({c,box,line,oval,path,shadow},q){
    shadow(57,18,-.55);
    const cut=q.phase==='settled';
    box(-21,-21,.5,42,42,7,grey,ink,1.6);
    box(-19,-19,7,38,38,5,stone,ink,1.2);
    box(-17,-17,12,34,34,8,stone);
    oval(0,-20,20,9,'#84766a',ink,1.7);
    oval(0,-23,18,8,'#5a5146',ink,1.3);
    function shaft(z,u,r,colors){
        const fill=fade(c,-r,0,r,0,...colors);
        path([[-r,-z],[-r,-u],[-r,-u+r*.59,r,-u+r*.59,r,-u],[r,-z],[r,-z+r*.59,-r,-z+r*.59,-r,-z]],fill,ink,1.6);
        path([[-r,-u],[-r,-u+r*.59,r,-u+r*.59,r,-u]],null,ink,1.4);
        line([r*.3,-u+12],[r*.3,-z+5],'#ffe5a457',1.4);
    }
    shaft(23,170,14.6,['#511e23','#8c3d2a','#ad5531','#843421','#402125']);
    for(let u of [38,55,148]){
        shaft(u,u+5,15.5,['#58302a','#b58140','#dfad57','#805135','#462a20']);
        line([-12,-u+.75],[-3,-u+3.43],'#fed485',1);
    }
    for(let i=0;i<5;i++){
        const x=i*5-11;
        line([x,-142+Math.sin(i*4)*9],[x-.6,-119+Math.cos(i*3)*17],'#3b191d52',.9);
    }
    shaft(24,33,17,['#4c4540','#706052','#837769','#463c35']);
    box(-18,-18,159,36,36,10,plum,ink,1.4);
    box(-23,-23,168,46,46,5,umber,ink,1.5);
    for(let x of [-17,13])box(x,18,155,4,4,10,bronze,ink,.8);
    if(cut){
        c.save();c.translate(0,-93);c.rotate(-.24);
        for(let i=0;i<7;i++){
            const x=-12+(i*4.31),y=(i-3)*8;
            path([[x*.31,0],[x*.8,y*.4],[x*.48,y*.65],[x,y]],null,'#41191a',1.27);
        }
        path([[-30,1],[-18,-3],[-14,-3],[-14,3],[-20,3]],'#cad6ce',ink,1.3);
        line([11,0],[94,-3],ink,7.2);line([12,0],[94,-3],'#6f7372',4.4);
        line([15,-1],[93,-4],'#bdc3b6',1.14);
        for(let t of [19,26,71,87,93])line([t,-3-t*.04],[t,3-t*.04],amber,2.6);
        path([[17,2],[19,-8],[16,-18],[8,-25],[22,-21,30,-19,31,-10],[26,-12],[21,1]],'#889891',ink,1.34);
        path([[11,-24],[22,-21,30,-18,30,-11]],null,'#fff5ce',1.42);
        line([22,3],[17,13],'#ad3322',3.2);
        c.restore();
    }
    return [169,25];
}

function candle(c,x,y,h,lit){
    block(c,x-7.5,y,15,2.8,'#91602a',ink,.9);
    block(c,x-3,y-h,6,h,fade(c,x-3,0,x+3,0,'#b98d59','#f9db9d','#ffe5b4','#c6955e'),ink,.97);
    block(c,x-2,y-h+2,1.6,Math.min(5.5,h*.65),'#fff8cc');
    block(c,x+.2,y-h-3,1,3,ink);
    if(!lit)return;
    c.save();c.translate(x,y-h-5);
    const halo=c.createRadialGradient(0,0,2,0,0,39);
    halo.addColorStop(0,'#ffdc74ce');halo.addColorStop(.4,'#f58a2e4f');halo.addColorStop(1,'#c6530200');
    c.globalCompositeOperation='lighter';
    c.fillStyle=halo;c.fillRect(-39,-39,78,78);c.restore();
    c.fillStyle='#fff2ac';c.beginPath();c.moveTo(x,y-h-1);
    c.quadraticCurveTo(x-5,y-h-3,x+1,y-h-14);
    c.quadraticCurveTo(x+5,y-h-3,x,y-h-1);c.fill();
}
function rack(c,x,y){
    for(let k=0;k<2;k++)block(c,x-63,y+22+k*43,126,7,umber[1],ink,1.3);
    for(let i=0;i<7;i++){
        c.save();c.translate(x-49+i*16.6,y+(i%2?1:8));c.rotate(.067);
        const wide=i%3===0;
        block(c,-2,16,4,72,fade(c,-2,0,2,0,'#432d25','#c68648','#603728'),ink,1.17);
        block(c,-3,17,6,5,amber,ink,1);
        c.fillStyle=fade(c,-6,0,6,0,'#8a9c9d','#c3d0ca','#747980');
        c.strokeStyle=ink;c.lineWidth=1.3;
        c.beginPath();c.moveTo(-2,16);
        if(wide){
            c.quadraticCurveTo(-10,4,-6,-6);c.lineTo(0,-11);c.quadraticCurveTo(1,6,4,16);
        }else{
            c.lineTo(-3,9);c.lineTo(0,-6);c.lineTo(4,10);c.lineTo(2,16);
        }
        c.closePath();c.fill();c.stroke();
        block(c,-1,4,1,11,'#dbe3cf');
        if(i%2===0)block(c,2,20,3,8+i,'#a53f2e');
        c.restore();
    }
    block(c,x-63,y+66,126,3,umber[0],ink,1);
    for(let j=0;j<5;j++)block(c,x-55+27*j,y+65,4,3,'#bc9050');
}
// Three joined bays with crossbeams, lattice vents and candle shelves.
// The wall gets painted once, off the movement path.
function timber(c,L,H,side,phase){
    const lit=phase!=='quiet',spent=phase==='settled';
    block(c,0,-8,L,H+8,fade(c,0,0,0,H,'#2d2426','#94583e','#ae6c4c','#573325','#2e2020'),ink,1);
    if(H<60||L<76){
        for(let y of [1,H-9])block(c,0,y,L,8,plum[1],ink,1.35);
        return;
    }
    const n=Math.max(1,Math.round(L/196));
    const span=L/n;
    for(let i=0;i<n;i++){
        const x=span*i,u=x+span/2;
        block(c,x+8,15,span-16,H-30,'#593324',ink,2);
        block(c,x+13,17,span-26,H-36,fade(c,0,14,0,H,'#312323','#804832','#502d25'),ink,1.35);
        for(let j=1;j<12;j++)block(c,x+12+j*(span-24)/12,18,1.1,H-40,'#241c1e8b');
        for(let k=0;k<4;k++){
            const w=(span-34)/4;
            block(c,x+17+k*w,24,w-4,24,lit?'#253440':'#385063',ink,1.5);
            for(let t=1;t<=4;t++)block(c,x+17+k*w+t*(w-4)/5,24,2,24,umber[0]);
        }
        for(let k of [17,49,54,H-24])block(c,x+9,k,span-18,k===54?2:5,k===54?'#a57242':umber[1],ink,1.2);
        if(i===1||n===1)rack(c,u,61);
        else{
            block(c,x+25,63,span-50,57,'#482620',amber,.94);
            for(let j=0;j<3;j++){
                const left=x+31+j*(span-62)/3,b=(span-62)/3-4;
                block(c,left,68,b,46,'#6b3727','#bf7c42',1.08);
                block(c,left+3,71,b-6,40,'#552a22',ink,1.18);
                c.save();c.translate(left+b/2,91);c.scale(1,1.43);c.rotate(Math.PI/4);
                block(c,-7,-7,14,14,'#693224','#b5793e',1.57);
                block(c,-4,-4,8,8,'#a16834',ink,.97);c.restore();
            }
            block(c,x+19,117,span-38,10,umber[0],ink,1.6);
            block(c,x+21,120,span-42,2,'#b57a47');
            for(let u of [x+26,x+span-40])block(c,u,127,11,13,plum[1],ink,1.25);
            for(let j=0;j<7;j++){
                const height=spent?6+(j*5+i)%11:21+(7*j+i)%10;
                candle(c,x+31+j*(span-62)/6,115,height,lit&&(!spent||j%3===0));
            }
        }
    }
    for(let idx=0;idx<=n;idx++){
        const x=idx*span;
        block(c,x-9,0,18,H,fade(c,x-9,0,x+9,0,'#401a19','#98432b','#b05b35','#68271e','#351d1c'),ink,1.57);
        block(c,x-10,H-23,20,23,grey[1],ink,1.2);
        block(c,x-11,H-23,22,4,stone[0],ink,1.1);
        for(let y of [18,27,H-38])block(c,x-9,y,18,4,bronze[1],ink,.9);
        for(let j of [0,1]){
            block(c,x-23+6*j,13+j*6,46-j*12,7,plum[j],ink,1);
            block(c,x-12+4*j,15+j*6,24-j*8,2.3,amber);
        }
    }
    for(let y of [0,9,H-5])block(c,0,y,L,y===0?9:5,plum[0],ink,1.3);
    block(c,0,9,L,1.5,amber);
}
export function wenFloor(c,w,{box,floor},r){
    const spent=w.interior.phase==='settled';
    box(.43,.43,9.6,9.6,'#5b38252e');
    for(let y=.51;y<9.52;y+=.75){
        for(let x=y%1<.5?-.1:.51;x<9.52;x+=1.25){
            const b=y+.75,u=x+1.25;
            box(x,y,u,b,r()>.57?'#7843331b':'#8862421f','#271c2498',1.44);
            box(x+.012,y+.012,u-.017,b-.017,null,'#ebb37c4d',1);
            for(let i=0;i<9;i++){
                const [a,v]=floor(x+r()*1.14,y+r()*.72);
                block(c,a,v,1.42+r()*2,1,i%2?'#f1c89533':'#39232332');
            }
        }
    }
    // Wear and a few copper coins. No drawn solution or future event marker.
    for(let i=0;i<87;i++){
        const [u,v]=floor(2.65+r()*4.8,2.4+r()*4.6);
        c.fillStyle=i%3?'#f6d3ad33':'#30241d3b';
        c.beginPath();c.ellipse(u,v,1+r()*11,.8,r()-.5,0,Math.PI*2);c.fill();
        if(spent&&i%8===0){
            c.fillStyle=bronze[1];c.strokeStyle=ink;c.lineWidth=1;
            c.beginPath();c.ellipse(u,v,4.4,2.35,0,0,Math.PI*2);c.fill();c.stroke();
            block(c,u-1.23,v-.74,2.46,1.54,ink);block(c,u+1,v-2,1.78,1.2,silk);
        }
    }
    c.save();
    const shade=w.interior.phase==='quiet';
    box(.43,.43,9.6,9.6,shade?'#0a1d3440':'#4b201a22');
    for(let [x,y]of [[1,2],[1,7],[2,1],[8,1],[5,4]]){
        const [u,v]=floor(x,y);
        c.save();c.translate(u,v);c.scale(1,.56);
        const light=c.createRadialGradient(0,0,4,0,0,190);
        light.addColorStop(0,shade?'#83a6c130':spent?'#dfa46042':'#eda23d5f');
        light.addColorStop(1,'#ffbf6100');c.fillStyle=light;c.fillRect(-191,-191,382,382);c.restore();
    }
    c.restore();
}
export function prepareWen(g,host){
    const phase=g.interior.phase=host?.stop?.status==='done'?'settled':
        ['ready','active','side'].includes(host?.stop?.status)?'lit':'quiet';
    g.interior.wallArt=(c,L,H,side)=>timber(c,L,H,side,phase);
    if(host?.kind==='armchair')commission(host,'centre',chair);
    for(let q of g.props){
        q.phase=phase;
        if(q.kind==='column'){
            q.flip=q.x>5;
            commission(q,'timber-'+phase,column);
        }else if(q.kind==='armchair'){
            q.flip=q.x===5||q.x===7&&q.y===5;
            q.facing=q.x===7?'back':'front';
            commission(q,'elder-'+q.facing,chair);
        }else if(q.kind==='stool'){
            q.flip=q.y===1||q.y===7;
            commission(q,'low-stool',stool);
        }
    }
}

