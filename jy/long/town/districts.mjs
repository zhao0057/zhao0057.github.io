// The three large maps have fixed fortifications, waterways, neighbourhoods
// and streets. The only objects with a story key come from the caller.
import {teaHills} from './tea-hills.mjs';
import {at,distance,random,pick} from '../roam/terrain.mjs';

const nearLake=[
    ['御街',29,27,[[26,26],[34,28],[26,32],[34,22],[21,32],[26,19],[20,25],[34,34],[21,19]]],
    ['西湖',13,29,[[14,23],[15,34],[8,27],[9,37],[5,20],[15,17],[11,44],[5,34]]],
    ['宫苑',21,9,[[18,8],[28,7],[23,12],[12,9],[33,12],[22,4],[8,15],[5,6]]],
    ['江岸',45,21,[[44,26],[43,14],[50,20],[46,6],[42,32],[52,29],[43,39],[50,10]]],
    ['六和塔',14,50,[[15,49],[7,49],[20,54],[25,47],[3,43],[5,55],[12,56],[21,43]]],
    ['牛家村',40,50,[[35,48],[42,52],[48,46],[31,54],[37,57],[49,54],[31,43],[44,42]]]
];
const atWall=[
    ['市街',34,32,[[29,30],[38,32],[34,26],[28,36],[43,28],[47,34],[45,23],[39,37]]],
    ['城门',31,20,[[26,23],[36,16],[19,16],[43,16],[14,23],[8,17],[52,18],[49,25]]],
    ['郭府',16,33,[[17,29],[11,34],[21,34],[14,40],[21,41],[12,25],[21,25],[16,35]]],
    ['校场',38,43,[[38,42],[26,43],[47,42],[32,45],[44,46],[27,39],[51,38],[34,38]]],
    ['汉水',19,9,[[14,6],[24,4],[35,5],[7,4],[44,4],[50,6],[5,14],[56,5]]],
    ['城外',37,53,[[29,54],[43,54],[19,54],[8,54],[54,51],[55,40],[55,29],[4,36],[4,24]]]
];
const atCourt=[
    ['城中',32,36,[[29,32],[37,35],[26,38],[38,41],[29,43],[44,33],[24,31]]],
    ['宫城',20,15,[[16,11],[25,18],[15,19],[25,10],[11,16],[29,15],[20,20]]],
    ['王府',45,16,[[41,10],[50,17],[41,20],[48,8],[46,24],[38,16],[53,10]]],
    ['万安寺',15,36,[[11,36],[17,40],[17,32],[9,43],[12,31],[22,38],[7,33]]],
    ['西郊',13,52,[[12,51],[23,53],[6,54],[18,55],[5,45],[23,48],[28,56]]],
    ['城外',47,50,[[44,51],[51,51],[38,53],[55,43],[36,43],[54,37],[43,56]]]
];
function cityArea(id,s,zones){
    const d=String(s.district||'');
    const index=zones.findIndex(z=>d===z.name);
    if(index>=0)return index;
    const t=d+s.title;
    if(id==='capital')return /宫中|书房|禁城|宝月楼|乾清宫/.test(t)?1:/福府|子爵府|王府/.test(t)?2:/万安寺/.test(t)?3:/陶然亭|西郊|药王庙/.test(t)?4:/城外|京郊/.test(t)?5:0;
    return (id==='hang'
        ?/牛家|野店|荒村/.test(t)?5:/六和|六合/.test(t)?4:/江岸|钱塘|江边|江面|码头|江畔/.test(t)?3:
            /宫|翠寒|御厨|大内/.test(t)?2:/湖|堤|断桥|孤山|画舫|曲院/.test(t)?1:0
        :/城外|大营|高台|岘山|堕泪/.test(t)?5:/汉水|汉江|江岸|码头/.test(t)?4:/校场|教场/.test(t)?3:
            /郭府|郭宅|内堂|芍药/.test(t)?2:/城门|城头|吊桥|北门|南门|城上/.test(t)?1:0);
}
const steps=[[1,0],[-1,0],[0,1],[0,-1]];
function names(s,d){
    const t=(s.label||s.title).replace(/^.*?[·•]/,'');
    return t||d;
}
function model(s,kind,city,district){
    const t=s.title,listed=s.landmark;
    if(listed==='boat')return 'embark';
    if(listed==='stall')return 'stall';
    // The Han River outing is a lookout beside a road stele, not a ferry.
    if(city==='xiang'&&s.key==='xy-han')return 'inscription';
    if(listed==='dock')return 'dock';
    if(/碑/.test(t))return 'inscription';
    if(/狮子峰|山岗|石岗/.test(t))return 'boulder';
    if(/提督府客厅/.test(t))return 'white';
    if(/提督府/.test(t))return 'yamen';
    if(/菜市/.test(t))return 'stall';
    if(/芍药亭|陶然亭/.test(t))return 'pavilion';
    if(/野店后园|天井/.test(t))return 'well';
    if(/里巷|上天竺道旁/.test(t))return 'gate';
    if(/药王庙|礼拜寺|太傅庙/.test(t))return 'mansion';
    if(city==='capital'&&/火塔|万安寺塔/.test(t))return 'pagoda';
    if(city==='capital'&&/宫城|王府/.test(district)&&['house','shop'].includes(kind))return 'imperial';
    if(listed==='camp'||/蒙古大营|毡帐|蒙古营/.test(t))return 'camp';
    if(listed==='tower'||/六和塔|六合塔/.test(t))return 'pagoda';
    if(listed==='stage'||/校场|高台|教场/.test(t))return 'platform';
    if(listed==='gate'||/北门|南门|城门|城楼|吊桥/.test(t))return 'gatehouse';
    if(listed==='boat'||listed==='dock'||/渡船|画舫|码头|船头/.test(t))return 'dock';
    if(listed==='shop'||kind==='shop')return district==='牛家村'?'cottage':'shop';
    if(listed==='court'&&!s.inside)return 'pavilion';
    if(listed==='court'||listed==='hall'||kind==='house'){
        if(district==='牛家村')return 'cottage';
        if(district==='宫苑'||/提督府|^襄阳·郭府$|亭|大堂/.test(t))return 'mansion';
        return city==='hang'?'white':'house';
    }
    if(/草|花|树|柳|林|松/.test(t))return 'tree';
    if(/碑/.test(t))return 'inscription';
    if(/桥/.test(t))return 'kiosk';
    if(/亭|堂|宴/.test(t))return 'pavilion';
    if(/扇|镖|店|市/.test(t))return 'stall';
    if(/营|旗/.test(t))return 'banner';
    if(/河|江|湖/.test(t))return 'dock';
    return kind;
}

