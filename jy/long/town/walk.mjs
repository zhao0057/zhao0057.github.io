import {StreetLife} from './crowd.mjs';
import {setCompany} from './company.mjs';
import {objectCaption} from './object-caption.mjs';
import {makeRoom,makeTown,stopsFor,title} from './ground.mjs';
import {at,copy,distance,near,norm,inverse,clamp} from '../roam/terrain.mjs';

const valid=(a)=>Number.isFinite(a?.x)&&Number.isFinite(a?.y);
const canEnter=s=>['ready','done','side','active'].includes(s?.status);
// An ordinary door stays usable. Story props have no event outside their
// authored window, just as a cleared original map slot has no event.
const live=s=>s&&['ready','side','active'].includes(s.status);
// Match the stops built inside this physical door. A shared entrance may
// still have a live scene after the first occupant's story has ended.
const hasRoomStory=q=>!!q.house&&!q.alias&&!q.inactive&&
    (q.members?q.members.some(live):!!live(q.stop));
const priorities=['active','ready','side','done','later'];
const suggested=list=>{
    for(const status of priorities){
        const q=list.find(e=>(e.stop||e).status===status);
        if(q)return q;
    }
};
export const doorStatus=q=>q.members?.length>1?suggested(q.members)?.status:q.stop?.status;
export const statusText=s=>({ready:'可前往',later:'尚未开启',done:'可回顾',side:'旁支',active:'进行中'})[s?.status]||'尚未开启';
function person(p,id=0){
    return {...copy(p),id,dir:[1,0],lastMove:-1,phase:0};
}
function step(q,to,time){
    const d=distance(q,to);
    if(d<.00001)return;
    q.dir=[(to.x-q.x)/d,(to.y-q.y)/d];q.phase+=d;
    q.lastMove=time;q.x=to.x;q.y=to.y;
}
function walk(q,path,length,time){
    while(path.length&&length>.000001){
        const end=path[0],d=distance(q,end);
        step(q,d<=length?end:near(q,end,length/d),time);
        if(d<=length)path.shift();
        length-=d;
    }
}
// Street compositions relative to the existing clue or threshold, in map
// cells. Keep the two silhouettes either side of the prop. Elevation and
// camera depth make a lantern, tree or parapet several cells away overlap
// the ordinary speaking position. Neither offset moves the event itself.
const streetPlaces=new Map([
    // [speaker x, y, optional visitor x, y]
    ['148.s3.2',[-.85,.42,.53,-1.04]],    // well and red maple
    ['149.s2.1',[-.14,1.53,1.18,.8]],    // on open grass beside the felt doorway
    ['150.1',[-.85,.42]],                 // Yangzhou roofline
    ['150.6',[.04,-1.17,-1.12,.16]],      // beside the fruit crates
    ['bj-street',[-1.14,.6,.62,-1.2]],    // either side of the awning
    ['153.5',[-1.18,.23,-.15,.16]],       // west of the drum stand
    ['153.6',[.62,-.94]],                // steps clear of the pines
    ['153.s4.3',[-.25,-1.05]],            // memorial
    ['153.s5.3',[-1.15,.22,-.5,-1.24]],   // garden pavilion
    ['155.s3.2',[-.9,.75]],               // inside the southern arch
    ['157.s2.1',[.3,-1.05]]               // roadside trees
]);
function outdoorSpeaker(q,hero,world){
    const s=q.stop;
    if(!s||q.house||q.alias||!canEnter(s)||!Number.isSafeInteger(s.face)||
        s.face===hero.id||s.face<0)return;
    const n=q.entry?distance(q,q.entry):0;
    const a=n?(q.entry.x-q.x)/n:q.flip?0:1;
    const b=n?(q.entry.y-q.y)/n:q.flip?1:0;
    const position=streetPlaces.get(q.key);
    if(position){
        const [dx,dy,x=0,y=0]=position,o=entry(q),p=at(o.x+dx,o.y+dy);
        if(world.clear(p)){
            q.person={...p,face:s.face,kind:'speaker',dir:[x-dx,y-dy]};
            return;
        }
    }
    // A visitor standing at a fixed entry must see the other actor beside
    // the sign or steps. Avoid the foreshortened diagonal through the door.
    if(q.arch==='stall'){
        q.person={x:q.x+.75,y:q.y+.78,face:s.face,kind:'speaker',dir:[1,1]};
        return;
    }
    const sign=q.kind==='sign',stone=q.arch==='inscription';
    const u=n?sign?n+.18:n-.47:stone?.52:.39;
    const v=n?sign?.94:b>.5?-.84:.84:stone?.20:-.15;
    q.person={x:q.x+a*u-b*v,y:q.y+b*u+a*v,face:s.face,kind:'speaker',dir:[a,b]};
}
function entry(q){return q.entry||q}
// Only a guided walk selects a viewing angle. A keyboard approach from
// any other side keeps the original reach, line of sight and interaction.
function standingPlace(q,w){
    const o=entry(q);
    let offset;
    if(q.arch==='arch'&&q.entry)offset=[-.27,.46]; // openings in the wall
    else if(q.key==='xy-door')offset=q.person?[.45,.8]:[-.15,.91]; // west of the post, clear of both speakers
    // With two or three spectators, approach the clear side of the quay
    // directly. Circling the mooring at the end passes through the group.
    else if(q.key==='hz-tide'&&q.company?.length>1)offset=[1,-1];
    else if(q.person)offset=streetPlaces.get(q.key)?.slice(2);
    if(!offset?.length)return;
    const p=at(o.x+offset[0],o.y+offset[1]);
    if(w.clear(p)&&(q.entry?distance(p,o)<.98&&w.sight(p,o):w.canReach(p,q)))return p;
}
// Some groups stand along the final approach (the pavilion and quay in
// particular). Try a short detour only when walking through them. Shadows
// of the occupied cells exist just for this query, never on the live map.
function approachCast(w,hero,q,path){
    const cast=q.person?[q.person,...(q.company||[])]:q.company;
    if(!cast?.length||!path.length)return path;
    const crosses=steps=>steps.some((b,i)=>{
        const a=i?steps[i-1]:hero,dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy||1;
        return cast.some(p=>{
            const x=p.x-a.x,y=p.y-a.y,t=clamp((x*dx+y*dy)/len,0,1);
            return (x-dx*t)**2+(y-dy*t)**2<.42**2;
        });
    });
    if(!crosses(path))return path;
    const end=path.at(-1),view=Object.create(w);
    view.blocked=(x,y)=>w.blocked(x,y)||cast.some(p=>Math.round(p.x)===x&&Math.round(p.y)===y);
    const way=view.path(hero,end);
    if(!way?.length||distance(way.at(-1),end)>.001||crosses(way))return path;
    const length=steps=>steps.reduce((d,p,i)=>d+distance(i?steps[i-1]:hero,p),0);
    return length(way)<=length(path)+3?way:path;
}
// An imprecise ground click on a wall should approach its near face,
// not send the player through a distant gate to the opposite sidewalk.
// Explicit sites and valid ground picks keep the normal full path search.
function obstaclePath(w,from,p){
    // Use Ground's normal snap range and its corner-smoothing margin.
    const reach=2.15,margin=.244,d=distance(from,p);
    if(!d||!w.closest(p,reach))return null;
    const span=Math.min(reach,d),n=Math.ceil(span*10);
    let edge=null;
    for(let i=1;i<=n;i++){
        const q=near(p,from,span*i/(n*d));
        if(distance(q,from)<.002)return [];
        if(!w.clear(q,margin))continue;
        if(w.line(from,q,margin))return [q];
        edge=q;break;
    }
    // A glancing click along a wall or a building corner may have no
    // free point on that ray. Try a nearby square on the same side.
    const choices=[];
    for(let x=Math.ceil(p.x-reach);x<=p.x+reach;x++)for(let y=Math.ceil(p.y-reach);y<=p.y+reach;y++){
        if(w.blocked(x,y))continue;
        const q=at(x,y),gap=distance(q,p);
        if(gap>=reach||(x-p.x)*(from.x-p.x)+(y-p.y)*(from.y-p.y)<0)continue;
        if((x-p.x)*(from.x-p.x)<-.5||(y-p.y)*(from.y-p.y)<-.5)continue;
        choices.push({q,cost:gap+.35*distance(q,from)});
    }
    choices.sort((a,b)=>a.cost-b.cost);
    for(const {q}of choices)if(w.line(from,q,margin))return [q];
    const dest=edge||choices[0]?.q;
    if(!dest)return null;
    const path=w.path(from,dest);
    const length=path?.reduce((s,q,i)=>s+distance(i?path[i-1]:from,q),0);
    return length<=d+reach&&path.every((q,i)=>w.line(i?path[i-1]:from,q,margin))?path:null;
}
function safe(g,p){
    return valid(p)&&p.x>=1&&p.y>=1&&p.x<g.cols-1&&p.y<g.rows-1&&g.clear(p);
}
function restore(w,h,v){
    Object.assign(h,copy(safe(w,v)?v:w.start));
    if(Array.isArray(v?.dir)&&v.dir.length===2&&v.dir.every(Number.isFinite))h.dir=v.dir.slice();
    h.phase=0;h.lastMove=-1;
}
const position=h=>({...copy(h),dir:h.dir.slice()});

