import {shade} from '../art/cast.mjs';
import {castPlan} from './roles.mjs';
import {prepareExtras,drawExtra} from './extras.mjs';
import {prepareScene,storyMap} from './outskirts.mjs';
import {createMap,drawProp,drawActor,drawFx,prepareArt} from '../art.mjs';
import {COLS,ROWS,TILE,cells,edges,at,col,row,clamp,toward,unitAt,inside,fieldTarget,charged,reinforcements} from './field.mjs';

const sx=p=>(col(p)-row(p))*.5,sy=p=>(col(p)+row(p))*.25;
const mix=(a,b,r)=>a+(b-a)*r,pi=Math.PI;
const sat=t=>clamp(t,0,1);
const ink='#102624',amber='#ffde90',jade='#80efcd',red='#ff926c';
function polygon(c,x,y,w,h,fade=1){
    c.beginPath();c.moveTo(x-w*fade,y);c.lineTo(x,y-h*fade);c.lineTo(x+w*fade,y);c.lineTo(x,y+h*fade);c.closePath();
}
function tile(c,x,y,w,fill,line,b=1,fade=.96){
    polygon(c,x,y,w*.5,w*.25,fade);
    if(fill){c.fillStyle=fill;c.fill();}
    if(line){c.strokeStyle=line;c.lineWidth=b;c.stroke();}
}
function dots(c,pairs,r,tint){
    c.save();c.beginPath();
    for(const {x,y} of pairs){c.moveTo(x+r,y);c.arc(x,y,r,0,pi*2);}
    c.fillStyle=tint;c.fill();c.restore();
}
function legend(c,x,y,text,color,size=13,outline=ink,serif=false){
    c.save();c.font='bold '+Math.round(size)+'px '+(serif?'"STKaiti","KaiTi","SimSun",serif':'"Microsoft YaHei","PingFang SC",sans-serif');
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    c.strokeStyle=outline;c.lineWidth=Math.max(3,size*.22);c.strokeText(text,x,y);
    c.fillStyle=color;c.fillText(text,x,y);c.restore();
}
function plate(c,x,y,w,h,fill,line){
    c.beginPath();c.moveTo(x-w/2+5,y-h/2);c.lineTo(x+w/2-5,y-h/2);
    c.lineTo(x+w/2,y);c.lineTo(x+w/2-5,y+h/2);c.lineTo(x-w/2+5,y+h/2);c.lineTo(x-w/2,y);c.closePath();
    c.fillStyle=fill;c.fill();
    if(line){c.strokeStyle=line;c.lineWidth=1;c.stroke();}
}
function arrival(g){
    return g.goal==='rescue'?(g.carrier==null?'救援':'接应'):g.goal==='hold'?'阵眼':
        g.goal==='escape'?'出口':g.goal==='seize'?'要地':'关口';
}
// Load exactly the visible cast plus reserves. A retry only removes opponents.
export function prepareFigures(g,after=false){
    const entries=after?[]:[...castPlan(g).values()];
    const plans=entries.filter(p=>p.kind);
    return Promise.all([
        prepareArt(entries.filter(p=>p.id!=null).map(p=>p.id)),
        prepareScene(g,after),
        plans.length?prepareExtras([...new Set(plans.map(p=>p.kind))],plans):null
    ]);
}
function extraFigure(c,x,y,plan,motion,tile){
    c.save();
    c.globalAlpha*=motion.alpha??1;
    const scale=tile*(plan.young?.92:1);
    shade(c,x+scale*.145,y+scale*.035,scale*.36,scale*.085,.23,.12);
    shade(c,x,y+scale*.011,scale*.237,scale*.084,.52);
    const {dir,pose,frame,progress}=motion;
    drawExtra(c,x,y,{...plan,dir,pose,frame,progress},scale);
    c.restore();
}
const lowProps=new Set(['stone','rock','bush','barrel','stool','crate','urn','jar','chest']);
export class Tableau{
    constructor(canvas,g,after=false){
        this.canvas=canvas;this.g=g;
        this.figures=castPlan(g);
        // The generic starting headings point every soldier the same way.
        // Turn the outer ranks inward until their first real direction change.
        // A step or cast replaces u.dir, and undo restores that exact reference.
        this.forming=new Set(g.units.filter(u=>u.team*sx(u.p)<0).map(u=>u.dir));
        this.c=canvas.getContext('2d',{alpha:false});
        this.base=document.createElement('canvas');
        this.map=storyMap(g,after)||createMap({biome:g.biome,seed:g.seed,objective:g.goal,title:g.title},{
            cols:COLS,rows:ROWS,tile:TILE,obstacles:g.props.map(p=>({...p}))
        });
        this.camera={x:0,y:0,tx:0,ty:0,zoom:1};
        this.pins=[];this.last=0;
    }
    resize(w,h,area){
        this.w=Math.max(1,w);this.h=Math.max(1,h);
        const d=Math.min(globalThis.devicePixelRatio||1,2,Math.sqrt(4500000/(this.w*this.h)));
        this.dpr=d;
        for(const surface of [this.canvas,this.base]){
            surface.width=Math.round(this.w*d);surface.height=Math.round(this.h*d);
            surface.getContext('2d').setTransform(d,0,0,d,0,0);
        }
        this.area={...area,w:Math.max(1,area.r-area.l),h:Math.max(1,area.b-area.t)};
        this.short=h<=460&&w>h;
        const a=this.area;
        this.fit=Math.max(12,Math.min(a.w/8.82,a.h/4.88));
        this.normal=this.short?Math.max(this.fit,Math.min(a.h/3.34,a.w/6.75)):
            Math.max(this.fit,Math.min(a.h/4.52,a.w/4.42));
        this.camera.zoom=1;
        this.recenter();
    }
    recenter(){
        this.camera.x=this.camera.tx=0;
        this.camera.y=this.camera.ty=0;
        this.project();
    }
    project(){
        const k=this.camera,a=this.area;
        this.tile=this.normal*k.zoom;
        this.ox=(a.l+a.r)/2-this.tile*(.25+k.x);
        this.oy=(a.t+a.b)/2-this.tile*(1.875-.21+k.y);
        this.dirty=true;
        this.canvas.dataset.scale=this.tile.toFixed(2);
        this.canvas.dataset.origin=this.ox.toFixed(2)+','+this.oy.toFixed(2);
    }
    pos(p){
        return {x:this.ox+sx(p)*this.tile,y:this.oy+sy(p)*this.tile};
    }
    constrain(k){
        const a=this.area,dx=Math.max(0,4.62-a.w/(this.tile*2)),dy=Math.max(0,2.69-a.h/(this.tile*2));
        k.tx=clamp(k.tx,-dx,dx);k.ty=clamp(k.ty,-dy,dy);
    }
    pan(dx,dy){
        const k=this.camera;
        k.tx=k.x-dx/this.tile;k.ty=k.y-dy/this.tile;
        this.constrain(k);k.x=k.tx;k.y=k.ty;
        this.project();
    }
    zoom(factor,focus){
        const k=this.camera;
        k.zoom=clamp(factor,this.fit/this.normal,2.35);
        this.project();
        this.constrain(k);k.x=k.tx;k.y=k.ty;
        if(focus!==null&&focus!==undefined)this.focus(focus,true);
        if(k.zoom<=this.fit/this.normal+.002)this.recenter();
        else this.project();
    }
    focus(p,snap=false){
        if(p==null||!this.tile)return;
        const k=this.camera,a=this.area,t=this.tile;
        const m=Math.max(.03,a.w/t*.5-.64),n=Math.max(.03,a.h/t*.5-.71);
        const x=sx(p)-.25,y=sy(p)-1.875;
        // A dead zone keeps the camera still during nearby moves and counters.
        k.tx=clamp(k.tx,x-m,x+m);k.ty=clamp(k.ty,y-n,y+n);
        this.constrain(k);
        if(snap){k.x=k.tx;k.y=k.ty;this.project();}
    }
    advance(now){
        const k=this.camera,dt=now-this.last;this.last=now;
        if(k.x===k.tx&&k.y===k.ty)return;
        const a=1-Math.exp(-dt/65);
        k.x=mix(k.x,k.tx,a);k.y=mix(k.y,k.ty,a);
        if((Math.abs(k.x-k.tx)+Math.abs(k.y-k.ty))*this.tile<.3){k.x=k.tx;k.y=k.ty;}
        this.project();
    }
    outside(p){
        const a=this.area,t=this.tile,{x,y}=this.pos(p);
        return x<a.l+t*.13||x>a.r-t*.13||y<a.t+t*.29||y>a.b-t*.015;
    }
    hit(x,y,s){
        const pin=this.pins.find(r=>Math.abs(x-r.x)<=r.w/2&&Math.abs(y-r.y)<=r.h/2);
        if(pin)return {pin:pin.p};
        const a=(x-this.ox)/this.tile,b=(y-this.oy)/this.tile;
        const i=Math.round(2*b+a),j=Math.round(2*b-a);
        const p=i>=0&&j>=0&&i<COLS&&j<ROWS?at(i,j):null;
        if(p!=null&&unitAt(this.g,p))return {p};
        // Every part of a lit movement tile belongs to that tile, including
        // the parts under a nearer fighter. Attacks still pick the figure.
        if(p!=null&&s.mode==='move'&&s.routes.has(p))return {p};
        for(const u of this.g.units.filter(u=>!u.reserve&&u.hp>0).sort((u,v)=>sy(v.p)-sy(u.p))){
            const q=this.pos(u.p),rx=(x-q.x)/this.tile,ry=(y-q.y)/this.tile;
            if(Math.abs(rx)<.17&&ry<-.03&&ry>-.62)return {p:u.p};
        }
        return p==null?null:{p};
    }
    backdrop(){
        const c=this.base.getContext('2d'),t=this.tile;
        c.fillStyle='#1c302a';c.fillRect(0,0,this.w,this.h);
        c.save();
        this.map.draw(c,this.ox,this.oy,t/TILE);
        c.restore();
        c.lineJoin='round';
        if(!this.classic)for(const p of cells){
            if(this.g.blocks.has(p))continue;
            const {x,y}=this.pos(p);
            tile(c,x,y,t,null,'#14231e5a',Math.max(.7,t*.008),1);
            tile(c,x,y,t,null,'#ffe6b039',Math.max(.7,t*.006),.97);
        }
        const d=c.createRadialGradient(this.w/2,this.h/2,Math.min(this.w,this.h)*.2,
            this.w/2,this.h/2,Math.hypot(this.w,this.h)*.55);
        d.addColorStop(0,'#09161400');d.addColorStop(.58,'#0916140d');d.addColorStop(1,'#08191588');
        c.fillStyle=d;c.fillRect(0,0,this.w,this.h);
        this.dirty=false;
    }
    markings(s,light){
        const {g,c,tile:t}=this;
        const paint=(p,...a)=>{const {x,y}=this.pos(p);tile(c,x,y,t,...a);};
        if(g.goal==='guard'){
            for(const p of g.route.slice(g.objective.progress+1)){
                paint(p,'#eebd5620','#f6df917f');
                dots(c,[this.pos(p)],Math.max(2,t*.032),amber);
            }
        }
        if(g.goal!=='defeat'){
            const q=fieldTarget(g);
            for(const p of [q,...edges[q]])if(inside(g,p)&&!g.blocks.has(p)){
                paint(p,p===q?'#ffd36570':'#fcc56545','#ffe7a0',Math.max(1.6,t*.017));
                paint(p,null,'#71521abb',1,.84);
            }
        }
        if(s.busy||this.classic&&g.result)return;
        for(const v of reinforcements(g)){
            const p=v.p,q=unitAt(g,p),{x,y}=this.pos(p);
            paint(p,'#94383277','#ff8d6e',Math.max(1.5,t*.018));
            if(q)continue;
            const size=clamp(t*.129,11,16);
            const sign=g.goal==='seize'&&sx(g.mark)===sx(p)&&sy(g.mark)>sy(p);
            legend(c,x-(sign?t*.19:0),y,v.reserve.trigger?'援':'援 '+v.reserve.due,red,size,'#532819');
        }
        if(s.mode==='move'&&!g.pending&&(!this.classic||!s.threat)){
            for(const p of s.routes.keys())if(p!==s.active.p)
                paint(p,this.classic?'#10aa986e':'#1c8e795e',this.classic?'#0b988ce5':'#aeffdbbf',Math.max(1,t*(this.classic?.018:.012)),.91);
        }
        if(s.inOrders){
            if(s.hover!=null&&(s.routes.has(s.hover)||unitAt(g,s.hover)))paint(s.hover,'#ffe6a12e','#ffecae',2);
            return;
        }
        if(s.threat)for(const p of s.threat)paint(p,'#b8332747','#ff9b7977');
        const forecast=s.preview?.prediction;
        if(forecast){
            const points=[s.preview.u.p,...forecast.path];
            if(forecast.target)points.push(forecast.target.p);
            c.save();c.beginPath();
            points.forEach((p,i)=>{const {x,y}=this.pos(p);i?c.lineTo(x,y):c.moveTo(x,y);});
            c.setLineDash([Math.max(5,t*.09),Math.max(3,t*.05)]);
            c.strokeStyle='#5e1817';c.lineWidth=4;c.stroke();
            c.strokeStyle='#ffb691';c.lineWidth=2;c.stroke();c.restore();
            if(forecast.target)paint(forecast.target.p,'#ea5a384d','#ffa98a',2);
        }
        if(s.art){
            for(const p of s.range)paint(p,s.art.shape==='heal'?'#49bea955':'#db723747','#ffda9880');
        }
        for(const move of s.picks)if(move.v!==s.active&&(!this.classic||s.art)){
            const heal=move.art.shape==='heal';
            paint(move.v.p,heal?'#3ad59866':'#b9383078',heal?jade:'#ffab87',Math.max(1.6,t*.019),.88);
        }
        const preview=s.preview,selection=preview?.p??s.hover??s.cursor;
        for(const p of preview?.pick?.area||[])paint(p,'#ed9a4988','#ffcd7e',2);
        if(selection!=null){
            const {x,y}=this.pos(selection);
            paint(selection,'#ffe38a54','#64462e',Math.max(3,t*.039));
            paint(selection,null,'#ffe494',Math.max(1.6,t*.018));
            paint(selection,null,'#fff5c7',1,.68+light*.15);
            if(!unitAt(g,selection))dots(c,[{x,y}],Math.max(2,t*.035),amber);
        }
        const path=preview?.path??preview?.pick?.path??(s.mode==='move'&&s.routes.get(selection));
        if(path?.length){
            const points=[s.active.p,...path].map(p=>this.pos(p));
            c.beginPath();
            points.forEach(({x,y},i)=>i?c.lineTo(x,y):c.moveTo(x,y));
            c.strokeStyle='#112921c8';c.lineWidth=Math.max(4,t*.06);c.stroke();
            c.strokeStyle='#fff4bf';c.lineWidth=Math.max(1.7,t*.023);c.stroke();
            dots(c,points,Math.max(2,t*.039),'#fff2c4');
            const dest=path.at(-1);
            if(preview?.pick)paint(dest,'#fff4ac48','#fff3bf',2);
        }
    }

