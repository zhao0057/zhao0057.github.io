import {makeCanvas,shade} from '../art/cast.mjs';
import {random} from './terrain.mjs';
import {brush,iso as P,walnut,brick,lacquer,wrought} from './ink.mjs';
import {winter} from './winter.mjs';

// Local illustrations. They are baked at two samples per logical pixel once
// when entering a room. They carry no script, hit target, text or state.
const cutouts=new Set(('snowinn snowhome snowfence snowgrass stain doublecage barrels torch hatch ironwindow memorial shrinecandles seat chair post incense '+
    'cupboard coffin stonebox mirror winestandard waterfall oars chips twocups pledge letterdesk lowtable zither sweets training bag patches dish '+
    'highstand greenflag whiteflag blackflag ginkgo peony giftbox spearwall tigerflag craneflag swallowflag brick imperialdesk sedan curtain straw ashes wheelmark leaves').split(' '));
const vast=new Set(['snowinn','snowhome','highstand','ginkgo','waterfall','doublecage']);
const iron='#1f272f',gold='#eaba67',white='#fbeacc',cedar='#81412a';
export function woodcut(q,venue){
    if(!cutouts.has(q.kind))return null;
    const k=q.kind,large=vast.has(k),tall=k==='highstand'||k==='ginkgo';
    const w=large?452:266,h=tall?525:large?363:278,foot=h-(large?113:70),res=1.9;
    const img=makeCanvas(w*res,h*res),c=img.getContext('2d'),r=random(q.seed);
    c.setTransform(res*(q.flip?-1:1),0,0,res,w*res*.5,foot*res);
    const {poly,line,rod,oval,box,grad,ink}=brush(c);
    const jet=(a,b,width=6,glint=true)=>{
        const x=P(...a),y=P(...b);
        line(x,y,iron,width+2);line(x,y,'#46535b',width);
        if(glint)line([x[0]-1,x[1]-1],[y[0]-1,y[1]-1],'#899390',width*.23);
    };
    const light=(x,y,f=1)=>{
        shade(c,x,y,43*f,62*f,.4,0,'248,159,63');
        oval(x,y,4.3*f,9.5*f,'#fd9b2e',null,0,.21);
        oval(x,y+1,2.7*f,6*f,'#fff1a5');
    };
    function barrel(x,y,z){
        const [u,v]=P(x,y,z);
        shade(c,u+6,v+2,40,16,.49);
        for(let i=0;i<13;i++){
            const p=(i,h)=>[u+Math.cos(i*Math.PI/13)*(h===20?21:18),v-h+8*Math.sin(i*Math.PI/13)];
            poly([p(i,0),p(i+1,0),p(i+1,20),p(i+1,43),p(i,43),p(i,20)],i%2?'#835334':'#9d673f',ink,1.08);
            for(const m of [4,34])poly([p(i,m),p(i+1,m),p(i+1,m+4),p(i,m+4)],'#465055',iron,.8);
        }
        oval(u,v-43,19,9,'#ba8550',ink,2.1);
        for(let i=-2;i<3;i++)line([u+i*6-3,v-49],[u+i*6+2,v-36],'#704d34',1.25);
        oval(u+8,v-43,4,2.2,'#4f3122',ink);
    }
    function bench(z=29,a=21,b=30,top=walnut){
        shade(c,7,4,(a+b)*1.4,(a+b)*.58,.5);
        for(const i of [-a+3,a-7])for(const j of [-b+3,b-7])box(i,j,0,5,5,z-2,top);
        for(const x of [-a+4,a-5])rod([x,-b+3,9],[x,b-4,9],ink,3.6);
        box(-a+2,-b+2,z-9,2*a-4,2*b-4,7,top);
        box(-a,-b,z-4,2*a,2*b,4,top);
        rod([-a,b,z],[a,b,z],'#da9d56',1.8);
        rod([a,-b,z],[a,b,z],'#b57c46',1.8);
    }
    function bowl(x,y,z,n=6,t='#bad4ce'){
        const [u,v]=P(x,y,z);
        oval(u+2,v+1,n+2,n*.5,'#3e231d72');
        oval(u,v-n*.65,n,n*.84,t,ink,1);
        oval(u,v-n,n,n*.5,white,ink,1);
        oval(u,v-n,n*.7,n*.31,'#8b5030');
    }
    function gourd(x,y,z){
        const [a,b]=P(x,y,z);
        oval(a,b-8,8,9,'#d7973c',ink,1.35);
        oval(a,b-19,6,7,'#c97528',ink,1.24);
        line([a-3,b-10],[a-4,b-6],'#ffe093',2.4);
        line([a-5,b-14],[a+5,b-14],'#7e1b1c',2.6);
        line([a,b-28],[a,b-23],'#703b1e',4.3);
    }
    if(k.startsWith('snow'))winter(c,q,r);
    else if(k==='stain'){
        for(let j=0;j<17;j++){
            const u=r()*72-36,v=u*.31+(r()-.5)*15;
            oval(u,v,1+r()*3.45,1+r()*1.76,r()>.3?'#962d2bcc':'#6f2b32e6',null,0,.34);
        }
    }else if(k==='ashes'||k==='straw'||k==='leaves'){
        const straw=k==='straw',ash=k==='ashes';
        for(let i=0;i<(straw?57:31);i++){
            const x=r()*108-54,y=r()*35-17;
            if(straw)line([x,y],[x+r()*21-7,y-r()*9],i%3?'#cfad6db7':'#6d492fc5',1.2);
            else oval(x,y,1+r()*5,.75+r()*1.74,ash?'#392520bb':i%3?'#c8932a':'#d6ae50',null,0,r()-.5);
        }
    }else if(k==='wheelmark'){
        for(const y of [-16,16])for(let i=-60;i<60;i+=6){
            rod([i,y,0],[i+4,y,0],'#251d1536',4);
            rod([i,y-1,-1],[i+4,y-1,-1],'#ffdda145',1.26);
        }
    }else if(k==='doublecage'){
        shade(c,12,5,174,70,.63);
        box(-69,-69,-1,138,138,7,wrought,iron,2.8);
        for(let i=-61;i<68;i+=11)jet([i,-67,6],[i,67,6],2,false);
        const frame=(n,h,back)=>{
            for(const f of [0,1]){
                const part=(d,z)=>f?[d,n*back,z]:[n*back,d,z];
                const pieces=n>50?11:7;
                for(let i=0;i<=pieces;i++){
                    const x=2*i*n/pieces-n;
                    jet(part(x,6),part(x,h),i%pieces===0?6:n>50?3.45:2.4,i%3!==2);
                }
                for(const z of [8,20,h-13,h])jet(part(-n,z),part(n,z),z===h?6:3.55);
                for(const i of [-n,n])for(const z of [10,h-12]){
                    oval(...P(...part(i,z)),4.5,5.4,'#5c6972',iron,1.5);
                    oval(...P(...part(i,z+1)),1.86,1.6,'#afab9a');
                }
            }
        };
        frame(66,132,-1);frame(37,81,-1);
        box(-36,-36,8,72,72,6,['#9f7654','#664530','#483626']);
        frame(37,81,1);
        for(let i=-30;i<37;i+=12)jet([-37,i,81],[37,i,81],2.2);
        frame(66,132,1);
        for(let i=-55;i<66;i+=16)jet([i,-66,132],[i,66,132],2.3);
        for(let i=-4;i<=4;i++){
            const [x,y]=P(68,i*6,48+Math.abs(i*2.55));
            oval(x,y,5,3.3,null,iron,3.4,i*.48);oval(x,y,5,3.3,null,'#acb0ac',1.35,i*.48);
        }
        const [x,y]=P(68,0,47);
        oval(x,y+6,7,9,null,iron,4);oval(x,y+6,7,9,null,gold,1.8);
        box(65,-10,24,7,20,13,['#dbad63','#986137','#b9823c']);
        oval(...P(72,0,31),2.4,3.38,iron);
    }else if(k==='barrels'){
        barrel(-13,-13,0);barrel(15,14,0);barrel(-17,21,0);
        if(!q.flip)barrel(2,4,42);
    }else if(k==='hatch'){
        shade(c,5,3,99,44,.55);
        box(-41,-41,-4,82,82,9,brick);
        poly([P(-32,-32,6),P(-32,32,6),P(32,32,6),P(32,-32,6)],'#10181f',iron,2.6);
        for(let j=-30;j<=24;j+=9){
            const x=(j+30)*.5;
            rod([j,-28,5],[j,27-x,5],j>12?'#897764':'#43474c',5.4);
            rod([j,-28,6],[j,27-x,6],'#b6aa8c80',1.2);
        }
        for(let i=-34;i<=34;i+=8.5)jet([-35,i,7],[-44,i,64],3.3);
        for(const [x,z] of [[-35,7],[-36,14],[-43,58],[-44,64]])jet([x,-34,z],[x,34,z],4.6);
    }else if(k==='ironwindow'){
        box(-14,-39,0,5,78,99,brick);
        poly([P(-7,-29,26),P(-7,29,26),P(-7,29,86),P(-7,-29,86)],'#1b2930',iron,3);
        for(let i=-27;i<=27;i+=9){
            const b=i===0?4:i===9?-4:0;
            jet([-6,i,25],[-6,i+b,51],3.6);jet([-6,i+b,51],[-6,i,86],3.6);
        }
    }else if(k==='torch'){
        shade(c,7,6,27,11,.42);box(-8,-8,0,16,16,6,wrought);
        jet([0,0,4],[0,0,72],5.4);
        for(let i=-2;i<3;i++)line([0,-51],[5*i,-69],iron,3.2);
        oval(0,-69,11,4,'#76391e',iron,2);
        light(0,-82,1.67);
    }else if(k==='post'){
        shade(c,14,4,55,24,.54);
        box(-14,-14,1,28,28,9,brick);
        box(-10,-10,10,20,20,133,wrought);
        for(const z of [14,21,118,129,137]){
            box(-12,-12,z,24,24,4,wrought);
            for(const i of [-6,6])oval(...P(i,12,z+2),1.54,1.8,'#99a89c',iron,.8);
        }
    }else if(k==='incense'){
        // A wide, open bronze censer heavy enough to lift, with ash inside.
        shade(c,4,2,51,25,.57);
        const patina=grad([-27,-15],[26,-6],'#304743','#7e986e','#4d6f60','#28382f');
        for(const x of [-16,1,16]){
            const y=x===1?8:1;
            line([x,-19],[x*1.4,y],ink,8);
            line([x,-19],[x*1.4,y],'#586a4d',4.8);
            oval(x*1.4,y,5,2.4,'#48604a',ink);
        }
        for(const m of [-1,1]){
            oval(m*28,-38,10,12,null,ink,7);
            oval(m*28,-38,10,12,null,'#7c885b',4);
        }
        oval(0,-25,30,20,patina,ink,2.2);
        for(const h of [17,27])oval(0,-h,28,h*.28,null,'#a5985d',1.9);
        for(let x=-20;x<23;x+=10)oval(x,-16-Math.abs(x)*.09,2.6,2.8,'#bd9b54',ink,.8);
        oval(0,-36,29,10.5,'#a29b68',ink,2.3);
        oval(0,-36,24,8,'#898780','#2c372a',2);
        for(let i=0;i<54;i++)oval((r()-.5)*34,-36+(r()-.5)*9,1+r(),1,i%3?'#c6c0aa':'#695447');
        if(venue.stage!=='study')for(let i=-2;i<=2;i++)line([i*4,-36],[i*7,-60+r()*9],cedar,1.6);
    }else if(k==='memorial'){
        // A weathered votive figure, incense tray and carved stone foot.
        shade(c,13,4,136,55,.64);
        for(let j=0;j<3;j++)box(-43+j*3,-43+j*3,j*9,86-j*6,86-j*6,9,brick,ink,2);
        box(-32,-32,27,64,64,28,['#be9358','#84442c','#652e20']);
        for(let j=-25;j<30;j+=10){
            rod([j,32,30],[j,32,53],gold,1.6);rod([32,j,30],[32,j,53],'#ba8140',1.6);
        }
        box(-37,-37,55,74,74,5,['#e1b064','#b7723c','#80572d']);
        const robe=grad([-53,-82],[56,-117],'#604f42','#a58559','#b89562','#5c4739');
        poly([[-49,-93],[-38,-113],[-33,-140],[-12,-149],[15,-148],[36,-137],[40,-114],[49,-83],[25,-72],[1,-76],[-32,-78]],robe,ink,3);
        for(let j=-3;j<=3;j++)line([j*6,-114],[j*10,-83],'#57422f',2);
        poly([[-9,-145],[0,-121],[15,-144],[7,-112],[-16,-136]],'#ccb17c','#4e382a');
        oval(1,-154,15,16,'#bc976e',ink,2);
        poly([[-17,-167],[-12,-181],[13,-180],[18,-165],[13,-161],[-14,-162]],'#645849',ink,2);
        for(const m of [-1,1]){
            line([m*23,-125],[m*5,-118],'#674c33',12);
            line([m*23,-129],[m*5,-122],'#c59f68',7);
            line([m*4,-156],[m*10,-157],'#4a362b',1.9);
        }
        poly([[-10,-149],[1,-145],[11,-149],[8,-136],[2,-128],[-5,-138]],'#514334',ink);
        oval(0,-119,11,5,'#a68662',ink,1.8);
        box(-26,17,60,47,14,4,walnut);
    }else if(k==='shrinecandles'){
        shade(c,5,2,25,12,.56);
        for(const x of [-11,10]){
            oval(x,0,9,4,'#ae7943',ink,1.5);
            line([x,0],[x,-21],ink,5);line([x,0],[x,-21],'#b48750',2.7);
            oval(x,-21,7,3,'#c79550',ink,1.4);line([x,-23],[x,-36],'#b13929',5.4);
            line([x,-35],[x,-39],ink,1.3);
        }
    }else if(k==='seat'||k==='chair'){
        bench(k==='seat'?8:23,13,14,k==='seat'?walnut:lacquer);
        if(k==='seat')box(-12,-13,8,24,26,4,['#ac803f','#754625','#663421']);
        else{for(const j of [-11,11])box(-13,j,21,4,4,36,lacquer);box(-13,-13,39,6,26,18,lacquer)}
    }else if(k==='twocups'||k==='dish'||k==='sweets'||k==='letterdesk'||k==='lowtable'||k==='zither'||k==='patches'||k==='imperialdesk'||k==='pledge'){
        const low=venue.wall==='shrine'||k==='lowtable',z=low?11:35,a=low?24:22,b=k==='zither'?46:k==='patches'?34:29;
        const special=k==='sweets'||k==='imperialdesk';
        bench(z,a,b,special?lacquer:walnut);
        if(special){
            const silk=k==='sweets'?'#356264':'#b78224';
            box(-a,-b,z-1,2*a,2*b,2,[silk,silk,silk]);
            for(const flip of [false,true]){
                const m=flip?a:b;
                const pt=(x,h)=>flip?P(x,b,h):P(a,x,h);
                poly([pt(-m,z+1),pt(m,z+1),pt(m,4),pt(-m,4)],silk,ink,1.45);
                for(let i=-m+4;i<m;i+=4)line(pt(i,z),pt(i,7),'#10071140',2.1);
                line(pt(-m,9),pt(m,9),gold,2.4);
            }
        }
        if(k==='twocups'||k==='lowtable'){
            bowl(11,-10,z);bowl(11,12,z);
            if(k==='twocups')gourd(-10,-14,z+1);
            for(const y of [-18,18])for(const i of [0,3])rod([1,y+i,z+2],[18,y+i,z+2],ink,1.6);
            for(let j=0;j<2;j++){
                const [x,y]=P(-9,2+16*j,z+2);
                oval(x,y,11,5,white,'#4d503c',1.36);
                for(let i=0;i<11;i++)oval(x+r()*13-7,y-r()*4,2.7,1.62,i%2?'#487043':'#b75f31');
            }
        }else if(k==='sweets'||k==='dish'){
            const [x,y]=P(0,0,z+1);
            oval(x,y,19,9,'#cce2da',ink,1.72);
            for(let i=0;i<12;i++)oval(x+(r()-.5)*26,y-r()*9,3.8,2.6,k==='dish'?i%2?'#739552':'#c18137':i%2?'#e3b158':'#f8e3ba','#845231',.9);
        }else if(k==='zither'){
            box(-12,-44,z,24,88,7,['#542723','#3a211e','#281a1c']);
            for(let i=-9;i<=9;i+=3)rod([i,-42,z+8],[i,42,z+8],white,1);
            for(let i=-34;i<35;i+=7)oval(...P(10,i,z+9),1.53,1.2,white);
        }else{
            box(-16,-22,z+2,32,44,1.5,[white,'#aa8064','#8f6e55']);
            if(k==='patches'){
                for(let i=0;i<22;i++){
                    const x=r()*23-11,y=r()*32-16;
                    poly([P(x,y,z+4),P(x-3,y-2,z+4),P(x+2,y-6,z+4),P(x+5,y+1,z+4),P(x+2,y+3,z+4)],i%3?'#c39b62':'#947144','#62513d',.75);
                }
                line(P(-7,-19,z+6),P(-13,-5,z+8),'#755841',1.3);
            }else{
                for(let j=-12;j<12;j+=4)rod([j,-17,z+4],[j,r()*12,z+4],'#46392f',1.35);
                for(let j=0;j<3;j++)box(-16,9,z+5*j+3,19,12,5,['#475464','#b8ae95','#3c4b58']);
                bowl(14,12,z+1);
            }
        }
    }else if(k==='coffin'||k==='stonebox'||k==='giftbox'){
        const big=k==='coffin',tiny=k==='giftbox',a=big?24:tiny?12:19,b=big?54:tiny?19:23,z=big?29:tiny?10:19;
        const col=big?['#733922','#4b2920','#372521']:tiny?['#b14535','#802828','#5c1d1f']:brick;
        shade(c,7,3,(a+b)*1.32,(a+b)*.56,.54);
        box(-a,-b,0,2*a,2*b,z,col);
        if(big||tiny){
            box(-a-2,-b-2,z,2*a+4,2*b+4,tiny?4:8,col);
            box(-a+3,-b+1,z+(tiny?4:8),2*a-6,2*b-2,tiny?1:4,col);
            for(const j of [1,-1])rod([-a,j*b*.63,z+4],[a,j*b*.63,z+4],tiny?gold:'#3c251f',tiny?2:3.6);
        }else{
            box(-a+3,-b+3,z,2*a-6,2*b-6,1,['#3a3833',ink,ink]);
            box(-a-5,-b,z,4,2*b,a*1.7,col);
        }
    }else if(k==='mirror'||k==='cupboard'){
        const glass=k==='mirror';
        if(glass){
            bench(31,19,26);
            oval(-8,-63,26,33,'#c38748',ink,2.1,-.21);
            oval(-8,-63,21,28,grad([-15,-77],[7,-49],'#577581','#e5daae','#b9a26d'),ink,1.6,-.21);
            line([-20,-71],[-11,-84],'#eee5c4',2);
        }else{
            shade(c,8,6,95,41,.55);
            box(-15,-46,0,30,92,93,walnut);
            for(let i=-42;i<39;i+=43)box(15,i,8,2,40,76,['#c58848','#643723','#885736']);
            for(const j of [-5,5])oval(...P(19,j,35),3,4,gold,ink);
            oval(14,-58,22,26,'#cfae6e',ink,2.45);
            oval(14,-58,19,23,'#9b8d71',ink,1.4);
            for(let j=0;j<58;j++)oval(14+r()*21-11,-58+r()*31-15,1+r()*2.4,1.4,'#d7c39d6f');
        }
    }else if(k==='bag'||k==='training'){
        shade(c,3,2,42,17,.42);
        if(k==='training'){
            const hide=grad([-19,-54],[14,-54],'#61321d','#c58c59','#8c4c29','#4e2c1b');
            for(const f of [-1,1]){
                line([f*9,-45],[f*13,-8],ink,15);
                line([f*9,-45],[f*13,-8],f===-1?'#905a37':'#6c3f26',12);
                oval(14*f,-4,9,5,'#8b603b',ink,1.8);
            }
            oval(0,-61,19,27,hide,ink,1.8);
            oval(0,-95,12,14,hide,ink,1.8);
            line([-10,-86],[10,-86],ink,3);
            for(let h=-71;h< -40;h+=4)line([-3,h],[2,h-2],ink,1.1);
            for(const h of [-76,-46])line([-15,h],[15,h],'#50301b',3.6);
            for(const f of [-1,1]){
                line([f*15,-74],[f*27,-44],ink,12);
                line([f*15,-74],[f*27,-44],f===-1?'#b57842':'#754125',9);
                oval(f*26,-43,5.7,6.4,'#9b6d3d',ink,1.3);
            }
        }else{
            line([0,-188],[0,-102],ink,4.4);line([1,-188],[1,-102],gold,1.2);
            for(let j=-2;j<=2;j++)line([0,-112],[j*8,-88],cedar,1.8);
            c.beginPath();c.roundRect(-20,-94,40,72,16);
            c.fillStyle=grad([-20,0],[19,0],'#815631','#dec08c','#b78d58','#644329');c.fill();c.strokeStyle=ink;c.lineWidth=2;c.stroke();
            for(const y of [-84,-32])oval(0,y,20,7,null,cedar,2);
            line([15,-84],[15,-32],'#69422f',1.3);
        }
    }else if(k==='waterfall'){
        shade(c,11,4,137,39,.55);
        oval(0,1,101,32,grad([0,-21],[13,31],'#203f45','#4d807b','#395e58'),'#29403c',3.3);
        for(let i=0;i<4;i++)oval(0,4+i*2,48+r()*31,9+r()*14,null,'#cadcd196',1.1);
        for(let j=0;j<9;j++){
            const x=-92+j*20,y=-92-r()*35+Math.abs(x)*.17;
            const ledge=[[x-7,-12],[x-12,y*.55],[x-8,y+6],[x+11,y-4],[x+21,y+4],[x+24,-12]];
            poly(ledge,grad([x-9,y],[x+16,-6],'#626b60','#363735','#485348'),'#313533',1.68);
            poly([ledge[0],ledge[2],ledge[3],[x+9,y*.46]],'#a5a7973e');
            for(let i=0;i<4;i++)line([x+6,y+13+i*14],[x+13,y+23+i*14],'#25292a99',1.32);
        }
        poly([[-44,-117],[44,-125],[57,6],[-56,-1]],grad([0,-117],[0,1],'#658992','#d0ecdf','#739492','#d2e5dd'));
        for(let i=0;i<45;i++){
            const a=r()*86-43;
            line([a,-109-r()*12],[a*1.3,r()*13-16],i%3?'#d5f4eb80':'#fffceaaf',r()*2.9+.9);
            oval(a*1.5,r()*17-8,7+r()*10,3+r()*5,'#cde7deab');
        }
    }else if(k==='oars'||k==='chips'||k==='brick'){
        if(k==='oars')for(const j of [0,10]){
            rod([-50,j,0],[52,j,6],ink,5.7);
            rod([-50,j,0],[52,j,6],'#cc8548',3.4);
            box(26,j-4,4,28,8,3,walnut);
        }else if(k==='chips'){
            for(let j=0;j<9;j++){
                const a=r()*42-21,b=r()*18-9;
                poly([[a,b],[a+7,b-1],[a+3,b-6]],'#cee0da','#426677',1);
            }
        }else{
            box(-19,-14,0,38,28,1,['#8a9491','#46585d','#485963']);
            for(let i=-12;i<=12;i+=5)rod([i,6,2],[i+2,-5,2],'#884440',1.3);
        }
    }else if(k==='highstand'){
        shade(c,11,4,182,82,.58);
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
            const x=i*70,y=j*70;
            box(x-5,y-5,0,10,10,190,walnut);
            if(i<1)for(const z of [1,86])rod([x,y,z],[x+70,y,z+83],cedar,7);
            if(j<1)for(const z of [1,86])rod([x,y+70,z],[x,y,z+83],cedar,7);
        }
        for(const z of [84,167])box(-82,-82,z,164,164,11,walnut);
        for(const j of [-72,72])for(const i of [-72,72])box(i,j,177,5,5,34,walnut);
        for(const j of [-70,75])for(const z of [192,207]){
            rod([j,-70,z],[j,76,z],ink,5);
            rod([-70,j,z],[76,j,z],cedar,4);
        }
        box(-8,-8,179,16,16,96,walnut);
    }else if(k==='spearwall'){
        for(let i=-33;i<38;i+=12){
            rod([3,i,0],[-3,i,86],ink,3.4);
            const [x,y]=P(-3,i,86);
            poly([[x-4,y],[x,y-16],[x+4,y],[x,y+4]],'#a9b7ad',iron,1.5);
        }
        rod([0,-37,45],[0,37,45],iron,4.8);
    }else if(k==='curtain'||k==='sedan'){
        const litter=k==='sedan';
        shade(c,6,7,84,39,.55);
        if(litter)for(const j of [-22,22])rod([-86,j,12],[86,j,12],ink,6.4);
        box(-26,-30,5,52,60,75,lacquer);
        box(-32,-36,80,64,72,5,lacquer);
        if(litter)for(let j=0;j<4;j++)box(-30+j*6,-34+j*6,85+j*5,60-j*12,68-j*12,5,walnut);
        for(let j=-29;j<=29;j+=6){
            rod([27,j,14],[27,j,79],j%4===1?'#7f2b22':'#a75032',6);
            rod([j,32,13],[j,32,79],j%4===1?'#562630':'#6d3126',6);
        }
        rod([28,-30,17],[28,30,17],gold,2.1);
        rod([-27,32,17],[29,32,17],gold,2.1);
    }else if(k==='peony'||k==='ginkgo'){
        const tree=k==='ginkgo';
        if(tree){
            shade(c,5,2,127,43,.45);
            for(let j=-2;j<=2;j++)line([j*6,-21],[j*14,-4+r()*8],j%2?'#524234':'#42342a',8+r()*5);
            const g=grad([-18,-20],[15,-20],'#261c19','#835937','#50341f','#3c281e');
            poly([[-21,-1],[-13,-50],[-16,-88],[-9,-103],[-20,-183],[17,-182],[12,-123],[19,-99],[11,-49],[21,-3]],g,ink,2.3);
            for(let j=0;j<70;j++){
                const x=r()*19-9,y=r()*106-116;
                line([x,y],[x+r()*5-2,y-8-r()*16],j%4?'#34221985':'#b7864c7b',.6+r());
            }
            for(let i=0;i<18;i++){
                const x=r()*222-111,y=r()*95-217;
                line([0,-69-r()*42],[x,y],'#3a3026',4.5+r()*6);
                for(let j=0;j<59;j++){
                    const a=x+r()*64-32,b=y+r()*51-25;
                    oval(a,b,3+r()*10,2+r()*5,b<y?'#988640':'#686632',null,0,r()-.5);
                    oval(a-1,b-3,3+r()*7,2+r()*3,b<y?'#c9a44b':'#959543',null,0,r()-.5);
                }
            }
            for(let i=0;i<10;i++){
                const a=i*.2-1,b=(i+1)*.2-1;
                poly([[5,-70],[5+22*Math.sin(a),-70-22*Math.cos(a)],[5+22*Math.sin(b),-70-22*Math.cos(b)]],white,'#afa28d',.7);
            }
        }else{
            shade(c,3,1,47,16,.47);
            for(let j=0;j<66;j++)oval(r()*62-31,-r()*29,6,3.2,j%3?'#467043':'#6a8943',null,0,r()*3);
            for(let j=0;j<6;j++){
                const x=r()*55-28,y=-34+r()*18;
                for(let a=0;a<6.2;a+=.64)oval(x+4*Math.sin(a),y+3*Math.cos(a),3,4,j%2?'#c84162':'#e06f80','#902a42',.8,a);
                oval(x,y,2.6,2.4,'#f4ce63');
            }
        }
    }else{
        const colors={greenflag:'#2b6746',whiteflag:'#f8efd5',blackflag:'#23232b',winestandard:'#a63828',tigerflag:'#923228',craneflag:'#346071',swallowflag:'#2a4145'};
        shade(c,7,5,34,12,.4);
        box(-9,-9,0,18,18,8,brick);
        line([0,0],[0,-121],ink,5.6);line([1,-9],[1,-121],'#af713f',2.6);
        oval(0,-120,3.7,5,gold,ink);
        const a=[[0,-111],[57,-104],[50,-82],[57,-62],[0,-71]];
        poly(a,colors[k],ink,2.3);poly([[4,-107],[52,-101],[46,-82],[51,-67],[4,-74]],null,gold,1.5);
        if(k==='craneflag'){
            poly([[25,-86],[12,-100],[20,-97],[29,-89],[42,-94],[35,-84],[40,-81],[22,-85],[10,-77]],white,white);
            line([21,-87],[27,-98],white,2.7);
        }else if(k==='swallowflag'){
            for(let i=0;i<9;i++){
                const x=12+i%3*12,y=-100+Math.floor(i/3)*9+i%3;
                poly([[x-4,y],[x,y+2],[x+4,y],[x,y+5]],gold,gold,.8);
            }
        }else if(k==='tigerflag'){
            oval(24,-84,12,8,'#dfa443',ink,1.5);
            oval(35,-92,8,8,'#dfa443',ink,1.5);
            for(let j=0;j<3;j++)line([18+j*5,-89],[20+j*5,-84],ink,2);
            line([13,-85],[11,-96],gold,3.5);
        }
    }
    return {img,w,h,foot};
}
