// Enhanced encounters are self-contained. Never write to snapshot objects or the DOS heap.
import {preview,tiers,equipped,opponentIdentity,techniqueStats} from './balance.mjs';
export const COLS=9, ROWS=8, TILE=128;
export const at=(x,y)=>x+y*COLS, col=p=>p%COLS, row=p=>Math.floor(p/COLS);
export const dist=(a,b)=>Math.abs(col(a)-col(b))+Math.abs(row(a)-row(b));
export const cells=Array.from({length:COLS*ROWS},(_,p)=>p);
export const edges=cells.map(p=>[p-1,p-COLS,p+1,p+COLS].filter(q=>q>=0&&q<cells.length&&dist(p,q)===1));
export const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
export const toward=(a,b)=>[Math.sign(col(b)-col(a)),Math.sign(row(b)-row(a))];
const num=(v,f,lo,hi)=>clamp(Number.isFinite(+v)?Math.round(+v):f,lo,hi);
export const goals={defeat:'歼敌',guard:'护送',escape:'突围',hold:'据守',rescue:'救援',seize:'夺点'};
export const traits={guard:'守势 · 开战护盾二成',dash:'轻身 · 首回合多走一格',heal:'回春 · 各人首次低于半血时回复一成半'};
export const terrain={
    inn:['table','barrel','jar','stool','crate'],grass:['rock','bush','tree','stone'],
    desert:['rock','boulder','jar','crate'],snow:['pine','rock','stone','boulder'],
    cave:['rock','fire','stone','boulder'],temple:['statue','urn','column','altar','rock'],
    city:['barrel','rock','crate','sign'],river:['bush','stone','tree','rock'],
    court:['column','urn','statue','stone'],woods:['tree','bamboo','bush','rock'],
    ship:['barrel','crate','chest','jar'],peak:['pine','boulder','rock','stone']
};
const partyStart=[[6,6],[5,6],[6,5],[4,6],[7,5],[4,7]].map(pair=>at(...pair));
const enemyStart=[[2,2],[4,2],[1,3],[3,0],[1,4],[2,1],[1,2]].map(pair=>at(...pair));
const flankStart=[[2,1],[5,2],[1,4],[4,0],[0,3],[2,3],[1,0],[0,1],[4,2]].map(pair=>at(...pair));
const caravan=[[4,5],[4,4],[3,4],[3,3],[2,3],[2,2]].map(pair=>at(...pair));
// Tactical actions, not newly invented people or titles.
const styles=[['近击',1,2],['远击',4,2],['疾进',1,3],['远击',2,2],['近击',1,2]];
function mixer(seed){
    let x=(seed^0x51c86cb9)>>>0;
    return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n);};
}
function ground(g,rnd){
    // Keep one central lane open. Alternate flanks provide cover, never an isolated square.
    const locked=new Set([...partyStart,at(6,7),...g.units.map(u=>u.p),g.exit,g.home,g.mark,...g.route,at(5,5),at(4,4),at(4,5),at(3,4),at(2,3),at(3,3),at(1,2)]);
    const palette=terrain[g.biome],zones=[
        [[1,5],[0,5],[2,6]],[[5,1],[6,2],[5,0]],[[2,4],[3,5],[4,6]],[[4,3],[5,3],[6,4]],
        [[0,4],[0,6],[1,7]],[[6,0],[7,1],[8,2]],[[7,4],[8,5],[8,3]],[[4,7],[3,6],[2,7]],
        [[1,4],[2,5],[3,6]],[[7,2],[6,3],[5,2]]
    ];
    for(const zone of zones){
        const p=at(...zone[rnd(zone.length)]);
        if(locked.has(p)||g.blocks.has(p)||edges[p].filter(q=>g.blocks.has(q)).length>1)continue;
        g.blocks.add(p);
        const accessible=routes(g,{p:g.home,team:1},cells.length,true);
        if(accessible.size+g.blocks.size!==cells.length){g.blocks.delete(p);continue;}
        // Prefer a different silhouette from the closest obstacles. Keeping
        // exactly one draw for the prop preserves the following terrain rolls.
        const start=rnd(palette.length);
        const variety=kind=>g.props.reduce((sum,q)=>sum+(q.kind!==kind?0:
            dist(at(q.col,q.row),p)<=2?4:1),0);
        const order=palette.slice(start).concat(palette.slice(0,start));
        const kind=order.sort((a,b)=>variety(a)-variety(b))[0];
        g.props.push({col:col(p),row:row(p),kind,seed:rnd(0x7fffffff),biome:g.biome});
    }
}
function technique(s,actor){
    const name=String(s.name||'连环掌').trim()||'连环掌',level=num(s.level,1,1,10);
    let shape='burst',distance=2;
    if(/神照|療傷|疗伤|醫|医|回春|心經|心经|內功|内功|心法/.test(name)){shape='heal';distance=3;}
    else if(/六[脈脉]|一陽|一阳|[劍剑]氣|[劍剑]气|指/.test(name)){shape='line';distance=5;}
    else if(/[镖鏢針针弓飛飞箭]|彈指|弹指/.test(name)){shape='shot';distance=4;}
    else if(/[刀劍剑劈斬斩]/.test(name)){shape='blade';distance=2;}
    return {name,shape,range:distance,level,...techniqueStats(s,actor,shape,level)};
}
function fighter(a,i,g){
    const level=num(a.level,g.level,1,100),maxHp=num(a.maxHp,50+level*4,1,9999),maxMp=num(a.maxMp,40,0,9999);
    const {attack,speed,defense,weapon,armor}=equipped(a);
    const range=num(a.throwing,0,0,200)>=70?2:1;
    const skill=Math.max(...['blade','fist','sword','special'].map(k=>num(a[k],0,0,200)));
    const u={
        key:i,source:a.id,team:1,role:'ally',name:String(a.name||'少侠'),face:num(a.face,a.id??0,0,114),
        p:partyStart[i],dir:[-1,0],level,maxHp,hp:num(a.hp,maxHp,0,maxHp),maxMp,mp:num(a.mp,maxMp,0,maxMp),
        shield:Math.round(maxHp*((g.trait==='guard'?20:0)+g.rank)/100),healReady:g.trait==='heal',guard:false,acted:false,
        power:Math.round(7+attack*.69+level*.82+skill*.065),attack,defense,speed,weapon,armor,
        move:3+(speed>=55?1:0)+(speed>=90?1:0),range,arts:[]
    };
    const seen=new Set();
    for(const s of a.skills||[]){
        if(!s?.name||seen.has(s.name)||u.arts.length>=10)continue;
        seen.add(s.name);u.arts.push(technique(s,a));
    }
    if(!u.arts.some(t=>t.shape!=='heal'))u.arts.unshift(technique({name:'普通攻击',id:90},a));
    if(a.heal>=30&&!u.arts.some(t=>t.shape==='heal'))u.arts.push(technique({name:'疗伤',level:Math.floor(a.heal/10)},a));
    u.arts.sort((s,t)=>t.level-s.level);
    return u;
}
export function create(spec={},ctx={}){
    const goal=Object.hasOwn(goals,spec.objective)?spec.objective:'defeat';
    const seed=num(spec.seed,73,-2147483648,4294967295),rnd=mixer(seed);
    const info=preview(spec,ctx),{duel,tier,count,party:roster,suggestion}=info;
    const g={goal,seed,duel,suggestion,title:String(spec.title||'狭路相逢'),detail:String(spec.detail||''),foe:String(spec.foe||'拦路人'),
        biome:Object.hasOwn(terrain,spec.biome)?spec.biome:'grass',tier,level:num(ctx.level,1,1,100),
        rank:num(ctx.rank,0,0,5),trait:Object.hasOwn(traits,ctx.trait)?ctx.trait:null,turn:1,limit:num(spec.turns,7,4,12),
        units:[],blocks:new Set(),props:[],pending:null,home:at(6,6),exit:at(1,1),mark:at(3,3),route:[],
        objective:null,carrier:null,breach:0,result:'',reason:'',phase:'ally',kills:0};
    if(goal==='guard'){g.route=[...caravan];g.exit=caravan.at(-1);g.mark=caravan[0];}
    if(goal==='hold')g.mark=at(5,5);
    g.party=roster.map((a,i)=>fighter(a,i,g));
    g.units.push(...g.party);
    if(goal==='guard'&&g.party[1])g.party[1].p=at(6,7);
    const ready=g.party.filter(u=>u.hp>0);
    g.leader=ready.find(u=>u.source===0)||ready[0]||g.party[0];
    g.deep=count>=3&&g.tier>=4;
    if(g.deep){
        if(goal==='escape')g.exit=at(0,0);
        if(goal==='hold')g.mark=at(4,4);
        if(goal==='seize')g.mark=at(1,2);
        if(goal==='rescue')g.mark=g.limit>=6?at(1,1):at(2,2);
    }
    const stats=tiers[tier-1];
    const reserved=new Set(goal==='escape'||goal==='guard'?[g.exit]:['rescue','seize'].includes(goal)?[g.mark]:[]);
    const initial=g.deep?flankStart:[...enemyStart,at(1,1),at(3,2)];
    const starts=initial.filter(p=>!reserved.has(p)&&!g.route.includes(p));
    const offset=rnd(3);
    const ranged=/射手|弓兵|弓箭手/.test(g.foe);
    const mounted=/追骑|骑兵/.test(g.foe);
    for(let i=0;i<count;i++){
        const kind=ranged?1:mounted?2:i===0?0:i===count-1&&count>=5?3:[1,2,4,2,1,0][(i-1+offset)%6];
        const [action,range,move]=styles[kind];
        const {face,name}=opponentIdentity(g.foe,i,count);
        const {level,maxHp,attack,defense}=stats;
        g.units.push({team:-1,key:10+i,role:kind,face,label:name,name,action,p:starts[i],dir:[1,0],move,
            maxHp,hp:maxHp,shield:0,level,defense,attack,power:attack,range,guard:false,acted:false});
    }
    if(goal==='guard'){
        g.objective={key:8,team:0,role:'cart',name:'车驾',p:g.mark,progress:0,dir:[-1,0],hp:100,maxHp:100,shield:0};
        g.units.push(g.objective);
    }
    if(g.deep&&count>=3)reserve(g,count);
    ground(g,rnd);
    if(!ready.length)finish(g,'lost',duel?'主角需先疗伤':'无人能继续作战');
    return g;
}
export const living=(g,team)=>g.units.filter(u=>!u.reserve&&u.hp>0&&(team==null||u.team===team));
export const reinforcements=g=>g.units.filter(u=>u.reserve&&u.hp>0);
export const remaining=g=>g.units.filter(u=>u.team===-1&&u.hp>0).length;
export const unitAt=(g,p)=>g.units.find(u=>!u.reserve&&u.hp>0&&u.p===p);
export const waiting=g=>g.party.filter(u=>u.hp>0&&!u.acted);
export const steps=(g,u)=>u.move+(u.team===1&&g.turn===1&&g.trait==='dash'?1:0);
export const cover=(g,p)=>edges[p].some(q=>g.blocks.has(q));
export const near=(p,q)=>dist(p,q)<=1;
export const fieldTarget=g=>g.goal==='escape'||g.goal==='guard'?g.exit:g.goal==='rescue'&&g.carrier!=null?g.home:g.mark;
export const inside=(g,p)=>dist(p,fieldTarget(g))<=(g.goal==='escape'?0:1);
export function routes(g,u,budget=steps(g,u),empty=false){
    const route=new Map([[u.p,[]]]),blocked=new Set(g.blocks);
    const pass=new Set();
    if(!empty){
        for(const v of g.units)if(!v.reserve&&v.hp>0&&v!==u){
            if(v.team===u.team)pass.add(v.p);
            else blocked.add(v.p);
        }
        if(u.team===-1){
            if(g.goal==='escape')blocked.add(g.exit);
            if(g.goal==='guard')for(const p of g.route)blocked.add(p);
        }
    }
    for(const [p,path] of route){
        if(path.length>=budget)break;
        for(const q of edges[p]){
            if(route.has(q)||blocked.has(q))continue;
            route.set(q,[...path,q]);
        }
    }
    for(const q of pass)route.delete(q);
    // Allies can cross the escape tile but may not end an action there.
    // Leaving it occupied would prevent the leader from reaching the exit.
    if(!empty&&g.goal==='escape'&&u.team===1&&u!==g.leader)route.delete(g.exit);
    return route;
}

