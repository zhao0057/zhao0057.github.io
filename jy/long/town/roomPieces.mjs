// Commission each piece at room construction. TownView bakes the canvas
// once and retains the original hit mask, depth, and walking-grid anchor.
import {makeCanvas,shade} from '../art/cast.mjs';
import {fade} from './finish.mjs';

// Keep the object, event square and collision mask. If a speaking actor
// stands where a distinctive object normally is, dress a nearby table.
const companyTable={'145.s1.2':{'2,6':'hanQin'},'152.s2.3':{'4,6':'pairedJade'},
    '152.s4.1':{'7,3':'boatSupper'}};
const setTable={'144.s1.2':{'7,4':'nightTea'},'154.1':{'3,5':'flatbreads'},
    '149.4':{'6,2':'oilLamp'},'155.1':{'1,5':'railPot'}};
export function dress(q,kind=q.key||q.kind,room,speaking){
    const pos=q.x+','+q.y;
    kind=(speaking&&companyTable[room]?.[pos])||setTable[room]?.[pos]||kind;
    if(!Object.hasOwn(pieces,kind))return;
    const paint=pieces[kind];
    if(kind!==q.kind&&!q.key)q.design=kind==='seatedGuests'?'guests-'+q.y:'room-'+kind;
    q.furnitureArt=()=>render(paint,q);
}

const pieces={'146.5':westDesk,'146.s3.2':leftBook,thanksgiving:thanksTable,paperPress,scrollJar};

const ink='#2c1b1a',rim='#e8b36d',deep='#291b21',gold='#dfaa5a';
const lacquer=['#a45733','#7e3926','#522826'],blackwood=['#744634','#51302b','#332325'],
    elm=['#bf8752','#925632','#6d4029'],brass=['#ddad57','#9c6331','#78441f'],
    paper=['#f4e1b1','#d9b16c','#ab7e49'],celadon=['#eaf1d4','#a8c4ad','#4f796f'];

// Per-room variants have a separate cache key at the same scale as all furniture.
export function commission(q,id,paint){
    q.design='room-'+id;
    q.furnitureArt=()=>render(paint,q);
}
function render(paint,q){
    const w=252,h=264,foot=197,res=1.86;
    const img=makeCanvas(w*res,h*res),c=img.getContext('2d',{willReadFrequently:true});
    c.setTransform(res,0,0,res,img.width*.5,foot*res);
    if(q.flip)c.scale(-1,1);
    c.lineJoin=c.lineCap='round';
    const p=(x,y,z=0)=>[x-y,(x+y)*.5-z];
    function fill(color,edge,width){
        if(color){c.fillStyle=color;c.fill()}
        if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
    }
    function path(points,color=null,edge=ink,width=1.25){
        c.beginPath();c.moveTo(...points[0]);
        for(let n=1;n<points.length;n++){
            const a=points[n];
            if(a.length===2)c.lineTo(...a);
            else if(a.length===4)c.quadraticCurveTo(...a);
            else c.bezierCurveTo(...a);
        }
        if(color)c.closePath();
        fill(color,edge,width);
    }
    const line=(a,b,color=ink,width=1.2)=>path([a,b],null,color,width);
    const rod=(a,b,color,width)=>line(p(...a),p(...b),color,width);
    const poly=(v,color,edge,width)=>path(v.map(a=>p(...a)),color,edge,width);
    function oval(x,y,a,b,col,edge=null,width=1.15,ang=0){
        c.beginPath();c.ellipse(x,y,a,b,ang,0,2*Math.PI);fill(col,edge,width);
    }
    function box(x,y,z,a,b,h,palette=blackwood,stroke=ink,lw=1.3){
        const u=x+a,v=y+b,t=z+h,[top,face,side]=palette;
        poly([[x,v,z],[u,v,z],[u,v,t],[x,v,t]],side,stroke,lw);
        poly([[u,v,z],[u,y,z],[u,y,t],[u,v,t]],face,stroke,lw);
        poly([[x,y,t],[u,y,t],[u,v,t],[x,v,t]],top,stroke,lw);
        if(a+b>20&&a>3&&b>3){
            rod([x+1,v-1,t],[u-1,v-1,t],'#ffd78a74',.9);
            rod([u-1,y+1,t],[u-1,v-1,t],'#ffd78a92',.9);
            rod([x+2,y+1,t],[x+2,v-3,t],'#31152152',.87);
            if(h>=8)rod([u,v-1.4,t-1.8],[u,v-1.4,z+1.6],'#ffdf9841',1.25);
        }
    }
    const pit=(x,y,z,r=9)=>shade(c,...p(x,y,z),r,r*.52,.61,0,'39,14,11');
    const shadow=(a,b,ang=-.465)=>shade(c,3,6,a,b,.56,ang,'25,14,21');
    // Mortised square table with hoof feet, apron and mitred tabletop.
    function stand(a,b,z,wood=lacquer,drawers=0){
        const rail=drawers?16:6,leg=z-4;
        shadow(b*1.38+a*.75,a+13);
        for(const x of [4-a,a-10])for(const y of [5-b,b-11]){
            pit(x+3,y+3,0,11);
            box(x,y,0,6,6,leg,wood);
            box(x-1,y-1,1,8,8,4,blackwood);
            box(x-1,y-1,leg-rail-4,8,8,4,wood);
            rod([x+6,y+4,5],[x+6,y+4,leg-rail-6],'#e7a65997',1.3);
        }
        box(3-a,4-b,leg-rail,2*a-6,2*b-8,rail,blackwood);
        if(drawers)for(let j=0;j<drawers;j++){
            const d=(2*b-14)/drawers,y=7-b+j*d,x=a-3,h=leg-rail;
            box(x,y,h+1.6,1.6,d-1,12,wood,ink,1.1);
            rod([x+1.7,y+2,h+12.2],[x+1.7,y+d-3,h+12.2],rim,.84);
            rod([x+1.7,y+2,h+3.3],[x+1.7,y+d-3,h+3.3],'#471915',.85);
            const [u,v]=p(x+2,y+d*.5,h+8.65);
            oval(u,v,2.9,3.4,'#a46b32',ink);
            oval(u,v-.55,1.57,1.6,'#ffe29c');
            oval(u,v+3.3,2.4,3,null,deep,2.8,.21);
            oval(u,v+3.2,2.4,3,null,gold,1.3,.21);
        }
        box(1-a,1-b,z-5,2*a-2,2*b-2,4,wood);
        box(-a,-b,z-3,2*a,2*b,3,wood);
        for(let i=1;i<=2;i++){
            const x=a-2*i,y=b-2*i;
            poly([[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],[-x,-y,z]],null,i===1?'#4f251e':'#efa26d82',.88);
        }
        for(let i=0;i<34;i++){
            const x=6-a+((i*19.71)%(a*2-12)),y=7-b+((i*27.37)%(b*1.84-9));
            rod([x,y,z],[x+.33,Math.min(b-5,y+4+(i*7)%16),z],i%3?'#47172152':'#ffe3a451',.68);
        }
    }
    function lamp(x,y,z,lit=true,candle=false){
        const [u,v]=p(x,y,z);
        pit(x,y,z,15);
        oval(u,v,10,4.6,'#84512a',ink);oval(u,v-2,9.4,4.15,gold,ink);
        oval(u,v-4,6,3.4,'#985e2b',ink);
        line([u,v-4],[u,v-17],ink,6);
        line([u,v-5],[u,v-17],gold,3.5);
        oval(u,v-9,4,2.5,'#bd8135',ink);
        path([[u-11,v-20],[u-8,v-9,u+8,v-9,u+11,v-20]],'#bd8138',ink);
        oval(u,v-20,11,4.2,gold,ink);
        oval(u,v-20,8,2.7,candle?'#8a5431':'#7f3822');
        const base=v-(candle?41:21);
        if(candle){
            line([u,v-21],[u,base],ink,8.3);line([u,v-21],[u,base],'#eed5a5',6.2);
            line([u-2,v-21],[u-2,base],'#fff4cd',1.2);oval(u,base,3.1,1.25,'#fff1cc');
        }
        line([u,base],[u+.6,base-5],ink,1.75);
        if(!lit)return;
        shade(c,u,v,76,39,.43,0,'255,178,59');
        shade(c,u,base-6,47,49,.57,0,'255,162,35');
        path([[u+.1,base-20],[u+1,base-14,u+10,base-3,u,base-2],[u-8,base-3,u-1,base-12,u+.1,base-20]],'#ffd061','#bd5f1a',.9);
        oval(u,base-7,2.6,5.1,'#fffaca');
    }
    function bowl(x,y,z,r=7,tea='#8b4922',palette=celadon){
        const [u,v]=p(x,y,z),[top,face,side]=palette;
        pit(x,y,z,r*1.42);
        oval(u,v,r*.43,r*.24,side,ink,.95);
        const t=v-r*.76;
        path([[u-r,t],[u-r*.9,v+r*.19,u+r*.9,v+r*.19,u+r,t]],fade(c,u-r,v,u+r,v,side,face,top,face),ink,1.16);
        oval(u,t,r,r*.45,top,ink,1.05);
        oval(u,t+.33,r*.78,r*.31,tea);
        oval(u+r*.28,t,r*.25,r*.058,'#fff8ccac',null,0,-.13);
    }
    const art={c,p,path,line,rod,poly,box,oval,pit,shadow,stand,lamp,bowl};
    const bounds=paint(art,q);
    const sprite={img,w,h,foot};
    if(bounds){
        const [height,radius]=bounds;
        sprite.occlusion=(x,y)=>Math.max(0,Math.min(1,(height+y-29)/61,(radius+22-Math.abs(x))/34));
    }
    return sprite;
}

