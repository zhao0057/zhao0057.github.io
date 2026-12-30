// Relief, trampled verges and rural tracks are flat, cached terrain.
// Nothing here takes part in picking, the ground grid or actor depth.
import {random} from '../roam/terrain.mjs';
import {stamp} from './finish.mjs';
import {drawProp} from '../art/dress.mjs';

const iso=(x,y)=>[(x-y)*64,(x+y)*32];
const mix=(a,b,t)=>a+(b-a)*t;
const fill=(c,p,paint)=>{c.fillStyle=paint;c.fill(p)};
const stroke=(c,p,paint,w)=>{c.strokeStyle=paint;c.lineWidth=w;c.stroke(p)};
const shape=points=>{
    const p=new Path2D();
    for(const v of points)p.lineTo(...v);
    p.closePath();return p;
};
function rounded(points){
    const path=new Path2D(),last=points[points.length-1],first=points[0];
    path.moveTo((last[0]+first[0])/2,(last[1]+first[1])/2);
    for(let i=0;i<points.length;i++){
        const [x,y]=points[i],[a,b]=points[(i+1)%points.length];
        path.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2);
    }
    path.closePath();return path;
}
function range(points,margin){
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    return {x:Math.min(...xs)-margin,y:Math.min(...ys)-margin,
        u:Math.max(...xs)+margin,v:Math.max(...ys)+margin};
}
// Natural clearings have a ragged shoulder. The underlying grass or snow
// shows through at the edge without a painted rectangular perimeter.
function ground(q,r,winter,dry){
    const {x,y,u,v,t}=q,a=(x+u)/2,b=(y+v)/2,dx=(u-x+1)/2,dy=(v-y+1)/2;
    const n=Math.ceil((dx+dy)*5.7+18),h=r()*6.28;
    const exponent=t==='moss'?.57:.62,power=t=>Math.sign(t)*Math.abs(t)**exponent;
    const outer=[],inner=[],scale=Math.min(.61,dx*.21,dy*.21);
    for(let i=0;i<n;i++){
        const angle=i*Math.PI*2/n,cs=power(Math.cos(angle)),sn=power(Math.sin(angle));
        const offset=scale*(.68*Math.sin(angle*5+h)+.58*Math.sin(angle*11-h)+r()-.78);
        const fringe=scale*(.56+r()*.91);
        outer.push([a+cs*(dx+offset),b+sn*(dy+offset)]);
        inner.push(iso(a+cs*(dx+offset-fringe),b+sn*(dy+offset-fringe)));
    }
    const edge=rounded(outer.map(p=>iso(...p))),body=rounded(inner);
    return {...range(outer,.4),wash(c,pattern){
        c.save();
        c.globalAlpha=t==='trail'?.24:.38;fill(c,edge,pattern(t));
        c.globalAlpha=t==='trail'?(winter?.24:dry?.29:.37):.58;
        fill(c,body,pattern(t));
        c.restore();
    }};
}
function bend(knots,i,t){
    const a=knots[Math.max(0,i-2)],b=knots[i-1],u=knots[i],v=knots[Math.min(i+1,knots.length-1)];
    const value=j=>{
        const start=b[j],stop=u[j],d=stop-start;
        const left=(stop-a[j])*.5,right=(v[j]-start)*.5;
        const m=3*d-2*left-right,k=left+right-2*d;
        return [start+t*(left+t*(m+t*k)),left+t*(2*m+t*3*k)];
    };
    const [x,dx]=value(0),[y,dy]=value(1),n=Math.hypot(dx,dy)||1;
    return [x,y,-dy/n,dx/n];
}
// A ribbon follows the centre of the surveyed road. Hand-placed junctions
// can use several knots, each with its own half-width in map squares.
function track(knots,r,winter,dry){
    const left=[],right=[],inner=[],far=[],leaves=[];
    let extent=0,total=0;
    const lengths=knots.map(([x,y],i)=>{
        if(i)total+=Math.hypot(x-knots[i-1][0],y-knots[i-1][1]);
        return total;
    });
    const specks=new Path2D(),glints=new Path2D(),ruts=new Path2D();
    const turn=r()*6;
    let meander=0;
    for(let i=1;i<knots.length;i++){
        const w=knots[i-1][2],z=knots[i][2];
        const span=lengths[i]-lengths[i-1],n=Math.ceil(span*4.5);
        extent=Math.max(extent,w,z);
        for(let j=i===1?0:1;j<=n;j++){
            const t=j/n,l=lengths[i-1]+t*span;
            const end=Math.min(l,total-l),spread=Math.sqrt(Math.min(1,.05+end*1.4));
            meander=meander*.69+(r()-.5)*.058;
            const shift=meander+.074*Math.sin(l*1.58+turn)+.026*Math.sin(l*4.3);
            const wide=mix(w,z,t)*spread,[a,b,nx,ny]=bend(knots,i,t);
            const offset=(d,e=0)=>iso(a+(shift+d)*nx+e*ny,b+(shift+d)*ny-e*nx);
            const lo=-wide*(.89+r()*.25),hi=wide*(.89+r()*.26);
            left.push(offset(lo));right.push(offset(hi));
            inner.push(offset(lo*(.55+r()*.34)));far.push(offset(hi*(.58+r()*.34)));
            for(const edge of [lo,hi]){
                if(r()<.15&&end>.58){
                    const [tx,ty]=offset(edge+Math.sign(edge)*(.18+r()*.21));
                    leaves.push([winter?'p1873':dry?'p1639':r()>.6?'p1145':'p1144',tx,ty,14+r()*19,r()>.5]);
                }
                if(end<.43||r()<.6)continue;
                const [px,py]=offset(edge*(.7+r()*.5)),count=2+r()*4;
                for(let n=0;n<count;n++){
                    const sx=px+(r()-.5)*33,sy=py+(r()-.5)*22,rw=.85+r()*3.2,di=r()>.35?.48:-.42;
                    specks.moveTo(sx,sy);specks.lineTo(sx+rw,sy+rw*di);
                    glints.moveTo(sx,sy-1.21);glints.lineTo(sx+rw*.8,sy-1.21+rw*.8*di);
                }
                const d=edge*.42;
                ruts.moveTo(...offset(d));ruts.lineTo(...offset(d+.01,r()*.34+.09));
            }
        }
    }
    const shoulder=rounded(left.concat(right.reverse())),strip=rounded(inner.concat(far.reverse()));
    return {...range(knots,extent+.57),wash(c,pattern,seen){
        const soil=pattern('trail');
        c.save();
        c.globalAlpha=winter?.21:dry?.29:.38;fill(c,shoulder,soil);
        c.globalAlpha=winter?.29:dry?.47:.69;fill(c,strip,soil);
        c.globalAlpha=1;
        if(winter)fill(c,strip,'#5f72881f');
        stroke(c,ruts,winter?'#5b5d7947':'#6045262b',2.12);
        stroke(c,specks,winter?'#47597454':'#523d2675',1.74);
        stroke(c,glints,winter?'#fafeff99':'#fbe5ab88',1.15);
        for(const [id,x,y,z,flip]of leaves)if(seen(x,y,36))stamp(c,id,x,y,z,flip,true);
        c.restore();
    }};
}
function roadway(q,r,winter,dry){
    const {x,y,u,v}=q,vertical=(v-y)>(u-x),a=(x+u)/2,b=(y+v)/2;
    const half=(Math.min(u-x,v-y)+1)*.455;
    const points=vertical?[[a,y-.57,half],[a,v+.57,half]]:[[x-.57,b,half],[u+.57,b,half]];
    return track(points,r,winter,dry);
}

