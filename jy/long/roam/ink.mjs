// Small brush set for the site-specific wall paintings, cutaways and still lifes.
// World units are 128 px tiles. Local object coordinates use half-tile pixels.
import {image} from '../art/cast.mjs';
export const iso=(x,y,z=0)=>[x-y,(x+y)*.5-z];
export const plate=(x,y,z=0)=>[(x-y)*64,(x+y)*32-z];
export const walnut=['#bb7948','#7a462e','#593522'];
export const brick=['#a49e89','#797a70','#5a605e'];
export const lacquer=['#a75230','#6d2d1c','#452721'];
export const wrought=['#899899','#364347','#263337'];
export function brush(c){
    c.lineCap='round';c.lineJoin='round';
    const path=pts=>{
        c.beginPath();
        for(const e of pts)c.lineTo(e[0],e[1]);
    };
    const edge=(t,w)=>{if(t){c.strokeStyle=t;c.lineWidth=w;c.stroke()}};
    const ink='#2e241e';
    function poly(pts,color,stroke=null,w=1.3){
        path(pts);c.closePath();
        if(color){c.fillStyle=color;c.fill()}
        edge(stroke,w);
    }
    function line(a,b,color,w=1.6){path([a,b]);edge(color,w)}
    function oval(x,y,w,h,color,outline=null,k=1,theta=0){
        c.beginPath();c.ellipse(x,y,Math.abs(w),Math.abs(h),theta,0,Math.PI*2);
        if(color){c.fillStyle=color;c.fill()}
        edge(outline,k);
    }
    const rod=(a,b,color,w)=>line(iso(...a),iso(...b),color,w);
    function box(x,y,z,w,d,h,colors=walnut,stroke=ink,k=1.3){
        const X=x+w,Y=y+d,H=z+h,p=iso;
        poly([p(x,Y,z),p(X,Y,z),p(X,Y,H),p(x,Y,H)],colors[1],stroke,k);
        poly([p(X,y,z),p(X,Y,z),p(X,Y,H),p(X,y,H)],colors[2],stroke,k);
        poly([p(x,y,H),p(X,y,H),p(X,Y,H),p(x,Y,H)],colors[0],stroke,k);
    }
    function grad(a,b,...colors){
        const g=c.createLinearGradient(a[0],a[1],b[0],b[1]);
        colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
        return g;
    }
    function texture(name,scale=1){
        const t=c.createPattern(image('t-'+name),'repeat');t.setTransform(new DOMMatrix().scale(scale));return t;
    }
    return {poly,line,oval,rod,box,grad,texture,ink};
}