// 万宅书房. The oil lamp is alight, the candle and the closed drawers
// belong to the same table. The unbroken west wall is deliberately bare.
function brushPot(k,x,y,z){
    const {p,c,pit,line,path,oval}=k,[u,v]=p(x,y,z);
    pit(x,y,z,13);
    path([[u-7,v-18],[u-6,v-1],[u,v+3,u+6,v-1],[u+7,v-18]],fade(c,u-7,v,u+7,v,'#364b41','#679078','#d4ce8b','#699583'),ink);
    oval(u,v-18,7.3,3.5,'#2c2722',ink);
    for(const [dx,h,t]of [[-11,38,1],[-4,44,0],[10,37,0],[3,41,1]]){
        const a=[u+dx*.28,v-17],b=[u+dx,v-h];
        line(a,b,ink,3.4);line(a,b,t?'#c88941':'#81552b',1.6);
        if(t)path([[b[0]-1.73,b[1]+.5],[b[0]-2,b[1]-4,b[0]+dx*.21,b[1]-8],[b[0]+3,b[1]-2,b[0]+1.75,b[1]+.6]],'#e2c597',ink,.92);
    }
    line([u-3.3,v-12],[u-3.1,v-3],'#e0efc975',1.35);
}
function westDesk(k){
    const {c,p,path,poly,box,rod,stand,lamp,pit,oval}=k;
    stand(30,58,47,lacquer,3);
    lamp(12,-43,47,false,true);
    lamp(-12,-43,47);
    // Folded xuan paper with a ruler and a porcelain brush rest.
    box(-20,-20,47,33,42,2.4,paper,ink,1);
    poly([[-18,-23,50],[15,-20,50],[12,23,50],[-20,21,50]],'#f8e7b6','#7a5031',1.05);
    rod([-18,-2,50],[13,.1,50],'#c39658',1.25);
    rod([-18,-1,50],[13,1,50],'#fffcde',1);
    box(-15,-22,50,26,3,2,blackwood,ink,.9);
    rod([-13,-20.8,52],[9,-20.8,52],gold,.84);
    box(16,-4,47,5,7,2,celadon,ink,.95);
    rod([17,-19,50],[19,16,50],ink,3.7);rod([17,-19,50],[19,16,50],gold,1.7);
    poly([[16.3,-18,50],[17.1,-25,50],[18.7,-18,50]],deep,deep,1);
    brushPot(k,-16,35,47);
    box(2,27,47,18,21,3.5,blackwood);
    const [u,v]=p(11,37,51);
    oval(u,v,10.7,5.4,'#665348',ink);
    oval(u,v,7.8,3.6,'#221f29');
    path([[u-5,v-.2],[u-1,v-2.6,u+2,v-1]],null,'#d3d2b2a1',.95);
    pit(14,22,47,6);
    box(10,17,47,5,6,6,['#f2c480','#ad5e31','#8d381a'],ink,.97);
    shade(c,27,-78,53,39,.19,0,'255,183,72');
    return [77,77];
}
function paperPress(k){
    const {box,stand,rod}=k;
    stand(20,35,28,blackwood);
    box(-14,-24,28,29,46,2.1,elm);
    box(-14,-22,30,28,43,7,paper);
    for(const y of [-17,11]){
        box(-16,y,37,33,5,4,lacquer);
        rod([-15,y+2,41],[15,y+2,41],rim,.84);
    }
    for(const y of [-5,2])rod([10,y,37],[13,y+.3,37],'#b88861',.8);
    return [44,50];
}
function scrollJar({p,c,line,path,oval,shadow}){
    shadow(34,20,0);
    path([[-12,-2],[-20,-14,-12,-40],[-15,-44],[15,-44],[12,-40],[20,-13,12,-2],[1,5,-12,-2]],
        fade(c,-16,-21,15,-21,'#2f3b35','#5d8067','#a2a075','#414f40'),ink,1.7);
    for(const y of [-37,-33,-10,-7])path([[-13,y],[0,y+9,13,y]],null,y%2?'#bbad69':'#344439',1.35);
    oval(0,-43,15,7.1,'#2d2625',ink,1.45);
    for(const [x,h,w]of [[-18,71,5],[4,85,4.5],[14,75,4],[-5,67,5],[10,61,4.5]]){
        const a=[x*.39,-42],b=[x,-h];
        line(a,b,ink,w*2+1.9);line(a,b,'#d4ad71',w*2);line([a[0]-1.6,-42],[x-2,-h],'#ebd5a0',w*.85);
        line([a[0]+(x-a[0])*.36-3.8,-42-(h-42)*.36],[a[0]+(x-a[0])*.36+3.8,-42-(h-42)*.36],h>70?'#873627':'#3c5348',3);
        oval(...b,w,w*.5,'#f4ddac',ink,.95);oval(...b,1.8,1.1,'#966943');
    }
    return [84,20];
}
// The upstairs parlour was laid for wine. A worn, closed book still
// rests on the seat. Only opening the scene discloses what is inside it.
function leftBook(k){
    const {p,oval,line,path,rod,poly,box,shadow,pit}=k;
    shadow(64,31);
    for(const x of [-22,17])for(const y of [-23,18]){
        pit(x+2,y+2,0,10);box(x,y,0,5,5,x<0?79:47,lacquer);
        box(x-.7,y-.7,1,6.4,6.4,3,blackwood);
    }
    rod([19,21,10],[19,-21,10],ink,5);rod([19,21,10],[19,-21,10],'#9b502e',3);
    box(-22,-23,19,44,46,6,blackwood);
    box(-24,-25,25,48,50,4,lacquer);
    box(-20,-20,29,40,40,2,['#b03e2f','#982b20','#702623']);
    box(-23,-9,30,5,18,44,blackwood);
    box(-21,-26,67,4,51,6,lacquer);
    const [x,y]=p(-17,0,56);
    oval(x,y,8,10,'#b77439',ink,1,.31);oval(x,y,6.1,8,'#4a2a22',rim,.9,.31);
    path([[x-4,y+5],[x-3,y-9,x+9,y-5,x+3,y],[x+1,y+3,x-2,y+1,x-1,y-1]],null,rim,1.25);
    const curve=[[...p(-20,-33,79)],[...p(-20,-28,83),...p(-20,-22,78),...p(-20,-16,78)],
        [...p(-20,17,78)],[...p(-20,24,78),...p(-20,28,84),...p(-20,33,81)]];
    for(const [w,col]of [[9,ink],[6.1,'#9e4f2d'],[1.15,'#f2b773']])path(curve,null,col,w);
    const arm=d=>{
        const a=[p(-21,d,54),[...p(2,d,49),...p(19,d,51),...p(23,d,47)]];
        path(a,null,ink,7.5);path(a,null,'#a75831',5.1);path(a,null,rim,1.08);
    };
    arm(-21);
    box(-10,-16,31,25,32,5.1,paper);
    box(-11,-16,36.1,26,32,.8,['#edc665','#b87535','#a66334'],ink,.96);
    rod([-8,-15,37],[-8,15,37],'#754531',.96);
    for(const v of [-13,-5,3,11])rod([-11,v,37.3],[-8,v,37.3],'#5e3926',1.26);
    poly([[5,-13,37],[11,-13,37],[11,7,37],[5,7,37]],'#ffefb5','#96653d',.9);
    arm(21);
    return [77,42];
}
function thanksTable(k){
    const {p,line,oval,box,path,stand,bowl}=k;
    stand(23,31,32,elm);
    bowl(10,-17,32,8);bowl(-11,4,32,6);
    const [u,v]=p(-9,-18,32);
    oval(u,v,8,4,'#68836b',ink);
    path([[u-5,v],[u-13,v-12,u-2,v-15,u-3,v-20],[u+3,v-20],[u+1,v-12,u+13,v-9,u+5,v]],'#d8d9b9',ink);
    oval(u,v-20,4,2,'#d1b577',ink);
    oval(...p(4,1,33),10,5.45,'#e1d3af',ink);
    for(let i=0;i<5;i++)oval(...p(6-i*1.7,-1+i%2*5,35),2.14,1.66,i%2?'#87572e':'#ac632a');
    box(-7,13,32,15,11,6,['#c39663','#95663c','#845838']);
    for(const y of [17,20])line(p(-6,y,38),p(8,y,38),'#6b3326',1.8);
    return [51,48];
}

