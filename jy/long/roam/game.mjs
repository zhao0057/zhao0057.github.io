import {Ground,at,copy,random,project,inverse,clamp,norm,distance,near,shuffled} from './terrain.mjs';
import {venue} from './venues.mjs';
import {arrange,approach} from './attention.mjs';

export const modes={
    survey: ['寻访','任选一处，走近查访','点名字就能走到附近，查访后再选去处。没有先后之分，按「查访」会去最近的一处。'],
    trace:  ['循迹','跟着地上的金色路迹前行','点路迹或按「循迹」跟完一段，途中也能自己转向。看过线索，迈步或再按「循迹」就会记入行记。'],
    order:  ['辨序','按线索的先后查证','看清前因后果，选下一处去查。走错时会提示方向，不必重来。按「查证」可直奔当前线索。'],
    stealth:['潜行','绕开扇形视野','刚查明一处时，可以原地观察，趁视野移开再走。潜步和遮挡都能帮你隐蔽。脚边的红弧一旦合拢，就会退回上个落脚点。'],
    search: ['探寻','循脚边的金色指针靠近','指针越亮，离线索越近。点「细查」会绕开障碍探一段。看到新线索后，接着走就会记入行记。'],
    escort: ['护行','放慢脚步，一起到达','按「同行」配合身后的步速，落后太远时可用「招呼」催一催。两人都到齐才能查访或离开。']
};
const pi=Math.PI;
// These are pictograms on the map, never extra objects in the story.
function symbol(title){
    if(/^(茶盏|茶壶|没喝的茶|杯壶|酒具|两只盖碗|破碗的主人|一碗菜|辛酒|酒葫芦)$/.test(title))return 'cup';
    if(/^(书桌|桌角)$/.test(title))return 'desk';
    if(/^(香炉|香灰)$/.test(title))return 'censer';
    if(/^(来骑|追骑|雪里马队|回程的黄马|汗血宝马)$/.test(title))return 'horse';
    if(/^(山约|空山|山腹|两道山脉|山中游客)$/.test(title))return 'hill';
    if(/^(杂货铺|西厢房|空房|后院厢房|城寨|席棚)$/.test(title))return 'house';
    if(/^(点心|木盘|酒席上的谎话)$/.test(title))return 'plate';
    if(/^(身手|空手|换手试招|手掌|手腕|应手|双手|月光下的手|举着的双手|空手砌墙)$/.test(title))return 'hand';
    if(/^(两棵蓝花|窗前白花|花影|池中白花|花瓣|花径)$/.test(title))return 'flower';
    if(/^(令旗|三面旗|白旗|黑旗|青旗回转|酒旗)$/.test(title))return 'flag';
    if(/^(碑名|石碑)$/.test(title))return 'stele';
    if(/歌|曲|奏|听|啸|声|响|笛|琴|箫|耳/.test(title))return 'sound';
    if(/书|简|谱|帖|字|刻|笺|信函|密信|纸|契|画|榜|篆/.test(title))return 'writing';
    if(/鞭|剑|锋|刀|兵器|箭|枪|戟|斧/.test(title))return 'blade';
    if(/路|脚|桥|踪|行踪|去向|方向|归途|步|痕迹/.test(title))return 'way';
    if(/医|药|脉|伤|血|毒/.test(title))return 'health';
    if(/河|水|江|雨|雪|浪|溪|湖|泉|井|涧/.test(title))return 'water';
    return 'look';
}
function faceOf(p){
    const n=typeof p==='object'?p?.face??p?.head??p?.id:p;
    return Number.isSafeInteger(n)&&n>=0?n:null;
}
export function castFor(spec,ctx={}){
    const party=Array.isArray(ctx.party)?ctx.party:[];
    const hero=faceOf(ctx.hero)??faceOf(party[0])??0;
    if(spec.kind!=='escort')return {hero,ally:null};
    const other=id=>id!=null&&id!==hero&&id!==0;
    const member=party.map(faceOf).find(other);
    const speaker=spec.speaker&&spec.speaker!=='_'?faceOf(spec.face):null;
    return {hero,ally:member??(other(speaker)?speaker:null)};
}
function along(points,len){
    for(let n=1;n<points.length;n++){
        const d=distance(points[n-1],points[n]);
        if(d>.001&&len<=d)return near(points[n-1],points[n],len/d);
        len-=d;
    }
    return copy(points.at(-1));
}
export function length(points){
    let d=0;
    for(let i=1;i<points.length;i++)d+=distance(points[i-1],points[i]);
    return d;
}
function person(id,where){
    return {id,...where,dir:[0,1],walk:0,phase:0,lastMove:-10};
}
function turnAndMove(who,to,now){
    const d=distance(who,to);
    if(d<.00001)return 0;
    who.dir=[(to.x-who.x)/d,(to.y-who.y)/d];
    who.phase+=d;
    who.lastMove=now;
    who.x=to.x;who.y=to.y;
    return d;
}
export function bearing(start,target){
    const q=project(target,start);
    const i=(8+Math.round(Math.atan2(q.y,q.x)*4/pi))%8;
    return ['右','右下','下','左下','左','左上','上','右上'][i];
}
const fallback={id:'a',title:'来路',text:'可在行记中查看本次查访的线索。'};
export function normalize(spec={}){
    const raw=Array.isArray(spec.facts)&&spec.facts.length?spec.facts:[fallback];
    const facts=raw.slice(0,6).map((f,i)=>({id:String(f.id??String.fromCharCode(97+i)),title:String(f.title||f[0]||'线索'),text:String(f.text??f[1]??'')}));
    return {id:String(spec.id??''),title:String(spec.title||'江湖行迹'),seed:spec.seed|0,
        at:spec.at,name:String(spec.name||''),speaker:spec.speaker,face:spec.face,
        kind:Object.hasOwn(modes,spec.kind)?spec.kind:'survey',biome:spec.biome||'grass',
        goal:String(spec.goal||'找到沿途线索，循路离开。'),need:clamp((spec.need|0)||facts.length,1,facts.length),facts};
}
export function knownFacts(spec,ids){
    if(!Array.isArray(ids))return [];
    return [...new Set(ids.filter(id=>spec.facts.some(f=>f.id===id)))];
}

