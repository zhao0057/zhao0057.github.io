import {at,clamp,project,random,distance} from '../roam/terrain.mjs';
import {venueName} from './venue.mjs';
const tau=Math.PI*2;
function fill(c,s){c.fillStyle=s;c.fill()}
function line(c,p,v,col,w){c.beginPath();c.moveTo(p.x,p.y);c.lineTo(v.x,v.y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function disc(c,p,r,s){c.beginPath();c.arc(p.x,p.y,r,0,tau);fill(c,s)}
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

// This is the street plan, not the chapter list. Signs mark the doors at
// their true coordinates, and selecting a direction still requires a walk.
export function streetPlan(canvas,g){
    const {width:w,height:h}=canvas.getBoundingClientRect();
    if(w<1||h<1)return [];
    const c=canvas.getContext('2d'),t=Math.min(2,devicePixelRatio||1.5);
    canvas.width=Math.round(w*t);canvas.height=Math.round(h*t);c.scale(t,t);
    const b=g.world,m=(b.cols-1)/2,ctr=at(m,m);
    const scale=Math.min((w-31)/b.cols,(h-19)/b.cols);
    const coord=(z)=>{
        const p=project(z,ctr);
        return at(w*.5+p.x*scale,h*.5+p.y*scale*1.89);
    };
    const r=random(b.seed);
    const wash=c.createRadialGradient(w*.48,h*.52,h*.04,w*.49,h*.54,.56*Math.hypot(w,h));
    wash.addColorStop(0,'#f5e7c1');wash.addColorStop(.6,'#e7d2a0');wash.addColorStop(1,'#b89258');
    c.fillStyle=wash;c.fillRect(0,0,w,h);
    for(let i=0;i<Math.min(2700,w*h*.01);i++){
        c.fillStyle=i%3?'#77533412':'#fffcce30';
        c.fillRect(w*r(),h*r(),r()*4,.21+r());
    }
    const grid=([a,l,p,j],color)=>{
        c.beginPath();
        for(const u of [at(a,l),at(p,l),at(p,j),at(a,j)]){
            const v=coord(u);c.lineTo(v.x,v.y);
        }
        c.closePath();fill(c,color);
    };
    grid([-.2,-.2,b.cols-.8,b.rows-.8],'#96895145');
    for(const q of b.props){
        const v=coord(q),tree=/tree|bamboo|pine|plum|bush/.test(q.kind);
        if(tree){
            disc(c,v,scale*.36,'#4571547b');
            disc(c,at(v.x+2,v.y-2),scale*.29,'#46714d70');
        }else grid([q.x-.35,q.y-.35,q.x+.35,q.y+.35],'#66492f59');
    }
    for(const route of b.walks){
        for(let j=1;j<route.length;j++)line(c,coord(route[j-1]),coord(route[j]),'#f6e7be',scale*.41);
    }
    if(b.channel){
        const flip=b.channel.axis==='y',x=b.channel.v;
        const u=(i,j)=>coord(flip?at(j,i):at(i,j));
        line(c,u(x,-.58),u(x,b.cols-.4),'#2d81838a',scale*.78);
        for(const j of b.crossings)line(c,u(x-1,j+.5),u(x+1,j+.5),'#896338',scale*.65);
    }
    for(const k of b.pools)grid([Math.min(k.a.x,k.b.x)-.5,Math.min(k.a.y,k.b.y)-.5,
        Math.max(k.a.x,k.b.x)+.5,Math.max(k.a.y,k.b.y)+.5],'#267c7b98');
    const hero=coord(g.hero),hits=[];
    const chosen=b.spots[g.mapIndex],points=b.spots.map(q=>({...coord(q),q}));
    for(const p of points){
        const {q}=p;
        if(q.house)grid([q.x-1.2,q.y-1.2,q.x+1.2,q.y+1.2],'#884733ad');
        disc(c,p,7.1,'#ffefbd');disc(c,p,5.8,q===chosen?'#a53d23':q.stop?.status==='later'?'#595b4c':'#244f42');
        hits.push({...p,w:34,h:34});
    }
    const clear=[hero,...points].map(p=>({x:p.x-9,y:p.y-9,w:18,h:18}));
    c.textAlign='center';c.textBaseline='middle';
    const font=w>500?16:14;
    c.font='bold '+font+'px STKaiti,KaiTi,serif';
    const sorted=points.slice().sort((a,b)=>Number(b.q===chosen)-Number(a.q===chosen)||Number(!a.q.stop)-Number(!b.q.stop));
    for(const p of sorted){
        const text=venueName(p.q),sel=p.q===chosen,ww=clamp(11+c.measureText(text).width,40,Math.min(w*.46,144)),hh=font+11;
        let rect;
        for(const d of [1,1.9,3.1])for(const [dx,dy]of [[0,-1],[0,1],[1,0],[-1,0],[-1,-1],[1,-1],[-1,1],[1,1]]){
            const u=clamp(p.x+dx*(ww*.5+10)*d,ww*.5+2,w-ww*.5-2);
            const v=clamp(p.y+dy*(hh*.5+11)*d,hh*.5+2,h-hh*.5-2);
            const box={x:u-ww*.5,y:v-hh*.5,w:ww,h:hh};
            if(rect||clear.some(b=>overlap(b,box)))continue;
            rect=box;
        }
        if(!rect)continue;
        const a=at(rect.x+ww*.5,rect.y+hh*.5);
        line(c,p,a,sel?'#873018':'#605434ba',1.05);
        c.fillStyle=sel?'#8f321d':'#f9e9bd';
        c.fillRect(rect.x,rect.y,ww,hh);
        c.strokeStyle=sel?'#5f2216':'#7d5a39';c.lineWidth=1;c.strokeRect(rect.x+.5,rect.y+.5,ww-1,hh-1);
        c.fillStyle=sel?'#fff4ca':'#392c1d';c.fillText(text,a.x,a.y+.6,ww-7);
        hits.push({...a,w:ww+7,h:hh+8,q:p.q});
        clear.push({...rect,x:rect.x-2,y:rect.y-2,w:ww+4,h:hh+4});
    }
    if(chosen){
        const p=coord(chosen);
        c.beginPath();c.arc(p.x,p.y,9,0,tau);
        c.strokeStyle='#8c311b';c.lineWidth=2.1;c.stroke();
    }
    disc(c,hero,7,'#152a29');disc(c,hero,5.4,'#fff6ce');disc(c,hero,3.3,'#167287');
    c.font='bold 14px STKaiti,KaiTi,serif';
    disc(c,at(17,h-17),6.3,'#244643');disc(c,at(17,h-17),4.2,'#fff7dd');disc(c,at(17,h-17),2.6,'#177890');
    c.fillStyle='#402d19';c.textAlign='left';c.fillText('所在',29,h-17);
    return hits;
}
export function mapPick(hits,p){
    let result=null,best=Infinity;
    for(const q of hits){
        if(Math.abs(p.x-q.x)>q.w*.5||Math.abs(p.y-q.y)>q.h*.5)continue;
        const score=distance(p,q)/Math.max(26,q.w);
        if(score<best){result=q.q;best=score}
    }
    return result;
}
