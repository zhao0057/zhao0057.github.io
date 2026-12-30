// Absolute world cells, not screen pixels. Each rectangle was checked against
// EARTH, BUILDING, BUILDX/Y, the original gates and four reachable approaches.
// West / east run along the x axis and north / south along the y axis here.
const layouts={
    jing:     [264,340,5,6,'x'],
    hang:     [334,213,4,7,'x'],
    xiang:    [255,329,5,4,'y'],
    capital:  [ 88,147,7,7,'x'],
    jinling:  [261,237,7,7,'x'],
    xian:     [170,304,7,5,'y'],
    foshan:   [391,383,6,5,'x'],
    jiaxing:  [308,206,5,6,'y'],
    yangzhou: [265,204,7,6,'y'],
    zhenjiang:[283,220,4,6,'y'],
    cang:     [115,162,6,5,'y'],
    hengyang: [359,386,6,5,'x'],
    luoyang:  [207,283,7,6,'y'],
    jinyang:  [148,232,5,6,'y'],
    anxi:     [124,306,3,4,'x'],
    chengji:  [289,342,3,3,'x',true],
    houji:    [246,251,3,3,'x',true],
    ganting:  [178,250,3,3,'y',true]
};
const plans=new Map();
for(const [id,[u,v,cols,rows,gate,market=false]] of Object.entries(layouts)){
    const x=u+(cols-1)*.5,y=v+(rows-1)*.5;
    const fronts=[{x:u+cols-.5,y},{x,y:v+rows-.5},{x:u-.5,y},{x,y:v-.5}];
    const mouths=fronts.map(({x,y},i)=>({
        x:x+[.5,0,-.5,0][i],y:y+[0,.5,0,-.5][i]
    }));
    plans.set(id,{u,v,x,y,cols,rows,gate,market,fronts,mouths,main:gate==='x'?0:1});
}

export const parcel=p=>p&&!p.original?plans.get(p.id):undefined;

// Keep the original approach tile / saves valid. A second approach is valid
// only within one footstep of a real gate. Even walls straddle two tiles.
export function nearCity(p,s){
    const a=parcel(p);
    if(!a||!s||s.closed||s.unlocked===false||s.boat||(s.kind&&s.kind!=='world'))return false;
    if(Math.abs(s.x-a.x)>a.cols*.5+1.5||Math.abs(s.y-a.y)>a.rows*.5+1.5)return false;
    return a.mouths.some(g=>Math.floor(Math.abs(s.x-g.x))+Math.floor(Math.abs(s.y-g.y))<=1);
}
export function streets(points){
    const blocks=[];
    for(const p of points){
        const a=parcel(p);
        if(a&&!a.market)blocks.push(a.u,a.v,a.cols,a.rows);
    }
    return new Int32Array(blocks);
}
