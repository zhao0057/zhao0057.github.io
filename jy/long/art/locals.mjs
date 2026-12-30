import {shade,townSheet} from './cast.mjs';

// Anonymous people live outside the story portrait/actor numbering. The six
// street styles stay in streetLife order. An unnamed escort travels in teal.
const street=['reed','wine','plum','basket','indigo','porter'];
const heights={reed:.985,wine:.965,plum:.945,basket:.985,indigo:.95,porter:.97,watch:.94};
const style=q=>street[q.style]??'reed';

// Native crops: x, y, width, height, body axis. The last opaque sole is
// three pixels above the lower edge. Hat brims and carried goods are off-axis.
const frames={
    reed:[
        [32,21,281,575,134],[373,23,230,565,105],[673,25,262,570,124],[1008,29,199,561,102],
        [33,655,268,592,134],[375,654,225,591,105],[668,656,255,590,125],[1004,659,224,587,105]
    ],
    wine:[
        [39,16,264,571,123],[352,16,247,560,120],[675,21,254,563,120],[992,20,217,556,116],
        [29,648,264,575,138],[365,648,232,572,114],[663,648,259,578,137],[1002,648,221,579,110]
    ],
    plum:[
        [32,22,246,567,122],[368,22,214,562,100],[664,23,234,566,118],[989,24,221,561,108],
        [32,652,241,569,122],[367,652,201,567,101],[655,653,240,566,128],[993,653,200,563,103]
    ],
    basket:[
        [30,37,275,554,135],[357,37,240,545,113],[654,39,275,550,139],[991,40,202,542,107],
        [20,649,284,583,141],[352,645,230,581,111],[646,648,263,584,132],[996,647,227,584,100]
    ],
    indigo:[
        [39,32,271,564,127],[382,31,221,558,92],[672,32,245,564,119],[1016,32,183,559,87],
        [37,659,260,582,126],[380,659,219,579,96],[661,660,252,580,122],[1004,660,222,582,96]
    ],
    porter:[
        [27,22,287,579,140],[365,20,241,569,114],[670,21,260,578,124],[998,22,216,570,110],
        [22,648,288,595,147],[372,648,227,591,108],[664,648,265,594,134],[1009,648,223,594,101]
    ],
    watch:[
        [32,24,283,574,141],[370,24,232,566,105],[653,28,262,568,134],[1005,31,193,555,96],
        [36,651,268,593,138],[373,653,227,586,110],[661,653,267,590,136],[1017,658,194,582,93]
    ]
};

const pictures=new Map(),pending=new Map();
function load(key,signal){
    if(pictures.has(key))return;
    if(pending.has(key))return pending.get(key);
    const pic=new Image();
    pic.decoding='async';
    const task=new Promise((resolve,reject)=>{
        pic.onload=async()=>{
            try {await pic.decode?.()}catch{/* Some WebKit versions already decoded on load. */}
            if(!pic.naturalHeight){reject(new Error('Empty traveller sheet '+key));return}
            pictures.set(key,pic);resolve();
        };
        pic.onerror=()=>reject(new Error('Missing traveller sheet '+key));
        const src=new URL('./locals/'+key+'.webp',import.meta.url).href;
        townSheet(signal,pictures,key,src,resolve,()=>{pic.src=src});
    }).finally(()=>pending.delete(key));
    pending.set(key,task);
    return task;
}

// Load only the appearances on this visit. A town may start inside a room,
// in which case its street is still needed on leaving through the door.
export function prepareLocals(g,signal){
    const keys=new Set((g.life||[]).map(style));
    if(g.guards?.length)keys.add('watch');
    if(g.ally?.id===null)keys.add('reed');
    return Promise.all(Array.from(keys,key=>load(key,signal)));
}

export function drawLocal(c,p,q,frame,t,alpha=1,guard=false){
    const key=guard?'watch':style(q),pic=pictures.get(key);
    if(!pic){void load(key)?.catch(()=>{});return}
    const [a,b]=q.dir,back=a+b<0;
    // Phase zero is also the resting pose. Choose the feet-together cell
    // for each view and preserve a full four-frame stride on either side.
    const index=(back?4:0)+((frame+(back?1:3))&3);
    const [sx,sy,w,h,pivot]=frames[key][index];
    const unit=t*heights[key],scale=unit/(h-6);
    c.save();
    c.globalAlpha*=alpha;
    shade(c,p.x+unit*.192,p.y+unit*.041,unit*.37,unit*.084,.25,.13);
    shade(c,p.x,p.y+unit*.005,unit*.235,unit*.089,.53);
    c.translate(p.x,p.y);
    if(a<b)c.scale(-1,1);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(pic,sx,sy,w,h,-pivot*scale,(3-h)*scale,w*scale,h*scale);
    c.restore();
}
