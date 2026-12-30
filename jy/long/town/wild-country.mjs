// This pass runs once, after the layout RNG, before finish calculates the
// routes. The renderer still owns all fades, depth sorting and pointer masks.
// A landmark's identity and colloquial noun never depend on a later event.
import {hillsidePiece} from './tea-hills.mjs';
import {ellipse,makeCanvas,shade} from '../art/cast.mjs';
import {random} from '../roam/terrain.mjs';
import {stamp,fade} from './finish.mjs';

const country=new Set(['luding','valley','yanmen','mobei','tieyan','wubagang','xiaojing','yijia']);
const features={
    '150.5':['grove','松林'],
    '146.4':['icefall','冰壁'],'146.s2.1':['drift','积雪'],'146.s2.2':['hollow','岩壁'],
    '147.4':['cliff','岩壁'],'147.8':['pass','关门'],'147.5':['bridge','青石桥'],
    '148.3':['bluff','石坡'],'149.1':['dune','沙坡'],'149.2':['hill','小丘'],
    '149.3':['crag','岩壁'],'149.s1.1':['field','草丛'],'149.4':['hut','茅屋'],
    '151.6':['brook','山涧'],'144.s2.2':['shrine','祠门']
};
const tree=k=>['bamboo','tree','plum','pine'].includes(k);
function bind(p,type,face=0){
    p.wild=type;
    p.design='country-'+type;
    if(!p.key)p.flip=!!face;
}
function landscape(p,id){
    const k=p.kind,n=p.seed>>>0,u=(n>>>8)%100,v=(n>>>17)%100;
    const edge=!p.solid&&tree(k);
    const vary=t=>bind(p,t,(n>>>12)&1);
    // Scatter in short stands. The two snow scenes share their base texture,
    // but the sunless valley has an ice rim, the plain a denser pine wood.
    if(id==='luding'||id==='valley'){
        const valley=id==='valley';
        if(k==='lantern'||valley&&tree(k)&&u<67){
            p.kind='rock';
            if(valley||u<44)vary(valley&&v<44?'ice':'snowrock');
            else if(v<51)p.kind='pine';else vary('frostpine');
        }else if(k==='bush'){
            p.kind='stone';
            if(u<72)vary('snowtuft');
            else p.scale*=.62;
        }else if(k==='rock'||k==='boulder'){
            if(u<35)vary(valley&&v<42?'ice':'snowrock');
            else if(!valley&&u>76)p.kind='pine';
            else p.scale*=.87;
        }
        if(tree(p.kind))p.scale*=edge?.93:.78+v*.0034;
    }else if(id==='yanmen'){
        if(k==='boulder'&&u<53||k==='pine'&&u<38){
            p.kind='rock';vary('shale');
        }else if(k==='bush'){
            vary(u<45?'thistle':'sedge');
        }
    }else if(id==='mobei'||id==='tieyan'){
        const west=id==='tieyan';
        if(tree(k)){
            // Keep the green oasis and the treeline at the edge of the open
            // plain. Only already solid clumps rise above a traveller's knees.
            if(west&&u<11){
                p.arch='willow';p.flip=!!(v&1);
            }else if(!west&&k!=='bamboo'&&u<(edge?47:18)){
                p.kind='tree';p.scale*=.87;
            }else{
                p.kind=u<34?'rock':'bush';
                vary(u<34?(west?'sandrock':'shale'):v<48?'tussock':v<87?'thistle':west?'wheat':'sedge');
            }
        }else if(k==='flowers'||k==='bush'){
            if(u<(west?92:81))vary(west?'wheat':'sedge');
        }else if(west&&u<46&&p.solid)vary('sandrock');
    }else if(id==='wubagang'){
        if(k==='plum')p.kind=u<39?'bush':'tree';
        if(k==='bamboo'&&u<73)p.kind='tree';
        if(k==='flowers'&&u<80||p.kind==='bush')vary(p.solid?'copse':'fern');
    }else{
        // The two river maps have passers-by. Their routes consult the old
        // prop kinds, so retain those keys and change only the drawing here.
        if(['barrel','crate','lantern'].includes(k)){
            vary(u<39?'copse':u<73?'ravine':'rush');
        }else if(k==='plum'&&u<75){
            p.arch=id==='xiaojing'&&v<32?'willow':v<59?'tree':'bamboo';
            p.flip=!!(v&1);
        }
    }
}
export function wildCountry(g,id){
    if(!country.has(id))return;
    if(g.kind==='snow')g.snowfield=id;
    const tall=[];
    for(const p of g.props){
        landscape(p,id);
        if(!tree(p.kind)||p.wild)continue;
        const u=p.x-p.y,v=p.x+p.y;
        const overlap=g.spots.some(q=>Math.abs(u-q.x+q.y)<2.25&&v-q.x-q.y>0&&v-q.x-q.y<7);
        const bank=g.channel&&Math.abs(p[g.channel.axis]-g.channel.v)<=1;
        const crowd=g.kind==='snow'&&tall.some(q=>q.x-q.y===u&&Math.abs(q.x+q.y-v)<5);
        if(overlap||bank||crowd){
            if(g.kind==='snow')p.kind='rock';
            else p.kind=g.village?'flowers':'bush';
            // Keep the foliage anchor but drop below a speaker or bridge.
            p.arch=undefined;
            bind(p,g.kind==='snow'?'snowrock':bank?'rush':'fern',u&1);
        }else if(g.kind==='snow')tall.push(p);
    }
    for(const p of g.spots){
        if(p.role==='sign')bind(p,g.kind==='snow'?'frostsign':'sign');
        else if(p.role==='exit'){
            if(p.arch==='camp')continue;
            bind(p,g.kind==='snow'?'windgap':id==='yanmen'?'ridge':'trail');
        }else if(p.role==='stop'&&Object.hasOwn(features,p.key)){
            const [type,label]=features[p.key];
            bind(p,type);p.wildLabel=label;
        }
    }
}