// The viewed face is the long side of the bed. Curtains hang between
// the same four posts as the brocade and are never separate billboards.
function bed(k,kind){
    const {p,c,path,box,rod,line,poly,oval,pit,shadow}=k;
    const veil=kind==='veil',court=kind==='imperial',rose=kind==='brocade',twins=kind==='twins';
    const frame=court?lacquer:rose?['#c35d36','#963529','#5f1c1b']:blackwood;
    const silk=veil?['#c0dace','#8cb4ae','#5d8286']:court?['#f4b64c','#d98126','#8c3a1e']:
        rose?['#dd8267','#ac3937','#5e2025']:['#748e7b','#416764','#2f3941'];
    const a=31,b=61,h=veil?112:twins?102:118;
    shadow(103,42);
    for(const x of [-a,a-6])for(const y of [-b,b-6]){
        pit(x+3,y+3,0,11);
        box(x,y,0,6,6,26,frame);
        box(x-1,y-1,1,8,8,3,blackwood);
    }
    box(-a,-b,12,a*2,b*2,13,blackwood);
    for(let j=0;j<5;j++){
        const y=4-b+j*23;
        box(a,y,15,1,21,7,frame,ink,.94);
        rod([a+1,y+2,21],[a+1,y+19,21],rim,.75);
        oval(...p(a+1,y+10,18),1.4,1.6,gold);
    }
    box(-a-2,-b-2,24,a*2+4,b*2+4,5,frame);
    for(const y of [-b,b-5])box(-a,y,29,5,5,h-28,frame);
    box(-a+1,-b,29,4,b*2,23,frame);
    for(let y=-b+6;y<b;y+=19)box(4-a,y,31,2,13,17,blackwood,ink,1);
    box(-a,-b,50,7,2*b,3,frame);
    box(4-a,4-b,29,2*a-9,2*b-8,5,paper);
    const pillows=twins?[-25,1]:[-17];
    for(const x of pillows){
        const w=twins?23:35;
        box(x,-52,34,w,14,7,celadon,ink,1.24);
        for(const t of [3,w-4])rod([x+t,-52,41],[x+t,-39,41],'#7f7852',1.25);
        rod([x+3,-49,41.2],[x+w-4,-49,41.2],'#fffae7',1.1);
    }
    box(-26,-14,34,53,70,6,silk);
    box(-26,-13,40,53,11,2,[silk[0],silk[1],silk[1]]);
    for(const x of [-23,23])rod([x,-2,40],[x,54,40],rim,1.15);
    for(const y of [3,49])rod([-22,y,40],[22,y,40],rim,1.15);
    for(let j=0;j<(twins?2:7);j++){
        const x=twins?0:(j%3-1)*12,y=twins?14+j*20:10+Math.floor(j/3)*14;
        poly([[x-4,y,40],[x,y-5,40],[x+4,y,40],[x,y+5,40],[x-4,y,40]],null,silk[0],1.3);
        oval(...p(x,y,40),1.2,.85,'#ffc972');
    }
    if(veil){
        // Closed, moonlit gauze. Only folds are visible behind its hem.
        function gauze(x,y,dir,n,w){
            c.save();
            const [u,v]=p(x,y,h-8);
            c.transform(dir,.5,0,1,u,v);
            for(let i=0;i<n;i++){
                const a=i*w,b=a+w+1;
                const cloth=fade(c,a,0,b,0,'#739797','#a9c2b8','#e2e1c5','#afc4b5','#779b9d');
                const bottom=h-38+Math.sin(i*.93)*1.7;
                path([[a,0],[b,0],[b+1.5,bottom*.58,b,bottom],
                    [a+w*.5,bottom+4,a,bottom],[a-2,bottom*.52,a,0]],cloth,'#536d72',.62);
                path([[a,bottom-6],[a+w*.5,bottom-2,b,bottom-6]],null,'#f8e7ae',1.4);
                path([[a,bottom-8],[a+w*.5,bottom-4,b,bottom-8]],null,'#608289',.9);
            }
            c.restore();
        }
        gauze(-29,b,1,4,14.2);
        gauze(a,-58,-1,8,14.5);
        rod([a+1,0,32],[a+1,0,h-6],'#496777',3.2);
        for(const y of [-1.8,1.8])rod([a+1,y,33],[a+1,y,h-6],'#f7e8b5',.9);
    }
    for(const y of [-b,b-5]){
        box(a-5,y,29,5,5,h-27,frame);
        for(const z of [31,h-19])box(a-5.5,y-.5,z,6,6,2,brass,ink,.9);
        if(!veil){
            const d=y<0?1:-1;
            const [x,v]=p(a+1,y+3,h-7),l=h-43;
            c.save();
            c.transform(-d,d*.5,0,1,x,v);
            path([[0,0],[25,0],[22,14,10,44,5,50],[5,51,10,l,13,l],[1,l+2,-2,l-2],[-1,43,6,18,0,0]],
                fade(c,-1,0,21,0,silk[2],silk[0],silk[1],silk[2]),ink,1.4);
            path([[13,0],[12,19,7,37,3,46],[4,54,7,l-4,9,l]],null,silk[0],1);
            line([-1,47],[8,49],ink,5);line([-1,47],[8,49],gold,3);
            line([5,50],[10,58],gold,1.3);oval(10,59,1.8,3.1,rim,ink,.6);
            c.restore();
        }
    }
    box(-a,-b,h-10,a*2,b*2,11,frame);
    for(let y=-b+3;y<b-3;y+=13){
        poly([[a,y,h],[a,y+6,h-8],[a,y+12,h]],silk[1],gold,1.1);
        if((court||rose)&&y+12<b)oval(...p(a+1,y+6,h-9),1.55,3.7,gold,deep,.7);
    }
    box(-a-3,-b-3,h+1,2*a+6,2*b+6,4,frame);
    const z=h+5.1;
    poly([[-29,-59,z],[-29,59,z],[29,59,z],[29,-59,z],[-29,-59,z]],null,rim,1.05);
    if(court||rose||veil){
        for(const x of [-23,23])for(const y of [-52,52]){
            rod([x,y,z],[x*.49,y,z],gold,1.25);rod([x,y,z],[x,y*.79,z],gold,1.25);
        }
        for(let i=0;i<8;i++){
            const t=i*.785;
            oval(...p(10*Math.sin(t),10*Math.cos(t),z),3.9,1.75,null,veil?'#d6c99e':'#d89453',.9,-.63);
        }
        oval(...p(0,0,z),7,3.3,'#9f542c',gold,.96);
    }
    return [h+16,84];
}
function lampStand(k){
    k.stand(17,17,44,blackwood);
    k.lamp(0,0,44,true,true);
    return [84,22];
}
function steam(k,x,y,z,n=2,incense=false){
    const {p,path}=k;
    const [u,v]=p(x,y,z);
    for(let j=0;j<n;j++){
        const a=u+(j-(n-1)*.5)*9,b=v-(j%3)*3;
        const pts=[[a,b],[a-12,b-12,a+13,b-14,a+3,b-26],[a,b-30,a+2,b-35,a+7,b-40]];
        path(pts,null,'#f6e6b420',incense?2.5:6.4);
        path(pts,null,incense?'#ebd9b05b':'#fff3d579',incense?.94:1.83);
    }
}
function roseDesk(k){
    const {stand,p,rod,box,oval,bowl,lamp}=k;
    stand(25,47,40,['#b7482d','#913321','#6c251f']);
    lamp(-11,-31,40,true,true);
    brushPot(k,-11,30,40);
    box(1,21,40,17,14,4,blackwood);
    oval(...p(9,28,44),6.35,3.55,deep,'#8a7364',.87);
    box(-15,-11,40,32,28,2,blackwood);
    bowl(1,2,42,13,'#fff1d1',['#eaf8de','#99bcc2','#446880']);
    for(const [x,y]of [[-4,4],[1,-3],[3,6],[6,1],[-3,1]])oval(...p(x,y,52.7),2.17,1.17,'#bb5144',null,0,x*.35);
    for(let j=-2;j<=2;j++)oval(6*j-1,-45-j*j*.54,1.35,1.1,'#344d73');
    rod([5,-1,52],[16,-18,55],ink,4.5);rod([5,-1,52],[16,-18,55],'#dbe4d2',2.7);
    steam(k,1,1,54,2);
    return [77,63];
}
function silverMedicine(k){
    const {p,stand,bowl,oval,box}=k;
    stand(22,27,36,blackwood);
    box(-16,-18,36,32,36,2,lacquer);
    bowl(-2,0,38,16,'#3d251a',['#fffbe2','#c9d2cb','#6b7b7c']);
    oval(...p(2,4,53),5.8,1.19,'#dfaa657a');
    steam(k,-1,0,52);
    return [52,49];
}
Object.assign(pieces,{
    '145.4':k=>bed(k,'veil'),'153.s1.1':k=>bed(k,'twins'),
    '154.3':roseDesk,'156.s2.1':silverMedicine,lampStand,
    brocadeBed:k=>bed(k,'brocade'),imperialBed:k=>bed(k,'imperial')
});