export class Town{
    constructor(place,ctx={}){
        this.place=place;this.ctx=ctx;this.natural=ctx.natural===true;
        this.returnNotice=typeof ctx.notice==='string'?ctx.notice.trim():'';
        this.stops=stopsFor(place,ctx.stops);
        this.street=makeTown(place,this.stops);
        this.hero=person(this.street.start,ctx.hero?.face??ctx.hero?.id??ctx.party?.[0]?.id??0);
        this.life=[];this.crowd=null;
        this.path=[];this.guards=[];this.sparks=[];this.pending=null;
        this.speed=Number(ctx.speed??ctx.spawn?.speed)===2?2:1;
        this.now=0;this.generation=0;this.lock=0;this.visited=new Set(this.stops.filter(q=>q.visited||q.status==='done').map(q=>q.key));
        this.guide=[];this.lightUntil=0;
        this.notice='';this.until=0;this.open=null;
        this.mapIndex=0;
        const spawn=ctx.spawn;
        const back=spawn&&String(spawn.place??place.id)===String(place.id)?spawn:null;
        for(const k of back?.visitedKeys||[])if(this.stops.some(q=>q.key===k))this.visited.add(k);
        this.change(this.street,back);
        const door=this.street.spots.find(q=>q.house&&q.key===back?.room)||this.street.passage?.get(back?.room);
        if(door)this.enter(door,back.indoor);
        // Reader requests point to physical stops in this town only. A
        // cancelled preview never moves to, unlocks, or visits the target.
        const key=ctx.highlight;
        if(typeof key==='string'&&this.stops.some(s=>s.key===key)){
            const matches=q=>q.stop&&q.key===key;
            const goal=this.sites.find(matches)||this.street.spots.find(matches);
            if(goal){
                if(!this.sites.includes(goal))this.returnStreet();
                this.mapIndex=this.sites.indexOf(goal);
                this.panel('notes',goal);
            }
        }
    }
    change(g,p){
        this.world=g;this.open=null;this.notice='';this.cancel();
        restore(g,this.hero,p);
        this.spec={biome:g.kind,id:this.place.id,seed:g.seed,title:title(this.place)};
        this.sites=g.spots;
        for(const q of this.sites){
            q.inactive=!!(this.natural&&q.stop&&!q.house&&!live(q.stop));
            q.story=this.natural&&!g.room&&hasRoomStory(q);
        }
        if(this.natural){
            if(!g.room)for(const q of this.sites)if(!q.inactive)outdoorSpeaker(q,this.hero,g);
            setCompany(this.sites,this.hero);
        }
        this.goal=g.spots.find(q=>q.role==='exit');
        // Choose routes only after all authored people and the actual
        // return position are known, including resuming from a doorway.
        if(!g.room&&this.ctx.crowd!==false&&!this.crowd){
            this.crowd=new StreetLife(g,this.hero);
            this.life=this.crowd.people;
        }
        this.people=g.room?[]:this.life;
        const first=suggested(g.spots)||g.spots.find(q=>q.role==='archive');
        this.mapIndex=Math.max(0,g.spots.indexOf(first));
        this.generation++;
    }
    enter(q,spawn){
        if(!this.world.room)this.outside=position(this.hero);
        const passages=this.street.passage;
        if(passages&&q===this.street.gate&&this.gateOpen)q=passages.get(this.gateOpen);
        if(passages?.has(q.key))this.gateOpen=q.up||q.key;
        this.door=q;
        this.change(makeRoom(this.place,q,this.street.seed),spawn);
        if(!this.natural&&!spawn&&q.members?.length>1){
            const focus=this.sites.find(s=>s.key===q.key);
            if(focus){
                this.mapIndex=this.sites.indexOf(focus);
                this.goalHint=focus;this.lightUntil=this.now+4.6;
            }
        }
        // Keep the area's music uninterrupted across a threshold. E03 is
        // the menu confirm effect, and also played on every saved-room restore.
        this.lock=this.now+.18;
    }
    returnStreet(){
        if(this.door?.up){
            this.enter(this.street.passage.get(this.door.up),this.door.landing);return;
        }
        this.change(this.street,this.outside);
        this.door=null;this.outside=null;this.hero.dir=this.hero.dir.map(x=>-x);
        this.lock=this.now+.16;
    }
    savePosition(){
        const base={place:this.place.id,speed:this.speed,...(this.world.room?this.outside:position(this.hero))};
        if(this.world.room){base.room=this.world.room;base.indoor=position(this.hero)}
        if(this.visited.size)base.visitedKeys=[...this.visited];
        return base;
    }
    satchel(){
        if(this.open||this.result)return;
        this.cancel();this.complete('notes');
    }
    complete(status,key=null,contact=null){
        if(this.result)return;
        if(status==='visit'){
            const target=this.sites.find(q=>q.key===key);
            if(!target||!canEnter(target.stop)||!this.atDoor(target))return;
            if(this.natural){
                if(this.open||contact!==target)return;
            }else if(this.open?.q!==target)return;
        }
        this.result={status,key,position:this.savePosition()};
        if(status==='visit'&&this.natural&&!contact.stop?.speaker&&!contact.person&&contact.kind!=='speaker'){
            // The person is absent or belongs to another timeline. Attribute
            // the memory to the actual object, never to a future quest title.
            const object=objectCaption(contact,'查看').slice(2);
            this.result.memory=object?'旧事 · '+object:'旧事';
        }
    }
    get frozen(){return !!(this.open||this.result||this.now<this.lock)}
    cancel(){this.pending=null;this.path=[];this.guide=[];this.goalHint=null}
    note(text,seconds=1.85,near=false){this.notice=text;this.noticeNear=near;this.until=this.now+seconds}
    dismiss(){this.open=null;this.notice='';this.lock=this.now+.075}
    panel(kind,q){
        if(kind==='leave'&&this.world.room){this.returnStreet();return}
        if(kind==='leave'&&this.natural){this.cancel();this.complete('back');return}
        this.cancel();this.notice='';
        this.open={kind,q};
    }
    get visitor(){return this.open?.kind==='visit'&&canEnter(this.open.q.stop)}
    choose(){
        if(this.visitor)this.complete('visit',this.open.q.key);
        else if(this.open?.kind==='notes')this.pointOut(this.sites[this.mapIndex],true);
        else if(this.open?.kind==='leave')this.complete('back');
        else this.dismiss();
    }
    pointOut(q,walk=false){
        this.dismiss();this.lock=0;
        if(walk)this.select(q);
        else this.hint(q);
    }
    atDoor(q){
        if(q.entry)return distance(this.hero,q.entry)<.98&&this.world.sight(this.hero,q.entry);
        return this.world.canReach(this.hero,q);
    }
    closest(){
        let best=null,d=Infinity;
        for(const q of this.sites){
            if(q.inactive||!this.atDoor(q))continue;
            const h=this.hero,p=entry(q),r=distance(h,p);
            const facing=(h.dir[0]*(p.x-h.x)+h.dir[1]*(p.y-h.y))/(r||1);
            const a=r-.34*facing;
            if(a<d){d=a;best=q}
        }
        return best;
    }
    go(p){
        if(this.frozen||!valid(p))return;
        this.cancel();
        const w=this.world;
        const path=w.clear(p)?w.path(this.hero,p):obstaclePath(w,this.hero,p);
        if(path)this.path=path;else this.note('此处不能落脚。',1.12);
    }
    route(q){
        const w=this.world;
        if(this.natural&&!w.room&&q.stop&&!q.house&&!q.inactive){
            const point=standingPlace(q,w);
            if(point){
                const approach=w.path(this.hero,point);
                if(approach?.length)return approach;
            }
        }
        const path=w.path(this.hero,entry(q),!q.entry);
        if(!this.natural||q.entry||!path?.length||!canEnter(q.stop))return path;
        // A straight approach from behind can completely hide a speaker.
        // Finish at an adjacent, visible spot if a free last step exists.
        // The same reach and line-of-sight rules still apply.
        const subject=q.person||q,end=path.at(-1),prior=path.at(-2)||this.hero;
        const cast=[subject,...(q.company||[])];
        const gap=p=>Math.min(...cast.map(s=>Math.abs((p.x-s.x)-(p.y-s.y))));
        const width=!q.person&&['dock','stall','kiosk','gate'].includes(q.arch||q.kind)?1.7:.9;
        if(gap(end)>=width)return path;
        let score=Infinity,last=null;
        for(const [a,b]of [[1,0],[0,1],[-1,0],[0,-1],[1,-1],[-1,1]]){
            const p=at(q.x+a,q.y+b);
            if(gap(p)<.89||!w.clear(p)||!w.canReach(p,q))continue;
            const d=distance(prior,p)+distance(end,p)*.48+(gap(p)<width?3:0);
            if(d<score){score=d;last=p}
        }
        if(last){
            if(w.line(prior,last)){path.pop();path.push(last)}
            else if(w.line(end,last))path.push(last);
            else{
                const tail=w.path(end,last);
                if(tail&&tail.length<5&&tail.every(p=>distance(p,q)<3))path.push(...tail);
            }
        }
        return path;
    }
    select(q){
        if(this.frozen||q.inactive||!this.sites.includes(q))return;
        this.cancel();
        if(this.atDoor(q)){this.interact(q);return}
        const path=this.route(q);
        if(!path){this.note('前方受阻，换条路试试。');return}
        this.path=this.natural&&!this.world.room&&q.stop&&!q.house?
            approachCast(this.world,this.hero,q,path):path;
        this.pending=q;
    }
    interact(q){
        if(q.inactive||!this.sites.includes(q)||!this.atDoor(q)||this.frozen)return;
        this.cancel();
        const subject=q.person||q;
        const d=distance(this.hero,subject)||1;
        this.hero.dir=[(subject.x-this.hero.x)/d,(subject.y-this.hero.y)/d];
        if(q.stop){this.visited.delete(q.key);this.visited.add(q.key)}
        if(q.role==='exit')this.panel('leave');
        else if(q.role==='sign')this.panel('notes',q);
        else if(q.role==='light'){
            const light=this.world.interior;
            if(light){light.light=!light.light;this.note(light.light?'掌灯':'调暗')}
        }
        else if(q.role==='scenery'){
            // Physical details only. No chapter, discovery or inventory is
            // granted by moving the mechanism or walking down the stairs.
            if(q.turn&&q.examined){
                this.enter(this.street.passage.get(q.turn.link),position(this.hero));
                this.note(q.turn.text,3.7,true);
            }else if(q.link)this.enter(this.street.passage.get(q.link));
            else{
                q.examined=true;this.note(q.text,3.45,true);
            }
        }
        else if(q.role==='archive')this.panel('archive',q);
        else if(q.house)this.enter(q);
        else if(q.stop){
            if(!this.natural)this.panel('visit',q);
            else if(live(q.stop))this.complete('visit',q.key,q);
        }
    }
    actionKey(){
        if(this.path.length){this.cancel();return}
        const q=this.closest();
        if(q)this.interact(q);
        else if(!this.natural)this.note('走近后调查，或直接点门牌。');
    }
    hint(q=null){
        if(this.natural||this.frozen)return;
        if(!q)q=this.sites[this.mapIndex]||this.goal;
        this.cancel();
        const path=this.route(q);
        if(path){
            this.guide=[copy(this.hero),...path];
            this.goalHint=q;this.lightUntil=this.now+6.5;
            this.note('指路 · '+q.name,1.4);
        }
    }
    advance(dt,input){
        if(this.open||this.result)return;
        this.now+=dt;
        if(this.returnNotice){
            this.note(this.returnNotice,clamp(this.returnNotice.length*.117,2.85,5.6),true);
            this.returnNotice='';
        }
        if(this.frozen){
            if(this.people.length)this.crowd.advance(this,dt);
            return;
        }
        const rate=3.83*this.speed*dt,h=this.hero;
        if(input&&(input.x||input.y)){
            this.cancel();
            const dir=norm(inverse(input.x,input.y));
            const pace=rate*clamp(Math.hypot(input.x,input.y),0,1);
            const next=this.world.slide(h,dir.x*pace,dir.y*pace);
            // The threshold occupies a solid tile. A deliberate push into
            // that tile is a step out, just like walking onto a native exit.
            // Do not leave on spawn, on a path past it, or on a sideways slide.
            const exit=this.goal;
            if(this.natural&&exit&&pace>0&&distance(h,exit)<1.15&&this.atDoor(exit)){
                const x=exit.x-h.x,y=exit.y-h.y;
                // Test the player's aim on screen, before the isometric
                // transform. A down-right key chord can become a 3:1 step.
                const sx=x-y,sy=(x+y)*.5;
                const aligned=sx*input.x+sy*input.y>.68*Math.hypot(sx,sy)*Math.hypot(input.x,input.y);
                const touching=Math.max(Math.abs(x-dir.x*pace),Math.abs(y-dir.y*pace))<.74;
                if(touching&&aligned&&x*dir.x+y*dir.y>.54*Math.hypot(x,y)){
                    this.interact(exit);return;
                }
            }
            // A wall can leave only the shallow isometric axis free.
            // Reject a slide that would push the hero against the stick.
            const dx=next.x-h.x,dy=next.y-h.y;
            if(2*(dx-dy)*input.x+(dx+dy)*input.y>0)step(h,next,this.now);
        }else if(this.path.length||this.pending){
            walk(h,this.path,rate,this.now);
            if(!this.path.length){
                const q=this.pending;this.cancel();
                if(q)this.interact(q);
            }
        }
        if(this.people.length)this.crowd.advance(this,dt);
        if(this.now>this.lightUntil&&this.goalHint){this.guide=[];this.goalHint=null}
    }
}