export class Expedition {
    constructor(source,ctx={}){
        const spec=normalize(source);
        this.spec=spec;
        this.natural=ctx.natural===true;
        this.fieldVisit=this.natural; // shared controls also receive town instances
        this.kind=this.natural?'field':spec.kind;
        this.rank=clamp(ctx.rank|0,0,5);
        this.signal=ctx.signal;
        this.cue=ctx.cue;
        this.speed=ctx.speed===2?2:1;
        this.onFound=ctx.onFound;
        this.world=venue(spec)||new Ground(spec);
        const cast=castFor(spec,ctx);
        this.hero=person(cast.hero,this.world.start);
        this.goal={...this.world.exit,index:-1,kind:'gate',title:'出发',role:'gate'};
        this.now=0;
        this.path=[];this.pending=null;
        this.notice=null;this.result=null;
        this.sparks=[];this.guide=[];this.markers=[];
        this.lightUntil=-1;this.scanTime=-10;
        this.open=null;
        this.aware=0;this.sightings=0;
        this.crouch=false;this.guards=[];this.hidden=false;
        this.tracks=[];this.tracked=0;this.seen=new Set();
        this.found=knownFacts(spec,ctx.found);
        this.together=false;this.called=-10;this.waiting=null;
        this.ally=null;this.trail=[];
        this.safety=copy(this.world.start);
        this.calmUntil=.68;
        this.travelled=false;
        this.generation=0;
        this.arrival=null;
        this.lastProgress=0;
        this.softTime=0;
        const r=random(spec.seed^0x68acd42b);
        let locations=this.world.sites;
        if(this.kind==='order'&&!this.world.venue)locations=shuffled(r,locations);
        this.sites=spec.facts.map((f,i)=>({...locations[i],...f,index:i,role:'site',kind:'clue',
            symbol:symbol(f.title),done:this.found.includes(f.id)}));
        if(this.natural)arrange(this);
        const prior=!ctx.fromStart&&this.sites.find(q=>q.id===this.found.at(-1));
        if(prior){
            const last=(this.natural?approach(this,prior):this.world.path(this.hero,prior,true))?.at(-1);
            if(last){Object.assign(this.hero,last);this.safety=copy(last)}
            this.calmUntil=2.4;
        }
        for(const q of this.sites)if(q.done)this.seen.add(q.index);
        if(this.kind==='trace')this.layTracks();
        if(this.kind==='stealth')this.patrols();
        if(this.kind==='escort'){
            const rest=prior?this.world.interiors.find(p=>distance(p,this.hero)>=.8&&distance(p,this.hero)<1.45&&this.world.line(p,this.hero)):this.world.rest;
            this.ally=person(cast.ally,rest||this.hero);
            this.trail.push(copy(this.hero));
        }
        this.updateVisible();
        if(this.natural&&this.enough)this.complete('arrived');
    }
    get actorIds(){
        return [...new Set([this.hero,this.ally,...(this.people||[])].map(faceOf).filter(Number.isInteger))];
    }
    get enough(){return this.found.length>=this.spec.need}
    get next(){return this.sites.find(s=>!s.done)}
    get waitingForAlly(){return this.waiting!==null}
    get info(){return modes[this.spec.kind]}
    get spotted(){return this.now<this.caughtUntil}
    get frozen(){return this.result||this.open||this.spotted||this.arrival}
    // Short observations stay on the field. They pause an automatic walk,
    // but a deliberate new move also acknowledges the text without a modal.
    get inline(){
        return this.open?.kind==='read'&&!this.open.site.done&&(this.kind==='trace'||this.kind==='search');
    }
    get fieldAction(){
        return this.found.length+1>=this.spec.need?'启程':this.kind==='trace'?'循迹':'再探';
    }
    visits(q){
        if(!q||q.done||this.found.length+1>=this.spec.need)return [];
        const other=this.sites.filter(s=>!s.done&&s!==q);
        if(this.kind==='order')return other;
        if(this.kind==='survey')return other.sort((a,b)=>distance(a,this.hero)-distance(b,this.hero));
        return [];
    }
    get action(){
        if(this.natural)return this.desired()?.person?'交谈':'查看';
        if(this.waiting)return '等候';
        if(this.enough)return '启程';
        if(this.kind==='order')return '查证';
        const q=this.closest();
        if(q&&!q.done)return '查看';
        if(this.ally&&distance(this.hero,this.ally)>2.4)return '招呼';
        if(this.ally)return '护送';
        if(this.kind==='search'&&!this.visible(this.desired()))return '细查';
        if(this.kind==='trace')return '循迹';
        return this.kind==='survey'?'查访':'调查';
    }
    note(text,life=2.25){
        this.notice={text,until:this.now+life};
    }
    sound(n=0){
        try{this.cue?.(2,n)}catch{ /* sound is optional on suspended mobile tabs */ }
    }
    ping(p,style='gold'){
        this.sparks.push({...copy(p),style,at:this.now});
    }
    layTracks(){
        this.tracks=[];this.tracked=0;
        if(!this.next||this.enough)return;
        const route=this.world.path(this.hero,this.next,true);
        if(!route)return;
        const points=[copy(this.hero),...route],d=length(points);
        for(let s=1.25;s<d-.65;s+=1.55){
            const point=along(points,s);
            const aim=along(points,s+.7);
            const ang=project(aim,point);
            this.tracks.push({...point,role:'track',angle:Math.atan2(ang.y,ang.x),index:this.tracks.length,title:'路迹'});
        }
    }
    patrols(){
        const r=random(this.spec.seed^0x3a76256);
        const lines=[[[3,6],[10,7]],[[7,2],[8,11]],[[3,10],[9,9]]];
        for(let j=0;j<(this.rank>=3?3:2);j++){
            const [a,b]=lines[j].map(([x,y])=>this.world.closest(at(x,y),6));
            const route=this.world.path(a,b);
            if(!route?.length)continue;
            const moves=[a,...route],n=length(moves);
            const cur=r()*n;
            const guard=person(null,along(moves,cur));
            Object.assign(guard,{moves,n,step:cur,rate:1.08+r()*.19+this.rank*.035,arc:.76,far:4.16+this.rank*.095,j});
            this.guards.push(guard);
        }
    }
    // Use exactly the same visibility predicate to clip the painted lantern
    // wedges and to charge exposure. Stepping behind a wall always works.
    guardSees(g,p){
        if(distance(g,p)>g.far)return false;
        const dp=norm(at(p.x-g.x,p.y-g.y));
        if(distance(g,p)>1.02&&dp.x*g.dir[0]+dp.y*g.dir[1]<Math.cos(g.arc))return false;
        return this.world.sight(g,p);
    }
    checkGuards(dt){
        this.hidden=this.world.soft.has(this.world.index(Math.round(this.hero.x),Math.round(this.hero.y)));
        let danger=false;
        for(const g of this.guards){
            g.step=(g.step+dt*g.rate)%(g.n*2);
            turnAndMove(g,along(g.moves,g.step>g.n?g.n*2-g.step:g.step),this.now);
            g.sees=this.travelled&&this.now>=this.calmUntil&&!this.hidden&&this.guardSees(g,this.hero);
            danger||=g.sees;
        }
        this.aware=clamp(this.aware+(danger?(this.crouch?.46:1.44+this.rank*.09):-1.47)*dt,0,1);
        if(this.aware>=1){
            this.sightings++;
            this.aware=0;
            this.caughtUntil=this.now+.75;
            this.note('行迹暴露，先退一步。已查的线索仍在。',2.95);
            this.ping(this.hero,'alarm');
            this.cancel();
            this.sound(4);
            this.justCaught=true;
        }
    }
    follow(dt){
        const ally=this.ally;
        const lag=distance(ally,this.hero);
        const last=this.trail.at(-1);
        if(!last||distance(last,this.hero)>.29)this.trail.push(copy(this.hero));
        while(this.trail.length>1&&this.world.line(ally,this.trail[1]))this.trail.shift();
        const haste=this.now-this.called<3;
        let left=dt*this.speed*(this.waiting||haste?4.56:2.52);
        while(left>.00001&&this.trail.length){
            const target=this.trail[0];
            if(this.trail.length===1&&distance(ally,this.hero)<.9)break;
            const d=distance(ally,target);
            if(d<.0001){this.trail.shift();continue}
            turnAndMove(ally,near(ally,target,Math.min(1,left/d)),this.now);
            if(d<=left)this.trail.shift();
            left-=d;
        }
        if(lag>3.65&&this.now>this.softTime){
            this.note('有人落后了，停步等一等。');
            this.softTime=this.now+6;
        }
        if(this.waiting&&distance(this.hero,ally)<1.58){
            const q=this.waiting;
            this.waiting=null;
            if(this.world.canReach(this.hero,q))this.interact(q);
        }
    }
    visible(q){
        if(this.natural)return q.role==='site'&&!q.done&&(q===this.next||this.spec.kind==='survey'||this.spec.kind==='search');
        if(q.role==='gate')return this.enough;
        if(q.role==='track')return q.index===this.tracked;
        if(q.done)return true;
        if(this.kind==='trace')return q===this.next&&this.tracked>=this.tracks.length;
        if(this.kind==='search')return this.seen.has(q.index);
        return true;
    }
    updateVisible(){
        if(this.kind==='search'){
            for(const q of this.sites)if(!this.seen.has(q.index)&&distance(this.hero,q)<2.86&&this.world.sight(this.hero,q)){
                this.seen.add(q.index);
                this.ping(q);
                if(this.now>.25)this.note('发现了「'+q.title+'」。');
            }
        }
        if(this.kind==='trace'){
            while(this.tracked<this.tracks.length){
                const q=this.tracks[this.tracked];
                if(distance(q,this.hero)>.86||!this.world.sight(this.hero,q))break;
                this.tracked++;
                this.ping(q,'track');
                this.lastProgress=this.now;
                // Tapping a trail follows it for the entire leg, so advancing
                // over one marker does not require another tap.
                if(this.tracked===this.tracks.length&&this.next){
                    if(!this.pending)this.note('路迹尽头有「'+this.next.title+'」。');
                    this.ping(this.next);
                }
            }
        }
        this.markers=this.sites.filter(s=>this.visible(s));
        if(this.natural)return;
        if(this.enough)this.markers.push(this.goal);
        if(this.tracked<this.tracks.length)this.markers.push(this.tracks[this.tracked]);
    }
    closest(){
        const available=this.markers.filter(q=>q.role!=='track'&&this.world.canReach(this.hero,q));
        const values=q=>distance(this.hero,q)+(q.done?4:0)+(q.role==='gate'||this.kind==='order'&&q===this.next?-1.6:0);
        return available.sort((a,b)=>values(a)-values(b))[0];
    }
    desired(){
        if(this.natural&&this.enough)return null;
        if(this.natural&&this.spec.kind!=='survey'&&this.spec.kind!=='search')return this.next;
        if(this.enough)return this.goal;
        if(this.kind==='order')return this.next;
        if(this.kind==='trace')return this.tracks[this.tracked]||this.next;
        const remaining=this.sites.filter(s=>!s.done);
        const cost=p=>distance(this.hero,p)+(this.kind==='search'&&!this.visible(p)?30:0);
        return remaining.sort((a,b)=>cost(a)-cost(b))[0];
    }
    cancel(){
        this.path=[];this.pending=null;this.waiting=null;this.destination=null;
    }
    // A hint traces only a short part of the route in search mode. A hidden
    // object itself never becomes a destination before the player spots it.
    hint(walk=false){
        if(this.frozen)return;
        this.scanTime=this.now;
        const dest=this.desired();
        if(!dest)return;
        const path=this.natural?approach(this,dest):this.world.path(this.hero,dest,dest.role!=='track');
        if(!path){this.note('这边过不去，换一侧再试。');return}
        const route=[copy(this.hero),...path];
        if(this.natural){
            this.guide=route;this.lightUntil=this.now+5.5;
            this.sound(0);return;
        }
        if(this.kind==='search'&&!this.visible(dest)){
            const reduced=[copy(this.hero)];
            const remain=Math.min(2.98,length(route));
            for(let d=.4;d<remain;d+=.4)reduced.push(along(route,d));
            reduced.push(along(route,remain));
            if(walk)this.go(reduced.at(-1));
            this.guide=reduced;
            this.lightUntil=this.now+4.6;
            const turn=bearing(this.hero,reduced[1]||dest);
            this.note('朝'+turn+'方找找，走近才看得清。',1.35);
        }else{
            this.guide=route;
            this.lightUntil=this.now+6.2;
            this.note(dest===this.goal?'线索已齐，沿指引离开。':this.world.canReach(this.hero,dest)?'近在身边，按「'+this.action+'」。':'沿金色虚线前行。');
        }
        this.ping(this.hero,'scan');
        this.sound(0);
    }
    call(){
        this.called=this.now;
        this.ping(this.hero,'ally');
        this.note(distance(this.hero,this.ally)>1.7?'正在赶上来，稍等。':'已在身旁。',1.35);
        this.sound(0);
    }
    actionKey(){
        if(this.frozen)return;
        if(this.natural){this.select(this.desired());return}
        if(this.waiting){this.call();return}
        if(this.enough){this.select(this.goal);return}
        if(this.kind==='order'){this.select(this.next);return}
        const close=this.closest();
        if(close&&!close.done){this.cancel();this.interact(close);return}
        if(this.action==='招呼'){this.call();return}
        const dest=this.desired();
        if(!this.visible(dest)){this.hint(true);return}
        this.select(dest);
    }
    // Choosing the same trail directly by hand should offer the same note
    // as the assisted route. Never take over when walking away or panning.
    traceArrival(){
        if(this.kind!=='trace'||this.enough||this.tracks.length!==this.tracked)return;
        const q=this.next;
        if(q&&distance(q,this.hero)<1.14&&this.world.canReach(this.hero,q))this.interact(q);
    }
    followTrace(){
        const goal=this.next;
        if(!goal||this.enough)return;
        // Rebuild the unvisited leg from each waypoint. Players may have
        // walked to the other side of a wall before resuming this trail.
        const route=[];
        let start=this.hero;
        for(const q of [...this.tracks.slice(this.tracked),goal]){
            const leg=this.world.path(start,q,q===goal);
            if(!leg){this.note('先靠近金色路迹，再继续循迹。');return}
            route.push(...leg);start=leg.at(-1)||start;
        }
        this.cancel();
        this.path=route;
        this.pending=goal;
        this.destination=copy(start);
        this.guide=[];this.lightUntil=-1;
    }
    select(q){
        if(this.frozen||!q||!this.visible(q))return;
        if(this.natural){this.go(q,q);return}
        if(q.role==='track'){this.followTrace();return}
        if(this.world.canReach(this.hero,q)&&q.role!=='track'){this.cancel();this.interact(q);return}
        this.go(q,q);
    }
    go(p,q=null){
        if(this.frozen)return false;
        this.cancel();
        const route=this.natural&&q?approach(this,q):this.world.path(this.hero,p,q&&q.role!=='track');
        if(!route){
            this.note('此处难行，试着从附近绕过去。');
            this.ping(p,'alarm');return false;
        }
        this.path=route;
        this.pending=q;
        this.destination=copy(route.at(-1)||this.hero);
        this.ping(this.destination,'walk');
        this.guide=[];this.lightUntil=-1;
        return true;
    }
    interact(q){
        if(this.frozen||q.role==='track'||!this.visible(q))return;
        if(!q.done&&this.ally&&distance(this.hero,this.ally)>1.58){
            this.waiting=q;this.called=this.now;
            this.note('等人跟上，一起走。',1.5);return;
        }
        this.cancel();
        const point=q.person||q.subject||q;
        const aim=norm(at(point.x-this.hero.x,point.y-this.hero.y));
        this.hero.dir=[aim.x,aim.y];
        if(q.person)q.person.dir=[-aim.x,-aim.y];
        if(q===this.goal){
            this.arrival={time:this.now};
            this.sound(0);this.ping(q);return;
        }
        if(this.kind==='order'&&!q.done&&q!==this.next){
            this.ping(q,'alarm');
            this.note('这处稍后再看，先查「'+this.next.title+'」。');
            this.guide=[copy(this.hero),...(this.world.path(this.hero,this.next,true)||[])];
            this.lightUntil=this.now+3.5;
            this.sound(4);return;
        }
        this.sound(0);
        this.panel('read',q);
    }
    panel(kind,site=null){
        this.cancel();
        this.notice=null;
        this.open=kind?{kind,site}:null;
        this.generation++;
    }
    dismiss(){
        if(!this.open)return;
        const q=this.open.kind==='read'?this.open.site:null;
        this.panel(null);
        if(!q||q.done)return;
        q.done=true;
        this.found.push(q.id);
        this.onFound?.(this.found.slice());
        if(this.natural){
            this.guide=[];this.lightUntil=-1;
            this.updateVisible();
            if(this.enough)this.complete('arrived');
            return;
        }
        this.ping(q,'done');
        this.safety=copy(this.hero);
        this.calmUntil=this.now+.51;
        this.aware=0;
        // At a cleared observation point the player can safely consider
        // their next move. Starting a walk re-enables the normal patrols.
        if(this.guards.length){
            this.travelled=false;
            for(const guard of this.guards)guard.sees=false;
        }
        this.lastProgress=this.now;
        this.lightUntil=-1;this.guide=[];
        if(this.kind==='trace')this.layTracks();
        if(this.enough){
            this.ping(this.goal,'done');
        }else if(this.kind==='order')this.note('接着查「'+this.next.title+'」。',1.5);
        else if(this.kind==='trace')this.note('沿新出现的路迹再往前。',1.25);
        this.updateVisible();
    }
    complete(status){this.result={status,found:this.found.slice()}}
    advance(dt,input){
        if(this.open&&!this.inline||this.result)return;
        this.now+=dt;
        this.sparks=this.sparks.filter(p=>this.now-p.at<1.25);
        if(this.inline)return;
        if(this.arrival){
            if(this.now-this.arrival.time>=.38)this.complete('arrived');
            return;
        }
        if(this.spotted)return;
        if(this.justCaught){
            this.justCaught=false;
            Object.assign(this.hero,this.safety);
            this.travelled=false;
            this.calmUntil=this.now+2.8;
        }
        if(this.guards.length)this.checkGuards(dt);
        if(this.spotted)return;
        if(this.ally)this.follow(dt);
        if(this.frozen)return;
        const stride=(this.crouch?2.06:this.together?2.47:3.83)*dt*this.speed;
        const h=this.hero;
        if(!this.travelled&&(this.path.length||input&&(input.x||input.y))){
            this.travelled=true;
            this.calmUntil=Math.max(this.calmUntil,this.now+.42);
        }
        if(input&&(input.x||input.y)){
            this.cancel();
            const dir=norm(inverse(input.x,input.y)),pace=stride*Math.min(1,Math.hypot(input.x,input.y));
            turnAndMove(h,this.world.slide(h,dir.x*pace,dir.y*pace),this.now);
        }else if(this.path.length||this.pending){
            let travel=stride;
            while(travel>0&&this.path.length){
                const target=this.path[0],d=distance(h,target);
                turnAndMove(h,d>travel?near(h,target,travel/d):target,this.now);
                if(d<=travel)this.path.shift();
                travel-=d;
            }
            if(!this.path.length){
                const q=this.pending;
                this.cancel();
                if(q&&this.kind==='trace')this.updateVisible();
                if(q&&q.role!=='track'&&this.world.canReach(h,q))this.interact(q);
            }
        }
        if(!this.frozen){
            this.updateVisible();
            if(this.natural&&this.hero.lastMove===this.now&&!this.pending){
                const q=this.closest();
                if(q&&distance(q,this.hero)<(q.person?1.11:.87))this.interact(q);
            }
            if(this.hero.lastMove===this.now&&!this.pending)this.traceArrival();
        }
    }
}
