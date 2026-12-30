// The stove and crockery are made once per cached piece. The flames, glow
// and their time-varying intensity still belong to the existing scene.
import {shade} from '../art/cast.mjs';
import {fade,stamp} from './finish.mjs';

const dark='#271d23',rib='#302226';
export function firebox(c,{p,box,rod,shape,line,oval,r},oven){
    const section=(x,y,z,u,v,h,hi,mid,lo)=>{
        box(x,y,z,u,v,h,hi,mid,lo,rib);
        rod([x+u,y+1,z+h-.6],[x+u,y+v-1,z+h-.6],'#f9d59988',1);
        rod([x+u-1,y+v,z+h-.6],[x+1,y+v,z+h-.6],'#dfbd855f',1);
        rod([x+u,y+1,z+.7],[x+u,y+v-1,z+.7],'#210f1c59',1.3);
    };
    if(oven){
        section(-26,-21,0,52,52,11,'#90816d','#675649','#533f39');
        for(let i=0;i<7;i++){
            const m=i*7;
            if(i%2)rod([26,m-21,0],[26,m-21,11],'#4e3933',1.2);
            if(!(i%2))rod([m-22,31,0],[m-22,31,11],'#352628',1.2);
        }
        for(let n=0;n<5;n++){
            const h=11+n*10;
            const light=['#82776a','#75695e','#807468'][n%3];
            const shadow=['#544942','#5c4a41','#53423e'][n%3];
            section(-25,-21,h,35,50,10,'#887565',light,shadow);
            const dy=n%2===0?2:14;
            for(let i=dy-20;i<28;i+=17){
                rod([10,i,h],[10,i,h+10],'#503d34',1.18);
                if(i+20<34)rod([i-2,29,h],[i-2,29,h+10],'#3d302d',1.15);
            }
            for(let j=0;j<15;j++){
                oval(...p(10,r()*48-20,h+1+r()*7),.5+r(),.7,j%4?'#35232871':'#e8c9939c');
            }
        }
        // Soot and the recessed opening. The far side of the arch is
        // shorter in the projection and lit from the inside, not above.
        shade(c,4,-17,25,30,.76,-.3,'42,20,13');
        shape([p(10,-9,11),p(10,-9,33),p(10,-4,43),p(10,5,47),
              p(10,13,41),p(10,17,35),p(10,17,11)],'#46332a',dark,1.5);
        const rim=fade(c,0,-42,0,-8,'#833c21','#cb6029','#ffb039');
        shape([p(10,-6,11),p(10,-6,33),p(10,-1,40),p(10,6,43),
              p(10,13,35),p(10,14,11)],'#211b1b',rim,1.8);
        section(-28,-24,59,41,57,6,'#af9679','#624a3c','#63493d');
        shade(c,-11,-65,34,15,.71);
        const metal=fade(c,-38,-67,10,-93,'#151920','#27262a','#494640','#302b26','#171a24');
        for(const d of [-1,1]){
            const x=-11+d*24;
            oval(x,-74,7,4.4,'#a1947e',dark,2);
            oval(x,-74,4,2.1,'#2f251e',dark,1.4);
        }
        oval(-11,-71,20,11,metal,dark,1.8);
        shape([[-35,-78],[13,-78],[8,-68],[4,-65],[-25,-65],[-31,-68]],metal,null);
        oval(-11,-77,24,11,'#494543',dark,1.8);
        oval(-11,-79,23,10.2,'#7a6d56','#b19872',1.1);
        oval(-11,-80,21,9.5,fade(c,-22,-87,-9,-73,'#ba9360','#777059','#655746'),rib,1);
        for(let i=-10;i<14;i+=4)line([-22+i*.38,-83+i*.32],[-6+i,-77+i*.34],'#d4b27065',.98);
        line([-18,-84],[-5,-78],dark,5.9);
        line([-18,-85],[-5,-79],'#b9925b',3.1);
        line([-18,-86],[-5,-80],'#e8c883',.9);
        c.translate(6,-6);c.scale(.66,.77);
        for(const i of [-1,1]){
            line([-8+i*6,-1],[13+i*4,9],dark,6);
            line([-8+i*6,-1],[13+i*4,9],'#80422c',3.1);
            oval(13+i*4,9,2.5,2.9,'#ca8244',dark,.95);
        }
    }else{
        for(const x of [-17,17])oval(x,-2,4.8,4,'#554233',dark);
        oval(0,-8,24,12,'#543525',dark,1.6);
        oval(0,-12,26,13,fade(c,-21,0,24,0,'#583622','#b99347','#484038','#825e3d'),'#2a2123',2);
        oval(0,-16,27,13,'#a28649',dark);
        oval(0,-16,23,10.7,'#241e1b',dark);
        for(let i=-4;i<=4;i++){
            oval(i*4,-5-i*i*.17,1.23,1.33,'#ead595','#4b3c2c',.55);
        }
        c.translate(0,-15);
    }
    shade(c,0,-11,36,31,.77,0,'255,90,4');
    for(let i=0;i<21;i++){
        const x=r()*24-12,y=-10+r()*10;
        oval(x,y,1+r()*3,1+r()*1.77,i%3?'#e34f17':'#56211a','#983415',.57);
    }
    for(let i=0;i<8;i++){
        const a=-12+i*3.3,y=-13-r()*16;
        const s=(r()-.45)*10;
        c.beginPath();c.moveTo(a-3,-3);
        c.bezierCurveTo(a-8,-12,a+1,y-3,a+s,y);
        c.quadraticCurveTo(a+7,y*.31,a+3,-4);
        c.fillStyle=fade(c,0,-27,0,0,'#f54313','#fa8c12','#ffef86');c.fill();
        shape([[a-3,-3],[a+1,y*.52],[a+3,-4]],'#ffef8d',null);
    }
}
export function vessel(c,{line,oval,r},k){
    if(k==='sack'){stamp(c,'p1248',0,-1,62,false,true);return}
    if(k==='porcelain'){stamp(c,'p1319',0,0,115);return}
    if(k==='incense'){stamp(c,'p1292',0,1,91);return}
    const vase=k==='vase';
    const colours=vase?['#47585a','#82aba5','#d6dbc9','#7fa6a1','#526966']:
        ['#55302b','#aa6041','#c58452','#7e4635','#512926'];
    const neck=vase?7:13,height=vase?51:42;
    const glaze=fade(c,-20,0,19,0,...colours);
    oval(0,-2,12.5,4.9,colours[0],dark,1.28);
    oval(0,-4,12.5,4.72,colours[1],dark,1.18);
    const d=vase?19:22;
    c.beginPath();c.moveTo(-neck+2,-height);
    c.bezierCurveTo(-neck+3,-36,-d,-41,-d,-24);
    c.bezierCurveTo(-d,-11,-15,-3,0,-3);
    c.bezierCurveTo(15,-3,d,-11,d,-24);
    c.bezierCurveTo(d,-41,neck-3,-36,neck-2,-height);
    c.closePath();c.fillStyle=glaze;c.fill();c.strokeStyle=dark;c.lineWidth=1.65;c.stroke();
    c.save();c.clip();
    const depth=fade(c,0,-42,0,-3,'#31212596','#f5da9514','#56434921','#1418258d');
    c.fillStyle=depth;c.fillRect(-23,-52,47,53);
    for(let i=0;i<38;i++)oval(r()*39-20,-9-r()*32,.51+r()*.44,.62,i%2?'#faf1cd40':'#34243156');
    const stroke=(y,col,width)=>{
        c.beginPath();c.ellipse(0,y,d,5.7,0,0,Math.PI);
        c.strokeStyle=col;c.lineWidth=width;c.stroke();
    };
    stroke(-36,vase?'#3c5b60':'#c1945b',1.45);
    stroke(-34,vase?'#badbd4':'#663523',1.15);
    stroke(-17,vase?'#2e5662':'#cf9259',1.2);
    if(vase){
        c.beginPath();c.moveTo(-18,-24);c.quadraticCurveTo(-2,-13,17,-26);
        c.strokeStyle='#365567';c.lineWidth=1.2;c.stroke();
        for(let i=0;i<6;i++){
            const a=-12+i*5;
            line([a,-20-a*a*.023],[a+3,-25-a*a*.024],'#3b6364',2.1);
            oval(a+4,-26-a*a*.024,2,1.54,'#3f6271');
        }
    }
    oval(3,-28,2.85,4.3,'#fffdce8a');
    oval(1,-32,1.25,1.42,'#ffffd3bd');
    line([13,-25],[12,-19],'#ffebad54',1.37);
    c.restore();
    oval(0,-height,neck+1,neck*.39,glaze,dark,1.55);
    oval(0,-height-1,neck-1.5,neck*.29,'#292528',colours[2],1.15);
    if(vase){
        const stalk=(x,y,z,w)=>{
            line([x,y],[z,w],'#2b433c',1.9);line([x+.6,y],[z+.62,w],'#879e59',.77);
            for(let i=0;i<5;i++){
                const t=.28+i*.16,a=x+(z-x)*t,b=y+(w-y)*t,s=i%2?1:-1;
                c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+s*6,b-9,a+s*13,b-7);
                c.quadraticCurveTo(a+s*7,b-2,a,b);c.fillStyle=i%2?'#365e45':'#537653';c.fill();
                line([a,b],[a+s*9,b-6],'#b7bd6f9c',.83);
            }
        };
        stalk(0,-51,-14,-72);stalk(2,-51,13,-78);stalk(-1,-51,0,-86);
    }else{
        oval(0,-43,13.5,5.9,'#693a2a',dark,1.2);
        oval(0,-45,14.2,5.2,'#b58c57',dark,1.26);
        for(let i=-1;i<=1;i++)line([-8,-45+i*2],[8,-45+i*2],'#73533b',1.02);
        line([-5,-47],[5,-47],'#49291e',3.8);
        line([-5,-47],[5,-47],'#d8aa6c',1.8);
    }
}