// A long rosewood bench, not the target boards of the separate practice hall.
function trappedBlade(k){
    const {p,c,shadow,box,rod,poly,line,path,oval,pit}=k;
    const wood=['#a44a2e','#7b3624','#4d241e'];
    shadow(111,26);
    for(const d of [-1,1]){
        for(const s of [-1,1]){
            const x=9*d,y=54*s;
            pit(x,y,0,10);
            rod([x,y,0],[x*.65,y*.9,28],ink,8.7);
            rod([x,y,0],[x*.65,y*.9,28],'#803a26',5.35);
            rod([x+1.6,y,1],[x*.65+1.6,y*.9,28],'#ea905080',.93);
        }
        box(-9,53*d-2,9,19,5,4,wood);
        box(-13,50*d-4,19,26,7,7,wood);
    }
    box(-4,-55,16,8,110,7,wood);
    box(-15,-69,23,30,138,7,wood);
    for(const v of [11,13]){
        rod([v,-66,30],[v,66,30],v===11?'#541c18':rim,1.12);
        rod([-v,-66,30],[-v,66,30],v===11?'#541c18':rim,1.12);
    }
    for(const y of [-63,-59,58,62])rod([-13,y,30],[13,y,30],rim,1.1);
    for(const y of [-39,-31,28,49]){
        rod([-11,y,30],[10,y+3,30],ink,2.3);
        rod([-9,y+2,30],[7,y+4.6,30],rim,.91);
    }
    poly([[-12,6,30],[-5,-2,30],[2,-1,30],[9,-17,30],[5,-1,30],[12,7,30],[-2,8,30]],deep,deep,.82);
    shade(c,8,-39,75,37,.29,0,'251,124,32');
    // Glancing cut. The unsharpened spine meets the brass guard.
    path([[-9,-29],[6,-46,32,-69,52,-86],[59,-79],[32,-49,20,-34,6,-28]],
        fade(c,-2,-66,30,-37,'#58717b','#e1e8ce','#78939d','#ccd9cd','#465d69'),ink,2.04);
    path([[-5,-29],[18,-40,32,-56,57,-82],[60,-79],[25,-33,9,-29,3,-28]],'#faf6d8','#31404d',.85);
    line([2,-32],[50,-81],'#fffcec',1.31);
    line([8,-36],[49,-76],'#406476',1.4);
    line([55,-82],[79,-100],ink,10.8);line([55,-82],[79,-100],'#6c211b',6.35);
    for(let i=0;i<4;i++)line([60+i*4,-89-i*3],[65+i*4,-83-i*3],'#df9e54',1.7);
    oval(80,-101,5,6,gold,ink,1.5,-.65);oval(80,-101,2.1,3,ink);
    path([[81,-100],[95,-92,79,-70,100,-76],[93,-71,82,-61,86,-83],[87,-97,78,-94,81,-100]],
        '#c73824',ink,1.2);
    for(const [w,col]of [[8,ink],[5.2,gold],[1.3,'#feeab0']])
        path([[46,-95],[44,-89,53,-83,56,-82],[66,-76,66,-69,63,-69]],null,col,w);
    for(const [u,v,d]of [[-13,-34,-1],[-4,-27,1],[14,-31,1],[-21,-24,-1]])
        path([[u,v],[u+d*3,v+3],[u+d*6,v+1]],'#efb16f',ink,.77);
    return [67,58];
}
function redCandle(k){
    const {p,c,oval,path,stand,rod,box}=k;
    stand(19,29,36,blackwood);
    box(-10,-5,36,20,19,2,brass);
    const [u,v]=p(0,4,38);
    oval(u,v-1,12,6,'#b16831',ink);
    oval(u,v-3,12,5.3,'#f5c070',ink);
    rod([0,4,42],[0,4,68],ink,13);rod([0,4,42],[0,4,68],'#bf2c20',10);
    rod([-2,4,44],[-2,4,66],'#ee6941',1.8);
    oval(u,v-30,5.2,2.6,'#f6a765',ink,.9);
    rod([0,4,68],[0,4,74],ink,1.7);
    path([[u,v-34],[u-9,v-37,u-3,v-43,u+1,v-51],[u+2,v-45,u+9,v-37,u,v-34]],'#fff6c2','#dd6025',.9);
    shade(c,u,v-38,50,53,.53,0,'255,155,36');
    shade(c,u,v,74,40,.28,0,'255,123,37');
    return [76,26];
}
Object.assign(pieces,{'144.1':trappedBlade,redCandle});