export function objective(g){
    switch(g.goal){
        case 'defeat':return '击败剩余 '+remaining(g)+' 名敌人';
        case 'guard':return '护送车驾到关口 · '+g.objective.progress+'/'+(g.route.length-1)+' 格';
        case 'hold':return g.breach?'本回合收复阵眼':'守住阵眼至第 '+g.limit+' 回合';
        case 'escape':return g.leader.name+' 到达出口';
        case 'rescue':return g.carrier!=null?g.party[g.carrier].name+' 带人回到接应区':'到接应点救人，再返回';
        case 'seize':return '占住要地一轮，清退圈内敌人';
    }
}
export function instructions(g){
    switch(g.goal){
        case 'defeat':return '在时限内击败所有敌人。靠近掩体可减轻远程伤害。';
        case 'guard':return '车驾每回合末自动前进，站在车旁能替它挡刀。护送到终点或击败全部敌人即可。';
        case 'hold':return '先站到金色阵眼边，再防守反击。敌人独占阵眼两轮就会失守。守到时限或击败全部敌人即可。';
        case 'escape':return '让'+g.leader.name+'亲自抵达关口。'+(g.party.length>1?'同伴可经过关口，不能停在出口。':'')+'队长倒下则突围失败。';
        case 'rescue':return '到金色标记旁救人，再回到起点附近。'+(g.party.length>1?'护送者倒下时，其他人可以接应。':'');
        case 'seize':return '派人站进金色要地，击退圈内敌人。敌方行动结束后，只有我方留在要地即可取胜。';
    }
}
function finish(g,status,reason){g.result=status;g.reason=reason;g.pending=null;}
function check(g){
    if(g.result)return;
    if(!living(g,1).length)return finish(g,'lost','我方已无力再战');
    if(g.goal==='guard'&&g.objective.hp<=0)return finish(g,'lost','车驾被毁');
    if(g.goal==='escape'){
        if(!g.leader.hp)return finish(g,'lost','突围的队长倒下了');
        if(g.leader.p===g.exit)return finish(g,'won','队长成功突围');
    }
    if(g.goal==='rescue'&&g.carrier!=null&&inside(g,g.party[g.carrier].p))return finish(g,'won','已将受困者送到接应区');
    if(!remaining(g)){
        if(['defeat','hold','guard'].includes(g.goal))return finish(g,'won',g.duel?'单挑胜出':'对手已尽数败退');
        if(g.goal==='seize'&&living(g,1).some(u=>inside(g,u.p)))return finish(g,'won','要地已稳稳拿下');
    }
}
function tally(g){
    check(g);
    if(g.result)return;
    const us=living(g,1).some(u=>inside(g,u.p)),them=living(g,-1).some(u=>inside(g,u.p));
    if(g.goal==='seize'&&us&&!them)return finish(g,'won','占住要地，敌军败退');
    if(g.goal==='guard'&&g.objective.p===g.exit)return finish(g,'won','车驾安然抵达关口');
    if(g.goal==='hold'){
        g.breach=them&&!us?g.breach+1:0;
        if(g.breach>=2)return finish(g,'lost','阵眼连续两轮失守');
        if(g.turn===g.limit)return finish(g,'won','守住了阵地');
    }
    if(g.turn===g.limit)finish(g,'lost','时限已至，未能'+goals[g.goal]);
}
function* walk(g,u,path){
    if(!path?.length)return;
    const from=u.p;u.p=path.at(-1);u.dir=toward(path.at(-2)??from,u.p);
    yield {type:'walk',u,from,path};
}
export function* move(g,u,p){
    if(g.result||g.phase!=='ally'||!waiting(g).includes(u)||g.pending)return;
    const path=routes(g,u).get(p);
    if(!path?.length)return;
    g.pending={u,origin:u.p,path,dir:u.dir,carrier:g.carrier};
    yield* walk(g,u,path);
    if(g.goal==='rescue'&&g.carrier==null&&inside(g,u.p)){
        g.carrier=u.key;
        yield {type:'note',u,text:'救出受困者',kind:'heal'};
    }
    check(g);
}
export function* undo(g){
    if(!g.pending||g.result||g.phase!=='ally')return;
    const {u,origin,path,dir,carrier}=g.pending;
    g.pending=null;g.carrier=carrier;
    yield* walk(g,u,[...path.slice(0,-1).reverse(),origin]);u.dir=dir;
}
export function basic(u){
    return {name:'攻击',shape:'strike',range:u.range,scale:1,cost:0,level:1};
}
export const guard={name:'防守',shape:'guard',range:0,scale:0,cost:0,level:1};
export function summary(a){
    switch(a.shape){
        case 'line':return '直线贯穿 '+a.range+' 格';
        case 'shot':return '远击 '+a.range+' 格';
        case 'blade':return '横扫 '+a.range+' 格及两侧';
        case 'burst':return '震击 '+a.range+' 格及相邻';
        case 'heal':return '治疗 '+a.range+' 格内一人';
        case 'guard':return '回血一成，减伤并反击一次';
        default:return '射程 '+a.range+' 格，回内力二成';
    }
}
function sight(g,a,b){
    // Trace cell centres only. Corner grazing is allowed.
    const dx=col(b)-col(a),dy=row(b)-row(a),n=Math.max(Math.abs(dx),Math.abs(dy));
    for(let k=1;k<n;k++){
        const q=at(Math.round(col(a)+dx*k/n),Math.round(row(a)+dy*k/n));
        if(g.blocks.has(q))return false;
    }
    return true;
}
export function inRange(g,p,q,art){
    const d=dist(p,q);
    if(art.shape==='heal')return d<=art.range;
    if(art.shape==='guard')return !d;
    if(!d||d>art.range)return false;
    if(art.shape==='line'&&col(p)!==col(q)&&row(p)!==row(q))return false;
    return sight(g,p,q);
}
export function pattern(g,p,q,art){
    if(!inRange(g,p,q,art))return [];
    switch(art.shape){
        case 'line':{
            const dx=col(q)-col(p),dy=row(q)-row(p),ray=[];
            for(let n=1;n<=art.range;n++){
                const x=col(p)+Math.sign(dx)*n,y=row(p)+Math.sign(dy)*n;
                if(x<0||y<0||x>=COLS||y>=ROWS||g.blocks.has(at(x,y)))break;
                ray.push(at(x,y));
            }
            return ray;
        }
        case 'blade':{
            const [x,y]=toward(p,q);
            return [q,...edges[q].filter(r=>x*(col(r)-col(q))+y*(row(r)-row(q))<=0&&dist(p,r)<=art.range+1&&!g.blocks.has(r))];
        }
        case 'burst':return [q,...edges[q].filter(r=>!g.blocks.has(r))];
        default:return [q];
    }
}
export const charged=(g,u)=>u.team===-1&&u.role!==3&&(g.turn+u.key)%3===0;
function hitSize(g,u,v,art,p,factor=1){
    const span=dist(p,v.p),shelter=span>=2&&cover(g,v.p)?.75:1;
    if(art.shape==='heal')return -Math.min(v.maxHp-v.hp,Math.ceil(v.maxHp*(.30+.018*art.level)));
    // Damage never scales with the target's hit points. The displayed
    // defense, including gear, reduces both single strikes and area attacks.
    const resistance=120/(120+(v.defense||0));
    const strike=u.team===1?u.power*art.scale:
        v.team===0?6+.14*u.power:u.power*(1+u.level/75);
    const pressure=u.team===-1&&charged(g,u)?1.46:1;
    return Math.max(1,Math.round(strike*resistance*pressure*(v.guard?.45:1)*shelter*factor));
}
function result(g,u,v,art,p){
    const area=pattern(g,p,v.p,art),hits=[];
    if(art.shape==='heal'||art.shape==='strike'||art.shape==='shot')hits.push({v,n:hitSize(g,u,v,art,p)});
    else if(art.shape!=='guard')for(const target of g.units){
        if(target.reserve||target.hp<=0||target.team!==-1||!area.includes(target.p))continue;
        const f=target===v||art.shape==='line'?1:.78;
        hits.push({v:target,n:hitSize(g,u,target,art,p,f)});
    }
    return {area,hits};
}
// Each marked body can be selected directly. With auto-approach, the shortest
// legal route is previewed first. Nothing is committed until the second input.
export function options(g,u,art,approach=true){
    const out=[];
    if(!art||!u||u.hp<=0||u.acted||g.result||g.phase!=='ally'||u.mp<art.cost||g.pending&&g.pending.u!==u)return out;
    if(art.shape==='guard')return [{u,v:u,art,p:u.p,path:[],area:[u.p],hits:[]}];
    const paths=!g.pending&&approach?routes(g,u):new Map([[u.p,[]]]);
    for(const v of living(g,art.shape==='heal'?1:-1)){
        if(art.shape==='heal'&&v.hp===v.maxHp)continue;
        let best=null;
        for(const [p,path] of paths){
            if(best&&best.path.length<path.length)break;
            if(!inRange(g,p,v.p,art)||u===v&&path.length)continue;
            const {area,hits}=result(g,u,v,art,p);
            if(!best||hits.length>best.hits.length||hits.length===best.hits.length&&cover(g,p)&&!cover(g,best.p))
                best={u,v,art,p,path,area,hits};
        }
        if(best)out.push(best);
    }
    return out;
}
function recover(u,hp,mp){
    const h=Math.min(u.maxHp-u.hp,Math.ceil(u.maxHp*hp)),m=Math.min(u.maxMp-u.mp,Math.ceil(u.maxMp*mp));
    u.hp+=h;u.mp+=m;
    return {h,m};
}
function harm(g,v,n){
    if(n<0){v.hp=Math.min(v.maxHp,v.hp-n);return;}
    const absorbed=Math.min(v.shield,n);
    v.shield-=absorbed;
    v.hp=Math.max(0,v.hp-n+absorbed);
    if(!v.hp){
        if(v.team===-1)g.kills++;
        if(g.carrier===v.key){g.carrier=null;g.mark=v.p;}
    }
    return v.hp>0&&v.healReady&&v.hp*2<v.maxHp;
}
function* cast(g,plan){
    const {u,v,art,p,hits}=plan;
    if(u!==v)u.dir=toward(u.p,v.p);
    const healAfter=[];
    for(const hit of hits){
        const before=hit.v.hp,shield=hit.v.shield;
        if(harm(g,hit.v,hit.n))healAfter.push(hit.v);
        hit.absorbed=shield-hit.v.shield;hit.change=before-hit.v.hp;
    }
    yield {type:'cast',...plan,from:p};
    for(const target of healAfter){
        target.healReady=false;
        const {h}=recover(target,.15,0);
        yield {type:'note',u:target,text:'回春 +'+h,kind:'heal'};
    }
    check(g);
}
export function* act(g,u,art,target){
    const pick=options(g,u,art).find(a=>a.v===target);
    if(!pick)return;
    if(pick.path.length)yield* move(g,u,pick.p);
    if(g.result)return;
    u.acted=true;g.pending=null;
    u.mp-=art.cost;
    if(art.shape==='guard'){
        u.guard=true;
        const {h}=recover(u,.1,.28);
        yield {type:'note',u,text:h?'防守 +'+h:'防守',kind:'guard'};
    }else{
        if(art.shape==='strike')recover(u,0,.20);
        yield* cast(g,pick);
    }
    if(!g.result&&!waiting(g).length)yield* rivals(g);
}