// West of Yangzhou. The stone avenue ends at the west gate. The hill
// bends round two outcrops. The south fork ends at the shrine steps.
function hill(r){
    const stones=[],herbs=[];
    for(const [x,y,span,delta]of [
        [5.9,8.34,1.8,-.52],[4.62,10.9,1.18,.56],[8.48,13.32,1.36,-.55],
        [9.54,6.45,1.57,.48],[6.52,14.48,.94,.5],[12.24,10.62,.75,.48],
        [8.17,17.56,.77,-.49],[7.41,19.52,.62,.51],[8.88,24.31,.91,-.52]
    ]){
        const [u,v]=iso(x,y);
        const n=6+Math.floor(r()*4);
        for(let i=0;i<n;i++){
            const off=span*(r()-.5)*68;
            const a=u+off,b=v+off*delta+(r()-.36)*27;
            const w=2.3+r()*11,h=w*(.29+r()*.21),d=h*.42+r()*1.4;
            const p=[[a-w,b-2],[a-w*.37,b-h],[a+w*.82,b-h*.43],[a+w,b+1],[a+w*.14,b+h*.61],[a-w*.81,b+h*.4]];
            const face=shape(p),foot=shape(p.map(([s,t])=>[s-r()*2,t+d]));
            const side=shape([p[0],p[1],[a+w*.5,b-h*.49],[a-w*.2,b],p[5]]);
            const twig=[a+w*.47,b+d+3,14+r()*19];
            stones.push({a,b,foot,face,side,col:r()>.55?'#817861':'#767360'});
            if(i%2===0)herbs.push(twig);
        }
    }
    for(const [x,y,range]of [[6.32,9.22,2],[11.51,12.9,1.58],[7.41,13.96,1.7],[9.21,16.4,2.19],[6.2,17.61,1.69],[7.2,19.3,1.17],[8.7,23.28,1.1]]){
        for(let i=0;i<12;i++){
            const a=x+(r()-.5)*range,b=y+(r()-.5)*range;
            herbs.push([...iso(a,b),16+r()*23]);
        }
    }
    const slopes=[[6.1,8.81,252,113,'#293f29a0'],[8.45,12.64,189,89,'#39462790'],[10.4,7.2,201,103,'#2d4d388f'],
        [6.4,10.5,183,82,'#c1b36a7c'],[7.08,15.5,187,67,'#63743478'],[8.82,18.3,174,52,'#8c8b434f']];
    return {x:1,y:3,u:15,v:27,wash(c,pattern,seen){
        c.save();
        for(const [x,y,w,h,color]of slopes){
            const [px,py]=iso(x,y);
            if(!seen(px,py,w))continue;
            c.save();c.translate(px,py);c.scale(w,h);
            const shade=c.createRadialGradient(0,0,0,0,0,1);
            shade.addColorStop(0,color);shade.addColorStop(1,color.slice(0,7)+'00');
            c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
        }
        for(const {a,b,foot,face,side,col}of stones){
            if(!seen(a,b,23))continue;
            stroke(c,foot,'#1d281e5a',3.5);fill(c,foot,'#514938');
            stroke(c,face,'#38392ed9',1.6);fill(c,face,col);fill(c,side,'#dfcf9a7d');
        }
        let i=0;
        for(const [x,y,w]of herbs){
            if(seen(x,y,45))stamp(c,i%9===1?'p1870':i%3?'p1144':'p1145',x,y,w,i%2===0,true);
            i++;
        }
        c.restore();
    }};
}
// The last climb is on old stone treads with interrupted, exposed edges.
// Two patches of rough paving land on the path itself, clear of the speaker.
function ascent(r){
    const risers=[],moss=new Path2D();
    for(const [x,y,n,skew]of [[7.45,11.31,5,.09],[10.09,12.2,4,.25]]){
        for(let j=0;j<n;j++){
            const d=j*.29+r()*.035;
            const u=.42+r()*.15,v=-.47-r()*.09;
            const uv=(a,b)=>n===5?iso(x+a,y+b+skew*a):iso(x+b+skew*a,y+a);
            const a=uv(d+.02,v+.055),b=uv(d,u-.04),e=uv(d+.221,u-.09),f=uv(d+.24,v+.07);
            const line=shape([a,uv(d-.02,v*.26),b,uv(d+.13,u),e,uv(d+.25,u*.12),f,uv(d+.13,v)]);
            const front=shape([e,f,[f[0],f[1]+3],[e[0],e[1]+3]]);
            risers.push([line,front,a,b,uv(d+.089,v+.036),uv(d+.078,u-.025)]);
            for(const h of [v,u]){
                const [a,b]=uv(d+.11,h);
                moss.moveTo(a,b);moss.ellipse(a,b,3+r()*10,1+r()*3,r()-.5,0,Math.PI*2);
            }
        }
    }
    return {x:7,y:10,u:11,v:14,wash(c,pattern){
        for(const [top,front,a,b,p,q]of risers){
            stroke(c,front,'#38392a91',2.9);fill(c,front,'#584e3f');
            stroke(c,top,'#3c392ca0',2.7);fill(c,top,pattern('stone'));fill(c,top,'#959a7566');
            c.beginPath();c.moveTo(...a);c.lineTo(...b);
            c.strokeStyle='#f6d89fdb';c.lineWidth=1.5;c.stroke();
            c.beginPath();c.moveTo(...p);c.lineTo(...q);
            c.strokeStyle='#63593f63';c.lineWidth=1;c.stroke();
        }
        fill(c,moss,'#67733da9');
    }};
}
function gate(r){
    const stones=[];
    for(let k=0;k<5;k++){
        const a=12.54-.38*k,b=17.03+(r()-.5)*.21,n=5-k*.6;
        for(let j=0;j<n;j++){
            const u=a-.38+r()*.05,v=b+(j-n*.5)*.46;
            if(k>=2&&r()<.43)continue;
            const p=shape([iso(u,v+.07),iso(u+.07,v),iso(a-.02,v+.01),iso(a-.04,v+.39),iso(u+.06,v+.35),iso(u+.01,v+.29)]);
            stones.push([p,r()>.65?'#93907899':'#a6967b82',iso(u+.09,v+.03),iso(a-.05,v+.03)]);
        }
    }
    return {x:10,y:15,u:13,v:19,wash(c,pattern){
        for(const [p,t,a,b]of stones){
            stroke(c,p,'#483d2fc7',2.5);fill(c,p,pattern('stone'));fill(c,p,t);
            c.lineWidth=1.3;c.strokeStyle='#e1d0aa';
            c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
        }
    }};
}
// Continue the way out behind the existing signpost. Exits onto a river,
// at a cliff or within the named districts need no extra ground.
function outward(g){
    const exit=g.spots.find(q=>q.role==='exit'&&q.arch==='gate');
    if(!exit)return;
    const {x,y,flip}=exit;
    const dx=flip?0:x<g.cols/2?-1:1,dy=flip?(y<g.rows/2?-1:1):0;
    const edge=flip?Math.min(y,g.rows-1-y):Math.min(x,g.cols-1-x);
    if(edge>5)return;
    for(let i=1;i<edge;i++)if(g.blocked(x+dx*i,y+dy*i))return;
    const sign=(g.seed&2)?1:-1;
    const point=(d,b,w)=>[x+d*dx+sign*dy*b,y+d*dy+sign*dx*b,w];
    return [point(-.33,0,.87),point(1.3,0,.87),point(4.6,0,.8),point(8.7,.75,.76),
        point(13,-.42,.65),point(17.2,-.31,.56),point(22,.72,.42),point(27,.1,.25)];
}
// Forest clumps live entirely beyond the collision grid. Their seeded
// coordinates and depth are independent of the currently cached panels.
export function outskirts(g,waters,extension){
    const snow=g.kind==='snow',sand=g.kind==='desert'||g.city.id==='willow';
    const biome=snow?'snow':sand?'desert':g.kind;
    const trees=snow?['pine','pine','boulder','tree']:
        sand?['stone','rock','boulder']:['tree','pine','tree','plum','bamboo','pine','rock','bamboo'];
    const road=extension?.[0],along=road&&extension[1][0]===road[0];
    const axis=along?1:0,sign=road&&Math.sign(extension[1][axis]-road[axis]);
    return (c,lo,low,hi,high,seen)=>{
        if(lo>3&&low>3&&hi<g.cols-4&&high<g.rows-4)return;
        const batch=[];
        for(let i=Math.floor((lo-3)/4);i<=(hi+5)/4;i++)for(let j=Math.floor((low-3)/4);j<=(high+5)/4;j++){
            const r=random(g.seed^i*63001^j*31649);
            const a=i*4+r()*3,b=j*4+r()*3,n=2+Math.floor(r()*(sand?2:5));
            for(let k=0;k<n;k++){
                const x=a+(r()-.5)*3.4,y=b+(r()-.5)*3.4;
                const d=Math.max(1-x,1-y,x-g.cols+2,y-g.rows+2);
                const seed=Math.floor(r()*0x7fffffff),w=82+r()*35;
                if(d<1.55)continue;
                if(road&&sign*((along?y:x)-road[axis])>0&&Math.abs(along?x-road[0]:y-road[1])<2.1)continue;
                const [px,py]=iso(x,y);
                if(!seen(px,py-44,163))continue;
                if(waters.some(q=>x>=q.x-1.07&&x<=q.u+1.07&&y>=q.y-1.07&&y<=q.v+1.07))continue;
                const kind=d>3.62&&k<3?trees[seed%trees.length]:
                    sand?'stone':seed%3?'bush':'rock';
                batch.push({px,py,w,kind,seed,biome,flip:!!(seed&1)});
            }
        }
        batch.sort((a,b)=>a.py-b.py);
        for(const item of batch)drawProp(c,item.px,item.py,item,item.w);
    };
}
export function surfaces(g){
    const city=g.city,yang=city.id==='yangzhou';
    const winter=g.kind==='snow',dry=g.kind==='desert';
    const rand=q=>random(g.seed^q.x*2791^q.y*3623^q.u*257^q.v*401);
    const mats=[],lanes=[];
    for(const p of city.patches){
        if(yang&&p.t==='trail'&&p.x===5&&p.y===8)continue;
        const wild=p.t==='moss'||p.t==='trail'||p.t==='sand'&&p.x>=0;
        mats.push(wild?ground(p,rand(p),winter,dry):p);
    }
    const extension=outward(g);
    if(extension)lanes.push(track(extension,random(g.seed^3343),winter,dry));
    if(yang){
        const r=random(g.seed^43201);
        mats.push(hill(r));
        lanes.push(track([[13.6,17,1],[11.84,17,.86],[10.74,16.42,.74],[10.54,14.8,.72],
            [10.18,13,.62],[9.84,11.6,.69],[8.45,11.27,.67],[7.05,11.19,.6],[6.17,10.22,.57],[6.06,9.26,.45]],r));
        lanes.push(track([[11.53,16.89,.73],[10.26,18.01,.74],[9.44,19.34,.62],[8.77,20.26,.7],
            [7.91,21.01,.59],[7.21,22.07,.51],[6.91,23.35,.46],[7.12,25,.5],[6.75,26.05,.48]],r));
        lanes.push(gate(r),ascent(r));
    }
    for(const q of city.road){
        if(q.t==='trail'){
            const foothill=yang&&(q.x===10&&q.y===11||q.x===6&&q.y===20||q.x===7&&q.y===21);
            if(!foothill)lanes.push(roadway(q,rand(q),winter,dry));
        }else if(yang&&q.x===7&&q.y===16)lanes.push({...q,x:13});
        else lanes.push(q);
    }
    return {mats,lanes,extension};
}
// Extend only the painted parts of channels which leave the map. The
// playable wet mask and the gaps made for causeways stay authoritative.
export function banks(g){
    const fringe=96;
    const waters=g.city.waters.map(({x,y,u,v})=>({
        x:x<1?-fringe:x,y:y<1?-fringe:y,
        u:u>=g.cols-1?g.cols+fringe:u,v:v>=g.rows-1?g.rows+fringe:v
    }));
    const owner=(x,y)=>waters.find(q=>x>=q.x&&x<=q.u&&y>=q.y&&y<=q.v);
    const wet=(x,y)=>g.inside(x,y)?g.city.wet.has(g.index(x,y)):!!owner(x,y);
    const edges=[];
    function rim(x,y,a,b,count=1){
        const px=x+a*.5,py=y+b*.5;
        edges.push({x:px-b*.5,y:py-a*.5,u:px+b*(count-.5),v:py+a*(count-.5),a,b});
    }
    const dirs=[[0,1],[1,0],[-1,0],[0,-1]];
    for(const key of g.city.wet){
        const x=key%g.cols,y=Math.floor(key/g.cols);
        for(const [a,b]of dirs)if(!wet(x+a,y+b))rim(x,y,a,b);
    }
    // Outside the walk grid only the four sides of each painted rectangle
    // can border land. Merge consecutive units to avoid allocating a large
    // virtual grid or a separate render command for every distant tile.
    for(const box of waters){
        const {x,y,u,v}=box;
        if(g.inside(x,y)&&g.inside(u,v))continue;
        for(const [a,b]of dirs){
            const startX=a<0||b>0?x:u,startY=b<0||a>0?y:v;
            const n=b?u-x:v-y;
            let length=0;
            for(let i=0;i<=n+1;i++){
                const col=startX+b*i,row=startY+a*i;
                if(i<=n&&!g.inside(col,row)&&!wet(col+a,row+b)&&owner(col,row)===box){
                    length++;continue;
                }
                if(length)rim(col-b*length,row-a*length,a,b,length);
                length=0;
            }
        }
    }
    return {waters,edges};
}