// Paint once at sprite resolution. Actor feet, street tiles and the bitmap
// alpha used by the pointer all share the same local 128-unit coordinate.
function studio(q,w,h,foot){
    const z=q.key?1.57:1.28;
    const img=makeCanvas(w*z,h*z),c=img.getContext('2d',{willReadFrequently:true});
    const reverse=q.role==='sign'||q.role==='exit'?q.x<q.y:!!q.flip,dir=reverse?-1:1;
    c.setTransform(z*dir,0,0,z,z*w/2,z*foot);
    c.lineCap='round';c.lineJoin='round';
    const r=random(q.key?q.seed||47:Math.imul((q.seed>>>0)%3+1,819));
    function poly(points,fill,edge,width=1.45){
        c.beginPath();for(const p of points)c.lineTo(...p);
        if(fill){c.closePath();c.fillStyle=fill;c.fill()}
        if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
    }
    const line=(a,b,color,lw)=>poly([a,b],null,color,lw);
    const bed=(x,y,w,h)=>shade(c,x+3,y+2,w,h,.46,.09);
    return {c,r,poly,line,bed,dir,result:{img,w,h,foot}};
}
const ink='#313033';
const material={
    shale:['#444448','#696969','#8e8d83','#bcb59c','#e4d4ac'],
    sand:['#624532','#956940','#b88c55','#debd79','#ecd899'],
    frost:['#344255','#4f6076','#768ea1','#adc7d6','#f3fcff'],
    damp:['#283d3c','#425751','#6c7971','#9d9e86','#b9bd94']
};
// A slanting fracture crosses the dark face. Group smaller slabs at its
// base so a stratum ends in scree, rather than in a hard horizontal seam.
function slab(a,x,y,w,h,stone='shale',snow=false){
    const {c,r,poly}=a;
    const [dark,side,face,sky,sun]=material[stone];
    const l=x-w*.52,b=x+w*.48,t=y-h;
    const lean=(r()-.5)*w*.35;
    const p=[l+w*.17,t+h*(.05+.25*r())],q=[x+lean,t],
        u=[x+w*.3,t+h*(.12+.25*r())],m=[x-w*.12+lean*.41,t+h*(.32+.16*r())],
        f=[x+w*(r()*.24-.1),y],v=[b,y-h*.21],g=[l+w*.11,y-h*.08],j=[l,y-h*.27];
    poly([j,p,q,u,v,[b-w*.12,y-h*.04],f,g],side,dark,1.45);
    poly([j,p,m,[x-w*.18,y-h*.26],f,g],fade(c,l,t,x,y,sky,face),dark,1.05);
    poly([m,u,v,[b-w*.12,y-h*.04],f,[x+w*.05,y-h*.37]],side,dark,1.08);
    poly([p,q,u,m],sky,dark,1.11);
    poly([q,[x+w*.07,t+h*.19],m,p],sun,null);
    poly([u,[b-w*.05,y-h*.22],[x+w*.12,y-h*.31],[x+w*.21,y-h*.36]],dark+'b8');
    if(w>22){
        poly([[j[0]+w*.03,j[1]],[l+w*.27,t+h*.53],[l+w*.2,t+h*.59],[m[0],m[1]]],null,dark+'b2',1);
        poly([[x,y-h*.67],[x+w*.07,y-h*.38],[x+w*.2,y-h*.36],[x+w*.22,y-h*.19]],null,dark+'bd',1);
        poly([[p[0]-1,p[1]],[l+w*.04,t+h*.62],[l+w*.17,t+h*.49]],sun+'84');
    }
    if(w>35){
        for(let i=0;i<12;i++){
            const u=x+(r()-.5)*w*.54,v=y-h*(.15+r()*.43);
            a.line([u,v],[u+w*.052,v-h*.036],r()>.6?dark+'66':sky+'71',.72+r()*.4);
        }
    }
    if(snow){
        const cap=[[l+w*.09,p[1]+h*.05],[p[0],p[1]-1],[x-w*.11+lean*.3,t+h*.014],[q[0],t-h*.026],[x+w*.16+lean*.27,t+h*.01],u,
            [b-w*.07,u[1]+h*.1],[u[0],u[1]+h*.09],[x+w*.22,t+h*.37],
            [x+w*.13,t+h*.35],[x+w*.04,t+h*.5],[x-w*.13,t+h*.45],[l+w*.29,t+h*.5],[l+w*.24,t+h*.4]];
        poly(cap,fade(c,x,t,x,t+h*.51,'#fffef7','#e3eff4','#adc6d4'),dark,1.1);
        poly(cap.slice(0,7),null,'#fffdf0',1.4);
        poly([cap[8],cap[9],cap[10],[x+w*.03,t+h*.32],cap[12]],'#c6dce7aa');
    }
}
function grit(a,x,y,w,stone){
    const {c,r}=a,s=material[stone];
    for(let j=0;j<9;j++){
        const dx=(r()-.5)*w,dy=(r()-.5)*w*.17,z=.8+r()*2.5;
        ellipse(c,x+dx,y+dy,z,z*.51,s[0]+'a3',-.23);
        ellipse(c,x+dx-.4,y+dy-.83,z*.82,z*.32,s[3],-.23);
    }
}
function grass(a,x,y,w,h,mode='green'){
    const {r,poly}=a;
    const [outline,shade,leaf,edge]=mode==='dry'?['#554b2d','#887046','#ad924e','#ebcc86']:
        mode==='winter'?['#384447','#67705e','#9daa93','#d7eaf2']:
        mode==='water'?['#273924','#405c3d','#78923e','#c7bf62']:['#354026','#54632c','#87a044','#d3ce71'];
    const wind=mode==='water'?0:w*.13;
    for(let i=0;i<4;i++){
        const cx=x+(i-1.5)*w*.175,cy=y+r()*3-2;
        for(let j=-3;j<=3;j++){
            const u=cx+j*w*.022,v=cy-Math.max(4,h*(r()*.48+.54)*(1-Math.abs(j)*.16));
            const k=u+j*w*.065+wind+(r()-.5)*w*.14;
            const l=u+j*w*.022,mid=cy+(v-cy)*(.59+r()*.24),thick=.53+w*.011;
            poly([[u-thick,cy],[l-thick,mid],[k,v],[l+thick,mid],[u+thick,cy]],
                i===1||i===2?j%2?leaf:shade:j%2?outline:shade,null);
            if(j%2===0)poly([[u,cy-2],[l,mid],[k,v]],null,j===0?edge:leaf,.94);
        }
    }
}

