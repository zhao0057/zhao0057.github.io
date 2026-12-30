// The world uses column / row units. Only the camera projects them into the diamond view.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const at=(x,y)=>({x,y});
export const copy=p=>at(p.x,p.y);
export const project=(a,b)=>at((a.x-b.x-a.y+b.y)*.5,(a.x-b.x+a.y-b.y)*.25);
export const inverse=(x,y)=>at(x+2*y,2*y-x);
export const norm=p=>{const d=Math.hypot(p.x,p.y)||1;return at(p.x/d,p.y/d)};
export const near=(a,b,t)=>at(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
export function random(seed){
    let s=seed|0;
    return ()=>{s=(Math.imul(1664525,s)+1013904223)|0;return (s>>>0)/4294967296};
}
export function pick(r,list){return list[Math.floor(r()*list.length)]}
export function shuffled(r,list){
    const v=list.slice();
    for(let i=v.length-1;i>0;i--){
        const j=Math.floor(r()*(i+1));
        [v[i],v[j]]=[v[j],v[i]];
    }
    return v;
}

// Small groups of props leave lanes for the traveller. Numbers describe their
// centres in the authored 15 by 15 layout, not the strength of a game object.
const plans={
    inn:   ['table stool books lantern crate barrel urn','books table barrel lantern','3,4:x 7,3:d 10,5:r 5,8:x 8,7:k 5,11:d 11,9:x 8,11:k'],
    grass: ['rock bush tree flowers stone pine bamboo','bush flowers stone','5,3:d 9,3:k 3,8:k 7,6:r 11,7:x 6,10:d 9,9:d 3,11:k'],
    desert:['rock stone boulder rock stone bush','rock stone','4,4:k 8,3:x 10,6:r 6,6:d 3,9:r 7,10:x 11,9:d'],
    snow:  ['pine rock pine stone boulder bush','pine rock stone','3,5:d 5,3:k 9,4:x 12,6:d 7,7:r 4,10:x 8,11:d 10,9:k'],
    cave:  ['rock stone boulder column rock','rock stone rock','3,5:r 7,3:x 9,5:k 5,7:k 11,8:d 4,11:r 7,10:x 10,10:d'],
    temple:['statue lantern pine altar urn bamboo stone','lantern pine urn','4,4:k 10,4:k 7,5:d 4,8:d 10,8:d 3,11:x 7,10:r 11,11:x'],
    city:  ['crate barrel table sign urn lantern tree','barrel lantern urn','4,3:r 9,4:x 4,7:d 7,6:k 11,7:r 7,10:d 3,11:k 10,11:k'],
    river: ['bush flowers bamboo stone rock tree bamboo','bamboo bush flowers','3,4:d 7,3:x 10,5:r 6,7:r 9,8:d 4,10:x 8,11:k 12,10:k'],
    court: ['lantern column table stool books lantern column','lantern table stool','4,4:x 10,4:x 7,3:d 4,8:r 10,8:r 7,7:k 3,11:x 11,11:x 7,11:d'],
    woods: ['tree bush pine bamboo rock flowers stone','pine bamboo tree','4,3:k 9,3:r 3,7:x 6,6:r 11,6:k 4,10:d 8,9:k 11,11:d'],
    ship:  ['crate barrel crate flag lantern urn stool','barrel crate flag','4,3:d 10,3:r 7,5:k 4,7:d 10,7:d 6,10:x 9,10:r 3,11:k'],
    peak:  ['rock pine stone boulder bush bamboo pine','rock pine stone','4,4:x 8,3:d 3,7:d 6,7:x 10,6:r 11,9:k 4,10:k 8,11:d']
};
const offsets={k:[[0,0],[0,1],[1,0]],d:[[0,0],[1,0],[2,0]],r:[[0,0],[0,1],[0,2]],x:[[0,0],[-1,0],[1,0],[0,-1]]};
const allSteps=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1],[1,1],[-1,-1]];
// Furniture belongs to a room, not to its enclosing railing. Constrain
// large pieces to authored clusters and leave the centre open to the player.
const roomsByUse={
    inn:['2,5:books barrel','2,8:table stool','3,11:lantern urn','6,11:table stool','9,10:barrel','6,3:table stool',
        '10,3:books lantern','10,8:table stool','7,7:column','12,6:crate','4,6:column'],
    court:['4,3:column','11,3:column','7,4:table books','2,6:lantern','11,6:lantern','4,8:table stool',
        '10,9:column','5,11:lantern','9,11:column','12,11:pine','2,10:bamboo'],
    temple:['4,4:statue','10,4:statue','3,9:column','11,9:column','7,3:altar lantern',
        '8,10:pine','4,11:bamboo','12,6:flag','2,6:urn','6,7:fire','9,7:books'],
    city:['2,4:table stool','8,3:cart crate','3,8:lantern urn','7,6:flag','11,7:cart',
        '6,10:table stool','10,10:tree','4,6:barrel','12,4:sign','9,8:barrel','2,10:crate'],
    ship:['3,4:crate barrel','7,3:column','11,3:flag','3,7:barrel urn','7,7:column','10,6:crate crate',
        '5,10:flag','7,11:table','10,11:barrel','11,8:lantern','4,9:stool','2,11:crate']
};
const isLow=new Set(['stool','bush','flowers','stone','altar','crate','urn','barrel']);
const radius=.236;
const cell=p=>at(Math.round(p.x),Math.round(p.y));

