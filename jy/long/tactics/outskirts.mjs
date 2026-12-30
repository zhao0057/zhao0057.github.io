import {prepareScenery,scenery} from './extras.mjs';
import {shade,image,makeCanvas} from '../art/cast.mjs';
import {drawProp} from '../art/dress.mjs';
import {TILE} from './field.mjs';

// Chapter-specific scenery is drawn in world space on the painted ground.
// Nothing in this layer is a unit, target, arrival tile, or navigable prop.
function setting(g){
    if(g.title==='护住幼鹿'&&g.foe==='清兵')return 'fawn';
    if(g.title==='牛家村夺马'&&g.foe==='围村官兵')return 'village';
    if(g.title==='荒山挡爪'&&g.foe==='陈玄风')return 'moon';
    if(g.title==='土丘护阵'&&g.foe==='蒙古骑兵')return 'hill';
    if(g.title==='墨笔斗铁棒'&&g.foe==='卓天雄')return 'grove';
    return '';
}
export function prepareScene(g,after){
    const place=setting(g);
    if(place==='fawn')return prepareScenery(['fawn']);
    if(place==='village')return prepareScenery(after?['thatch','shutters']:['thatch','shutters','steed']);
}
const L=-7,T=-2.5,W=14.5,H=9;
const ray=(c,x,y,w,h,alpha,rgb,angle=0)=>shade(c,x,y,w,h,alpha,angle,rgb);
function wash(c,paint){
    c.fillStyle=paint;c.fillRect(L,T,W,H);
}
function texture(c,key){
    const p=c.createPattern(image('t-'+key),'repeat');
    p.setTransform(new DOMMatrix().scale(1/TILE));
    return p;
}
function still(c,key,x,y,height,mirror=false){
    const img=scenery(key);
    if(!img)return;
    const w=height*img.naturalWidth/img.naturalHeight;
    c.save();c.translate(x,y);
    if(mirror)c.scale(-1,1);
    c.drawImage(img,-w*.5,-height,w,height);c.restore();
}
// Throw the evening shadow away from the light. Use the actual silhouette
// so the taper follows the dress and the distinct ears of the fawn.
function shadow(c,key,x,y,h){
    const img=scenery(key);
    if(!img)return;
    const w=h*img.naturalWidth/img.naturalHeight;
    const stamp=makeCanvas(77,170),pen=stamp.getContext('2d');
    pen.drawImage(img,0,0,77,170);pen.globalCompositeOperation='source-in';
    pen.fillStyle='#40232a';pen.fillRect(0,0,77,170);
    c.save();c.translate(x,y);c.transform(1,0,-.84,-.45,0,0);
    c.globalAlpha=.3;c.drawImage(stamp,-w*.5,-h,w,h);c.restore();
    stamp.width=stamp.height=1;
}
// The packed earth beside the doors is wider than the faint path through
// grass. Vary its edges inside a low-resolution mask, not the ground itself.
function tracks(c,r,dark){
    const res=50,mask=makeCanvas(W*res,H*res),m=mask.getContext('2d');
    m.setTransform(res,0,0,res,-L*res,-T*res);
    function lane(x,y,dx,dy,width,intensity){
        const length=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
        for(let u=0;u<=length;u+=.14){
            const wiggle=Math.sin(u*1.6)*.074+Math.cos(u*3)*.034;
            const b=width*(.76+r()*.51);
            shade(m,x+u*dx/length+wiggle,y+u*dy/length+wiggle,b*1.61,b,intensity,angle);
        }
    }
    if(dark){
        lane(-6,-.78,13,6.5,.66,.24);
        lane(-5,5.1,12,-6,.57,.21);
        lane(-2.45,.6,4.98,1.55,.83,.16);
    }else lane(-5,4.6,10,-4.4,.48,.063);
    const out=makeCanvas(c.canvas.width,c.canvas.height),v=out.getContext('2d');
    v.setTransform(c.getTransform());
    wash(v,texture(v,'trail'));v.globalCompositeOperation='destination-in';
    v.drawImage(mask,L,T,W,H);
    c.drawImage(out,L,T,W,H);mask.width=mask.height=out.width=out.height=1;
}
function ground(c,r,dark){
    wash(c,texture(c,'grass'));
    tracks(c,r,dark);
    const hill=c.createLinearGradient(-3,-.4,1,4.4);
    hill.addColorStop(0,dark?'#1119339e':'#ef98345c');
    hill.addColorStop(.55,dark?'#131a3290':'#ffcc743b');
    hill.addColorStop(1,dark?'#1b2742c2':'#6d422947');wash(c,hill);
    // Small groups of fine grasses only; no extra stones in the walking area.
    for(let j=0;j<320;j++){
        const x=L+W*r(),y=T+H*r(),length=.06+r()*.08;
        const far=outside(x,y);
        if(!far&&r()>.43)continue;
        c.save();c.globalAlpha=far?.87:.61;
        drawProp(c,x,y,{key:r()<.55?'p1144':'p1145',size:length*(far?1:.6),shadow:false},1);
        c.restore();
    }
}
const outside=(x,y)=>{
    const a=2*y+x,b=2*y-x;
    return a<-.8||a>8.9||b<-.8||b>7.9;
};
function border(c,r,dark,place){
    const rows=[];
    for(let i=0;i<108;i++){
        const x=L+r()*W,y=T+r()*H;
        if(!outside(x,y))continue;
        // The upper part of the silhouette also has to miss the board.
        const tree=outside(x,y-1.2)&&outside(x,y-.6)&&r()<.53;
        if(x>-3.4&&x<-.91&&y>-.64&&y<1.8)continue;
        if(place==='hill'&&x<-2&&y>2&&y<4.85)continue;
        if(dark&&y>-.5&&y<1.9&&Math.abs(x)<5.28)continue;
        rows.push({x,y,kind:tree?'tree':'bush',seed:Math.floor(r()*5),size:tree?.77+r()*.54:.55+r()*.78});
    }
    for(const a of rows.sort((a,b)=>a.y-b.y)){
        if(a.kind==='tree')ray(c,a.x+.74,a.y+.32,1.5,.23,dark?.31:.36,'18,39,47',.43);
        drawProp(c,a.x,a.y,{kind:a.kind,seed:a.seed},a.size);
    }
}
function grass(c,x,y,size,r){
    for(let j=0;j<12;j++){
        const xx=x+size*(r()-.5),yy=y+.065*r();
        const a=size*(.05+r()*.12);
        c.beginPath();c.moveTo(xx,yy);
        c.quadraticCurveTo(xx+a*.35,yy-a*.81,xx+a*(r()*2.6-1.7),yy-a);
        c.strokeStyle=['#a99d4c','#776833','#b99748','#5c662f','#c9b353'][j%5];
        c.lineWidth=.006;c.stroke();
    }
}
// 书剑恩仇录（中）2239–2259. Sunset grassland several days beyond the
// ice wall. She has already lifted the fawn and the four attackers are unarmed.
function clearing(c,r){
    for(const [x,y,w,k] of [[-3.16,.39,1.26,3],[-3.87,1.14,.92,1],[3.25,.97,1.29,2],
        [4.05,1.04,1.1,4],[2.26,.4,.87,0],[1.03,-.73,1.2,3],[-.57,-.55,1.03,1]]){
        ray(c,x+.8,y+.34,1.64,.16,.40,'23,47,54',.42);
        drawProp(c,x,y,{kind:'tree',seed:k},w);
    }
    for(const [x,y] of [[-2.85,.74],[-3.22,.93],[-2.7,.32],[-1.87,.3],[2.68,.74],[3.6,1.16],[2.18,3.72]]){
        drawProp(c,x,y,{kind:'bush',seed:2},1.02);
        grass(c,x,y,1,r);
    }
    // Raking light across the grass. No artificial horizon in an overhead view.
    const sunlight=c.createLinearGradient(-3,-1,2,4.7);
    sunlight.addColorStop(0,'#ffb85665');sunlight.addColorStop(.47,'#d998362b');
    sunlight.addColorStop(1,'#2a254c35');wash(c,sunlight);
    ray(c,-3.4,-.36,4.92,2.17,.31,'255,202,111',.42);
    for(let j=0;j<17;j++){
        const x=-6+r()*11,y=-1.1+r()*4.91;
        ray(c,x,y,2.2+r(),.06+r()*.2,.084,'255,222,113',.37);
    }
    // The figure's *whole* silhouette lies beyond col = -.5, including the
    // outer edge of her hem. Short grass crosses her shoes, never a health bar.
    const x=-2.42,y=.785;
    shadow(c,'fawn',x,y,.98);
    ray(c,x,y-.005,.23,.078,.56,'34,31,22');
    still(c,'fawn',x,y,.98);
    grass(c,x-.14,y,.33,r);grass(c,x+.08,y,.28,r);
}
function cottage(c,x,y,h,lit){
    const side=lit?1:-1,xx=x+side*h*.48,yy=y-h*.628;
    ray(c,x,y-.2,h*.84,h*.29,.68,'16,17,27');
    ray(c,x+side*.32,y,h*.85,h*.31,.53,'255,147,39',side*.31);
    still(c,lit?'thatch':'shutters',x,y,h);
    c.save();c.globalCompositeOperation='screen';
    ray(c,xx,yy,h*.45,h*.41,.32,'255,92,18');
    ray(c,xx,yy,h*.19,h*.15,.26,'255,195,64');
    if(lit)ray(c,x+h*.11,y-.27,h*.21,h*.18,.34,'255,154,46');
    c.restore();
}
function fence(c,x,y,dir,away=false){
    if(away){x+=dir*1.365;y-=.6825;dir=-dir;}
    c.save();c.translate(x,y);c.scale(dir,1);c.lineCap='round';
    const stroke=(x,y,a,b,w,ink)=>{
        c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=ink;c.stroke();
    };
    ray(c,.66,.33,1.13,.15,.5,'15,20,29',.46);
    for(const h of [.07,.187]){
        stroke(-.11,-h-.055,1.47,.735-h,.036,'#241d21');
        stroke(-.11,-h-.06,1.47,.73-h,.018,'#987152');
    }
    for(let j=0;j<8;j++){
        const xx=j*.195,yy=xx*.5,h=.22+(j%3)*.021;
        stroke(xx,yy,xx,yy-h,.054,'#272024');
        stroke(xx,yy-.016,xx,yy-h,.039,'#684939');
        stroke(xx-.013,yy-.021,xx-.013,yy-h,.008,'#d49051');
        stroke(xx-.015,yy-h-.008,xx+.014,yy-h-.008,.013,'#c68a5a');
    }
    c.restore();
}
// 射雕英雄传（一）293–325. Months after the snow: a ploughed field,
// two thatched cottages alight at midnight and the officer's white horse.
function village(c,r,after){
    wash(c,'#0e14343e');
    // Trampled verge on either side of the path, no added collision cells.
    for(let i=0;i<170;i++){
        const x=r()*10-5,y=.53*x+(i%2?1.13:2.25)+r()*.38;
        if(y<0||y>4.39)continue;
        ray(c,x,y,.047+r()*.094,.009+r()*.013,.31,'27,24,32',.39);
        if(i%7===0)grass(c,x,y,.41,r);
    }
    for(const [x,y] of [[-5.1,1.69],[-1.05,-.6],[2.26,-.79],[4.99,1.41],[-4.18,3.86],[3.92,3.82]])
        drawProp(c,x,y,{kind:'tree',seed:3},1.02);
    fence(c,3.05,.48,-1,true);fence(c,-2.48,.41,1,true);
    fence(c,-4.78,2.33,1);fence(c,5.13,2.38,-1);
    for(const [x,y] of [[-3.67,2.94],[-3.8,2.87],[3.94,2.91],[3.45,3.5],[-4.17,2.07]])
        drawProp(c,x,y,{kind:'bush',seed:3},.82);
    wash(c,'#11152b40');
    // Pools of light meet on the track but leave the exit diamond unobstructed.
    for(const side of [-1,1]){
        ray(c,side*3.67,1.16,2.89,1.98,.38,'197,81,14');
        ray(c,side*2.69,1.36,2.65,.54,.32,'251,161,64',side*-.43);
    }
    ray(c,.11,1.8,3.63,1.92,.14,'255,190,124');
    cottage(c,-3.83,1.29,1.65,true);cottage(c,3.84,1.35,1.61,false);
    for(let j=0;j<33;j++){
        const x=(j%2?-1:1)*(2.77+r()*.57),y=.05+r()*.6;
        ray(c,x,y,.012,.022,.97,'255,194,83',.62);
    }
    if(after){
        // The riders have already left. Keep only receding hoofprints here.
        const hoof=[[-2.22,.7],[-1.76,.86],[-1.31,.96],[-.75,1.08],[-.34,1.23],
            [.06,1.55],[.33,1.91],[.69,2.27],[1.08,2.52],[1.52,2.63],[2.13,2.72],[2.62,2.83],[3.14,3.08]];
        for(const [j,[x,y]] of hoof.entries()){
            for(const i of [-1,1]){
                if(r()<.12)continue;
                c.save();c.translate(x+i*.084+(r()-.5)*.12,y-i*.049+r()*.035);
                c.rotate((j>4&&j<9?.53:.12)+r()*.49);c.scale(.64+r()*.18,.38+r()*.1);
                c.globalAlpha=.44+r()*.33;
                ray(c,0,0,.09,.075,.27,'32,21,20');
                c.beginPath();c.arc(0,0,.054,-2.48,1.92);
                c.strokeStyle='rgba(35,25,24,'+(.32+r()*.36)+')';c.lineWidth=.016;c.stroke();
                c.beginPath();c.arc(.007,.012,.071,.42,1.77);
                c.strokeStyle='#d496635c';c.lineWidth=.009;c.stroke();
                c.restore();
            }
        }
        return;
    }
    // Far enough left of the entrance to be visibly off-grid, including
    // the horse's front hooves after mirroring. No hint or hit target here.
    const x=-2.36,y=.682;
    ray(c,x+.21,y-.037,.84,.147,.5,'13,17,32',.15);
    ray(c,x,y-.059,.51,.109,.63,'13,17,32',.21);
    for(const [dx,dy] of [[.35,-.026],[.17,-.015],[-.04,-.199],[-.22,-.153]])
        ray(c,x+dx,y+dy,.088,.032,.61,'18,14,24');
    still(c,'steed',x,y,1.022,true);
    grass(c,x-.31,y-.13,.26,r);
}
// 射雕英雄传（一）1489–1513, 1585. The first group is arranged 品:
// each little weathered white pyramid has five, three and one bones.
function moonrise(c,r){
    wash(c,'#09162f6a');
    ray(c,-.82,1.53,4.44,1.81,.26,'149,185,228',-.35);
    for(const [x,y] of [[-3.92,1.42],[-1.07,-.67],[3.51,1.02],[4.61,1.53]]){
        ray(c,x-.76,y+.21,1.5,.19,.53,'7,11,24',-.28);
        drawProp(c,x,y,{kind:'tree',seed:1},1.14);
    }
    wash(c,'#07143548');
    for(const [x,y] of [[-2.94,.34],[-3.38,.86],[-2.54,.79]]){
        ray(c,x,y,.49,.14,.8,'9,16,23');
        ray(c,x-.37,y+.11,.73,.126,.54,'18,26,47',-.25);
        for(const count of [5,3,1])for(let i=0;i<count;i++){
            const dx=x+(i-(count-1)/2)*.134+(r()-.5)*.024,dy=y-(5-count)*.054+(r()-.5)*.038;
            c.save();c.translate(dx,dy);c.rotate((r()-.5)*1.18);
            c.scale((r()>.5?1:-1)*(.074+r()*.017),.07+r()*.012);
            const shell=c.createLinearGradient(-.43,-.1,.59,-1.73);
            shell.addColorStop(0,'#434959');shell.addColorStop(.38,'#929894');shell.addColorStop(.81,'#c6c6b3');shell.addColorStop(1,'#f4edcd');
            c.fillStyle=shell;c.strokeStyle='#202439';c.lineWidth=.084;
            c.beginPath();c.moveTo(-.64,-.55);c.bezierCurveTo(-1.45,-2.23,1.18,-2.44,.79,-.71);
            c.lineTo(.59,-.42);c.lineTo(.6,-.19);c.lineTo(.18,-.03);c.lineTo(-.23,-.2);c.lineTo(-.29,-.43);
            c.closePath();c.fill();c.stroke();
            c.fillStyle='#30303c';
            for(const side of [-1,1]){
                c.beginPath();c.ellipse(.22+side*.328,-.79,side<0?.218:.157,.17,-.23*side,0,Math.PI*2);c.fill();
            }
            c.fillRect(.19,-.61,.11,.18);
            for(let j=0;j<5;j++)c.fillRect((j-2)*.215,-1.57+(j-2)**2*.044,.097,.108);
            c.restore();
        }
        c.save();c.globalAlpha=.46;
        for(let i=0;i<5;i++)grass(c,x-.35+i*.173,y-.045+r()*.075,.28+r()*.18,r);
        c.restore();
    }
}
function standard(c,x,y,paint,side,scale){
    c.save();c.translate(x,y);c.scale(side*scale,scale);
    ray(c,.27,.074,.52,.087,.48,'55,39,33',.3);
    c.strokeStyle='#472d25';c.lineWidth=.031;c.beginPath();
    c.moveTo(0,0);c.lineTo(-.067,-.97);c.stroke();
    c.fillStyle=paint;c.lineWidth=.012;
    c.beginPath();c.moveTo(-.065,-.91);c.bezierCurveTo(.23,-1,.29,-.73,.65,-.86);
    c.lineTo(.53,-.68);c.lineTo(.7,-.54);c.bezierCurveTo(.39,-.46,.16,-.68,-.036,-.56);
    c.closePath();c.fill();c.stroke();
    c.save();c.clip();
    const silk=c.createLinearGradient(-.06,-.69,.6,-.82);
    for(const [p,tint] of [[0,'#442b20ae'],[.13,'#170d0d12'],[.26,'#ffda8552'],
        [.44,'#221631a5'],[.74,'#60432124'],[.9,'#ffe5a843'],[1,'#87322535']])silk.addColorStop(p,tint);
    c.fillStyle=silk;c.fillRect(-.12,-1,.9,.63);c.restore();
    c.strokeStyle='#cd9c57';c.lineWidth=.011;c.stroke();
    c.fillStyle='#e4c16f';c.fillRect(-.089,-.991,.046,.067);
    c.restore();
}
// 倚天屠龙记（三）1239–1249. The fighting is on a hill at sunset.
// White and black standards mark opposite flanks. No decorative NPC targets.
function rise(c,r){
    ray(c,.1,2.09,6.27,3.55,.62,'138,79,42');
    ray(c,-.61,1.7,4.46,2.21,.48,'250,186,111',-.17);
    for(let i=0;i<9;i++){
        const x=(i%2?-1:1)*(3.34+1.57*r()),y=1.02+2.3*r();
        if(outside(x,y))drawProp(c,x,y,{kind:'stone',biome:'desert',seed:i},.73+r()*.53);
    }
    const dusk=c.createLinearGradient(-2,0,1,5.8);
    dusk.addColorStop(0,'#fdb47045');dusk.addColorStop(.6,'#592e4139');dusk.addColorStop(1,'#1923398d');
    wash(c,dusk);
    for(const [x,y,tint,side,size] of [[3.18,.99,'#f7f0d9',1,1.12],[-3.25,3.31,'#292630',-1,1.01],
        [-2.85,.68,'#de9c3c',-1,.89],[-2.12,.37,'#147d79',-1,.78]]){
        standard(c,x,y,tint,side,size);grass(c,x,y,.66,r);
    }
}
// 鸳鸯刀 189–197, 241–249. Daylight and deep tree shade in 枣香林.
function grove(c,r){
    wash(c,'#1d3b37aa');
    ray(c,.1,1.92,4.09,3.06,.63,'126,160,82');
    for(let j=0;j<160;j++){
        const x=r()*9-4.6,y=r()*5.3-.65;
        const light=.06+.21*r();
        ray(c,x,y,.21+r()*.39,.12+r()*.21,light,'249,233,152',.26);
        for(let i=0;i<7;i++)ray(c,x+r()*.51-.255,y+r()*.2-.09,.018+r()*.11,.017+r()*.052,
            light*.88,'255,227,142',r()*.6);
    }
    for(const [x,y] of [[-.95,-.6],[1.1,-.54],[-1.6,.09],[2.04,.37],[-3,.73],[3.25,.89],
        [-4.62,1.6],[4.97,1.97],[-3.56,3.41],[3.85,3.76],[-2.57,4.62],[2.84,4.85]]){
        ray(c,x+.26,y+.09,.94,.29,.39,'21,50,40',.32);
        drawProp(c,x,y,{kind:'tree',seed:Math.floor(r()*4)},.92+r()*.47);
        if(r()>.38)drawProp(c,x+(r()>.5?-.14:.17),y+.053,{kind:'flowers',seed:Math.floor(r()*5)},.64+r()*.42);
        grass(c,x-.02,y,.56+r()*.32,r);
    }
}
function bake(g,place,after){
    const dark=place==='village'||place==='moon';
    let seed=g.seed;
    const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const px=160,out=makeCanvas(W*px,H*px),c=out.getContext('2d');
    c.setTransform(px,0,0,px,-L*px,-T*px);
    c.lineJoin='round';c.imageSmoothingQuality='high';
    ground(c,r,dark);border(c,r,dark,place);
    const finish={village,moon:moonrise,grove,hill:rise,fawn:clearing};
    finish[place](c,r,after);
    // Extend the painted plate into matching continuous ground on ultrawide displays.
    c.globalCompositeOperation='destination-out';
    for(const [x,y,dx,dy] of [[L,0,1,0],[L+W,0,-1,0],[0,T,0,1],[0,T+H,0,-1]]){
        const grad=c.createLinearGradient(x,y,x+dx,y+dy);
        grad.addColorStop(0,'#000');grad.addColorStop(1,'#0000');
        wash(c,grad);
    }
    return out;
}
function sceneryProp(p,place){
    // Substitute terrain art without altering the underlying blocked cells.
    let kind=p.kind;
    if(place==='village'&&kind==='pine'&&p.row===0)kind='rock';
    if(place==='grove')kind=({table:'rock',stool:'bush',jar:'stone',barrel:'tree',crate:'tree'})[kind]||kind;
    if(place==='hill'&&kind==='tree')kind='boulder';
    return {...p,kind,biome:place==='hill'?'desert':'grass',
        seed:kind==='tree'?p.seed%5:p.seed};
}
export function storyMap(g,after=false){
    const place=setting(g);
    if(!place)return null;
    const dark=place==='village'||place==='moon';
    let surface;
    return {
        props:g.props.map(p=>sceneryProp(p,place)),
        draw(c,ox,oy,scale){
            surface??=bake(g,place,after);
            c.save();c.translate(ox,oy);c.scale(TILE*scale,TILE*scale);
            c.fillStyle=texture(c,'grass');c.fillRect(-32,-32,64,64);
            c.fillStyle=dark?'#141d3cce':'#b4763640';c.fillRect(-32,-32,64,64);
            c.drawImage(surface,L,T,W,H);c.restore();
        },
        dispose(){if(surface){surface.width=surface.height=1;surface=null;}}
    };
}