function snowStone(a,large){
    const {r,bed,c}=a;
    bed(3,0,58,16);
    const spread=r();
    if(!large){
        stamp(c,spread<.42?'p1778':'p1775',4,0,56+spread*33,spread>.63,true);
        slab(a,-24,4,21+spread*9,13+r()*15,'frost',true);
        grass(a,26,6,26,10+r()*14,'winter');
        grit(a,-8,10,68,'frost');
        return;
    }
    slab(a,8,-2,49+spread*28,39+spread*42,'frost',true);
    slab(a,-17,4,36,24+r()*18,'frost',true);
    stamp(c,'p1775',15,8,39,true,true);
    for(let i=0;i<6;i++){
        const u=1.5+i*3,v=-26-spread*21-r()*4;
        a.poly([[u,v],[u+.87,v+3+r()*8],[u+2,v-.54]],'#dcfbffbd');
    }
    grit(a,-8,10,68,'frost');
}
function scenery(a,t){
    const {r,c,bed}=a;
    if(t==='ice'||t==='snowrock'){snowStone(a,t==='ice');return}
    if(t==='frostpine'){
        bed(1,3,58,12);stamp(c,'p1787',2,-1,77+r()*19);
        stamp(c,'p1775',-6,6,44,false,true);return;
    }
    if(t==='snowtuft'){
        shade(c,1,1,33,7,.27,.13,'43,69,86');
        grass(a,-1,1,38,9+r()*8,'winter');
        ellipse(c,3,1,14,3,'#f6faffcf',-.09);
        return;
    }
    if(t==='shale'||t==='sandrock'||t==='ravine'){
        const rock=t==='shale'?'shale':t==='sandrock'?'sand':'damp';
        bed(2,1,57,17);
        if(t==='sandrock')shade(c,-6,1,65,21,.46,.03,'219,173,98');
        const f=r();
        slab(a,-6,1,72-f*31,21+f*41,rock);
        slab(a,17,6,26+r()*17,11+r()*18,rock);
        grit(a,-5,8,83,rock);
        grass(a,-26,5,28,16,t==='ravine'?'green':'dry');
        if(t==='ravine')grass(a,30,6,25,52,'water');
        return;
    }
    if(t==='copse'||t==='fern'){
        bed(1,0,52,17);
        if(t==='copse'){
            slab(a,12,-2,44,36,'damp');
            stamp(c,'p1145',-17,1,41,true);
        }
        stamp(c,'p1144',11,3,t==='copse'?37:21,true);
        grass(a,-3,5,52,t==='copse'?24:14);
        return;
    }
    const high=t==='tussock'||t==='thistle'||t==='rush';
    const dry=t==='thistle'||t==='wheat';
    if(high){
        bed(-3,0,54,15);
        if(t==='rush')slab(a,-12,0,39,21,'damp');
        else slab(a,-15,-1,44,23,dry?'sand':'damp');
    }else bed(0,0,26,6);
    const h=(high?24:10)+r()*(high?26:10);
    grass(a,high?7:0,2,high?58:37,h,t==='rush'?'water':dry?'dry':'green');
    if(high)grass(a,-23,6,32,15,dry?'green':'dry');
    for(let j=0;j<3;j++){
        const dx=r()*21-9,dy=-h*(.81+r()*.48);
        a.poly([[dx,1],[dx+4,dy*.72],[dx+9,dy]],null,dry?'#825b37':'#53612f',1.12);
        ellipse(c,dx+9.5,dy,1.5,4,t==='rush'?'#794b2f':'#d4c17a',.42);
    }
}

