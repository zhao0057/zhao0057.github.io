import {drawBuilding} from './buildings.mjs';
import {vista,placement} from './outcrops.mjs';
import {foreground} from './foreground.mjs';
import {drawCity} from './cities.mjs';
import {nearCity,parcel,settlement} from './parcels.mjs';
import {label,project,dist,intersects,citySite} from './projection.mjs';

const css=`
:host{display:block;position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;touch-action:none;contain:layout paint;user-select:none;-webkit-user-select:none;
 --paper:#ffebbf;--font:"STKaiti","KaiTi","Kaiti SC","Songti SC","SimSun",serif;--small:"Microsoft YaHei","PingFang SC",sans-serif}
:host([hidden]),[hidden]{display:none!important}*{box-sizing:border-box}
.paint,.places{position:absolute;inset:0;isolation:isolate;pointer-events:none}
button,canvas,.glint,.toast{position:absolute;left:0;top:0;display:block;pointer-events:none;margin:0;padding:0;touch-action:none;-webkit-tap-highlight-color:transparent}
button{outline:0;background:none;appearance:none;border:none;font:inherit;color:inherit}button:not(:disabled){pointer-events:auto;cursor:pointer}
button:focus-visible{outline:2px solid var(--paper);outline-offset:1px}
.stop{background:transparent;clip-path:polygon(7% 48%,43% 10%,83% 27%,97% 67%,54% 99%,16% 80%)}
.badge{height:44px;white-space:nowrap;display:flex;align-items:center;justify-content:center;isolation:isolate;padding-inline:9px;color:var(--paper);gap:6px;
 filter:drop-shadow(0 1px 2px #141a15ae);text-shadow:0 1px 1px #1c180c}
.badge::before,.badge::after{content:"";position:absolute;inset:5px 0;clip-path:polygon(0 6px,6px 0,calc(100% - 6px) 0,100% 6px,100% calc(100% - 6px),calc(100% - 6px) 100%,6px 100%,0 calc(100% - 6px));z-index:-1}
.badge::before{background:linear-gradient(102deg,#a57739,#f0cf89 42%,#b8864b)}
.badge::after{inset:6px 1px;background:linear-gradient(117deg,#132c28 0%,#223d35 55%,#11221e 96%)}
.badge b{font:bold clamp(16px,1.4vw,21px)/1.12 var(--font);letter-spacing:.04em}
.badge small{font:500 13px/1 var(--small);color:#fce3a0;display:flex;align-items:center;gap:4px}
.badge small:empty{display:none}.badge kbd{font:600 13px/1.15 var(--small);border:1px solid #edd5a0bc;border-radius:3px;padding:0 3px}
.badge svg{height:19px;width:19px;flex:none;overflow:visible;color:#efba61;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}
.badge[data-state="near"]::after{background:linear-gradient(95deg,#50201b,#8c3826 41%,#5c1e17)}
.badge[data-state="near"] small,.badge[data-state="moving"] small{border-left:1px solid #ffdb8c82;padding-left:7px}
.badge[data-state="near"]::before,.badge:focus-visible::before{background:#ffdd91}
.badge[data-state="edge"]::after,.badge[data-state="moving"]::after{background:linear-gradient(118deg,#15261f,#432d1d)}
.badge:not(:disabled):hover::after{background:#77452d}.badge:not(:disabled):active::after{background:#8b4327}
.glint{width:20px;height:18px;filter:drop-shadow(0 1px 2px #230e07)}
.glint::before{content:"";position:absolute;inset:0;background:#ffdb7a;clip-path:polygon(0% 0%,50% 27%,100% 0%,50% 73%)}
.glint::after{content:"";position:absolute;inset:3px 4px 6px;background:#a45026;clip-path:polygon(0% 0%,50% 27%,100% 0%,50% 73%)}
.toast{left:50%;top:22%;width:max-content;max-width:85%;transform:translate(-50%,-50%);padding:8px 15px;
 background:#11201fed;border-block:1px solid #ca9954;color:#ffebc5;text-align:center;font:600 15px/1.55 var(--small);z-index:100}
@media(prefers-reduced-motion:no-preference){.glint::before,.glint::after{animation:nod 2s ease-in-out infinite}@keyframes nod{50%{transform:translateY(3px)}}}
@media(max-height:460px){.badge b{font-size:15px}.badge small{font-size:12px}.toast{top:31%}}
:host([data-tight]) .toast{top:auto;bottom:0;transform:translateX(-50%);font-size:13px;line-height:1.22;padding:1px 8px}
:host([data-tight]) .badge{padding-inline:5px;gap:3px}
:host([data-tight]) .badge b{font-size:14px;letter-spacing:0}
:host([data-tight]) .badge svg{width:17px;height:17px}
.badge[data-fit][data-state="edge"] small,.badge[data-fit][data-state="moving"] b{display:none}
`;
const stamp='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 10q7-1 10-6 4 5 10 6l-2 2H4zM6 13v6M18 13v6M10 15h4v4M4 20h16M12 2v2"/></svg>';
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ebba62" d="m12 2 8 19-8-5-8 5z"/><path stroke="#774126" d="M12 9v7"/></svg>';
const stop='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12 12 3l9 9-9 9Z"/><path fill="currentColor" d="M10 10h4v4h-4z"/></svg>';
const key='<kbd>E</kbd>';
const pos=(el,x,y)=>{el.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)'};
const add=(holder,tag,cl)=>{
    const el=document.createElement(tag);
    el.className=cl;holder.append(el);return el;
};
function hide(n,val=true){if(n.hidden!==val)n.hidden=val}

