// 玉门、白玉床与飞驼桌。One local tile projects to (64,32) or (-64,32).
// Geometry, light and hit masks use that same plane at all desktop zooms.
import {makeCanvas} from '../art/cast.mjs';
import {fade} from './finish.mjs';
import {random} from '../roam/terrain.mjs';

const line='#21333b',jade='#619689',gold='#ae8750',cream='#fff3c8',dark='#092329';
const uv=(x,y,z=0)=>[x-y,(x+y)*.5-z];
const quartz=['#cfdfca','#86afa5','#517e7b'],bright=['#e9ecd1','#a5c8b4','#73a495'],
      shadow=['#8aad9f','#547e7c','#335456'],rim=['#f0ce81','#b28549','#7c5838'];
const dims={
    vein:[203,155,111],jadeDoor:[510,438,335],windGap:[346,264,193],surveyStone:[178,163,128],
    ironSand:[218,170,125],windRock:[211,172,128],jadeChair:[145,170,124],
    camelTable:[198,157,118],camelDisc:[198,157,118],
    jadeBed:[321,225,139],jadeSteps:[321,225,139],ripple:[143,86,48]
};
function kit(c){
    function paint(t,f,e=null,w=1.38){
        if(f){c.fillStyle=f;c.fill(t)}
        if(e){c.strokeStyle=e;c.lineWidth=w;c.stroke(t)}
    }
    const path=(d,...a)=>paint(new Path2D(d),...a);
    const stroke=(d,s,n=1)=>path(d,null,s,n);
    const ellipse=(x,y,w,h,...a)=>{const p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);paint(p,...a)};
    const shape=(pts,fill,edge=line,w)=>{
        const p=new Path2D();for(const v of pts)p.lineTo(...v);
        p.closePath();paint(p,fill,edge,w)
    };
    const wire=(a,b,s,n=1)=>stroke('M'+a+'L'+b,s,n);
    function box(x,y,a,b,z,h,pal=quartz,edge=line,thick=1.3){
        const p=uv(x,y,z+h),q=uv(a,y,z+h),r=uv(a,b,z+h),s=uv(x,b,z+h);
        shape([s,r,uv(a,b,z),uv(x,b,z)],pal[2],edge,thick);
        shape([r,q,uv(a,y,z),uv(a,b,z)],pal[1],edge,thick);
        shape([p,q,r,s],pal[0],edge,thick);
        wire([s[0]+1,s[1]-.8],[r[0],r[1]-.8],'#ffffdd8a',1.4);
    }
    function shade(x,y,w,h,b=.65){
        c.save();c.translate(x,y);c.scale(w,h);
        const a=c.createRadialGradient(0,0,0,0,0,1);
        a.addColorStop(0,'rgba(4,19,23,'+b+')');a.addColorStop(.55,'rgba(8,22,26,'+b*.59+')');a.addColorStop(1,'#09181c00');
        ellipse(0,0,1,1,a);c.restore();
    }
    return {c,path,stroke,ellipse,shape,wire,box,shade};
}
// Cut stone face with dry clefts and a light-catching mineral seam.
function shard(k,x,y,w,h,r,tone=0){
    const {c,shape,wire,path}=k;
    const cap=['#989887','#86998a','#b6cead'][tone],mid=['#6f7168','#536e6c','#6da292'][tone],
          s=['#44494a','#3d5056','#3c7070'][tone];
    c.save();c.translate(x,y);
    const a=[-w*.48,-h*(.25+r()*.27)],b=[w*(-.36+r()*.33),-h*.93],d=[w*(.18+r()*.19),-h],
          f=[w*.49,-h*.4],l=[w*.35,h*.02],v=[-w*.13,h*.09],j=[-w*.5,-h*.04],
          u=[w*(-.1+r()*.28),-h*(.52+r()*.18)];
    shape([j,a,b,d,f,l,v],s,line,1.85);
    shape([a,b,d,u,[-w*.29,-h*.43]],cap,null);
    shape([d,f,l,[w*.04,-h*.17],u],mid,null);
    shape([u,[w*.04,-h*.17],v,[-w*.29,-h*.43]],fade(c,0,u[1],0,1,mid,s),null);
    shape([j,[-w*.29,-h*.43],v,l,[0,h*.12]],'#17282e66',null);
    wire(a,b,'#f6eabd7a',1.6);wire(b,d,'#eee1aa9b',1.45);
    if(h>43){
        path('M'+b+'L'+[-w*.2,-h*.64]+'L'+[-w*.12,-h*.55]+'L'+[-w*.21,-h*.21]+'L'+[-w*.1,-h*.557],line+'ac');
        wire([u[0]+.4,u[1]],[w*.04+1,-h*.17],'#faf2bc53',1.42);
    }
    c.restore();
}
function rosette(k,x,y,r){
    const {c,ellipse,shape}=k;
    c.save();c.translate(x,y);c.scale(r/13,r/13);
    ellipse(0,0,13,13,'#395252','#153438',1.3);
    for(let j=0;j<8;j++){
        shape([[0,-12],[3,-7],[0,-2],[-3,-7]],j%2?'#96b5a1':'#dbbc79','#243937',.96);
        c.rotate(Math.PI/4);
    }
    ellipse(0,0,3,3,'#ebd896','#624431',1);c.restore();
}
function stoneGate(k){
    const {c,shade,stroke,path,shape,wire}=k,r=random(184519);
    shade(2,25,226,69,.77);
    for(let j=-3;j<=3;j++){
        const x=j*58;shard(k,x,-x*.5+13,119+55*r(),137+r()*97,r,1);
    }
    c.save();
    c.transform(1,-.5,0,1,9,13);
    path('M-140 0V-166L-110 -214H105L141 -175V0Z',fade(c,-141,-190,134,-13,'#67837b','#374d4d','#193337'),line,2.1);
    path('M-74 0V-121Q-74 -156 0 -185Q74 -156 74 -121V0Z','#0a1820',line,2.1);
    path('M-69 -55L-38 -97L64 -130V0H-69Z',fade(c,0,-117,0,0,'#03151c','#20373c','#487170'),null);
    for(let i=0;i<6;i++)wire([-69,-46+i*8],[68,-46+i*8],i<3?'#08191cb3':'#09181ce0',4.3);
    for(const s of [-1,1]){
        c.save();c.scale(s,1);
        path('M49 -6V-112Q49 -144 7 -158V-179Q84 -146 84 -116V-6Z',fade(c,49,-68,80,-49,'#497972','#91b09b','#3b6a63'),line,2.2);
        path('M55 -11V-119Q54 -137 17 -155V-166Q66 -145 68 -120V-11Z','#3d726b','#c3cfac',1.6);
        for(let i=0;i<5;i++){
            const y=-21-i*21;
            shape([[61,y-9],[65,y],[61,y+9],[57,y]],'#bdcda3','#284647',.89);
        }
        path('M83 0V-189H124V-2Z',fade(c,82,-68,124,-68,'#638d80','#adc6a6','#679b8e','#39605d'),line,2);
        path('M90 -40V-157L102 -171L115 -157V-40L102 -26Z',
          fade(c,96,-152,117,-47,'#8eb49a','#40716a','#5a8c78'),line,1.7);
        stroke('M92 -43V-154L103 -168','#e4edbeaa',2);
        for(const y of [-146,-112,-78,-44])rosette(k,102,y,8.4);
        for(let i=0;i<3;i++){
            path('M'+[76-i*6,-17+i*7]+'h'+(53+i*12)+'v7h-'+(53+i*12)+'Z',i===1?'#6f9182':'#acc4a3',line,1.6);
        }
        path('M75 -185L132 -184L124 -159L82 -160Z',quartz[1],line,1.9);
        wire([77,-176],[130,-176],'#d8b35c',3.3);
        stroke('M91 -164l8 11 -6 44 13 7 -18 38','#22363183',1);
        c.restore();
    }
    path('M-136 -183L-132 -201L-63 -205L-36 -214H31L61 -204L132 -200L138 -179H77L58 -184H-70L-79 -179Z',
       fade(c,-70,-212,27,-181,'#bfd4ad','#799c8a','#517668'),line,2.1);
    stroke('M-127 -198L-59 -201L-35 -210H28L64 -201L122 -197','#eef4c978',2.5);
    stroke('M-130 -188L-70 -192H71L132 -188','#2b5650',5);
    for(let i=-4;i<=4;i++)rosette(k,i*24,-191,i===0?18:6.4);
    for(let j=0;j<4;j++){
        const y=8+j*8,w=52+j*5;
        path('M'+[-w,y]+'h'+w*2+'v-7h-'+w*2+'Z',shadow[2],line,1.3);
        wire([-w,y-6],[w,y-6],j===3?'#c3d4b9':'#8ba994',2.7);
    }
    c.restore();
    for(const s of [-1,1]){
        for(let i=0;i<5;i++){
            const x=s*(185-i*22);shard(k,x,-x*.46+28,95-i*13+r()*12,43-i*4+r()*52,r,i===4?2:1);
        }
        for(let i=0;i<19;i++){
            const x=s*(62+145*r()),y=-x*.47+r()*29+19;
            shard(k,x,y,8+r()*22,4+r()*12,r,i%4?1:0);
        }
    }
}
function chair(k){
    const {box,wire,shape,c,stroke,ellipse,shade}=k;
    shade(4,6,45,16,.81);
    for(const x of [-17,11])for(const y of [-16,11])box(x,y,x+6,y+6,1,x<0?66:24,shadow);
    for(const x of [-17,11])for(const y of [-16,11]){
        box(x-1,y-1,x+7,y+7,0,4,shadow);
        box(x-.5,y-.5,x+6.5,y+6.5,12,3,rim);
    }
    box(-18,-18,18,18,15,6,shadow);
    box(-20,-20,20,20,19,7,quartz);
    box(-16,-16,15,16,26,1,bright);
    wire(uv(13,-15,27.5),uv(13,15,27.5),gold,1.3);
    wire(uv(-17,13,27.5),uv(13,13,27.5),gold,1.3);
    box(-19,-19,-14,19,42,22,bright);
    box(-21,-22,-12,22,64,4,quartz);
    box(-21,-17,-12,17,68,3,rim);
    box(-20,-13,-13,13,71,3,bright);
    shape([uv(-13,0,61),uv(-13,-12,53),uv(-13,0,45),uv(-13,12,53)],jade,shadow[2]);
    c.save();c.translate(...uv(-12,0,55));c.transform(1,-.5,0,1,0,0);
    rosette(k,0,0,9);c.restore();
    wire(uv(-11,-17,43),uv(-11,16,43),rim[0],1.4);
    for(const y of [-16,13]){
        box(11,y,15,y+4,26,12);
        box(-17,y-1,18,y+5,38,5,bright);
        ellipse(...uv(14,y+2,45),3.6,3.9,'#d9ddb7','#395f61',1.2);
    }
}
// On the rotating disc the bodies and wings are cut into the interior,
// but all five heads belong to the independently turning ring.
function table(k,aligned){
    const {c,wire,ellipse,path,stroke}=k;
    const stone=fade(c,-39,-25,43,-12,'#3c7268','#a4c9b0','#dce6bb','#799e8e','#2d5350');
    for(const [y,r,h]of [[-3,38,8],[-11,32,5],[-16,21,23],[-39,32,9],[-48,61,8]]){
        path('M'+[-r,y]+'a'+[r,r*.5]+' 0 1 0 '+[2*r,0]+'v-'+h+'H-'+r+'Z',stone,line,1.8);
        ellipse(0,y-h,r,r*.5,'#92b7a3',line);
        if(h>15)for(let i=-1;i<=1;i++)wire([i*13,y+6],[i*13,y-h+6],shadow[2],1.3);
    }
    ellipse(0,-57,60,30,fade(c,4,-83,-3,-26,'#94bb9f','#f5f3c9','#b8d6b6'),line,1.8);
    c.save();c.translate(0,-57);c.scale(1,.5);
    for(const [rad,b]of [[57,2.1],[51,1.2],[39,2.1],[19,1.4]])ellipse(0,0,rad,rad,null,'#487369',b);
    rosette(k,0,0,14);
    for(let j=0;j<5;j++){
        c.rotate(Math.PI*.4);
        path('M-15 -28Q-13 -37 -9 -34L-5 -32Q-1 -38 4 -32L10 -35L13 -39L16 -37L13 -28L9 -26L10 -20L7 -21L4 -26L-4 -25L-9 -19L-10 -22L-9 -26Q-18 -22 -18 -31Z',
            '#4d796b',null);
        path('M4 -31Q-8 -38 -16 -33Q-14 -28 4 -29Z','#b89951','#335c57',1);
        c.save();if(!aligned)c.rotate(-.54);
        stroke('M14 -38Q15 -48 19 -47L23 -44L20 -43L17 -45L17 -40','#466e62',3.4);
        stroke('M14 -38Q15 -47 19 -47L23 -44','#f8e6ab',1.15);
        c.restore();
    }
    c.restore();
    stroke('M-51 -43Q-27 -22 17 -30',cream,2);
}
function bed(k,open){
    const {box,shape,wire,c,shade,path,ellipse}=k;
    shade(0,0,142,44,.8);
    box(-91,-27,91,27,0,9,shadow);
    box(-86,-25,86,25,9,18,quartz);
    for(let i=-4;i<=4;i++){
        const x=i*18;
        shape([uv(x,25.5,23),uv(x+6,25.5,18),uv(x,25.5,12),uv(x-6,25.5,18)],'#bec8a5','#375858',1);
    }
    box(-90,-29,90,29,27,8,bright);
    for(const y of [-29,23]){
        box(-94,y,-87,y+6,9,48,shadow);
        box(-96,y-2,-84,y+8,54,5,bright);
        ellipse(...uv(-90,y+3,63),4.5,4.9,'#dad9ad',line,1.6);
    }
    box(-93,-25,-88,25,35,21,quartz);
    box(-94,-24,-87,24,56,5,rim);
    c.save();c.translate(...uv(-87,0,48));c.transform(1,-.5,0,1,0,0);
    rosette(k,0,0,10);c.restore();
    if(open){
        // A recessed stair, never painted over the player's feet.
        shape([uv(-49,-22,35),uv(64,-22,35),uv(64,22,35),uv(-49,22,35)],dark,line,2);
        for(let i=0;i<7;i++){
            const a=53-i*14,top=34-i*.84;
            const p=uv(a-9,-20,top),q=uv(a,-20,top),s=uv(a,18,top),t=uv(a-9,18,top);
            shape([p,q,s,t],['#aac6ac','#8cae98','#75988c','#587d75','#426361','#2f5253','#214548'][i],dark,1.1);
            wire(q,s,'#f9edbe65',1.26);
        }
        wire(uv(-50,-22,37),uv(64,-22,37),cream,1.7);
    }else{
        box(-57,-19,64,19,35,2,quartz,'#648b80',1.15);
        for(const j of [-1,1])wire(uv(-54,j*15,37.5),uv(60,j*15,37.5),shadow[0],1.07);
        c.save();c.translate(...uv(3,0,38));c.transform(1,.5,-1,.5,0,0);
        for(let j=-2;j<=2;j++)rosette(k,j*22,0,j?6:9);
        c.restore();
    }
    box(-83,-22,-63,22,35,9,quartz);
    box(-80,-20,-65,20,44,3,bright);
    // Mineral threads run across the footboard. The material is stone.
    for(const x of [-55,64,72]){
        path([uv(x-10,19,35),uv(x+16,-24,35),uv(x+7,-6,35)],'#f7f8df6e');
    }
    box(82,-28,89,28,35,7,quartz);
    for(const y of [-26,21])box(80,y,91,y+6,36,10,bright);
    for(let i=0;i<3;i++){
        const x=-64+37*i;
        wire(uv(x-9,30,30),uv(x+13,30,30),'#c9d896',1.4);
    }
}
function iron(k){
    const {c,path,stroke,ellipse}=k;
    const r=random(310);
    shard(k,-16,-9,128,87,r,1);shard(k,41,-11,89,52,r);
    shard(k,-52,4,70,41,r,2);
    path('M-37 -24L-18 -67L-4 -77L-10 -59L-16 -57L-27 -18L-35 -15Z','#243641',line,1.4);
    stroke('M-20 -60L-5 -76M-12 -53L-24 -21','#c7e2cb',1.7);
    stroke('M-47 -17L-36 -17L-32 -9','#b5b29a',3);
    // Swarf, a buckle and a cluster of iron pellets pulled into the stone.
    for(let i=0;i<11;i++){
        const x=2+r()*37,y=-11+r()*21;
        ellipse(x,y,3,2.8,'#30434a','#152227',1.35);ellipse(x-1,y-1.2,1,.65,'#e5e3cf');
    }
    c.save();c.translate(-18,4);c.transform(1,-.4,.5,.7,0,0);
    stroke('M-7 -6H7V6H-7Z M0 -6V4',dark,5.1);stroke('M-7 -7H7V5H-7Z M0 -7V4','#8b8981',2.1);
    c.restore();
}
function vein(k,q){
    const {c,shade,wire,path,shape}=k,r=random(0xb61c9+(q.seed>>>0)%4*19871+q.kind.length*47);
    const s=q.kind==='boulder'?.98:q.kind==='rock'?.66:.43;
    c.save();c.scale(s*(r()<.5?-1:1),s);
    shade(5,2,88,23,.84);shade(-4,1,71,12,.94);
    const count=1+Math.floor(r()*4);
    for(let i=0;i<count;i++){
        const x=(i-(count-1)*.5)*26,sz=90-11*count+(i===0?25:r()*14);
        shard(k,x,2+r()*9,sz,sz*(.4+r()*.35),r,r()>.67?1:0);
    }
    for(let j=0;j<16;j++){
        const x=-73+r()*123,y=(j%2===0?17:20)+4*r(),w=4+r()*13;
        if((j%3===0||x>25)&&w>8)shard(k,x,y-4,w,w*.39,r,j%3===0?0:1);
        else wire([x,y],[x+w,y+2],'#3329236c',1.4);
    }
    c.restore();
}
function stepStone(k){
    const {path,stroke}=k;
    path('M-46 -3L-33 -12L-29 -60L-14 -79L14 -83L29 -72L33 -16L48 -7L37 9L7 15Z','#405758',line,2);
    path('M-34 -4L-28 -60L-20 -66L23 -70L26 -6L-7 6Z','#67827a',line,1.6);
    path('M-22 -12V-57L18 -63V-18Z','#486562','#b1b795',1.28);
    stroke('M-14 -48L-9 -45L-2 -54L3 -40L11 -44L12 -31L-4 -23L-12 -27L-2 -34L-4 -42','#ead39a',1.32);
}
function gap(k){
    const {path,stroke}=k,r=random(294);
    for(let i=0;i<2;i++){
        const s=i?1:-1;shard(k,91*s,0,118,96-21*s,r,1);shard(k,79*s,17,70,48,r,0);
    }
    for(const offset of [1,15]){
        const d='M'+[-19,offset-12]+'l19 9 19 -9';
        stroke(d,dark,6);stroke(d,'#f5ce79',3.12);
    }
}
export function jadePiece(q){
    const key=q.arch;
    if(!Object.hasOwn(dims,key))return null;
    const [w,h,foot]=dims[key],s=2;
    const img=makeCanvas(w*s,h*s),c=img.getContext('2d',{willReadFrequently:true});
    c.scale(s,s);c.translate(w/2,foot);c.lineJoin=c.lineCap='round';
    const k=kit(c);
    if(key!=='ripple'&&key!=='vein')k.shade(1,4,w*.4,w*.113,.67);
    if(key==='vein')vein(k,q);
    else if(key==='jadeDoor')stoneGate(k);
    else if(key==='jadeChair'){if(q.flip)c.scale(-1,1);chair(k)}
    else if(key==='camelDisc'||key==='camelTable')table(k,key==='camelDisc');
    else if(key==='jadeSteps'||key==='jadeBed')bed(k,key==='jadeSteps');
    else if(key==='surveyStone')stepStone(k);
    else if(key==='ironSand')iron(k);
    else if(key==='windGap')gap(k);
    else if(key==='windRock'){
        const r=random(q.seed);shard(k,0,-6,131,93,r,1);shard(k,45,2,79,53,r,0);shard(k,-48,3,62,30,r,2);
    }else if(key==='ripple'){
        const r=random(37);shard(k,3,-5,60,26,r,1);shard(k,30,-3,35,15,r,2);
        k.stroke('M-42 -8Q-25 -16 -10 -9M-41 -4Q-26 -10 -23 -8','#d6eabb',1.72);
    }
    const low={vein:[64,45],jadeSteps:[104,42],jadeBed:[104,52],camelDisc:[58,68],camelTable:[58,68],ripple:[29,13]}[key];
    return {img,w,h,foot,...(low?{occlusion:(x,y)=>Math.min(1,Math.max(0,Math.min((low[0]+26-Math.abs(x))/24,(y+low[1]+12)/22)))}:{})};
}

