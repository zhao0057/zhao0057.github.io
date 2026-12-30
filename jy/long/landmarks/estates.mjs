import {felt} from './felt.mjs';
// The key is a map place, never a story flag. No extra trigger, path,
// collision tile or newly accessible building is introduced by this art.
import {brush,shale} from './wash.mjs';

export function estate(c,id,d){
    const {p,path,box,seg,oval,line,roof,screen,post,lantern,shrine,slab,
           railing,sacks,pennon,palettes,spruce,ink,edge,frac}=d;
    const kit=brush(c),{shape,wash,pen,blend,shade,rand}=kit;
    const lake=id==='willow',fort=id==='shangbao',lu=id==='dasheng',snow=id==='yubi';
    const wallFace=id==='wen'?'#eae1ca':lake?'#f6e9c9':fort?'#9a805e':snow?'#d7c3a7':'#ddbc8b';
    const wallSide=id==='wen'?'#aea991':lake?'#b9bea8':fort?'#655342':snow?'#918880':'#9b7a57';
    const tint=lake?'jade':snow?'snow':fort?'slate':lu?'blue':'slate';
    const dressing=(x,y,s,fn)=>{
        const [u,v]=p(x,y);
        c.save();c.translate(u,v);c.scale(s,s);c.translate(4,13);fn();c.restore();
    };
    function ridge(x,y,z,w,l,h,color=tint){
        c.save();c.translate(x-y,(x+y)*.5-z);
        roof(w,l,0,h,Math.max(3,l-w*.71),w<=18,palettes[color]);c.restore();
    }
    function course(x,y,n,depth,h,front=false){
        // Short, staggered joints follow the face of each wall.
        for(let j=1;j<h/4;j++){
            const z=j*4;
            const edgeAt=t=>front?[x+n,y+t,z]:[x+t,y+depth,z];
            let length=front?depth:n;
            seg(edgeAt(0),edgeAt(length),'#6e563a80',.7);
            for(let i=j%2?5:11;i<length;i+=11){
                const a=edgeAt(i);
                seg(a,[a[0],a[1],a[2]-4],'#634b3775',.85);
            }
        }
    }
    function apron(x,y,w,l,h,side=false){
        box(x,y,0,w,l,h,'#c0ad88',wallFace,wallSide,edge,1.05);
        box(x-.6,y-.6,0,w+1.2,l+1.2,3,'#a3927b','#86796a','#625950',edge,.7);
        if(fort){
            course(x,y,w,l,h,!side);
            box(x-1,y-1,h,w+2,l+2,2,'#b89b71','#70563c','#624a3a',edge,1.15);
            let n=side?w:l;
            for(let i=4;i<n-3;i+=12){
                const a=side?[x+i,y+l,h-7]:[x+w,y+i,h-7];
                seg(a,[a[0],a[1],a[2]-4],'#352924',1.9);
            }
        }else{
            box(x-.8,y-.8,h,w+1.6,l+1.6,2,snow?'#f5f4df':'#68736b','#474b41','#333931',ink,.9);
            const extent=side?w:l;
            for(let i=2;i<extent;i+=3){
                const a=side?[x+i,y-1,h+2]:[x-1,y+i,h+2];
                seg(a,side?[a[0],y+l+1,a[2]]:[x+w+1,a[1],a[2]],snow?'#dde6e3':'#afb3a3',.76);
            }
        }
    }
    function walk(x,y,w,l){
        // A continuous paved court between the doors.
        box(x,y,-1,w,l,2,'#c4ac80','#8f7c60','#675746',edge,1.05);
        for(let a=x+7;a<x+w;a+=7)seg([a,y,1],[a,y+l,1],'#9d8767',.63);
        for(let b=y+11;b<y+l;b+=11)seg([x,b,1],[x+w,b,1],'#a58d67',.62);
    }
    function pathTo(start=48,stop=140,pale=false){
        const n=Math.ceil((stop-start)/10),step=(stop-start)/n;
        for(let j=n-1;j>=0;j--){
            let x=start+j*step,w=8+frac(j,903)*2;
            const y=(rand(53+j)-.5)*1.5;
            const stone=[[x,y-w],[x+step-.5,y-w-.4],[x+step,y+w-1],[x+step-1,y+w],[x,y+w-.6]].map(a=>p(...a));
            path(stone.map(([u,v])=>[u,v+1.4]),'#47361f70',null);
            path(stone,(pale?['#aeb7af','#999f98','#bdc2b6']:['#bc9a6f','#c4ab82','#b99971'])[j%3],
                pale?'#626962':'#755739',.72);
            line(stone[1],stone[2],pale?'#d9d9bc':'#e2c499',.6);
            if(j%2===0)oval(...p(x+1,y-w-3),1.8,.93,'#816143a3');
        }
    }
    function hall(x,y,w,l,h,{top=tint,tall=false,red=true,open=false,lights=false}={}){
        slab(x-w-1.8,y-l-1.8,0,2*w+3.6,2*l+3.6,4);
        box(x-w,y-l,4,2*w,2*l,h-4,'#826641',wallFace,wallSide,edge,1.35);
        box(x-w-.5,y-l-.5,5,2*w+1,2*l+1,3,'#977654','#7c492f','#68412e',edge,.86);
        const a=x+w+.45;
        const bays=l>=21?3:2;
        for(let i=0;i<bays;i++){
            let left=y-l+2*l*i/bays;
            if(open&&i===1){
                path([p(a,left,4),p(a,left,h-3),p(a,left+2*l/bays,h-3),p(a,left+2*l/bays,4)],'#2e2722',edge,.9);
                box(a,left,1,4,2*l/bays,3,'#c3ad8a','#827563','#685945',edge,.9);
            }else screen(a,left+2,10,2*l/bays-4,h-14);
        }
        if(w>8)screen(x-w+3,y+l+.4,10,2*w-6,h-14,false);
        const dark=red?'#6e2a21':'#544032',light=red?'#a0482b':'#836749';
        for(let i=0;i<=bays;i++){
            const t=y-l+i*2*l/bays;
            box(a-1.2,t-1,4,2.1,2,h-3,'#b98554',light,dark,ink,.7);
        }
        box(x-w-.6,y-l-1,h-3,2*w+2,2*l+2,4,'#8a5e3d',light,dark,edge,1.1);
        if(lights)for(let t of [-1,1])lantern(a+2,y+t*(l-2),h,2.8);
        if(tall){
            ridge(x,y,h,w+5,l+5,13,top);
            box(x-w+1,y-l+2,h+9,2*w-2,2*l-4,14,'#865937','#bf8a49','#815333',edge,1.2);
            for(let t=-l+3;t<l-10;t+=10)screen(x+w-.4,y+t,h+11,9,9);
            ridge(x,y,h+23,w+4,l+5,16,top);
        }else ridge(x,y,h+1,w+5,l+6,w*.8+5,top);
    }
    function gate(x,w,h,{tile=true,light=true,closed=false,top=tint,deep=6}={}){
        const side=x+deep,z=h+6;
        path([p(x,-w,0),p(side,-w,0),p(side,w,0),p(x,w,0)],'#59463966',null);
        for(let t of [-w,w]){
            box(x,t-2,0,deep,4,h,'#a39375',wallFace,wallSide,edge,1);
            box(side-1.6,t-2,0,3,4,5,'#b89f75','#867360','#63554a',ink,.82);
            seg([side+.9,t,4],[side+.9,t,h],ink,4.2);
            seg([side+1,t,4],[side+1,t,h],fort?'#69412f':'#97422a',2.8);
        }
        if(closed){
            box(x-1,-w,1,deep-2,w*2,h,'#593023',fort?'#6c4233':'#933b26','#3c211a',ink,1);
            for(let a=-w+2;a<w;a+=3.2){
                seg([side-3,a,3],[side-3,a,h-2],'#372923',.75);
                for(let zz=5;zz<h-2;zz+=6)oval(...p(side-3,a,zz),.75,1.1,'#c49254','#493325',.36);
            }
            seg([side-3,0,2],[side-3,0,h],ink,1.85);
            for(let a of [-3,3])oval(...p(side-2.5,a,h/2),1.8,2.25,'#472d1c','#d4ab6c',1);
        }else{
            box(x-deep/2,-w,0,deep,w*2,h,'#5e3521','#30271f','#39291d',ink,.9);
            for(let a of [-w+3,w-3])
                seg([x+deep*.55,a,2],[x+deep*.55,a,h-1],'#833c25',3.5);
        }
        box(x-1,-w-2,h,deep+3,2*w+4,6,'#be8650','#77341e','#542d1f',edge,1);
        box(side+2,-6,h+.2,1,12,5,'#b29657','#343735','#292b29','#ae7e3b',.9);
        for(let a of [-3,0,3])seg([side+3.3,a,h+1.6],[side+3.3,a,h+3.6],'#d6bc7c',.72);
        if(tile)ridge(x+deep*.5,0,z,deep*.5+6,w+9,12,top);
        if(light)for(let a of [-w,w])dressing(side+3,a,.67,()=>lantern(0,0,(h+2)/.67,4.4));
    }
    function locust(x,y,s=1,light=false){
        const [a,b]=p(x,y);
        c.save();c.translate(a,b);c.scale(s,s);
        shade(0,1,19,6,'#25201794');
        shape('M-6 2 Q-1-4 -2-12L-5-21L-16-32L-8-30L-4-26L-8-41L-2-36L3-25L12-31L16-39L17-30L7-20L4-8L6 2L2-1Z',
            blend(-4,0,6,0,'#483427','#765437','#a3834d'),ink,1.25);
        pen('M3-3L1-15L2-21 M0-7L-1-17L-5-23M-11-30L-3-23','#c29d61',.67);
        const colors=light?['#364a2e','#59703a','#808e46','#b6af5b']:['#263f30','#425d34','#657e44','#9ca654'];
        for(let k=0;k<7;k++){
            const x=[-20,20,1,12,-13,-4,4][k],y=[-34,-35,-51,-44,-43,-33,-48][k],r=10+rand(k*13)*3.6;
            oval(x,y,r,r*.71,colors[0],'#23322b',1);
            for(let j=0;j<7;j++){
                const u=x+r*Math.sin(j*4)*.72,v=y+r*Math.cos(j*4)*.46;
                oval(u,v,r*.57,r*.47,colors[0]);
                oval(u+.7,v-1.65,r*.49,r*.34,colors[1]);
                if(j%3)oval(u+1,v-3.4,r*.36,r*.25,colors[2]);
                if(j%2)oval(u+3,v-4.5,1.8,.83,colors[3]);
            }
        }
        c.restore();
    }
    // Wind from the drawbridge carries the outer sprays over the moat.
    function waterWillow(seed=0,flip=1){
        c.save();c.translate(-4,-13);c.scale(flip,1);
        shade(0,0,10.5,2.9,'#28473393');
        shape('M-7 1 Q-2-5-4-20 L-10-39 Q-14-45-19-47 L-14-49 L-7-42 L-4-49 L-6-58 L-1-56 L2-43 L9-47 L15-56 L14-46 Q4-38 4-26 Q5-19 2-9 L6 2 L0-2Z',
            blend(-5,-16,4,-18,'#433627','#967342','#b5924d','#4b4126'),ink,1);
        pen('M-2-6 Q1-17-2-29L-5-37 M-4-27L-6-36 M0-30L5-43','#604827',1);
        pen('M2-2L0-11L2-19M-3-23L-4-32L-9-40','#d7b567',.75);
        for(let i=0;i<5;i++){
            const u=[-18,13,-6,-10,5][i],v=[-49,-56,-61,-45,-52][i];
            c.save();c.translate(u,v+3*rand(7*i+seed));if(i%2)c.scale(-1,1);
            shape('M-15 0Q-9-9 0-5Q12-5 13 4Q5 1 1 7Q-4 2-14 4Z',i%2?'#48612c':'#345533','#294a34',.8);
            wash('M-13 .5 Q-6-11 1-6Q7-7 10-1 Q1-5-2 1 L-3-2Z',i%2?'#718c37':'#81964a');
            for(let a=0;a<7;a++){
                let x=-13+4.2*a,y=1-3*rand(10+seed+a*2),l=9+(i<3?16:27)*rand(a+seed+31*i);
                let r=rand(7*a+seed-i)*3;
                const pos=t=>[x-(2+r)*Math.sin(Math.PI*t*.75)+2*t*t,y+l*t];
                let [k,m]=pos(1);
                pen('M'+x+' '+y+' q'+(-5+r)+' 2 '+(k-x)+' '+(m-y),a%2?'#47612b':'#78953a',1.05);
                for(let j=1;j<l/3.1;j++){
                    let [v,w]=pos(j*3.1/l),tip=1.65*(j%2?1:-1);
                    line([v,w],[v+tip,w+3.45],j%3?'#94a74b':'#556f34',1.06);
                }
            }
            c.restore();
        }
        c.restore();
    }
    function pond(){
        const bank='M-101-6 Q-104-12-93-19L-61-35Q-54-43-33-48L-15-57Q-7-62 11-58L39-49Q53-49 69-38L90-26Q108-21 105-10L96-2Q89 5 76 8L49 27Q31 38 9 39L-9 42Q-25 42-42 31L-74 23Q-90 19-94 7Z';
        shape(bank,'#a69057','#866b396d',2.7);
        c.save();c.clip(new Path2D(bank));
        const water='M-97-6Q-96-16-77-20L-39-42L0-58L55-41L92-26Q113-14 86-5L68 8L31 29Q14 38-10 38Q-24 38-40 29L-79 15Z';
        shape(water,blend(20,-40,28,39,'#315959','#2f6e66','#4d9780','#62a88d'),'#bfbe79',3);
        c.clip(new Path2D(water));
        wash('M-86-11L-5-50L78-16L81-9L39 16L1 31L-44 15L-74 1Z','#1d49468e');
        for(let j=0;j<94;j++){
            const x=rand(j)*180-91,y=rand(j+552)*80-44;
            line([x,y],[x+2+rand(j+54)*6,y-.4],j%3?'#cce8bd82':'#2b645a90',.8);
        }
        c.restore();
        for(let j=0;j<23;j++){
            const x=-70+rand(4+j)*146,y=32-Math.abs(x)*.39;
            if(x>22&&x<59)continue;
            oval(x,y,2.83,1.21,'#517646','#2b6142',.75);
            if(j%7===0)oval(x+.6,y-2.2,1.41,1.72,'#e7a591');
        }
        for(let [x,y]of [[-84,14],[-55,28],[-13,39],[10,36],[68,8],[94,-11]]){
            for(let j=-2;j<=2;j++)pen('M'+(x+j*1.9)+' '+(y+.8)+' q0-6 '+(j*1.66)+' '+(-4-rand(x+j)*6),j%2?'#45613b':'#9b9a47',1.45);
            oval(x-2,y+1,3.2,1.36,'#907b55',edge,.6);
        }
    }
    function bridge(){
        for(let s of [-1,1])box(39,s*8-1,-3,31,2,6,'#b08857','#775333','#583d29',edge,.89);
        for(let i=0;i<8;i++)box(38.5+i*4,-9.5,2,4,19,1.5,i%3?'#be864d':'#c8975f','#88542f','#6f492e',edge,.8);
        for(let s of [-1,1]){
            for(let i=0;i<14;i++){
                let t=i/14,a=[43+24*t,s*9,21-17*t-2*Math.sin(t*Math.PI)];
                oval(...p(...a),1.17,1.16,i%2?'#a19c80':'#4e4a3d','#3b352a',.62);
            }
            box(65,s*9-1,2,3,2,4,'#cd9c58','#775233','#58371c',ink,.8);
        }
    }
    function vat(x,y,s){
        const [u,v]=p(x,y,1);
        c.save();c.translate(u,v);c.scale(s,s);
        oval(1,0,7.8,3.2,'#3c261986');
        shape('M-4-11Q-9-8-5-1Q0 2 5-1Q9-8 4-11Z',blend(-6,0,5,0,'#331e19','#773b24','#aa5a2b','#532819'),ink,.95);
        oval(0,-10,5,2.24,'#352719','#b49663',.8);
        wash('M-5-10L-6-7L-2-8L1-5L3-8L6-8L5-11Z','#9e2b22');
        oval(0,-11,5.5,2.1,'#cb4623',edge,.78);
        pen('M-2-7L1-5L-2-7L-4-6M4-6v1','#ffb862',.74);c.restore();
    }
    function gable(x,y,w,h){
        // Rectilinear fire wall, visible above the side of the tiled roof.
        const profile=[[-w,0],[-w,h],[-w-1,h+3],[-w*.68,h+3],[-w*.68,h+8],[-w*.35,h+8],[-w*.35,h+14],
            [w*.35,h+14],[w*.35,h+8],[w*.68,h+8],[w*.68,h+3],[w+1,h+3],[w,h],[w,0]];
        const edgePoints=profile.map(([t,z])=>p(x+t,y,z));
        path(edgePoints,'#c9c4a9','#423831',1.1);
        path(edgePoints.slice(1,-1),null,'#242b2d',2.95,false);
        path(edgePoints.slice(1,-1).map(([u,v])=>[u,v-1]),null,'#778287',1.1,false);
        for(let t of [-.5,0,.5])screen(x+t*w-3,y+.2,11,6,10,false);
        seg([x-w,y,5],[x+w,y,5],'#6d6052',3);
    }
    function mansions(){
        const zhuang=id==='juxian';
        walk(-40,-46,84,92);pathTo(46);
        apron(-40,-45,82,4,13,true);
        if(zhuang){
            locust(-42,-20,.78);locust(6,-49,.68,true);
            hall(-18,0,17,33,27,{open:true,tall:true,lights:true});
            hall(12,-31,14,10,20,{top:'blue'});
            // The courtyard and wine crocks are visible on the approach.
            for(let j=0;j<4;j++)vat(8+2*j,-16+10*j,.7);
            vat(18,-6,.81);vat(19,-18,.82);
            apron(-39,41,83,5,14,true);
            for(let x=-34;x<33;x+=18)box(x,45,0,3,3,15,'#88745a','#9b7242','#724227',edge,.86);
            apron(39,-46,5,32,12);apron(39,14,5,32,12);
            gate(39,14,15,{top:'blue'});
            shrine(48,-18,.59);shrine(48,18,.59);
            locust(-16,53,.65,true);
            pennon(10,44,0,43,'#862919',-1);
            vat(32,35,.8);vat(26,40,.98);
        }else{
            locust(-30,-38,.9,true);
            hall(-21,2,15,32,31,{top:'slate',open:true,red:false});
            gable(-21,35,18,35);
            hall(12,-32,16,9,21,{red:false});gable(12,-22,17,20);
            hall(14,30,15,9,23,{red:false});gable(14,40,16,24);
            dressing(23,-13,.61,()=>sacks(0,0));
            apron(-40,43,84,4,16,true);apron(40,-45,5,33,18);apron(40,12,5,35,18);
            gate(39,12,22,{light:false,closed:true,tile:false});
            ridge(42,0,28,6,18,7,'slate');
            for(let y of [-40,-25,21,36])seg([45.6,y,8],[45.6,y,13],'#675445',1.46);
            for(let y of [-18,18])dressing(51,y,.59,()=>sacks(0,0));
            locust(-11,49,.58);
        }
    }
    function ice(){
        // A narrow summit, three winding drums, and a suspended basket.
        shade(4,-4,91,49,'#4051649e');
        shape('M-93 -7L-68-30L-52-71L-31-81L12-85L49-68L56-43L81-21L91 11L51 21L23 35L-24 28L-69 17Z',
            blend(-76,-22,60,-5,'#617789','#3c5262','#788fa1','#56687a','#a7bbc6'),'#314856',1.88);
        const rock=['#41566b','#536e86','#6f8a9f','#97afc1','#aec8d3'];
        for(let i=0;i<9;i++){
            const t=-74+17*i,y=-32-Math.max(0,42-Math.abs(t)*.56),e=30-Math.abs(t)*.2;
            path([[t,y],[t+14,y-3],[t+21,(e+y)*.5],[t+16,e-7],[t+3,e],[t-4,e-36]],rock[(i*3+1)%5],'#394f5b',.8);
            path([[t,y],[t+12,y+1],[t+9,y+26],[t+2,e-8],[t-3,e-38]],i%2?'#4a6074':'#d5e6e395',null);
        }
        for(let j=0;j<14;j++){
            const x=-88+13*j,y=26-Math.abs(x)*.17+rand(j)*7;
            shale(kit,x,y,.68+rand(j+23)*.84,true);
        }
        pathTo(78,140,true);
        dressing(-1,57,.84,()=>spruce(0,0,1,true));
        dressing(21,57,.64,()=>spruce(0,0,1,true));
        dressing(33,-34,.56,()=>spruce(0,0,1,true));
        c.save();c.translate(0,-50);c.scale(.85,.85);
        shape('M-80-13L-45-36L-24-38L-6-53L23-41L56-30L72-7L57 0L44 0L28 10L-3 16L-25 9L-53 3Z',
            blend(-31,-14,48,-23,'#adc6ce','#e2edee','#f8f6ef'),'#415d72',1.4);
        pen('M-74-12L-56-5L-36 0M-25 6L-3 13L15 10M28 6L43-2L57-3L66-9','#faf9f0',2.15);
        hall(-2,0,15,26,25,{lights:true,open:true});
        railing(26,9,2,18);railing(25,-27,2,18);
        for(let v of [-9,-1,7]){
            box(23,v,0,6,5,6,'#704928','#986639','#613a27',edge,.73);
            const [u,j]=p(28,v,7);
            oval(u,j,4,3.86,'#b2834d',edge,1.2);oval(u,j,1.56,1.69,'#604533');
        }
        c.restore();
        for(let j of [-1,1]){
            pen('M'+(25+j*5)+' -49l4 8v40','#43362c',2.36);
            pen('M'+(25+j*5)+' -49l4 8v40','#d7b470',.87);
        }
        shape('M17-6Q28 1 41-6L38 5Q28 10 21 6Z','#bd8547',edge,1.4);
        for(let u=21;u<40;u+=3.7)line([u,-3],[u*.77+7,6],'#734523',.9);
        oval(29,-6,12,3.32,'#614127','#e8c283',1.1);
        pen('M19 1Q28 5 39 1','#eeb962',1.25);
    }
    function mountainPass(){
        pathTo(31,142,true);
        function crag(x,y,h,scale){
            c.save();c.translate(x,y);c.scale(scale,h/69);
            shape('M-24-1L-11-40L-9-58L-3-65L10-69L21-58L21-32L32-4L18 5L-12 2Z',
                blend(-28,-30,36,-30,'#706648','#9b8258','#544737','#8e7249','#b09163'),edge,1.35);
            wash('M-20 -3L-7-37L-4-59L6-62L2-19L-9-3Z','#a69569');
            wash('M5-51L12-62L15-52L11-11L6 3L-1 2Z','#483e3290');
            pen('M-4-4L3-23L8-42M11-59L15-48L13-37M22-20L19-14L20-4','#dfbf86',1);
            shape('M-3-65L10-69L21-58L15-55L11-61L0-58L-9-58Z','#bba074','#574837',.9);
            c.restore();
            for(let i=-1;i<=1;i++)shale(kit,x+16*i,y+5,1+rand(Math.trunc(x+i)));
        }
        crag(32,-34,81,1);
        crag(67,-13,82,.75);
        crag(-39,-25,65,1.24);
        crag(-69,0,66,.73);
        walk(-11,-34,34,72);
        // The gate spans the road between two slopes. Short stepped
        // crenellations recede into the rock on each side.
        for(let k=0;k<2;k++){
            const y=k===0?-64:-39,z=k===0?45:34;
            box(-2,y,0,18,29,z,'#a89b7e','#8e7c61','#675d48',ink);
            course(-2,y,18,29,z,true);
            for(let n=0;n<4;n++)box(11,y+n*7,0+z-1,5,4,6,'#c4af86','#8e7c62','#615744',edge,.86);
        }
        gate(6,12,28,{tile:false,light:false,closed:true,deep:15});
        box(-7,-22,29,33,44,7,'#bea575','#86734f','#655642',edge,1.2);
        box(-10,-24,35,39,48,3,'#b6a179','#948467','#6b6052',edge,1.13);
        c.save();c.translate(18,-34);c.scale(.72,.72);
        hall(-8,0,18,26,19,{top:'slate',tall:true});
        c.restore();
        for(let n=0;n<6;n++){
            const y=n*8-23;
            box(24,y,37,6,5,5,'#bea475','#8e7f65','#775c4a',ink,.85);
        }
        for(let k=0;k<2;k++){
            const y=k===0?11:36,z=k===0?33:40;
            box(-2,y,0,18,29,z,'#a89b7e','#8e7c61','#675d48',ink);
            course(-2,y,18,29,z,true);
            for(let n=0;n<4;n++)box(11,y+n*7,z-1,5,4,6,'#c4af86','#8e7c62','#615744',edge,.86);
        }
        pennon(12,48,40,29,'#7f2c23',-1);pennon(12,-47,45,32,'#9b3924',1);
        crag(-62,27,54,.91);
        crag(66,6,41,.73);
        for(let j=0;j<7;j++)shale(kit,-71+14*j,31-j*.62,.54+rand(56+j)*.6);
    }
    function encampment(){
        const west=id==='tieyan';
        shade(8,-4,99,40,'#765d3e76');
        for(let i=0;i<88;i++){
            const x=rand(i*3)*181-88,y=rand(i+141)*58-33;
            const color=west?'#c8a66687':'#b5b45788';
            line([x,y],[x+4,y],color,1.25);
            if(i%3===0)line([x,y],[x-1,y-4],west?'#8c6d40':'#68783a',1);
        }
        const tent=(x,y,s,kind)=>{c.save();c.translate(x,y);c.scale(s,s);felt(c,kind);c.restore()};
        if(west){
            tent(-18,-31,.39,'camp');tent(20,-32,.41,'west');
            tent(-56,-17,.55,'west');tent(60,-14,.53,'camp');tent(-4,3,.75,'west');
            tent(-46,22,.49,'camp');
            dressing(47,-15,.58,()=>sacks(0,0));
            dressing(48,7,.54,()=>sacks(0,0));
            vat(46,-24,.78);
        }else{
            tent(-30,-32,.46,'steppe');tent(22,-34,.48,'camp');tent(64,-12,.49,'steppe');
            tent(-60,-6,.49,'camp');tent(-1,7,.86,'steppe');
            pennon(-13,45,0,71,'#285760',-1);
            for(let y of [-47,38])railing(33,y,0,26,false);
            dressing(51,-21,.6,()=>sacks(0,0));
        }
        // Hoof prints and a flattened path replace paving at the camps.
        for(let j=0;j<25;j++){
            let x=48+3.56*j,y=x*.47-8+Math.sin(j*.6)*1.8;
            oval(x,y+(j%2?4:-3),1.67,1.1,'#5f4e369e');
            oval(x+1.5,y+(j%2?5:-2),1.13,.59,'#d8c88e9e');
        }
    }
    shade(-1,-7,108,57,'#34271895');
    if(id==='juxian'||id==='wen')return mansions();
    if(snow)return ice();
    if(id==='yanmen')return mountainPass();
    if(id==='mobei'||id==='tieyan')return encampment();
    if(lake){
        pond();
        pathTo(66,140,true);
        walk(-36,-36,74,72);
        dressing(-15,-49,.83,()=>waterWillow(5));
        apron(-37,-36,5,72,14);
        apron(-34,-40,69,5,14,true);
        hall(-13,-1,14,27,28,{open:true,red:false,lights:true});
        hall(15,-26,12,7,17,{red:false});
        dressing(-32,39,.89,()=>waterWillow(17,-1));
        apron(-36,32,70,5,14,true);
        for(let i=-29;i<29;i+=14){
            const q=p(i,37,9.3);
            oval(q[0],q[1],2.66,3.2,'#33463f','#e0dabc',.9);
            line([q[0],q[1]-2],[q[0],q[1]+2],'#948760',.83);
        }
        apron(33,-36,5,25,14);apron(33,11,5,25,14);
        gate(34,11,20);
        bridge();
        dressing(28,-50,.81,()=>waterWillow(1));
        dressing(24,52,.83,()=>waterWillow(3,-1));
        return;
    }
    if(fort){
        pathTo(48);
        walk(-40,-48,84,96);
        apron(-43,-49,6,98,24);
        apron(-38,-49,83,6,24,true);
        hall(-14,-3,17,31,37,{red:false,open:true});
        hall(19,-31,12,10,22,{red:false,top:'bronze'});
        hall(11,32,18,9,21,{red:false,top:'bronze'});
        apron(-42,44,86,6,25,true);
        apron(39,-49,6,36,25);
        apron(39,13,6,37,25);
        for(let x of [-39,41]){
            const y=x===41?-46:46;
            box(x-5,y-6,1,11,12,30,'#9f865d','#917756','#66533e',edge,1);
            box(x-6,y-7,28,13,14,5,'#bc9565','#6f4a32','#533a2b',edge,.9);
            ridge(x,y,32,9,10,9,'slate');
        }
        gate(38,13,25,{light:false,closed:true,deep:10});
        for(let y of [-19,19]){
            box(44,y-2,1,4,4,27,'#b6a27a','#af8d65','#755b3e',edge,1);
            box(42,y-3.5,26,8,7,3,'#b89b71','#6c513c','#5d4534',edge,.83);
        }
        return;
    }
    if(lu){
        pathTo(45);
        walk(-42,-46,86,92);
        locust(-49,-8,1.07);
        locust(-12,-54,.98,true);locust(16,-55,.79);
        apron(-40,-46,84,4,13,true);
        hall(-26,-21,13,18,30,{top:'slate'});
        hall(-26,19,13,17,29,{top:'slate'});
        hall(-10,-1,15,28,34,{open:true,lights:true});
        hall(15,-31,15,10,20,{top:'jade'});
        hall(15,31,15,10,20,{top:'jade'});
        apron(-42,42,82,4,12,true);
        apron(39,-46,5,34,12);
        apron(39,12,5,34,12);
        gate(38,12,16);
        locust(-33,48,.78,true);locust(-9,51,.72);locust(32,49,.56,true);
        locust(39,-44,.68);
        return;
    }
}