// The three sets of court gifts are laid out on brocade, eight to a set.
// No identifying label or later damage is shown before the episode opens.
function dragonCups(k){
    const {c,p,stand,poly,rod,oval,path,pit}=k;
    stand(30,63,42,blackwood);
    const damask=['#9b261f','#8b201e','#64161d'];
    poly([[-27,-60,42],[27,-60,42],[27,60,42],[-27,60,42]],damask[0],gold);
    poly([[-26,60,42],[26,60,42],[26,60,20],[-26,60,20]],damask[2],ink);
    for(let i=0;i<10;i++){
        const x=-24+i*5;
        rod([x,60,21],[x,60,17],gold,1.6);
        poly([[x,60,27],[x+2,60,31],[x,60,35],[x-2,60,31]],damask[1],rim,.85);
    }
    const jade=['#efffcf','#98d7a2','#357771'],metal=['#fff096','#ffbc2d','#ba6421'],silver=['#fffadf','#e2ebed','#7c96ad'];
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
        const x=(j-1)*16,y=(i-3.5)*14;
        const [u,v]=p(x,y,42),[a,b,d]=[jade,metal,silver][j];
        pit(x,y,42,8.6);
        oval(u,v,5,2.1,b,ink,.94);
        oval(u,v-2,3.3,2,d,ink,.64);
        path([[u-6.7,v-11],[u-6,v-1,u+6,v-1,u+6.7,v-11]],fade(c,u-6,v,u+6,v,d,b,a,b,d),ink,1.05);
        path([[u-5,v-8],[u,v-5,u+5,v-8]],null,d,.89);
        oval(u,v-11,6.8,3,a,ink,.97);
        oval(u,v-11,5,1.77,d);
        oval(u-2,v-11.4,2.5,.8,b);
    }
    shade(c,-30,-42,62,28,.16,0,'254,224,131');
    return [57,82];
}
function tigerSeat(k){
    const {box,rod,poly,shadow,path,p}=k;
    shadow(53,25);
    for(let x of [-20,15])for(let y of [-19,14])box(x,y,0,5,5,x<0?79:28,blackwood);
    box(-22,-21,24,43,42,5,lacquer);
    box(-22,-19,38,4,38,38,blackwood);
    box(-23,-24,75,7,48,5,lacquer);
    const front=[[-16,-17,72],[-16,17,72],[-16,17,33],[-16,-17,33]];
    poly(front,'#c7823c',ink,1.2);
    for(let i=0;i<7;i++){
        const z=69-i*5.5,d=i%2?-1:1;
        poly([[-16,d*17,z],[-16,d*17,z-4.5],[-16,-d*6,z+.2],[-16,d*9,z-1]],'#3a241b',null);
    }
    poly([[-16,-17,32],[19,-17,32],[19,17,32],[-16,17,32]],'#df9d4b',ink);
    for(let x=-11;x<18;x+=6)poly([[x,17,32],[x+3,17,32],[x+1,-8,32]],'#3b2519',null);
    for(const y of [-19,16]){
        box(13,y,28,5,4,18,blackwood);
        box(-19,y,44,39,4,4,lacquer);
    }
    box(19,-23,18,24,46,4,blackwood);
    for(const y of [-21,17])box(36,y,0,4,4,19,blackwood);
    box(20,-24,21,24,48,4,lacquer);
    k.bowl(30,0,25,6);
    return [81,42];
}
function ewer(k,x,y,z){
    const {c,p,path,oval,pit}=k,[u,v]=p(x,y,z);
    pit(x,y,z,11);
    oval(u,v-13,10,6.6,null,ink,4.2);
    oval(u,v-13,10,6.6,null,'#d9c8a3',1.9);
    path([[u+3,v-16],[u+12,v-20],[u+14,v-22],[u+12,v-14],[u+6,v-9]],'#cfc2a3',ink);
    path([[u-6,v],[u-10,v-6,u-10,v-14,u-3,v-18],[u-3,v-20],[u+3,v-20],[u+4,v-17],
        [u+10,v-14,u+8,v-4,u+6,v],[u,v+3,u-6,v]],fade(c,u-7,v,u+7,v,'#718680','#faf3d1','#c0c8ab'),ink);
    oval(u,v-20,5.5,2.45,'#d7dabf',ink);oval(u,v-23,2.45,2.55,'#dca351',ink,.85);
}
function course(k,x,y,z,r,food,n){
    const {p,pit,oval}=k;
    const [u,v]=p(x,y,z);
    pit(x,y,z,r*1.35);
    oval(u,v,r,r*.51,'#819586',ink,1.15);oval(u,v-1.8,r,r*.48,'#ede2ba',ink,.9);
    oval(u,v-1.8,r*.76,r*.34,'#e8d69c','#987549',.9);
    for(let j=0;j<n;j++){
        const a=j*2.39,b=r*.51*Math.sqrt(j/n),f=r*.24;
        oval(u+Math.cos(a)*b,v-4+Math.sin(a)*b*.55,f,f*.75,food[j%food.length],'#724827',.61,a);
    }
}
function towerTray(k){
    const {stand,rod,bowl}=k;
    stand(28,43,32,elm);ewer(k,-15,-29,32);
    course(k,-9,-6,33,11.7,['#ebd1a1','#f6e6b8'],5);
    course(k,12,-19,33,12,['#f3bd5e','#e98d30','#f3d99a'],6);
    course(k,-11,17,33,12,['#c4772e','#f4b340'],5);
    course(k,8,27,33,12,['#e49753','#bf652f'],6);
    bowl(9,5,33,10,'#a99043');
    bowl(11,-33,32,6);bowl(-14,34,32,6);
    for(const x of [-23,-21,21,23])rod([x,-16,33],[x,11,33],'#552f1a',1.35);
    return [52,57];
}
// Guests appear only for the assembly. Anonymous backs are drawn in the
// same cached stamp as their seats, never promoted to clickable actors.
function guest(k,x,y,index){
    const {c,p,path,oval,line,pit}=k;
    const [u,v]=p(x,y),q=index%5;
    const [mid,hi,low]=[
        ['#655450','#8f7764','#403334'],['#425b5d','#6d887f','#233540'],
        ['#734236','#ae7350','#4a2526'],['#435065','#79848b','#31333c'],
        ['#81663d','#ba9056','#4d392b']
    ][q];
    c.save();c.translate(u,v);
    const edge='#291c1c';
    const hair=q===4?'#787067':q===2?'#452c21':'#232127';
    pit(0,0,0,11);
    path([[-15,-14],[-14,-6],[-20,-2],[-16,0],[1,-2],[4,-13]],'#282427',edge);
    path([[-12,-42],[-20,-35,-13,-27,-27,-11],[-22,-3,-4,-4,9,-8],[8,-38]],mid,edge,1.4);
    path([[-14,-32],[-18,-16,-19,-16,-23,-10],[-9,-13]],low,null);
    for(const d of [-1,2,5])path([[-17+d,-28],[-12+d,-19,-14+d,-14,-21+d,-9]],null,hi,.89);
    path([[-10,-62],[-19,-53,-18,-31,-16,-20],[-8,-14,10,-13,21,-20],
        [13,-31,17,-50,10,-54],[6,-59,1,-62,-10,-62]],
        fade(c,-19,-50,15,-22,hi,mid,low),edge,1.6);
    path([[-9,-49],[-15,-36,-5,-25,7,-25],[1,-35]],low,null);
    path([[-11,-54],[-4,-48,3,-50,10,-54]],null,hi,2.15);
    path([[-14,-28],[0,-23,13,-28]],null,edge,4.2);
    path([[-15,-29],[0,-24,13,-29]],null,q%2?'#987146':'#784331',2.4);
    for(const d of [-12,-7,-1,6,11])oval(d,-25.5-d*d*.021,1.15,1.25,gold,ink,.57);
    for(let j=0;j<4;j++){
        const a=11-3*j;
        path([[a,-30],[a-2+j,-35,a-3+j*2,-44,a-6+j*3,-47]],null,hi,.85);
        line([a,-22],[a+2,-17],hi,.98);
    }
    path([[-15,-20],[1,-14,17,-19]],null,hi,1.22);
    path([[-23,-34],[-31,-34,-33,-40,-31,-44],[-29,-46,-26,-42,-25,-42],[-23,-43,-22,-40,-20,-38]],'#d29763',ink,1.16);
    path([[-16,-44],[-19,-54,-28,-43,-31,-34],[-24,-29,-11,-29,-12,-36]],mid,edge);
    path([[-22,-45],[-24,-44,-30,-36,-27,-32]],null,hi,2.1);
    path([[-22,-42],[-24,-39,-21,-36,-16,-35]],null,low,1.59);
    path([[-11,-52],[-13,-61,1,-64,8,-57],[5,-50]],'#ceae78',edge);
    path([[-11,-56],[-16,-61,-16,-75,-7,-79],[4,-82,11,-77,11,-66],[8,-58,0,-50,-11,-56]],'#dfaa75',edge);
    path([[-14,-63],[-20,-76,-9,-84,1,-82],[11,-82,16,-70,11,-61],[6,-51,-1,-50,-9,-57],
        [-13,-58,-11,-63,-12,-69]],hair,edge,1.4);
    if(q===3){
        path([[-16,-71],[-16,-79,-17,-82,-12,-84],[9,-85,12,-79,14,-72],[1,-76,-11,-75,-16,-71]],low,edge);
        line([-15,-77],[10,-79],hi,1.37);
    }else{
        oval(4,-83,6.6,5.65,hair,edge,1.1);
        line([-2,-80],[10,-79],q===4?low:hi,2.3);
        if(q===1||q===2)path([[2,-65],[1,-48,-5,-45,-4,-33],[5,-40,8,-52,7,-61]],hair,edge);
    }
    for(const d of [-6,-3,0,3,6])path([[-10+d*.4,-76-d*.7],[-5+d*.5,-68+d*.5,7+d*.5,-66+d*.48,10,-73+d*.4]],
        null,q===4?'#bcb49e9d':'#83756d70',1.03);
    path([[-11,-72],[-6,-64,3,-66,8,-72]],null,q===4?'#aaa490':'#605147',1.16);
    if(q===1||q===2)path([[5,-65],[3,-55,-1,-51,-3,-39]],null,'#85756b96',1.4);
    oval(-8,-62,2.67,3.7,'#cf986a',edge,.87);
    c.restore();
}
function companySeat(k,people,index=0){
    const {stand,p,box,bowl,shadow}=k;
    shadow(99,42);
    stand(29,38,34,elm);
    for(let j=0;j<8;j++){
        const t=j*Math.PI/4+.37;
        bowl(23*Math.cos(t),29*Math.sin(t),34,5.1);
    }
    course(k,-7,12,34,10,['#974d2b','#833c1e','#c98746'],7);
    course(k,10,-9,34,9,['#d7944c','#5e763b','#dcb046'],7);
    ewer(k,-9,-13,35);
    for(const y of [-21,12])box(36,y,0,9,9,17,blackwood);
    box(32,-29,16,19,58,5,elm);
    if(people){
        guest(k,41,-21,index);
        guest(k,41,18,index+2);
    }
    return [people?71:53,70];
}
Object.assign(pieces,{'144.5':dragonCups,'152.3':towerTray,tigerSeat,towerTray,companySeat:k=>companySeat(k,false),
    seatedGuests:(k,q)=>companySeat(k,true,(q.x+3*q.y)%5)});

