// 铁胆庄 •《书剑恩仇录》上 653–685, 1003–1021. No new room, event or
// save field. Only the completed part of the story can affect the set.
import {makeCanvas,image,shade} from '../art/cast.mjs';
import {random} from '../roam/terrain.mjs';
import {fade,block,stamp,surround} from './finish.mjs';

const yard='152.s1.1',rear='152.s1.2',tau=2*Math.PI;
const ink='#302525',coal='#242124',granite='#434448';
const at=(x,y,h=0)=>[(x-y)*64,(x+y)*32-h];
function shape(c,points,paint,edge=ink,w=1.45){
    c.beginPath();
    for(const p of points)c.lineTo(...p);
    if(paint){c.closePath();c.fillStyle=paint;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
const line=(c,a,b,col,w)=>shape(c,[a,b],null,col,w);
function oval(c,x,y,u,v,col,edge,w=1){
    c.beginPath();c.ellipse(x,y,u,v,0,0,tau);
    if(col){c.fillStyle=col;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function plane(c,x,y,u,v,draw){
    const [a,b]=at(x,y),[d,e]=at(u,v),w=Math.abs(d-a);
    c.save();c.translate(a,b);c.transform(Math.sign(d-a),(e-b)/w,0,1,0,0);
    draw(c,w);c.restore();
}
const rect=(x,y,u,v,h=0)=>[at(x,y,h),at(u,y,h),at(u,v,h),at(x,v,h)];
function gardenWall(c,w,r){
    const h=117;
    block(c,0,-h,w,h,fade(c,0,-h,0,0,'#b39771','#dfc697','#d0b489','#96795a'),ink,1.5);
    for(let i=0;i<160;i++){
        const x=r()*w,y=-13-r()*(h-16);
        block(c,x,y,Math.min(w-x,1+r()*6),.65,i%4?'#fff6ba44':'#6f412335');
    }
    for(const y of [-26,-13]){
        for(let i=y===-26?0:-16;i<w;i+=33){
            const a=Math.max(0,i);
            block(c,a,y,Math.min(w,i+33)-a,13,y===-26?'#897764':'#6f6252','#473e36',1);
            block(c,a+1,y+1,Math.max(0,Math.min(w,i+31)-a-1),1.1,'#c4aa88');
        }
    }
    const n=Math.round(w/147);
    for(let i=0;i<n;i++){
        c.save();c.translate((i+.5)*w/n,-70);
        const cut=(x,y,d)=>[[-x+d,-y],[x-d,-y],[x,-y+d],[x,y-d],[x-d,y],[-x+d,y],[-x,y-d],[-x,-y+d]];
        shape(c,cut(45,33,16),'#71513a','#402f25',2);
        shape(c,cut(40,28,14),fade(c,0,-26,0,28,'#223939','#374e38','#8c9653'),'#d89c53',1.8);
        c.clip();
        for(let j=-54;j<52;j+=17)for(const d of [-1,1]){
            line(c,[j-20,-34*d],[j+20,34*d],'#322421',4.1);
            line(c,[j-20,-34*d],[j+20,34*d],'#a27145',2.05);
        }
        c.restore();
    }
    block(c,-2,-h-7,w+4,11,fade(c,0,-h,0,-h+7,'#53493f','#241c1b'),ink);
    block(c,-6,-h-22,w+12,15,fade(c,0,-h-23,0,-h-8,'#8c9985','#3b5856','#273939'),ink);
    for(let x=-6;x<w;x+=10){
        line(c,[x,-h-22],[x+1,-h-9],'#162a30',1.8);
        line(c,[x+2,-h-22],[x+3,-h-9],'#92ab94',1.5);
        oval(c,x+6,-h-7,4,3,'#53625b','#1e2929',1.4);
    }
    block(c,-7,-h-24,w+14,4,'#586d66','#222d2a');
}
function handrail(c,L,ash=false){
    const red=ash?'#594438':'#a74426',light=ash?'#977760':'#e18145';
    const n=Math.max(1,Math.round(L/79));
    for(let i=0;i<n;i++){
        const a=L*i/n,d=L/n;
        for(let j=0;j<3;j++){
            const x=a+d*j/3;
            block(c,x,-35,5,33,red,ink,1.3);
            block(c,x+1,-35,1,31,light);
            block(c,x+2,-33,d/3,4,red,ink,1.1);
        }
        block(c,a-3,-43,8,44,red,ink,1.45);
        block(c,a-4,-47,10,6,light,ink,1.3);
    }
    for(const y of [-42,-13]){
        block(c,0,y,L,7,red,ink);
        block(c,0,y+1,L,1.7,light);
    }
}
function lintel(c,L){
    const h=168;
    block(c,-6,-h,L+12,23,'#742d20',ink,2);
    block(c,-7,3-h,L+14,4,'#cc7f40',ink);
    block(c,0,9-h,L,10,'#214b45',ink);
    for(let i=0;i<L-11;i+=22)shape(c,[[i,14-h],[i+8,10-h],[i+14,14-h],[i+8,18-h]],'#db9f57','#ce7a38',.8);
    for(const d of [1,-1]){
        c.save();if(d<0){c.translate(L,0);c.scale(-1,1)}
        shape(c,[[0,-146],[65,-146],[55,-132],[37,-131],[29,-117],[14,-117],[10,-110],[0,-109]],'#a64725',ink,2);
        shape(c,[[0,-137],[40,-137],[17,-128],[13,-121],[0,-121]],'#124941','#d29656');
        block(c,-17,-165,34,8,'#b5632c',ink);
        c.restore();
    }
    // Raised eaves seen from the cutaway side.
    const pts=[[-30,-205],[-9,-191],[38,-186],[L-38,-186],[L+9,-191],[L+30,-205]];
    shape(c,[...pts,...pts.slice().reverse().map(([x,y])=>[x,y+21])],fade(c,0,-194,0,-165,'#6e8b78','#395c54','#1b3736'),ink,2);
    for(let i=0;i<pts.length-1;i++){
        const [a,b]=pts[i],[u,v]=pts[i+1],n=Math.ceil((u-a)/10);
        for(let j=0;j<n;j++){
            const x=a+(u-a)*j/n,y=b+(v-b)*j/n;
            line(c,[x,y],[x,y+19],'#213a37',2.6);
            line(c,[x+1.7,y+1],[x+1.7,y+19],'#8ca28b',1);
            oval(c,x+2,y+20,4.2,3.3,'#466560','#1e2e2c',1.1);
        }
    }
    shape(c,pts,null,'#b6baa0',1.6);
}
function column(c,h=170,charred=false){
    const rim=charred?'#635344':'#95501e',blue=charred?'#353334':'#45564f';
    block(c,-10,-h,20,h-10,fade(c,-11,0,11,0,...charred?['#30282a','#645141','#302321']:['#6e2418','#ce6232','#ad3624','#681f19']),ink,1.8);
    for(const [z,w,col]of [[-12,21,granite],[-20,16,'#a49379'],[-28,14,rim],[-34,12,blue],[-h+22,14,rim],[-h+30,12,blue]]){
        if(z>0)continue;
        block(c,-w,z,w*2,8,col,ink,1.5);
        block(c,-w+1,z+.4,2*w-2,1.3,charred?'#a58c6c':'#e6ba76');
    }
}

function podium(c,x,y,n,f,thick,body){
    const points=rect(x,y,n,f);
    shape(c,[points[1],points[2],points[3],...[3,2,1].map(i=>[points[i][0],points[i][1]+thick])],body,ink);
    for(const i of [1,2,3])line(c,points[i],[points[i][0],points[i][1]+thick],ink);
}
function paving(c,r,x,y,a,b,ash){
    const cold=ash?['#6e6459','#7d7569','#928575','#877b69']:['#b9aa91','#ada593','#c9b897','#bfb29d','#b9ae99'];
    const m=Math.round((a-x)*2),n=Math.round((b-y)*2);
    shape(c,rect(x,y,a,b),ash?'#352c29':'#6a6156',ink);
    for(let j=0;j<n;j++){
        const sy=y+j*(b-y)/n,dy=sy+(b-y)/n;
        for(let i=-(j%2);i<m;i+=2){
            const sx=x+Math.max(0,i)*(a-x)/m,dx=x+Math.min(m,i+2)*(a-x)/m;
            shape(c,rect(sx+.009,sy+.011,dx-.009,dy-.011),cold[Math.floor(r()*cold.length)],'#6a605748',.7);
            line(c,at(sx+.015,dy-.017),at(sx+.015,sy+.02),'#fff3d88a',1);
            line(c,at(sx+.015,sy+.02),at(dx-.02,sy+.02),'#efdfc994',1.25);
            for(let k=0;k<6;k++){
                const [u,v]=at(sx+.075+(dx-sx-.15)*r(),sy+.06+(dy-sy-.12)*r());
                oval(c,u,v,.8+r()*3.8,.46+r()*.8,k%3?'#f5d5ac30':'#3b3d3c29');
            }
        }
    }
    const mat=c.createPattern(image('t-slate'),'repeat');
    c.save();c.globalAlpha=.17;shape(c,rect(x,y,a,b),mat,null);c.restore();
}
function scorch(c,r,x,y,a,b){
    const p=at(x,y);
    shade(c,...p,a,b,.89,.21,'23,19,24');
    for(let i=0;i<34;i++){
        const u=p[0]+(r()-.5)*1.5*a,v=p[1]+(r()-.5)*b;
        if(i%4===1){
            const n=4+r()*14,d=(r()-.5)*n;
            line(c,[u,v],[u+n,v+d],'#241d1b',3.2);
            line(c,[u,v-1],[u+n,v+d-1],'#71554a',.95);
        }else oval(c,u,v,1+r()*3,.52+r(),i%5?'#201c20ad':'#d5cbba78');
    }
}
function garden(c,g,r){
    const {ashes,found}=g.interior;
    const canopy=random(g.seed^258);
    for(let j=0;j<8;j++){
        const vx=9.22+j*.406,vy=5.96+.1*Math.sin(j*.82)+.05*(canopy()-.5);
        const [x,y]=at(vx,vy,-7);
        c.save();c.translate(x,y);c.globalAlpha=Math.min(1,(7.6-j)/4);
        shape(c,[[-51,10],[-28,-9],[21,-24],[49,-10],[42,2],[-19,24],[-42,20]],'#736a50','#494235',1.2);
        shape(c,[[-51,6],[-28,-14],[21,-26],[49,-14],[42,0],[-19,19],[-42,16]],j%3?'#a69671':'#baad86','#695c44',1.2);
        line(c,[-43,4],[-26,-11],'#ddcd9b',1.55);
        c.restore();
    }
    const dark=ashes?'#49403a':'#70543d';
    const path=g.interior.outline.map(([x,y])=>at(x?x+.52:.47,y?y+.52:.47));
    // The path is unbroken from the south gate to the dais. All boundaries
    // are clipped to the original walk mask before the freestanding rails.
    const earth=c.createPattern(image('t-trail'),'repeat');
    shape(c,path,earth,dark,3.6);
    c.save();c.clip();
    shape(c,path,ashes?'#302a2c88':'#a17b4c56',null);
    for(let i=0;i<230;i++){
        const x=-389+r()*840,y=62+r()*450;
        oval(c,x,y,r()*5,1.5*r()+.22,i%3?'#f4e7c844':'#543a3040');
    }
    for(const [x,y,a,b] of [[5,3.65,6.23,6.84],[5.6,5.1,8.6,6.85],[1.1,.6,6.5,2.87]]){
        paving(c,r,x,y,a,b,ashes);
    }
    // Low square court inside the longer outer wall.
    shade(c,-59,255,404,203,.46,0);
    podium(c,.65,.71,5.28,6.35,9,dark);
    paving(c,r,.65,.71,5.28,6.35,ashes);
    for(let k=0;k<2;k++){
        const a=.72+.09*k,b=.79+.09*k;
        shape(c,rect(a,b,5.21-.09*k,6.28-.09*k),null,k?'#f3deb3':'#514f46',k?1.6:3);
    }
    // No cellar marker before the encounter. After the discovery the metal
    // sill and recessed ring are visible just behind the table's base.
    if(found){
        const pt=[2.46,4.26];
        const [a,b]=pt;
        shape(c,rect(a-.61,b-.61,a+.61,b+.61),'#434545','#2c2a29',2.4);
        shape(c,rect(a-.53,b-.53,a+.53,b+.53),fade(c,...at(a-.61,b),...at(a+.61,b),'#998069','#635f55','#414043'),'#25282b',1.55);
        for(const x of [-.55,.55])for(const y of [-.55,.55])oval(c,...at(a+x,b+y),3.3,2.2,'#b39b6c','#362d2b');
        oval(c,...at(a+.38,b+.41),7.4,3.8,null,'#29211f',4);
        oval(c,...at(a+.38,b+.41,1),7.4,3.8,null,'#c19a57',1.55);
    }
    for(let i=0;i<122;i++){
        const x=r(),y=r(),u=.7+x*7.95,v=.65+y*6.8;
        if(u>1.25&&u<4.8&&v>1.9&&v<6&&i%11)continue;
        const [a,b]=at(u,v);
        c.save();c.translate(a,b);c.rotate(r()*2.79);
        shape(c,[[-3,0],[0,-1.7],[4,1],[0,1.1]],ashes?'#564239':i%3?'#917d3c':'#c79347',null);
        c.restore();
    }
    const l=fade(c,-217,145,140,404,'#231e3079','#40313b25','#fff1a515','#fff7c947');
    shape(c,path,l,null);
    if(ashes){
        for(const pt of [[3,2,157,80],[6,6,86,39],[2,6,116,70],[1.5,1.6,109,72]])scorch(c,r,...pt);
    }
    c.restore();
    // Narrow back wall and flowering shrubs. No vegetation is painted on
    // the path, even when returning from the far end of the veranda.
    plane(c,.34,.43,.34,6.89,(c,w)=>gardenWall(c,w,r));
    plane(c,.34,.43,8.44,.43,(c,w)=>gardenWall(c,w,r));
    for(const [x,y]of [[1,1],[1,6.68],[5.75,.74],[7.26,3.63],[8.65,4.56],[.9,7.18],[2.4,7.42],[3.7,7.76],[7.72,7.6]]){
        const [a,b]=at(x,y);
        shade(c,a,b,60,19,.58);
        stamp(c,'p1870',a,b,66+r()*20,true,true);
        for(let j=0;j<4;j++)stamp(c,j%3?'p1145':'p1144',a+r()*58-29,b+r()*13,24+r()*14,!!(j%2),true);
    }

    const edge=(x,y,a,b)=>plane(c,x,y,a,b,(c,L)=>handrail(c,L,ashes));
    edge(.75,.72,.75,6.3);edge(.75,.72,5.2,.72);
    edge(1.11,7.53,8.47,7.53);
    edge(8.47,6.84,8.47,7.53);
    edge(8.47,1.45,8.47,5.13);
    for(const [x,y,h]of [[.75,.72,89],[.75,6.3,67],[5.2,.72,45]]){
        c.save();c.translate(...at(x,y));column(c,ashes?h:170,ashes);c.restore();
    }
    if(!ashes){
        plane(c,.75,.72,.75,6.3,lintel);
        plane(c,.75,.72,5.2,.72,lintel);
    }
    for(const [x,y]of [[1.11,7.53],[8.47,7.53],[8.47,6.84],[8.47,5.13],[8.47,1.45]]){
        c.save();c.translate(...at(x,y));
        block(c,-8,-54,16,54,ashes?'#66504a':'#963d28',ink);
        block(c,-10,-53,20,6,ashes?'#594b45':'#d29744',ink);
        shape(c,[[-13,-54],[0,-65],[13,-54]],ashes?'#776953':'#c48132');
        c.restore();
    }
    border(c,canopy,ashes);
    for(let j=0;j<3;j++){
        const a=8.48+j*.19;
        shape(c,rect(a,5.14,a+.21,6.86,-j*5),j===0?'#d0bd97':'#a6977a',dark,1.1);
        line(c,at(a,5.14,-j*5),at(a,6.86,-j*5),'#ffebbf',1.56);
    }
}

function shrub(c,r,x,y,n=1,flowers=0){
    c.save();c.translate(x,y);c.scale(n,n);
    shade(c,2,1,37,11,.49);
    for(let i=0;i<47;i++){
        const a=r()*tau,d=Math.sqrt(r()),x=Math.cos(a)*30*d,y=Math.sin(a)*12*d;
        const blue=y<0?'#335141':'#31503c';
        const hue=y<0?['#839144','#526a3d','#5e793d','#b0ad54']:['#456835','#60803e','#71883e','#597a49'];
        const h=6+r()*19;
        line(c,[x*.71,y],[x,y-h],blue,1.2);
        c.save();c.translate(x,y-h);c.rotate(x*.036+r()-.5);
        const col=hue[(r()*4)|0];
        shape(c,[[0,6],[-5,0],[-4,-4],[1,-10],[4,-4],[4,1]],col,blue,.7);
        line(c,[0,5],[.5,-6],'#f6ef8a51',.9);c.restore();
    }
    for(let j=0;j<flowers;j++){
        const u=r()*47-23,v=-21-r()*18;
        line(c,[u*.7,0],[u,v],'#385732',1.7);
        for(let k=0;k<6;k++){
            const a=k*tau/6;
            oval(c,u+3*Math.cos(a),v+2.6*Math.sin(a),3,2.7,j%2?'#f8d695':'#d67656',k<2?'#b56a43':'#a54f3e',.48);
        }
        oval(c,u,v,2,1.7,'#ffdf69','#a44e29',.55);
    }
    c.restore();
}
function border(c,r,ashes){
    // Tree canopies frame the rails, never the exit. Their feet stay on
    // the garden soil and all shadows fade within the cached painting.
    for(const [x,y,key,size]of [[-474,221,1815,194],[-549,246,1399,214],[-433,137,1815,190],
        [503,192,1813,203],[558,230,1815,204],[453,183,1815,172],[-477,487,1400,221],[-588,494,1815,202],[502,480,1399,228],[586,551,1815,215]]){
        shade(c,x+32,y+8,112,35,.48,.21);
        stamp(c,'p'+key,x,y,size,r()>.5);
        shrub(c,r,x-14,y+7,.8+r()*.6,ashes||y>300?0:4);
    }
    for(const [x,y]of [[-.2,7.5],[.7,7.86],[1.35,7.96],[1.88,7.9],[2.69,8.1],[4.8,8.35],[5.62,7.99],[6.32,7.86],[7.35,8.07],
        [8.96,7.36],[9.23,8.22],[9.05,4.59],[8.96,3.53],[8.77,2.6],[8.8,1.75],[8.56,.76],[8.99,.41]]){
        const [a,b]=at(x,y);
        const flowers=ashes||x>2&&x<6||y<3?0:Math.floor(3+r()*5);
        if(x>0&&r()>.24)shrub(c,r,a,b,.73+r()*.6,flowers);
        else stamp(c,r()>.25?'p1870':'p1144',a,b,63+r()*36,r()>.5,true);
        stamp(c,'p1145',a+24,b+11,32+r()*22,false,true);
    }
}

function stone(c,r,stool=false,burnt=false){
    if(stool)c.scale(.45,.48);
    else c.scale(.92,.83);
    const rock=fade(c,-42,-34,48,-38,'#494841','#a59881','#b8b19c','#736f63','#444745');
    shade(c,6,3,68,21,.58);
    for(const [y,u,v,h]of [[-2,36,15,9],[-11,31,13,6],[-16,22,10,26],[-42,33,14,6],[-48,62,28,11]]){
        oval(c,0,y,u,v,rock,granite,1.7);
        block(c,-u,y-h,u*2,h,rock);
        for(const x of [-u,u])line(c,[x,y],[x,y-h],granite,1.9);
        oval(c,0,y-h,u,v,rock,granite,1.6);
    }
    oval(c,0,-61,63,29,fade(c,-35,-89,45,-34,'#807868','#aba38d','#e5dabb','#bbb6a3','#908b79'),granite,2.2);
    oval(c,-1,-62,60,26,null,'#ede6c4',1.36);
    oval(c,0,-61,51,21,null,'#786e57',1.3);
    oval(c,0,-61,48,19,null,'#b39d78',1.4);
    c.save();c.clip();
    for(let j=0;j<70;j++){
        const x=r()*111-55,y=-43-r()*42;
        oval(c,x,y,r()*4.7+.3,r()*.7+.24,j%3?'#6e604824':'#f5e9cc62');
    }
    for(let j=0;j<3;j++){
        const x=r()*76-47,y=r()*27-76;
        shape(c,[[x,y],[x+12,y+2],[x+17,y+6],[x+44,y+8]],null,'#67594863',1.06);
    }
    c.restore();
    if(burnt)shade(c,-26,-66,44,18,.57,-.25);
}
function furniture(q,id,fn,half,top){
    q.design='tie-'+id;
    q.furnitureArt=()=>{
        const w=300,h=282,foot=207,res=1.7;
        const img=makeCanvas(Math.round(w*res),Math.round(h*res));
        const c=img.getContext('2d',{willReadFrequently:true});
        c.setTransform(res,0,0,res,res*w/2,res*foot);c.lineJoin=c.lineCap='round';
        fn(c,random(q.seed||23));
        const result={img,w,h,foot};
        if(half)result.occlusion=(x,y)=>Math.max(0,Math.min(1,(top+y-30)/38,(half+18-Math.abs(x))/29));
        return result;
    };
}
function yardFurniture(g,host){
    const {ashes}=g.interior;
    const table=q=>{
        furniture(q,'table',(c,r)=>{
            c.translate(...at(2.46-q.x,4.26-q.y));
            stone(c,r,false,ashes);
        },78,91);
    };
    const occupied=host.kind==='speaker';
    if(!occupied)table(host);
    for(const q of g.props){
        const [x,y]=[q.x,q.y];
        if(x===2&&y===4){
            if(occupied)table(q);
            else furniture(q,'base',()=>{});
        }else if(q.kind==='cushion'||q.kind==='bench'){
            furniture(q,'seat',(c,r)=>stone(c,r,true,ashes),32,52);
        }else if(q.kind==='porcelain'||q.kind==='vase'){
            const p=y===6?-1:1;
            furniture(q,'planter'+p,(c,r)=>{
                c.translate(p*4,-7);
                shade(c,0,9,36,13,.56);
                oval(c,0,3,24,12,'#696151',ink,1.8);
                block(c,-24,-13,48,18,fade(c,-24,0,24,0,'#554938','#dfc69d','#84765c','#433c35'));
                oval(c,0,-13,28,13,'#b7a88a',ink,1.5);
                oval(c,0,-13,23,8,'#382d25',ink,1.2);
                shrub(c,r,0,-12,.84,ashes?0:4);
            },39,54);
        }else if(q.kind==='rail')furniture(q,'edge'+x,(c,r)=>{
            for(const j of [-1,0,1])shrub(c,r,j*24,12*j,.77+Math.abs(j)*.2,ashes?0:4);
        },49,42);
    }
}
export function prepareManor(g,host){
    const i=g.interior;
    if(!host||i.identity!==yard&&i.identity!==rear)return;
    const stage=host.stop.status;
    i.ashes=stage==='done'&&(i.identity===rear||!!host.stop.manorFire);
    if(i.identity===yard){
        i.found=stage==='done';
        i.manor=true;
        i.name='铁胆庄后园';
        yardFurniture(g,host);
    }else rearFurniture(g,host,stage);
}
export function manorPlate(g){
    const ashes=g.interior.ashes,outdoor=g.interior.identity===yard;
    const r=random(g.seed^694),p=makeCanvas(2220,1480);
    const c=p.getContext('2d',{alpha:false,willReadFrequently:true});
    c.scale(1.5,1.5);c.translate(740,269);c.lineCap=c.lineJoin='round';
    const pad=image(outdoor?'t-grass':'t-trail');
    const ground=surround(c,pad,ashes?'#1f2126b8':outdoor?'#493c3076':'#32281fd5',{...g,interior:{theme:'camp'}});
    if(outdoor)garden(c,g,r);
    else ruin(c,g,r);
    return {
        draw(c,x,y,s){
            c.save();c.translate(x,y);c.scale(s,s);ground.borders(c);
            c.drawImage(p,-740,-269,1480,1480/1.5);c.restore();
        },
        dispose(){p.width=1;ground.clear()}
    };
}

// The back hall still looks like a family residence on a premature visit.
// Two pairs of white candles and plain banners are set only after the garden.
function backWall(c,L,H,flip,grief){
    const r=random(441+flip);
    block(c,0,0,L,H,fade(c,0,0,0,H,'#49302b',grief?'#6d625c':'#b8875e',grief?'#86776c':'#cda477','#68473c'),ink,2);
    const n=Math.max(1,Math.round(L/125)),w=L/n;
    const post=grief?'#54392c':'#8e4b27';
    if(H<60)return;
    for(let i=0;i<n;i++){
        const x=i*w+13,t=24,h=H-t-36,a=w-26;
        if(i===1||i===n-2){
            block(c,x,t,a,h,grief?'#575856':fade(c,x,t,x+40,t+h,'#92a795','#eee3be','#dcc797'),ink,2.6);
            c.save();c.beginPath();c.rect(x,t,a,h);c.clip();
            for(const d of [-1,1])for(let j=-8;j<12;j++){
                const u=x+j*18.75;
                line(c,[u,t],[u+d*h*.52,t+h],grief?'#211b1c':'#755434',2.6);
                line(c,[u+1,t],[u+1+d*h*.52,t+h],'#c2a47266',1.35);
            }
            c.restore();
            for(const p of [x+2,x+a*.5,x+a-2])block(c,p-2,t,4,h,post,ink,1.2);
            for(const y of [t-3,t+h-5])block(c,x-5,y,a+10,6,post,ink);
        }else{
            for(let j=0;j<19;j++){
                const u=x+r()*(a-15);
                block(c,u,16+r()*(H-42),3+r()*11,1,'#f0c9863b');
            }
            for(const y of [26,32,H-46,H-40])line(c,[x,y],[x+a,y],'#734731',1);
            const mid=x+a*.5,v=H*.48;
            shape(c,[[mid-27,v],[mid,v-30],[mid+27,v],[mid,v+30]],grief?'#614e40':'#a46536','#513328');
            shape(c,[[mid-20,v],[mid,v-23],[mid+20,v],[mid,v+23]],null,'#d0a45e',1.44);
            for(const d of [0,Math.PI*.5,Math.PI,Math.PI*1.5]){
                c.save();c.translate(mid,v);c.rotate(d);
                shape(c,[[1,-17],[6,-9],[3,-2],[-4,-6],[-2,-12]],grief?'#917962':'#dfb263','#704226',1);
                c.restore();
            }
        }
    }
    for(let j=0;j<=n;j++){
        const x=j*w;
        block(c,x-7,0,14,H,fade(c,x-7,0,x+7,0,'#402821',post,'#362122'),coal,1.6);
        block(c,x-7,H-27,14,6,'#876544',ink);
        block(c,x-8,H-19,16,16,'#4f4038',ink);
    }
    for(const y of [0,H-16])block(c,0,y,L,15,fade(c,0,y,0,y+14,post,'#362322'),ink,2);
    if(!grief)return;
    for(let j=0;j<n;j++){
        const x=j*w,y=13;
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.49,y+22+r()*9,x+w,y);
        c.lineTo(x+w,y-7);c.quadraticCurveTo(x+w*.49,y+11,x,y-7);
        c.closePath();c.fillStyle='#cecab9';c.fill();c.strokeStyle='#615c55';c.lineWidth=1.35;c.stroke();
        const u=x+w-1,b=H-32+r()*12;
        for(const d of [-1,1]){
            shape(c,[[u,14],[u+d*8,18],[u+d*17,b],[u+d*11,b-6],[u+d*5,b+5]],d>0?'#bcb9b0':'#ebe7d7','#6a645f',1.1);
            line(c,[u+d*3,21],[u+d*10,b-12],'#978f85',1);
        }
        for(let i=0;i<9;i++)oval(c,u+7*Math.cos(tau*i/9),15+6*Math.sin(tau*i/9),4.3,4.8,i%2?'#e3dbc9':'#bbb7ac','#736e65',.74);
        oval(c,u,15,4.6,4.6,'#f4f1db','#786f65');
    }
    block(c,0,0,L,H,fade(c,0,0,0,H,'#1c1a224d','#28283416','#1f1c2834'));
}
function slab(c,x,y,a,b,h,top,right,left){
    const dx=a*.68,dy=b*.68;
    const pts=[[x,y],[x+dx,y+dx*.5],[x+dx-dy,y+(dx+dy)*.5],[x-dy,y+.5*dy]];
    const p=pts.map(([x,y])=>[x,y-h]);
    shape(c,[p[1],p[2],pts[2],pts[1]],right,ink);
    shape(c,[p[2],p[3],pts[3],pts[2]],left,ink);
    shape(c,p,top,ink);
}
const darkwood=['#94563a','#70412e','#4c2b22'];
function candle(c,x,y,length){
    const a=x,b=y-length-11;
    shade(c,x,y+2,12,4,.56);
    oval(c,x,y,8,3,'#b47d35',ink);
    block(c,x-3,y-12,6,12,'#927047',ink);
    oval(c,x,y-11,8,3.35,'#b88f4a',ink);
    block(c,x-4,b,8,length,fade(c,x-4,b,x+4,b,'#aaa28c','#fbf0dc','#d8cbb2'),ink);
    oval(c,x,b,4.3,1.75,'#f5f1d9','#796754');
    line(c,[a,b],[a,b-7],ink,1.48);
    const light=c.createRadialGradient(a,b-8,0,a,b-8,31);
    light.addColorStop(0,'#ffd86ee0');light.addColorStop(.3,'#ffcb4c50');light.addColorStop(1,'#ffba4700');
    c.fillStyle=light;c.fillRect(a-32,b-40,64,65);
    shape(c,[[a,b-3],[a-3.7,b-7],[a-.8,b-18],[a+3.5,b-9],[a+3,b-6]],'#fffcd7','#ffaf3b',1.04);
}
function offering(c){
    shade(c,4,2,89,36,.54);
    for(const [x,y]of [[-64,15],[-24,32],[19,10],[58,-14]]){
        block(c,x,y-42,9,42,'#452a22',coal);block(c,x+2,y-41,2,37,'#946146');
    }
    slab(c,24,-66,67,162,9,...darkwood);
    c.save();c.translate(2,-56);c.transform(1,-.5,0,1,0,0);
    block(c,-18,-66,36,68,'#302522','#1f1717',2);
    shape(c,[[-18,-65],[-11,-75],[0,-79],[12,-75],[18,-65]],'#302522',coal);
    block(c,-14,-64,28,59,'#493525','#b59153',1.28);
    block(c,-7,-60,14,50,'#d5c79e','#6d4c2e');
    c.textBaseline='middle';c.textAlign='center';
    c.font='9.2px "Songti SC","SimSun",serif';c.fillStyle='#33281e';
    for(const [i,ch]of [...'英杰之位'].entries())c.fillText(ch,0,-51+i*10.5);
    block(c,-23,-7,46,8,'#704331',ink);
    block(c,-28,0,56,5,'#422a27',ink);c.restore();
    for(const [x,y,h]of [[26,-66,37],[47,-56,29],[-51,-31,35],[-32,-20,26]])candle(c,x,y,h);
    for(let i=0;i<3;i++){
        const x=5+6*i;
        line(c,[x,-38],[x+i*3-3,-69+i*3],'#33251d',1.6);
        oval(c,x+i*3-3,-69+i*3,1.4,1.6,'#eb9257');
    }
    oval(c,11,-38,14,9,'#906c42',ink,1.5);
    oval(c,11,-43,15,6,'#d8b883',ink,1.2);
    oval(c,11,-43,12,4,'#6b594c');
}
function bier(c){
    shade(c,1,0,84,31,.61);
    for(const x of [-29,16]){
        c.save();c.translate(x,.5*x);
        slab(c,19,-25,10,46,12,'#554239','#53382e','#39241f');c.restore();
    }
    // A closed, short coffin set aside in the rear hall.
    slab(c,-23,-49,106,39,29,'#6e4131','#492c22','#4e3025');
    slab(c,-24,-78,109,42,7,'#77513a','#49291f','#32201a');
    slab(c,-22,-83,101,36,6,'#896347','#603825','#472b23');
    for(const a of [-14,19]){
        const y=-85+(a+22)*.5;
        shape(c,[[a,y],[a+6,y+3],[a-20,y+17],[a-26,y+14]],'#ad8a62','#4b3725',1);
        line(c,[a-23,y+16],[a-23,y+52],'#291b18',5);
        line(c,[a-23,y+16],[a-23,y+52],'#997653',2.7);
    }
}
function ironBox(c){
    shade(c,4,4,46,19,.6);
    slab(c,-8,-24,46,33,26,...darkwood);
    slab(c,-8,-50,46,33,5,'#74533e','#9d6433','#4c2c21');
    for(const [x,y]of [[-10,-48],[5,-40]]){
        const metal=c.createRadialGradient(x-3,y-3,1,x,y,9);
        metal.addColorStop(0,'#b4b6ac');metal.addColorStop(.35,'#636866');metal.addColorStop(1,'#232630');
        oval(c,x,y,8.6,8.6,metal,ink,1.45);
    }
}

function remnants(c,r,post){
    shade(c,0,0,48,19,.73);
    if(post){
        c.save();c.translate(0,-6);c.rotate(r()*.16-.08);column(c,49+r()*54,true);c.restore();
    }
    for(let j=0;j<7;j++){
        const x=-24+r()*42,y=r()*12;
        c.save();c.translate(x,y);c.rotate(r()-.45);
        block(c,-15,-7,16+r()*25,6,j%2?'#534239':'#2f2927','#201e22');
        line(c,[-14,-6],[5,-6],j%2?'#766048':'#4e4846',1.4);
        c.restore();
    }
}
function ruin(c,g,r){
    const mat=c.createPattern(image('t-timber'),'repeat');
    podium(c,.53,.53,8.47,8.47,11,'#57493d');
    shape(c,rect(.53,.53,8.47,8.47),mat,coal,2);
    c.save();c.clip();
    shape(c,rect(.53,.53,8.47,8.47),fade(c,...at(2.1,1.9),...at(7.2,8),'#2c2527ce','#393534ae','#261f216d'),null);
    for(let i=.6;i<8.49;i+=.31){
        line(c,at(.57,i),at(8.46,i),'#17171ca1',1.45);
        line(c,at(.57,i+.02),at(8.46,i+.02),'#a7947533',1.09);
    }
    const debris=[[2,4,202,77],[6,1,189,66],[5,5,128,71],[7,7,139,58],[1,7,183,71],[2,1,113,57]];
    for(const pt of debris)scorch(c,r,...pt);
    for(let j=0;j<360;j++){
        const [x,y]=at(.58+r()*7.95,.58+r()*7.9);
        oval(c,x,y,1+r()*6,.6+r()*2,j%7?'#1c181a96':'#aaa38b76');
    }
    c.restore();
    function remains(c,L){
        block(c,0,-28,L,28,fade(c,0,-28,0,0,'#706257','#352c29'),coal);
        let h=45;
        for(let i=0;i<L;i+=15){
            h=Math.max(15,Math.min(62,h+r()*52-27));
            block(c,i,-h,15,h-10,r()<.3?'#3f3431':'#514742','#221d1c',1.5);
            line(c,[i,-h],[i+15,-h],'#a08b70',1.35);
        }
        for(let i=0;i<L;i+=104){
            c.save();c.translate(i,0);column(c,54+r()*95,true);c.restore();
        }
        block(c,0,-9,L,9,'#282427','#211b1b');
    }
    plane(c,.5,.5,.5,8.5,remains);plane(c,.5,.5,8.5,.5,remains);
    for(const [x,y,a,b]of [[8.45,5.91,8.45,8.44],[8.45,.66,8.45,4.1],[.63,8.45,8.45,8.45]]){
        plane(c,x,y,a,b,(c,l)=>{
            block(c,0,-12,l,12,'#4d4038',ink);
            block(c,0,-11,l,2,'#9a7e60');
            for(let x=19;x<l;x+=86)block(c,x,-22,16,20,'#322b2c',ink);
        });
    }
    for(const [p,h]of [[0,0],[.29,-7],[.55,-13]]){
        shape(c,rect(8.45+p,4.1,8.76+p,5.92,h),h?'#897258':'#b29572',ink);
    }
    for(let j=0;j<29;j++){
        const t=r()*8+1,k=.34+r()*.72;
        const [x,y]=at(j%2?t:8.5+k,j%2?8.5+k:t);
        if(y>393&&x>0&&x<350)continue;
        c.save();c.translate(x,y);c.scale(k,k);remnants(c,r,false);c.restore();
    }
}
function rearFurniture(g,host,stage){
    const i=g.interior,grief=stage==='side'||stage==='active'||stage==='ready';
    if(i.ashes){
        // Both the small coffin and the family have left the hall by now.
        i.manor=true;
        for(const q of [host,...g.props]){
            const post=(q.x===1||q.x===8||q.y===1||q.y===8)&&q.y!==1;
            furniture(q,'beam'+q.x+'-'+q.y,(c,r)=>remnants(c,r,post),43,post?77:31);
        }
        return;
    }
    i.wallArt=(c,L,H,flip)=>backWall(c,L,H,flip,grief);
    for(const q of g.props){
        if(!grief){
            if(q.kind==='inkcase')furniture(q,'case',ironBox,33,64);
            continue;
        }
        const {kind:k,x,y}=q;
        if(k==='porcelain'||k==='vase'){
            furniture(q,'bare'+x,(c,r)=>{
                shade(c,1,6,38,11,.43);
                oval(c,0,0,14,6,'#767466',ink,1.48);
                oval(c,0,-22,21,22,fade(c,-23,-12,22,-26,'#30383b','#516369','#bac7bf','#6b7376','#2d4148'),ink,1.65);
                block(c,-9,-52,18,13,fade(c,-8,0,7,0,'#566566','#9ea6a1','#ebdfbf','#728086'),ink,1.3);
                oval(c,0,-52,12,5,'#4a5252','#d2d1bb',1.6);
                for(let d=-2;d<=2;d++){
                    const x=d*12+r()*6,y=-85-r()*30;
                    line(c,[0,-51],[x,y],'#42523a',2);
                    shape(c,[[x*.52,y*.79],[x*.52-8,y*.79-13],[x*.52-6,y*.79-16]],'#647250','#414830',1);
                    for(let i=0;i<9;i++){
                        const a=tau*i/9;
                        oval(c,x+5*Math.cos(a),y+5*Math.sin(a),3.4,3.2,i%2?'#e6e0c8':'#c5bfac','#7b7465',.62);
                    }
                    oval(c,x,y,3.7,3.7,'#b1944e','#624934');
                }
            },37,98);
        }
        if(k==='bench')furniture(q,'shroud',c=>{
            shade(c,-3,-3,45,15,.51);
            for(let j=0;j<4;j++)slab(c,-14+j,-20-j*5,71,33,5,j%2?'#c4c1ae':'#d4cebe','#aeaa99','#827362');
        },45,30);
        if(k==='tea')furniture(q,'offering',offering,79,117);
        if(k==='inkcase')furniture(q,'bier',bier,64,90);
        if(k==='screen'||k==='scrolls'||k==='armchair'){
            furniture(q,'mourning'+y,(c,r)=>{
                if(x===1||y===8){
                    for(const d of [-1,1]){
                        const u=d*26,v=13*d;
                        line(c,[u,v],[u,v-112],'#362727',6.4);
                        line(c,[u+1,v],[u+1,v-112],'#825539',2.6);
                        oval(c,u,v-113,4.1,4.1,'#c69f63',ink);
                        oval(c,u,v,11.1,5.4,'#523431',ink);
                    }
                    line(c,[-31,-121],[31,-90],ink,7.5);
                    line(c,[-31,-122],[31,-91],'#996640',3.95);
                    for(let m=0;m<3;m++){
                        const x0=-25+m*17,z=-116+m*8.5;
                        const h=62+r()*19;
                        shape(c,[[x0,z],[x0+14,z+7],[x0+15,z+h+9],[x0+8,z+h-2],[x0+1,z+h]],m%2?'#eae7dd':'#c8c6bb','#514749',1.1);
                        line(c,[x0+3,z+4],[x0+5,z+h-11],'#fff8dd',1.5);
                    }
                }else{
                    shade(c,0,4,43,15,.56);
                    oval(c,0,0,22,9,'#524331',ink);
                    oval(c,0,-9,26,11,'#867052','#382726',1.62);
                    oval(c,0,-12,23,9,'#493c32',ink);
                    for(let j=0;j<16;j++){
                        c.save();c.translate(r()*28-15,-9-r()*10);c.rotate(r()-.5);
                        block(c,-6,-4,12,8,'#dfd4b6','#897d65',1);
                        oval(c,0,0,2.1,1.6,'#807156');c.restore();
                    }
                }
            },38,x===1||y===8?110:39);
        }
    }
}