    motion(u,event,r,now){
        let {x,y}=this.pos(u.p),dir=u.dir,pose='idle',frame=0,progress=0,alpha=1;
        if(this.forming.has(dir))dir=[dir[1],dir[0]];
        const t=this.tile;
        if(event?.type==='walk'&&event.u===u){
            const phase=Math.min(event.path.length-.0001,r*event.path.length),i=Math.floor(phase);
            const from=event.path[i-1]??event.from,to=event.path[i],f=phase-i;
            const a=this.pos(from),b=this.pos(to);
            x=mix(a.x,b.x,f);y=mix(a.y,b.y,f)-Math.sin(pi*f)*t*.037;
            pose='walk';dir=toward(from,to);frame=Math.floor(phase*4)%4;progress=f;
        }else if(event?.type==='cast'){
            if(event.u===u){
                const to=this.pos(event.v.p);
                progress=sat(r/.76);frame=Math.min(3,Math.floor(progress*4));pose=progress<1?'attack':'idle';
                if(['blade','strike','burst'].includes(event.art.shape)){
                    const lean=Math.sin(pi*progress)*.33;
                    x+=clamp(to.x-x,-t*.75,t*.75)*lean;y+=clamp(to.y-y,-t*.4,t*.4)*lean;
                }
            }else if(r>=.39&&event.hits.some(h=>h.v===u&&h.n>0)){
                const recoil=Math.sin(pi*sat((r-.39)/.29));
                const a=this.pos(event.u.p);
                x+=Math.sign(x-a.x)*t*.072*recoil;
                y+=Math.sign(y-a.y)*t*.034*recoil;
                if(r<.76){pose='hurt';progress=sat((r-.39)/.37);}
                if(!u.hp)alpha=1-sat((r-.54)/.43);
            }
        }
        return {u,x,y,dir,pose,frame,progress,alpha};
    }
    bodies(s,event,r,now,light){
        const {c,g,tile:t}=this,entries=[];
        const mark=fieldTarget(g);
        const actors=[];
        for(const u of g.units){
            if(u.reserve||u.hp<=0&&!(event?.type==='cast'&&event.hits.some(h=>h.v===u)))continue;
            const body=this.motion(u,event,r,now);
            actors.push(body);entries.push(body);
        }
        if(!s.busy&&s.preview?.kind==='move'){
            const p=s.preview.p,path=s.preview.path;
            if(path.length)entries.push({x:this.pos(p).x,y:this.pos(p).y,
                u:s.active,alpha:.55,ghost:true,dir:toward(path.at(-2)??s.active.p,p),pose:'idle'});
        }
        // A front tree can occupy the same projected column as an actor two
        // cells farther back. Keep all obstacles below the combatants and
        // shrink only those near a body, a move ghost or the target diamond.
        const cursor=s.preview?.p??s.hover??s.cursor;
        const pointer=cursor!=null?this.pos(cursor):null;
        const props=this.map.props.map(prop=>({prop,...this.pos(at(prop.col,prop.row))}));
        for(const {prop,x,y} of props.sort((a,b)=>a.y-b.y||a.x-b.x)){
            if(x<-t||x>this.w+t||y<-t||y>this.h+t*2)continue;
            const low=lowProps.has(prop.kind);
            const covers=q=>Math.abs(q.x-x)<(low?.42:.61)*t&&q.y<y+.025*t&&q.y>y-(low?.53:1.28)*t;
            const near=entries.some(covers)||(pointer&&covers(pointer));
            const close=!low&&near&&entries.some(q=>Math.abs(q.x-x)<.28*t&&q.y<y&&q.y>y-.8*t);
            c.save();
            if(near){
                if(!s.still)tile(c,x,y,t,'#271c1245','#f6d5966d',Math.max(1,t*.011),.78);
                c.globalAlpha=low?.8:.66;
            }
            drawProp(c,x,y,prop,t*(close?.33:near?(low?.78:.59):(low?.91:.84)));
            c.restore();
        }
        if(s.after)return;
        entries.sort((a,b)=>a.y-b.y||a.x-b.x);
        for(const item of entries){
            const {x,y,u,dir,pose,frame,progress}=item;
            if(x<-t*1.4||x>this.w+t*1.4||y<-t||y>this.h+t*2.4)continue;
            const hot=event?event.u===u:u===s.active;
            const aim=!event&&s.preview?.p===u.p;
            if(!s.still&&this.classic&&!item.ghost&&u.team!==0){
                c.save();
                c.globalAlpha=item.alpha;
                c.beginPath();c.ellipse(x,y,t*.30,t*.145,0,0,2*pi);
                c.fillStyle=u.team===-1?'#8a261842':'#075f5144';c.fill();
                c.strokeStyle=u.team===-1?'#ae3a27':'#0b9481';
                c.lineWidth=Math.max(2,t*.024);c.stroke();c.restore();
            }
            if(!s.still&&(hot||aim)&&!item.ghost){
                c.save();
                c.beginPath();c.ellipse(x,y,t*(.34+light*.024),t*(.154+light*.012),0,0,2*pi);
                c.strokeStyle=aim&&u.team===-1?red:amber;
                c.lineWidth=Math.max(2,t*.024);c.shadowColor='#392414';c.shadowBlur=4;c.stroke();
                c.restore();
            }
            if(u.team===0){
                drawProp(c,x,y,{kind:'cart',seed:g.seed,biome:g.biome},t*.79);
            }else{
                const figure=this.figures.get(u.key);
                if(figure.kind){
                    extraFigure(c,x,y,figure,item,t*.79);
                }else{
                    const art=event?.u===u?event.art:null;
                    const weapon=art&&art.shape!=='strike'?art.name:u.weapon;
                    const stance=figure.ready&&pose==='idle'?'walk':pose;
                    drawActor(c,x,y,{id:figure.id,dir,pose:stance,frame,progress,alpha:item.alpha,battle:true,weapon:weapon||'palm'},t*.79);
                }
            }
        }
        if(s.still)return;
        // Show the destination through the body that covered it, including
        // keyboard selections and touch previews before confirmation.
        if(!s.busy&&s.mode==='move'&&pointer&&s.routes.get(cursor)?.length&&
            actors.some(a=>Math.abs(a.x-pointer.x)<t*.21&&a.y>pointer.y&&a.y-pointer.y<t*.81)){
            tile(c,pointer.x,pointer.y,t,'#ffe38a35','#57391f',Math.max(3,t*.039),.94);
            tile(c,pointer.x,pointer.y,t,null,'#ffe8a5',Math.max(1.6,t*.018),.94);
        }
        for(const a of actors)this.gauge(a,s,event,r,light,actors);
        if(g.goal!=='defeat'&&!event){
            const {x,y}=this.pos(mark);
            // The actor one tile south can overlap a centre label even
            // when the marked cell itself is open. Never cover a face.
            const size=clamp(t*.12,11,16);
            const candidates=[[0,0],[0,-.27],[.46,-.12],[-.46,-.12],[0,.26],[.48,.15],[-.48,.15]];
            // In a full formation the player may start surrounded by five
            // allies, with every near label position obscured by a portrait.
            if(this.classic)candidates.push([0,-.59],[-.46,-.61],[.46,-.61],
                [0,-.92],[-.69,-.88],[.69,-.88],[0,-1.23],[.91,-.22],[-.91,-.22]);
            const candidate=candidates.find(([i,j])=>{
                const xx=x+i*t,yy=y+j*t;
                if(this.classic&&(xx<this.area.l+size*1.5||xx>this.area.r-size*1.5||
                    yy<this.area.t+size*.8||yy>this.area.b-size*.8))return false;
                return !actors.some(a=>Math.abs(a.x-xx)<t*.17+size*1.5&&
                    yy>a.y-.82*t-size*.8&&yy<a.y+.12*t+size*.8);
            });
            if(candidate){
                const xx=x+candidate[0]*t,yy=y+candidate[1]*t;
                if(this.classic&&Math.hypot(xx-x,yy-y)>t*.55){
                    // Point towards the objective but stop before the first
                    // figure, even when the spot itself is fully occupied.
                    let end=.35;
                    for(let step=.08;step<=.35;step+=.035){
                        const tx=mix(xx,x,step),ty=mix(yy,y,step);
                        if(actors.some(a=>Math.abs(a.x-tx)<t*.18&&ty>a.y-.82*t&&ty<a.y+.11*t)){
                            end=step-.04;break;
                        }
                    }
                    c.save();c.beginPath();c.moveTo(xx,yy);
                    c.lineTo(mix(xx,x,end),mix(yy,y,end));
                    c.strokeStyle='#533619';c.lineWidth=3;c.stroke();
                    c.strokeStyle=amber;c.lineWidth=1.4;c.stroke();c.restore();
                }
                plate(c,xx,yy,3*size,1.44*size,'#412d17ec','#ffda83');
                legend(c,xx,yy,arrival(g),amber,size);
            }
        }
    }
    gauge(a,s,e,r,light,actors){
        const {y,u}=a,{c,g,tile:t}=this;
        const behind=g.units.some(v=>!v.reserve&&v!==u&&v.hp>0&&sx(v.p)===sx(u.p)&&sy(v.p)-sy(u.p)===.5);
        const x=a.x+(behind?(a.x<this.w*.5?-1:1)*t*.318:0);
        const hot=!e&&u===s.active,foe=u.team===-1;
        let hp=u.hp;
        const hit=e?.type==='cast'&&e.hits.find(h=>h.v===u);
        if(hit)hp+=hit.change*(1-sat((r-.41)/.28));
        if(hp<=0)return;
        const w=clamp(t*(behind?.26:.38),behind?10:15,66),h=clamp(t*.046,2.5,6),y0=y+t*.054;
        c.save();
        if(!e&&u.team===1&&u.acted)c.globalAlpha=.63;
        c.fillStyle='#101f1ae8';c.fillRect(x-w/2-1.2,y0-1.3,w+2.4,h+2.6);
        c.fillStyle=foe?'#ff8062':u.team===1?'#67e1bf':amber;
        c.fillRect(x-w/2,y0,Math.max(1,w*sat(hp/u.maxHp)),h);
        if(u.shield){c.fillStyle='#fff1c3';c.fillRect(x-w/2,y0+h,w*sat(u.shield/u.maxHp*2),1.8);}
        if(!e&&s.preview?.pick){
            const projected=s.preview.pick.hits.find(h=>h.v===u);
            if(projected){
                const end=sat((hp-projected.n)/u.maxHp),offset=Math.min(end,hp/u.maxHp);
                c.fillStyle='#fff4c8';c.globalAlpha=.55+light*.44;
                c.fillRect(x-w/2+w*offset,y0,w*Math.abs(end-hp/u.maxHp),h);
            }
        }
        if(foe||hot){
            const x0=x-w/2-1.7,mid=y0+h/2,size=Math.max(3,h*.9);
            polygon(c,x0,mid,size,size);
            c.fillStyle=foe?'#e75036':amber;c.fill();
            c.strokeStyle=ink;c.lineWidth=.9;c.stroke();
        }
        c.restore();
        const badge=u.key===g.carrier?'救':u.guard?'守':charged(g,u)?'势':null;
        if(badge&&t>=58){
            const qx=x+(behind&&a.x<this.w*.5?-1:1)*(w/2+6),qy=y0+h/2;
            legend(c,qx,qy,badge,foe?red:amber,clamp(t*.11,11,14));
        }
        const target=s.preview?.u??s.preview?.pick?.v;
        if(foe&&!e&&t>=60&&(g.duel||target===u||!target&&s.hover===u.p)){
            const size=clamp(t*.116,11,17),name=u.name.length>8?u.name.slice(0,7)+'…':u.name;
            const width=(name.length+1.16)*size,half=width*.5;
            const blocked=(x,y)=>actors.some(v=>v!==a&&Math.abs(x-v.x)<half+.185*t&&
                y<v.y+.115*t+size*.8&&y>v.y-.82*t-size*.8);
            // Mouse inspection and keyboard selection share the same label. Move
            // it clear of neighbouring heads instead of overwriting the next row.
            const offsets=[[0,-.9],[0,-1.14],[-.28,-.94],[.28,-.94],[0,.265],[-.52,-.81],[.52,-.81]];
            for(const [dx,dy] of offsets){
                const px=a.x+dx*t,py=y+dy*t;
                if(px-half<this.area.l||px+half>this.area.r||py-size<this.area.t||py+size>this.area.b||blocked(px,py))continue;
                if(dx||dy!==-.9){
                    c.save();c.beginPath();c.moveTo(a.x,y+t*(dy>0?.125:-.776));c.lineTo(px,py);
                    c.strokeStyle='#823c22';c.lineWidth=2;c.stroke();c.restore();
                }
                plate(c,px,py,width,1.53*size,'#4b211dee','#e8ac80');
                legend(c,px,py,name,'#ffedc2',size,'#50241c',true);
                break;
            }
        }
        if(hot){
            const py=y-t*.88-Math.sin(light*pi)*3;
            c.beginPath();c.moveTo(a.x-6,py);c.lineTo(a.x+6,py);c.lineTo(a.x,py+7);c.closePath();
            c.fillStyle='#ffdf89';c.fill();c.strokeStyle='#4b3115';c.stroke();
        }
    }
    effect(e,r){
        const {c,tile:t}=this;
        if(!e)return;
        if(e.type==='phase'){
            const w=clamp(this.w*.42,148,270),y=(this.area.t+this.area.b)/2;
            c.save();c.globalAlpha=sat(r*5)*sat((1-r)*5);
            plate(c,this.w/2,y,w,47,'#0a2521ec','#c89f60');
            legend(c,this.w/2,y,e.text,e.text==='敌方行动'?red:amber,22,ink,true);
            c.restore();return;
        }
        if(e.type==='note'||e.type==='arrival'){ 
            const {x,y}=this.pos(e.u.p);
            drawFx(c,x,y,{kind:e.kind,progress:r},t);
            legend(c,x,y-t*(.72+r*.24),e.text,e.type==='arrival'&&e.u.stopped!==this.g.turn?red:jade,clamp(t*.2,16,26));return;
        }
        if(e.type!=='cast')return;
        const start=this.pos(e.u.p),to=this.pos(e.v.p),shape=e.art.shape,dir=toward(e.u.p,e.v.p);
        if(r<.51&&['shot','line'].includes(shape)){
            const f=sat((r-.14)/.31);
            const dest=shape==='line'?this.pos(e.area.at(-1)):to;
            const x=mix(start.x,dest.x,f),y=mix(start.y,dest.y,f)-t*.32;
            if(shape==='line'){
                c.save();c.beginPath();c.moveTo(start.x,start.y-t*.32);c.lineTo(x,y);
                c.shadowColor='#69e7fb';c.shadowBlur=14;c.strokeStyle='#d6ffff';c.lineWidth=Math.max(2,t*.048);c.stroke();c.restore();
            }
            drawFx(c,x,y,{kind:'projectile',dir,progress:f},t);
        }
        if(r<.22)return;
        const artFx={strike:'slash',blade:'slash',burst:'palm',line:'ice',heal:'heal',shot:'hit'}[shape];
        const prog=sat((r-.22)/.71);
        for(const [i,{v,n,change,absorbed}] of e.hits.entries()){
            const {x,y}=this.pos(v.p);
            drawFx(c,x,y,{kind:artFx,dir,progress:prog},t);
            if(r<.39)continue;
            const dv=sat((r-.39)/.61);
            if(n>0)drawFx(c,x,y,{kind:'hit',dir,progress:dv},t*.65);
            // Lift the result clear of the victim's head from the first impact frame.
            const py=y-t*(.985+Math.sin(dv*1.78)*.38+(i%2)*.15);
            const size=clamp(t*.25,18,38)*(1+.2*Math.sin(sat(dv*3)*pi));
            c.save();c.globalAlpha=sat((1-dv)*5);
            legend(c,clamp(x,30,this.w-30),Math.max(this.area.t+size/2,py),change>0?'−'+change:change<0?'+'+(-change):'格挡',
                n<0?jade:v.team===-1?'#fff0bd':'#ff8e70',size,'#47251f');
            if(absorbed)legend(c,x,py+size,'护盾 −'+absorbed,amber,size*.58);
            c.restore();
        }
    }