// Two different winter meals: the large earthenware pot on the village
// tabletop, and the separate brazier across from the Wanan lodgings.
function simmer(k,x,y,z,r,hotpot){
    const {c,p,path,line,oval,pit}=k,[u,v]=p(x,y,z);
    pit(x,y,z,r*1.66);
    c.save();c.translate(u,v);c.scale(r/20,r/20);
    oval(0,-1,15,6,'#422926',ink,1.52);
    path([[-15,-1],[-18,-17],[18,-17],[15,-1],[0,8,-15,-1]],fade(c,-18,-4,16,-10,'#3d2a28','#855332','#4a3027'),ink);
    oval(0,-17,19,8.7,'#cf6023',ink,2.5);
    for(const x of [-9,-3,3,9]){
        const a=x*x*.015;
        path([[x-2,-2-a],[x-2,-9-a,x+2,-9-a,x+2,-2-a]],'#ef7427',ink,.85);
        oval(x,-4-a,1.18,1.55,'#ffcf41');
    }
    shade(c,1,-13,46,30,.41,0,'255,113,26');
    for(const d of [-1,1]){
        oval(20*d,-25,6,7.2,null,ink,4.85);
        oval(20*d,-25,6,7.2,null,'#996345',2.6);
    }
    path([[-18,-33],[-25,-13,-10,-11,0,-11],[10,-11,25,-13,18,-33]],
        fade(c,-21,-27,19,-27,'#3d2825','#87502b','#c38754','#723a26','#522820'),ink,1.6);
    for(let j=0;j<2;j++)path([[-17,-20-3*j],[0,-12-3*j,17,-20-3*j]],null,j?'#491d19':'#d2955e',1.34);
    oval(0,-33,19.6,9,'#ce9360',ink,1.5);oval(0,-33,16.8,6.85,hotpot?'#b3733a':'#73301b',ink,.9);
    const colors=hotpot?['#f6e8bc','#92ad53','#dae99c','#dba85a']:['#bf6f35','#974025','#9a4b2e','#decf8c'];
    for(let i=0;i<12;i++){
        const t=i*2.39,d=Math.sqrt(i/12);
        const a=Math.cos(t)*14*d,b=-34+Math.sin(t)*5.31*d;
        if(hotpot&&i%4===0)path([[a-3,b-3],[a+3,b-2],[a+2,b+2],[a-4,b+2]],colors[i%4],'#784126',.7);
        else oval(a,b,3.5,2.4,colors[i%4],'#704126',.76,t);
    }
    c.restore();
    steam(k,x,y,z+r*1.88,3);
}
function clayPot(k){
    k.stand(28,42,30,elm);
    simmer(k,0,-2,31,19,true);
    k.bowl(15,32,30);k.bowl(-14,27,30);k.bowl(15,12,30,5.8);
    ewer(k,13,-28,30);
    return [80,58];
}
function meatStove(k){
    k.shadow(55,28);
    simmer(k,-5,-7,0,27,false);
    k.bowl(15,17,0,11);k.bowl(-3,23,0,8.1);
    return [47,39];
}
function wineGourd(k){
    const {c,p,oval,path,stand,line,pit,bowl}=k;
    stand(27,42,31,blackwood);
    const [u,v]=p(-10,-17,31);
    pit(-10,-17,31,20);
    path([[u-6,v],[u-18,v-4,u-18,v-19,u-6,v-24],[u-4,v-26,u-4,v-27,u-8,v-31],
        [u-14,v-41,u-2,v-42,u-3,v-47],[u+3,v-47],[u+3,v-41,u+14,v-40,u+8,v-31],
        [u+4,v-27,u+4,v-26,u+6,v-24],[u+18,v-19,u+18,v-4,u+6,v],[u,v+2,u-6,v]],
        fade(c,u-15,v,u+14,v,'#8d3e1c','#d5882b','#f1c164','#aa5c1e'),ink,1.67);
    oval(u,v-47,5,2.55,'#49251b',ink);
    oval(u+5,v-15,3,5,'#ffffad68');oval(u+4,v-37,2,3,'#fffccd85');
    line([u-6,v-25],[u+7,v-25],'#ae2e19',3.3);
    path([[u-4,v-25],[u-25,v-35,u-21,v-15,u-7,v-24],[u-19,v-20,u-13,v-9,u-21,v-4]],null,'#a92c1e',2.65);
    for(const [x,y]of [[12,-26],[-15,12],[2,28],[13,8]])bowl(x,y,31,9.7,'#eba726');
    return [80,63];
}
function gameFeast(k){
    const {stand,rod,bowl,oval,poly,p,line}=k;
    stand(30,52,39,elm);
    ewer(k,-14,-36,39);
    for(const [x,y]of [[11,-35],[-20,-9],[19,12],[-15,35]])bowl(x,y,40,6.5);
    for(const x of [-24,24])rod([x,9,39],[x,34,39],'#48281b',2);
    course(k,6,32,40,13,['#bc5e2a','#d48842','#b17832'],6);
    course(k,-9,14,40,11,['#d3b673','#719544','#c0643b'],6);
    const [x,y]=p(4,-11,40);
    oval(x,y,24,11,'#818374',ink);oval(x,y-2,24,10,'#eae0b8',ink,.92);
    for(let i=0;i<8;i++)oval(x+19*Math.sin(i*.785),y-3+6*Math.cos(i*.785),4,2,'#7b9c49',ink,.65);
    line([x-1,y-7],[x+13,y-19],ink,6.3);line([x-1,y-7],[x+13,y-19],'#eac783',4.3);
    for(const a of [11,15])oval(x+a,y-19,2.6,2,'#ffe6ad',ink,.79);
    oval(x-3,y-9,16,8.6,'#8e3b19',ink,1.4,-.36);
    for(let i=-1;i<=1;i++)line([x-7+i*5,y-10-i*2],[x-3+i*5,y-6-i*2],'#dc8141',1.7);
    return [61,77];
}
function incenseOath(k){
    const {c,p,box,rod,line,path,oval,stand,lamp,pit}=k;
    stand(26,54,41,blackwood);
    for(const [y,h]of [[-19,45],[9,55]]){
        box(-20,y-9,41,15,19,4,lacquer);
        box(-18,y-8,45,10,16,5,blackwood);
        box(-16,y-7,50,6,14,h,blackwood);
        box(-16,y-5,50+h,6,10,3,blackwood);
        box(-15,y-3,53+h,5,6,2,brass);
        for(const a of [y-5.3,y+5.3])rod([-10,a,53],[-10,a,48+h],gold,.93);
        for(let j=0;j<8;j++)rod([-9,y-.58,59+j*4],[-9,y+.67,60+j*4],rim,1.59);
    }
    for(const y of [-41,41])lamp(1,y,41,true,true);
    const [u,v]=p(12,1,41);pit(12,1,41,19);
    for(const d of [-1,1]){
        line([u+d*8,v],[u+d*6,v-7],ink,4.9);line([u+d*8,v],[u+d*6,v-7],gold,2.5);
        oval(u+d*15,v-16,4,6,null,ink,3);
        oval(u+d*15,v-16,4,6,null,gold,1.4);
    }
    path([[u-14,v-17],[u-12,v,u+12,v,u+14,v-17]],fade(c,u-13,v,u+14,v,'#503020','#956139','#dad074','#a7763d','#48322b'),ink);
    oval(u,v-17,14,6,gold,ink);oval(u,v-17,11,4.42,'#c0af93','#66452e',1.1);
    for(const d of [-1,0,1]){
        line([u+d*4,v-17],[u+d*7,v-52],ink,2.72);
        line([u+d*4,v-17],[u+d*7,v-52],'#a64b24',1.42);
        oval(u+d*7,v-52,1.52,1.6,'#ff864b');
    }
    steam(k,12,1,94,2,true);
    return [100,72];
}
Object.assign(pieces,{
    '148.1':clayPot,'155.6':wineGourd,'153.4':gameFeast,'150.s1.2':incenseOath,
    twinPillows:k=>bed(k,'twins'),silverMedicine,meatStove,gameFeast,incenseOath
});

