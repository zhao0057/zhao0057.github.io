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
const settlements=new Set(['juxian','wen','yubi','yanmen','mobei','tieyan','willow','dasheng','shangbao','yufeng']);
export const settlement=p=>!p.original&&settlements.has(p.id);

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
        if(p.original)continue;
        const a=parcel(p);
        if(a)blocks.push(a.u,a.v,a.cols,a.rows);
        // The village drawings are offset from their walkable approach.
        // Leave the path, fords, groves and river banks open.
        else if(settlement(p))
            blocks.push(p.x-3,p.y-1,2,3);
    }
    return new Int32Array(blocks);
}

// The interaction halo is wider than the threshold. Only stepping on a
// threshold itself may enter a place without an explicit click.
export function threshold(p,m,from=null){
    if(p.original||m.closed||m.boat)return false;
    const a=parcel(p);
    if(!a)return p.x===m.x&&p.y===m.y;
    if(from&&!(m.x===a.u+a.cols&&from.x>m.x||m.x===a.u-1&&from.x<m.x||
        m.y===a.v+a.rows&&from.y>m.y||m.y===a.v-1&&from.y<m.y))return false;
    return a.mouths.some(g=>Math.abs(g.x-m.x)<=.5&&Math.abs(g.y-m.y)<=.5);
}
