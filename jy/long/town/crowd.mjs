// Pedestrians use their own promenades. No walker is inserted into the
// player's collision grid, story nodes, interaction queue or saved position.
import {at,distance,random} from '../roam/terrain.mjs';

const screenX=p=>(p.x-p.y)*.5,screenY=p=>(p.x+p.y)*.25;
const apart=(a,b,u=.59,v=1.04)=>Math.max(Math.abs(screenX(a)-screenX(b))/u,Math.abs(screenY(a)-screenY(b))/v);
const dist2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
const region=(a,u,v)=>({x:a.x,y:a.y,u,v});

// The projection is two to one. An apparently distant point on the ground
// can put its hat exactly over a second walker's feet. Clip the whole line
// against the on-screen footprint, including the interval between ticks.
function crosses(a,b,p,w=.59,h=1.04){
    const u=screenX(a)-screenX(p),v=screenY(a)-screenY(p);
    const k=screenX(b)-screenX(p),l=screenY(b)-screenY(p);
    if(Math.min(u,k)>=w||Math.max(u,k)<=-w||Math.min(v,l)>=h||Math.max(v,l)<=-h)return false;
    const du=k-u,dv=l-v;
    if(Math.abs(du)<1e-8||Math.abs(dv)<1e-8)return true;
    const x0=(-w-u)/du,x1=(w-u)/du,y0=(-h-v)/dv,y1=(h-v)/dv;
    return Math.max(0,Math.min(x0,x1),Math.min(y0,y1))<Math.min(1,Math.max(x0,x1),Math.max(y0,y1));
}
function conflict(a,b,p,u=.68,v=1.12){
    if(crosses(a,b,p,u,v))return true;
    const end=p.goal;
    if(!end)return false;
    if(crosses(a,b,end,u,v)||crosses(p,end,a,u,v)||crosses(p,end,b,u,v))return true;
    // Both segments can also cross midway, far away from all four endpoints.
    const ax=b.x-a.x,ay=b.y-a.y,bx=end.x-p.x,by=end.y-p.y;
    const d=bx*ay-by*ax;
    if(Math.abs(d)<.000001)return false;
    const x=a.x-p.x,y=a.y-p.y;
    const t=(x*by-y*bx)/d,s=(x*ay-y*ax)/d;
    return t>0&&t<1&&s>0&&s<1;
}
function look(q,p){
    const u=p.x-q.x,v=p.y-q.y,d=Math.hypot(u,v);
    if(d>.00001)q.dir=[u/d,v/d];
}
function protections(w){
    const list=[];
    for(const p of w.spots){
        if(!p.alias)list.push(region(p.entry||p,p.house?.97:.84,p.kind==='sign'?1.12:1.03));
        if(p.person)list.push(region(p.person,.78,1.19));
        for(const a of p.company||[])list.push(region(a,.78,1.19));
    }
    return list;
}
function destinations(w,guards,r){
    const choices=[],seen=new Set();
    const large=[...w.spots,...w.props].filter(p=>p.house||p.large);
    const goods=['stall','maskstall','basket','jar','tray','cart','well','table','bench','counter','board','stool','barrel','crate'];
    function offer(x,y,subject,quality=0){
        if(w.city?.promenade&&!w.city.promenade(x,y))return;
        if(x<2||y<2||x>w.cols-3||y>w.rows-3||w.blocked(x,y))return;
        const id=w.index(x,y);
        if(seen.has(id))return;
        const a={x,y,subject,quality};
        if(apart(a,w.start,1.4,1.5)<1||guards.some(p=>apart(a,p,p.u+.17,p.v+.12)<1))return;
        for(const p of large){
            const h=screenY(p)-screenY(a);
            if(h>=-.18&&h<1.98&&Math.abs(screenX(p)-screenX(a))<1.79)return;
        }
        choices.push(a);seen.add(id);
    }
    // Stop beside a stall, tree or courtyard, never on the front step.
    for(const p of w.props){
        const goodsHere=goods.includes(p.kind);
        if(!goodsHere&&!['pine','tree','bamboo','plum','willow','flowers','lantern'].includes(p.kind))continue;
        if(!goodsHere&&w.city&&r()<.39)continue;
        const u=r()>.5?1:-1;
        for(const [a,b]of [[u,-u],[1+u,1-u],[-u,u]]){
            offer(p.x+a,p.y+b,p,goodsHere?2:.68);
        }
    }
    for(const p of w.spots){
        if(p.alias)continue;
        const a=p.entry||p;
        for(const [x,y]of [[2,-2],[-2,2],[3,0],[0,3],[2,-1],[-1,2],[1,-2],[-2,1]])offer(a.x+x,a.y+y,p,1.38);
    }
    for(const p of w.city?.road||[]){
        for(const k of [-1,1]){
            const long=p.u-p.x>p.v-p.y;
            if(long)for(let x=p.x;x<=p.u;x+=3)offer(x,k>0?p.v:p.y,null,.96);
            else for(let y=p.y;y<=p.v;y+=3)offer(k>0?p.u:p.x,y,null,.96);
        }
    }
    // Some small settlements have no market furniture. Add a few clear
    // points along their lanes, without concentrating traffic at the start.
    for(const p of w.interiors)if(r()<(w.city?.04:.27))offer(p.x,p.y,null);
    return choices;
}
const directions=Array.from({length:16},(_,i)=>[Math.cos(Math.PI*i/8),Math.sin(Math.PI*i/8)]);