    pinsAt(s){
        this.pins=[];
        const {g,c,area:a}=this;
        const markers=[];
        if(g.goal!=='defeat'&&this.outside(fieldTarget(g)))markers.push({p:fieldTarget(g),name:arrival(g),color:amber});
        for(const v of reinforcements(g))if(this.outside(v.p))markers.push({p:v.p,name:'援位',color:red});
        const units=g.units.filter(u=>!u.reserve&&u.hp>0&&this.outside(u.p)).sort((u,v)=>Number(s.active===v)-Number(s.active===u));
        const bySide=new Map();
        for(const u of units){
            const {x,y}=this.pos(u.p);
            const side=x<a.l?'l':x>a.r?'r':y<a.t?'t':'b';
            const key=side+u.team;
            if(!bySide.has(key))bySide.set(key,[]);
            bySide.get(key).push(u);
        }
        for(const group of bySide.values()){
            const u=group[0];
            markers.push({p:u.p,name:u.team===1?(u===s.active?'回位':'友'):(u.team===0?'车驾':'敌')+(group.length>1?'×'+group.length:''),
                color:u.team===1?jade:u.team===0?amber:red});
        }
        const avoid=[...s.routes.keys(),...s.picks.map(p=>p.v.p),...g.units.filter(u=>u.hp>0).map(u=>u.p)]
            .map(p=>this.pos(p));
        for(const m of markers){
            const q=this.pos(m.p),w=48,h=32;
            let x=clamp(q.x,a.l+w*.5,a.r-w*.5),y=clamp(q.y,a.t+h*.5,a.b-h*.5);
            const direction=q.x<a.l?'‹ ':q.x>a.r?' ›':q.y<a.t?'↑ ':'↓ ';
            const side=q.x<a.l||q.x>a.r;
            const span=side?a.h:a.w,pitch=side?h:w;
            let nearest=null;
            for(let i=0;i<=Math.ceil(span/pitch);i++)for(const sign of [1,-1]){
                const cx=side?x:clamp(x+i*pitch*sign,a.l+w*.5,a.r-w*.5);
                const cy=side?clamp(y+i*pitch*sign,a.t+h*.5,a.b-h*.5):y;
                if(this.pins.some(p=>Math.abs(p.x-cx)<w&&Math.abs(p.y-cy)<h))continue;
                const occupied=avoid.some(p=>Math.abs(p.x-cx)<w*.66&&Math.abs(p.y-cy)<h*.8);
                const cost=i+(occupied?100:0);
                if(!nearest||cost<nearest.cost)nearest={x:cx,y:cy,cost};
            }
            if(!nearest)continue;
            x=nearest.x;y=nearest.y;
            plate(c,x,y,w,h-4,'#0e2824eb',m.color);
            legend(c,x,y,direction===' ›'?m.name+direction:direction+m.name,m.color,12);
            this.pins.push({...m,x,y,w,h});
        }
    }
    draw(s,now,e,r){
        if(!this.tile)return;
        this.advance(now);
        if(this.dirty)this.backdrop();
        const c=this.c;
        c.save();c.setTransform(1,0,0,1,0,0);
        c.drawImage(this.base,0,0);c.restore();
        c.lineJoin='round';c.lineCap='round';
        const light=(Math.sin(now*.0046)+1)*.5;
        if(!s.still)this.markings(s,light);
        this.bodies(s,e,r,now,light);this.effect(e,r);
        if(s.busy)this.pins=[];
        else this.pinsAt(s);
    }
    dispose(keepCanvas=false){
        this.figures.clear();
        this.base.width=this.base.height=1;
        if(!keepCanvas)this.canvas.width=this.canvas.height=1;
        this.map?.dispose?.();
    }
}