// Multi-piece scenery is cut at walk-grid boundaries, so the live view can
// fade each bay of a screen or gate when somebody is standing behind it.
const craft=new Set(['wineRack','remedies','fret','windowSeat','jadePair','welcome','basin','washbasin','facing','altar','shaft','mill','rice','blind','padded','punchbag','bars','jamb','joint','gateLeaf','bucket','bowl','strawBed','rail','rushBed','watchRack','watchDesk','folioCabinet','curlShelf','folioChest','scrollCoffer',
    'oblation','docket','banquet','lampDesk','meal','qin','prayerMat']);
export const crafted=k=>craft.has(k);

export function workshop(c,k,{p,box,rod,shape,line,oval,r,cup,teapot,flasks,rosewood,ebony}){
    const steel=['#8b8280','#514b4a','#302e32'],ash=['#948676','#62544a','#493738'];
    const copper=['#bf925a','#8e5c38','#633c2c'];
    if(k==='wineRack'){
        // Large clay storage jars on a low, slatted frame. The open centre
        // shelf is only one tier high, unlike the adjacent porcelain dresser.
        const jar=(x,y,z,a,green,lid)=>{
            const [u,v]=p(x,y,z),glaze=green?['#364949','#8ba79a','#5f7b6c','#293732']:['#593326','#bc7752','#8f462f','#482722'];
            oval(u,v,a*.69,a*.29,'#35211f',dark,1.2);
            c.save();c.translate(u,v);c.scale(a/14,a/14);
            c.beginPath();c.moveTo(-8,0);c.bezierCurveTo(-13,-2,-19,-24,-8,-25);
            c.lineTo(8,-25);c.bezierCurveTo(18,-23,14,-4,8,0);c.quadraticCurveTo(0,4,-8,0);
            c.fillStyle=fade(c,-14,-7,12,-12,...glaze);c.fill();c.strokeStyle=dark;c.lineWidth=1.56;c.stroke();
            for(const t of [-18,-14]){
                c.beginPath();c.moveTo(-13,t);c.quadraticCurveTo(0,t+8,13,t);
                c.lineWidth=1.3;c.strokeStyle=green?'#b1b799':'#df9356';c.stroke();
            }
            oval(-6,-18,2.2,4,'#fcf5e767');
            oval(0,-25,9.5,4.8,glaze[2],dark,1.4);oval(0,-26,7,3.3,glaze[3],glaze[1],1.2);
            if(lid){
                shape([[-11,-25],[-12,-20],[-6,-21],[-4,-18],[1,-21],[9,-19],[11,-23],[9,-26]],'#9a251d','#5d2923',1);
                oval(0,-26,10,4.6,'#cb3f2b','#692417',1.2);oval(0,-26,5.5,2.2,'#de6f4b');
                line([-10,-24],[0,-22],'#e9b257',1.5);line([0,-22],[10,-24],'#edb451',1.5);
            }
            c.restore();
        };
        for(const x of [-17,12])for(const y of [-48,42])box(x,y,0,6,6,47,...ebony);
        box(-18,-48,4,36,96,6,...rosewood);
        for(let i=0;i<3;i++)jar(1,-29+i*30,10,12,i===2,i!==0);
        box(-20,-50,45,40,100,5,...rosewood);
        rod([20,-48,50],[20,48,50],'#e6b374',1.24);
        jar(0,-28,50,16,false,true);
        jar(-3,6,50,13,true,true);
        for(let n=0;n<3;n++)oval(...p(1,32,54+4*n),10,4.5,n===2?'#d2c9a6':'#738575',dark,1.2);
        oval(...p(1,32,63),7.4,3,'#9caa8c');
        return;
    }
    if(k==='remedies'){
        // Mortar, folded cloths and a lidded bowl at the bedside.
        for(const x of [-14,9])for(const y of [-31,26])box(x,y,0,5,5,22,...ebony);
        box(-17,-33,17,34,66,5,...rosewood);
        box(-18,-35,22,36,70,3,...ebony);
        for(let j=0;j<3;j++)box(-11,-30+j,25+j*4,22,18,4,'#efe8ca','#c2bc99','#918f82');
        for(const [y,r,t]of [[3,8,1],[22,11,0]]){
            const [a,b]=p(0,y,27);
            oval(a,b,7,3,'#655c53',dark,1.4);
            oval(a,b-5,r,7,t?'#d2d9bb':'#978270',dark,1.45);
            oval(a,b-11,r+1,r*.5,t?'#d1d4ac':'#c0a991',dark,1);
            if(t){
                oval(a,b-14,7,3.8,'#abc1a7',dark,1.05);oval(a,b-18,2.4,2.7,'#778f7c',dark,.8);
            }else{
                oval(a,b-11,8.1,3.6,'#604937');
                line([a,b-11],[a-12,b-25],dark,6.4);
                line([a,b-11],[a-12,b-25],'#c79761',4.1);
            }
        }
        return;
    }
    if(k==='windowSeat'){
        // A raised reading bench, woven rush mat and two cloth-bound volumes.
        for(const x of [-19,14])for(const y of [-51,45])box(x,y,0,6,6,16,...ebony);
        box(-19,-51,9,39,103,8,...rosewood);
        box(-21,-53,16,44,107,4,...ebony);
        box(-19,-51,20,39,103,2,'#cba76a','#95673d','#745433');
        for(let y=-48;y<=48;y+=2)rod([-17,y,22],[18,y,22],y%6?'#e9cf8c99':'#49362879',1);
        for(const x of [-18,18])rod([x,-50,22],[x,51,22],'#667659',2.2);
        for(const y of [-50,48]){
            for(const x of [-17,14])box(x,y,21,4,4,12,...rosewood);
            box(-19,y-1,32,39,6,4,...rosewood);
        }
        for(const x of [-12,-4]){
            rod([x,17,25],[x,40,25],rib,7);
            rod([x,17,25],[x,40,25],'#d8be84',5);
            rod([x,27,25],[x,31,25],'#9a3022',5.4);
            oval(...p(x,40,25),2.6,2.8,'#916f4c',dark,1);
        }
        for(let i=0;i<2;i++){
            const y=-32+i*3,x=-11-i*2,z=22+i*4;
            box(x,y,z,22,15,3,'#dbcb99','#c7af89','#9c7f62');
            box(x-.4,y-.45,z+3,23,16,1,...(i?['#355572','#284158','#213343']:['#7e3824','#5c2f23','#45251e']));
            rod([x+5,y+12,z+4],[x+16,y+12,z+4],'#e8d8af',2);
        }
        return;
    }
    if(k==='fret'){
        // A narrow floor-standing carved partition frames the centre aisle.
        const red=['#af5035','#843023','#5a221d'];
        for(const y of [-30,24]){
            box(-11,y-1,0,23,9,5,...ebony);
            box(-4,y,4,8,7,96,...red);
            rod([4,y+2,5],[4,y+2,99],'#dda459',1);
        }
        box(-3,-25,9,6,50,14,...red);
        box(-4,-26,23,8,52,4,...ebony);
        box(-4,-26,88,8,52,4,...ebony);
        box(-6,-34,98,12,68,5,...red);
        for(const z of [12,20,90,100])rod([5,-24,z],[5,24,z],'#ebaf5d',1);
        for(const i of [-1,1]){
            const tr=(y,z)=>[3,y*i,z];
            for(const [y,z]of [[9,28],[18,28],[9,86],[18,86]])rod(tr(y,z),tr(y-5,z+Math.sign(57-z)*9),'#bd7644',2.45);
            for(const z of [27,88]){
                const u=Math.sign(57-z);
                for(const a of [0,6,12]){
                    const y=24-a;
                    rod(tr(y,z),tr(y,z+u*(19-a)),dark,3.6);
                    rod(tr(y,z+u*(19-a)),tr(24,z+u*(19-a)),dark,3.6);
                    rod(tr(y,z),tr(y,z+u*(19-a)),'#9a4f2d',1.6);
                    rod(tr(y,z+u*(19-a)),tr(24,z+u*(19-a)),'#9a4f2d',1.6);
                }
            }
        }
        const ring=Array.from({length:41},(_,j)=>p(4,22*Math.cos(Math.PI*j/20),57+22*Math.sin(Math.PI*j/20)));
        for(const [col,w]of [[dark,7],['#a24728',4.2],['#d89447',1.2]])shape(ring,null,col,w);
        return;
    }
    if(k==='jadePair'){
        for(const x of [-11,8])for(const y of [-25,22])box(x,y,0,4,4,26,...rosewood);
        box(-14,-28,21,29,56,5,...ebony);
        box(-12,-26,26,25,52,3,...rosewood);
        for(const y of [-13,13]){
            const [a,b]=p(0,y,30);
            const jade=fade(c,a-11,b,a+11,b,'#597762','#b4d6b5','#f1f1d7','#94b69c');
            oval(a,b,8,3.5,'#a8c5a8',dark,1.3);
            oval(a,b-10,11.3,12,jade,dark,1.36);
            shape([[a-7,b-19],[a-4,b-23],[a-4,b-30],[a+4,b-30],[a+4,b-23],[a+7,b-19]],jade,dark,1);
            oval(a,b-30,6.2,2.8,'#edf4d6',dark,1.1);oval(a,b-30,4.7,1.67,'#4e695c');
            oval(a+3,b-14,2.2,3.8,'#ffffd5b3');
        }
        return;
    }
    if(k==='welcome'){
        // The greeting musicians and hall full of candles precede the
        // disturbance at the birthday feast. Leave the red cloth unstained.
        for(const x of [-19,14])for(const y of [-38,32]){
            box(x,y,0,6,6,34,...rosewood);box(x-1,y-1,1,8,8,4,...ebony);
        }
        box(-21,-42,28,42,84,8,...rosewood);
        box(-23,-42,36,46,84,2,'#a72722','#85221c','#5f141a');
        for(let j=0;j<12;j++){
            const y=-42+7*j;
            const a=p(23,y,38),b=p(23,y+7,38),v=8+(j%3)*1.2;
            shape([a,b,p(24,y+7,v+1),p(24,y+3,v),p(24,y,v+1)],j%2?'#93241e':'#ac3125',null);
            rod([24,y,v+3],[24,y+7,v+3],'#dfae5e',1.54);
            rod([24,y,v+5],[24,y,35],'#5a172779',1.2);
        }
        for(const y of [-31,31]){
            const [x,v]=p(-12,y,38);
            oval(x,v,8,3,'#a67b35',dark,1.3);
            line([x,v],[x,v-18],dark,4.6);line([x,v],[x,v-18],'#c39150',2.54);
            oval(x,v-18,7,3,'#cd8d43',dark,1.27);
            line([x,v-19],[x,v-40],dark,7.25);line([x,v-19],[x,v-40],'#d54630',5.2);
            oval(x,v-43,3.4,6,'#f69a33');oval(x,v-42,2.4,3.7,'#fffbc5');
            shade(c,x,v-46,38,40,.4,0,'255,173,36');
        }
        // Conical brass bell, flared reed seat, black wooden body and holes.
        c.save();c.translate(6,-44);c.rotate(-.41);
        line([-30,0],[25,0],dark,8.5);line([-29,-.6],[25,-.6],'#703a23',5.7);
        for(let i=0;i<6;i++){
            const x=-19+i*6;
            line([x-2,-4],[x-2,3],'#bb8248',1.3);
            oval(x+.9,-1.8,1.3,1.1,'#1c1916');
        }
        shape([[-37,-6],[-28,-3],[-28,3],[-37,6]],'#d49c4c',dark,1.42);
        line([-44,0],[-37,0],dark,4);line([-43,0],[-37,0],'#f6ca72',1.8);
        shape([[16,-4],[24,-6],[35,-13],[35,13],[23,6],[16,4]],fade(c,0,-9,0,10,'#8c5224','#f3cf71','#cb8936','#6c3a20'),dark,1.36);
        oval(35,0,5.6,12.4,'#dfa254',dark,1.46);oval(36,0,3.2,10,'#7c4a23');
        line([15,-4],[15,4],'#db9543',3);c.restore();
        return;
    }
    if(k==='basin'||k==='washbasin'){
        const brass=k==='basin',hi=brass?'#f4d377':'#c0c7b2',lo=brass?'#945e28':'#51605e';
        for(const x of [-15,10])for(const y of [-15,10]){
            box(x,y,0,5,5,32,...rosewood);box(x-1,y-1,1,7,7,3,...ebony);
        }
        box(-18,-18,26,36,36,5,...rosewood);
        box(-20,-20,30,40,40,3,...ebony);
        oval(0,-34,16,6,lo,dark,1.7);
        shape([[-26,-49],[-20,-36],[-10,-31],[10,-31],[20,-36],[26,-49]],
            fade(c,-22,-49,22,-49,lo,hi,lo,hi,lo),dark,1.38);
        oval(0,-48,26,12,hi,dark,1.7);
        oval(0,-49,21.6,8.7,lo,dark,1.02);
        oval(0,-47,20,7,'#689994',lo,1.1);
        line([-13,-47],[-6,-49],'#e8eed8',1.48);
        line([-3,-45],[8,-47],'#e8eed89c',1.36);
        return;
    }
    if(k==='facing'){
        // From this side of the table the rail is between viewer and seat.
        for(const x of [-18,15])for(const y of [-16,14])box(x,y,0,5,5,27,...rosewood);
        box(-20,-18,23,41,37,6,...rosewood);
        box(-18,-16,29,34,33,3,'#b25835','#7f4027','#723222');
        for(const y of [-16,15]){
            box(-18,y,29,4,4,17,...rosewood);
            box(-18,y,43,35,4,4,...rosewood);
            box(15,y,29,5,5,37,...rosewood);
        }
        box(15,-6,30,5,13,34,...rosewood);
        box(13,-21,64,8,45,5,...rosewood);
        for(const z of [39,57,66])rod([21,-4,z],[21,5,z],'#bc8251',1.75);
        return;
    }
    if(k==='altar'){
        // Lacquer, layered lotus moulding and a blank central tablet.
        // Never infer a particular deity from a generic shrine name.
        const lacquer=['#983b28','#78271f','#5a251f'],gold=['#d59a46','#ae6936','#78502d'];
        box(-18,-45,1,36,90,8,...ebony);
        box(-14,-43,9,29,86,31,...lacquer);
        for(const y of [-39,-13,13]){
            box(15,y,11,2,24,25,...lacquer);
            for(let j=0;j<2;j++){
                const a=17,h=y+12,z=23;
                shape([p(a,h,z-9+j*4),p(a,h+9-j*4,z),p(a,h,z+9-j*4),p(a,h-9+j*4,z)],j?'#913421':'#b88747',dark,.93);
            }
        }
        box(-17,-46,39,36,92,6,...gold);
        box(-12,-41,45,20,82,57,...lacquer);
        for(const y of [-40,36]){
            box(8,y,45,6,5,61,...gold);
            for(const z of [47,95])box(7,y-1,z,8,7,6,...lacquer);
        }
        for(const y of [-20,0,20]){
            box(9,y-8,50,4,16,44,...gold);
            box(13,y-6,52,2,12,40,...ebony);
            for(const z of [54,89])rod([15,y-4,z],[15,y+4,z],'#c89a51',1.24);
            shape([p(9,y-8,95),p(9,y,103),p(9,y+8,95)],'#bd7b45',dark,1);
        }
        for(let j=0;j<3;j++){
            const w=41+j*5;
            box(-14-j,-w,103+j*4,31+j*3,w*2,4,...(j===1?gold:ebony));
        }
        for(const i of [-1,1]){
            const a=p(11,i*43,112),b=p(11,i*55,114),v=p(11,i*63,125);
            shape([a,b,v],null,dark,6);shape([a,b,v],null,'#b87a3e',3.4);
            oval(...v,3,3,'#d6ac68',dark,.93);
        }
        return;
    }
    if(k==='blind'){
        for(const y of [-59,59])box(-4,y-2,0,7,5,107,...rosewood);
        box(-4,-62,101,8,124,5,...ebony);
        for(let j=0;j<35;j++){
            const z=100-j*2.72;
            rod([0,-57,z],[0,57,z],j%2?'#826939':'#a49055',2.85);
            for(let i=-1;i<2;i++)rod([0,i*37-1,z],[0,i*37+1,z],'#573b24',2.35);
        }
        box(-3,-56,5,7,112,4,...rosewood);
        return;
    }
    if(k==='shaft'){
        // The drive wheel meets the wooden shaft behind the millstone.
        c.save();c.translate(-11,-47);c.transform(1,-.5,0,1,0,0);
        for(const [col,w]of [[dark,13],['#7c4e32',10],['#aa8049',2]]){
            c.beginPath();c.arc(0,0,45,0,2*Math.PI);c.strokeStyle=col;c.lineWidth=w;c.stroke();
        }
        for(let j=0;j<14;j++){
            c.rotate(Math.PI/7);line([0,0],[0,44],dark,5.3);
            line([0,0],[0,44],'#9e7146',3.6);
            shape([[-3,41],[7,40],[7,52],[-3,53]],'#966941',dark,1.34);
        }
        c.restore();
        box(-11,-5,42,47,10,9,...ebony);
        oval(-11,-47,10,10,'#704022',dark,1.7);
        oval(-11,-47,5,5,'#bb995f',dark,1.38);
        return;
    }
    if(k==='mill'){
        for(const x of [-21,15])for(const y of [-21,15])box(x,y,0,6,6,22,...ebony);
        box(-25,-25,17,50,50,5,...rosewood);
        for(const z of [28,47]){
            const a=z===28?42:36;
            shape([[-a,-z-7],[a,-z-7],[a,-z+2],[a*.79,-z+11],[0,-z+17],[-a*.8,-z+11],[-a,-z+3]],'#756d64',dark,1.6);
            oval(0,-z,a,a*.4,'#605955','#312822',1.8);
            for(let j=-7;j<=7;j++){
                const x=j*a*.12,v=a*.38*Math.sqrt(1-(x/a)**2);
                line([x,v-z-10],[x+1.8,v-z],'#413c38',1.35);
                line([x+2,v-z-10],[x+3.5,v-z],'#b6ad9685',1.13);
            }
            oval(0,-z-11,a,a*.4,'#a69c8c',dark,1.68);
        }
        oval(0,-58,12,5,'#544736',dark,1.48);
        for(let j=0;j<12;j++)oval(-8+r()*16,-61+r()*4,2,1,'#efe3b4');
        box(-27,-4,59,8,8,24,...rosewood);
        box(-29,-35,80,9,40,6,...ebony);
        return;
    }
    if(k==='rice'){
        for(let i=0;i<6;i++)oval(0,-11-i*4,24,11,i%2?'#b7834b':'#d29d5c','#785332',1.2);
        oval(0,-31,20,8.3,'#d9c494',dark,1);
        for(let j=0;j<65;j++){
            const a=r()*6.28,h=r();oval(Math.cos(a)*18*h,-31+Math.sin(a)*6*h,1.6,.83,j%2?'#fff0c8':'#b59c65');
        }
        rod([0,0,32],[7,-7,52],dark,6.2);rod([0,0,32],[7,-7,52],'#91623b',3.8);
        return;
    }
    if(k==='punchbag'||k==='padded'){
        const wooden=k==='padded';
        if(!wooden){
            for(const y of [-33,33]){
                box(-18,y-5,0,37,10,6,...ebony);
                box(-3,y-3,5,6,6,112,...rosewood);
            }
            box(-5,-40,112,10,80,6,...rosewood);
            for(const y of [-8,8])rod([0,0,113],[0,y,90],dark,2.5);
        }
        const u=wooden?0:-15;
        if(wooden)oval(0,-5,24,10,'#683f28',dark,2);
        shape([[-6,u-76],[-16,u-68],[-16,u-20],[-10,u-9],[9,u-9],[17,u-19],[15,u-65],[6,u-75]],
            fade(c,-15,u-21,15,u-20,wooden?'#542c25':'#8e6d48',wooden?'#ad6741':'#d8b680',wooden?'#643823':'#976a47'),dark,1.75);
        for(const z of [15,62])line([-14,u-z],[15,u-z-2],wooden?'#523627':'#916242',3);
        for(let j=0;j<8;j++)line([-5,u-58+5*j],[-1,u-56+j*5],'#493429',1.2);
        if(wooden){
            oval(0,-82,10,13,'#945432',dark,1.7);
            for(const t of [-1,1]){
                line([12*t,-61],[24*t,-36],dark,12);
                line([12*t,-61],[24*t,-36],'#945432',9);
            }
        }
        return;
    }
    // Folded, stitched volumes lie flat. Closed scroll boxes and the open
    // lattice cabinet have different depths, feet and profiles.
    const covers=['#3b635e','#365569','#8c5440','#6b4f48','#45625d','#7c6646'];
    const stack=(x,y,z,n=3,s=0)=>{
        for(let j=0;j<n;j++){
            const a=x+r()*3-1.5,b=y+r()*4-2,h=z+3.9*j;
            box(a,b,h,19,27,3.8,covers[(s+j)%6],'#d1bb8d','#a28762');
            rod([a+18,b+2,h+3.7],[a+18,b+25,h+3.7],'#f1db9f',.85);
            if(j+1===n){
                rod([a+2,b+2,h+4],[a+2,b+25,h+4],dark,1.15);
                for(let i=0;i<4;i++)rod([a,b+4+i*6,h+4],[a+4,b+4+i*6,h+4],'#dcc597',.88);
                rod([a+14,b+3,h+4],[a+14,b+13,h+4],'#ecd7a5',2.9);
            }
        }
    };
    function rolls(y,z,n){
        for(let j=0;j<n;j++){
            const a=y+(j%3)*8+(j>=3?4:0),h=z+4+Math.floor(j/3)*6.6;
            rod([-12,a,h],[12,a,h],dark,8.5);
            rod([-12,a,h],[12,a,h],j%2?'#dcc498':'#c8a879',6.8);
            rod([-2,a,h+2],[0,a,h+2],'#8c4231',4.4);
            oval(...p(12,a,h),3.5,3.9,'#b58e5f',dark,.85);
            oval(...p(12,a,h),1.2,1.4,'#5f4838');
        }
    }
    if(['folioCabinet','curlShelf','folioChest','scrollCoffer'].includes(k)){
        const high=k==='folioCabinet',narrow=k==='curlShelf',small=k==='folioChest';
        const len=high?60:narrow?36:small?29:50,bottom=small?15:high?22:narrow?11:28;
        const cap=high?96:narrow?78:bottom;
        const wood=['#855537','#5c3626','#3c2722'];
        for(const x of [-14,10])for(const y of [-len+2,len-8]){
            box(x,y,0,6,6,9,...wood);
            box(x-.5,y-.5,2,7,7,2,...copper);
        }
        box(-16,-len,6,32,len*2,bottom-4,...wood);
        for(const side of [-1,1]){
            const y=side<0?-len+1:1;
            box(16.1,y,7,1.5,len-2,bottom-6,...rosewood);
            rod([18,y+3,10],[18,y+len-5,10],'#cd935b',.84);
            oval(...p(18,side*6,4+bottom*.5),2.2,2.6,'#d0944c',dark,.95);
        }
        box(-17,-len-2,bottom,36,len*2+4,4,...wood);
        if(high||narrow){
            box(-16,-len,bottom+4,3,2*len,cap-bottom-3,...wood);
            for(const y of [-len,len-4])box(-13,y,bottom+4,30,4,cap-bottom-4,...wood);
            if(high){
                box(-13,-1,26,30,3,69,...wood);
                box(-13,-56,56,30,55,4,...wood);
                stack(-7,-52,26,5,1);stack(-6,-25,26,4,3);
                box(-12,-26,60,29,3,36,...wood);
                rolls(-48,60,5);stack(-5,-23,60,7,2);
                for(const z of [46,71])box(-13,2,z,30,55,3.5,...wood);
                for(const [z,n]of [[26,4],[50,5],[75,4]]){
                    stack(-8,3,z,n,Math.floor(z/8));rolls(36,z,4);
                }
            }else{
                for(const z of [35,55])box(-15,-len,z,32,len*2,3,...wood);
                box(-12,-2,38,29,4,39,...wood);
                stack(-7,-27,15,4);stack(-6,2,15,5,4);
                rolls(-24,38,3);rolls(6,38,5);rolls(-24,58,5);rolls(6,58,4);
            }
            box(-19,-len-3,cap,39,len*2+6,5,...wood);
            rod([20,-len-2,cap+3],[20,len+2,cap+3],'#cd985f',1.45);
        }else if(small){
            stack(-9,-26,19,3,2);rolls(9,19,2);
        }else{
            stack(-8,-38,bottom+4,3,2);
            box(-12,3,bottom+4,27,30,3,...ebony);
            rolls(10,bottom+7,3);
        }
        return;
    }
    if(k==='watchRack'){
        box(-13,-50,0,26,102,12,...ebony);
        box(-12,-49,10,5,98,65,...rosewood);
        for(const z of [16,64,75])box(-14,-52,z,19,104,5,...ebony);
        for(const y of [-50,-17,16,48])box(-8,y,10,8,4,63,...rosewood);
        for(const a of [-32,1,34]){
            // Pegs for metal key rings and the heavy wooden restraints.
            rod([-6,a,60],[7,a,60],'#b3a083',3.3);
            const [x,y]=p(7,a,52);
            if(a!==1){
                for(const [col,w] of [[dark,5],['#857c6d',2.6]]){
                    c.beginPath();c.ellipse(x,y,7,9,.3,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=w;c.stroke();
                }
                for(let j=-1;j<=1;j++){
                    line([x+2*j,y+8],[x+4*j,y+26],dark,4);
                    line([x+2*j,y+8],[x+4*j,y+26],'#b49360',2);
                    line([x+4*j,y+24],[x+4*j+3.5,y+23],'#c7aa7d',2);
                }
            }else{
                box(0,-9,22,6,21,36,...ash);
                for(const z of [30,49])oval(...p(7,2,z),5.1,5.9,'#2c2627','#bb916b',1.3);
            }
        }
        return;
    }
    if(k==='watchDesk'){
        // A worn trestle with a ledger and flask, rather than the broad
        // polished drawer desk used in a private study.
        for(const y of [-40,40]){
            for(const x of [-17,13])box(x,y-3,0,5,6,28,...ebony);
            box(-19,y-4,9,38,7,4,...rosewood);
        }
        box(-3,-42,9,6,84,4,...ebony);
        for(let j=-1;j<=1;j++)box(-7+j*14,-46,28,14,92,5,...['#916441','#6f4833','#523226']);
        stack(-10,-9,33,2,5);
        flasks(-8,29,34,1);cup(8,26,34,6,'#987051');
        for(let n=0;n<3;n++){
            rod([-10,-34+n*6,35],[12,-33+n*6,35],dark,5);
            rod([-10,-34+n*6,35],[12,-33+n*6,35],'#b28550',3.4);
        }
        return;
    }
    if(k==='rushBed'){
        for(let j=0;j<7;j++)box(-20+j*6,-34,0,6,68,6,...['#806345','#644732','#443024']);
        for(let j=0;j<120;j++){
            const a=r()*39-20,b=r()*58-29;
            rod([a-3,b-4,6],[a+2,b+5,6.5],j%2?'#b18b4f':'#7c623d',1.6);
        }
        for(const x of [-9,6]){
            const [u,v]=p(x,-20,13);
            line([u-12,v-6],[u+12,v+6],dark,15);line([u-12,v-6],[u+12,v+6],'#867958',12);
            line([u,v-5],[u-3,v+5],'#4e392a',2);
        }
        return;
    }
    if(k==='bars'||k==='jamb'||k==='gateLeaf'||k==='joint'){
        const leaf=k==='gateLeaf',end=k==='jamb',H=leaf?85:99;
        if(leaf)c.translate(-26,13);
        const span=k==='joint'?95:64;
        const post=(a,z,h,s=4)=>{
            box(-s,a-s,z,s*2,s*2,h,...steel);
            rod([s-.5,a-s+1,z+1],[s-.5,a-s+1,z+h-1],'#c8b78c88',1.3);
            for(let i=0;i<4;i++){
                const v=a-s+2+3*r(),t=z+h*r();
                rod([s,v,t],[s,v-.1,t+3],'#a171465e',1.3);
            }
        };
        if(!leaf)box(-10,-32,0,20,span,8,...ash);
        // Narrow openings between bars keep the cutaway readable.
        for(let i=-25.6;i<span-32;i+=12.8)post(i,leaf?4:8,H-11,2.05);
        for(const z of [leaf?4:8,H-20,H-6]){
            box(-4.6,-32,z,9.2,span,6,...(leaf?copper:steel));
            for(const y of [-23,2,24])oval(...p(5.5,y,z+2.4),1.5,1.7,'#c2955f',dark,.74);
        }
        if(!leaf)box(-9,-32,H,18,span,6,...ash);
        if(leaf){for(const y of [-29,29])post(y,2,H,3.5)}
        if(end){
            post(0,1,H+12,7);
            for(const z of [2,19,76,101]){
                box(-8,-8,z,16,16,6,...steel);
                oval(...p(9,0,z+3),1.7,2.1,'#b59261',dark,.7);
            }
            box(-9,-9,H+13,18,18,4,...ash);
            box(7,-7,44,5,13,16,...copper);
            const [x,y]=p(15,-1,48);
            for(const [col,t]of [[dark,4.5],['#b88c57',2.25]]){
                c.strokeStyle=col;c.lineWidth=t;c.beginPath();c.ellipse(x,y,5.8,8.5,.4,0,Math.PI*2);c.stroke();
            }
        }
        return;
    }
    if(k==='strawBed'){
        // Coarse loose straw over a thin pallet. Nothing is tied or moving.
        box(-20,-33,1,39,65,4,'#896234','#6d4932','#553526');
        for(let i=0;i<224;i++){
            const x=r()*39-20,y=r()*61-30,z=4+3*r();
            rod([x+3*r(),y-6,z],[x-3*r(),y+6+r()*6,z+.7],
                ['#57392b','#a17844','#cc9b55','#84603d','#c79658'][i%5],.8+r()*.85);
        }
        box(-14,-26,6,28,12,7,'#a28e72','#786952','#635445');
        for(let i=-9;i<=9;i+=6)rod([i,-26,13],[i+2,-16,13],'#d3bc917d',1);
        shape([p(-20,5,7),p(11,-4,8),p(23,9,6),p(18,29,3),p(-19,28,8)],'#605c56',dark,1.5);
        shape([p(-19,6,8),p(12,-4,8),p(17,2,7),p(-16,15,8)],'#8d8571',dark,1);
        rod([-12,16,8],[18,10,8],'#aca08486',1.6);
        return;
    }
    if(k==='bucket'){
        oval(0,-4,18,7,'#4a3329',dark,2);
        for(let i=0;i<10;i++){
            const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
            const at=(t,u,v)=>[u*Math.cos(t),v+u*.39*Math.sin(t)];
            shape([at(a,19,-29),at(b,19,-29),at(b,16,-6),at(a,16,-6)],i%2?'#805330':'#986c43','#462f26',1.1);
        }
        for(const h of [-23,-9])for(const [col,w]of [[dark,4.8],['#797271',2.1]]){
            c.beginPath();c.ellipse(0,h,17,6.5,0,0,Math.PI);c.strokeStyle=col;c.lineWidth=w;c.stroke();
        }
        oval(0,-29,19,8,'#997347',dark,1.7);
        oval(0,-29.5,16,6,'#45332a',dark,.9);
        oval(0,-27.4,13,3.2,'#5f685e');line([-4,-27],[6,-29],'#d9caac8c',1.2);
        shape([[-17,-28],[-16,-44],[16,-49],[17,-30]],null,dark,3);
        line([-9,-45],[8,-48],'#987550',4.5);
        return;
    }
    if(k==='bowl'){
        oval(0,-2,9,4,'#675043',dark,1);
        shape([[-14,-12],[14,-12],[9,-2],[5,0],[-6,0],[-11,-3]],'#815745',dark,1.4);
        oval(0,-12,14,6,'#b67a53',dark,1.8);
        oval(0,-12,11,4,'#3c302a','#d89a68',1);
        line([-6,-9],[-2,-5],dark,1.4);line([-2,-5],[-4,-2],dark,1.3);
        return;
    }
    if(k==='rail'){
        for(let i=-54;i<=54;i+=18)box(-2,i-2,1,4,4,36,...rosewood);
        for(const i of [-60,60]){
            box(-3.5,i-3.5,0,7,7,44,...ebony);
            box(-4,i-4,43,8,8,4,...rosewood);
            oval(...p(0,i,50),4,5,'#ac7248',dark,1);
        }
        for(const z of [3,27,35])box(-3,-62,z,6,124,4,...rosewood);
        return;
    }
    if(k==='prayerMat'){
        box(-21,-18,0,42,36,2,'#98743e','#a46e41','#6d452b');
        for(let n=5;n>0;n--)oval(0,-11+n,23+n*.42,10+n*.35,n%2?'#c18e50':'#967543','#543625',1);
        for(let n=10;n>1;n--)oval(0,-10,n*2.2,n*.96,n%2?'#e3b567':'#ce9750','#966534',.6);
        oval(0,-10,3,1.4,'#be5027');
        return;
    }
    if(k==='banquet'){
        const wood=['#a5653e','#814226','#593326'];
        for(const x of [-20,16])for(const y of [-20,16]){
            box(x-1,y-1,0,8,8,4,...ebony);
            box(x,y,3,6,6,28,...wood);
        }
        for(const y of [-17,19])box(-17,y,11,36,3,3,...wood);
        for(let n=8;n>=0;n--)oval(0,-35+n,49,24,n===0?'#aa6740':n>4?'#633423':'#80502f',dark,1.27);
        oval(0,-36,47,22.4,'#a5663b','#daa56c',1.4);
        oval(0,-36,41,19.3,'#844327','#644131',1.2);
        for(let i=0;i<3;i++){
            const a=i*2.094+.42,b=Math.cos(a)*21,d=Math.sin(a)*21,[u,v]=p(b,d,39);
            oval(u,v,12,5.2,'#718e79',dark,1.2);oval(u,v-2.7,13.5,6,'#e1d9b0',dark,1.1);
            for(let j=0;j<13;j++)oval(u+r()*16-8,v-2-r()*5,3,1.8,['#a44129','#658344','#c7792c'][i],null);
        }
        teapot(-5,-6,40);cup(-20,8,40,4.6);cup(22,-8,40,4.5);
        return;
    }
    const offer=k==='oblation',music=k==='qin',office=k==='docket',banquet=k==='meal';
    const a=music?19:banquet?27:24,b=music?47:banquet?32:50,z=music?24:offer?43:38;
    const wood=office?['#994733','#75332a','#582728']:rosewood;
    for(const x of [-a+5,a-5])for(const y of [-b+5,b-5]){
        box(x-3,y-3,2,6,6,z-6,...wood);
        box(x-4,y-4,0,8,8,4,...ebony);
        box(x-4,y-4,z-15,8,8,4,...wood);
    }
    for(const x of [-a+5,a-5]){
        box(x-2,-b+4,z-12,4,2*b-8,9,...wood);
        rod([x+2,-b+5,z-6],[x+2,b-5,z-6],'#cb9659',1.2);
    }
    box(-a,-b,z-5,2*a,2*b,5,...wood);
    box(-a-1,-b-1,z,2*a+2,2*b+2,1.8,...wood);
    if(banquet){
        flasks(-13,-17,z+2);cup(0,19,z+2,5);cup(-15,9,z+2,4.9);
        const [x,y]=p(10,4,z+5);
        oval(x,y,17,7,'#a0ad95',dark,1);oval(x,y-2,15,6,'#ecd9a2',dark,1);
        for(let j=0;j<15;j++)oval(x+r()*19-11,y-r()*4-2,3,2.5,j%2?'#9d4b2c':'#bf713c');
        shape([p(1,-23,z+2),p(4,-29,z+7),p(18,-28,z+9),p(21,-15,z+4),p(10,-13,z+4)],'#af9471',dark,1.2);
        rod([11,-30,z+11],[12,-17,z+8],'#714631',2.7);
        rod([3,-22,z+8],[19,-22,z+9],'#714631',2.8);
        return;
    }
    if(music){
        box(-7,-42,z+2,15,84,5,...ebony);
        for(const n of [-39,36])box(-7,n,z+7,15,2,2,...copper);
        for(let j=-3;j<=3;j++)rod([j*1.7,-38,z+9],[j*1.7,37,z+9],'#ebcc92',.74);
        for(let j=-30;j<=30;j+=5)oval(...p(7.4,j,z+7),.82,1,'#e5ddae');
        return;
    }
    if(offer){
        for(const y of [-37,37]){
            const [x,v]=p(0,y,z+2);
            for(const [h,w,d]of [[2,8,'#976339'],[8,3,'#b57341'],[15,7,'#a36b3c']])oval(x,v-h,w,w*.45,d,dark,1.34);
            line([x,v-15],[x,v-34],dark,7);line([x,v-15],[x,v-34],'#bf3e2d',5);
            oval(x,v-39,3,6,'#f9a640');oval(x,v-37,1.9,3.9,'#fffbd3');
            shade(c,x,v-39,31,31,.31,0,'255,149,33');
        }
        oval(0,-48,13,4,'#a36437',dark,1.2);
        oval(0,-53,9,6,'#a05a32',dark,1.5);
        oval(0,-58,21,8,'#c99247',dark,1.65);
        oval(0,-59,18,5,'#703923',dark,1);
        for(const [u,v,t]of [[-11,-62,0],[12,-62,1],[4,-66,0],[-6,-68,1],[0,-60,1]]){
            oval(u,v,6.4,6.5,t?'#bb3e28':'#dd9d40','#753023',1.1);
            oval(u+1,v-3.9,1.65,1.1,'#ffdd8280');line([u,v-5],[u-1,v-8],rib,1);
        }
        return;
    }
    // Closed drawers, inkstone, ruled paper and a brush. No text or
    // disclosure of the study's hidden contents before the visit.
    box(-a+4,-b+8,z-18,2*a-8,2*b-16,13,...wood);
    for(const y of [-27,0,27]){
        box(a-4,y-12,z-17,2,25,11,...wood);
        oval(...p(a-1,y,z-11),2.4,3,'#d19c56',dark,1.2);
    }
    box(-17,-19,z+2,32,39,1.7,'#e8d5a3','#c3a572','#95704a');
    for(let j=0;j<7;j++)rod([j*3.7-12,-12,z+4],[j*3.7-12,12-r()*9,z+4],'#806144',.96);
    box(6,24,z+2,13,16,3,...ebony);
    oval(...p(12,31,z+5),6.5,3,'#282325',dark,1);
    rod([-13,23,z+4],[6,33,z+5],'#c59d57',2);
    rod([6,33,z+5],[11,35,z+6],dark,2.5);
    if(office){
        box(-15,-40,z+2,17,14,15,...ebony);
        for(let i=0;i<5;i++){
            const a=p(-5,-33,z+17),b=p(-5+i%2,-46+i*6,z+30+r()*10);
            line(a,b,dark,4.6);line(a,b,'#b6432e',3);oval(...b,2,1.8,'#d5864d');
        }
        box(7,-39,z+2,11,11,8,...copper);
        box(9,-36,z+10,7,5,4,...ebony);
    }else{
        const [x,v]=p(-6,-35,z+2);
        oval(x,v,10,4,'#805233',dark,1.5);
        line([x,v],[x,v-14],dark,7);line([x,v],[x,v-14],'#bc8250',4);
        oval(x,v-13,13,5.8,'#a27842',dark,1);
        oval(x,v-15,12,4.4,'#573929',dark,1);
        shape([[x-3,v-15],[x-4,v-22],[x+2,v-33],[x+4,v-21],[x+2,v-15]],'#fead35','#864d1c',1);
        oval(x,v-19,2.6,5.3,'#fff5ad');
        shade(c,x,v-24,66,56,.38,0,'255,187,69');
    }
}

