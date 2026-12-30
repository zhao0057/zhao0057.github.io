// Towns deliberately depend only on view data. Nothing in this file can
// add a story, person, lock, reward or visit to the saved game.
import {layoutPrefecture} from './prefecture.mjs';
import {layoutCity} from './districts.mjs';
import {buildInterior} from './interiors.mjs';
import {wildCountry} from './wild-country.mjs';
import {jadeGorge,jadeRoom} from './jade-world.mjs';
import {Ground,at,distance,project,random,pick,shuffled} from '../roam/terrain.mjs';

const outdoor=new Set(['grass','desert','snow','cave','temple','city','river','woods','peak']);
const publicStreet=new Set(['city','inn','court','river','ship']);
const waterside=/渡|埠|港|泊|海口|码头|舟|船|坞|溪|河|湖|水关|滩/;
const outside=/井|墙|街|市|路|巷|院|塔下|门外|郊|桥|关口|关外|崖|坪|谷|洞|窟|试剑石|滩|峰|林|港|关|台|道|渡|渡口|埠|海口|舟|船|坞|溪|河|湖|石场|后山|台下/;
const indoor=/馆|楼|坊|店|铺|庙|寺|庄|厅|堂|阁|驿|室|房|宫|府|客栈|商号|药局|酒家|书斋|行|旧灶/;
export function hash(value){
    let v=5381;
    for(const c of String(value))v=Math.imul(v,33)^c.charCodeAt(0);
    return v>>>0;
}
export const title=p=>String(p?.title||p?.name||p?.label||'');
export const cover=s=>s.inside??(!outside.test(title(s))&&(indoor.test(title(s))||['inn','court','temple'].includes(s.biome)));
export function homeKind(s){
    if(cover(s)){
        if(/铺|楼|店|驿|馆|坊|商号|食|酒|药|客栈|行|灶/.test(title(s)))return 'shop';
        return 'house';
    }
    if(/说书场|戏台/.test(title(s)))return 'kiosk';
    if(/市$|棚|摊|粥|集$|卖|坊$/.test(title(s)))return 'stall';
    if(/井/.test(title(s)))return 'well';
    if(/林|园|花|竹/.test(title(s)))return 'tree';
    if(/塔|亭|台|阁|庙/.test(title(s)))return 'kiosk';
    if(/门|关|路|道|巷|墙|街|府|宅|村|桥/.test(title(s)))return 'gate';
    if(/峰|石|崖|山|峡|洞|窟|谷|岩/.test(title(s)))return 'boulder';
    if(waterside.test(title(s))||s.biome==='ship')return 'dock';
    return /court|temple|city/.test(s.biome)?'gate':'marker';
}
export function stopsFor(place,raw){
    const seen=new Set();
    const stops=[];
    for(const s of raw||[]){
        if(!s?.key||s.status==='hidden'||seen.has(String(s.key)))continue;
        const key=String(s.key);
        seen.add(key);
        stops.push({...s,key,title:title(s)||title(place),label:String(s.label||title(s)||title(place)),
            status:String(s.status||'later'),inside:!!cover(s)});
    }
    // A completed fire in the rear hall leaves traces in the adjacent
    // courtyard. Derive them from this visit, never persist a second flag.
    if(place.id==='anxi'&&stops.some(s=>s.key==='152.s1.2'&&s.status==='done')){
        const garden=stops.find(s=>s.key==='152.s1.1');
        if(garden)garden.manorFire=true;
    }
    // Becoming ready must not move a building. The published chapter order
    // wins over a UI sort by progress, including when opening a saved visit.
    const ids=new Map((place.chapters||[]).map((id,i)=>[String(id),i]));
    return stops.sort((a,b)=>(ids.get(a.key)??999)-(ids.get(b.key)??999)||a.key.localeCompare(b.key));
}
const palettes={
    city:['tree bamboo plum','lantern urn cart barrel stool','flowers bush'],
    river:['bamboo tree plum','barrel crate stone lantern','flowers bush'],
    woods:['bamboo tree plum pine','rock stone','bush flowers'],
    desert:['boulder rock','crate urn stone','stone'],
    snow:['pine tree rock','boulder stone lantern','bush'],
    peak:['pine boulder','rock stone','bush'],
    cave:['rock boulder','stone fire','stone'],
    temple:['pine bamboo tree','lantern urn statue stone','bush flowers'],
    grass:['tree bamboo pine','rock stone','bush flowers']
};
function board(size,biome,seed){
    // Reuse the exact continuous collision and path routines of free roaming.
    // Town blocks replace the 15×15 clue layout and its story-specific props.
    return Object.assign(Object.create(Ground.prototype),{
        cols:size,rows:size,kind:biome,seed,solids:new Set(),props:[],interiors:[],
        spots:[],crossings:[],walks:[],pools:[],start:at(1,1)
    });
}
function reserve(g,p,w=0,solid=true){
    for(let y=p.y-w;y<=p.y+w;y++)for(let x=p.x-w;x<=p.x+w;x++){
        if(!g.inside(x,y))continue;
        const k=g.index(x,y);
        if(solid)g.solids.add(k);else g.solids.delete(k);
    }
}
function prop(g,x,y,kind,solid=true,scale=1){
    const p={x,y,col:x,row:y,kind,solid,scale,seed:hash(g.seed+':'+x+':'+y+':'+kind),biome:g.kind};
    if(solid)reserve(g,p);
    g.props.push(p);
    return p;
}
function finish(g){
    for(let y=1;y<g.rows-1;y++)for(let x=1;x<g.cols-1;x++)if(!g.blocked(x,y))g.interiors.push(at(x,y));
    for(const q of g.spots){
        const target=q.entry||q;
        const path=g.path(g.start,target,!q.entry);
        if(!path)throw new Error('无法抵达 '+q.key);
        g.walks.push([g.start,...path]);
    }
    return g;
}
function hill(g,opts){
    const house=opts.kind==='house'||opts.kind==='shop'||opts.kind==='hall';
    const q={...opts,house};
    g.spots.push(q);
    reserve(g,q,house?1:0);
    if(house){
        q.entry=at(q.x+(q.flip?0:2),q.y+(q.flip?2:0));
    }
    return q;
}
// Interiors have the same movement and collision rules as their streets.
// Multiple authored scenes in one building get independent physical spots.
export function makeRoom(place,door,seed){
    if(place.id==='yufeng')return jadeRoom(door,seed,{board,hill,reserve,prop,finish});
    return buildInterior(place,door,seed,{board,hash,hill,prop,reserve,finish,title});
}
function setting(p){
    const village=publicStreet.has(p.biome)||/镇|城|客栈|庄|街|市|府|驿|村|县|都|京|店/.test(title(p));
    const river=p.terrain==='river'||p.terrain==='shore'||p.biome==='river'||p.biome==='ship';
    const biome=river?'river':outdoor.has(p.biome)?p.biome:p.biome==='court'?'temple':p.biome==='inn'?'city':'grass';
    return {village,river,biome};
}
export function makeTown(place,stops){
    const seed=hash([place.id,place.seed,place.x,place.y].join('/')),r=random(seed);
    if(['hang','xiang','capital'].includes(place.id)){
        const g=board(61,place.id==='hang'?'river':'city',seed);
        return layoutCity(g,place,stops,{hill,reserve,prop,hash,finish,homeKind});
    }
    if(place.id==='yufeng')return jadeGorge(stops,seed,{board,hill,reserve,prop,hash,finish});
    const local=layoutPrefecture(place,stops,seed,{board,hill,reserve,prop,hash,finish,homeKind});
    if(local)return local;
    const {biome,river,village}=setting(place);
    const count=stops.length;
    const size=count<6?23:count<=11?25:Math.max(31,5*Math.ceil(Math.sqrt(count+12))+5);
    const m=size===23?12:size===25?14:Math.floor(size*.5);
    const g=board(size,biome,seed);
    g.start=at(m,m);g.village=village;
    const flip=r()<.5;
    const offset=(x,y)=>flip?at(y+m,x+m):at(x+m,y+m);
    // The two entrance courtyards meet a clear diagonal promenade. Other
    // blocks wind round it. Banks, bridges and their approaches stay aligned.
    const waterfront=river||stops.some(s=>homeKind(s)==='dock');
    if(waterfront){
        g.channel={axis:flip?'y':'x',v:m-7};
        g.crossings=[m-9,m-4,m+1,m+6];
        for(let j=1;j<size-1;j++){
            if(g.crossings.some(k=>j===k||j===k+1))continue;
            reserve(g,flip?at(j,m-7):at(m-7,j));
        }
    }
    const corner=offset(size-3-m,4);
    hill(g,{role:'exit',key:'#exit',name:'离开',kind:'gate',...corner});
    hill(g,{role:'sign',key:'#sign',name:'路标',kind:'sign',...offset(2,-1)});
    const left=offset(-4,0),right=offset(0,-4);
    const extras=shuffled(r,[[-4,-4],[4,-3],[-3,4],[4,3]]);
    const coast=shuffled(r,[[-9,-9],[-9,-4],[-9,1],[-9,6]]);
    const far=shuffled(r,[[-4,-9],[1,-9],[6,-9],[6,-5],[-4,7]]);
    const slots=[right,left,...extras.map(p=>offset(...p)),...coast.map(p=>offset(...p)),...far.map(p=>offset(...p))];
    if(count>11){
        // Separate complete neighbourhoods instead of packing additional
        // scenes into the starter square. Distinct plots are always at
        // least a clear street apart, even when every scene owns a house.
        const blocks=[];
        for(let i=3;i<size-2;i+=5)for(let j=3;j<size-2;j+=5){
            const p=at(i,j);
            if(distance(p,g.start)<3.5||g.channel&&Math.abs(p[g.channel.axis]-g.channel.v)<2)continue;
            blocks.push(p);
        }
        slots.push(...shuffled(r,blocks));
    }
    function placeAt(point,q){
        return hill(g,{...point,...q,flip:point.x>point.y||point.x===point.y&&flip,seed:hash(seed+q.key)});
    }
    function free(point,kind){
        const h=['house','shop','hall'].includes(kind)?1:0;
        if(distance(point,g.start)<2.5)return false;
        for(let x=point.x-h;x<=point.x+h;x++)for(let y=point.y-h;y<=point.y+h;y++)if(g.blocked(x,y))return false;
        const front=point.x>point.y||point.x===point.y&&flip;
        if(h&&g.blocked(point.x+(front?0:2),point.y+(front?2:0)))return false;
        if(!g.spots.every(v=>{
            const dx=Math.abs(v.x-point.x),dy=Math.abs(v.y-point.y);
            if(v.entry&&Math.abs(point.x-v.entry.x)<=h&&Math.abs(point.y-v.entry.y)<=h)return false;
            return Math.max(dx,dy)>=(h&&v.house?4:h||v.house?3:2);
        }))return false;
        if(count<=11&&!g.channel)return true;
        if(g.channel&&Math.abs(point[g.channel.axis]-g.channel.v)<=h)return false;
        reserve(g,point,h);
        const ok=g.connected();
        reserve(g,point,h,false);
        return ok;
    }
    function assign(q,wanted){
        const options=wanted?[wanted,...slots]:slots;
        let p=options.find(v=>free(v,q.kind));
        if(!p){
            for(let y=2;y<size-2&&!p;y++)for(let x=2;x<size-2;x++){
                const a=at(x,y);
                if(distance(a,g.start)>3&&free(a,q.kind)){p=a;break}
            }
        }
        if(!p)throw new Error('镇区空间不足');
        return placeAt(p,q);
    }
    const attached=stops.filter(s=>s.room==='#hall');
    const needsHall=!attached.length&&village&&!stops.some(s=>s.inside)&&(/城|府|庄|驿|寺|客栈|店$|庙/.test(title(place))||['court','city','inn'].includes(place.biome));
    if(needsHall)assign({key:'#hall',role:'hall',name:'内厅',kind:'hall'},left);
    for(const [i,s]of stops.entries()){
        const kind=s.room==='#hall'?'hall':homeKind(s);
        let preferred=i===0?right:null;
        if(i>0&&kind==='dock'&&g.channel)preferred=coast.map(z=>offset(...z)).find(z=>free(z,kind));
        assign({key:s.key,role:'stop',stop:s,kind,name:s.label||s.title},preferred);
    }
    if(place.id==='mobei'||place.id==='tieyan'){
        for(const q of g.spots){
            if(q.role==='exit'||/帐/.test(q.stop?.title||'')){
                q.arch='camp';q.tint=place.id==='tieyan'?'west':'steppe';
            }
        }
    }
    if(!g.connected())throw new Error('街巷连接失败');
    const reserved=[g.start,...g.spots,...g.spots.filter(q=>q.entry).map(q=>q.entry)];
    // A landing should actually meet water. Keep the landing, every door
    // and the road in front of it walkable when shaping the inlet.
    for(const q of g.spots.filter(v=>v.kind==='dock')){
        for(const [a,b]of q.flip?[[0,-1],[1,0],[-1,0]]:[[-1,0],[0,1],[0,-1]]){
            const cells=[];
            for(let k=1;k<=3;k++)for(let j=-2;j<=2;j++)cells.push(at(q.x+a*k-b*j,q.y+b*k+a*j));
            if(cells.some(p=>g.blocked(p.x,p.y)||reserved.some(v=>distance(p,v)<1.1)))continue;
            for(const p of cells)reserve(g,p);
            if(!g.connected()){for(const p of cells)reserve(g,p,0,false);continue}
            g.pools.push({a:cells[0],b:cells.at(-1),boat:cells[7],berth:q});break;
        }
    }
    const nearApproach=p=>reserved.some(q=>distance(p,q)<1.73);
    const [big,medium,soft]=palettes[biome].map(z=>z.split(' '));
    const hard=[];
    for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){
        const p=at(x,y);
        if(nearApproach(p)||g.blocked(x,y))continue;
        const u=flip?y:x,v=flip?x:y;
        if(g.channel&&Math.abs(u-g.channel.v)<=1&&g.crossings.some(k=>v===k||v===k+1))continue;
        if(Math.abs(u-v)<1.75&&Math.abs(u-m)<6)continue;
        const boundary=x===1||y===1||x===size-2||y===size-2;
        const ratio=boundary?.56:village?.115:.17;
        if(r()>ratio)continue;
        const front=project(p,g.start);
        const nearby=Math.abs(front.y)<1.85&&Math.abs(front.x)<3.25;
        const kind=pick(r,r()<(boundary?.84:nearby?.29:.54)?big:medium);
        if(hard.some(q=>q.kind===kind&&distance(p,q)<(village?4.55:2.4)))continue;
        hard.push({...p,kind});
    }
    for(const a of hard){
        reserve(g,a);
        if(!g.connected()){reserve(g,a,0,false);continue}
        prop(g,a.x,a.y,a.kind,false,.89+r()*.29).solid=true;
    }
    for(let j=0;j<Math.round(size*2.1);j++){
        const x=1+Math.floor(r()*(size-2)),y=1+Math.floor(r()*(size-2)),p=at(x,y);
        if(nearApproach(p)||g.blocked(x,y))continue;
        if(distance(p,g.start)<3.2)continue;
        if(village&&!hard.some(q=>distance(q,p)<1.58))continue;
        prop(g,x,y,pick(r,soft),false,.75+r()*.41);
    }
    // The outside of a town can be seen between the foreground eaves.
    for(let j=0;j<size;j++)for(const p of [at(j,0),at(0,j),at(size-1,j),at(j,size-1)]){
        if(r()<.48&&(!g.channel||g.channel.v!==p[g.channel.axis])&&distance(p,corner)>3.5)
            prop(g,p.x,p.y,pick(r,big),false,1.08+r()*.42);
    }
    wildCountry(g,place.id);
    return finish(g);
}
