import {Scene,townLight} from '../roam/scene.mjs';
import {prepareShadows} from '../art/cast.mjs';
import {at,copy,clamp,near,distance} from '../roam/terrain.mjs';
import {facade} from './houses.mjs';
import {gateway,frontage} from './frontages.mjs';
import {desertWagon} from './caravan.mjs';
import {wildPiece} from './wild-country.mjs';
import {jadePiece} from './jade-carving.mjs';
import {jadeMap} from './jade-map.mjs';
import {chamber,furnish} from './chambers.mjs';
import {avenues} from './avenues.mjs';
import {passers} from './passers.mjs';
import {planter} from './court.mjs';
import {streets} from './streets.mjs';

const tau=Math.PI*2;
// Reuse the same painted doors after a conversation or visit inside.
// Only the current town's signal owns these canvases. No idle work.
const streetsOnHold=new WeakMap();
function releaseStreet({target}){
    const street=streetsOnHold.get(target);
    if(street)for(const v of street.images.values())v.img.width=1;
    if(street?.panels)for(const p of street.panels.values())p.width=1;
    streetsOnHold.delete(target);
}
const sizeOf={jadeDoor:2.09,ironSand:.76,windRock:.72,windGap:1.12,jadeBed:.69,jadeSteps:.65,camelDisc:.85,camelTable:.85,ripple:.24,gatehouse:1.51,imperial:2.16,mansion:2.15,camp:1.23,pagoda:4.01,platform:1.38,willow:1.32,pavilion:1.23,arch:2.09,royalArch:2.12,moon:.97,parapet:.77,screenwall:.62,vermillion:.8,gate:1.18,stall:1,well:.68,house:1.63,hall:1.63,shop:1.63,tree:1.38,pine:1.4,
    basket:.39,bench:.31,crock:.44,jar:.49,sack:.46,bush:.41,flowers:.32,stone:.28,
    speaker:1.02,marker:.74,sign:.74,kiosk:1.15,dock:1.1,boulder:.68,altar:.49,scroll:.39,table:.54,threshold:.07};
// The only persistent ground mark is the player's explicit destination.
// Keep it in the same plane as the path and below all people and props.
function destination(c,p,t){
    c.save();c.translate(p.x,p.y);c.scale(1,.49);
    c.beginPath();c.arc(0,0,t*.129,0,tau);
    c.strokeStyle='#211e1777';c.lineWidth=4;c.stroke();
    c.strokeStyle='#ffdda6c5';c.lineWidth=1.9;c.stroke();
    c.fillStyle='#ffdb8f48';c.fill();c.restore();
}
function shimmer(c,p,t,k){
    c.save();
    c.lineCap='round';c.lineWidth=1.4;
    for(let i=0;i<6;i++){
        const u=(k*.34+i*.265)%1;
        const x=p.x+t*(Math.sin(i*37)*.69+u*.12),y=p.y+t*(Math.sin(i*73)*.41+u*.02);
        c.strokeStyle='rgba(237,237,179,'+(.49*Math.sin(Math.PI*u))+')';
        c.beginPath();c.moveTo(x,y);c.lineTo(x+t*(.094+u*.11),y-1);c.stroke();
    }
    c.restore();
}
// Bounds before the first paint must cover the same eaves as the cached
// sprite. Otherwise a tall tower pops into view well after its roof is on screen.
const tower={w:518,h:654,foot:542},entryRoof={w:462,foot:309};
const jadeGate={w:510,foot:335},gap={w:346,foot:193},slab={w:321,foot:139};
const plainGate=Symbol('town gate');
// A one-storey home and a tall mansion can share an arch type. Sample a
// single centre column once, then keep the seal on the painted roof at any zoom.
function roofHeight({img,h,foot}){
    const pixels=img.getContext('2d').getImageData(img.width>>1,0,1,img.height).data;
    for(let y=0;y<img.height;y++)if(pixels[y*4+3]>128)return (foot-y*h/img.height)*.8;
    return foot*.6;
}
function framePiece(item,town,biome){
    const q=item.p,arch=q.arch||q.kind;
    if(arch==='jadeDoor')item.bounds=jadeGate;
    else if(arch==='windGap')item.bounds=gap;
    else if(arch==='jadeSteps'||arch==='jadeBed')item.bounds=slab;
    else if(q.house&&frontage(q,biome,town)==='palace')item.bounds=tower;
    else if(arch==='gatehouse'||arch==='festoon')item.bounds=entryRoof;
    if(arch!=='arch'&&arch!=='royalArch')return;
    const design=gateway(q,town)||q.design;
    if(design==='gate'||design==='sideGate'||design==='palaceGate')item.bounds=tower;
    // Only the blank decorative towers can share their drawing. Name plates,
    // map targets and flag variants keep their own artwork and hit masks.
    if(design==='gate'&&q.design==='gate'&&q.decoration&&item.tag==='prop'&&!q.key&&!q.name&&!q.flag&&!q.berth){
        item.commonGate=true;item.reflected=!!q.flip;
    }
}

