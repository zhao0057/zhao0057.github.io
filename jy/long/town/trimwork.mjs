// Roof, bracket and wall finishes for the existing façades. Nothing here
// changes the scale, world origin or doorway of a building.
import {fade} from './finish.mjs';

const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const P=(x,y,z)=>[x-y,(x+y)*.5-z];

export function tileCourse(c,m,n,edge,scale,palette,side,seed,ice){
    const rows=side?5:7;
    const count=edge.length-1;
    // Keep each course continuous across the convex ridges. Its lower
    // shadow and tiny lip glints follow the same curve as the base tile.
    const bands=new Path2D(),glints=new Path2D(),cuts=new Path2D();
    for(let j=1;j<rows;j++){
        const t=Math.pow(j/rows,.86);
        for(let i=0;i<=count;i++){
            const p=mix(m,n,i/count),u=mix(p,edge[i],t);
            u[1]+=(side?7.6:6.7)*scale*Math.sin(Math.PI*t);
            if(!i)bands.moveTo(...u);
            else bands.lineTo(...u);
            if(i===count)continue;
            if(((i*19+j*11+seed)>>>0)%3===0){
                const right=mix(mix(m,n,(i+1)/count),edge[i+1],t);
                const dx=(right[0]-u[0])*.45,dy=(right[1]+(side?7.6:6.7)*scale*Math.sin(Math.PI*t)-u[1])*.45;
                glints.moveTo(u[0],u[1]+.77);glints.lineTo(u[0]+dx,u[1]+dy+.77);
            }
            if((i*5+seed+j*3)%7===0){
                const v=mix(u,edge[i],.29);
                cuts.moveTo(...u);cuts.lineTo(...v);
            }
        }
    }
    for(const [stroke,width,color]of [[bands,1.36,'#1217218c'],[cuts,1,'#13181d8c'],
        [glints,1.16,ice?'#fafffc':palette[4]+'bd']]){
        c.strokeStyle=color;c.lineWidth=width*scale;c.stroke(stroke);
    }
}
export function trim(c,{poly,line,bar},rng){
    // Subtle corner scuffs and a gleam where the plinth catches daylight.
    function bevel(x,y,z,w,d,h){
        const top=z+h;
        if(h>4&&w>4&&d>4){
            bar([x+w,y+.9,top-1.45],[x+w,y+d-.9,top-1.45],'#ffde9f66',1.44);
            bar([x+w-1,y+d,top-1.45],[x+.9,y+d,top-1.45],'#eac7833d',1.28);
            bar([x+w,y+1,z+1],[x+w,y+d-1,z+1],'#25142566',1.52);
        }
        if(h>18){
            bar([x+w,y+d-1.9,z+2],[x+w,y+d-1.9,top-2],'#fce0a55e',1.3);
            bar([x+w-1.7,y+d,z+2],[x+w-1.7,y+d,top-2],'#1e0e2056',1.3);
        }
        if(w<15||d<15)return;
        bar([x+w-1.5,y+1,top],[x+w-1.5,y+d-1,top],'#fee8af78',1.55);
        bar([x+1,y+d-1,top],[x+w-1,y+d-1,top],'#fce7b261',1.3);
        if(h>34)return;
        for(let j=0;j<6;j++){
            const a=x+2+(w-4)*rng(),b=y+2+rng()*(d-6);
            bar([a,b,top],[a+rng()-.5,Math.min(y+d-1,b+4+rng()*14),top],
                j%3?'#281c2454':'#ffe3a062',.65+rng()*.58);
        }
    }
    function cornice(x,y,z,w,d,H,royal,plaster){
        for(const side of [false,true]){
            const uv=(a,h)=>side?P(x+a,y+d,z+h):P(x+w,y+a,z+h);
            const span=side?w:d;
            const top=uv(.5,H);
            // Reuse the same wall footprint, aligned with the eave. The
            // gradient is in wall space to leave the corners the same tone.
            c.save();c.translate(...top);c.transform(side?1:-1,.5,0,1,0,0);
            c.fillStyle=fade(c,0,0,0,H,side?'#141526ae':'#22152792','#2215292b','#f8bb6a0c','#eae09612','#45262945');
            c.fillRect(0,.2,span-1,H-.4);
            c.fillStyle='#3224325e';c.fillRect(.6,H-14,span-2,13);
            c.fillStyle='#f0ca7552';c.fillRect(.6,H-14.5,span-2,1.73);
            c.fillStyle='#301d23a2';c.fillRect(.6,H-11.7,span-2,1.42);
            if(H>56){
                for(let i=0;i<span;i+=4){
                    const u=Math.min(span-2,(i+rng()*5)*.97);
                    const t=H-15-rng()*29;
                    c.fillStyle=i%12?'#55302533':'#fff4c355';
                    if(royal)c.fillRect(u,12+rng()*16,1.07,rng()*19);
                    else c.fillRect(u,t,.63+rng()*1.9,.77+rng()*1.1);
                }
                if(plaster){
                    for(let i=0;i<span;i+=20){
                        c.fillStyle='#2017287d';c.fillRect(i,H-10,1.2,9);
                    }
                }
            }
            c.restore();
        }
    }
    function beams(x,y,z,span){
        const uv=(a,b)=>P(x,y+a,z+b);
        const fg='#e2b565',teal='#30524d',ink='#341d1f';
        poly([uv(1,0),uv(span-1,0),uv(span-1,10),uv(1,10)],teal,ink,1.21);
        line(uv(1,8),uv(span-1,8),fg,.88);line(uv(1,2),uv(span-1,2),'#d4a260',1.05);
        for(let j=5;j<span;j+=14){
            poly([uv(j-3,5),uv(j,3),uv(j+3,5),uv(j,7)],'#dfb86f',ink,.79);
        }
    }
    function gold(span,h){
        const dx=span*.5-3.35,dy=h*.5-3.6;
        c.lineWidth=1.15;c.strokeStyle='#edd699';
        for(const u of [-1,1])for(const v of [-1,1]){
            c.beginPath();c.moveTo((dx-4)*u,dy*v);c.lineTo(dx*u,dy*v);c.lineTo(dx*u,(dy-3.5)*v);c.stroke();
        }
    }
    return {bevel,cornice,beams,gold};
}