function intercept(g,v){
    if(v.team!==0)return v;
    return living(g,1).filter(w=>near(w.p,v.p)).sort((a,b)=>
        Number(b.guard)-Number(a.guard)||b.hp/b.maxHp-a.hp/a.maxHp)[0]||v;
}
export function intent(g,u){
    if(g.result||!u||u.team!==-1||u.hp<=0)return null;
    const field=routes(g,u,cells.length),stepsHere=steps(g,u);
    const targets=living(g).filter(w=>w.team!==-1);
    const attack={...basic(u),shape:u.range>1?'shot':'strike',name:charged(g,u)?'蓄势重击':u.action};
    const heal={name:'金疮药',shape:'heal',range:3,level:1,cost:0};
    let best=null;
    const choose=(path,v,art,score)=>{
        if(!best||score>best.score){
            let n=Math.min(path.length,stepsHere);
            while(n>0&&!field.has(path[n-1]))n--;
            const p=path[n-1]??u.p;
            best={u,p,path:path.slice(0,n),v,art,score,can:!!v&&inRange(g,p,v.p,art)};
        }
    };
    const contested=['hold','seize'].includes(g.goal);
    for(const [p,path] of field){
        const stance=(cover(g,p)?2:0)+(contested&&inside(g,p)?(g.goal==='seize'?22:14):0);
        const now=path.length<=stepsHere;
        if(contested&&inside(g,p))choose(path,null,guard,stance-path.length+(now?7:0));
        if(u.role===3&&u.lastHeal!==g.turn-1)for(const v of living(g,-1)){
            if(v.hp*2>=v.maxHp||!inRange(g,p,v.p,heal))continue;
            choose(path,v,heal,40+stance-path.length+(now?20:0));
        }
        for(const v of targets){
            if(!inRange(g,p,v.p,attack))continue;
            const bonus=v.team===0?18:g.carrier===v.key?10:g.goal==='escape'&&v===g.leader?9:0;
            const preference=bonus+stance+(now?32:0)+5*(1-v.hp/v.maxHp)-path.length;
            choose(path,v,attack,preference);
        }
    }
    if(!best){
        // Friends can temporarily seal a single-file approach. Advance on the
        // nearest target without pathing through another body or blocked cell.
        for(const [p,path] of field)for(const v of targets)
            choose(path,null,guard,-3*dist(p,v.p)-path.length);
    }
    return best;
}
function* opponent(g,u){
    const plan=intent(g,u);
    if(!plan)return;
    const {p,path,v:original,art,can}=plan;
    u.acted=true;
    yield* walk(g,u,path);
    if(!can)return;
    const v=intercept(g,original);
    if(art.shape==='heal')u.lastHeal=g.turn;
    yield* cast(g,{u,v,p,art,area:[v.p],hits:[{v,n:hitSize(g,u,v,art,p)}],intercept:v!==original});
    if(!g.result&&v.team===1&&v.hp>0&&v.guard&&!v.retaliated&&near(v.p,p)){
        v.retaliated=true;
        const riposte={...basic(v),scale:.82,name:'反击'};
        yield* cast(g,{u:v,v:u,p:v.p,art:riposte,area:[u.p],hits:[{v:u,n:hitSize(g,v,u,riposte,v.p)}]});
    }
}
function* advanceCart(g){
    const wagon=g.objective;
    const distance=Math.ceil((g.route.length-1-wagon.progress)/(g.limit-g.turn+1));
    for(let n=0;n<distance&&wagon.progress<g.route.length-1;n++){
        const next=g.route[++wagon.progress],other=unitAt(g,next);
        if(other){
            const from=other.p;
            other.p=wagon.p;other.dir=toward(from,other.p);
            yield {type:'walk',u:other,from,path:[other.p],swap:wagon};
        }
        yield* walk(g,wagon,[next]);
    }
}
function* rivals(g){
    g.phase='foe';
    if(remaining(g))yield {type:'phase',text:'敌方行动'};
    yield* arrivals(g);
    for(const u of living(g,-1)){
        if(!u.hp||u.stopped===g.turn)continue;
        yield* opponent(g,u);
        if(g.result)return;
    }
    if(g.goal==='guard')yield* advanceCart(g);
    tally(g);
    if(g.result)return;
    g.turn++;g.phase='ally';
    for(const u of g.units){u.guard=false;u.acted=false;u.retaliated=false;}
    yield {type:'phase',text:'第 '+g.turn+' 回合'};
}


