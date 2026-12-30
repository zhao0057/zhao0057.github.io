import {hillWalks} from './tea-hills.mjs';
import {image,makeCanvas} from '../art/cast.mjs';
import {random} from '../roam/terrain.mjs';
import {bank,houseShade,weather} from './verge.mjs';
import {fade} from './finish.mjs';
import {surfaces,banks,outskirts} from './wayside.mjs';

const P=(x,y)=>[(x-y)*64,(x+y)*32];
function bounds(q){
    return {l:(q.x-q.v)*64-104,u:(q.x+q.y)*32-96,r:(q.u-q.y)*64+104,b:(q.u+q.v)*32+96};
}
function path(c,pts){
    c.beginPath();for(const [x,y]of pts)c.lineTo(x,y);
}
function line(c,pts,col,w=1.35){
    path(c,pts);c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
function box(c,a,b,u,v){
    path(c,[P(a,b),P(u,b),P(u,v),P(a,v)]);c.closePath();
}
function face(c,col,rim,width=1.2){
    c.fillStyle=col;c.fill();
    if(rim){c.strokeStyle=rim;c.lineWidth=width;c.stroke()}
}
function timber(c,a,b,light){
    line(c,[a,b],'#30261f',6);line(c,[a,b],light,3.4);
    line(c,[a,[b[0],b[1]-.8]],'#f6cf89',.84);
}
function strip(c,s,t,u,v,a,b){
    box(c,s,t,u,v);face(c,a,b,1.14);
}
function crossing(c,b){
    const stone=['jade','stone'].includes(b.style),wood=b.style==='wood';
    const a=b.x-.46,h=b.y-.46,w=b.u-b.x+.92,l=b.v-b.y+.92,vertical=l>w;
    c.save();c.translate(...P(a,h));if(vertical)c.scale(-1,1);
    const dx=Math.max(w,l),dy=Math.min(w,l),n=Math.round(dx*(stone?2.5:4.9));
    box(c,-.06,-.051,dx+.06,dy+.051);face(c,stone?'#645e51':'#483023','#31241c',4);
    for(let i=0;i<n;i++){
        const k=i*dx/n,u=(i+1)*dx/n-.012;
        const tones=stone?['#c6b794','#d5c8a8','#cfbd98']:wood?['#956445','#a27452','#b37f4e']:['#b59d74','#bcaa82','#ceb788'];
        strip(c,k,0,u,dy,tones[i%3],stone?'#857258':'#67432d');
        line(c,[P(k,0),P(k,dy)],stone?'#f0e4bb':'#dbb073',1.5);
        if(stone&&i%2)line(c,[P(k,dy*.5),P(u,dy*.5)],'#918462',1.25);
        for(let j=0;j<4;j++){
            const a=k+(u-k)*(.1+j*.21),v=dy*(.13+.71*Math.abs(Math.sin(5*i+j*41)));
            const n=Math.min(v+(stone?.058:.31),dy);
            line(c,[P(a,v),P(a+.011,n)],stone?'#776c504d':'#522b1e80',1.17);
            line(c,[P(a+.009,v),P(a+.015,n-.008)],'#ffe6ae77',.93);
        }
    }
    box(c,0,0,dx,dy);
    face(c,fade(c,...P(0,0),...P(0,dy),'#1725385e','#fdedbb15','#fffad901','#44352c47'));
    const color=stone?'#cdc5aa':wood?'#cc8e51':'#86a27d';
    for(const side of [0,dy]){
        const n=Math.ceil(dx),h=b.style==='jade'?14:stone?9:6;
        const row=Array.from({length:n+1},(_,i)=>{
            const q=P(i*dx/n,side);
            const high=h+Math.sin(i/n*Math.PI)*(b.style==='jade'?8:4);
            const head=[q[0],q[1]-high];
            line(c,[q,[head[0],head[1]-3]],'#352a22',6.6);
            line(c,[q,[head[0],head[1]-3]],color,3.8);
            line(c,[[head[0]-2.3,head[1]-4],[head[0]+2.3,head[1]-4]],'#4b3b30',4);
            line(c,[[head[0]-2,head[1]-4.7],[head[0]+2,head[1]-4.7]],'#f0d8a3',2);
            return head;
        });
        for(let i=1;i<=n;i++){
            timber(c,row[i-1],row[i],color);
            if(stone){
                const a=row[i-1],u=row[i];
                line(c,[[a[0],a[1]+6],[u[0],u[1]+6]],'#928974',2.4);
            }
        }
    }
    c.restore();
}
function stoneWalk(c,b,texture){
    const x=b.x-.5,y=b.y-.5,u=b.u+.5,v=b.v+.5;
    box(c,x,y,u,v);c.save();c.clip();face(c,texture(b.t));
    const rim=b.t==='stone'||b.t==='slate';
    const tall=(v-y)>(u-x),span=tall?v-y:u-x,across=tall?u-x:v-y;
    const uv=(a,h)=>tall?P(x+h,y+a):P(x+a,y+h);
    const rand=random((b.x*371+b.y*163+b.v*23+b.u)*1549);
    if(rim){
        box(c,x,y,u,v);face(c,b.t==='stone'?'#d7b17b21':'#ffe7a326','#45291983',5);
        line(c,[P(x+.09,y+.09),P(u-.09,y+.09),P(u-.09,v-.09)],'#fce7b472',2.1);
        line(c,[P(x+.09,y+.09),P(x+.09,v-.09),P(u-.09,v-.09)],'#eacc9469',2.1);
        // Long side courses and chipped edges break the square grid.
        for(const side of [0,1]){
            const near=side?across-.172:.023,far=side?across-.023:.172;
            for(let i=0;i<span-.08;i+=.683){
                const end=Math.min(span,i+.672);
                path(c,[uv(i,near),uv(i,far),uv(end,far),uv(end,near)]);c.closePath();
                face(c,rand()<.49?'#7466555c':'#bdab865e','#493c3252',1.29);
                line(c,[uv(i,near),uv(end,near)],'#fff1ce82',1.39);
                if(rand()<.22)line(c,[uv(i+.06,far),uv(i+.111,far-.042),uv(i+.2,far-.053)],'#40281960',1.1);
            }
        }
    }else{
        box(c,x,y,u,v);face(c,'#bb955733');
        for(const side of [.23,.78]){
            for(let j=0;j<span;j++){
                const d=across*(side+(rand()-.5)*.036),a=j+rand()*.24;
                line(c,[uv(a,d),uv(a+.79,d),uv(a+.96,d+.017)],'#6f4c2770',2.4);
                line(c,[uv(a,d+.032),uv(a+.8,d+.032)],'#e7c79361',1.37);
            }
        }
    }
    for(let j=0;j<span*2.1;j++){
        const a=rand()*span,d=rand()>.32?rand()*across:rand()<.5?.22:across-.22;
        const [dx,dy]=uv(a,d);
        for(let n=0;n<3;n++){
            const off=rand()*23-10,up=rand()*12-4;
            line(c,[[dx+off,dy+up],[dx+off+1.5+rand()*3,dy+up-.9]],n%2?'#49321d62':'#f7dc9c7c',.7+rand());
        }
    }
    c.restore();
}
// Ripples are sparse world-space ink marks. Build them for one visible
// panel plus its bleed instead of iterating over the whole river.
function ripples(i,j,width,height,seed){
    const x=i*width,y=j*height;
    const pale=new Path2D(),bright=new Path2D(),gleam=new Path2D();
    for(let u=i*2-1;u<=i*2+2;u++)for(let v=j*2-1;v<=j*2+2;v++){
        const r=random(seed^u*51157^v*81353);
        for(let n=0;n<31;n++){
            const a=(u+r())*width/2,b=(v+r())*height/2;
            const w=8+r()*42,h=9+r()*31,k=1.7+r()*2.4;
            if(a<x-60||b<y-13||a>x+width+48||b>y+height+13)continue;
            if(n%3===0){
                gleam.moveTo(a+h,b);gleam.ellipse(a,b,h,k,0,0,Math.PI*2);
            }
            const p=n%3?pale:bright;
            p.moveTo(a,b);p.lineTo(a+w,b+.28);
        }
    }
    return {gleam,pale,bright};
}
function water(c,rect,texture,marks){
    box(c,rect.x-.513,rect.y-.513,rect.u+.513,rect.v+.513);
    c.save();c.clip();face(c,texture('water'));
    c.fillStyle='#dde6a91c';c.fill(marks.gleam);
    c.strokeStyle='#dbffdd40';c.lineWidth=1.32;c.stroke(marks.pale);
    c.strokeStyle='#fff6bf85';c.lineWidth=1.64;c.stroke(marks.bright);
    c.restore();
}
function shore(c,edge){
    const {x,y,u,v}=edge;
    const p=P(x,y),q=P(u,v);
    // The screen-space normal must point into the water. Extend the strip
    // along the projected grid so adjacent sections meet at their ends.
    const [dx,dy]=P(-edge.a*.68,-edge.b*.68);
    const nx=p[1]-q[1],ny=q[0]-p[0],w=(nx*dx+ny*dy)/(nx*nx+ny*ny);
    const tint=c.createLinearGradient(p[0],p[1],p[0]+w*nx,p[1]+w*ny);
    tint.addColorStop(0,'#131f1ac4');tint.addColorStop(.29,'#1e383487');
    tint.addColorStop(.64,'#173a3a30');tint.addColorStop(1,'#22454500');
    path(c,[p,q,[q[0]+dx,q[1]+dy],[p[0]+dx,p[1]+dy]]);face(c,tint);
    line(c,[p,q],'#493d30',7.8);
    line(c,[[p[0],p[1]-2],[q[0],q[1]-2]],'#c6b389',5);
    line(c,[[p[0],p[1]-4],[q[0],q[1]-4]],'#ffe1a7',1.2);
    line(c,[[p[0]-2,p[1]+1],[p[0]+2,p[1]-3]],'#523e32',1.6);
}
function radial(c,x,y,a,b,colour){
    c.save();c.translate(x,y);c.scale(a,b);
    const g=c.createRadialGradient(0,0,.12,0,0,1);
    g.addColorStop(0,colour);g.addColorStop(1,colour.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}

// Bake only the nearby pieces of street. The whole 61x61 map would occupy
// about 120 MiB at unit scale before multiplying by display density.
export function avenues(g,panels=new Map()){
    const city=g.city,hang=city.id==='hang';
    const items=[];
    const width=512,height=352,edge=6;
    let warm=0,latest=[],closed=false,firstX,firstY,lastX,lastY;
    const textureCache=new Map();
    function pattern(c,name){
        if(!textureCache.has(name)){
            const f=c.createPattern(image('t-'+name),'repeat');
            const z=({stone:.64,trail:.71,slate:.72,moss:.71,grass:.79,sand:.91,water:.82})[name]||.75;
            f.setTransform(new DOMMatrix().scale(z));
            textureCache.set(name,f);
        }
        return textureCache.get(name);
    }
    function add(type,row,area=bounds(row)){items.push({type,row,area})}
    const {mats,lanes,extension}=surfaces(g);
    for(const q of mats)add('mat',q);
    for(const q of lanes)add('lane',q);
    items.push({type:'grit'});
    const {waters,edges}=banks(g);
    for(const q of waters)add('water',q);
    const pavement=[...mats,...lanes].filter(p=>p.t==='slate'||p.t==='stone');
    for(const q of edges){
        const [x,y]=P(q.x,q.y),[u,v]=P(q.u,q.v);
        add('shore',q,{l:Math.min(x,u)-54,u:Math.min(y,v)-32,r:Math.max(x,u)+54,b:Math.max(y,v)+32});
    }
    const outside=outskirts(g,waters,extension);
    items.push({type:'outside'});
    if(hang)hillWalks(add);
    for(const q of city.bridges)add('bridge',q);
    for(const p of [...g.props,...g.spots]){
        if(p.alias||!p.house&&!['stall','maskstall','bench','counter','inkcase','board','well','gatehouse'].includes(p.kind))continue;
        const [x,y]=P(p.x,p.y);
        const a=p.house?246:113;
        add('shadow',p,{l:x-a-54,u:y-a*.54,r:x+a,b:y+a*.54});
    }
    for(const p of g.props){
        if(p.hillside||!p.solid&&p.kind!=='willow')continue;
        if(!/tree|plum|bamboo|pine|willow/.test(p.kind))continue;
        const [x,y]=P(p.x,p.y);
        const paved=pavement.some(t=>p.x>=t.x&&p.x<=t.u&&p.y>=t.y&&p.y<=t.v);
        add('garden',{...p,paved},{l:x-110,u:y-60,r:x+110,b:y+60});
    }
    for(const p of g.spots)if(p.entry){
        const [x,y]=P(p.x,p.y);
        add('step',p,{l:x-188,u:y-51,r:x+188,b:y+120});
    }
    function paint(c,item,seen,marks){
        const {type,row:q}=item;
        const texture=k=>pattern(c,k);
        if(q.wash)q.wash(c,texture,seen);
        else if(type==='mat'){
            box(c,q.x-.46,q.y-.46,q.u+.46,q.v+.46);face(c,texture(q.t),'#b3a57864',12);
            if(q.t==='slate')face(c,hang?'#d0a9614d':'#eed58b4a');
        }else if(type==='lane')stoneWalk(c,q,texture);
        else if(type==='water')water(c,q,texture,marks);
        else if(type==='bridge')crossing(c,q);
        else if(type==='shore')shore(c,q);
        else if(type==='shadow'){
            const [x,y]=P(q.x,q.y),s=q.house?1:.49;
            houseShade(c,x,y,s,q.flip);
            radial(c,x-32*s,y-9*s,224*s,93*s,'#231c19a0');
            radial(c,x-69*s,y+6*s,158*s,61*s,'#34231968');
        }
        else if(type==='step'){
            c.save();c.translate(...P(q.x,q.y));if(q.flip)c.scale(-1,1);
            for(let j=0;j<5;j++){
                const x=1.07+j*.21;
                strip(c,x,-.38,x+.201,.38,j%2?'#ac9b7e':'#bda889','#504333');
                line(c,[P(x,-.38),P(x,.38)],'#ffdf9d',1.32);
            }
            c.restore();
        }else{
            const [x,y]=P(q.x,q.y);
            radial(c,x+10,y,89,41,'#3944249c');
            bank(c,x,y,q.seed,q.paved);
            const r=random(q.seed);
            const plum=q.kind==='plum';
            for(let i=0;i<(plum?33:21);i++){
                const a=x+169*r()-89,b=y+r()*78-36;
                const w=r()*3.4+1.64,z=r()*2-1;
                path(c,[[a-w,b-z],[a,b-1-r()],[a+w,b+z],[a,b+1.44]]);
                face(c,plum?i%2?'#bb6050a3':'#ffe8c19e':i%2?'#b8a253ad':'#49572897');
            }
        }
    }
    function panel(i,j){
        const index=i+'_'+j;
        if(panels.has(index)){
            const p=panels.get(index);
            panels.delete(index);panels.set(index,p);return p;
        }
        const x=i*width,y=j*height;
        const t=makeCanvas(width+2*edge,height+2*edge);
        // The flat panel is read many times by the main canvas. A CPU backing
        // avoids repeatedly flushing paths and patterns to the GPU on entry.
        const c=t.getContext('2d',{alpha:false,willReadFrequently:true});
        c.translate(edge-x,edge-y);c.lineJoin='round';c.lineCap='round';
        c.fillStyle=pattern(c,'grass');c.fillRect(x-edge,y-edge,t.width,t.height);
        c.fillStyle=hang?'#49937818':'#a3754221';c.fillRect(x-edge,y-edge,t.width,t.height);
        // Long diagonal canals have almost screen-sized bounding boxes even
        // on panels far away. Cull against both projected axes as well.
        const lo=(x+2*y)/128-1.4,hi=lo+(width+2*height)/128+2.8;
        const low=(-x-width+2*y)/128-1.4,high=low+(width+2*height)/128+2.8;
        let marks;
        const seen=(a,b,r)=>a+r>=x-edge&&a-r<=x+width+edge&&b+r>=y-edge&&b-r<=y+height+edge;
        for(const item of items){
            if(item.type==='grit'){weather(c,i,j,g.seed,width,height);continue}
            if(item.type==='outside'){outside(c,lo,low,hi,high,seen);continue}
            const b=item.area,t=item.row;
            if((item.type==='mat'||item.type==='lane'||item.type==='water'||item.type==='bridge')&&
               (t.x>hi||t.u<lo||t.y>high||t.v<low))continue;
            if(b.l>x+width+edge||b.u>y+height+edge||b.r<x-edge||b.b<y-edge)continue;
            if(item.type==='water'&&!marks)marks=ripples(i,j,width,height,g.seed);
            paint(c,item,seen,marks);
        }
        if(city.id==='xiang'){
            c.fillStyle='#8e623212';c.fillRect(x-edge,y-edge,t.width,t.height);
        }
        if(panels.size>=60){
            const [key,pic]=panels.entries().next().value;panels.delete(key);pic.width=1;
        }
        panels.set(index,t);return t;
    }
    // The next street panel used to be rasterized entirely on the frame
    // the camera crossed its edge. Warm one nearby panel at a time, during
    // idle slots. Never keep a discarded city alive via a pending callback.
    function schedule(){
        if(!window.requestIdleCallback||warm||!latest.length||closed)return;
        warm=window.requestIdleCallback(deadline=>{
            warm=0;
            if(closed)return;
            if(deadline.timeRemaining()>2){
                const next=latest.shift();
                if(next&&!panels.has(next.x+'_'+next.y)){
                    const pic=panel(next.x,next.y);
                    // CPU canvas commands may still be pending; flush the
                    // small panel now, not on the next live drawImage call.
                    pic.getContext('2d').getImageData(0,0,1,1);
                }
            }
            schedule();
        });
    }
    function draw(c,ox,oy,s){
        const w=c.canvas.width/c.getTransform().a,h=c.canvas.height/c.getTransform().d;
        const left=Math.floor(-ox/s/width),right=Math.floor((w-ox)/s/width);
        const top=Math.floor(-oy/s/height),bottom=Math.floor((h-oy)/s/height);
        firstX=left;lastX=right;firstY=top;lastY=bottom;
        for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
            const p=panel(x,y);
            c.drawImage(p,edge-1,edge-1,width+2,height+2,ox+(x*width-1)*s,oy+(y*height-1)*s,(width+2)*s,(height+2)*s);
        }
        if((right-left+3)*(bottom-top+3)>60)return;
        const a=-ox/s,b=-oy/s,u=(w-ox)/s,v=(h-oy)/s;
        latest=[];
        for(let y=top-1;y<=bottom+1;y++)for(let x=left-1;x<=right+1;x++){
            if(x>=left&&x<=right&&y>=top&&y<=bottom||panels.has(x+'_'+y))continue;
            const gap=Math.max(a-(x+1)*width,x*width-u,b-(y+1)*height,y*height-v);
            if(gap<216)latest.push({x,y,gap});
        }
        latest.sort((a,b)=>a.gap-b.gap);
        schedule();
    }
    // Pass only currently visible street tiles to an interior visit.
    // Remaining tiles and the idle preloader are freed by dispose().
    function takeVisible(pixels){
        const saved=new Map();
        for(let j=firstY;j<=lastY;j++)for(let i=firstX;i<=lastX;i++){
            const key=i+'_'+j,pic=panels.get(key);
            if(pic&&pic.width*pic.height<=pixels){
                pixels-=pic.width*pic.height;
                saved.set(key,pic);panels.delete(key);
            }
        }
        return saved;
    }
    return {draw,takeVisible,dispose(){
        closed=true;
        if(warm)window.cancelIdleCallback(warm);
        latest.length=0;
        for(const p of panels.values())p.width=1;
        panels.clear();textureCache.clear();
    }};
}