function waymark(a,snow){
    const {bed,c,line,poly,r}=a;
    const rock=snow?'frost':'shale';
    bed(1,1,44,12);
    slab(a,8,-1,31,22,rock,snow);
    poly([[-5,1],[-8,-65],[-3,-74],[2,-70],[5,2]],'#64412d','#342b26',1.65);
    line([-4,0],[-6,-65],'#ac8452',2.4);
    line([0,-4],[-2,-69],'#967251',1.4);
    for(let i=0;i<4;i++)line([-6,-38-i*2],[3,-40-i*2],i%2?'#cfbc82':'#473322',1.65);
    poly([[-25,-58],[13,-66],[30,-60],[17,-51],[-25,-44]],fade(c,0,-65,0,-43,'#af8754','#724827'),'#34291f',1.84);
    poly([[-24,-56],[14,-64],[27,-59]],null,'#e7c286',1.7);
    line([-22,-46],[15,-52],'#593521',1.54);
    for(const x of [-16,-12,-7,3])line([x,-50-r()*2],[x+6,-52-r()*2],'#3f241d8a',1);
    poly([[10,-61],[19,-59],[12,-54]],null,'#ffdfac',2.55);
    ellipse(c,-3,-55,1.9,2.1,'#392821');
    if(snow)poly([[-26,-55],[-25,-60],[-11,-64],[-5,-64],[12,-69],[21,-65],[27,-61],[15,-63],[-7,-59]],'#eff9fc','#90a3aa',.74);
    slab(a,-9,3,25,15,rock,snow);slab(a,5,5,13,9,rock,snow);
    grass(a,17,5,25,19,snow?'winter':'green');grit(a,-5,7,53,rock);
}
function gap(a,t){
    const {c,bed,poly}=a,snow=t==='windgap',ridge=t==='ridge';
    const stone=snow?'frost':ridge?'shale':'damp';
    // The slope trails away into the gap. Keep the open middle legible
    // from both sides and a solid stone by the centre for mouse selection.
    shade(c,-6,-2,113,33,.48,-.39,snow?'116,158,182':'184,141,92');
    for(let i=-2;i<=3;i++){
        const x=i*11+6*a.r()-3,y=i*5.5;
        const l=7+a.r()*13,u=7+a.r()*11;
        const step=[[x-l,y+l*.5],[x+u-4,y-u*.5-2],[x+u+3,y-u*.5+3],
            [x+u,y-u*.5+5],[x-l+9,y+l*.5+5],[x-l+3,y+l*.5+5]];
        poly(step,snow?'#90a5b7':'#8d8572','#3b4147a8',1.02);
        poly([step[0],step[1],step[2],[x+2,y+3],step[4]],snow?'#d8ebf0':'#bbb193',null);
        poly(step.slice(0,2),null,snow?'#effcff':'#dac9a5',1.75);
    }
    bed(-49,3,52,16);bed(42,-9,54,16);
    if(snow||ridge)stamp(c,snow?'p1787':'p1394',-49,-3,133,true);
    else stamp(c,'p1813',-54,-7,113,true);
    slab(a,43,-14,64,ridge?118:76,stone,snow);
    slab(a,27,-8,43,ridge?63:42,stone,snow);
    slab(a,53,-3,39,27,stone,snow);
    slab(a,-52,6,52,52,stone,snow);
    slab(a,-27,12,33,26,stone,snow);
    grass(a,-45,12,37,23,snow?'winter':ridge?'dry':'green');
    grit(a,8,11,68,stone);
}
function range(a,t){
    const {r,c,bed,poly}=a;
    const winter=['grove','icefall','drift','hollow'].includes(t),stone=winter?'frost':t==='crag'?'sand':'shale';
    bed(4,0,77,24);
    if(t==='grove'){
        stamp(c,'p1788',25,-7,123);
        stamp(c,'p1787',-24,1,168);
        slab(a,-11,6,43,32,stone,true);
        slab(a,19,8,50,21,stone,true);
    }else if(t==='drift'){
        slab(a,3,-3,72,43,stone,true);
        slab(a,-16,7,44,29,stone,true);
        ellipse(c,14,2,29,8,'#f0fbff',-.18);
        grass(a,39,3,34,23,'winter');
    }else{
        const tall=t==='cliff',ice=t==='icefall',cave=t==='hollow'||t==='crag';
        if(ice)slab(a,-30,-11,51,140,stone,true);
        if(tall){
            slab(a,-23,-10,84,126,stone);slab(a,30,-7,62,107,stone);
        }
        slab(a,0,-7,104,tall?118:113,stone,winter);
        slab(a,37,-1,53,tall?76:91,stone,winter);
        if(cave){
            poly([[-27,1],[-22,-37],[-11,-53],[11,-48],[23,-22],[25,1]],fade(c,0,-32,0,4,'#20262d','#3c3b38','#848580'),ink,1.84);
        }
        slab(a,-40,3,51,67,stone,winter);
        slab(a,-22,9,35,24,stone,winter);
        slab(a,31,8,42,32,stone,winter);
        if(ice){
            for(let i=0;i<13;i++){
                const x=i*4-24,y=-68-Math.abs(x)*.42;
                poly([[x,y],[x+1.94,y+9+r()*28],[x+4,y-2]],fade(c,x,y,x+4,y,'#bee1e9','#fbffff','#85aebd'),'#839fae90',.6);
            }
        }
    }
    grit(a,-3,11,77,stone);
    grass(a,-35,9,33,19,winter?'winter':'dry');
}
function meadow(a,t){
    const {c,bed}=a,sandy=t==='dune',slope=t==='bluff'||t==='hill';
    const stone=sandy?'sand':slope?'shale':'damp';
    shade(c,0,0,88,27,.64,-.08,sandy?'218,172,90':'106,122,47');
    bed(3,0,54,12);
    if(slope||sandy){
        slab(a,-6,-2,64,slope?54:33,stone);
        slab(a,20,5,47,slope?34:19,stone);
        grit(a,4,9,72,stone);
    }
    grass(a,-26,3,61,slope?32:47,sandy?'dry':'green');
    grass(a,16,7,60,t==='field'?52:21,sandy?'dry':'green');
    grass(a,35,4,31,t==='field'?31:19,'dry');
}

