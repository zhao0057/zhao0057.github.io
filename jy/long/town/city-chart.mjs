import {doorStatus} from './walk.mjs';
import {venueName} from './venue.mjs';
import {at,clamp,distance,project,random} from '../roam/terrain.mjs';

// A movable parchment for the same city. Its dots are actual interaction
// positions. The preview path uses the street pathfinder, even over bridges.
const overlap=(p,q)=>p.x<q.x+q.w&&q.x<p.x+p.w&&p.y<q.y+q.h&&q.y<p.y+p.h;
const glyph='STKaiti,KaiTi,"Songti SC",serif';
function shape(c,points,fill,line,w=1){
    c.beginPath();for(const p of points)c.lineTo(p.x,p.y);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
}
function circle(c,p,r,fill,col,w=1){
    c.beginPath();c.arc(p.x,p.y,r,0,Math.PI*2);
    c.fillStyle=fill;c.fill();
    if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
}
function rounded(c,x,y,w,h,fill,line){
    c.beginPath();c.roundRect(x,y,w,h,4);c.fillStyle=fill;c.fill();
    if(line){c.strokeStyle=line;c.lineWidth=1.4;c.stroke()}
}
export function cityChart(hud,holder,canvas){
    const g=hud.g,b=g.world,city=b.city;
    const ctx=canvas.getContext('2d');
    let zoom=1,offset=at(0,0),size=at(0,0),unit=1,pressed,touches=new Map(),pinch;
    let previous=null,route=[],hits=[];
    const centre=at((b.cols-1)*.5,(b.rows-1)*.5);
    const selected=()=>b.spots[g.mapIndex];
    const aspect=()=>clamp(size.y/size.x*1.97,1.48,2.48);
    function coord(z){
        const d=project(z,centre);
        return at(size.x*.5+offset.x+d.x*zoom*unit,size.y*.5+offset.y+d.y*zoom*unit*aspect());
    }
    const controls=document.createElement('div');
    controls.className='chart-tools';holder.append(controls);
    function button(k,text,tip,run){
        const el=document.createElement('button');
        el.type='button';el.className=k;el.textContent=text;el.title=tip;
        el.setAttribute('aria-label',tip);el.dataset.chart=k;
        controls.append(el);
        el.addEventListener('click',e=>{
            e.preventDefault();e.stopPropagation();hud.main.focus({preventScroll:true});
            run();hud.plan();
        });
        return el;
    }
    button('more','＋','放大街图',()=>magnify(zoom*1.42));
    button('less','−','缩小街图',()=>magnify(zoom/1.42));
    button('all','全城','全城',()=>{zoom=1;offset=at(0,0)});
    button('me','所在','回到人物',()=>focus(g.hero,2.46));
    const seen=button('seen','足迹','前次到过的地点',()=>{
        const history=[...g.visited].map(k=>g.sites.find(s=>s.key===k)).filter(Boolean).reverse();
        const q=history[(history.indexOf(selected())+1)%history.length];
        if(!q)return;
        g.mapIndex=g.sites.indexOf(q);focus(q,2.9);
    });
    seen.hidden=!g.visited.size;
    function fit(){
        const x=zoom*unit*b.cols*.5,y=x*aspect()*.5;
        offset.x=clamp(offset.x,-x,x);offset.y=clamp(offset.y,-y,y);
    }
    function focus(p,z=Math.max(2.36,zoom)){
        zoom=Math.min(4.8,z);const v=coord(p);
        offset.x+=size.x*.5-v.x;offset.y+=size.y*.5-v.y;
        fit();
    }
    function magnify(k,p=at(size.x*.5,size.y*.5)){
        const z=clamp(k,.87,4.8),dx=p.x-size.x*.5,dy=p.y-size.y*.5;
        offset=at(dx+(offset.x-dx)*z/zoom,dy+(offset.y-dy)*z/zoom);
        zoom=z;fit();
    }
    function follow(){
        if(zoom>=1.4)focus(selected(),zoom);
    }
    function within(p){return p.x>4&&p.x<size.x-4&&p.y>4&&p.y<size.y-4}
    const xy=e=>{
        const r=canvas.getBoundingClientRect();
        return at(e.clientX-r.left,e.clientY-r.top);
    };
    canvas.addEventListener('wheel',e=>{
        e.preventDefault();magnify(zoom*Math.exp(-.002*clamp(e.deltaY,-220,220)),xy(e));hud.plan();
    },{passive:false});
    canvas.addEventListener('pointerdown',e=>{
        if(e.button!==0)return;
        e.preventDefault();canvas.setPointerCapture(e.pointerId);
        const p=xy(e);touches.set(e.pointerId,p);
        if(touches.size>1){
            const [a,b]=touches.values();
            pinch={d:Math.max(3,distance(a,b)),zoom};
            pressed=null;return;
        }
        pressed={id:e.pointerId,p,offset,drag:false};
    });
    canvas.addEventListener('pointermove',e=>{
        if(!touches.has(e.pointerId))return;
        const p=xy(e);touches.set(e.pointerId,p);
        if(pinch&&touches.size>1){
            const [a,b]=touches.values();
            magnify(pinch.zoom*distance(a,b)/pinch.d,at((a.x+b.x)*.5,(a.y+b.y)*.5));
        }else if(pressed?.id===e.pointerId){
            if(!pressed.drag&&distance(p,pressed.p)<6)return;
            pressed.drag=true;
            offset=at(pressed.offset.x+p.x-pressed.p.x,pressed.offset.y+p.y-pressed.p.y);fit();
        }else return;
        hud.plan();
    });
    function stop(e){
        touches.delete(e.pointerId);
        if(touches.size<2)pinch=null;
        if(pressed?.id!==e.pointerId)return;
        const drag=pressed.drag;pressed=null;
        if(drag||e.type!=='pointerup')return;
        const p=xy(e);
        if(!within(p))return;
        const hit=hits.filter(a=>p.x>=a.x&&p.x<=a.x+a.w&&p.y>=a.y&&p.y<=a.y+a.h)
            .sort((a,b)=>Number(b.badge)-Number(a.badge)||distance(a.pos,p)-distance(b.pos,p))[0];
        if(!hit)return;
        if(hit.z){
            const zone=hit.z;
            const candidates=g.sites.filter(q=>q.district===zone.name&&q.stop);
            const q=candidates.find(v=>v.stop.status==='active'||v.stop.status==='ready'||v.stop.status==='side')||candidates[0]||zone.sign;
            if(q)g.mapIndex=g.sites.indexOf(q);
            focus(zone,2.76);
        }else{
            g.mapIndex=g.sites.indexOf(hit.q);
            if(zoom<1.5)focus(hit.q,2.26);
        }
        g.sound(1);hud.plan();
    }
    for(const k of ['pointercancel','lostpointercapture','pointerup'])canvas.addEventListener(k,stop);
    let initial=true;
    function draw(){
        const {width:w,height:h}=canvas.getBoundingClientRect();
        if(!w||!h)return [];
        const t=Math.min(2.25,devicePixelRatio||1);
        if(w!==size.x||h!==size.y){
            canvas.width=Math.round(w*t);canvas.height=Math.round(h*t);
            const unit0=unit;size=at(w,h);unit=Math.min((w-26)/b.cols,(h-38)/(b.rows*aspect()*.5));
            if(!initial)offset=at(offset.x*unit/unit0,offset.y*unit/unit0);
            size=at(w,h);
        }
        if(initial){
            initial=false;
            if(g.open.q?.stop){
                focus(g.open.q.entry||g.open.q,2.66);
            }else if(g.open.q?.district){
                const z=city.zones.find(z=>z.name===g.open.q.district);
                const q=g.sites.find(a=>a.district===z?.name&&a.stop&&a.stop.status!=='later')||
                        g.sites.find(a=>a.district===z?.name&&a.stop)||g.open.q;
                g.mapIndex=g.sites.indexOf(q);
                focus(z||q,2.81);
            }
        }
        hits=[];
        const c=ctx,scale=unit*zoom,small=w<450||h<360;
        c.setTransform(t,0,0,t,0,0);c.lineJoin='round';c.lineCap='round';
        const wash=c.createRadialGradient(w*.4,h*.38,3,w*.48,h*.39,Math.hypot(w,h)*.64);
        wash.addColorStop(0,'#faedca');wash.addColorStop(.58,'#e7d2a0');wash.addColorStop(1,'#b49864');
        c.fillStyle=wash;c.fillRect(0,0,w,h);
        const r=random(b.seed);
        for(let i=0;i<740;i++){c.fillStyle=i%3?'#93684217':'#fffacc40';c.fillRect(w*r(),h*r(),r()*5,r()+.35)}
        const box=(q,fill,line,a=1)=>{
            const x=q.x-.5,y=q.y-.5,l=q.u+.5,v=q.v+.5;
            shape(c,[coord(at(x,y)),coord(at(l,y)),coord(at(l,v)),coord(at(x,v))],fill,line,a);
        };
        const trace=(a,d,t,v)=>shape(c,[coord(a),coord(d)],null,t,v);
        const grounds={x:0,y:0,u:b.cols-1,v:b.rows-1};
        box(grounds,'#9a995170','#716330',1.9);
        c.save();c.clip();
        for(const q of city.patches)box(q,['moss','grass'].includes(q.t)?'#70934a80':q.t==='trail'?'#b8803d53':'#d1ac7b');
        for(const q of city.road)box(q,'#f5e2b3');
        for(const q of city.waters)box(q,'#529995bd');
        for(const q of city.bridges)box(q,'#a77648','#60472e87',.92);
        for(const q of city.walls){
            trace(q,at(q.u,q.v),q.kind==='vermillion'?'#862d18':'#51443b',Math.max(scale*.41,1.3));
            const h=q.x!==q.u;
            for(const n of q.openings)circle(c,coord(h?at(n,q.y):at(q.x,n)),scale*.53,'#ffe7a2','#6a4220');
        }
        for(const p of b.props){
            const u=coord(p);
            if(!within(u))continue;
            if(/tree|bamboo|pine|plum|bush|willow/.test(p.kind))circle(c,u,scale*.42,'#31583869');
            if(p.house)box({x:p.x-.65,y:p.y-.65,u:p.x+.65,v:p.y+.65},'#69533b69');
        }
        for(const q of g.sites)if(q.house||q.large)
            box({x:q.x-.65,y:q.y-.65,u:q.x+.65,v:q.y+.65},'#894f38bd','#774226a6');
        c.restore();
        box(grounds,null,'#775438d7',1.85);
        const hero=coord(g.hero),choice=selected();
        if(previous!==choice){previous=choice;route=[g.hero,...(g.route(choice)||[])]}
        if(route.length>1){
            const pts=route.map(coord);
            shape(c,pts,null,'#fff4be',4.65);
            c.setLineDash([6,5]);shape(c,pts,null,'#9f3223',2.37);c.setLineDash([]);
        }
        const toolbar=controls.getBoundingClientRect();
        const avoid=[{x:w-toolbar.width-14,y:0,w:toolbar.width+14,h:toolbar.height+15},
          {x:0,y:h-37,w:small?145:202,h:37},{x:hero.x-8,y:hero.y-8,w:16,h:16}];
        const badge=(pos,text,primary,q,z)=>{
            const font=small?z?16:14:z?19:16;
            c.font='bold '+font+'px '+glyph;
            const width=clamp(c.measureText(text).width+15,39,Math.min(w*.49,169));
            const height=font+12;
            const color=z?'#193835':primary?'#8d371d':'#443520';
            for(const scale of [1,1.8,2.7]){
                for(const [dx,dy]of [[0,-1],[0,1],[1,0],[-1,0],[1,-1],[-1,-1],[1,1],[-1,1]]){
                    const a=at(clamp(pos.x+dx*(width*.5+7)*scale,width*.5+3,w-width*.5-3),
                         clamp(pos.y+dy*(height*.5+10)*scale,height*.5+3,h-height*.5-3));
                    const rect={x:a.x-width*.5,y:a.y-height*.5,w:width,h:height};
                    if(avoid.some(p=>overlap(rect,p)))continue;
                    shape(c,[pos,a],null,color,1.35);
                    rounded(c,rect.x,rect.y,width,height,z||primary?color:'#f9eac0',z?'#ecce91':color);
                    c.fillStyle=z||primary?'#ffefc0':color;
                    c.fillText(text,a.x,a.y+.71,width-9);
                    hits.push({...rect,pos:a,badge:true,z,q});
                    avoid.push({x:rect.x-1.5,y:rect.y-1.5,w:width+3,h:height+3});
                    return;
                }
            }
        };
        const overview=zoom<1.49;
        const dots=g.sites.filter(q=>q===choice||!q.alias&&q.key!==choice.alias).map(q=>({q,p:coord(q.entry||q)})).filter(a=>within(a.p)&&
            (a.q===choice||a.q.role==='exit'||!overview||a.q.stop));
        const keys=new Set(g.visited);
        for(const {q,p}of dots){
            const seen=keys.has(q.key)||q.members?.some(v=>keys.has(v.key)),ready=q.stop&&doorStatus(q)!=='later';
            const color=q===choice?'#962f1e':seen?'#975323':ready?'#0e5647':'#5b5749';
            const rad=q===choice?5.8:overview?3.55:5.1;
            circle(c,p,rad,color,'#ffe9b3',1.55);
            if(seen)circle(c,p,rad*.33,'#ffdf9c');
            if(q===choice)circle(c,p,8.1,'#00000000',color,1.8);
            hits.push({x:p.x-15,y:p.y-15,w:30,h:30,pos:p,q,badge:false});
            if(!overview||q===choice)avoid.push({x:p.x-6,y:p.y-6,w:12,h:12});
        }
        c.textAlign='center';c.textBaseline='middle';
        if(overview)for(const z of city.zones){
            const pos=coord(z);
            if(within(pos))badge(pos,z.name,false,null,z);
        }
        const sorted=dots.sort((a,b)=>Number(b.q===choice)-Number(a.q===choice)||Number(!!b.q.stop)-Number(!!a.q.stop));
        for(const {q,p}of sorted)if(!overview||q===choice){
            const label=venueName(q);
            if(overview&&city.zones.some(z=>z.name===label&&within(coord(z))))continue;
            badge(p,label,q===choice,q,null);
        }
        circle(c,hero,6.6,'#fdedc0','#203d48',1.8);
        circle(c,hero,3.5,'#2280aa');
        rounded(c,6,h-31,small?136:164,26,'#fcf0cbeb','#7a5b39');
        c.textAlign='left';c.font='bold '+(small?13:14)+'px '+glyph;
        for(const [i,[label,color]]of [['所在','#2280aa'],['可往','#0e5647'],['足迹','#975323']].entries()){
            const x=16+i*(small?44:53);
            circle(c,at(x,h-18),4.4,color);c.fillStyle='#49361e';c.fillText(label,x+7,h-17.1);
        }
        return hits;
    }
    return {draw,focus,follow};
}