function coolBed(k){
    const {p,box,stand,rod,oval,path,line}=k;
    stand(29,59,22,blackwood);
    box(-26,-54,22,52,108,2,['#d4b06b','#9c6c39','#815428']);
    for(let y=-51;y<=52;y+=3.2)rod([-22,y,24.2],[23,y,24.2],'#8c623892',.95);
    for(const x of [-23,23])rod([x,-53,24],[x,53,24],'#f0dca2',1.24);
    for(const y of [-55,52]){
        for(const x of [-26,22])box(x,y,24,4,4,21,lacquer);
        box(-28,y-2,42,56,7,5,lacquer);
        box(-28,y-2,27,56,5,3,lacquer);
    }
    for(const z of [29,42])box(-26,-52,z,4,105,4,lacquer);
    box(-21,-43,24,34,13,7,celadon);
    for(const x of [-17,9])rod([x,-43,31],[x,-30,31],'#638078',1.48);
    // A shallow lacquer tray, melon, loquats and fresh lotus root.
    box(-20,5,24,39,40,3,blackwood);
    const [x,y]=p(-7,21,27);
    oval(x,y,15,7,'#cdd4b6',ink);
    oval(x-1,y-8,11,9,'#93b75e',ink);
    for(let j=0;j<3;j++)path([[x,y-17],[x-15+j*13,y-8,x,y]],null,'#526a31',.97);
    line([x,y-17],[x+5,y-20],'#4d5e29',2.55);
    course(k,8,32,29,12.5,['#d36f1a','#eba531','#ffc453'],8);
    for(let i=0;i<3;i++){
        const [u,v]=p(12,11+i*5,30);
        oval(u,v-3,6,3,'#f2d7ab','#916541',.75,-.47);
    }
    return [47,84];
}
function fanSeat(k){
    const {p,box,rod,line,oval,path,shadow}=k;
    shadow(48,23);for(const x of [-18,14])for(const y of [-19,15])box(x,y,0,5,5,x<0?67:25,lacquer);
    box(-20,-21,24,41,42,5,blackwood);
    box(-20,-8,29,6,16,37,lacquer);box(-21,-24,64,9,48,6,blackwood);
    const [x,y]=p(-2,1,30);
    line([x,y],[x+21,y+11],ink,4);line([x,y],[x+21,y+11],'#b26c32',2.1);
    oval(x,y,16.7,8.29,'#f5ecd1',deep,1.32);
    oval(x,y,15.1,7.35,null,'#c69d52',.85);
    path([[x-11,y-3],[x-3,y+5,x+7,y-3]],null,'#566f4d',1.28);
    for(const [u,v]of [[-6,2],[-2,-1],[4,2],[8,-2]])oval(x+u,y+v,2.85,1.55,'#be4732');
    return [69,36];
}
Object.assign(pieces,{'148.s2.1':coolBed,fanSeat});

