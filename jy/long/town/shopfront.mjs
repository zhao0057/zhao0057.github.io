// Each stall is built around the thing sold, rather than a plaque over a
// closed dwelling. The aisle between counters is clear back to the door.
import {fade} from './finish.mjs';
import {shade} from '../art/cast.mjs';

export function shopfront(t,type){
    const {P,c,q,ink,bar,line,oval,poly,box,body,ground,steps,door,post,teak,sun,stoneBase,woodBox,reed,
        wattle,timber,hip,gable,brown,gray,green,blue,rails,plaque,lantern,lattice,r,polish,face,masonry}=t;
    const v=t.variant;
    const mask=type==='masks',tea=type==='tea',baker=type==='baker',wine=type==='wine',
        porch=type==='inn',up=tea||wine||porch,pantry=type==='kitchen',stove=pantry||baker;
    const tile=tea?green:wine?blue:t.snow?t.frost:t.river?gray:v%2?brown:blue;
    const red=['#6b221e','#ad422d','#dc8051','#f5cd88'],jade=['#203637','#36635a','#73917a','#e1be77'],
          indigo=['#202432','#394865','#778093','#dfbf85'],ochre=['#694025','#a97238','#dba95d','#f3dc9c'];
    const cloth=tea?jade:baker?ochre:mask?indigo:wine?red:[red,jade,indigo,ochre][v%4];

    function hanging(x,y,z,n,mask){
        const pt=face(x,y,z);
        for(let j=0;j<n;j++){
            const [a,b]=pt(j*16,0),s=j+(y>0?1:0);
            if(mask){
                const white=s%3===0;
                oval(a,b+1,8.2,12,'#281c1c',ink,1);
                const f=white?'#efd8ad':s%2?'#c0422a':'#3e5b74';
                poly([[a-7,b-8],[a-4,b-11],[a+4,b-11],[a+7,b-7],[a+6,b+4],[a+1,b+11],[a-2,b+10],[a-6,b+3]],f,ink,1.2);
                for(let m of [-1,1]){
                    line([a+m,b-3],[a+6*m,b-7],white?'#ae291f':'#fff9dc',2.3);
                    line([a+1*m,b],[a+5*m,b-2],ink,2.33);
                    line([a+3*m,b+2],[a+5*m,b],sun,1);
                }
                line([a-2.5,b+6],[a+2.5,b+6],ink,1.76);
            }else{
                const w=j%2?6.6:5.3;
                oval(a,b+2,w,w+1,j%2?'#8d5230':'#b5ac90',ink,1.33);
                line([a-3,b-6],[a+3,b-6],'#462820',4.8);
                line([a-3,b-7],[a+3,b-7],j%2?'#d2b077':'#e0d7b8',1.42);
                line([a-3.5,b],[a-4,b+2],'#ead2a0',1.42);
            }
        }
    }
    function counter(x,y,z,w,h){
        const d=24;
        box(x-d,y,z,d,w,h,'#a5693c','#794227','#502f25');
        box(x-d-2,y-2,z+h,d+5,w+4,4,'#d49555','#9b5e31','#67432b');
        for(const k of [3,w-3]){
            bar([x,y+k,z],[x,y+k,z+h],ink,4);
            bar([x,y+k,z],[x,y+k,z+h],sun,1.2);
        }
        for(let j=5;j<h-1;j+=7){
            bar([x,y+4,z+j],[x,y+w-4,z+j],teak,1.45);
            bar([x,y+4,z+j+.8],[x,y+w-4,z+j+.8],'#d795484a',.93);
        }
    }
    function basket(x,y,z,s,kind){
        const [u,v]=P(x,y,z);
        shade(c,u,v,s*1.38,s*.48,.39);
        c.save();c.translate(u,v);c.scale(s/14,s/14);
        poly([[-14,-10],[14,-10],[10,0],[0,4],[-10,0]],'#b87b43',ink,1.8);
        for(let j=-10;j<=10;j+=5)line([j,-9],[j*.72,0],'#e1ad65',1.6);
        oval(0,-10,14,7,'#603727',ink,1.6);
        for(let j=0;j<8;j++){
            const a=j*2.4,f=(j%3+1)*2.9;
            oval(Math.cos(a)*f,-12+Math.sin(a)*f*.54,kind==='bread'?4.8:3.8,kind==='bread'?2.99:3.75,
                kind==='bread'?'#e9b968':kind==='leaves'?'#75914d':j%3?'#d77937':'#d54621',teak,.85);
        }
        poly([[-14,-11],[-9,-6],[1,-3],[9,-6],[14,-11]],null,'#e3b06c',2);
        c.restore();
    }
    function jar(x,y,z,k=1){
        const [X,Y]=P(x,y,z);
        shade(c,X,Y,24,8,.39);
        c.save();c.translate(X,Y);c.scale(k,k);
        poly([[-9,0],[-16,-19],[-13,-28],[-6,-32],[-8,-39],[8,-39],[6,-32],[14,-28],[16,-19],[9,0]],
            fade(c,-16,0,15,0,'#301d1b','#7d4632','#ae653d','#653722'),ink,1.8);
        oval(0,-39,10,4.6,'#a33723',ink,1.5);
        for(let j of [-35,-29,-8])line([j===-29?-13:-10,j],[j===-29?13:10,j],sun,1.6);
        poly([[-8,-21],[0,-28],[8,-19],[0,-11]],'#b33423','#623124',1.03);
        c.restore();
    }
    function screen(x,y,z,w,h){
        const pt=face(x,y,z);
        poly([pt(0,0),pt(w,0),pt(w,h),pt(0,h)],fade(c,...pt(0,h),...pt(0,0),'#6e4c32','#d0a664','#a87542'),ink,1.4);
        for(let j=2;j<h;j+=3.28)line(pt(.6,j),pt(w-.6,j),'#492e2396',1.23);
        for(let j of [5,w-5])line(pt(j,h),pt(j,0),teak,1.4);
        line(pt(0,0),pt(w,0),ink,4);line(pt(0,.8),pt(w,.8),sun,1.6);
    }
    function sail(x,y,z,w,L,D,n){
        const pt=(u,k)=>P(x+L*k,y+u,z-D*k-7*Math.sin(Math.PI*k));
        for(let j=0;j<n;j++){
            const a=j*w/n,b=a+w/n;
            const shade=fade(c,...pt(a,0),...pt(a,1),cloth[0],cloth[1],cloth[j%3===1?1:2],cloth[1]);
            const edge=(u)=>[pt(u,0),pt(u,.23),pt(u,.56),pt(u,.82),pt(u,1)];
            poly([...edge(a),...edge(b).reverse()],shade,cloth[0],1.05);
            poly(edge(a+1.5),null,'#f8da9c70',1.15);
            const front=face(x+L,y,z-D);
            poly([front(a,0),front(b,0),front(b,-8),front((a+b)/2,-12),front(a,-8)],cloth[1],cloth[0],1.26);
            poly([front(a,-6),front((a+b)*.5,-9),front(b,-6)],null,cloth[3],1.19);
        }
        line(pt(0,1),pt(w,1),ink,3.18);
        line(pt(0,1),pt(w,1),cloth[3],1.42);
    }
    function flag(x,y,z,char){
        const [u,v]=P(x,y,z);
        line([u,v],[u,v-133],ink,5);line([u+.3,v],[u+.3,v-133],sun,2.2);
        line([u-1,v-125],[u+39,v-134],ink,4);line([u,v-126],[u+39,v-135],sun,1.6);
        c.save();c.translate(u+19,v-102);
        poly([[-13,-21],[14,-27],[16,22],[4,18],[-9,27],[-12,11]],cloth[1],ink,1.8);
        poly([[-10,-19],[11,-22],[12,15],[4,12],[-7,19]],null,cloth[3],1.31);
        if(t.flip<0)c.scale(-1,1);
        c.font='bold 18px KaiTi,serif';c.textAlign='center';c.textBaseline='middle';
        c.fillStyle='#ffde94';c.fillText(char,0,-1);c.restore();
    }
    const cx=up?-14:-26,d=up?73:72,f=up?31:18;
    ground(-82,-85,150,170);
    // Back hall and undercroft. Low shelves also appear behind the shutters.
    stoneBase(-76,-d-3,147,2*d+6,9);
    body(-71,-d,10,f+71,2*d,133,t.river?t.lime:wattle);
    for(let j of [-65,-24,17])if(j+28<f)lattice(j,d+1,43,28,59,true);
    for(const x of [-68,-30,f])post(x,d,10,131,3.38);
    const faceX=f+1;
    if(!pantry){
        box(f-3,-69,13,5,138,105,'#503022','#332328','#322121');
        for(let j of [-64,27])for(let z of [35,67,97]){
            woodBox(f,j,z,8,36,3.7);
            if(!stove)hanging(f+6,j+9,z+10,2,mask);
        }
    }else{
        lattice(faceX,-66,47,31,51);lattice(faceX,35,47,31,51);
    }
    door(faceX+2,0,10,49,106,pantry?'wood':'open');
    // Counter and cabinet level. Keep the step and centre aisle visible.
    box(f+3,-24,8,69-f,48,4,'#bb8651','#8b5739','#68402c');
    for(let j=f+6;j<71;j+=10)bar([j,-24,12],[j,24,12],'#6a452f',1.29);
    steps(71,10,54);
    if(!pantry)for(const y of [-65,27]){
        if(up){
            if(y<0){jar(49,-49,12,.98);jar(67,-59,11,.79)}
            else{counter(62,y,11,39,28);hanging(53,y+10,53,2,false)}
        }else{
            counter(66,y,11,38,36);
            if(mask)hanging(57,y+10,62,2,true);
            else{
                basket(51,y+10,51,13,baker?'bread':y<0?'leaves':'plums');
                basket(57,y+27,51,10,baker?'bread':y<0?'plums':'leaves');
            }
        }
    }
    for(let y of [-70,-27,27,70])post(64,y,10,129,4.2,wine);
    woodBox(52,-78,123,22,156,13);polish.beams(74,-76,122,152);
    if(up){
        // A whole projecting floor, not a model of a storey perched
        // inside a roof. Tea galleries have bamboo blinds on two spans.
        box(-76,-80,137,151,160,10,...timber);
        for(const j of [-70,-35,0,35,70])woodBox(51,j-3,128,27,6,9);
        body(-63,-61,146,100,122,74,tea?t.lime:wine?t.red:wattle);
        for(let j of [-56,-17,22])lattice(38,j,155,34,52);
        for(let j of [-57,-12])lattice(j,62,155,36,52,true);
        for(let j of [-68,-23,23,68])post(68,j,146,77,3.67,wine);
        for(let j of [-67,-20,25])post(j,74,146,77,3.1,wine);
        if(tea||porch)for(let y of [-65,26])screen(65,y,tea?169:190,39,tea?47:27);
        rails(75,-79,147,158,25);
        rails(-73,79,147,148,25,true);
        woodBox(51,-82,212,23,164,11);
        if(wine||tea)hip(0,0,230,92,99,53,57,1.05,tile);
        else gable(0,0,227,85,91,47,t.river?'horse':'beam',tile);
        if(tea){
            for(let y of [-68,31])screen(67,y,86,37,33);
            reed(60,72,8,74);
        }else if(wine){
            for(let y of [-52,52])lantern(78,y,213,.82);
            hip(65,0,144,32,89,25,65,.72,tile);
        }
        for(let y of [-62,62])lantern(76,y,116,tea?.72:1.04);
        flag(67,-82,12,tea?'茶':wine?'酒':'客');
    }else{
        if(stove){
            masonry(-63,45,108,22,23,106,t.slate,8);
            box(-66,42,210,28,29,5,...t.stone);box(-61,47,215,18,18,1,ink,ink,ink);
        }
        if(pantry)hip(cx,0,148,65,88,53,51,.93,gray);
        else gable(cx,0,144,60,82,51,baker?'beam':t.river?'horse':'end',tile);
        if(!pantry)sail(24,-78,133,156,61,27,mask?9:7);
        else hip(55,0,137,39,84,24,61,.75,blue);
        if(mask){
            // Face the masks out to the street, in front of the posts
            // rather than in the darkness at the back of the shop.
            for(let start of [-65,34]){
                bar([81,start-3,91],[81,start+33,91],teak,3.46);
                for(let j=0;j<2;j++)bar([81,start+7+17*j,91],[81,start+7+17*j,79],sun,1.7);
                hanging(82,start+7,71,2,true);
            }
            lantern(39,79,120,.73);
        }
        if(stove){
            masonry(23,75,5,54,29,43,t.stone,8);
            t.grille(78,81,13,16,21);
            for(let j=0;j<2;j++){
                const [x,y]=P(63,90,48+j*9);
                oval(x,y,16,9,'#b67d3e',ink,1.3);
                oval(x,y-3,16,7,'#e3b570',teak,1.4);
                line([x-9,y-5],[x+7,y-2],teak,1.8);
            }
            jar(70,-63,8,.83);
        }
    }
    const name=q.name?.match(/(?:高升茶馆|三元楼|醉仙楼|回雁楼|面具铺|烧饼铺|汾安客店)/)?.[0];
    if(name)plaque(up?79:86,0,up?116:100,name,name.length*16+9,22);
}