export function layoutCity(g,place,stops,kit){
    const {hill,reserve,prop,hash,finish,homeKind}=kit;
    const id=place.id,hang=id==='hang',capital=id==='capital',r=random(g.seed^0xad51892);
    const city=g.city={id,patches:[],waters:[],bridges:[],road:[],walls:[],areas:[],pathways:[],belts:[],groves:[]};
    const {patches,waters,bridges,road,walls}=city;
    const zones=city.zones=(hang?nearLake:capital?atCourt:atWall).map(([name,x,y,plots],index)=>({name,x,y,plots,index}));
    city.region=(p)=>city.northCamp&&distance(p,city.northCamp)<3.96?zones[5]:
        zones.reduce((a,b)=>distance(a,p)<=distance(b,p)?a:b);
    g.village=true;
    g.start=hang?at(30,30):capital?at(33,35):at(33,31);
    const key=(x,y)=>g.index(x,y),free=(x,y)=>!g.blocked(x,y);
    const size=g.cols*g.rows,blocked=new Uint8Array(size),queue=new Uint16Array(size);
    const sentinel=new Uint8Array(size);
    for(let j=0;j<size;j++)if(j<g.cols||j>=size-g.cols||!(j%g.cols)||j%g.cols===g.cols-1)sentinel[j]=1;
    g.connected=()=>{
        blocked.set(sentinel);
        for(const k of g.solids)blocked[k]=1;
        const start=key(g.start.x,g.start.y);
        if(blocked[start])return false;
        let n=1;queue[0]=start;blocked[start]=1;
        for(let i=0;i<n;i++){
            const k=queue[i];
            for(let j=0;j<4;j++){
                const t=k+(j===0?1:j===1?-1:j===2?g.cols:-g.cols);
                if(!blocked[t]){blocked[t]=1;queue[n++]=t}
            }
        }
        return n+g.solids.size===(g.cols-2)*(g.rows-2);
    };
    const busy=new Set(),street=new Set(),wet=new Set();
    const tiles=(a,b,u,v,fn)=>{for(let y=b;y<=v;y++)for(let x=a;x<=u;x++)if(g.inside(x,y))fn(x,y,key(x,y))};
    const shade=(t,x,y,u,v)=>patches.push({t,x,y,u,v});
    const water=(x,y,u,v)=>{
        waters.push({x,y,u,v});
        tiles(x,y,u,v,(a,b,k)=>{wet.add(k);g.solids.add(k)});
    };
    const avenue=(x,y,u,v,t='stone')=>{
        road.push({x,y,u,v,t});
        tiles(x,y,u,v,(a,b,k)=>street.add(k));
    };
    const bridge=(x,y,u,v,style)=>{
        bridges.push({x,y,u,v,style});
        tiles(x,y,u,v,(a,b,k)=>{wet.delete(k);street.add(k);g.solids.delete(k)});
    };
    const decor=(x,y,kind,flip=false,scale=1,seed=0)=>{
        const p=prop(g,x,y,kind,false,scale);
        p.flip=flip;p.decoration=true;
        if(seed)p.seed=seed;
        return p;
    };
    const wall=(x,y,u,v,openings,kind='parapet')=>{
        const horizontal=x!==u;
        const section={x,y,u,v,openings,kind};
        walls.push(section);
        for(let i=0;i<=u-x+v-y;i++){
            const a=x+(horizontal?i:0),b=y+(horizontal?0:i),k=key(a,b);
            const j=horizontal?a:b;
            if(openings.some(n=>Math.abs(n-j)<=1)){
                street.add(k);
                if(openings.includes(j)){
                    const gate=decor(a,b,kind==='parapet'?'arch':kind==='vermillion'?'royalArch':'moon',horizontal);
                    gate.over=true;
                }
                continue;
            }
            if(!free(a,b))continue;
            g.solids.add(k);
            const v=decor(a,b,kind,horizontal);
            v.flag=kind==='parapet'&&(j%5===0||j===x||j===y);
        }
    };
    // Long and short edges always use grid coordinates. The bridges also
    // clear those exact cells, so the road in the picture is the one used.
    if(hang){
        shade('moss',2,1,34,16);shade('slate',16,4,26,15);
        shade('stone',18,17,47,38);shade('slate',23,23,36,34);
        shade('moss',10,42,26,56);shade('trail',32,41,51,52);
        shade('stone',39,11,49,33);
        water(-6,21,11,41);water(-6,18,7,20);water(-6,42,5,46);
        water(12,27,16,30);water(3,9,6,13);
        water(37,-5,39,35);water(40,18,58,19);
        water(54,-6,65,49);water(50,33,53,43);
        water(28,46,29,64);water(30,50,41,50);
        water(0,58,65,65);water(50,54,65,57);water(55,49,65,53);
        avenue(29,4,31,41);avenue(14,27,53,29);
        avenue(14,17,50,17);avenue(18,35,49,36);
        avenue(22,11,23,35,'slate');avenue(15,21,16,45,'trail');
        avenue(40,5,41,42,'slate');avenue(47,7,48,42,'trail');
        avenue(11,45,50,46,'trail');avenue(18,40,19,57,'stone');
        avenue(33,37,33,56,'trail');avenue(46,34,46,57,'trail');
        avenue(4,15,28,15,'trail');avenue(3,32,17,32,'stone');
        for(const j of [7,16,27,34])bridge(36,j,40,j+1,j===27?'jade':'stone');
        bridge(42,17,43,20,'wood');
        // The moon gate spans y=17..19. Join the two wharfs underneath
        // its opening so all three rows meet the path along the canal.
        bridge(47,17,52,20,'wood');
        for(const j of [45,54])bridge(27,j,30,j+1,'wood');
        bridge(33,49,34,51,'wood');
        bridge(11,28,17,29,'jade');
        // A low causeway traverses the lake, punctuated by open spans.
        for(const j of [21,31,40])bridge(7,j,8,j+2,'jade');
        bridge(7,24,8,30,'green');bridge(7,34,8,39,'green');
        bridge(8,33,12,34,'stone');bridge(11,32,14,33,'wood');
        wall(10,16,35,16,[16,23,30],'screenwall');
        wall(10,3,10,15,[9],'screenwall');
        wall(24,39,48,39,[30,40,46],'screenwall');
        wall(49,5,49,33,[11,18,28],'screenwall');
        wall(11,47,11,55,[51],'screenwall');
    }else if(capital){
        shade('stone',4,4,55,45);shade('slate',8,6,32,25);
        shade('moss',38,7,52,25);shade('stone',41,8,49,23);
        shade('moss',8,30,20,45);shade('stone',10,32,18,42);
        shade('trail',15,48,55,52);
        water(6,4,34,5);water(6,26,34,28);water(6,6,7,25);water(33,6,34,25);
        water(38,15,42,16);water(47,20,51,21);water(6,49,13,51);
        avenue(19,1,21,43,'stone');avenue(12,14,49,15,'slate');avenue(32,31,34,52,'slate');
        avenue(12,34,54,35,'trail');avenue(3,41,51,42,'stone');
        avenue(12,1,12,44,'stone');avenue(24,22,25,53,'trail');avenue(44,2,45,50,'stone');
        avenue(4,23,54,24,'stone');avenue(3,53,54,54,'trail');
        for(const k of [12,19,28]){
            bridge(k,3,k+1,6,'stone');bridge(k,25,k+1,29,'stone');
        }
        for(const x of [5,32])bridge(x,14,x+3,15,'jade');
        wall(8,6,32,6,[13,20,29],'vermillion');wall(8,25,32,25,[13,20,29],'vermillion');
        wall(8,7,8,24,[15],'vermillion');wall(32,7,32,24,[15],'vermillion');
        wall(37,6,52,6,[44],'screenwall');wall(37,26,52,26,[44],'screenwall');
        wall(37,7,37,25,[15,23],'screenwall');wall(52,7,52,25,[12,18],'screenwall');
        wall(7,30,7,43,[35,41],'screenwall');wall(20,30,20,43,[35,41],'screenwall');
        wall(3,46,53,46,[12,23,33,45],'parapet');wall(53,4,53,45,[12,18,35,42],'parapet');
    }else{
        shade('trail',2,4,57,18);shade('stone',9,21,51,48);
        shade('moss',9,23,23,46);shade('stone',10,27,20,39);
        shade('trail',25,38,49,46);shade('sand',29,40,47,45);
        shade('slate',26,22,46,34);shade('trail',19,51,56,56);
        water(-6,8,65,13);water(-5,14,12,15);water(45,6,65,7);
        water(16,36,18,37);
        avenue(30,3,32,55);avenue(13,5,15,53,'trail');avenue(44,7,46,55,'trail');
        avenue(4,17,55,18,'stone');avenue(7,26,54,27,'stone');
        avenue(5,31,54,33,'stone');avenue(9,44,53,45,'slate');
        avenue(3,51,57,52,'trail');avenue(23,24,24,44,'stone');
        avenue(28,35,51,36,'stone');
        for(const k of [13,30,44])bridge(k,7,k+2,14,k===30?'stone':'wood');
        wall(8,20,51,20,[14,31,45]);
        wall(8,48,51,48,[14,31,45]);
        wall(8,21,8,47,[26,32]);wall(51,21,51,47,[26,32,43]);
        wall(22,23,22,42,[27,32,39],'screenwall');
        wall(10,43,22,43,[14,19],'screenwall');
    }
    city.wet=wet;
    const reserved=p=>busy.has(key(p.x,p.y));
    const mark=(x,y,w=0)=>tiles(x-w,y-w,x+w,y+w,(a,b,k)=>busy.add(k));
    mark(g.start.x,g.start.y,2);
    // Large trees, unlit walls and awnings all use the same depth scheme.
    // Keep walkable approaches for props on both sides of every gate.
    for(const p of g.props.filter(p=>p.over))mark(p.x,p.y,1);
    for(const b of bridges)tiles(b.x,b.y,b.u,b.v,(a,b,k)=>busy.add(k));
    const freeDoor=(x,y,flip)=>at(x+(flip?0:2),y+(flip?2:0));
    function suitable(p,h,flip,wide,allowRoad=false){
        const {x,y}=p;
        if(x<2+h||y<2+h||x>58-h||y>58-h)return false;
        for(let v=y-h;v<=y+h;v++)for(let u=x-h;u<=x+h;u++){
            const k=key(u,v);
            if(!free(u,v)||busy.has(k)||!allowRoad&&street.has(k))return false;
        }
        if(h){
            const d=freeDoor(x,y,flip);
            if(!free(d.x,d.y)||reserved(d))return false;
        }
        const min=wide?4.65:h?4.0:2.9;
        return g.spots.every(q=>distance(q,p)>=Math.max(min,q.house?3.8:0));
    }
    function anchor(base,h,edge,wide=false){
        const options=[];
        for(let pass=0;pass<2;pass++){
            for(let radius=0;radius<=11;radius++)for(let u=-radius;u<=radius;u++)for(let v=-radius;v<=radius;v++){
                if(Math.max(Math.abs(u),Math.abs(v))!==radius)continue;
                const p=at(base.x+u,base.y+v);
                const face=edge??(p.x>=p.y);
                for(const flip of [face,!face]){
                    if(!suitable(p,h,flip,wide,pass===1))continue;
                    const goal=h?freeDoor(p.x,p.y,flip):p;
                    let cost=Math.hypot(u,v)+(flip===face?0:.42)+(street.has(key(goal.x,goal.y))?-.6:0);
                    if(pass&&street.has(key(p.x,p.y)))cost+=2;
                    options.push({p,flip,cost});
                    if(!h)break;
                }
                if(options.length>16)break;
            }
            options.sort((a,b)=>a.cost-b.cost);
            for(const {p,flip}of options){
                reserve(g,p,h);
                const ok=g.connected();
                reserve(g,p,h,false);
                if(ok)return {...p,flip};
            }
        }
        return null;
    }
    function assign(q,coord,optional=false){
        const h=['house','hall','shop'].includes(q.kind)?1:0;
        const p=anchor(at(coord[0],coord[1]),h,coord[2],q.arch==='pagoda'||q.arch==='mansion');
        if(!p){if(optional)return null;throw Error('城内缺位 '+id+' '+q.key)}
        const obj=hill(g,{...q,...p,seed:hash(g.seed+'/'+q.key)});
        mark(p.x,p.y,h+1);
        if(obj.entry)mark(obj.entry.x,obj.entry.y,1);
        return obj;
    }
    if(!g.connected())throw Error('城外道路未连 '+id);
    assign({role:'exit',name:'离开',key:'#exit',kind:'gate',arch:'gatehouse'},hang?[31,41]:capital?[31,48]:[35,50]);
    const groups=zones.map(()=>[]);
    const reservedRooms=new Map();
    const clusters=new Map();
    const roomFor=s=>{
        if(id==='hang'){
            if(/提督府/.test(s.title))return '提督府';
            if(/野店(大堂|·隔墙)?$/.test(s.title)&&s.inside)return '牛家村野店';
        }
        if(id==='xiang'&&/羊太傅庙/.test(s.title)&&s.inside)return '羊太傅庙';
        return '';
    };
    for(const s of stops){
        if(/^#room-[0245]$/.test(s.room)){
            const slots=reservedRooms.get(s.room)||[];
            reservedRooms.set(s.room,[...slots,s]);continue;
        }
        const group=cityArea(id,s,zones),same=roomFor(s);
        if(same){
            const others=clusters.get(same)||[];
            clusters.set(same,[...others,s]);
            if(others.length)continue;
        }
        groups[group].push(s);
    }
    for(const z of zones){
        let i=0,served=false;
        // A new optional event cannot evict a reserved room from its shop
        // frontage. The chapter locations take priority, then its room.
        function serveRoom(){
            if(served||![0,2,4,5].includes(z.index))return;
            served=true;
            const slots=z.plots,roomId='#room-'+z.index,entries=reservedRooms.get(roomId);
            const first=entries?.[0],label=first?names(first,z.name):z.index===0?'铺面':z.index===2?'侧厅':z.index===4?'亭阁':'民居';
            const q=assign({role:first?'stop':'hall',stop:first,members:entries,name:label,key:first?.key||roomId,
                insideId:roomId,kind:'hall',district:z.name,
                arch:hang?['shop','','mansion','','pavilion','cottage'][z.index]:capital?['shop','','imperial','','white','cottage'][z.index]:
                    ['shop','','house','','pavilion','house'][z.index]},slots[i%slots.length],!first);
            if(q)i++;
        }
        for(const s of groups[z.index]){
            if(s.type==='activity')serveRoom();
            const label=names(s,z.name),kind=homeKind(s),arch=model(s,kind,id,z.name);
            const inside=s.inside||s.inside===undefined&&['mansion','house','white','shop','cottage','pagoda'].includes(arch);
            const large=inside||['pagoda','camp','mansion','platform','gatehouse'].includes(arch);
            if(id==='xiang'&&s.key==='xy-door'){
                g.spots.push({x:31,y:21.57,role:'stop',key:s.key,name:label,district:z.name,
                    entry:at(31,22),kind:'sign',arch:'sign',stop:s,seed:hash(s.key)});
                mark(31,22);i++;continue;
            }
            if(id==='xiang'&&arch==='gatehouse'&&!inside){
                const [x,y]=/南门/.test(s.title)?[31,48]:/城头|城墙|城垛/.test(s.title)?[14,20]:[31,20];
                const wallGate=g.props.findIndex(p=>p.over&&p.x===x&&p.y===y);
                if(wallGate>=0){
                    const [gate]=g.props.splice(wallGate,1);
                    const entry=at(x,y===48?47:19);
                    g.spots.push({...gate,role:'stop',key:s.key,stop:s,name:label,arch:'arch',entry,district:z.name});
                    mark(entry.x,entry.y);i++;continue;
                }
            }
            const northCamp=id==='xiang'&&s.key==='xy-camp';
            const slot=northCamp?[36,15]:z.plots[i%z.plots.length];
            const q=assign({role:'stop',name:label,district:z.name,key:s.key,stop:s,
                kind:inside?(arch==='shop'?'shop':'house'):large?'hall':kind,arch},slot);
            if(northCamp)city.northCamp=q;
            const room=roomFor(s);
            if(room){
                q.roomName=room;
                q.name=room;
                q.members=clusters.get(room);
            }
            if(arch==='embark'){
                q.arch='dock';
                let anchor;
                for(let j=0;j<=3&&!anchor;j++)for(let k=0;k<=3;k++){
                    const x=q.x-j,y=q.y+k;
                    if(wet.has(key(x,y))){anchor=at(x,y);break}
                }
                if(anchor){
                    q.hull=anchor;
                    q.arch='dock';q.seed=hash(q.key);
                }
            }
            if(large&&!inside){
                q.house=false;q.kind='marker';q.large=true;
            }
            i++;
        }
        serveRoom();
    }
    for(const z of zones){
        const preferred=z.index===0?[g.start.x+2,g.start.y-2]:[z.x,z.y];
        const s=assign({role:'sign',key:'#sign-'+z.index,name:z.name+'·路标',kind:'sign',district:z.name},preferred,true);
        if(s)z.sign=s;
    }
    // A second room in one building remains addressable in the chart.
    // It shares the door location and has its own contact in the interior.
    const aliases=[];
    for(const q of g.spots)for(const s of q.members?.slice(1)||[]){
        aliases.push({...q,key:s.key,alias:q.key,stop:s,name:names(s,q.district)});
    }
    // The primary paths and the clear zone around each doorway survive
    // all scenery passes. The city remains connected without teleporting.
    const entries=new Set(g.spots.map(q=>q.entry&&key(q.entry.x,q.entry.y)).filter(Boolean));
    const canPlace=(x,y,soft)=>free(x,y)&&!busy.has(key(x,y))&&!entries.has(key(x,y))&&
        (soft||!street.has(key(x,y)));
    function furnish(x,y,kind,scale=1,soft=false){
        if(!canPlace(x,y,soft))return false;
        const k=key(x,y);
        if(!soft){
            g.solids.add(k);if(!g.connected()){g.solids.delete(k);return false}
        }
        if(id==='xiang'&&kind==='stall'&&x>=24&&x<=30&&y>=38&&y<=44){
            // The parade ground needs clear sightlines to the command stand.
            kind=y>=43?'rack':y>=40?'swordstand':'cart';
        }
        if(hang&&x===46&&y===26&&kind==='bamboo')kind='basket';
        if(capital&&x===31&&y===45&&kind==='willow')kind='basket';
        const p=prop(g,x,y,kind,false,scale);
        p.solid=!soft;
        busy.add(k);
        return true;
    }
    city.canPlace=canPlace;
    const frontBuildings=hang?
        [[21,22],[26,38],[17,36],[25,11],[42,23],[47,13],[14,42],[53,15],[39,45],[44,55],[7,5],[19,53]]:
        capital?[[10,9],[16,22],[26,22],[39,8],[49,22],[47,39],[44,33],[25,32],[26,43],[4,42],[35,53],[55,55]]:
        [[40,24],[47,31],[26,27],[32,37],[48,37],[24,16],[11,29],[18,40],[54,35],[49,55],[40,53],[25,5]];
    for(const [i,[a,b]]of frontBuildings.entries()){
        const p=anchor(at(a,b),1,i%2===0,false);
        if(!p||distance({x:a,y:b},p)>5.4)continue;
        reserve(g,p,1);mark(p.x,p.y,1);
        const arch=hang?(b>=42?'cottage':i%4===1?'shop':i%3===0?'pavilion':'white'):
            capital?(b<24?'imperial':a<10?'pavilion':b>=49?'cottage':i%2?'shop':'house'):
            (b>=50?'camp':i%4===0?'shop':i%3===1?'pavilion':'house');
        const q=decor(p.x,p.y,arch,p.flip);
        q.arch=arch;q.house=true;q.name='';
    }
    // Market corners leave a clear diagonal and a two-way path past every
    // threshold. Pack merchandise together, not in a random line of stalls.
    const gathering=hang?[
        [27,30,reservedRooms.has('#room-0')?'stall':'maskstall',true],[28,30,'basket'],[26,29,'sack'],[32,26,'willow'],[31,26,'bench'],
        [29,33,'counter'],[28,33,'silkcase'],[33,32,'bannerstand'],[34,30,'lantern'],[35,29,'tray'],
        [34,28,'board'],[33,28,'stool'],[28,24,'plum'],[26,33,'plum'],[34,35,'barrel'],[24,30,'well'],
        [28,28,'festoon',false,true]
    ]:capital?[
        [35,30,'festoon',false,true],[33,31,'lantern'],[31,38,'stall'],[30,38,'basket'],[32,39,'plum'],
        [37,34,'sack'],[36,34,'rack'],[37,33,'cart'],[33,40,'bannerstand'],[37,30,'willow'],
        [35,38,'board'],[35,39,'stool'],[29,36,'drum'],[26,34,'counter']
    ]:[
        [30,28,'bannerstand'],[31,28,'rack'],[30,33,'counter'],[29,33,'basket'],[33,34,'cart'],
        [34,34,'sack'],[35,35,'stall'],[35,28,'bench'],[36,27,'plum'],[36,28,'board'],
        [28,31,'lantern'],[33,27,'drum'],[29,35,'well'],[32,26,'pine']
    ];
    for(const [x,y,kind,flip,over]of gathering){
        if(!free(x,y)||entries.has(key(x,y))||g.spots.some(s=>distance(s,at(x,y))<1.15))continue;
        if(!over){
            g.solids.add(key(x,y));if(!g.connected()){g.solids.delete(key(x,y));continue}
        }
        const p=decor(x,y,kind,flip);p.solid=!over;p.over=over;busy.add(key(x,y));
    }
    // Hand-picked details that identify the place even before a nameplate
    // comes into view. These are city furnishings, with no game actions.
    const group=(list,kind,scale=1)=>{
        for(const [x,y]of list)furnish(x,y,kind,scale);
    };
    if(hang){
        group([[26,29],[24,28],[34,31],[21,24],[35,25],[41,20],[19,34],[25,32],[42,30]],'stall');
        group([[12,22],[12,26],[13,33],[7,43],[10,46],[16,20],[36,11],[39,41],[12,36]],'willow',1.18);
        group([[3,5],[5,14],[11,13],[17,14],[27,14],[24,8],[10,52],[16,53],[20,55]],'plum');
        group([[50,30],[54,44],[42,15],[41,24],[44,16],[45,29]],'crate');
        group([[50,26],[52,13],[48,21],[47,45],[32,47]],'cart');
        group([[35,47],[47,51],[21,31]],'well');
    }else if(capital){
        group([[17,13],[23,13],[28,16],[23,23],[23,11],[10,19],[47,14],[43,22],[14,38]],'pine',1.2);
        group([[28,36],[31,37],[36,36],[29,40],[38,34],[49,36],[48,40]],'stall');
        group([[39,16],[49,21],[5,50],[14,52],[9,45],[38,12]],'willow',1.2);
        group([[19,21],[24,20],[38,23],[15,43],[44,30]],'cart');
        group([[15,31],[16,42],[29,14],[39,17]],'plum');
    }else{
        group([[12,28],[19,26],[18,34],[19,42],[13,37],[13,41]],'plum');
        group([[38,23],[44,31],[35,29],[27,29],[36,36],[39,29]],'stall');
        group([[25,41],[28,47],[38,46],[48,39],[33,39],[47,45]],'drum');
        group([[27,42],[31,38],[39,39],[44,42],[46,47],[35,46],[55,50],[15,51]],'banner',1.45);
        group([[27,18],[38,14],[47,17],[22,53],[43,53],[28,25],[40,33]],'cart');
        group([[14,54],[17,57],[7,56],[6,23],[5,24],[3,29],[53,36],[57,42]],'boulder');
    }
    for(const a of road){
        const vertical=a.u-a.x<a.v-a.y;
        for(let n=2;n<(vertical?a.v-a.y:a.u-a.x);n+=hang?5:6){
            const side=r()<.5;
            const x=vertical?(side?a.x-1:a.u+1):a.x+n;
            const y=vertical?a.y+n:side?a.y-1:a.v+1;
            furnish(x,y,pick(r,hang||capital?['lantern','willow','plum','stall','bamboo']:['banner','lantern','cart','pine','stall']));
        }
    }
    const tall=['pine','tree','tree','bamboo','plum'];
    for(let y=1;y<60;y++)for(let x=1;x<60;x++){
        const edge=Math.min(x,y,60-x,60-y)<3;
        const open=hang?(x<18||y<16||y>40):capital?(x<4||x>52||y>47||y<5):(x<8||x>51||y<17||y>48);
        const yard=!hang&&!capital&&x>23&&y>37&&x<49&&y<46;
        if(!free(x,y)||street.has(key(x,y))||busy.has(key(x,y)))continue;
        if(r()< (edge?.35:open?.135:yard?.015:.072)){
            const kind=pick(r,open?tall:yard?['flag','drum']:['plum','tree','lantern','bamboo','jar','barrel','cart','stall']);
            // Keep the sightline across the Han River stele and its pavilion.
            const bank=id==='xiang'&&((x===24&&y===6)||(x===26&&y===4));
            furnish(x,y,bank?'bush':kind,.85+r()*.39);
        }else if(open&&r()<.061)furnish(x,y,pick(r,['flowers','bush','stone']),.71+r()*.45,true);
    }
    for(const q of g.spots.filter(v=>v.hull)){
        const hull=/小舟|小船|扁舟/.test(q.name)?'skiff':'barge';
        const p=decor(q.hull.x,q.hull.y,hull,false,1);
        p.arch=hull;p.float=true;p.berth=q;
    }
    for(const [x,y]of hang?[[5,22],[9,24],[3,30],[10,37],[15,27],[38,23],[38,3],[55,23],[56,32],[40,18]]:
        capital?[[18,5],[24,27],[7,9],[34,22]]:[[8,10],[17,11],[22,9],[27,12],[37,10],[48,8],[57,11]]){
        if(!wet.has(key(x,y))||g.spots.some(q=>q.hull&&distance(q.hull,at(x,y))<2.6))continue;
        const boat=decor(x,y,'boat',x%2===0,1.34+r()*.81);boat.float=true;
        if(hang&&x===40&&y===18){
            // The short canal here runs across the main stream. Keep the
            // bow clear of the wood bridge and both banks at full sway.
            boat.flip=false;boat.y+=.54;boat.x-=.18;
            if(boat.seed%3===0)boat.seed++;
        }
    }
    for(const k of wet)if(r()<.094){
        const x=k%g.cols,y=Math.floor(k/g.cols);
        if(hang&&x<16)decor(x,y,'lotus',false,.69+r()*.78);
    }
    if(!g.connected()||[...entries].some(k=>g.solids.has(k)))throw Error('街路不通 '+id);
    delete city.canPlace;
    // Swap two occupied single-cell plots after the seeded layout. This
    // preserves every walkable tile, including old saved positions.
    function swapPlot(name,x,y,kind,replace=kind){
        const site=g.spots.find(p=>p.key===name);
        const decor=g.props.find(p=>p.solid&&p.x===x&&p.y===y&&p.kind===kind);
        if(!site||site.house||!decor||!g.blocked(site.x,site.y)||!g.blocked(x,y))return;
        Object.assign(decor,{x:site.x,y:site.y,col:site.x,row:site.y,kind:replace});
        site.x=x;site.y=y;
        return site;
    }
    if(capital){
        swapPlot('150.6',35,38,'board');
        swapPlot('bj-street',33,40,'bannerstand');
    }
    // Preserve the gate approach during the seeded layout. The sign and
    // its cast stand on the western verge, clear of the market awning.
    if(id==='xiang'){
        // The public notice is outside the gate, on the bridge approach.
        // Keep its post within the occupied plot, just past the tiled eaves.
        const notice=swapPlot('#sign-1',28,15,'plum','barrel');
        if(notice){notice.x+=.47;notice.y-=.47}
        const post=g.spots.find(q=>q.key==='xy-door');
        if(post&&free(29,23))Object.assign(post,{x:29,y:22.57,entry:at(29,23)});
    }
    if(hang)teaHills(g);
    g.spots.push(...aliases);
    return finish(g);
}