// Late battles distribute the stated enemy count across flanks and rounds.
// They never add enemies, increase their HP or change the original party.
function reserve(g,count){
    const n=['hold','guard','defeat'].includes(g.goal)&&count>=4?2:1;
    const points=g.goal==='escape'?[at(0,1)]:g.goal==='rescue'?[at(6,4)]:
        g.goal==='seize'?[at(1,1)]:g.goal==='hold'?[at(3,4),at(5,3)]:
        g.goal==='guard'?[at(2,4),at(4,2)]:[at(0,5),at(7,1)];
    const later=living(g,-1).slice(-n);
    later.forEach((u,i)=>{
        const occupied=new Set(g.units.filter(v=>v!==u).map(v=>v.p));
        const p=[points[i],...edges[points[i]]].find(q=>!occupied.has(q)&&q!==g.exit&&!g.route.includes(q));
        if(p==null)return;
        u.p=p;
        const delay=g.goal==='defeat'?i*2+2:2+i;
        u.reserve={p,due:Math.min(g.limit-1,delay),trigger:g.goal==='rescue'?'rescue':g.goal==='seize'?'seize':null};
    });
}
export const arrivalText=v=>v.reserve?.trigger==='rescue'?'救人后':v.reserve?.trigger==='seize'?'入要地后':'第 '+v.reserve.due+' 轮';
function* arrivals(g){
    for(const u of reinforcements(g)){
        const {trigger,due,p}=u.reserve;
        if(trigger==='rescue'?g.carrier===null:trigger==='seize'?!living(g,1).some(v=>inside(g,v.p)):g.turn<due)continue;
        const blocked=unitAt(g,p)?.team===1;
        const candidates=cells.filter(q=>!g.blocks.has(q)&&!unitAt(g,q)&&!g.route.includes(q)&&q!==g.exit)
            .sort((a,b)=>dist(a,p)-dist(b,p));
        if(!candidates.length)continue;
        u.p=candidates[0];u.reserve=null;
        if(blocked)u.stopped=g.turn;
        yield {type:'arrival',u,text:blocked?'截住援军':'敌援现身',kind:'fire'};
    }
}
// Rest the remaining actors as a group only after explicit confirmation.
// The same guard, healing and counter limits apply to each of them.
export function* defendTogether(g,u){
    if(g.result||g.phase!=='ally'||!waiting(g).includes(u)||g.pending&&g.pending.u!==u)return;
    const group=waiting(g);
    g.pending=null;
    for(const v of group){
        v.guard=true;v.acted=true;recover(v,.1,.28);
    }
    yield {type:'note',u,text:group.length+' 人防守',kind:'guard'};
    yield* rivals(g);
}


// Forecasts use the very same path and range search as the opponent. A later
// move may change the prediction, so no action or random state is consumed.
export function forecast(g,u){
    if(!u||u.team!==-1||u.reserve)return null;
    const plan=intent(g,u);
    if(!plan)return null;
    const {p,path,can,art}=plan;
    if(!can)return {p,path,target:null,label:plan.v?'向'+plan.v.name+'逼近':'争夺阵地'};
    const v=intercept(g,plan.v);
    const raw=hitSize(g,u,v,art,p);
    const amount=raw<0?-raw:Math.max(0,Math.min(v.hp,raw-v.shield));
    const label=raw<0?'为'+v.label+'恢复 '+amount:'攻'+v.name+(amount?' −'+amount:' · 护盾抵挡');
    return {p,path,target:v,label};
}