function brook(a,bridge){
    const {r,bed,line,poly,c}=a;
    const run=bridge?84:58;
    bed(2,1,run*1.37,31);
    // A ribbon of water between overgrown stones. Both ends go behind
    // foliage. The surrounding path and river crossings remain unchanged.
    const bank=(x,d)=>[x,-.32*x+d+3*Math.cos(x*.087)];
    const bedrock=[];
    for(const s of [-1,1])for(let i=-6;i<=6;i++){
        bedrock.push(bank(s*i*run/6,s*(15+r()*6)*(1-i*i*.016)));
    }
    poly(bedrock,fade(c,-40,-5,30,21,'#255859','#33908b','#235456'),'#314a41',3);
    for(let j=0;j<27;j++){
        const x=(r()-.5)*run*1.83,w=3+r()*9;
        let [u,y]=bank(x,(r()-.5)*20);
        line([u-w*.5,y+.6],[u+w*.5,y-.65],j%3?'#b1e1d8bb':'#34736c',.7+r());
    }
    for(let i=-1;i<=1;i+=2){
        const x=i*run*.84,y=-i*run*.28;
        bed(x,y+3,32,12);
        slab(a,x,y+5,36,22,'damp');
        slab(a,x*1.21,y+3,24,14,'damp');
        grass(a,x*1.07,y+6,42,29,'water');
        grass(a,x*.72,y+12,38,18);
    }
    if(bridge){
        const h=x=>14+24*Math.cos(x/50*Math.PI*.5);
        for(let x of [-49,49]){
            a.bed(x,x*.5,35,10);
            const near=x>0?1:-1;
            poly([P(x,18,15),P(x,-18,15),P(x+near*12,-18,3),P(x+near*12,18,3)],'#8e998b',ink);
            poly([P(x,18,15),P(x+near*12,18,3),P(x+near*12,18,0),P(x,18,0)],'#5e685f',ink);
        }
        for(let side of [-18,18]){
            const top=[],base=[];
            for(let x=-52;x<=52;x+=4){
                top.push(P(x,side,h(x)));
                base.push(P(x,side,Math.max(.1,h(x)-13-8*Math.pow(x/52,4))));
            }
            poly([...top,...base.reverse()],'#5e6d66','#26383b',2);
        }
        for(let i=0;i<12;i++){
            const x=-54+i*9,v=x+9;
            const A=P(x,-20,h(x)),B=P(x,20,h(x)),D=P(v,20,h(v)),E=P(v,-20,h(v));
            poly([B,D,[D[0],D[1]+6],[B[0],B[1]+6]],'#7a8379','#263c37',1.3);
            poly([A,B,D,E],i%3?'#9dafa0':'#acb6ac','#455a55',1.13);
            line(B,D,'#ede9c9',1.4);
            line([A[0],A[1]+1],B,'#d7dcc6',.83);
        }
        for(let x of [-47,47])for(let y of [-18,18]){
            line(P(x,y,h(x)),P(x,y,h(x)+17),'#314541',7.9);
            line(P(x,y,h(x)),P(x,y,h(x)+17),'#91a096',5);
            ellipse(c,...P(x,y,h(x)+17),4,2,'#d0d4bb');
        }
        for(const i of [-1,1]){
            grass(a,i*48,i*23+8,28,16);
            grass(a,i*71,-i*23+9,57,26,'water');
            slab(a,i*57,-i*23+12,28,14,'damp');
            grit(a,i*59,i*23+11,44,'damp');
        }
    }else{
        stamp(c,'p1145',-22,-5,41,true);
        slab(a,-21,-3,53,41,'damp');
        slab(a,30,10,41,21,'damp');
        grass(a,-39,17,39,27,'water');
        grass(a,21,12,34,15);
    }
}