export class Ground {
    constructor({seed,biome,facts}){
        const r=random(seed^0x71c3a95d);
        const [large,minor,pattern]=plans[biome]||plans.grass;
        const taller=large.split(' '),smaller=minor.split(' ');
        this.cols=this.rows=15;
        this.solids=new Set();
        this.props=[];
        this.interiors=[];
        this.soft=new Set();
        this.kind=biome;
        this.start=at(pick(r,[10,11,12]),pick(r,[10,11]));
        this.exit=at(pick(r,[2,3,4]),pick(r,[2,3]));
        const flip=r()<.5;
        const rotate=(x,y)=>flip?at(y,x):at(x,y);
        // Sites stay separated even if later chapters reuse the same garden.
        const rooms=[
            rotate(10+Math.floor(r()*3),5+Math.floor(r()*3)),
            rotate(5+Math.floor(r()*2),3+Math.floor(r()*3)),
            rotate(3+Math.floor(r()*2),9+Math.floor(r()*3)),
            rotate(7,8),rotate(8,12),rotate(12,3)
        ];
        this.sites=facts.map((f,i)=>{
            const p=rooms[i]||this.spare([this.start,this.exit,...rooms],r);
            return {...p,index:i};
        });
        const reserve=[this.start,this.exit,...this.sites];
        // Markers are overlaid on open ground, including unrevealed sites.
        // A hidden clue or a future exit must never be an invisible wall.
        this.rest=at(this.start.x+1,this.start.y);
        const clear=p=>reserve.every(q=>distance(p,q)>1.48)&&distance(p,this.rest)>1.2;
        const indoor=roomsByUse[biome];
        const place=(p,kind,solid=true)=>{
            const key=this.index(p.x,p.y);
            if(this.soft.has(key)||this.solids.has(key)||!clear(p)||!this.inside(p.x,p.y))return;
            if(this.props.some(q=>q.kind===kind&&distance(p,q)<2.36))return;
            const a=project(p,this.start);
            if(Math.abs(a.x)<.42&&a.y<-.24&&a.y> -1.3)return;
            if(solid){
                this.solids.add(key);
                if(!this.connected()){this.solids.delete(key);return}
            }else this.soft.add(key);
            this.props.push({x:p.x,y:p.y,col:p.x,row:p.y,seed:Math.floor(r()*0x7fffffff),biome,kind,solid,low:isLow.has(kind)});
        };
        if(indoor){
            for(const group of indoor){
                const [coord,objects]=group.split(':');
                const [x,y]=coord.split(',').map(Number);
                const [major,small]=objects.split(' ');
                const dx=r()<.24?-1:0,dy=r()<.25?1:0;
                const p=rotate(x+dx,y+dy);
                place(p,major);
                if(small&&r()<.83)place(rotate(x+dx+1,y+dy),small);
            }
        }else for(const part of pattern.split(' ')){
            const [a,shape]=part.split(':');
            const [x,y]=a.split(',').map(Number);
            const kind=pick(r,taller);
            for(const [i,[u,v]] of offsets[shape].entries()){
                if(i>1&&r()<.26)continue;
                const p=rotate(x+u,y+v);
                const k=i===0?kind:pick(r,smaller);
                place(p,k,!['flowers','bush'].includes(k));
            }
        }
        // Isolated pockets of cover and a handful of small silhouettes.
        for(let j=0;j<(indoor?6:13);j++){
            const p=at(1+Math.floor(r()*13),1+Math.floor(r()*13));
            const k=pick(r,taller);
            place(p,k,!['flowers','bush'].includes(k));
        }
        // Edge pieces are scenery, outside the playable path.
        if(!indoor)for(let j=0;j<15;j++){
            for(const p of [at(j,0),at(0,j),at(14,j),at(j,14)]){
                if(r()>.315)continue;
                const k=pick(r,taller);
                if(this.props.some(q=>distance(p,q)<(q.kind===k?2.62:1.01)))continue;
                this.props.push({...p,col:p.x,row:p.y,seed:Math.floor(r()*0x7fffffff),biome,kind:k,low:isLow.has(k),solid:false});
            }
        }
        for(let y=1;y<14;y++)for(let x=1;x<14;x++)if(!this.blocked(x,y))this.interiors.push(at(x,y));
    }
    spare(reserve,r){
        const options=[];
        for(let y=2;y<13;y++)for(let x=2;x<13;x++){
            const p=at(x,y);
            if(reserve.every(q=>distance(q,p)>2))options.push(p);
        }
        const p=pick(r,options)||at(12,9);reserve.push(p);return p;
    }
    index(x,y){return y*this.cols+x}
    inside(x,y){return x>=1&&x<this.cols-1&&y>=1&&y<this.rows-1}
    blocked(x,y){return !this.inside(x,y)||this.solids.has(this.index(x,y))}
    connected(){
        const seen=new Set([this.index(this.start.x,this.start.y)]),queue=[this.start];
        for(let i=0;i<queue.length;i++){
            const p=queue[i];
            for(let j=0;j<4;j++){
                const x=p.x+allSteps[j][0],y=p.y+allSteps[j][1],key=this.index(x,y);
                if(!this.blocked(x,y)&&!seen.has(key)){queue.push(at(x,y));seen.add(key)}
            }
        }
        return queue.length+this.solids.size===(this.cols-2)*(this.rows-2);
    }
    clear(p,gap=radius){
        for(let x=Math.floor(p.x+.5-gap);x<=Math.floor(p.x+.5+gap);x++){
            for(let y=Math.floor(p.y+.5-gap);y<=Math.floor(p.y+.5+gap);y++){
                if(!this.blocked(x,y))continue;
                if(gap===0)return false;
                const a=Math.max(0,Math.abs(x-p.x)-.5),b=Math.max(0,Math.abs(y-p.y)-.5);
                if(a*a+b*b<gap*gap)return false;
            }
        }
        return true;
    }
    line(a,b,gap=radius){
        const n=Math.max(1,Math.ceil(distance(a,b)*10));
        for(let i=1;i<=n;i++)if(!this.clear(near(a,b,i/n),gap))return false;
        return true;
    }
    sight(a,b){
        const n=Math.ceil(distance(a,b)*5);
        for(let i=1;i<n;i++){
            const p=near(a,b,i/n),q=cell(p);
            if(this.blocked(q.x,q.y)&&distance(q,b)>.72)return false;
        }
        return true;
    }
    canReach(a,b){return distance(a,b)<1.59&&this.sight(a,b)}
    closest(q,limit=2.15){
        if(this.clear(q))return copy(q);
        let best=null,d=limit;
        for(const p of this.interiors){
            const a=distance(p,q);
            if(a<d){best=p;d=a}
        }
        return best&&copy(best);
    }
    // An exact picked point is preserved on open ground. Routes to a clue stop
    // just outside its silhouette; no step cuts through another object's corner.
    path(start,target,approach=false){
        const goal=approach?target:this.closest(target);
        if(!goal)return null;
        if(approach&&this.canReach(start,target))return [];
        if(!approach&&this.line(start,goal))return [copy(goal)];
        const a=cell(start),b=cell(goal);
        const initial={...a,via:null,g:0,f:0};
        const queue=[initial],scores=new Map([[this.index(a.x,a.y),0]]);
        let end;
        while(queue.length){
            let idx=0;
            for(let i=1;i<queue.length;i++)if(queue[i].f<queue[idx].f)idx=i;
            const n=queue.splice(idx,1)[0];
            if(n.g>scores.get(this.index(n.x,n.y)))continue;
            if(approach?this.canReach(n,goal):n.x===b.x&&n.y===b.y){end=n;break}
            for(const [dx,dy] of allSteps){
                const x=n.x+dx,y=n.y+dy;
                if(this.blocked(x,y)||dx&&dy&&(this.blocked(n.x+dx,n.y)||this.blocked(n.x,n.y+dy)))continue;
                const key=this.index(x,y),g=n.g+(dx&&dy?Math.SQRT2:1);
                if(g+1e-7>=(scores.get(key)??Infinity))continue;
                scores.set(key,g);
                queue.push({x,y,via:n,g,f:g+Math.hypot(b.x-x,b.y-y)});
            }
        }
        if(!end)return null;
        const walk=[];
        for(let v=end;v;v=v.via)walk.push(copy(v));
        walk.reverse();
        if(!approach&&distance(end,goal)>.001)walk.push(copy(goal));
        const points=[];
        let prev=start,i=0;
        while(i<walk.length){
            let j=walk.length-1;
            while(j>i&&!this.line(prev,walk[j],radius+.008))j--;
            if(distance(prev,walk[j])>.002){prev=walk[j];points.push(prev)}
            i=j+1;
        }
        return points;
    }
    // A held direction slides along hard edges. Unlike the click route, it
    // never steers around a full obstacle without another movement command.
    slide(p,dx,dy){
        const q=at(p.x+dx,p.y+dy);
        if(this.clear(q))return q;
        const h=at(p.x+dx,p.y),v=at(p.x,p.y+dy);
        if(this.clear(h)&&(!this.clear(v)||Math.abs(dx)>Math.abs(dy)))return h;
        if(this.clear(v))return v;
        return copy(p);
    }
}
