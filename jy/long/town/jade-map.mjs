// The jade room receives daylight through a single fissure. Behind its
// stair lies a round, spring-fed tarn in an amphitheatre of rock.
// All texture, stone faces and highlights are baked once on arrival.
import {makeCanvas} from '../art/cast.mjs';
import {fade} from './finish.mjs';
import {random} from '../roam/terrain.mjs';

const floor=(x,y,h=0)=>[(x-y)*64,(x+y)*32-h],tau=Math.PI*2;
const ink='#203238';
function brush(c){
    function shade(x,y,a,b,col,angle=0){
        c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(a,b);
        const g=c.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
        c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    function path(v,fill,line=null,w=1){
        c.beginPath();for(const point of v)c.lineTo(...point);
        if(fill){c.closePath();c.fillStyle=fill;c.fill()}
        if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
    }
    const line=(a,b,col,w=1)=>path([a,b],null,col,w);
    const oval=(x,y,a,b,col)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fillStyle=col;c.fill()};
    const area=(a,b,d,e,s,l,w)=>path([floor(a,b),floor(a,e),floor(d,e),floor(d,b)],s,l,w);
    return {c,shade,path,line,oval,area};
}
function chips(k,x,y,m,h,tone){
    const {path,oval}=k;
    oval(x+2,y+2,m*.68,h*.27,'#0e222850');
    path([[x-m*.5,y],[x-m*.33,y-h*.64],[x+m*.12,y-h],[x+m*.55,y-h*.48],[x+m*.44,y],[x-.08*m,y+h*.19]],
        tone?'#345351':'#554e46',m>12?'#243534ba':null);
    path([[x-m*.48,y-1],[x-m*.33,y-h*.64],[x+m*.12,y-h],[x-m*.04,y-h*.31]],tone?'#739990':'#978a6f');
    path([[x+m*.12,y-h],[x+m*.55,y-h*.48],[x-m*.04,y-h*.31]],tone?'#486d68':'#756851');
}
// A series of irregular columns shares edges at the base and shoulder.
function ridge(k,r,x,y,L,dy,h,tone){
    const {c,path,shade,line}=k;
    const top=tone?'#789487':'#7e8b82',lit=tone?'#52746e':'#546867',
         stone=tone?'#3a5656':'#3e5050',edge='#17282e';
    c.save();c.translate(x,y);if(dy<0)c.scale(-1,1);
    c.transform(1,.5,0,1,0,0);
    // Carry the backs of the peaks above the lip. There must be no lit
    // ground in the gap behind the rim, even when zoomed completely out.
    c.fillStyle=fade(c,0,-h-112,0,35,'#101f28','#192b32','#233b40');
    c.fillRect(-3,-1040,L+54,1040);
    let i=-5;
    const wav=t=>h*(.82+.113*Math.cos(t*.021)+.065*Math.sin(t*.038)+.09*Math.cos(t*.006));
    function seam(x){
        const z=wav(x),dx=13+r()*8,y=r()*18-5;
        return [[x,y],[x+dx-13,-z*.19],[x-4+r()*17,-z*.34],
            [x+dx,-z*.57],[x+dx*.8,-z*.77],[x+18+r()*18,-z*.95],[x+31,-z]];
    }
    let left=seam(i);
    while(i<L){
        const last=i;i+=49+74*r();
        const right=seam(i),v=left.concat([...right].reverse()),width=i-last;
        const face=fade(c,i-40,-h,i,27,lit,stone,'#172a32');
        path(v,face,edge,2.35);
        c.save();c.clip();
        const x=i-width*.5,peak=wav(x);
        for(let j=0;j<6;j++){
            const a=last+width*j/6;
            shade(a,-r()*peak,18+r()*26,128+r()*98,j%2===0?'#bdcda82f':'#0a17265e',.11);
        }
        const m=[x+6,-peak*(.52+.16*r())];
        path([left[6],right[6],right[5],m,[left[5][0]+6,left[4][1]]],fade(c,last,-peak,i,-peak*.7,top,lit),null);
        path([left[4],m,[x,-peak*.45],left[1],left[0],left[3]],r()<.56?'#9cbea527':'#a1a9a232');
        path([right[5],right[1],right[0],left[0],[x+11,-peak*.39],m],fade(c,i,-peak*.7,i,12,'#0d30331d','#0f171875'));
        // Pale, broken veins and fine layers follow the cleft, rather than
        // using a single flat polygon per block of granite.
        for(let j=0;j<28;j++){
            let u=last+r()*width+12,v=-r()*peak-9;
            const pts=[[u,v]];
            for(let n=0;n<(j%4?3:8);n++){
                v+=2+r()*9;u-=r()*5-1.56;pts.push([u,v]);
            }
            path(pts,null,j%3?'#20323850':'#c4d3b447',.54+r()*1.1);
        }
        for(let j=0;j<180;j++){
            const u=last+r()*width+12,v=-r()*peak;
            line([u,v],[u+1+r()*2,v-1-r()*1.5],j%2?'#c2c8ac22':'#0b222626',r()+.4);
        }
        path([left[5],m,[x+3,-peak*.48],[x-6,-peak*.35]],null,'#d2d5b563',1.3);
        const off=left[0][0]+20;
        path([[off+2,8],[off-2,-34],[off+9,-81],[off+7,-106],[off+17,-133]],null,'#132632a3',1.57);
        line([off-2,-36],[off-12,-57],'#1124308a',1.12);
        path([left[6],right[6],right[4],left[4]],fade(c,0,-peak,0,-peak*.75,'#0e202880','#162d3200'));
        c.restore();
        shade(i,3,91,32,'#0c272bb0');
        left=right;
    }
    c.restore();
    for(let a=5;a<L;a+=4+9*r()){
        const w=6+Math.pow(r(),2)*46;
        chips(k,x+a*Math.sign(dy),y+a*.5+r()*24,w,w*(.27+.38*r()),true);
    }
}
function clefts(k,r,box){
    const {path,line}=k;
    for(let j=0;j<box.count;j++){
        const flex=r()*104,h=r()*8+5;
        let x=(r()-.5)*box.w,y=box.y+r()*box.h;
        const pts=[[x,y]];
        for(let i=0;i<5;i++){
            x+=(.2+r())*flex*.17;y+=(r()-.57)*h;pts.push([x,y]);
        }
        if(j%14===0)line(pts[0],pts[2],'#f4efc437',1.15);
        path(pts,null,j%3?'#1927341a':'#e7dbae20',.6+r());
    }
}
function rockGround(k,r,wide,pool){
    const {c,shade,area,line}=k;
    const center=pool?355:785,half=wide*.5;
    c.fillStyle=pool?'#243d3f':'#172a2f';
    c.fillRect(-half,-260,wide,1950);
    shade(0,center,half,half*.69,pool?'#809b74':'#7f8277');
    shade(-196,center+140,half*.78,half*.36,pool?'#b8b782':'#a9926f');
    if(!pool)shade(406,center+236,663,312,'#b69262ad',.51);
    for(let j=0;j<465;j++){
        const x=(r()-.5)*wide,y=center+(r()-.5)*half*1.21,f=26+r()*120;
        shade(x,y,f,f*(.29+r()*.47),j%3?'#21383b3e':'#e5d59b39',r()-.5);
    }
    clefts(k,r,{count:pool?830:2340,w:wide,y:center-half*.55,h:half*1.12});
    for(let j=0;j<(pool?1380:2200);j++){
        const x=(r()-.5)*wide,y=center+(r()-.5)*half*1.12;
        const a=j%4?.6+3*r():5+6*r();
        if(a<5)line([x,y],[x+a,y-.36*a],j%2?'#e7dfbc3c':'#24282f40',.7+r()*.76);
        else chips(k,x,y,a,a*.36,pool);
    }
}
function gateFloor(k,r){
    const {shade,path,line}=k;
    rockGround(k,r,2630,false);
    // Back walls and the cooler, magnetite-rich seam next to the entrance.
    shade(253,588,395,115,'#19282998',.44);
    const top=floor(6.85,6.42);
    for(const dir of [-1,1])ridge(k,r,...top,1013,dir,232,dir<0);
    const [u,v]=floor(8,12);
    shade(u+18,v,251,74,'#071821bf',-.47);
    for(let i=0;i<92;i++){
        const x=218*(r()-.5)*2;
        if(Math.abs(x)>78)chips(k,u+x,v-x*.5+25+r()*52,4+r()*16,2+r()*8,r()>.49);
    }
    for(const [x,y]of [[7.3,13],[7.2,16.3],[16,6.2],[10,6.6]]){
        shade(...floor(x,y),108,38,'#071d2691',-.4);
    }
    // Worn scree and split slate underfoot, with no path to an event.
    for(let j=0;j<193;j++){
        const u=r()*4.1;
        const [x,y]=floor(16.2+u+r()*.67,13.9+u*.45+r()*.98);
        line([x,y],[x+3+r()*6,y+3],j%2?'#d7bd8c43':'#24282549',1.6);
    }
    const [x,y]=floor(8,12);
    for(let i=0;i<5;i++){
        const d=i*7;
        path([[x-41+d,y+21+d],[x+59+d,y-29+d],[x+65+d,y-24+d],[x-32+d,y+27+d]],
            i%2?'#898f7a':'#707968','#243933',1.2);
    }
}
function tarn(k,r){
    const {c,shade,path,line,oval}=k;
    rockGround(k,r,1936,true);
    const p=floor(.5,.5);
    for(const sign of [-1,1])ridge(k,r,...p,824,sign,214,true);
    const [a,b]=floor(5.4,5.4);
    c.save();c.translate(a,b);c.scale(1,.5);
    const shore=(d)=>{
        const v=[];
        for(let i=0;i<168;i++){
            const t=i/168*tau,m=d+Math.sin(13*t)*2.85+Math.sin(31*t)*2.35+Math.cos(4*t)*5.6;
            v.push([m*Math.cos(t),m*Math.sin(t)]);
        }
        return v;
    };
    shade(0,0,463,451,'#79e1b0aa');
    path(shore(286),'#94a77488');
    path(shore(274),'#374d42');
    path(shore(270),'#acba76');
    path(shore(265),'#53836c');
    path(shore(259),'#acdaa2');
    const water=c.createRadialGradient(-41,-15,24,0,0,254);
    for(const [a,b]of [[0,'#093e45'],[.52,'#08605f'],[.77,'#168673'],[.9,'#33a184'],[1,'#82c59b']])water.addColorStop(a,b);
    path(shore(255),water);
    c.save();c.clip();
    shade(-110,-140,147,360,'#d5f0ba60',.63);
    for(let i=-25;i<26;i++){
        const x=i*10;
        const y=-198+Math.cos(x*.032)*26+r()*34;
        path([[x-39,-278],[x-8,y-13],[x+2,y+6],[x+18,y-18],[x+27,-278]],
            fade(c,x,-241,x,y+3,'#15394095','#2e594f1d'));
    }
    for(let j=0;j<240;j++){
        const x=(r()-.5)*536,y=(r()-.5)*536,len=3+41*Math.pow(r(),3);
        path([[x,y],[x+len*.35,y-1.32],[x+len,y-.31],[x+len*.35,y+1.39]],
           j%7?'#b6eed139':'#fff6ceae');
    }
    for(let j=0;j<235;j++){
        const t=r()*tau,d=198+r()*63,x=Math.cos(t)*d,y=Math.sin(t)*d;
        oval(x,y,r()*11+2,r()*8+1,j%3?'#ccdc9a33':'#255b544d');
    }
    for(let i=0;i<4;i++){
        c.beginPath();c.ellipse(-83,-67,18+18*i,18+17*i,0,1.8,4.48);
        c.lineWidth=1.56;c.strokeStyle='#b1eac489';c.stroke();
    }
    c.restore();
    for(let j=0;j<216;j++){
        const t=r()*tau,d=262+r()*29;
        const w=4+r()*14,x=Math.cos(t)*d,y=Math.sin(t)*d;
        if(j%3===0){chips(k,x,y,w,w*.84,true);continue}
        oval(x,y,w*.44,w*.29,j%2?'#798861':'#5a714e');
    }
    c.restore();
    // Hardy ferns between the stones. No emblems or quest marks on the bank.
    for(let j=0;j<66;j++){
        const d=339+222*r(),t=r()*tau,x=a+Math.cos(t)*d,y=b+Math.sin(t)*d*.47;
        shade(x,y,31,9,'#253e329a');
        for(let i=0;i<7;i++){
            const f=(i-r()*6)*r()*3.6,h=5+r()*(15-Math.abs(f)*.41);
            path([[x,y],[x+f*.38,y-h*.6],[x+f,y-h],[x+f*.62,y-h*.5]],i%2?'#677e45':'#a8b967');
        }
    }
    for(const [t,n]of [[-2.3,9],[.2,11],[1.67,8],[2.85,12],[-.92,9]]){
        for(let i=0;i<n;i++){
            const s=t+r()*.35,d=261+38*r(),x=a+Math.cos(s)*d,y=b+Math.sin(s)*d*.5;
            const w=7+27*r();
            chips(k,x,y,w,w*.5,true);
        }
    }
    shade(a-150,b+20,92,268,'#f4f7ac33',.76);
}
function room(k,r){
    const {c,area,line,shade,path,oval}=k;
    const a=.51,b=8.49,side=(b-a)*64,H=180;
    // A continuous white-green lode across the tile joints; the pale lines
    // are irregular seams within the jade, independent of the architecture.
    for(const s of [1,-1]){
        const u=floor(b,b),v=floor(b,a);
        c.save();c.scale(s,1);
        path([u,v,[v[0],v[1]+44],[0,u[1]+44]],fade(c,0,u[1],0,v[1],'#183337','#264544'),'#142426',2);
        for(let i=0;i<8;i++)line([i*64,u[1]-32*i],[i*64,u[1]-32*i+44],'#11282c',1.85);
        for(let i=1;i<6;i++)line([0,u[1]+i*3],[side,v[1]+i*3],i%2?'#53736a':'#1a3538',1.56);
        c.restore();
    }
    area(a,a,b,b,fade(c,-292,301,400,256,'#688785','#bed2b0','#8caf9f','#597a74'),ink,3);
    c.save();c.clip();
    for(let j=0;j<163;j++){
        const [x,y]=floor(.4+r()*8,.4+r()*8);
        shade(x,y,16+r()*83,5+r()*22,j%2?'#265e5335':'#ebecc950',-.463);
    }
    for(let j=0;j<132;j++){
        const x=(r()-.5)*1080,y=r()*603;
        const trail=[[x,y]],n=13+r()*29;
        for(let i=1;i<8;i++)trail.push([x+n*i+(r()-.5)*11,y-n*i*.51+(r()-.5)*14]);
        path(trail,null,j%5?'#325f5429':'#f6f2bd55',r()*1.35+.47);
    }
    for(let i=a;i<=b+.05;i++){
        line(floor(i,a),floor(i,b),'#25514b8f',1.12);
        line(floor(i,a+.025),floor(i,b+.025),'#f3efc66d');
        line(floor(a,i),floor(b,i),'#2d564d89',1.18);
    }
    for(const [inset,w,col]of [[.21,12,'#29534d'],[.24,3,'#9db49b'],[.34,3,'#baab73'],[.42,1.5,'#416d60']]){
        area(a+inset,a+inset,b-inset,b-inset,null,col,w);
    }
    for(let i=0;i<130;i++){
        const t=r()*tau,d=90+108*r();
        const x=Math.cos(t)*d,y=287+Math.sin(t)*d*.5;
        line([x,y],[x+3,y-1],i%2?'#56695685':'#e1efaf55',1.1);
    }
    shade(-72,286,259,127,'#faf1afb9',-.16);
    for(const [x,y,w,v] of [[3,2,166,58],[4,5,91,42],[4,7,80,25],[2,5,71,24],[6,2,63,28]]){
        const [u,a]=floor(x,y);
        shade(u-17,a+9,w,v,'#1934348f',.41);
    }
    for(const s of [1,-1])shade(s*232,175,377,70,'#152634bc',s*.46);
    c.restore();
    for(const s of [1,-1]){
        c.save();c.scale(s,1);c.transform(1,.5,0,1,0,64);
        c.fillStyle=fade(c,0,-H,0,0,'#1d353b',s===1?'#79a392':'#5d7e76','#466967','#253e46');
        c.fillRect(0,-H,side,H);
        c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(0,-H,side,H);
        for(let j=0;j<4;j++){
            const a=128*j;
            c.fillStyle=fade(c,a,-118,a+97,-39,s===1?'#60887d':'#456462',s===1?'#7ea997':'#739386','#446967');
            c.fillRect(a+9,-144,110,110);
            c.strokeStyle='#162e35';c.lineWidth=2.3;c.strokeRect(a+10,-143,108,111);
            c.strokeStyle='#bdd6ad85';c.lineWidth=1.6;c.strokeRect(a+13,-140,102,105);
            path([[a+20,-45],[a+20,-118],[a+36,-133],[a+92,-133],[a+108,-118],[a+108,-45]],
                fade(c,0,-133,0,-42,'#356260','#537c70','#395956'),'#243e42',1.35);
            for(let i=0;i<3;i++){
                const x=a+38+26*i;
                path([[x-9,-53],[x,-105-r()*21],[x+7,-54]],'#7a9b8255');
                line([x-9,-53],[x,-96],'#a7ad8448',1.7);
            }
            c.save();
            c.translate(a+64,-87);
            // Inlaid stone flowers below the horizontal frieze.
            for(let p=0;p<8;p++){
                c.rotate(Math.PI/4);
                path([[0,-32],[7,-19],[0,-7],[-7,-19]],p%2?'#b7be8d85':'#9fb39a90','#244544',.88);
                path([[0,-30],[0,-12]],null,'#d7c9888e',.84);
            }
            oval(0,0,5,5,'#c3be86');c.restore();
            for(let i=0;i<8;i++){
                const x=a+r()*117;
                path([[x,-179],[x-9,-151],[x+1,-131],[x-12,-77],[x-18,-70]],null,'#1a3e412c',1+r());
            }
            line([a,-H],[a,0],'#182d31',3.3);
            line([a+3,-H],[a+3,0],'#aec8a15f',2);
        }
        for(const [y,h,col]of [[-180,7,'#8da78e'],[-167,13,'#304e50'],[-151,4,'#afbb95'],[-25,5,'#99b397'],[-18,17,'#254345']]){
            c.fillStyle=col;c.fillRect(0,y,side,h);
            line([0,y],[side,y],ink,1.2);
        }
        for(let i=0;i<32;i++){
            const x=i*16;
            path([[x,-160],[x+8,-165],[x+15,-160],[x+8,-156]],i%2?'#6f998b':'#a2a97b');
        }
        c.restore();
    }
    // Narrow cut overhead. The reflection on the table runs with this shaft.
    path([[112,-63],[128,-54],[103,-18],[102,-2],[51,109],[60,44]],'#121e26');
    path([[122,-58],[127,-54],[99,-11],[76,37],[108,-35]],'#e7ecc8');
    path([[122,-56],[127,-54],[-25,301],[-168,267]],
        fade(c,116,-56,-66,319,'#ffffded7','#fcffdd48','#fffac412'));
    for(let i=0;i<47;i++){
        const t=r(),x=118-t*(142+124*r());
        k.oval(x,-54+t*322,r()*1.5+.28,.8+r()*.61,'#fffad4a8');
    }
    for(const [x,y]of [[2,4],[7,1],[1.6,6.5],[7.7,2]]){
        const [u,v]=floor(x,y);
        for(let i=0;i<9;i++)chips(k,u+r()*41-22,v+r()*14-7,3+r()*11,1+r()*5,true);
    }
}
export function jadeMap(world){
    const gorge=world.jade==='gorge',pool=world.jade==='pool';
    const [w,h,s]=gorge?[2640,1690,1.06]:pool?[1940,1320,1.25]:[1260,980,1.75];
    const bg=gorge?'#172a2f':pool?'#243d3f':'#101f26';
    const pic=makeCanvas(Math.ceil(w*s),Math.ceil(h*s)),c=pic.getContext('2d',{willReadFrequently:true});
    c.scale(s,s);c.translate(w/2,260);
    c.lineJoin=c.lineCap='round';c.fillStyle=bg;c.fillRect(-w/2,-260,w,h);
    const k=brush(c),r=random(world.seed^0x3168a2);
    if(gorge)gateFloor(k,r);
    else if(pool)tarn(k,r);
    else room(k,r);
    if(gorge||pool){
        // A player may pan well past the last walkable tile. Fade the rock
        // strata and the back of the ridge into shadow *before* either
        // bitmap ends. Keep the whole playable floor and the low exit lit.
        const edge=(x,y,a,b)=>{
            const v=c.createLinearGradient(x,y,a,b);
            v.addColorStop(0,bg+'00');v.addColorStop(.35,bg+'40');
            v.addColorStop(.74,bg+'d4');v.addColorStop(1,bg);
            c.fillStyle=v;c.fillRect(-w*.5-2,-262,w+4,h+4);
        };
        const [cx,cz]=pool?[0,32]:floor(6.85,6.42);
        for(let i of [-1,1])edge(cx+i*(pool?525:755),0,cx+i*(pool?802:1000),0);
        edge(0,cz-129,0,cz-275);
        edge(0,pool?671:1216,0,pool?880:1412);
    }
    return {
        draw(c,x,y,scale){
            c.save();c.fillStyle=bg;
            c.fillRect(0,0,c.canvas.width,c.canvas.height);
            c.translate(x,y);c.scale(scale,scale);
            c.drawImage(pic,-w/2,-260,w,h);
            c.restore();
        },
        dispose(){pic.width=1}
    };
}