const P=(x,y,z=0)=>[x-y,(x+y)*.5-z];
function stonework(a){
    const {poly,line,c,dir}=a;
    function block(x,y,z,w,d,h,cap,front,side){
        const A=P(x,y,z+h),B=P(x+w,y,z+h),C=P(x+w,y+d,z+h),D=P(x,y+d,z+h);
        poly([D,C,P(x+w,y+d,z),P(x,y+d,z)],side,ink);
        poly([B,C,P(x+w,y+d,z),P(x+w,y,z)],front,ink);
        poly([A,B,C,D],cap,ink);
    }
    function tablet(x,z,w,text){
        c.save();c.translate(...P(x,0,z));c.transform(dir,-dir*.5,0,1,0,0);
        const h=text.length===3?20:17;
        c.fillStyle='#4d3725';c.strokeStyle='#2d251f';c.lineWidth=2.7;
        c.fillRect(-w/2,-h/2,w,h);c.strokeRect(-w/2,-h/2,w,h);
        c.strokeStyle='#c4a774';c.lineWidth=1;c.strokeRect(-w/2+1,-h/2+1,w-2,h-2);
        c.font='bold '+(h-6)+'px KaiTi,STKaiti,serif';c.textAlign='center';c.textBaseline='middle';
        c.fillStyle='#f1dbaa';c.fillText(text,0,.5,w-7);c.restore();
    }
    function timber(x,y,z,w,d,h){
        block(x,y,z,w,d,h,'#ad8050','#7a462c','#4c3226');
    }
    function run(x,y,z,u,v,t,color,width){
        line(P(x,y,z),P(u,v,t),color,width);
    }
    return {block,tablet,timber,run};
}
function fort(a){
    const {poly,c,bed,r}=a,{block,tablet,run}=stonework(a);
    bed(2,0,108,38);
    const ash=['#b6b29f','#85847c','#575b5d'];
    block(-28,-69,0,55,138,113,...ash);
    for(const left of [0,1]){
        const span=left?55:138;
        const f=(i,z)=>left?P(-28+i,69,z):P(28,i-69,z);
        for(let j=0;j<11;j++){
            const z=j*10;
            a.line(f(0,z),f(span,z),'#373d42a1',1.4);
            a.line(f(0,z+1),f(span,z+1),'#d3d2bf84',1.12);
            for(let i=j%2?10:1;i<span;i+=19+r()*5)a.line(f(i,z),f(i,z+10),'#3b4147b8',1.25);
        }
    }
    const curve=(r,z=0)=>Array.from({length:15},(_,i)=>{
        const ang=Math.PI*i/14;
        return P(29,-r*Math.cos(ang),z+45+r*Math.sin(ang));
    });
    const arch=curve(35),door=curve(26);
    poly([P(29,-35),...arch,P(29,35)],'#afa795',ink,2.5);
    poly([P(29,-26),...door,P(29,26)],fade(c,0,-53,0,24,'#1e2426','#41251f','#71371f'),ink,2.5);
    for(let i=0;i<15;i++)a.line(door[i],arch[i],'#545047',1);
    for(let y=-24;y<=24;y+=6)run(30,y,1,30,y,44+Math.sqrt(26*26-y*y),'#17181d9f',1.3);
    for(let s of [-1,1]){
        for(let j=0;j<5;j++)run(30,s*26,j*9,30,s*35,j*9,'#4f4a42',1.1);
        for(let z=9;z<56;z+=13)for(let j=0;j<3;j++)ellipse(c,...P(30,s*(5+j*8),z),1.4,1.67,'#ae8752');
    }
    run(30,0,0,30,0,70,'#201d1b',2.45);
    block(-30,-71,113,60,142,6,...ash);
    for(let y=-60;y<66;y+=17){
        run(-27,y,119,29,y,119,'#6d706a',.85);
        run(-26,y+1,119,28,y+1,119,'#e6e0c9',.74);
    }
    run(-5,-69,119,-5,68,119,'#656b69',1.32);
    for(let x of [-29,19])for(let i=-70;i<65;i+=25)block(x,i,119,11,15,14,...ash);
    block(-5,57,119,12,13,14,...ash);
    tablet(30,95,61,'雁门关');
    // Set the buttresses below the two projected courses, not midway
    // up the side wall. The piers merge into the rock of the pass.
    for(const [x,y,w,h] of [[-85,36,59,51],[-58,51,54,37],[-32,56,36,22],[84,-7,54,45],[61,6,38,28]]){
        bed(x,y,w*.56,11);slab(a,x,y,w,h);
    }
    grass(a,-56,53,37,15,'dry');grass(a,69,5,35,23,'dry');
}
function shelter(a,temple){
    const {poly,line,bed,r}=a,{block,tablet,timber,run}=stonework(a);
    const height=temple?123:97,roof=height+12,peak=roof+(temple?46:49);
    const stone=['#b1a58a','#887e6f','#695d4f'];
    bed(8,11,162,48);
    block(-67,-73,0,120,146,12,...stone);
    for(let j=0;j<3;j++)block(54+j*9,-31,0,11,62,12-j*3,...stone);
    block(-59,-66,12,104,132,height,'#b08b50',temple?'#d3a345':'#c39864',temple?'#a27139':'#8a6348');
    for(let j=0;j<44;j++){
        const y=(r()-.5)*124,z=16+r()*(height-11),x=(r()-.5)*92-9;
        const d=1+r()*6,h=1+r()*3;
        poly([P(45,y,z),P(45,y+d,z+h),P(45,y+d+2,z-3)],'#69432e56');
        poly([P(x,66,z),P(x+d,66,z+h),P(x+d+1,66,z-2)],'#52342266');
    }
    for(const x of [-44,-7]){
        timber(x,66,41,24,3,38);
        poly([P(x+3,70,44),P(x+21,70,44),P(x+21,70,76),P(x+3,70,76)],'#342b26',ink);
        for(let i=0;i<3;i++)run(x+7+i*5,70,44,x+7+i*5,70,76,'#b48b59',1.6);
        run(x,70,59,x+22,70,59,'#8e6840',1.6);
    }
    const w=temple?23:18;
    timber(46,-w,12,2,w*2,77);
    poly([P(49,-w+4,13),P(49,w-4,13),P(49,w-4,84),P(49,-w+4,84)],'#251f1f',ink);
    for(const j of [-1,1]){
        timber(48,j*w-3,12,5,6,78);
        timber(42,j*63-2,12,6,5,height);
    }
    timber(48,-w-5,86,6,2*w+10,6);
    if(temple){
        timber(47,-66,height-4,6,132,10);
        for(const y of [-61,-49,-39,33,44,56])timber(46,y,height-13,11,6,13);
        tablet(51,104,66,'湘妃神祠');
        for(const [y,z]of [[-51,74],[-46,43],[39,67],[46,26]]){
            poly([P(46,y,z),P(46,y+2,z+3),P(46,y+1,z+8),P(46,y+6,z+17)],null,'#7a592fc4',1);
        }
    }
    timber(-59,66,height-1,104,4,6);
    const cap=P(-6,66,peak-7);
    poly([P(-59,66,roof-8),cap,P(45,66,roof-8)],temple?'#956738':'#866241','#473125',1.8);
    for(const x of [-59,-6,45])line(P(x,66,roof-8),cap,'#503322',3.4);
    for(const x of [-60,44])timber(x,65,12,6,4,height-8);
    run(-58,67,27,46,67,27,'#734f39a1',1.2);
    // A reed ridge on earth walls in the oasis. On the Hunan road,
    // weathered grey tiles run down the yellow-walled old shrine.
    const ridge=y=>P(-6,y,peak);
    for(let s of [-1,1]){
        const edge=y=>P(-6+s*73,y,roof+(temple?7:0)*Math.pow(y/83,6));
        const lip=y=>[edge(y)[0],edge(y)[1]+(temple?6:10)];
        const eaves=Array.from({length:25},(_,i)=>edge(-83+i*166/24));
        poly([ridge(-83),...eaves,ridge(83)],temple?s>0?'#4c5a60':'#303c43':s>0?'#a47c41':'#735134',ink,2);
        poly([...eaves,...eaves.slice().reverse().map(([x,y])=>[x,y+(temple?6:10)])],temple?'#394148':'#684321',ink);
        for(let y=-82;y<83;y+=temple?5:1.6){
            const high=ridge(y),end=edge(y);
            if(temple){
                line(high,end,'#293437',2.53);
                line(high,[end[0]+1,end[1]],'#9da7a2',1.13);
                line(end,lip(y),'#6c7778',2.34);
            }else{
                const t=r(),u=[end[0]+r()*5-2,end[1]+r()*8+2];
                line(high,u,t<.25?'#e0be75':t<.58?'#c19853':'#684427',.95+r());
                const k=.37+r()*.45;
                line([high[0]+(u[0]-high[0])*k,high[1]+(u[1]-high[1])*k],u,t<.4?'#9e773d':'#d4b06a',1.2);
            }
        }
    }
    line(ridge(-85),ridge(85),ink,7);
    line(ridge(-85),ridge(85),temple?'#768682':'#d2a964',4);
    grass(a,-109,26,36,29);
    grass(a,-50,52,52,21,'dry');
    grit(a,-72,43,31,'damp');
}