export class TownView extends Scene {
    constructor(canvas,g,art){
        const urban=!!g.world.city,visit=urban&&g.ctx.signal;
        const held=visit&&streetsOnHold.get(visit);
        // Reuse paving only when returning from a room to the very same
        // street object. Story progress can produce a different layout.
        const panels=held?.world===g.world?held.panels:undefined;
        if(held?.panels&&!panels)for(const p of held.panels.values())p.width=1;
        super(canvas,g,g.world.jade?{...art,createMap:()=>jadeMap(g.world)}:urban||g.world.interior?
            {...art,createMap:()=>urban?avenues(g.world,panels):chamber(g.world)}:art);
        prepareShadows(this.c);
        this.raster=urban||g.world.jade?null:streets(g.world);
        this.visit=visit;
        this.cache=held?.id===g.place.id?held.images:new Map();
        if(held)streetsOnHold.delete(this.visit);
        this.travellers=passers();
        this.static=g.world.props.map(p=>({p,depth:p.x+p.y+(p.house?.63:p.over?.32:0),tag:'prop'}));
        for(const {boat,berth}of g.world.pools)this.static.push({p:{...boat,kind:'skiff',seed:berth.seed||0,float:true,berth},depth:boat.x+boat.y,tag:'prop'});
        for(const p of g.sites){
            if(p.alias)continue;
            this.static.push({p,depth:p.x+p.y+(p.house||p.large?.63:.1),tag:'stop'});
            if(p.person)this.static.push({p:p.person,depth:Math.max(p.x+p.y+.69,p.person.x+p.person.y),host:p,tag:'host'});
            for(const actor of p.company||[]){
                this.static.push({p:actor,depth:Math.max(p.x+p.y+.14,actor.x+actor.y),host:p,tag:'host'});
            }
        }
        for(const item of this.static)framePiece(item,g.place.id,g.world.kind);
        this.static.sort((a,b)=>a.depth-b.depth||a.p.x-b.p.x);
        this.speakers=this.static.filter(a=>a.p.kind==='speaker');
        // The actor's location is determined by story progress before entering town.
        this.objects.length=0;
        this.warmCast=!g.world.room;
        this.hitMasks=new WeakMap();
        this.paintLight=this.makeLight();
    }
    resize(){
        // Assigning canvas.width clears it even for an unchanged size.
        // ResizeObserver fires immediately after this view is constructed.
        const rect=this.canvas.getBoundingClientRect(),density=devicePixelRatio||1;
        if(!rect.width||!rect.height)return false;
        if(this.size?.x===rect.width&&this.size.y===rect.height&&this.density===density)return false;
        this.density=density;
        super.resize();
        if(!this.size)return false;
        const {x:w,y:h}=this.size;
        const room=this.g.world.room;
        this.light=townLight(this.canvas.ownerDocument,w,h);
        this.unit=this.portrait?clamp(w*(room?.26:.219),71,150):
            clamp(Math.min(w*(room?.113:.085),h*(room?.196:.134)),66,172);
        this.tile=this.unit*this.zoom;
        this.anchor=at(w*.5,h*(this.portrait?.545:room?.607:.605));
        return true;
    }
    makeLight(){
        const g=this.g;
        if(g.world.jade)return ['#d5f8ec14','#12373d05'];
        if(g.world.room)return ['#ffbb681b','#6b322700'];
        if(['snow','peak'].includes(g.world.kind))return ['#e1f5ff25','#4f6a9000'];
        if(['river','woods','grass'].includes(g.world.kind))return ['#ffe4ab21','#3f796600'];
        return ['#ffcf9224','#72211600'];
    }
    refocus(){
        const {x,y}=this.pan,span=Math.hypot(x,y);
        if(this.reduced||span<1){
            this.returning=null;
            super.refocus();return;
        }
        // Keep the picked world destination fixed. Only the screen offset
        // returns to zero, with a gentle start and stop independent of fps.
        if(!this.returning)this.returning={x,y,time:0,span:clamp(.17+.086*Math.sqrt(span/this.tile),.2,.56)};
    }
    drag(dx,dy,initial){
        this.returning=null;
        if(this.g.world.city){
            const x=(initial.x+dx)/this.tile,y=(initial.y+dy)/this.tile,b=this.g.world;
            const u=this.center.x-clamp(this.center.x-x-2*y,2,b.cols-3);
            const v=this.center.y-clamp(this.center.y+x-2*y,2,b.rows-3);
            this.pan.x=(u-v)*.5*this.tile;this.pan.y=(u+v)*.25*this.tile;return;
        }
        const m=(this.g.world.cols-1)*.5,s=Math.max(0,m-1.2);
        const b=this.screen(at(m,m)),t=this.tile;
        const x=this.pan.x+this.anchor.x-b.x,y=this.pan.y+this.anchor.y-b.y;
        this.pan.x=clamp(initial.x+dx,x-s*t,x+s*t);
        this.pan.y=clamp(initial.y+dy,y-s*t*.5,y+s*t*.5);
    }
    pick(x,y){
        const feet=this.screen(this.g.hero);
        const body=distance(at((x-feet.x)/.22,(y-feet.y+this.tile*.38)/.41),at(0,0))<this.tile;
        for(let j=this.hits.length-1;!body&&j>=0;j--){
            const h=this.hits[j];
            if(h.q.inactive)continue;
            if(x<h.left||x>h.left+h.w||y<h.top||y>h.top+h.h)continue;
            if(h.art){
                const u=Math.floor((x-h.left)/h.w*h.art.width),v=Math.floor((y-h.top)/h.h*h.art.height);
                // Read an immutable façade only once. Repeated single-pixel
                // reads on pointermove otherwise stall the GPU command queue.
                let mask=this.hitMasks.get(h.art);
                if(!mask){
                    const {width,height}=h.art;
                    const rgba=h.art.getContext('2d').getImageData(0,0,width,height).data;
                    mask=new Uint8Array(width*height);
                    for(let j=0;j<mask.length;j++)mask[j]=rgba[j*4+3];
                    this.hitMasks.set(h.art,mask);
                }
                if(u>=h.art.width||v>=h.art.height||mask[u+v*h.art.width]<96)continue;
            }
            return {q:h.q};
        }
        // A visible front step can lie entirely below its roof sprite.
        // Resolve it after opaque façades so it cannot pierce another house.
        if(!body)for(const {q,door}of this.labels){
            if(!q.entry||q.alias)continue;
            if(Math.hypot(x-door.x,2*(y-door.y))<this.tile*.253)return {q};
        }
        return {world:this.world(at(x,y))};
    }
    floor(c){
        const g=this.g,k=this.tile/128;
        const p=this.screen(at(0,0));
        this.map.draw(c,p.x,p.y,k);
        if(this.raster){
            const {pic,w,h}=this.raster;
            c.drawImage(pic,p.x-w*k*.5,p.y-128*k,w*k,h*k);
        }
        if(!this.reduced)for(const {boat}of g.world.pools)shimmer(c,this.screen(boat),this.tile,g.now);
        if(this.capturing)return;
        if(this.cursor&&!g.path.length&&!g.open)destination(c,this.screen(this.cursor),this.tile);
        if(g.guide.length)this.line(c,g.guide,'#fff1ab');
        if(g.path.length){
            this.line(c,[g.hero,...g.path],'#ffe8aa',.82);
            destination(c,this.screen(g.path.at(-1)),this.tile);
        }
    }
    drawPiece(c,item,feet){
        const q=item.p,p=this.screen(q),g=this.g,t=this.tile;
        if(q.float&&!this.reduced){
            p.x+=Math.sin(q.seed+g.now*.53)*6;
            p.y+=Math.cos(q.seed*.3+g.now*1.27)*1.82;
        }
        const bounds=item.sprite||item.bounds;
        const hh=bounds?.foot??(q.arch==='pagoda'?540:q.house||q.large||q.over?379:213),ww=bounds?.w??(q.house||q.large||q.over?467:250);
        const unit=t/128;
        // Gate canvases end 112 art pixels below the anchor. The general
        // 136-pixel padding can queue two expensive roofs in the same tick
        // while one is still offscreen. Leave a small antialiasing margin.
        const below=item.bounds===tower?tower.h-tower.foot+2:136;
        if(p.x+ww*unit*.53<0||p.y+unit*below<0||p.x-ww*unit*.53>this.size.x||p.y-hh*unit>this.size.y)return;
        if(item.tag==='actor'){
            const moving=g.now-q.lastMove<.107&&!(this.capturing&&q===g.hero);
            const id=q.id;
            const frame=Math.floor(moving?q.phase*2.74:g.now*1.18)%4;
            const hero=q===g.hero;
            let alpha=hero?1:clamp((distance(q,g.hero)-.13)*1.95,.55,1);
            if(!hero&&Number.isInteger(q.style)){
                // Walkers step aside on the street itself. Only the still
                // used for dialogue omits extras near the composition.
                if(this.capturing){
                    const gap=a=>Math.max(Math.abs(p.x-a.x)/t/.65,Math.abs(p.y-a.y)/t/.84);
                    if(gap(feet)<1.4||g.natural&&this.ensemble.some(a=>gap(a)<1.4))return;
                }
                this.travellers.draw(c,p,q,moving?frame:0,t,1);
                return;
            }
            this.art.drawActor(c,p.x,p.y,{id,dir:q.dir,pose:moving?'walk':'idle',frame,scale:hero?1.05:.85,alpha},t);
            return;
        }
        if(this.capturing&&q.kind==='threshold')return;
        if(item.sprite===undefined&&item.commonGate){
            if(!this.cache.has(plainGate))this.cache.set(plainGate,facade({...q,flip:false},g.world.kind,g.place.id));
            item.sprite=this.cache.get(plainGate);
        }
        if(item.sprite===undefined){
            const varied=q.house||q.kind==='stall'||q.kind==='maskstall';
            const id=q.key||[q.arch||q.kind,q.design||gateway(q,g.place.id),!!q.flip,!!q.flag,(q.seed>>>0)%(varied?9:3)].join('/');
            // A completed chapter can change the building or its sign.
            const key=this.visit&&q.key?JSON.stringify([id,q.kind,q.arch,q.design,q.flip,q.house,q.large,
                q.seed,q.name,q.role,q.tint,q.flag,q.stop?.biome,q.key==='157.3'&&q.stop?.status==='done']):id;
            if(!this.cache.has(key)){
                const wagon=q.kind==='cart'&&g.place.id==='anxi';
                const variation=(q.seed>>>0)%3;
                const cart=wagon&&(q.key==='152.1'||variation!==2)?
                    desertWagon(q.key==='152.1',variation):null;
                this.cache.set(key,cart||(g.world.jade&&jadePiece(q))||wildPiece(q)||facade(q,g.world.kind,g.place.id)||furnish(q));
            }
            item.sprite=this.cache.get(key);
        }
        const building=!!item.sprite;
        let alpha=1;
        const front=item.depth>g.hero.x+g.hero.y;
        if(front&&item.sprite?.occlusion){
            alpha=1-.81*item.sprite.occlusion((item.reflected?p.x-feet.x:feet.x-p.x)/unit,(feet.y-p.y)/unit);
        }else if(front&&q.kind!=='speaker'){
            const r=q.house||q.large||q.over?1.42:building?.68:.464;
            const v=sizeOf[q.arch]||(q.house?1.87:sizeOf[q.kind]||1.35);
            const gap=Math.max(Math.abs(p.x-feet.x)/t/r,(p.y-feet.y)/t/v);
            if(gap<1.2)alpha=.19+.81*clamp((gap-.68)/.52,0,1);
        }
        const feature=item.tag==='stop'&&!q.inactive;
        if(building){
            const {img,w,h,foot}=item.sprite;
            const rect={left:p.x-w*unit*.5,top:p.y-foot*unit,w:w*unit,h:h*unit};
            c.save();c.globalAlpha=alpha;
            if(item.reflected){c.translate(2*p.x,0);c.scale(-1,1)}
            c.drawImage(img,rect.left,rect.top,rect.w,rect.h);c.restore();
            if((feature||q.berth)&&alpha>.27)this.hits.push({...rect,art:img,q:q.berth||q,hull:!!q.berth});
        }else{
            const scale=q.scale||1;
            if(!g.world.room&&!g.world.city&&['city','temple'].includes(g.world.kind)&&['tree','pine','bamboo','plum','bush','flowers'].includes(q.kind)){
                const u=t*(q.kind==='flowers'||q.kind==='bush'?.17:.27);
                c.save();c.translate(p.x,p.y);c.globalAlpha=alpha;
                c.beginPath();c.ellipse(0,0,u,u*.41,0,0,tau);
                c.fillStyle='#503c25';c.fill();
                c.strokeStyle='#3c382f';c.lineWidth=5.2;c.stroke();
                c.strokeStyle='#ab997e';c.lineWidth=2.8;c.stroke();
                c.restore();
            }
            if(q.kind==='threshold'){
                const x=p.x,y=p.y,k=t/128;
                c.save();c.translate(x,y);c.scale(k,k);
                c.beginPath();c.moveTo(-38,-6);c.lineTo(38,-6);c.lineTo(0,18);c.closePath();
                c.fillStyle='#3a281e9f';c.fill();
                for(let j=-5;j<=4;j+=9){
                    c.beginPath();c.moveTo(-17,j);c.lineTo(0,j+8);c.lineTo(17,j);
                    c.strokeStyle='#382317';c.lineWidth=4;c.stroke();
                    c.strokeStyle='#f9d582';c.lineWidth=2.5;c.stroke();
                }
                c.restore();
            }else if(q.kind==='speaker'){
                const who=item.host||q;
                const dir=q.towards||(g.natural&&g.atDoor(who)?[g.hero.x-q.x,g.hero.y-q.y]:q.dir||[1,.5]);
                // The companions are not solid. A manually steered hero can
                // pass them without being obscured or forced off the route.
                if(item.host&&p.y>feet.y){
                    const gap=Math.max(Math.abs(p.x-feet.x)/t/.35,(p.y-feet.y)/t/.8);
                    alpha=clamp(gap+.1,.18,1);
                }
                this.art.drawActor(c,p.x,p.y,{id:q.face,pose:'idle',dir,alpha,scale:.97},t);
            }else{
                // A person already anchors the interaction. A generic
                // engraved marker behind them can resemble a gravestone.
                const clearing=g.natural&&q.kind==='marker'&&!q.arch&&(q.person||q.stop?.key.startsWith('149.'));
                const kind=clearing?(g.world.kind==='grass'?'flowers':'stone'):
                    ({shelf:'books',lampstand:'lantern',jar:'urn'})[q.kind]||q.arch||q.kind;
                this.art.drawProp(c,p.x,p.y,{kind,seed:q.seed,biome:g.world.kind,
                    frame:g.now*7,scale,alpha},t);
                if(g.world.interior?.theme==='swordhall'&&(kind==='pine'||kind==='bamboo'))planter(c,p.x,p.y,t,alpha);
            }
            if(feature||item.host&&alpha>.2){
                const r=Math.max(21,t*(q.kind==='speaker'?.23:.31)),h=Math.max(41,t*(sizeOf[q.kind]||.75));
                this.hits.push({q:item.host||q,left:p.x-r,top:p.y-h-2,w:2*r,h:h+7,person:!!item.host});
            }
        }
        if(feature){
            const door=this.screen(q.entry||q);
            const roof=q.story&&building?p.y-(item.roof??=roofHeight(item.sprite))*unit:null;
            this.labels.push({q,p,door,roof,top:p.y-t*(sizeOf[q.arch]||(q.house?1.64:sizeOf[q.kind]||.8))-9});
        }
    }
    draw(dt){
        if(!this.size)return;
        const c=this.c,g=this.g;
        const {x:w,y:h}=this.size;
        this.center=near(this.center,g.hero,this.reduced?1:1-Math.exp(-dt*(g.speed===2?23:17.4)));
        if(distance(this.center,g.hero)<.0008)this.center=copy(g.hero);
        const a=this.returning;
        if(a){
            const t=clamp((a.time+=dt)/a.span,0,1),k=1-t*t*(3-2*t);
            this.pan.x=a.x*k;this.pan.y=a.y*k;
            if(t===1)this.returning=null;
        }
        const feet=this.screen(g.hero);
        this.labels=[];this.hits=[];
        this.ensemble=this.speakers.map(a=>this.screen(a.p));
        c.setTransform(this.ratio,0,0,this.ratio,0,0);
        if(this.warmCast){
            // Load one pose per sheet below the opaque street. Otherwise a
            // newly visible resident stalls the first step into their lane.
            if(g.hero.id===0)this.art.drawActor(c,feet.x,feet.y,{id:0,dir:g.hero.dir,pose:'walk',frame:0,scale:1.05},this.tile);
            const seen=new Set();
            for(const q of g.people)if(!seen.has(q.style)){
                seen.add(q.style);
                this.travellers.draw(c,feet,q,0,this.tile,1);
            }
            this.warmCast=false;
        }
        c.fillStyle='#313f37';c.fillRect(0,0,w,h);this.floor(c);
        const cast=[...g.people,g.hero].map(p=>({p,tag:'actor',depth:p.x+p.y}));
        cast.sort((a,b)=>a.depth-b.depth||(a.p===g.hero?1:-1));
        let i=0;
        const before=d=>{
            while(i<cast.length&&cast[i].depth<d)this.drawPiece(c,cast[i++],feet);
        };
        for(const q of this.static){before(q.depth);this.drawPiece(c,q,feet)}
        before(Infinity);
        const sun=c.createLinearGradient(0,0,w*.78,h*.64);
        sun.addColorStop(0,this.paintLight[0]);sun.addColorStop(1,this.paintLight[1]);
        c.fillStyle=sun;c.fillRect(0,0,w,h);
        if(g.world.interior){
            if(!g.world.interior.light){c.fillStyle=g.world.interior.ashes?'#4639471f':'#10214297';c.fillRect(0,0,w,h)}
            for(const q of g.world.props){
                if(!['hearth','brazier','lantern'].includes(q.kind))continue;
                const a=this.screen(q),flame=q.kind!=='lantern';
                if(!flame&&!g.world.interior.light)continue;
                const range=this.tile*(flame?1.34:.83),y=a.y-this.tile*(flame?.21:.57);
                // Lamp positions drift with the camera. Keep the light ramp
                // on this room's canvas and stamp it at the current radius.
                const key=flame?'fireLight':'lampLight';
                if(!this[key]){
                    const img=this[key]=this.canvas.ownerDocument.createElement('canvas');
                    img.width=img.height=384;
                    const stamp=img.getContext('2d',{willReadFrequently:true});
                    const grad=stamp.createRadialGradient(192,192,0,192,192,192);
                    grad.addColorStop(0,flame?'#ffa42c5a':'#ffc04933');grad.addColorStop(1,'#ff9b1900');
                    stamp.fillStyle=grad;stamp.fillRect(0,0,384,384);
                }
                c.drawImage(this[key],a.x-range,y-range,2*range,2*range);
                if(flame&&!this.reduced){
                    for(let j=0;j<5;j++){
                        const r=(g.now*.71+j*.198)%1;
                        c.globalAlpha=Math.sin(r*Math.PI);
                        c.fillStyle='#ffcd58';c.fillRect(a.x+Math.sin(r*7+j)*8,y-r*this.tile*.57,2,2);
                    }
                    c.globalAlpha=1;
                }
            }
        }
        this.overlay(c,false,this.light);
    }
    snapshot(){
        // The HUD lives outside the scene. Suppress all in-world input
        // hints, face the contact and freeze the hero in the idle pose.
        this.capturing=true;
        // An interaction can complete on the very first frame of a return.
        // The dialogue still must contain both the hero and their contact.
        if(this.returning){this.returning=null;super.refocus()}
        try{
            this.draw(0);
            const frame=document.createElement('canvas');
            frame.width=this.canvas.width;frame.height=this.canvas.height;
            frame.getContext('2d',{alpha:false}).drawImage(this.canvas,0,0);
            return frame;
        }finally{this.capturing=false}
    }
    clear(){
        const retain=this.visit&&!this.visit.aborted&&
            (this.g.world.room||['notes','visit'].includes(this.g.result?.status));
        let pixels=8*1024*1024; // At most 32 MiB of existing RGBA surfaces between visits.
        const panels=retain&&this.g.world.room?this.map.takeVisible?.(pixels):null;
        if(panels)for(const p of panels.values())pixels-=p.width*p.height;
        // A walk can pass dozens of roofs before reaching the door.
        // Keep the large façades in the last street view ahead of small
        // repeatable props and sprites left several blocks behind.
        let order=this.cache;
        if(panels?.size){
            const visible=new Set(),scale=this.tile/128;
            for(const {p,sprite:s} of this.static)if(s){
                const {x,y}=this.screen(p);
                if(x+s.w*scale*.53>=0&&x-s.w*scale*.53<=this.size.x&&
                    y+scale*136>=0&&y-s.foot*scale<=this.size.y)visible.add(s);
            }
            const rank=v=>visible.has(v)?v.w:0;
            order=[...this.cache].sort((a,b)=>rank(b[1])-rank(a[1]));
        }
        for(const [key,v]of order){
            if(retain&&v&&v.img.width*v.img.height<=pixels){
                pixels-=v.img.width*v.img.height;continue;
            }
            if(v)v.img.width=1;
            this.cache.delete(key);
        }
        if(this.cache.size||panels?.size){
            streetsOnHold.set(this.visit,{id:this.g.place.id,images:this.cache,
                panels,world:panels?.size?this.g.street:null});
            this.visit.addEventListener('abort',releaseStreet,{once:true});
        }
        if(this.raster)this.raster.pic.width=1;
        this.raster=null;
        this.travellers.clear();super.clear();
    }
}
