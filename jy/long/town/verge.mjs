// Small, ground-bound detail only. The tree, plant and boulder anchors are
// the ones the town already placed. No freestanding objects on a footpath.
import {shade} from '../art/cast.mjs';
import {random} from '../roam/terrain.mjs';
import {stamp} from './finish.mjs';

const P=(x,y)=>[(x-y)*64,(x+y)*32];
function ellipse(c,x,y,w,h,col){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill();
}
function ring(c,x,y,w,h,colour,lw){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.strokeStyle=colour;c.lineWidth=lw;c.stroke();
}
export function bank(c,x,y,seed,paved,winter=false,arid=false){
    const r=random(seed^94);
    if(paved){
        const w=28+r()*7,h=w*.43;
        shade(c,x+8,y+4,55,19,.45);
        ellipse(c,x,y+3,w+1,h+1,'#574e40');
        ellipse(c,x,y,w,h,'#493625');
        ring(c,x,y,w,h,'#3f3127',6);ring(c,x,y,w,h,'#bda887',3.65);
        ring(c,x,y-.9,w,h,'#fae8b7ab',1.3);
        for(let j=0;j<8;j++){
            const a=j*Math.PI*.25;
            ellipse(c,x+w*Math.cos(a),y+h*Math.sin(a),1.16,1.24,'#634e39');
        }
    }else{
        shade(c,x+4,y+2,73,25,.43,0,arid?'92,61,32':winter?'74,95,104':'23,55,31');
    }
    for(let k=0;k<(paved?3:4);k++){
        const sign=k%2?1:-1;
        const d=(paved?8:13)+r()*(paved?11:41);
        const u=x+sign*d,v=y+(r()-.4)*(paved?13:25);
        const leaf=winter?'p1873':arid?'p1182':r()>.38?'p1144':'p1145';
        stamp(c,k===1?r()>.5?'p1870':'p1639':leaf,u,v,(paved?12:18)+r()*(paved?7:15),r()>.5,true);
    }
}
function scatter(c,x,y,seed,snow,arid){
    const r=random(seed^1123);
    const sun=snow?'#ffffffbd':arid?'#ffeb9f88':'#e3d27cab';
    const cool=snow?'#40566e5d':arid?'#5c431b74':'#23391868';
    const shadow=new Path2D(),light=new Path2D();
    for(let i=0;i<17;i++){
        const a=x+(r()-.5)*101,b=y+(r()-.5)*47;
        const w=1.4+r()*2.4,k=r()*2.4;
        shadow.moveTo(a,b);shadow.lineTo(a+w,b-k);
        light.moveTo(a,b-.7);light.lineTo(a+w*.56,b-k-.7);
    }
    c.strokeStyle=cool;c.lineWidth=1.83;c.stroke(shadow);
    c.strokeStyle=sun;c.lineWidth=.82;c.stroke(light);
}
export function verge(c,world){
    const terrain=world.kind,winter=terrain==='snow',arid=terrain==='desert';
    if(!['woods','grass','river','peak','desert','snow'].includes(terrain))return;
    const r=random(world.seed^33573);
    for(const p of world.props){
        const [x,y]=P(p.x,p.y);
        const tree=/pine|tree|bamboo|plum/.test(p.kind);
        if(tree||p.kind==='rock'||p.kind==='boulder')bank(c,x,y,p.seed,false,winter,arid);
        if(tree){
            shade(c,x+54,y+19,94,32,.25,.33,'15,41,40');
            shade(c,x+29,y+10,63,10,.22,.33,'19,42,44');
        }
        if(r()<.66)scatter(c,x,y,p.seed,winter,arid);
    }
    // On the wider fields break the repeated lawn with short windbrushed
    // tufts and washed-out pebbles. Water and bridge artwork is applied last.
    for(let i=0;i<world.cols*5;i++){
        const tx=.6+r()*(world.cols-1),ty=.6+r()*(world.rows-1);
        const [x,y]=P(tx,ty);
        const seed=(tx*14989+ty*13)|0;
        scatter(c,x,y,seed,winter,arid);
        if(r()>.52)continue;
        const w=18+r()*16;
        shade(c,x,y+1,w*.77,w*.16,.24);
        stamp(c,winter?'p1873':arid?'p1639':r()>.4?'p1144':'p1145',x,y,w,r()>.5,true);
    }
    for(const site of world.spots)if(site.house){
        const [x,y]=P(site.x,site.y);
        shade(c,x+66,y+27,159,56,.28,.19,'21,34,47');
    }
}
// A continuous shadow broken at the eaves. Generated on the baked street
// tile underneath the roof; its edge never competes with a selectable door.
export function houseShade(c,x,y,scale,flip){
    c.save();c.translate(x,y);c.scale(scale*(flip?-1:1),scale);
    c.beginPath();
    for(const p of [[-197,7],[-119,-69],[1,-104],[147,-10],[23,56],[-45,61],[-124,44],[-145,28]]){
        c.lineTo(...p);
    }
    c.closePath();c.fillStyle=scale===1?'#18233a45':'#18233a25';c.fill();
    c.strokeStyle='#12253321';c.lineWidth=7;c.stroke();
    c.restore();
}
export function weather(c,i,j,seed,width,height){
    // Painted in panel coordinates, including the overscan. Avoid seams by
    // keeping the small cracks and grit clear of the outermost ten pixels.
    const r=random((seed^i*75439^j*42713)>>>0);
    const sand=new Path2D(),sparkle=new Path2D();
    for(let m=0;m<102;m++){
        const u=i*width+21+r()*(width-42),v=j*height+19+r()*(height-38);
        for(let n=0;n<1+r()*3;n++){
            const a=u+(r()-.5)*17,b=v+(r()-.5)*9;
            const w=1+r()*2.6;
            sand.moveTo(a,b);sand.lineTo(a+w,b-w*.46);
            sparkle.moveTo(a,b-1.12);sparkle.lineTo(a+w*.61,b-w*.31-1);
        }
    }
    c.lineWidth=1.33;c.strokeStyle='#32242243';c.stroke(sand);
    c.lineWidth=.91;c.strokeStyle='#f9ddb75d';c.stroke(sparkle);
}