function landmark(q){
    const t=q.wild;
    const house=t==='hut'||t==='shrine';
    const size=house?[388,353,262]:t==='pass'?[262,266,192]:
        t==='sign'||t==='frostsign'?[118,124,93]:t==='bridge'?[246,161,95]:[226,233,184];
    const a=studio(q,...size);
    if(t==='bridge')a.c.translate(0,-15);
    else if(t==='pass')a.c.translate(0,-7);
    else if(['dune','hill','field','bluff','grove'].includes(t))a.c.translate(-13,-5);
    if(house)shelter(a,t==='shrine');
    else if(t==='sign'||t==='frostsign')waymark(a,t==='frostsign');
    else if(t==='ridge'||t==='windgap'||t==='trail')gap(a,t);
    else if(t==='brook'||t==='bridge')brook(a,t==='bridge');
    else if(t==='pass')fort(a);
    else if(['grove','drift','icefall','hollow','cliff','crag'].includes(t))range(a,t);
    else meadow(a,t);
    return a.result;
}

// A wind-polished strip at the arrival and a few crosswise drifts. These
// marks live in the street raster. Only the public exit supplies a bearing.
export function winterTrail(c,g){
    if(!g.snowfield)return;
    const r=random(g.seed^0x6845321);
    const tile=p=>[(p.x-p.y)*64,(p.x+p.y)*32];
    const i=g.spots.findIndex(p=>p.role==='exit');
    const trail=g.walks[i];
    if(!trail?.length)return;
    const start=tile(g.start),end=tile(g.spots[i]);
    const sign=end[0]<0?-1:1;
    c.save();c.lineCap='round';c.lineJoin='round';
    const points=[[-sign*153,start[1]-89],[-sign*83,start[1]-39],...trail.map(tile),end];
    const wear=[];
    for(let j=1;j<points.length;j++){
        const [x,y]=points[j-1],[u,v]=points[j],dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
        if(!d)continue;
        const n=Math.ceil(d/9);
        for(let k=1;k<=n;k++){
            const f=k/n,side=Math.sin(f*Math.PI)*(10*Math.sin(5*f+j)+r()*4);
            const a=x+dx*f-dy*side/d,b=y+dy*f+dx*side/d;
            const taper=j!==1?1:f*.8+.2;
            shade(c,a,b,(36+r()*11)*taper,(13+r()*24)*taper,
                (.041+r()*.031)*taper,Math.atan2(dy,dx),'83,101,123');
            if(r()<.59*taper)wear.push([a+r()*43-21,b+r()*19-10]);
        }
    }
    for(const [x,y]of wear){
        const w=1.1+r()*3.6;
        ellipse(c,x,y,w,w*.46,'#3b526638',-.16);
        ellipse(c,x-1,y-.8,w*.77,w*.29,'#fafbf9a4',-.17);
    }
    for(let j=0;j<144;j++){
        const [x,y]=tile({x:r()*g.cols,y:r()*g.rows});
        const w=r()*37+9;
        for(let k=0;k<2;k++){
            c.beginPath();c.moveTo(x-w,y+k);c.bezierCurveTo(x-w*.3,y-4+k,x+w*.5,y+1+k,x+w,y-6+k);
            c.strokeStyle=k?'#f9feff60':'#7595a731';c.lineWidth=k?1.3:2;c.stroke();
        }
    }
    c.restore();
}

export function wildPiece(q){
    if(q.hillside)return hillsidePiece(q);
    if(!q.wild)return null;
    if(q.key)return landmark(q);
    const low=['snowtuft','sedge','wheat','fern'].includes(q.wild);
    const a=low?studio(q,118,71,48):studio(q,150,127,104);
    scenery(a,q.wild);
    return a.result;
}
