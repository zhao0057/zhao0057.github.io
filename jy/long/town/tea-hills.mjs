// West Lake. The small spring and the wooded bank sit entirely on the
// existing plan. The cliff behind the spring uses the town's depth sort.
import {ellipse,makeCanvas,shade} from '../art/cast.mjs';
import {random} from '../roam/terrain.mjs';
import {fade,stamp} from './finish.mjs';

const P=(x,y)=>[(x-y)*64,(x+y)*32];
const details={
    '1,8':'pines','2,9':'trees','2,11':'ledge','2,15':'bush',
    '4,14':'row','5,14':'row','6,14':'ledge','7,9':'pines',
    '12,22':'falls','12,24':'skirt','14,19':'bamboo','15,19':'pines'
};
function set(p,name){
    p.hillside=name;p.design='westLake/'+name;
    if(name==='cliff'||name==='falls')p.large=true;
}
// Run after the seed sequence and placement checks. The original objects,
// event keys, terrain occupancy and walking targets stay in place.
export function teaHills(g){
    let crag;
    for(const p of g.props){
        if(p.x>15||p.y>24||p.key||p.house||p.over)continue;
        if(p.kind==='lotus'&&p.x>=3&&p.x<=6&&p.y>=9&&p.y<=13){
            if(p.x===5&&p.y===11)crag=p;
            else set(p,'skirt');
            continue;
        }
        const name=details[p.x+','+p.y];
        if(name&&/^(tree|willow|pine|plum|bamboo|stone|lantern)$/.test(p.kind))set(p,name);
    }
    // The number of reeds varies with the available scenes. Scenery never
    // consumes a free cell even if the spring happens to contain no reeds.
    if(!crag){
        crag={x:5,y:11,kind:'rock',decoration:true,solid:false,seed:7423};
        g.props.push(crag);
    }
    set(crag,'cliff');
    for(const q of g.spots){
        if(q.key==='152.s5.3'&&q.arch==='boulder'){set(q,'peak');q.wildLabel='峰石'}
        if(q.key==='152.s3.1'&&q.arch==='gate'){set(q,'path');q.wildLabel='山石'}
    }
}
function poly(c,a,fill,ink,z=1.35){
    c.beginPath();for(const p of a)c.lineTo(...p);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(ink){c.strokeStyle=ink;c.lineWidth=z;c.stroke()}
}
const line=(c,a,col,z)=>poly(c,a,null,col,z);
function wash(c,x,y,w,h,color,rotation=0){
    c.save();c.translate(x,y);c.rotate(rotation);c.scale(w,h);
    const g=c.createRadialGradient(0,0,.08,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}

// Overlapping leaf sprays share a small brush, so the long terraced hedges
// need only a few draw calls apiece even along a street panel seam.
// Use the same CPU canvas backing as the street panels and prop sprites.
// Otherwise every tea bush needs a GPU readback during the first walk.
const sprays=[];
function spray(mode){
    if(sprays[mode])return sprays[mode];
    const pic=makeCanvas(168,102),c=pic.getContext('2d',{willReadFrequently:true});
    c.setTransform(2,0,0,2,84,89);
    const r=random(6081+mode*77),colors=mode===2?
        ['#1d3833','#28443a','#3d5b3b','#597342','#7e9250','#a9b860']:
        mode===1?['#223c2c','#365127','#55752c','#779433','#9ebd4d','#d9d769']:
        ['#1a372e','#274d30','#486b35','#64893a','#8eac44','#c8cd65'];
    ellipse(c,0,-13,33,11,colors[0]);
    for(let i=0;i<6;i++){
        const x=i*10-25,y=-13-Math.sin(i*.56)*12+r()*2;
        ellipse(c,x,y,11,9+r()*3,colors[1]);
        ellipse(c,x-2,y-3.6,9,8.5,colors[2]);
        ellipse(c,x-2.8,y-6.3,8,6,colors[3]);
    }
    for(let i=0;i<115;i++){
        const x=(r()-.5)*68,h=Math.sqrt(Math.max(.04,1-x*x/1369)),d=r();
        const y=-9-h*(2+d*27)+r()*4;
        const l=1.3+r()*3.5,angle=x*.018+(r()-.5)*1.72;
        const light=Math.min(5,Math.max(0,Math.floor(.03+d*4+(r()-.43)*2.3-x*.007)));
        ellipse(c,x,y,l*.5,l,colors[light],angle);
        if(d>.62&&r()<.56)ellipse(c,x+1.7,y-1.7,l*.3,l*.89,colors[Math.min(5,light+1)],angle+.61);
    }
    sprays[mode]=pic;
    return pic;
}
function bush(c,x,y,w,h,mode=0,reverse=false){
    c.save();c.translate(x,y);if(reverse)c.scale(-1,1);
    c.drawImage(spray(mode),-w*.55,-h,w*1.1,h*1.15);c.restore();
}
function hedge(c,r,x,y,w,dy,h,curve,tint=0){
    const n=Math.max(2,Math.ceil(w/(h*.86))),points=[];
    for(let i=0;i<=n;i++){
        const k=i/n;
        points.push([x+w*k,y+dy*k+curve*Math.sin(Math.PI*k)]);
    }
    const m=h*.85;
    const knots=points.map(([x,y])=>[x,y+r()*3]);
    line(c,knots,'#25362839',m*.71);
    line(c,knots,'#433a205f',m*.42);
    line(c,points.map(([x,y])=>[x,y-m*.08]),'#2e4120',m*.35);
    for(const [a,b] of points){
        const scale=.85+r()*.27;
        bush(c,a,b+h*.08,h*1.8*scale,h*scale,r()<.27?0:tint,r()>.5);
    }
}
// Local limestone bedding. Broad faces take different amounts of direct
// light. Short splits grow from a ledge and die out on the sheltered side.
function crag(c,r,x,y,w,h,moss=1){
    c.save();c.translate(x,y);c.scale(w/100,h/100);
    const k=(r()-.5)*29,lean=(r()-.5)*31,rise=r()*12;
    c.transform(1,(r()-.5)*.12,lean/100,1,0,0);
    const a=[-50,-11],b=[-42,-55],d=[-34+k,-78-r()*11],e=[-16+k,-95+rise*.48],
        f=[7+k,-100],g=[25+k*.3,-94+rise],j=[38,-78-r()*13],l=[44,-31],m=[50,-9],n=[22,-2],
        p=[-14,0],q=[-7+k,-69],u=[18+k*.4,-82];
    const outline=[a,[-47,-29],[-42,-34],[-45,-40],b,[-41,-71],d,[-26+k,-83],[-22+k,-91],e,[k-7,-99],f,g,j,[39,-64],
        [34,-61],[42,-55],l,[40,-26],m,n,p,[-38,-3]];
    poly(c,outline,fade(c,-33,-85,27,-6,'#7f8a7a','#566a60','#344741'));
    c.clip();
    poly(c,[a,b,d,e,f,[7,-81],q,[-19,-52],[-10,-53],[-19,-19],[-29,-5],[-42,0]],fade(c,-30,-82,-26,0,'#a3a18c','#7e8574','#415d52'));
    poly(c,[e,f,g,j,[21,-74],u,q,d],'#969d89');
    poly(c,[a,b,[-32,-58],[-26,-76],[-9,-82],[-23,-72],[-28,-51],[-41,-42]],'#718273');
    poly(c,[d,e,f,[3,-96],[-14+k,-92],[-27+k,-83],[-19,-81],[-38+k,-76]],'#d6caa4');
    poly(c,[q,u,[16,-61],[25,-63],[12,-48],[6,-22],[-8,0],[-20,-4],[-11,-33],[-2,-45]],fade(c,-2,-80,1,-6,'#849787','#526b64','#344e4a'));
    poly(c,[[28,-82],j,[52,-54],[54,0],[26,0],[28,-34],[21,-43],[29,-45]],'#243d3e8f');
    poly(c,[[21,-44],[29,-45],[37,-61],[27,-59],[20,-53],[5,-47]],'#b0b39b93');
    for(let i=0;i<17;i++){
        const u=r()*85-44,v=r()*76-96,s=r()*4;
        poly(c,[[u,v],[u+s+1,v-s],[u-1,v+8+r()*20],[u-1-r()*3,v+12]],i%3===1?'#e8dfb635':'#28383937');
    }
    for(let i=0;i<5;i++){
        const u=i*19+r()*11-47,v=-20-r()*56;
        line(c,[[u,v],[u+3,v+6],[u+1,v+12],[u-8,v+15],[u-10,v+26]],'#24333688',.55);
    }
    line(c,[[-50,-41],[-14,-54],[-9,-51],[7,-58],[17,-64],[21,-80],[35,-85]],'#21333694',.85);
    for(let i=0;i<5;i++){
        const u=r()*72-42,v=-97+r()*82,s=4+r()*13;
        poly(c,[[u,v],[u+s,v-r()*4],[u+s*.55,v+2],[u+4,v+8],[u,v+7]],'#253b3866');
        line(c,[[u-3,v+.12],[u+2,v-1],[u+s,v-r()*4]],'#f1e9b54e',.73);
    }
    c.restore();
    if(moss){
        const t=x+w*(k+lean)*.0096;
        for(let i=0;i<4;i++){
            const s=w*(r()*.26+.13),dx=(i-1.5)*w*.119;
            bush(c,t+dx,y-h*(.94-.42*Math.abs(dx)/w),s,s*(.35+r()*.22),i%3?2:0,r()>.4);
        }
        if(h>75&&r()<.59){
            const u=x-.14*w+lean*w*.005,v=y-h*.53;
            bush(c,u,v,w*.29,w*.114,2);
            for(let i=0;i<3;i++){
                const p=u+r()*w*.19-w*.085,b=v+h*(.035+r()*.1);
                line(c,[[p,v-2],[p-4,v+3],[p-1,b]],'#34482d8e',1.1);
                for(let j=v;j<b;j+=5)ellipse(c,p-r()*3,j,1.4,2.7,r()<.7?'#426030':'#697730',.62);
            }
        }
        for(let i=0;i<4;i++){
            const s=w*(.11+r()*.14),dx=(i-1.5)*w*.19;
            bush(c,x+dx,y-h*(.03+r()*.046),s,s*.46,2);
        }
    }
}

function summit(c,r){
    shade(c,0,7,209,53,.76);
    stamp(c,'p1395',126,-46,137);
    stamp(c,'p1394',-110,-49,111,true);
    crag(c,r,21,-38,156,194);
    crag(c,r,91,-19,82,175);
    crag(c,r,-60,-16,99,210);
    crag(c,r,-125,-11,79,133);
    crag(c,r,143,0,83,112);
    stamp(c,'p1395',26,-201,106,true);
    stamp(c,'p1394',48,-214,72);
    stamp(c,'p1394',-104,-93,89,true);
    crag(c,r,10,-29,124,139);
    crag(c,r,-61,-9,102,111);
    crag(c,r,-108,4,54,76);
    for(const [x,y,w,h]of [[-170,3,84,52],[-77,25,110,70],[4,37,126,123],[90,21,100,98],[178,6,48,55]]){
        crag(c,r,x,y,w,h);
        stamp(c,'p1145',x-w*.22,y-3,w*.24);
    }
    stamp(c,'p1395',109,-18,137,true);
    stamp(c,'p1815',-145,-9,90);
    stamp(c,'p1813',-132,-4,70,true);
    hedge(c,r,-82,-12,164,5,34,-18,2);
    hedge(c,r,-59,17,164,4,29,-16);
    hedge(c,r,-35,38,122,3,24,-9,1);
}
function waterfall(c,r){
    shade(c,0,6,117,30,.46);
    stamp(c,'p1394',13,-86,171,true);
    stamp(c,'p1813',-11,-27,149);
    crag(c,r,6,-23,86,135);
    crag(c,r,44,-15,61,103);
    crag(c,r,-27,-18,54,95);
    stamp(c,'p1813',32,-7,91);
    stamp(c,'p1145',33,-7,29);
    // Water emerges from a narrow cleft and runs out towards the lake.
    crag(c,r,-40,4,58,58);
    crag(c,r,3,7,64,87);
    crag(c,r,-15,15,36,50);
    for(const [x,y,u,v,w]of [[-20,-100,-35,-55,5],[-34,-56,-50,-38,7],[-49,-39,-61,6,9],[-62,6,-95,11,8],[-95,11,-109,16,9]]){
        poly(c,[[x-w,y],[x+w,y],[u+w*.96,v],[u-w*1.2,v]],fade(c,x,y,u,v,'#c3daca88','#61b1abcc','#95d8c8e0'));
        for(let j=0;j<7;j++){
            const d=(r()-.5)*w*1.88;
            line(c,[[x+d,y],[x*.38+u*.62+d,y*.35+v*.65],[u+d*1.3,v+1]],j%3?'#cdffec94':'#f8f4d9ba',.7+r());
            ellipse(c,u+d*1.3,v+r()*3,1.5+r()*3,1+r()*1.4,'#d5f4deba');
        }
    }
    for(let i=0;i<6;i++){
        const x=-108+r()*20,y=12+r()*7;
        ellipse(c,x,y,r()*7+3,r()+.64,'#ccfaff9a');
    }
    for(const [x,y,z]of [[-16,12,32],[30,4,50],[-68,0,24],[-3,-74,23]])bush(c,x,y,z,z*.56,2);
}
function roots(c,r){
    shade(c,0,3,71,20,.54);
    crag(c,r,-8,6,72,36);
    crag(c,r,23,8,34,13,0);
    bush(c,-32,7,32,21);
    stamp(c,'p1145',-29,9,17);
}
export function hillsidePiece(q){
    const type=q.hillside,cliff=type==='cliff',falls=type==='falls';
    const tall=['pines','bamboo','trees'].includes(type);
    const [w,h,foot]=cliff?[450,418,354]:falls?[246,319,280]:tall?[182,224,190]:
        type==='path'?[160,134,104]:type==='peak'?[154,95,70]:type==='skirt'?[96,62,43]:[179,117,80];
    const z=cliff?1.28:q.key?1.57:1.25,img=makeCanvas(w*z,h*z);
    const c=img.getContext('2d',{willReadFrequently:true});
    c.setTransform(z,0,0,z,w*z*.5,foot*z);c.lineJoin=c.lineCap='round';
    const r=random((q.seed%3+7)*2029);
    let occlusion;
    if(cliff||falls){
        if(cliff)summit(c,r);
        else waterfall(c,r);
        // Fade over the actual rock face. A sunlit low bank falls away on
        // both sides so the whole peak needn't fade while walking past it.
        occlusion=(x,y)=>{
            const dx=Math.max(0,Math.abs(x)-(cliff?33:10));
            const a=(cliff?212:86)-Math.abs(x);
            const b=(cliff?318:194)+y-dx*(cliff?1.16:1.34);
            return Math.max(0,Math.min(1,a/38,b/71));
        };
    }else if(type==='peak'||type==='path'){
        if(type==='path'){
            stamp(c,'p1813',-16,-1,97);
            stamp(c,'p1815',-37,8,75,true);
        }
        roots(c,r);
        if(type==='peak'){
            crag(c,r,-25,0,72,47,0);
            bush(c,-32,-13,49,34,1,true);
            bush(c,-2,4,36,18);
        }
    }else if(type==='skirt'){
        crag(c,r,0,0,37,16);
        bush(c,8,5,42,24,2);
    }else if(type==='pines'||type==='bamboo'||type==='trees'){
        shade(c,14,2,74,25,.42);
        const pine=type==='pines';
        stamp(c,pine?'p1394':type==='trees'?'p1399':'p1813',-7,-4,pine?180:150);
        stamp(c,pine?'p1395':'p1815',25,3,pine?118:123,true);
        bush(c,-12,5,67,35,2);
    }else{
        shade(c,0,4,82,22,.52);
        if(type==='ledge')crag(c,r,0,0,75,53);
        if(type==='bush'){
            crag(c,r,-21,2,65,35);
            stamp(c,'p1815',-33,1,68);
        }
        if(type==='row'||type==='ledge')hedge(c,r,-39,-13,75,23,29,-9);
        hedge(c,r,-32,0,63,16,25,-4,1);
    }
    return {img,w,h,foot,occlusion};
}

function slope(c){
    // This is the far side of the painted map edge. It never covers a
    // walkable tile, including when seen from the reverse side of the hill.
    const r=random(919455);
    wash(c,0,-149,430,358,'#325449bb',.2);
    const forms=[[-233,-141,144,119],[-171,-106,138,224],[-64,-38,162,330],[54,-49,139,246],[147,-105,92,123],[234,-85,126,207]];
    for(const [x,y,w,h] of forms){
        crag(c,r,x,y,w,h);
        stamp(c,'p1395',x-w*.25,y-h*.78,h*.34,r()<.5);
    }
    c.save();c.globalAlpha=.36;
    wash(c,0,-120,376,188,'#a0c5a8');c.restore();
    wash(c,-61,-61,189,149,'#536b52ed',-.5);
    for(const [x,y,w,h] of [[-209,-98,118,87],[-154,-27,128,132],[-71,17,157,108],[17,36,126,83],[106,-11,149,139],[215,-76,171,97]]){
        crag(c,r,x,y,w,h);
        stamp(c,r()<.43?'p1399':'p1394',x-w*.23,y-42,87+r()*58,r()<.5);
    }
    // Broad ledges follow the break of the slope. No rows cross the
    // shoreline or lead off the walking grid.
    wash(c,36,37,290,97,'#46532bed',.03);
    wash(c,207,-39,151,91,'#687034c4',-.31);
    for(let i=0;i<4;i++){
        const x=-125+i*39,y=-32+i*36,w=167+i*9,dy=-21-i*9;
        for(let j=0;j<8;j++){
            const k=j/7;
            const a=x+w*k,b=y+dy*k-(9+i*3)*Math.sin(k*Math.PI);
            wash(c,a,b,44,18,'#6751289d',-.27);
            ellipse(c,a,b+7,10+j%3,2.1,'#76623480',-.22);
        }
        hedge(c,r,x,y,w,dy,30,-9-i*3,i%2);
    }
    hedge(c,r,140,-84,172,-27,28,8,2);
    hedge(c,r,146,-53,151,-23,28,8);
    hedge(c,r,165,-24,106,-25,26,7,1);
    crag(c,r,-98,29,98,61);
    stamp(c,'p1813',-110,31,105,true);
}
function pool(c,texture){
    // The spring stays inside the same twenty wet cells. Paint through
    // the regular square coping and let an irregular stone lip emerge.
    const r=random(7055);
    wash(c,-5,11,440,225,'#303e2fe0',-.15);
    const rim=[[-314,7],[-295,-6],[-270,-17],[-217,-54],[-180,-56],[-121,-113],
        [-72,-116],[39,-162],[178,-110],[228,-73],[295,-39],[326,-18],[283,26],
        [192,73],[83,121],[-36,160],[-71,152],[-183,95],[-191,77],[-235,68],[-309,25]];
    const edge=[[-265,23],[-204,-11],[-130,4],[-69,26],[41,42],[82,61],[88,80],[50,100],
        [-10,91],[-55,111],[-120,91],[-162,62],[-228,55]];
    c.beginPath();
    for(const pts of [rim,edge]){
        c.moveTo(...pts[0]);for(const p of pts)c.lineTo(...p);c.closePath();
    }
    c.fillStyle=texture('moss');c.fill('evenodd');
    c.fillStyle='#54733944';c.fill('evenodd');
    for(const [i,p] of rim.entries()){
        const [a,b]=rim[(i+1)%rim.length],[x,y]=p;
        for(let j=0;j<5;j++){
            const u=x+(a-x)*j/5,v=y+(b-y)*j/5;
            wash(c,u,v,45,25,j%2?'#47613467':'#76834d6b');
            if(i>9&&i<15){
                ellipse(c,u,v,2+r()*6,.7+r()*3,j%2?'#94835183':'#3548388a',-.32);
                if(r()<.27)stamp(c,'p1145',u+3,v-3,11+r()*11);
            }
        }
    }
    for(const [x,y,w,h]of [[-213,5,68,33],[-148,-17,80,41],[134,-52,79,36],[200,-27,69,34],[223,-3,45,24],[-48,124,66,27]]){
        crag(c,r,x,y,w,h);
        stamp(c,'p1145',x+w*.29,y+3,19);
    }
    poly(c,edge,fade(c,-57,-10,-76,135,'#183b37ef','#34736566','#a8cc7530'),'#23314885',11);
    for(let i=0;i<14;i++){
        const x=-208+r()*215,y=43+(x+210)*.18+r()*15;
        line(c,[[x,y],[x+4+r()*19,y]],i%3?'#96d3b766':'#ece79972',1+r());
    }
    for(let i=0;i<33;i++){
        const a=i/32*(edge.length-1),n=Math.min(edge.length-2,Math.floor(a));
        const point=edge[n],end=edge[n+1],d=a-n;
        const x=point[0]+(end[0]-point[0])*d,y=point[1]+(end[1]-point[1])*d;
        const w=r()*22+18;
        crag(c,r,x,y+7,w,w*(.38+r()*.29),false);
        if(r()<.6)bush(c,x-3,y+6,w*.89,w*.49,2);
    }
    hedge(c,r,-280,21,111,-52,25,-7,2);
    hedge(c,r,-261,49,107,-45,26,-7);
    hedge(c,r,56,102,151,-57,29,-10,2);
    hedge(c,r,82,106,138,-61,28,-8,1);
    hedge(c,r,-157,102,108,32,24,-8);
}
function shore(c,a,b,u,v,seed){
    const [x,y]=P(a,b),[s,t]=P(u,v),r=random(seed);
    const rim=[[x,y],[s,t]];
    line(c,rim,'#466145b0',17);
    line(c,rim,'#4a563b',8);
    const n=Math.ceil(Math.abs(s-x)/31);
    for(let i=0;i<=n;i++){
        const k=Math.min(1,(i+r()*.42)/n),p=x+k*(s-x),q=y+k*(t-y)+r()*8;
        const w=23+48*r(),h=7+16*r(),lean=(r()-.5)*.33;
        wash(c,p-6,q+4,w*.91,h*1.5,'#263a32c6',.21);
        c.save();c.translate(p-5,q+4);c.rotate(lean);
        const top=-h-r()*7;
        const a=[-w*.51,0],b=[-w*.31,top*.83],d=[-w*.041,top],e=[w*.29,top*.7],f=[w*.44,top*.56];
        poly(c,[a,b,d,e,f,[w*.55,h*.29],[w*.08,h*.56],[-w*.36,h*.43]],fade(c,0,-h,0,h*.62,'#657162','#475951','#2c4140'),'#233934a6',1.15);
        poly(c,[a,b,d,e,[w*.18,top*.43],[-w*.16,top*.46],[-w*.31,h*.16]],'#7f806b');
        poly(c,[b,d,e,[w*.08,top*.68],[-w*.27,top*.61]],i%4?'#a99f7f':'#938a70');
        if(i%2)poly(c,[b,[0,top*.81],[-w*.08,top*.31]],'#646854');
        c.restore();
        if(r()<.56)bush(c,p+4,q-h*.24,w*.67,12+r()*11,2);
        if(r()<.21)stamp(c,'p1145',p+3,q-3,12+r()*19,true);
        if(i<n&&r()<.77){
            const x=p-14,y=q+h+4;
            line(c,[[x-14,y],[x+13,y],[x+19,y+1]],'#add6b975',1.7);
        }
    }
}
function stairs(c,r,points){
    for(let j=1;j<points.length;j++){
        const [x,y]=points[j-1],[u,v]=points[j];
        const m=Math.hypot(x-u,y-v),n=Math.round(m*3.7),a=(x-u)/m,b=(y-v)/m;
        for(let i=0;i<n;i++){
            const k=i/n,p=x+(u-x)*k,q=y+(v-y)*k;
            const tile=(d,s)=>P(p+a*d-b*s,q+b*d+a*s);
            wash(c,...tile(0,0),48,29,'#83603862',Math.sign(a*b)*.27);
            if(r()<.14&&i>0)continue;
            const l=-.29-r()*.13,right=.25+r()*.16,jitter=.05*r();
            const corners=[tile(.09,l),tile(.115,l+.12),tile(.09+jitter,right-.12),
                tile(.055,right),tile(-.09,right-.04),tile(-.10-jitter,l+.1),tile(-.033,l-.015)];
            poly(c,corners.map(([x,y])=>[x-1,y+4]),'#4c4a38b1');
            poly(c,corners,i%3?'#a79d7b':'#8e886e','#655e4d',.84);
            line(c,corners.slice(0,3),'#efdb9a9e',1.36);
            const t=r()*.4-.2;
            line(c,[tile(-.1,t),tile(-.02,t+.05),tile(r()*.07,t+.03)],'#625d4794',1.24);
            for(let k=0;k<7;k++){
                ellipse(c,...tile(r()*.3-.16,k%2?l+r()*.09:right-r()*.09),r()*4+.62,r()*1.7+.4,k%3?'#666340b7':'#b2a371a7',-.32);
            }
            if(r()<.29)stamp(c,'p1145',...tile(0,l),8+r()*7);
        }
    }
}
// The existing 512x352 street panels own these ground strokes. Each bank
// is culled separately. No new layer is painted during normal movement.
export function hillWalks(add){
    function region(l,u,r,b,draw){
        add('hill',{wash(c,texture){
            c.save();draw(c,texture);c.restore();
        }},{l,u,r,b});
    }
    region(-1504,-114,-667,640,c=>{c.translate(-1070,417);slope(c)});
    region(-862,247,15,743,(c,t)=>{c.translate(-416,496);pool(c,t)});
    region(-1518,220,-560,892,c=>{
        shore(c,-4.7,17.5,7.32,17.5,163);
        shore(c,7.5,17.65,7.5,19.6,503);
    });
    region(-1032,338,-205,941,c=>{
        const r=random(67594);
        wash(c,-722,665,260,83,'#a99a5e80',.45);
        stairs(c,r,[[3.81,15],[5.23,15],[6.67,15]]);
        stairs(c,r,[[7.2,15],[8.67,15],[9.13,15.46]]);
    });
    region(-990,778,-169,1286,c=>{
        const r=random(383);
        wash(c,-615,1045,288,94,'#2046348f',-.16);
        wash(c,-407,1043,293,84,'#34512d7a',.23);
        shore(c,8.7,20.5,11.5,20.5,637);
        shore(c,11.5,20.7,11.5,24.6,685);
        stairs(c,r,[[9.8,19.8],[11.16,19.8],[12.59,20.33]]);
        stairs(c,r,[[12.99,20.88],[13.22,21.85],[13.17,23.26]]);
    });
}