export function layer(host,api){
    const veil=foreground(api);
    const root=add(host,'div','long-landmarks');
    const sh=root.attachShadow({mode:'open'});
    add(sh,'style','').textContent=css;
    const paint=add(sh,'div','paint'),marks=add(sh,'div','places');
    const toast=add(sh,'div','toast');toast.setAttribute('role','status');
    const posts=new Map();
    const cities=[];
    // Probe only occupied pixels. A rectangular button here would also eat
    // clicks on grass, block held steering and obscure the four gate buttons.
    // Cache a small alpha mask for each visible city, never read the game GL.
    function cityAt(pointer){
        if(root.hidden||!cities.length)return;
        for(const {q,id,site,box,hero,run} of cities){
            const r=pointer.bounds;
            const x=box.x+(pointer.px-r.left)*box.w/r.width;
            const y=box.y+(pointer.py-r.top)*box.h/r.height;
            const u=(x-site.x)/site.w,v=(y-site.y)/site.h;
            if(!(u>=0&&v>=0&&u<1&&v<1))continue;
            if(Math.abs(x-hero.x)<hero.tile*.17&&y>=hero.y-hero.tile*.94&&y<=hero.y+hero.tile*.08)continue;
            if(!q.alpha){
                const small=document.createElement('canvas');
                small.width=256;small.height=Math.round(256*site.h/site.w);
                const c=small.getContext('2d');
                c.drawImage(q.art,0,0,small.width,small.height);
                q.alpha=c.getImageData(0,0,small.width,small.height);
            }
            const {width,height,data}=q.alpha;
            if(data[4*(Math.floor(v*height)*width+Math.floor(u*width))+3]<160)continue;
            if(!site.hits)return {id,side:-1,run};
            const gate=site.hits.findIndex(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y-.35*b.h&&y<=b.y+b.h);
            return {id,side:gate<0?site.side:gate,run};
        }
    }
    let timer=0;
    function notify(message){
        clearTimeout(timer);
        toast.textContent=message;hide(toast,!message);
        if(message)timer=setTimeout(()=>hide(toast),2450);
    }
    notify('');
    function create(point){
        const tag=add(marks,'button','badge');
        tag.dataset.id=point.id;tag.type='button';
        tag.innerHTML=stamp+'<b></b><small></small>';
        tag.querySelector('b').textContent=point.name;
        const pointer=add(marks,'i','glint');pointer.setAttribute('aria-hidden','true');
        const record={tag,pointer,name:point.name};
        posts.set(point.id,record);return record;
    }
    function art(q,p,w,town,site){
        if(!q.art){
            q.art=add(paint,'canvas','building');q.art.setAttribute('aria-hidden','true');q.art.dataset.id=p.id;
            q.stop=add(paint,'button','stop');q.stop.type='button';q.stop.tabIndex=-1;q.stop.dataset.id=p.id;
            q.stop.setAttribute('aria-hidden','true');
            const country=vista(p);
            if(country)q.stop.style.clipPath=country.outline;
        }
        if(town){
            const pixels=Math.min(2200,Math.ceil(w*devicePixelRatio*1.25));
            if(q.pixels&&pixels>q.pixels*.72&&pixels<=q.pixels*1.28)return;
            const {width,height}=site,k=pixels/width;
            q.pixels=q.art.width=pixels;q.art.height=Math.ceil(height*k);
            const ctx=q.art.getContext('2d');
            ctx.setTransform(k,0,0,k,k*width*.5,k*(height*.5+52.5));
            drawCity(ctx,p,town);
            return;
        }
        const pixels=Math.min(840,Math.ceil(w*devicePixelRatio));
        if(q.pixels&&pixels>q.pixels*.74&&pixels<=q.pixels*1.27)return;
        const full=document.createElement('canvas');
        drawBuilding(full,p);
        q.pixels=q.art.width=pixels;q.art.height=Math.ceil(pixels*222/280);
        const ctx=q.art.getContext('2d');
        ctx.imageSmoothingQuality='high';ctx.drawImage(full,0,0,q.art.width,q.art.height);
        full.width=1;
    }
    function hot(q,hit,enabled,depth){
        hide(q, !enabled);q.disabled=!enabled;
        if(!enabled)return;
        q.style.width=hit.w+'px';q.style.height=hit.h+'px';pos(q,hit.x,hit.y);
        q.style.zIndex=String(depth+1);
    }
    function cover(q){
        hide(q.tag);hide(q.pointer);if(q.art){hide(q.art);hide(q.stop);q.other?.forEach(b=>hide(b))}
    }
    function clear(){cities.length=0;for(const q of posts.values())if(q.art)q.art.width=1;posts.clear();paint.replaceChildren();marks.replaceChildren();notify('')}
    function draw(points,m,box,selected,task){
        cities.length=0;
        const tight=box.narrow&&box.h<=420;
        root.toggleAttribute('data-tight',tight);
        const hero=project(m,m,box,true);
        const avatar={x:hero.x-hero.tile*.31,y:hero.y-1.08*hero.tile,w:hero.tile*.62,h:hero.tile*1.2};
        const tags=[],visible=new Set(),radius=10+32/Math.max(.1,m.scale);
        const wash=m.legend*box.w/1920,pitch=box.h/1080;
        let shade=false;
        for(const p of points){
            const active=p.id===selected;
            if(p.original&&!active)continue;
            if(!active&&dist(m,p)>radius)continue;
            const town=parcel(p);
            const locked=m.closed&&!p.original;
            const close=!locked&&!m.boat&&(dist(m,p)<=1||nearCity(p,m));
            const site=town&&citySite(m,town,box,close);
            const n=site?site.n:project(m,p,box);
            const country=town?null:vista(p);
            const drawing=site||(country&&placement(country,n));
            const roof=drawing?drawing.roof:p.original?n:{...n,x:n.x-n.tile*.88,y:n.y-n.tile*.35};
            const off=z=>z.x<box.left+8||z.x>box.right-8||z.y<box.top+12||z.y>box.bottom-10;
            const far=!close&&off(n)&&off(roof);
            const drawSite=drawing?drawing.x+drawing.w>box.left&&drawing.x<box.right&&
                drawing.y+drawing.h>box.top&&drawing.y<box.bottom:
                !p.original&&n.x>box.left-n.tile*.08&&n.x<box.right+n.tile*1.58&&
                n.y>box.top-n.tile*.17&&n.y<box.bottom+n.tile*1.26;
            if(!drawSite&&!active)continue;
            const q=posts.get(p.id)||create(p);
            visible.add(p.id);
            const w=drawing?.w??n.tile*1.88,h=drawing?.h??w*222/280,x=drawing?.x??n.x-w*248/280,y=drawing?.y??n.y-w*184/280;
            const hit=drawing?.hit??{x:x+w*.105,y:y+h*.19,w:w*.59,h:h*.58};
            const overlap=intersects(hit,avatar);
            if(drawSite){
                art(q,p,w,town,site);hide(q.art,false);
                if(wash&&x<box.x+wash*1.35&&y<box.y+165*pitch&&y+h>box.y)shade=true;
                q.art.style.width=w+'px';q.art.style.height=h+'px';
                const depth=Math.max(0,Math.round(site?.depth??n.y));
                veil(q,m,box,hero,x,y,intersects({x,y,w,h},avatar));pos(q.art,x,y);
                q.art.style.zIndex=String(depth);
                if(site){
                    if(!locked&&!m.boat)cities.push({q,id:p.id,site,box,hero,run:m.run});
                    if(!q.other){
                        q.other=site.hits.slice(1).map(()=>paint.appendChild(q.stop.cloneNode()));
                        [q.stop,...q.other].forEach((b,i)=>{b.dataset.gate=i});
                    }
                    site.hits.forEach((area,i)=>{
                        const visible=!locked&&!intersects(area,avatar)&&!box.exclusions.some(r=>intersects(r,area));
                        hot(i?q.other[i-1]:q.stop,area,visible,depth);
                    });
                }else if(country&&settlement(p)){
                    // Keep a small easy tap at the centre of the gateway.
                    // The asymmetric walls, flags and steps use the actual
                    // paint mask, so grass above a low roof stays walkable.
                    if(!locked&&!m.boat)cities.push({q,id:p.id,site:drawing,box,hero,run:m.run});
                    const size=Math.min(44,hit.w*.38,hit.h*.38);
                    const centre={x:hit.x+(hit.w-size)/2,y:hit.y+(hit.h-size)/2,w:size,h:size};
                    hot(q.stop,centre,!locked&&!intersects(centre,avatar)&&!far,depth);
                }else hot(q.stop,hit,!locked&&!overlap&&!far,depth);
            }else if(q.art){hide(q.art);hide(q.stop);q.other?.forEach(b=>hide(b))}
            if(locked){hide(q.tag);hide(q.pointer);continue}
            if(site)q.tag.dataset.gate=site.side;
            if(far&&!active){hide(q.tag);hide(q.pointer);continue}
            tags.push({q,n,p,active,close,far,overlap,roof,hit});
        }
        for(const [id,q]of posts)if(!visible.has(id)){
            cover(q);
            if(posts.size>5||q.other&&posts.size>2){
                if(q.art){q.art.width=1;q.art.remove();q.stop.remove();q.other?.forEach(b=>b.remove())}
                q.pointer.remove();q.tag.remove();posts.delete(id);
            }
        }
        // Only fade masonry under the native HUD. Leave the old coordinates,
        // place name, notifications and all DOM controls above it untouched.
        const under=shade?'radial-gradient(ellipse '+wash*1.42+'px '+94*pitch+'px at '+box.x+'px '+(box.y+81*pitch)+'px,transparent 71%,#000 100%)':'none';
        if(paint.style.maskImage!==under)paint.style.maskImage=under;
        const avoid=[];
        // On very short screens the roof and the guide share one row.
        // Place the local entrance first, then fit the arrow in the other half.
        tags.sort((a,b)=>{
            const local=Number(b.close)-Number(a.close);
            return (tight&&local)||Number(b.active)-Number(a.active)||local;
        });
        const drawKey=!box.narrow&&!matchMedia('(pointer:coarse)').matches;
        for(const {q,n,p,active,close,far,overlap,roof,hit}of tags){
            const {tag,pointer}=q;
            const trip=active&&task;
            const arrived=close&&m.free;
            const cmd=trip==='plan'?'寻路中':trip==='gate'?'入内':trip?'停步':p.original&&arrived?'门前':arrived||close?'进入':far?'引路':'';
            const state=trip?'moving':arrived&&!p.original?'near':far?'edge':'idle';
            const mode=cmd+state+far+drawKey+(tight?'@'+box.w+'x'+box.h+'#'+tags.length:'');
            hide(tag,false);
            if(q.mode!==mode||q.name!==p.name){
                q.mode=mode;q.name=p.name;tag.removeAttribute('data-fit');
                tag.querySelector('b').textContent=tight?p.name.replace(/\s*·\s*/g,'·'):p.name;
                tag.querySelector('svg').outerHTML=far?arrow:trip?stop:vista(p)?.icon||stamp;
                tag.querySelector('small').innerHTML=(arrived&&!p.original&&drawKey?key:'')+cmd;
                tag.dataset.state=state;
                const action=trip?'停止引路':p.original&&arrived?'已到门前':arrived?'进入':p.original?'自动走近':'走近并进入';
                tag.setAttribute('aria-label',action+' · '+p.name);
                tag.title=(arrived&&p.original?'从原入口进入':action+' '+p.name)+'　'+p.x+' · '+p.y;
                tag.disabled=p.original&&arrived;
            }
            const w=tag.offsetWidth,h=tag.offsetHeight;
            const placement=far?n:p.original?(arrived?{...hero,y:hero.y+hero.tile*1.1+h}:{...n,y:n.y-n.tile*1.05}):roof;
            let spot=label(box,placement,hero,w,h,far,avoid);
            if(!spot&&tight&&far&&!tag.hasAttribute('data-fit')){
                // Keep the full place name when guiding, or the stop control in motion.
                tag.setAttribute('data-fit','');
                spot=label(box,placement,hero,tag.offsetWidth,h,far,avoid);
            }
            if(!spot){hide(tag);hide(pointer);continue}
            avoid.push(spot);pos(tag,spot.x,spot.y);
            if(close&&!p.original)avoid.push(hit);
            if(far){
                const angle=Math.atan2(n.x-hero.x,hero.y-n.y)*180/Math.PI;
                tag.querySelector('svg').style.transform='rotate('+angle.toFixed(2)+'deg)';
            }
            hide(pointer,far||overlap||close);
            if(!pointer.hidden)pos(pointer,n.x-10,p.original?n.y-32:n.y-12);
        }
    }
    return {root,sh,notify,draw,clear,cityAt,dispose(){clearTimeout(timer);root.remove()}};
}