// A seven-string zither with inlaid studs, two bridge strips, the
// characteristic narrow waist and a pair of covered, blue-rimmed cups.
function hanQin(k,q){
    const {stand,p,rod,poly,box,oval,bowl}=k;
    stand(24,57,22,blackwood);
    const side=[[8,-51],[9,-48],[8,-44],[7,-42],[9,-38],[9,-31],[7,-27],[8,-21],[8,14],[6,18],[7,21],[7,37],[5,39],[6,46],[4,49]];
    const outline=[...side,...[...side].reverse().map(([x,y])=>[-x,y])];
    const top=(h,col,x=1)=>poly(outline.map(([u,y])=>[u*x-1,y,h]),col,ink,.96);
    for(const t of [-41,35])box(-15,t-3,22,28,6,2,lacquer);
    top(24,'#301617');top(27,'#6d2923');top(30,'#281e1d');
    for(const t of [-45,42])box(-9,t-1,30,16,2,2,brass);
    for(let j=-3;j<=3;j++){
        rod([j*1.95-1,-46,32],[j*1.28-1,44,32],j%2?'#f5d296':'#c2a680',.75);
        oval(...p(j*1.75-1,46,31),1.2,.8,'#efb265');
    }
    for(const y of [-36,-33,-30,-27,-22,-15,-2,11,18,23,26,29,32])oval(...p(7.2,y,30),.93,1.05,'#f2e7c5');
    if(q.kind==='tea')for(const y of [-31,18]){
        const [x,h]=p(-17,y,22);
        bowl(-17,y,22,6.6);
        oval(x,h-5.6,6.6,3,'#e1efdb',ink,.86);
        oval(x,h-6.7,5.2,2.1,'#dcedea','#284a68',.89);
        oval(x,h-8,2,1.6,'#7298a8',ink,.77);
    }
    return [54,70];
}

function pairedJade(k){
    const {p,c,stand,box,oval,path,pit,bowl}=k;
    stand(23,38,31,blackwood);
    box(-16,-29,31,31,58,3,lacquer);
    for(const y of [-14,14]){
        const [x,v]=p(-2,y,34);
        pit(-2,y,34,16);
        oval(x,v-.8,9,4,'#a2a58b',ink);
        const glass=fade(c,x-12,0,x+12,0,'#6f9682','#c3ddbd','#ffffe1','#d2e7cb','#91b5a4');
        path([[x-6,v],[x-19,v-15,x-4,v-18,x-4,v-24],[x-4.7,v-32],[x+4.7,v-32],[x+4,v-24],
            [x+4,v-18,x+19,v-15,x+6,v],[x,v+3,x-6,v]],glass,ink,1.45);
        oval(x,v-32,6,2.85,'#fffede',ink,1.25);oval(x,v-32,4.2,1.7,'#61836f');
        oval(x-2,v-14,2.5,4.3,'#ffffff97',null,1,.47);
        oval(x+2,v-6,5.2,2.7,'#f9ffed5a');
        path([[x-5,v-23],[x,v-21,x+5,v-23]],null,'#8c9667',1);
    }
    bowl(14,26,34,5);
    return [79,53];
}

function nightTea(k){
    const {p,c,stand,oval,rod,path,bowl}=k;
    stand(24,52,31,lacquer);
    for(const y of [-40,39]){
        const [u,v]=p(-13,y,32);
        oval(u,v,9,4,'#a86932',ink,1.1);oval(u,v-2,7,3,gold,ink);
        rod([-13,y,35],[-13,y,48],ink,5);rod([-13,y,35],[-13,y,48],gold,3.1);
        oval(u,v-16,8,3.6,'#e7ac59',ink);
        rod([-13,y,49],[-13,y,72],ink,9.6);rod([-13,y,49],[-13,y,72],'#bc241c',7.4);
        rod([-14.7,y,50],[-14.7,y,71],'#ed6139',1.35);
        oval(u,v-40,3.9,1.81,'#f4a24c',ink,.72);
        rod([-13,y,72],[-13,y,77],ink,1.35);
        shade(c,u,v-46,48,54,.64,0,'254,135,23');
        path([[u,v-45],[u-7,v-46,u-1,v-52,u+1,v-60],[u+3,v-51,u+7,v-46,u,v-45]],'#fff6c4','#f89a27',1);
        oval(u+.4,v-49,1.7,4.3,'#ffffff');
    }
    ewer(k,-7,-7,31);
    course(k,-5,17,31,10,['#fde9bf','#e0a558'],5);
    for(const y of [-28,20])bowl(12,y,31,6.4);
    return [85,73];
}

function boatSupper(k){
    const {stand,box,rod,bowl}=k;
    stand(28,46,33,lacquer);
    box(-21,-40,33,42,80,1,['#9b422f','#cb7644','#8c3c24']);
    ewer(k,-16,-27,34);
    course(k,-11,2,34,12.7,['#f7bb67','#b4452c','#77963b'],6);
    course(k,10,-19,34,12,['#eeb267','#eeebb3','#c97e44'],7);
    course(k,6,16,34,13.8,['#be6531','#db8334','#e8c786'],8);
    for(const x of [-13,13])bowl(x,34,34,5.9,'#cc9553');
    for(const x of [-24,-22,22,24])rod([x,2,34],[x,29,34],'#5f2d21',1.6);
    return [67,73];
}

function oilLamp(k){
    k.stand(23,39,33,elm);
    k.lamp(-8,-19,33);
    k.bowl(10,13,33,7);
    ewer(k,-6,9,33);
    return [80,53];
}

// Light wooden board, sesame bowl and tong handles on the shop counter.
function flatbreads(k){
    const {p,box,line,bowl,rod,oval,pit}=k;
    k.shadow(84,42);
    box(-22,-50,0,44,100,43,elm);
    for(let i=0;i<3;i++){
        box(22,-49+33*i,4,1,31,33,blackwood);
        box(23,-46+33*i,7,1,25,27,elm);
    }
    box(-24,-52,42,48,104,4,lacquer);
    box(-17,-40,46,35,80,2,['#ebcc91','#cda36c','#99642c']);
    for(let j=0;j<4;j++)rod([-14+j*8,-38,48],[-14+j*8,32-j*3,48],'#ae744364',.91);
    bowl(-9,-32,48,9,'#ebd089',['#e3b364','#b27036','#713b20']);
    for(let j=0;j<15;j++)oval(...p(-9+Math.sin(j*7)*3,-32+Math.cos(j*3)*4,54),.95,.64,'#764725');
    for(const [x,y,z]of [[-9,-10,48],[9,-14,48],[-6,12,48],[-8,11,52],[-7,10,56],[10,5,48]]){
        const [u,v]=p(x,y,z);pit(x,y,z,10);
        oval(u,v,10,4.8,'#b76a2d',ink,1.06);oval(u,v-2.2,9.8,4.7,'#eca344','#844725',1.12);
        oval(u,v-3.3,7.9,3.8,'#f4c775');
        for(let j=0;j<17;j++)oval(u+Math.cos(j*4.1)*j*.39,v-3+Math.sin(j*4.1)*j*.18,1,.62,j%4?'#fff2b2':'#945328',null,1,j*.4);
    }
    for(const j of [-1,1]){
        const a=p(-19,33+j*2,50),b=p(15,30-j*4,50);
        line(a,b,ink,3.45);line(a,b,'#a3a7a0',1.2);
        rod([12,30-j*4,50],[17,31-j,52],'#4b5051',2.65);
    }
    return [84,72];
}
function railPot(k){
    const {box,line,c,path,oval}=k;
    // The old floor urn intersected the two adjacent handrails. A flower
    // basket at the joint has the same anchor and does not widen the gap.
    box(-5,-5,0,10,10,45,blackwood);
    box(-10,-10,45,20,20,4,elm);
    oval(0,-49,14,5,'#462522',ink);
    path([[-13,-50],[-20,-60],[-18,-66],[18,-66],[20,-60],[13,-50],[0,-43,-13,-50]],
        fade(c,-17,0,17,0,'#62412b','#bc8253','#916139'),ink);
    oval(0,-65,19,7.8,'#433123',ink,1.34);
    for(let j=-3;j<=3;j++)line([j*5,-60],[j*4,-49],'#60341b',.93);
    for(let i=0;i<24;i++){
        const x=Math.sin(i*1.88)*18,y=-66-(i*7.7%13);
        oval(x,y,6+(i%3),3.2,i%4?'#496534':'#98a748','#304129',.75,x*.05);
    }
    return [75,24];
}
Object.assign(pieces,{'145.s1.2':hanQin,'152.s2.3':pairedJade,'152.s4.1':boatSupper,
    hanQin,pairedJade,nightTea,boatSupper,oilLamp,flatbreads,railPot});

