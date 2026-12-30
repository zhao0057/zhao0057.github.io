// Layout primitives use the existing world grid and art. Streets are not
// pictures of possible routes: the gate and bridge remove actual obstacles.
import {at,random,pick,distance} from '../roam/terrain.mjs';

export function blocks(place,stops,seed,kit,size,start,areas,biome='city'){
    const {board,hill,reserve,prop,hash,finish}=kit;
    const id=place.id,g=board(size,biome,seed),r=random(seed^0x735e21);
    const byId=new Map(stops.map(s=>[s.key,s]));
    const city=g.city={id,patches:[],road:[],walls:[],bridges:[],waters:[],wet:new Set()};
    const zones=city.zones=areas.map(([name,x,y],index)=>({name,x,y,index}));
    city.region=p=>zones.reduce((a,b)=>distance(a,p)<=distance(b,p)?a:b);
    g.start=at(...start);g.village=true;
    const locked=new Set(),street=new Set(),key=(x,y)=>g.index(x,y);
    function each(x,y,u,v,action){
        for(let j=Math.max(1,y);j<=Math.min(size-2,v);j++)
            for(let i=Math.max(1,x);i<=Math.min(size-2,u);i++)action(key(i,j),i,j);
    }
    const spare=(x,y,w=1)=>each(x-w,y-w,x+w,y+w,k=>locked.add(k));
    spare(...start,1);
    const ground=(t,x,y,u,v)=>city.patches.push({x,y,u,v,t});
    const road=(x,y,u,v,t='stone')=>{
        city.road.push({x,y,u,v,t});
        each(x,y,u,v,k=>street.add(k));
    };
    function water(x,y,u,v){
        city.waters.push({x,y,u,v});
        each(x,y,u,v,k=>{city.wet.add(k);g.solids.add(k)});
    }
    function bridge(x,y,u,v,style='stone'){
        city.bridges.push({x,y,u,v,style});
        each(x,y,u,v,k=>{g.solids.delete(k);city.wet.delete(k);locked.add(k);street.add(k)});
    }
    function decorated(x,y,kind,flip=false,design='',scale=1){
        const p=prop(g,x,y,kind,false,scale);
        Object.assign(p,{decoration:true,arch:kind,town:id,flip,design});
        return p;
    }
    function wall(x,y,u,v,openings=[],kind='parapet',broken=false){
        const flip=x!==u,fort=kind==='parapet';
        city.walls.push({x,y,u,v,openings,kind});
        for(let i=0;i<=u-x+v-y;i++){
            const a=x+(flip?i:0),b=y+(flip?0:i),j=flip?a:b,k=key(a,b);
            if(openings.some(n=>Math.abs(j-n)<=1)){
                // The facade spans three squares. The side piers are
                // solid masonry, only the central arch can be walked through.
                if(!broken&&!openings.includes(j))g.solids.add(k);
                if(!broken&&openings.includes(j)){
                    const p=decorated(a,b,fort?'arch':'moon',flip,fort?'gate':'porch');
                    p.over=true;
                }
                spare(a,b,1);continue;
            }
            if(g.blocked(a,b))continue;
            g.solids.add(k);
            const p=decorated(a,b,kind,flip,fort?'wall':'courtyard');
            p.solid=true;
        }
    }
    function yard(x,y,u,v,doors={},kind='screenwall'){
        wall(x,y,u,y,doors.n,kind,doors.broken);
        wall(x,v,u,v,doors.s,kind,doors.broken);
        wall(x,y+1,x,v-1,doors.w,kind,doors.broken);
        wall(u,y+1,u,v-1,doors.e,kind,doors.broken);
    }
    function vacant(x,y,w=0){
        for(let a=x-w;a<=x+w;a++)for(let b=y-w;b<=y+w;b++)if(g.blocked(a,b))return false;
        return true;
    }
    function building(x,y,flip,arch='house',design='home'){
        if(!vacant(x,y,1))throw Error(id+' 地块重叠 '+x+','+y);
        reserve(g,at(x,y),1);spare(x,y);
        const q=decorated(x,y,arch,flip,design);
        q.house=true;q.name='';q.solid=true;
        return q;
    }
    function stop(name,x,y,kind,arch,flip=false,design='',district='',label=''){
        const s=byId.get(name),house=['house','shop','hall'].includes(kind);
        // Some reader states omit an episode entirely. Its building stays
        // in place and receives no key, speaker, cue, reward or map marker.
        if(!s&&!name.startsWith('#')){
            if(house)building(x,y,flip,arch,design);
            return null;
        }
        if(!vacant(x,y,house?1:0))throw Error(id+' 地点重叠 '+name);
        const role=s?'stop':name==='#exit'?'exit':'sign';
        const q=hill(g,{x,y,role,kind,arch,design,town:id,flip,key:name,stop:s,
            district:district||city.region(at(x,y)).name,name:label||s?.label||s?.title||'路标',seed:hash(id+'/'+name)});
        if(arch==='marker')delete q.arch;
        spare(x,y,house?2:1);
        if(q.entry)spare(q.entry.x,q.entry.y,1);
        return q;
    }
    const house=(k,x,y,flip=true,arch='house',design='',district='',label='')=>
        stop(k,x,y,arch==='shop'?'shop':'house',arch,flip,design,district,label);
    const spot=(k,x,y,arch='inscription',flip=false,district='',label='')=>
        stop(k,x,y,arch,arch,flip,'',district,label);
    const sign=(n,x,y)=>{zones[n].sign=spot('#sign-'+n,x,y,'sign',false,zones[n].name,zones[n].name+'·路标')};
    const exit=(x,y,flip=false,arch='gate')=>spot('#exit',x,y,arch,flip,'','离开');
    function float(x,y,kind='boat',flip=false){
        if(!city.wet.has(key(x,y)))return;
        const p=decorated(x,y,kind,flip);
        p.float=true;return p;
    }
    // The same four-way reachability check as Ground.connected, with storage
    // reused while placing a few hundred individual garden and market pieces.
    const empty=new Uint8Array(size*size),seen=empty.slice(),queue=new Uint16Array(size*size);
    for(let i=0;i<size;i++){
        empty[key(0,i)]=empty[key(size-1,i)]=empty[key(i,0)]=empty[key(i,size-1)]=1;
    }
    const shifts=[1,-1,size,-size];
    function connected(){
        seen.set(empty);for(const k of g.solids)seen[k]=1;
        const k=key(g.start.x,g.start.y);if(seen[k])return false;
        queue[0]=k;seen[k]=1;let length=1;
        for(let i=0;i<length;i++){
            const u=queue[i];
            for(let t=0;t<4;t++){
                const v=u+shifts[t];
                if(!seen[v]){seen[v]=1;queue[length++]=v}
            }
        }
        return length+g.solids.size===(size-2)**2;
    }
    function furnish(x,y,kind,scale=1,soft=false,flip=false,planned=false){
        const k=key(x,y);
        if(g.blocked(x,y)||locked.has(k)||!planned&&street.has(k))return;
        const h=((x-g.start.x)+(y-g.start.y))*.25;
        if(h>0&&h<1.43&&Math.abs(x-g.start.x-y+g.start.y)<1.55&&!soft)return;
        if(!soft){
            g.solids.add(k);
            if(!connected()){g.solids.delete(k);return}
        }
        const p=prop(g,x,y,kind,false,scale);
        p.flip=flip;p.solid=!soft;locked.add(k);return p;
    }
    function group(kind,rows,scale=1,soft=false){
        for(const [x,y,flip=false]of rows)furnish(x,y,kind,scale,soft,flip,true);
    }
    function fill(decide){
        if(!connected())throw Error(id+' 街道未连通');
        for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){
            const k=key(x,y);
            if(g.blocked(x,y)||street.has(k)||locked.has(k))continue;
            const terrain=decide(x,y);
            if(!terrain)continue;
            const [chance,list,small]=terrain;
            if(r()<chance)furnish(x,y,pick(r,list),.88+r()*.27);
            else if(small&&r()<.095)furnish(x,y,pick(r,small),.73+r()*.41,true);
        }
    }
    function ready(arrival,signAt){
        // Swap two solid fixtures instead of re-reserving lots. Moving a
        // reservation before fill would change the whole street's random
        // sequence and could put a cart on an old saved position.
        if(signAt){
            const post=zones[0].sign,[x,y]=signAt;
            const lamp=g.props.find(q=>q.kind==='lantern'&&q.solid&&q.x===x&&q.y===y);
            if(!post||!lamp)throw Error(id+' 路标缺少灯座');
            Object.assign(lamp,{x:post.x,col:post.x,y:post.y,row:post.y});
            Object.assign(post,{x,y});
        }
        // Street furniture depends on the original reserved crossing. Pick
        // the visitor's landing after furnishing so it cannot reroll a city.
        if(arrival){
            const p=at(...arrival);
            if(!street.has(key(p.x,p.y))||!g.clear(p))throw Error(id+' 落脚点不在街道上');
            g.start=p;
        }
        if(!connected()||g.spots.some(q=>q.entry&&g.blocked(q.entry.x,q.entry.y)))throw Error(id+' 出入口未连通');
        // Future stories that do not yet have a physical plot use the
        // caller's ordinary layout. Never discard a newly added episode.
        if(stops.some(s=>!g.spots.some(q=>s.key===q.key)))return null;
        return finish(g);
    }
    return {g,city,r,ground,road,water,bridge,wall,yard,building,house,spot,sign,exit,float,group,fill,ready,spare,byId};
}
export const green=[.194,['tree','bamboo','bamboo','plum','rock'],['flowers','bush','stone']];
export const wood=[.298,['tree','pine','tree','rock','bamboo'],['bush','stone']];
export const fields=[.115,['pine','rock','boulder','tree'],['bush','stone']];
export const bank=[.173,['willow','bamboo','rock','tree'],['bush','stone']];
export const alleys=[.073,['cart','lantern','jar','plum','willow','bamboo','basket','barrel']];
