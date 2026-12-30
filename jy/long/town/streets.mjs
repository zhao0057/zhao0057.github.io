import {image,makeCanvas} from '../art/cast.mjs';
import {random} from '../roam/terrain.mjs';
import {verge} from './verge.mjs';
import {winterTrail} from './wild-country.mjs';
const project=(x,y)=>[(x-y)*64,(x+y)*32];
function path(c,pts){
    c.beginPath();
    for(const p of pts)c.lineTo(...p);
}
function box(c,x,y,u,v){
    path(c,[project(x,y),project(u,y),project(u,v),project(x,v)]);
    c.closePath();
}
function stroke(c,col,z){c.strokeStyle=col;c.lineWidth=z;c.stroke()}
function line(c,p,q,col,z){path(c,[p,q]);stroke(c,col,z)}
function fill(c,col){c.fillStyle=col;c.fill()}
function street(c,g,r){
    const masonry=['city','temple'].includes(g.kind);
    const track=masonry?'stone':g.kind==='snow'?'snow':g.kind==='desert'?'sand':'trail';
    c.lineJoin='round';c.lineCap='round';
    // A soft, slightly uneven bed under the paving blends into the verge.
    // Each path reaches its physical threshold, beyond the approach cell.
    const segments=new Path2D(),stones=[];
    for(const [i,a] of g.walks.entries()){
        const route=a.concat(g.spots[i]);
        segments.moveTo(...project(a[0].x,a[0].y));
        for(let j=1;j<route.length;j++){
            const [x,y]=project(route[j-1].x,route[j-1].y),[u,v]=project(route[j].x,route[j].y);
            const len=Math.hypot(u-x,v-y);
            if(len<1)continue;
            const nx=(v-y)/len,ny=(x-u)/len,steps=Math.ceil(len/9);
            for(let k=0;k<=steps;k++){
                const t=k/steps,dy=Math.sin(t*Math.PI)*Math.sin(t*4+j)*3.1;
                const a=x+(u-x)*t+nx*dy,b=y+(v-y)*t+ny*dy;
                segments.lineTo(a,b);
                if(r()<.73){
                    const d=(r()<.5?-1:1)*(12+r()*34);
                    stones.push([a+nx*d,b+ny*d,r()*.91+.25]);
                }
            }
        }
    }
    for(let width=136;width>=15;width-=9){
        c.lineWidth=width;c.strokeStyle=masonry?'#d8bd931b':'#d4b98f24';c.stroke(segments);
    }
    const brush=c.createPattern(image('t-'+track),'repeat');
    for(const [x,y,z]of stones){
        c.beginPath();c.ellipse(x,y,7*z,3*z,-.3,0,Math.PI*2);
        c.fillStyle='#efe1b072';c.fill();
    }
    c.save();c.globalCompositeOperation='source-in';c.fillStyle=brush;c.globalAlpha=masonry?.51:.72;
    c.fillRect(-g.cols*70,-64,g.cols*140,g.rows*72);
    c.restore();
    for(const [x,y,z]of stones){
        if(r()<.5)continue;
        c.beginPath();c.ellipse(x,y,4*z,2*z,.21,0,Math.PI*2);
        c.fillStyle=r()<.37?'#32271e36':'#fbe4b83f';c.fill();
    }
    if(!masonry)return;
    // Paired kerbstones fitted only to the straight gate approaches.
    for(const q of g.spots)if(q.entry){
        const [x,y]=project(q.x,q.y);
        c.save();c.translate(x,y);if(q.flip)c.scale(-1,1);
        for(let j=0;j<4;j++){
            const v=76+j*15;
            path(c,[[v-18,v*.5+9],[v+18,v*.5-9],[v+31,v*.5-2],[v-5,v*.5+16]]);
            c.closePath();fill(c,j%2?'#ab9b7d':'#c3ad8b');stroke(c,'#493a3099',1.8);
            line(c,[v-18,v*.5+9],[v+18,v*.5-9],'#efdfbcb8',1.25);
        }
        c.restore();
    }
}
function basin(c,x,y,u,v,r,wider=false){
    box(c,x,y,u,v);stroke(c,'#242d2991',18);stroke(c,'#a89375',12);
    c.save();c.clip();
    fill(c,c.createPattern(image('t-water'),'repeat'));
    for(const [z,k]of [[38,'#203d3a4a'],[20,'#152d3499'],[12,'#372f2bd0'],[5,'#a28b69']])stroke(c,k,z);
    for(let i=0;i<(wider?84:40);i++){
        const [a,b]=project(x+r()*(u-x),y+r()*(v-y));
        line(c,[a,b],[a+8+r()*16,b-.85],i%4?'#afe3d232':'#dbedcc64',1.22);
    }
    c.restore();
    for(const k of [x,u]){
        for(let p=y;p<v;p+=.48)line(c,project(k-.06,p),project(k+.06,p),'#554537',1.4);
    }
    for(const k of [y,v]){
        for(let p=x;p<u;p+=.48)line(c,project(p,k-.06),project(p,k+.06),'#554537',1.4);
    }
}
function water(c,g,r){
    if(g.channel){
        c.save();
        if(g.channel.axis==='y')c.scale(-1,1);
        const x=g.channel.v;
        basin(c,x-.48,-.7,x+.48,g.rows-.3,r,true);
        for(const j of g.crossings){
            const y=j-.43;
            box(c,x-.95,y,x+.95,y+1.86);
            fill(c,'#4c2e20');stroke(c,'#342419',5);
            for(let i=0;i<13;i++){
                const a=x-.95+i*.146;
                box(c,a,y,a+.14,y+1.86);fill(c,['#ac7a50','#9d6841','#976138'][i%3]);
                stroke(c,'#653e29',1.1);
                line(c,project(a,y),project(a,y+1.86),'#dba874',1.35);
            }
            for(const p of [y,y+1.86]){
                line(c,project(x-.95,p),project(x+.95,p),'#462b1e',5.8);
                line(c,project(x-.95,p),project(x+.95,p),'#cd8c52',2.7);
                for(const k of [-.94,.94]){
                    const [a,b]=project(x+k,p);line(c,[a,b],[a,b-13],'#4a3022',7);
                    line(c,[a,b-13],[a,b-14],'#d29961',5);
                }
            }
        }
        c.restore();
    }
    for(const {a,b}of g.pools)basin(c,Math.min(a.x,b.x)-.5,Math.min(a.y,b.y)-.5,
        Math.max(a.x,b.x)+.5,Math.max(a.y,b.y)+.5,r);
}
export function streets(g){
    if(g.room)return null;
    const r=random(g.seed^0x34fb7);
    const w=g.cols*128+256,h=g.rows*64+192;
    const scale=Math.min(.87,2370/w);
    const pic=makeCanvas(scale*w,scale*h),c=pic.getContext('2d',{willReadFrequently:true});
    c.scale(scale,scale);c.translate(w/2,128);
    street(c,g,r);verge(c,g);water(c,g,r);
    winterTrail(c,g);
    return {pic,w,h};
}
