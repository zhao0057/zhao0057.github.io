import {at,copy,clamp,project,inverse,norm,distance,random,near} from './terrain.mjs';
import {sign,inkFigure} from './signs.mjs';
import {stageMap} from './scenery.mjs';
import {clearView} from './attention.mjs';

const tau=Math.PI*2;
const ambient={
    grass:['#f7d685','#ffe3b1'],woods:['#d4e898','#ffdb99'],river:['#ddeecf','#a7e4eb'],
    desert:['#fdd893','#f4ac6b'],snow:['#ffffff','#d9f3f9'],peak:['#d1e7ed','#e4eedc'],
    cave:['#feba65','#f9e3ae'],ship:['#f3deab','#efcf91'],court:['#ffd483','#fdf5c5'],
    city:['#ffcb81','#f0aa78'],temple:['#f3b681','#fff0cd'],inn:['#f7bc77','#ffb47b']
};
const height={tree:1.46,pine:1.44,bamboo:1.15,books:.94,rock:.42,table:.6,urn:.51,crate:.52,lantern:.82,flag:.9,stool:.35,
    marker:.72,sign:.72,clue:.34,gate:.41,stone:.29,bush:.28,flowers:.21,barrel:.47,track:.03};
const sizeOf=kind=>height[kind]||.68;
function circle(c,x,y,r,paint,squash=1){
    c.beginPath();c.ellipse(x,y,r,r*squash,0,0,tau);c.fillStyle=paint;c.fill();
}
function ring(c,p,r,color,squash=.48,width=1.35){
    c.beginPath();c.ellipse(p.x,p.y,r,r*squash,0,0,tau);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function glow(c,p,r,rgb,alpha=.52,squash=1){
    c.save();c.translate(p.x,p.y);c.scale(1,squash);
    const a=c.createRadialGradient(0,0,r*.05,0,0,r);
    a.addColorStop(0,'rgba('+rgb+','+alpha+')');a.addColorStop(.5,'rgba('+rgb+','+alpha*.33+')');a.addColorStop(1,'rgba('+rgb+',0)');
    circle(c,0,0,r,a);c.restore();
}
function vignette(c,w,h){
    const v=c.createRadialGradient(w*.5,h*.49,Math.min(w,h)*.22,w*.5,h*.49,Math.hypot(w,h)*.516);
    v.addColorStop(0,'rgba(14,22,18,0)');v.addColorStop(.6,'rgba(12,21,19,.018)');v.addColorStop(1,'rgba(10,20,17,.235)');
    c.fillStyle=v;c.fillRect(0,0,w,h);
}
// Only the slow-changing radial ramps are cached. Positions, radius and
// brightness of the individual motes still use the live simulation clock.
export function townLight(doc,w,h){
    const mote=doc.createElement('canvas'),rim=doc.createElement('canvas');
    mote.width=mote.height=48;
    glow(mote.getContext('2d',{willReadFrequently:true}),at(24,24),22.5,'255,213,121',.58);
    const scale=480/Math.max(w,h);
    rim.width=Math.ceil(w*scale);rim.height=Math.ceil(h*scale);
    const c=rim.getContext('2d',{willReadFrequently:true});
    c.scale(rim.width/w,rim.height/h);
    vignette(c,w,h);
    return {mote,rim};
}
function diamond(c,p,w,h,fill,stroke){
    c.beginPath();c.moveTo(p.x,p.y-h);c.lineTo(p.x+w,p.y);c.lineTo(p.x,p.y+h);c.lineTo(p.x-w,p.y);c.closePath();
    c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=1.25;c.stroke();
}
function inView(p,w,h,t){return p.x>-t&&p.y>-t&&p.x<w+t&&p.y<h+2*t}
function track(c,p,q,s,a){
    c.save();c.translate(p.x,p.y);c.rotate(q.angle+Math.PI/2);c.scale(s,s);
    c.lineCap=c.lineJoin='round';
    for(const d of [-4,3]){
        c.beginPath();c.moveTo(-8,d+3);c.lineTo(0,d-3);c.lineTo(8,d+3);
        c.strokeStyle='#46331cc4';c.lineWidth=5;c.stroke();
        c.strokeStyle=a?'#fff3b4':'#ebc475';c.lineWidth=2.65;c.stroke();
    }
    c.restore();
}
function particleField(seed){
    const r=random(seed^33039);
    return Array.from({length:74},()=>[r(),r(),r(),r(),r()]);
}

export class Scene {
    constructor(canvas,game,art){
        this.c=canvas.getContext('2d',{alpha:false});
        this.canvas=canvas;this.g=game;
        this.art=art;
        this.center=copy(game.hero);this.pan=at(0,0);
        this.zoom=game.ctx?.lens?.(false)?.zoom??1;
        const w=game.world;
        this.map=w.venue?stageMap(w,game,art):art.createMap(game.spec,{cols:w.cols,rows:w.rows,tile:128,obstacles:w.props});
        this.effects=particleField(game.spec.seed);
        this.biome=game.spec.biome;
        this.labels=[];this.hits=[];
        this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.objects=w.props.map(q=>({p:q,key:q.x+q.y,type:'prop',opt:{kind:q.kind,seed:q.seed,biome:this.biome}}));
        if(!game.fieldVisit){
            for(const q of game.sites)this.objects.push({p:q,key:q.x+q.y,type:'site'});
            this.objects.push({p:game.goal,key:game.goal.x+game.goal.y,type:'gate'});
        }
        this.objects.sort((a,b)=>a.key-b.key||a.p.x-b.p.x);
        this.resize();
    }
    resize(){
        const {width:w,height:h}=this.canvas.getBoundingClientRect();
        if(!w||!h)return;
        const ratio=Math.min(2.35,Math.max(1,devicePixelRatio||1),Math.sqrt(4600000/(w*h)));
        this.canvas.width=Math.round(w*ratio);
        this.canvas.height=Math.round(h*ratio);
        this.size=at(w,h);
        this.ratio=ratio;
        this.portrait=w<h*.96;
        this.unit=this.portrait?clamp(w*.283,83,141):clamp(Math.min(w*.128,h*.216),80,191);
        const venue=!this.portrait&&this.g.world.venue;
        if(venue)this.unit=clamp(Math.min(w/10.5,h/5.88)*venue.zoom,84,181);
        this.tile=this.unit*this.zoom;
        // A 320 × 568 display can contain four lines of field observations.
        // Reserve that space throughout the walk to avoid camera jumps.
        const short=this.portrait?clamp((710-h)*.22,0,36):0;
        this.anchor=at(w*.5,h*(this.portrait?.52:.57)+short);
        if(venue)this.anchor.y=h*(venue.wall==='shrine'||venue.stage==='highstand'?.682:.636);
    }
    screen(a){
        const p=project(a,this.center);
        return at(this.anchor.x+this.tile*p.x+this.pan.x,this.anchor.y+this.tile*p.y+this.pan.y);
    }
    world(p){
        const a=inverse((p.x-this.anchor.x-this.pan.x)/this.tile,(p.y-this.anchor.y-this.pan.y)/this.tile);
        return at(this.center.x+a.x,this.center.y+a.y);
    }
    drag(dx,dy,initial){
        const b=this.screen(at(7,7)),t=this.tile;
        this.pan.x=clamp(initial.x+dx,this.pan.x+this.anchor.x-b.x-t*6,this.pan.x+this.anchor.x-b.x+t*6);
        this.pan.y=clamp(initial.y+dy,this.pan.y+this.anchor.y-b.y-t*3,this.pan.y+this.anchor.y-b.y+t*3);
    }
    magnify(zoom,where=this.anchor){
        const anchor=this.world(where);
        this.zoom=clamp(zoom,.70,1.42);this.tile=this.unit*this.zoom;
        const now=this.screen(anchor);
        this.drag(where.x-now.x,where.y-now.y,this.pan);
    }
    refocus(){this.pan.x=0;this.pan.y=0}
    framed(center){
        const w=this.g.world;
        if(!w.venue||this.portrait)return center;
        // Hold the empty space beyond the floor edges out of the middle of
        // the viewport. Keep manual panning, cursor picking and zoom intact.
        const t=this.tile,p=project(center,at(0,0)),x=w.cols-2,y=w.rows-2;
        const padX=Math.min((x+y)*.108,this.anchor.x/t-.58);
        const rear=w.venue.wall?1.42:1.04;
        const lo=.25-rear+this.anchor.y/t-.64;
        const hi=(x+y+1)*.25-(this.size.y-this.anchor.y)/t+.84;
        const dx=(this.anchor.x-140)/t,dy=(this.anchor.y-225)/t;
        const u=clamp(clamp(p.x,-y/2+padX,x/2-padX),p.x-dx,p.x+dx);
        const v=clamp(clamp(p.y,Math.min(lo,hi),Math.max(lo,hi)),p.y-(this.size.y-this.anchor.y-106)/t,p.y+dy);
        return inverse(u,v);
    }
    pick(x,y){
        let hit=null,best=Infinity;
        for(const h of this.hits){
            if(x<h.x-h.w||x>h.x+h.w||y<h.y-h.h||y>h.y+h.h)continue;
            const score=(Math.abs(x-h.x)/h.w+Math.abs(y-h.y)/h.h)+(h.q.done?.35:0);
            if(score<best){hit=h.q;best=score}
        }
        return {q:hit,world:this.world(at(x,y))};
    }
    sight(c,guard){
        const p=this.screen(guard),ray=Math.atan2(guard.dir[1],guard.dir[0]),t=this.tile;
        c.save();
        const seen=guard.sees;
        const light=c.createRadialGradient(p.x,p.y,0,p.x,p.y,t*guard.far*.65);
        light.addColorStop(0,seen?'#d74235da':'#e88532a3');
        light.addColorStop(1,seen?'#de43234d':'#ffd06649');
        const edge=seen?'#ffaf8f':'#ffce75';
        const arc=[p];
        for(let i=0;i<=26;i++){
            const a=ray-guard.arc+2*guard.arc*i/26,dx=Math.cos(a),dy=Math.sin(a);
            let q=copy(guard);
            for(let r=.09;r<=guard.far+.07;r+=.1){
                const x=guard.x+r*dx,y=guard.y+r*dy;
                if(this.g.world.blocked(Math.round(x),Math.round(y)))break;
                q=at(x,y);
            }
            arc.push(this.screen(q));
        }
        c.beginPath();c.moveTo(p.x,p.y);
        for(const a of arc)c.lineTo(a.x,a.y);
        c.closePath();c.fillStyle=light;c.fill();
        c.strokeStyle='#631c1366';c.lineWidth=3.8;c.stroke();
        c.strokeStyle=edge;c.lineWidth=1.25;c.stroke();
        c.setLineDash([4,6]);ring(c,p,t*.68,seen?'#eb6f54':'#f4b662b3',.5);
        c.restore();
    }
    line(c,route,color,base=.84){
        if(route.length<2)return;
        c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha*=base;
        c.beginPath();
        for(let i=0;i<route.length;i++){
            const p=this.screen(route[i]);
            if(i===0)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);
        }
        c.strokeStyle='#28251570';c.lineWidth=3.85;c.stroke();
        c.setLineDash([2,8]);c.lineDashOffset=this.reduced?0:-this.g.now*19;c.strokeStyle=color;c.lineWidth=2.9;c.stroke();
        c.restore();
    }
    ground(c){
        const g=this.g,t=this.tile,u=this.screen(g.hero),k=this.reduced?0:Math.sin(g.now*3.1);
        if(g.fieldVisit){
            if(g.guide.length&&g.lightUntil>g.now&&!g.open)this.line(c,g.guide,'#ffdf96',Math.min(.88,g.lightUntil-g.now));
            if(g.path.length&&!g.pending&&!g.open){
                const q=this.screen(g.path.at(-1));
                ring(c,q,t*.114,'#ffdfa9c4',.5,1.8);
            }
            return;
        }
        if(g.ally){
            const lag=distance(g.ally,g.hero),danger=lag>2.4;
            const tint=danger?'#fabb63':'#acf1db';
            if(danger||g.together||g.waiting)this.line(c,[g.ally,...g.trail,g.hero],g.now-g.called<3?'#dbffc8':tint,danger?.93:.68);
            const foot=this.screen(g.ally),pulse=.244+.014*k;
            if(!danger&&g.together||g.waiting)ring(c,u,t*pulse,tint);
            ring(c,foot,t*pulse,tint);
            if(g.waiting||g.now-g.called<1.5)glow(c,foot,t*.39,'135,244,185',.57,.52);
        }
        for(const enemy of g.guards)this.sight(c,enemy);
        if(g.guide.length&&g.lightUntil>g.now)this.line(c,g.guide,'#fff7bd',Math.min(1,g.lightUntil-g.now));
        if(g.path.length&&(g.kind!=='trace'||!g.pending||g.enough)){
            this.line(c,[g.hero,...g.path],'#ffe3a0',.68);
            const p=this.screen(g.path.at(-1));
            diamond(c,p,t*.155,t*.078,'#ffdd8930','#ffe5a3');
        }
        if(g.kind==='trace'&&!g.enough){
            for(let i=g.tracked;i<Math.min(g.tracks.length,g.tracked+3);i++){
                const q=g.tracks[i],p=this.screen(q);
                const active=i===g.tracked;
                c.save();c.globalAlpha*=active?1:i===g.tracked+1?.48:.19;
                if(active){
                    glow(c,p,t*.244,'255,187,60',.68,.52);
                    ring(c,p,t*(.161+.013*k),'#fbe8b3c1');
                }
                const prev=i===g.tracked?g.hero:g.tracks[i-1];
                if(g.world.line(prev,q)){
                    const a=this.screen(prev);
                    for(let j=0;j<3;j++){
                        const k=this.reduced?(j+.45)/3:(j/3+g.now*.84)%1;
                        const dot=near(a,p,k);
                        circle(c,dot.x,dot.y,2.7*Math.sin(k*Math.PI),'#ffeaaa',.75);
                    }
                }
                track(c,p,q,clamp(t/99,.84,1.52),active);
                c.restore();
            }
        }
        this.compass=null;
        if(g.kind==='search'&&!g.enough&&!g.inline){
            const dest=g.desired();
            if(dest&&!g.visible(dest)){
                const a=project(dest,g.hero),theta=Math.atan2(a.y*2,a.x),r=Math.max(50,t*.49);
                const heat=clamp((10-distance(dest,g.hero))/7,0,1);
                const pulse=this.reduced?.5:(g.now*1.25)%1;
                const tip=at(u.x+r*Math.cos(theta),u.y+r*.5*Math.sin(theta));
                this.compass=tip;
                glow(c,tip,19+heat*22,'255,198,69',.33+.49*heat,.68);
                c.save();c.translate(u.x,u.y);c.scale(1,.5);
                c.lineCap='round';
                c.beginPath();c.arc(0,0,r,theta-.53,theta+.53);
                c.strokeStyle='#39251b99';c.lineWidth=6;c.stroke();c.strokeStyle='#ffdc83';c.lineWidth=3;c.stroke();
                c.beginPath();c.arc(0,0,r+t*(.07+pulse*.23),theta-.28,theta+.28);
                c.strokeStyle='#fff1b0';c.globalAlpha*=1-pulse;c.lineWidth=2.6;c.stroke();
                c.rotate(theta);c.globalAlpha=1;
                diamond(c,at(r,0),12,9,'#fff4cf','#61451b');diamond(c,at(r,0),5,4,'#a55216','#ac801c');c.restore();
            }
        }
        for(const q of g.markers){
            if(q.role==='track'||q.done)continue;
            const p=this.screen(q);
            const active=q===g.pending||q===g.closest();
            glow(c,p,t*(active?.58:.42),'255,208,97',.45,.52);
            ring(c,p,t*(.31+.01*k),active?'#fff0bd':'#f8d696c4',.49,active?2.1:1.05);
        }
        if(g.hidden||g.crouch)ring(c,u,t*.247,g.hidden?'#b7ffc3':'#b7e0e6',.53);
    }
    object(c,item,actor){
        const g=this.g,t=this.tile,q=item.p,p=this.screen(q);
        if(!inView(p,this.size.x,this.size.y,t*(this.map.piece?3.6:1.53)))return;
        if(item.type==='prop'&&this.map.piece){this.map.piece(c,q,p,t,this);return}
        if(item.type==='actor'){
            const walking=!g.open&&!g.result&&g.now-q.lastMove<.105;
            const frame=walking?Math.floor(q.phase*2.6):Math.floor(g.now*2);
            if(q.id===null)inkFigure(c,p,t,q,item.guard,walking,this.reduced?0:g.now);
            else this.art.drawActor(c,p.x,p.y,{id:q.id,dir:q.dir,pose:walking?'walk':'idle',
                frame:frame%4,scale:q===g.hero?1.04:q===g.ally?.91:.96},t);
            if(item.guard){
                c.save();
                const sym=at(p.x,p.y-t*.94-12);
                glow(c,sym,17,'255,126,51',q.sees?.99:.55);
                diamond(c,sym,6,9,q.sees?'#b73324':'#723e2c','#ffcc89');
                if(q.sees){
                    c.fillStyle='#fff0cc';c.font='bold 13px serif';c.textAlign='center';c.fillText('!',sym.x,sym.y+4);
                }else circle(c,sym.x,sym.y,1.85,'#ffe393');
                c.restore();
            }
            return;
        }
        const feature=item.type==='site'||item.type==='gate';
        if(feature&&(!g.visible(q)||q.done))return;
        const kind=q.kind;
        let alpha=1;
        const front=p.y>actor.y+1;
        if(front&&p.y-actor.y<t*(sizeOf(kind)+.2)&&Math.abs(p.x-actor.x)<t*.56){
            alpha=.23+.77*clamp((Math.abs(p.x-actor.x)/t-.17)/.39,0,1);
        }
        if(!g.fieldVisit&&!feature&&front&&alpha>.3){
            for(const v of g.markers){
                const foot=this.screen(v);
                if(p.y>foot.y&&p.y-foot.y<t*sizeOf(kind)&&Math.abs(foot.x-p.x)<t*.35)alpha=Math.min(alpha,.39);
            }
        }
        if(feature)sign(c,q,p,t,this.reduced?0:g.now,alpha,q===g.desired());
        else this.art.drawProp(c,p.x,p.y,{...item.opt,alpha},t);
    }
    paintParticles(c,light){
        if(this.reduced)return;
        const theme=ambient[this.biome]||ambient.grass;
        const t=this.g.now,w=this.size.x,h=this.size.y;
        const snow=this.biome==='snow',wind=this.biome==='desert',float=this.biome==='cave'||this.biome==='inn';
        const mod=n=>(n%1+1)%1;
        c.save();
        for(const [x,y,a,b,d] of this.effects){
            const sx=mod(x+t*(.008+wind*.083)+.02*Math.cos(t*.85+b*68)-this.center.x*.017+this.pan.x/w*.1)*w;
            const sy=mod(y+(snow?.088:float?-.021:.015)*t*(a+.57)-this.center.y*.014+this.pan.y/h*.1)*h;
            const brightness=Math.pow(.5+.5*Math.sin(t*(.92+a)+b*68),2);
            c.globalAlpha=(snow?.78:.56)*(brightness*.8+.2);
            const r=snow?1.25+d*1.75:d*1.65+.42;
            if(!snow&&brightness>.7&&a>.44){
                if(light)c.drawImage(light.mote,sx-8,sy-8,16,16);
                else glow(c,at(sx,sy),7.5,'255,213,121',.58);
            }
            circle(c,sx,sy,r*(wind?2.1:1),theme[d>.4?1:0],wind?.36:1);
        }
        c.restore();
    }
    overlay(c,clean=false,light=null){
        const g=this.g,t=this.tile;
        if(g.aware>.015){
            const hero=this.screen(g.hero);
            const r=t*.295;
            const angle=tau*g.aware;
            c.save();c.translate(hero.x,hero.y);c.scale(1,.5);
            c.lineCap='round';c.beginPath();c.arc(0,0,r,0,tau);
            c.lineWidth=6;c.strokeStyle='#40151cb5';c.stroke();
            c.beginPath();c.arc(0,0,r,-tau*.25,-tau*.25+angle);
            c.lineWidth=4;c.strokeStyle=g.aware>.57?'#ff6644':'#ffbe69';c.stroke();
            c.restore();
        }
        if(!clean&&!g.fieldVisit)for(const a of g.sparks){
            const u=(g.now-a.at)/(a.style==='scan'?1.08:.72);
            if(u>=1)continue;
            const p=this.screen(a);
            c.save();c.globalAlpha*=Math.pow(1-u,1.3);
            const scan=a.style==='scan',alarm=a.style==='alarm';
            const r=t*(.08+(scan?2.35:.49)*u);
            ring(c,p,r,alarm?'#ff8866':'#ffebaf',.5,2.2);
            if(scan)ring(c,p,r*.87,'#fff5c6',.5,1);
            if(a.style==='done'||a.style==='ally')this.art.drawFx(c,p.x,p.y-t*.28,{kind:'spark',progress:u,seed:g.spec.seed},t*.73);
            c.restore();
        }
        this.paintParticles(c,light);
        const w=this.size.x,h=this.size.y;
        if(light)c.drawImage(light.rim,0,0,w,h);
        else vignette(c,w,h);
        if(g.spotted||g.arrival){
            c.globalAlpha=g.spotted?.52:clamp((g.now-g.arrival.time)/.38,0,1);
            c.fillStyle=g.spotted?'#4f140e':'#0b1919';
            c.fillRect(0,0,w,h);c.globalAlpha=1;
        }
    }
    draw(dt,clean=false){
        const c=this.c,g=this.g;
        if(!this.size)return;
        const {x:w,y:h}=this.size;
        const tight=this.reduced?1:1-Math.exp(-dt*17.6);
        const focus=this.framed(g.hero);
        this.center=near(this.center,focus,tight);
        if(distance(this.center,focus)<.0009)this.center=copy(focus);
        const actor=this.screen(g.hero),origin=this.screen(at(0,0));
        c.setTransform(this.ratio,0,0,this.ratio,0,0);
        c.fillStyle='#29382b';c.fillRect(0,0,w,h);
        c.save();
        this.map.draw(c,origin.x,origin.y,this.tile/128);
        c.restore();
        if(!clean)this.ground(c);
        // Keep scenery in a fixed order, inserting walkers in depth order.
        const cast=[g.hero,...g.guards];
        if(g.fieldVisit&&g.people)cast.push(...g.people);
        if(g.ally)cast.push(g.ally);
        cast.sort((a,b)=>a.x+a.y-b.x-b.y||(a===g.hero?1:-1));
        let i=0;
        const actorBefore=d=>{
            while(i<cast.length&&cast[i].x+cast[i].y<d){
                const q=cast[i++];
                this.object(c,{p:q,type:'actor',guard:g.guards.includes(q)},actor);
            }
        };
        for(const q of this.objects){actorBefore(q.key);this.object(c,q,actor)}
        actorBefore(Infinity);
        this.overlay(c,clean);
        this.hits=[];
        this.labels=[];
        if(g.fieldVisit){clearView(this,c,clean);return}
        if(this.compass)this.hits.push({...this.compass,w:23,h:22,q:{role:'probe'}});
        for(const q of g.markers){
            const p=this.screen(q),track=q.role==='track',gate=q.role==='gate';
            const hi=track?0:Math.max(29,this.tile*sizeOf(q.kind));
            const lift=Math.max(hi,track?0:24);
            this.hits.push({x:p.x,y:p.y-lift*.44,w:Math.max(22,this.tile*(gate?.39:track?.22:.315)),h:Math.max(22,lift*.57),q});
            this.labels.push({q,p,top:p.y-lift-12,track,gate});
        }
    }
    frame(){
        // Never hand the live surface to the reader. Its lifetime ends in
        // explore's finally block, and it may still show an optional guide.
        const out=this.canvas.ownerDocument.createElement('canvas');
        out.width=this.canvas.width;out.height=this.canvas.height;
        const context=this.c;
        try{
            this.c=out.getContext('2d',{alpha:false});
            this.draw(0,true);
        }finally{this.c=context}
        return out;
    }
    clear(){this.map.dispose?.();this.canvas.width=this.canvas.height=1}
}