export class StreetLife{
    constructor(w,hero){
        this.people=[];this.w=w;this.hero=hero;
        this.x=hero.x;this.y=hero.y;this.course=[];
        if(!w.village||!w.walks.length)return;
        const r=random(w.seed^0x13a684);
        this.guards=protections(w);
        this.stops=destinations(w,this.guards,r);
        const size=w.cols;
        const count=Math.min(w.city?Math.round(size*.31):3,Math.max(2,Math.ceil(w.walks.length*.64)));
        // One or two people visible from the gate, with others distributed
        // across the district. Never send a crowd from every door to the hero.
        for(let i=0;i<count;i++){
            let choice=null,score=-Infinity;
            for(const p of this.stops){
                if(apart(p,hero,1.6,1.48)<1)continue;
                const gap=dist2(p,w.start);
                let prox=Infinity,blocked=false;
                for(const q of this.people){
                    if(apart(p,q,2.31,2.18)<1){blocked=true;break}
                    prox=Math.min(prox,dist2(p,q));
                }
                if(blocked)continue;
                const centre=i<(w.city?3:2);
                const a=centre?-Math.abs(Math.sqrt(gap)-4.55)*1.32:Math.min(1,prox/175)*1.93;
                const weight=a+p.quality+r()*1.44;
                if(weight<=score)continue;
                if(p.viable===undefined){
                    p.viable=this.stops.some(b=>{
                        const length=dist2(p,b);
                        return length>=6.2&&length<=46&&!crosses(p,b,w.start,.93,1.17)&&this.passage(p,b,.37);
                    });
                }
                if(p.viable){score=weight;choice=p}
            }
            if(!choice)break;
            const u=random((w.seed+73471*(i+1))>>>0);
            const q={x:choice.x,y:choice.y,id:null,dir:[1,0],phase:0,lastMove:-1,
                style:((w.seed>>>0)+i)%6,random:u,pace:.97+u()*.32,
                goal:null,station:choice,home:choice,previous:null,wait:.46+u()*2.43,
                evading:false,nextCheck:0};
            look(q,choice.subject||at(q.x+1,q.y-.5));
            this.people.push(q);
        }
        this.bearing=at(0,0);
    }
    passage(a,b,margin=.3){
        return !this.guards.some(p=>crosses(a,b,p,p.u,p.v))&&this.w.line(a,b,margin);
    }
    choose(q,now){
        const u=q.random,hero=this.hero;
        const near=[];
        const max=this.w.city?11:7.7;
        for(const p of this.stops){
            if(p===q.station||apart(p,hero,1.25,1.29)<1)continue;
            const d=dist2(q,p);
            if(d<5||d>max*max||dist2(p,q.home)>max*max*1.7)continue;
            const score=p.quality+u()*3.4-.094*Math.abs(d**.5-5)-(p===q.previous?2.3:0);
            near.push({p,score});
        }
        near.sort((a,b)=>b.score-a.score);
        for(const {p}of near){
            if(crosses(q,p,hero,.98,1.28)||crosses(q,p,this.w.start,.93,1.17))continue;
            if(!this.passage(q,p,.36))continue;
            if(this.people.some(a=>a!==q&&conflict(q,p,a,.85,1.29)))continue;
            q.goal=p;q.depart=now;q.evading=false;return;
        }
        q.wait=now+1.78+u()*2.72;
    }
    rest(q,now){
        if(q.goal&&!q.evading){
            q.previous=q.station;q.station=q.goal;
            if(q.goal.subject)look(q,q.goal.subject);
        }
        q.goal=null;
        q.wait=now+(q.evading?1.15+q.random()*1.1:2.17+q.random()*4.7);
        q.evading=false;
    }
    // Choose an actual adjoining patch of ground on one side of the player's
    // projected course. Preserve that choice until it has been reached, even
    // when the player changes direction, unless it becomes unsafe again.
    approach(p,u,v){
        let last=this.hero;
        for(const b of this.course){
            if(crosses(last,b,p,u,v))return true;
            last=b;
        }
        return false;
    }
    makeWay(q,now,near){
        const h=this.hero,to=this.bearing;
        let goal=null,best=-1e4;
        const side=(q.x-h.x)*(to.y-h.y)-(q.y-h.y)*(to.x-h.x);
        for(const r of [.97,1.53,2.21,3.19]){
            for(const [a,b]of directions){
                const p=at(q.x+a*r,q.y+b*r);
                const space=apart(p,h);
                if(space<1.35||space<near-.48||!this.w.clear(p,.31))continue;
                const onLine=this.approach(p,.96,1.29);
                const outward=side*((p.x-h.x)*(to.y-h.y)-(p.y-h.y)*(to.x-h.x));
                const ahead=(a*(to.x-h.x)+b*(to.y-h.y))/Math.max(1,distance(h,to));
                const score=(onLine?-6:1)+Math.min(1.65,space)*.61-r*.34+(outward>0?.75:0)
                    -Math.max(0,ahead)*1.45+(this.w.clear(p,.79)?.56:0);
                if(score<=best||!this.passage(q,p,.26))continue;
                if(this.people.some(a=>a!==q&&conflict(q,p,a,.62,1.06)))continue;
                goal=p;best=score;
            }
            if(best>1.46)break;
        }
        q.nextCheck=now+.116;
        if(!goal){this.rest(q,now);return}
        q.goal=goal;q.evading=true;q.depart=now;q.wait=0;
    }
    // Keep the last footfall clear during a sudden sprint or a sharp turn.
    // A correction cannot skip a wall: the resulting segment is checked
    // against exactly the same clearance as any normal movement.
    sidestep(q,p,dt){
        const h=this.hero,close=apart(p,h);
        if(close>=1.05||q.evading&&q.goal&&close<.885)return p;
        const b=this.bearing,dx=b.x-h.x,dy=b.y-h.y;
        const v=Math.hypot(dx,dy)||1;
        let best=-Infinity,choice=p;
        const step=Math.min(.12,dt*8.25);
        for(const [a,u]of directions){
            const n=at(q.x+a*step,q.y+u*step);
            const room=apart(n,h);
            const along=(a*dx+u*dy)/v;
            const facing=q.dir[0]*a+q.dir[1]*u;
            const progress=q.goal?distance(q,q.goal)-distance(n,q.goal):0;
            const score=Math.min(1.076,room)+.012*facing-.025*Math.abs(along)+.14*progress;
            if(score<best||!this.passage(q,n,.25))continue;
            if(this.people.some(t=>t!==q&&apart(t,n)<1.04))continue;
            best=score;choice=n;
        }
        return apart(choice,h)>close-.004?choice:p;
    }
    advance(g,dt){
        if(!this.people.length)return;
        const h=this.hero,now=g.now;
        const stride=Math.hypot(h.x-this.x,h.y-this.y);
        const motion=stride>.00001&&stride<.5;
        const lead=motion?Math.min(9.9,stride/dt*1.31):0;
        const to=this.bearing;
        to.x=h.x+(motion?(h.x-this.x)*lead/stride:0);
        to.y=h.y+(motion?(h.y-this.y)*lead/stride:0);
        this.course.length=0;
        if(motion&&g.path?.length){
            let last=h,rem=lead;
            for(const node of g.path){
                const d=distance(node,last);
                if(d>rem){
                    this.course.push(at(last.x+(node.x-last.x)*rem/d,last.y+(node.y-last.y)*rem/d));
                    break;
                }
                this.course.push(node);last=node;rem-=d;
            }
        }else if(motion)this.course.push(to);
        this.x=h.x;this.y=h.y;
        for(const q of this.people){
            const near=apart(q,h);
            if(now>=q.nextCheck){
                q.nextCheck=now+(near<2?.041:.085);
                const risk=near<1.32||motion&&dist2(q,h)<164&&this.approach(q,1.05,1.39);
                if(risk){
                    if(!q.evading||!q.goal||this.approach(q.goal,.63,1.065)){
                        this.makeWay(q,now,near);
                    }
                }else if(!q.evading&&q.goal&&crosses(q,q.goal,h,.83,1.2)){
                    this.rest(q,now);
                }
            }
            if(!q.goal&&q.wait<=now)this.choose(q,now);
            if(!q.goal&&near>=1.095)continue;
            const target=q.goal||q,d=distance(q,target);
            let speed=q.pace;
            if(q.evading)speed=near<1.28?4.19:near<1.72?3.75:near<2.75?3.24:2.11;
            else speed*=Math.min(1,.35+(now-q.depart)*3.7,.42+d*2.6);
            const length=Math.min(d,dt*speed);
            const point=d>1e-6?at(q.x+(target.x-q.x)*length/d,q.y+(target.y-q.y)*length/d):q;
            const next=near<1.18?this.sidestep(q,point,dt):point;
            const travel=distance(q,next);
            if(travel>.00001){
                q.dir[0]=(next.x-q.x)/travel;q.dir[1]=(next.y-q.y)/travel;
                q.x=next.x;q.y=next.y;
                q.phase+=travel*1.8;q.lastMove=now;
                if(next!==point&&q.goal&&!this.passage(q,q.goal,.246))this.rest(q,now);
            }
            if(q.goal&&distance(q.goal,q)<.0001)this.rest(q,now);
        }
    }
}
