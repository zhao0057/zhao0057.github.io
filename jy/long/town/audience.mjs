// The three halls use the ordinary town renderer and the same story anchors.
// Art tracks the local account only. It does not expose an undiscovered story
// or make a collectible out of an object that belongs to another character.
import {shade} from '../art/cast.mjs';
import {block,fade} from './finish.mjs';
import {stores} from './gatherings.mjs';
import {commission,course,ewer,guest} from './roomPieces.mjs';

const ink='#261c1e',gold='#e9be73',shadeGold='#94582a',iron='#2f3440';
const bronze=['#f5c475','#b1763c','#6b3c29'],elm=['#b88354','#7b482f','#4f2d24'];
const steel=['#98a1a3','#58606e','#343942'],ebony=['#725347','#3f302e','#302129'];
const cinnabar=['#b55838','#843426','#4f2020'],lacquer=['#80402c','#512921','#341d20'];
function path(c,points,paint,edge,width=1.4){
    c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++){
        const a=points[i];
        if(a.length===2)c.lineTo(...a);
        else if(a.length===4)c.quadraticCurveTo(...a);
        else c.bezierCurveTo(...a);
    }
    if(paint){c.closePath();c.fillStyle=paint;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function disk(c,x,y,r,col,rim,w=1){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(col){c.fillStyle=col;c.fill()}
    if(rim){c.strokeStyle=rim;c.lineWidth=w;c.stroke()}
}

// 天龙八部 10619–10622, 10706–10731, 10749. Floor seating, skins,
// tallow lights and the lion cage, still locked after the escape.
function cage({c,p,box,rod,poly,line,oval,shadow},q){
    c.save();c.translate(0,-21);
    shadow(118,66,0);
    box(-47,-47,0,94,94,6,ebony);
    box(-46,-46,6,92,92,3,steel);
    for(let y=-44;y<45;y+=9)box(-45,y,9,90,8.7,2,elm,ink,.7);
    if(q.used){
        box(-22,-17,11,39,44,1,['#130f13','#403641','#403641']);
        poly([[-21,-16,12],[16,-16,12],[11,-12,12],[-19,-12,12]],'#673e2a',ink);
        for(let j=0;j<9;j++)oval(...p(-7+j*3,25-j*3,15),j%2?5:2.2,2.5,null,iron,2.1,.36);
    }
    const shaft=(a,b,w=5)=>{
        const u=p(...a),v=p(...b);
        line(u,v,'#1f1c26',w+1.7);
        line(u,v,'#4f515b',w);
        line([u[0]+1,u[1]-1],[v[0]+1,v[1]-1],'#acaba0',w*.28);
    };
    for(const d of [-43,43]){
        for(let t=-42;t<=42;t+=14){
            shaft([t,d,11],[t,d,115]);shaft([d,t,11],[d,t,115]);
        }
        for(const z of [14,106]){
            shaft([-44,d,z],[44,d,z],6);
            shaft([d,-44,z],[d,44,z],6);
        }
    }
    for(let x=-44;x<=44;x+=11)shaft([x,-44,115],[x,44,115],4);
    for(const x of [-45,45])for(const y of [-45,45]){
        shaft([x,y,9],[x,y,118],7.2);
        for(const z of [11,107,117])box(x-4,y-4,z,8,8,4,steel);
    }
    for(const x of [-45,45]){
        shaft([x,-43,117],[x,43,117],6);
        shaft([-43,x,117],[43,x,117],6);
    }
    // Hinges and padlock stay on the door even on a return visit.
    for(const z of [24,88])box(43,22,z,6,7,8,bronze);
    for(const t of [-25,24])shaft([45,t,15],[45,t,105],5.2);
    box(45,-32,58,4,33,7,bronze);
    oval(...p(50,-17,56),5,8,null,ink,4.7,.21);
    oval(...p(50,-17,56),5,8,null,gold,1.9,.21);
    box(48,-24,44,6,14,11,bronze);
    rod([55,-16,49],[55,-16,52],ink,2.6);
    c.restore();
    return [157,84];
}
function skin(k,x,y,z,tone,angle=0){
    const {c,p,oval,pit}=k;pit(x,y,z,22);
    c.save();c.translate(...p(x,y,z));c.rotate(angle);
    path(c,[[-9,-30],[-22,-40,-27,-25,-15,-14]],null,ink,5);
    path(c,[[-9,-30],[-22,-40,-27,-25,-15,-14]],null,'#be8755',2.5);
    path(c,[[-16,-1],[-21,-20,-10,-22,-7,-33],[-6,-44],[4,-44],[5,-36],
        [17,-27,18,-18,16,-4],[10,2,-4,4,-16,-1]],
        fade(c,-17,-2,18,-11,'#4a2621',tone,'#a35d32','#462325'),ink,1.8);
    path(c,[[-6,-30],[-17,-19,-26,-11,-13,-3],[-6,2,8,2,12,-3]],null,'#e7b36f',.97);
    for(let t=0;t<8;t++)block(c,-12+3*t,-4+(t>1&&t<6?2:0),1,3,gold);
    path(c,[[-14,-21],[-8,-14,5,-13,14,-19]],null,'#5e1e19',6);
    path(c,[[-14,-23],[-8,-16,5,-15,14,-21]],null,'#e0a05c',1);
    oval(0,-18,3.2,3.5,gold,ink,.85);
    block(c,-5,-48,9,7,'#c48a54',ink);
    for(let j=0;j<2;j++)block(c,-8,-42+j*4,15,3,'#c9a264',ink,1);
    c.restore();
}
function skins(k,q){
    const {box,rod,pit}=k;
    if(q.kind==='skinRack'){
        for(const y of [-25,20]){
            pit(-5,y,0,14);
            box(-17,y,1,30,6,5,ebony);box(-9,y,4,6,6,62,elm);
        }
        box(-10,-30,57,8,60,6,elm);
        for(const y of [-11,12])rod([-5,y,63],[7,y,51],ink,2.3);
        skin(k,4,-9,9,'#bb7c43',.13);
        skin(k,9,18,6,'#815139',-.04);
        return [65,46];
    }
    k.stand(21,31,17,ebony);
    skin(k,-4,10,17,'#cc853e',.14);
    k.bowl(4,-18,17,10,q.used?'#aa9683':'#642d1b',bronze);
    if(q.kind==='wine')k.bowl(12,2,17,8,'#994823');
    return [61,43];
}
function candles(k,q){
    const {box,lamp,stand}=k;
    stand(14,14,38,ebony);
    box(-9,-9,38,18,18,10,bronze);
    lamp(0,0,48,!q.used,true);
    return [93,23];
}
function lances({rod,box,p,poly,shadow}){
    shadow(59,22);
    for(const y of [-20,16]){
        box(-14,y,0,28,6,4,ebony);box(-4,y,3,8,6,49,elm);
    }
    box(-4,-26,46,8,52,6,elm);
    for(const y of [-17,0,17]){
        const z=93+y*.36;
        rod([12,y,0],[-1,y,z],ink,6);rod([11,y,0],[-2,y,z],'#bd6c39',3);
        poly([[-1,y,z],[-3,y+8,z-24],[0,y+7,z-14],[3,y+14,z-28],[2,y-4,z-8]],'#9d2721',ink);
        poly([[-2,y,z],[-9,y,z+7],[-5,y,z+26],[3,y,z+8]],'#c0ccd0',iron);
        rod([-4,y,z],[-5,y,z+20],iron,1.5);
    }
    return [114,37];
}

// 侠客行（下） 163, 273, 307–309, 413–415. Two rows of tables leave
// the centre clear. Keep a round stool on its side where it fell.
function feast(k,q){
    const {stand,box,bowl,rod}=k,x=q.x,y=q.y;
    const near=y===4;
    stand(21,32,34,lacquer);
    box(-20,-32,34,40,64,.8,['#9a3926','#53251b','#55201c'],ink,.7);
    for(const i of [-18,18])rod([i,-32,35],[i,32,35],gold,1.3);
    if(!q.used){
        if(near){
            ewer(k,-2,-9,35);
            course(k,1,13,35,12,['#f7d575','#e39252','#ce6e2f'],8);
        }else{
            course(k,-1,-8,35,12,['#bb5132','#ebc079','#ed8936'],9);
            course(k,1,14,35,10,['#89a965','#7b8735','#d9cf91'],7);
        }
    }else if(near)course(k,2,1,35,14,['#ad5c34','#d4a361'],3);
    for(const side of [-1,1]){
        bowl(12*side,(y%2?1:-1)*side*21,35,6.8,q.used?'#b9a981':'#a45229');
        for(let j=0;j<2;j++)rod([side*(12+2*j),-9,35],[side*(12+2*j),8,35],ink,1.25);
    }
    return [near?60:49,46];
}
function stool(k,q){
    const {box,oval,p,rod,shadow}=k;
    const tipped=q.used&&q.y===5&&(q.x===3||q.x===7);
    const occupied=q.seated&&q.y===5&&(q.x===3||q.x===7);
    if(tipped){
        shadow(37,14,.4);
        for(const x of [-10,10])for(const y of [-12,9]){
            rod([x,-11,y+16],[x,14,y+16],ink,6);
            rod([x,-11,y+16],[x,14,y+16],'#a76038',3.4);
        }
        oval(...p(0,13,16),10,17,'#67291f',ink,2,-.39);
        oval(...p(0,17,16),10,17,'#ab6034',ink,1.45,-.39);
        oval(...p(0,17,16),7,14,null,gold,.9,-.39);
        return [33,34];
    }
    shadow(28,15);
    for(const i of [-10,7])for(const j of [-10,7])box(i,j,0,4,4,19,cinnabar);
    for(let h=18;h<=23;h+=2)oval(0,-h,19,9.3,h===22?'#b87140':'#67291f',ink,1.5);
    oval(0,-22,15,7,null,gold,1.15);
    if(occupied)guest(k,0,0,q.x===3?1:2);
    return [occupied?93:31,occupied?32:20];
}
function threeCups(k,q){
    k.stand(25,39,32,lacquer);
    if(q.used)for(const y of [-23,0,23])k.bowl(0,y,32,10,'#b19b6c');
    else{
        ewer(k,-11,-21,32);
        course(k,1,7,32,14,['#db9b55','#da7a36','#f2c46d'],7);
        for(const i of [-13,13])k.bowl(i,26,32,7);
    }
    return [54,51];
}
function lantern(k){
    const {c,box,oval,shadow}=k;
    shadow(34,15);box(-15,-15,0,30,30,6,ebony);box(-9,-9,6,18,18,6,bronze);
    box(-3,-3,12,6,6,64,ebony);
    shade(c,1,-92,63,78,.53,0,'255,142,43');
    for(const z of [35,58,70,114])box(-6,-6,z,12,12,5,bronze);
    oval(0,-93,19,23,fade(c,-19,-80,19,-80,'#77151c','#e84926','#ffbd54','#ef4826','#741a1b'),ink,1.7);
    for(const a of [7,13])oval(0,-93,a,22.5,null,'#922519',1);
    oval(-5,-93,5,10,'#ffe4858c');
    for(const z of [72,113]){
        oval(0,-z,10,4.7,shadeGold,ink,2);
        oval(0,-z-2,10,4.7,gold,ink,1.2);
    }
    oval(0,-121,3.8,4.9,gold,ink);
    return [123,19];
}

// 碧血剑（中） 467–491, 581–617, 649. Evidence is read at the
// table. Leave fragments behind, never a fresh pair of collectible letters.
function sheet(k,x,y,z,torn,seal){
    const {poly,rod}=k;
    const edges=torn?[[x+13,y+22,z],[x+10,y+18,z],[x+6,y+24,z],[x+3,y+20,z],[x,y+23,z]]
        :[[x+13,y+29,z],[x,y+29,z]];
    poly([[x,y,z],[x+13,y,z],...edges],'#f2daa7','#543727',.85);
    for(let i=2;i<=10;i+=2.5)for(let j=2;j<=16;j+=3){
        if((i+j)%5>4)continue;
        rod([x+i,y+j,z+.35],[x+i,y+j+1.8,z+.35],'#39271c',1);
    }
    if(seal)poly([[x+1,y+21,z+.4],[x+5,y+21,z+.4],[x+5,y+25,z+.4],[x+1,y+25,z+.4]],'#a22d20',null);
}
function letters(k,q){
    const {stand,box,rod,poly,bowl}=k;
    stand(26,38,38,elm);
    box(-22,-29,38,19,11,3,ebony);
    rod([-20,-21,41],[-5,-21,41],'#d59a53',1.1);
    for(const x of [0,4])rod([x,-29,39],[x,-9,39],ink,1.8);
    if(q.used){
        sheet(k,-17,-12,39,true,false);sheet(k,5,-5,39,true,false);
        for(const [x,y]of [[-6,15],[-15,23],[4,25],[9,-14]])poly([[x,y,39],[x+9,y+3,39],[x+1,y+7,39],[x-3,y+3,39]],'#ebd2a1','#7c5c39',.6);
    }else{
        sheet(k,-19,-13,39,false,true);sheet(k,-3,-7,39,false,true);
        bowl(15,-19,38,6.6);
    }
    return [48,55];
}
function stoolAndSword(k,q){
    const {box,rod,poly}=k;
    if(!q.used){
        k.stand(11,22,17,ebony);
        k.bowl(0,2,17,8);return [28,28];
    }
    k.shadow(46,16);
    box(-8,-25,0,5,43,4,elm);
    for(const x of [-8,9]){
        rod([x,17,5],[x,30,27],ink,5);rod([x,17,5],[x,30,27],'#b87b46',2.8);
    }
    box(-10,14,1,22,4,22,elm);
    poly([[-2,-28,1],[-12,-2,1],[-17,2,1],[-14,-7,1]],'#d2e1ea',iron,1);
    poly([[3,-17,2],[7,-14,2],[11,9,2],[5,9,2]],'#b5ced1',iron,1);
    rod([8,7,3],[10,24,3],ink,4.6);
    rod([1,8,3],[16,6,3],'#bd853d',3.4);
    return [29,38];
}
function porcelain(k){
    const {c,stand,oval,line,path}=k;
    stand(15,15,39,ebony);
    oval(0,-40,11,5,'#355150',ink);
    path([[-11,-40],[-10,-51,-33,-77,-10,-84],[-6,-91],[-10,-100],[10,-100],
          [7,-91],[10,-84],[31,-76,11,-55,11,-40],[0,-35,-11,-40]],
         fade(c,-19,-71,19,-71,'#243339','#488a85','#9cc5ad','#386263','#172932'),ink,1.55);
    oval(0,-100,10,4,'#1d3333',gold,1.8);
    for(const sign of [-1,1]){
        path([[6*sign,-72],[12*sign,-58,-6*sign,-58,-7*sign,-51]],null,gold,1.6);
        line([2*sign,-63],[8*sign,-59],gold,1.6);
    }
    for(const y of [-46,-83,-79])path([[-12,y],[0,y+7,12,y]],null,gold,1.3);
    return [104,22];
}

// Carved wood behind the Jinling chairs. One coiled dragon with a pearl.
function roundel(c,x,y,r){
    c.save();c.translate(x,y);c.scale(r/52,r/52);
    disk(c,0,0,52,'#183032',ink,3);
    disk(c,0,0,49,null,gold,2.5);disk(c,0,0,45,null,'#996736',1.2);
    for(let j=0;j<16;j++){
        c.rotate(Math.PI/8);
        path(c,[[-3,41],[0,45],[3,41]],null,shadeGold,1.6);
    }
    const coil=[[16,-12],[41,-38,51,14,23,28],[2,42,-40,26,-34,2],[-27,-16,-14,1,1,14],[11,24,28,8,13,4],[7,2,0,8,7,16]];
    for(const [w,color]of [[11,'#4d2e23'],[9.4,gold],[6.3,'#b47335'],[1.4,'#f6da88']])path(c,coil,null,color,w);
    for(let i=0;i<6;i++){
        const a=i*.28+.51;
        path(c,[[Math.cos(a)*29,Math.sin(a)*27],[Math.cos(a)*38,Math.sin(a)*34]],null,'#5d3b22',1.7);
    }
    path(c,[[17,-16],[8,-26],[8,-36],[-2,-30],[-10,-31],[-15,-23],[-23,-21],[-24,-16],
        [-12,-14],[-5,-10],[-1,-14],[6,-12],[10,-6],[25,-3]],'#e6ab53',ink,1.6);
    path(c,[[-14,-24],[-5,-18],[7,-24]],null,'#553427',2.3);
    disk(c,-9,-22,1.6,ink);
    for(const d of [0,8])path(c,[[-1,-25+d],[8,-23+d,15,-32+d,21,-31+d]],null,'#fff0b4',2.1);
    path(c,[[-18,-17],[-29,-14,-15,-7,-35,-12]],null,'#ffd57b',1.9);
    disk(c,-30,-19,4.4,gold,shadeGold,1.5);disk(c,-31,-20,1.8,'#ffe4a1');
    c.restore();
}
function partitions(c,L,H,d,style){
    const north=style==='prince',river=style==='changle';
    const [timber,edge,body]=north?['#45202a','#ba7753','#812f24']:river?
        ['#4d2325','#c66a42','#772c24']:['#233232','#aa7b48','#355956'];
    block(c,-1,-1,L+2,H+2,timber);
    if(H<80||L<76){
        block(c,3,5,L-6,H-10,body,ink);
        block(c,5,8,L-10,H-17,body,edge,1.6);return;
    }
    const emblem=!north&&!river&&d===-1&&L>310;
    const count=emblem?3:Math.max(1,Math.round(L/(north?132:120))),w=L/count;
    for(let i=0;i<count;i++){
        const x=i*w;
        const blind=north&&d===-1||emblem&&i===1||river&&d===1&&i===Math.floor(count/2);
        const bg=blind?fade(c,x,0,x+w,H,timber,body,timber):
           north?fade(c,x,0,x,H,'#141f32','#536b83','#a3846a'):
           river?fade(c,x,0,x,H,'#191d33','#41617a','#dc804b'):
           fade(c,x,0,x,H,'#cbd1b1','#ffefbe','#debb77');
        block(c,x+3,11,w-6,H-42,bg,ink,3);
        block(c,x+8,16,w-16,H-52,'#161b270f',edge,1.5);
        if(!blind){
            c.save();c.beginPath();c.rect(x+9,17,w-18,H-54);c.clip();
            if(river||north){
                const y=H-77;
                for(let a=x+9;a<x+w;a+=38){
                    path(c,[[a-23,y+25],[a-16,y+13],[a-29,y+10],[a,y-4],[a+27,y+10],[a+16,y+13],[a+18,y+37],[a-28,y+36]],'#202e3a');
                    for(let l=0;l<3;l++)block(c,a-10+l*6,y+14,3,5,l%2?'#e8b963':'#ac5a37');
                }
            }else{
                for(let j=0;j<4;j++){
                    const u=x+17+j*29;
                    path(c,[[u,H],[u+12,91,u-12,55,u+3,10]],null,'#334a3544',3);
                    for(const y of [32+j*5,76-j*5])for(const a of [-1,1])
                        path(c,[[u,y+6],[u+a*18,y-22,u+a*23,y-19],[u+a*18,y+5,u,y+6]],'#35553341');
                }
            }
            const sections=Math.ceil(w/20);
            for(let j=1;j<sections;j++){
                const u=x+8+j*(w-16)/sections;
                block(c,u-1.3,15,2.8,H-46,timber);
                if(!north&&j%2)block(c,u,46,(w-16)/sections,2.2,timber);
            }
            for(const t of [24,28,H-54,H-49])block(c,x+5,t,w-10,2.3,timber);
            c.restore();
        }else if(north){
            const m=x+w/2;
            for(let j=0;j<12;j++){
                const t=x+10+j*(w-20)/12;
                block(c,t,14,(w-20)/12,H-55,fade(c,t,14,t+(w-20)/12,14,'#541e20','#a13a29','#73231f'));
            }
            path(c,[[x+9,23],[m,60],[x+w-9,23]],null,gold,3.2);
            path(c,[[x+9,H-65],[m,H-47],[x+w-9,H-65]],null,gold,2.2);
            for(let j=0;j<2;j++){
                const a=18-j*6,b=72+j*8;
                path(c,[[m,b],[m+a,88],[m,122-j*8],[m-a,88],[m,b]],null,gold,2.3);
            }
        }else if(emblem)roundel(c,x+w/2,H*.461,Math.min(w*.41,55));
        else{
            for(const t of [.28,.5,.72]){
                const a=x+t*w;
                block(c,a-9,22,18,H-71,'#b52e24',ink);
                block(c,a-7,25,14,H-79,'#96291e',gold,.96);
                for(let j=0;j<5;j++)disk(c,a,42+15*j,3.4,gold);
            }
        }
        block(c,x+6,H-31,w-12,26,body,ink,2);
        block(c,x+11,H-27,w-22,17,timber,edge,1.2);
        for(const t of [x,x+w]){
            block(c,t-6,4,12,H-4,fade(c,t-5,0,t+6,0,ink,edge,timber),ink,1.2);
            for(const y of [4,16,H-29,H-15])block(c,t-7,y,14,3,shadeGold,ink,.9);
        }
    }
    for(const y of [4,H-36,H-4])block(c,-1,y,L+2,4,timber,ink,1.4);
    block(c,-1,5,L+2,1.7,gold);block(c,-1,H-35,L+2,1,edge);
}

function hide(c,floor){
    // Laid flat on the central felt carpet. Limit the stripes to the skin.
    c.save();c.translate(...floor(4.9,3.4));c.transform(.89,.45,-.97,.485,0,0);
    const edge=[[-19,-122],[13,-116],[24,-88],[82,-113],[105,-102],[86,-89],[61,-63],
        [45,-35,49,7,62,44],[87,80],[81,98],[64,94],[30,70],[0,79],[-30,75],[-86,98],
        [-95,88],[-72,61],[-52,37,-35,-20,-60,-56],[-102,-86],[-106,-106],[-88,-106],[-27,-84]];
    path(c,edge,fade(c,-94,0,92,0,'#f7d49a','#eba03d','#b56724','#e79135','#ffe3b1'),ink,2.5);
    c.clip();
    for(const s of [-1,1])for(let j=0;j<11;j++){
        const y=-101+j*18,t=s*(j%3?9:25);
        path(c,[[s*97,y-6],[s*48,y-13,t,y+7],[s*56,y,s*96,y+6]],'#382326');
        path(c,[[s*81,y+6],[s*48,y+10,s*31,y+16]],null,'#533021',2);
    }
    c.restore();
}
function lightFloor(c,world,{box,floor,wide,material}){
    const {style,cleared}=world.interior;
    if(style==='prince'){
        box(.44,.44,9.55,9.55,cleared?'#0f203b9b':'#22183271');
        box(2.5,1.55,7.47,6.35,material('rug',.82),ink,5);
        box(2.5,1.55,7.47,6.35,'#6e1919b2',gold,2.1);
        for(const d of [.06,.22,.31])box(2.5+d,1.55+d,7.47-d,6.35-d,null,d===.22?'#764138':gold,2.6);
        for(let j=0;j<28;j++){
            const x=2.69+j*.17;
            for(const y of [1.55,6.35])wide(x,y,x,y+(y<2?-.13:.13),'#b08866',2);
        }
        hide(c,floor);
        for(const q of world.props)if(q.kind==='fatCandle'&&!cleared)
            shade(c,...floor(q.x,q.y),174,86,.65,0,'255,148,45');
        shade(c,...floor(4,4.8),244,106,.36,-.44,cleared?'148,191,222':'255,208,134');
    }else if(style==='changle'){
        box(.44,.44,9.55,9.55,'#1d112773');
        for(const [x,u]of[[.72,3.42],[6.58,9.28]]){
            box(x,1.66,u,6.43,material('rug',.74),ink,3);
            box(x,1.66,u,6.43,'#7d231bb7','#e59b47',2.6);
            for(const d of [.09,.14])box(x+d,1.66+d,u-d,6.43-d,null,gold,1.7);
        }
        for(const x of [2,8])for(const y of [2,6.8])shade(c,...floor(x,y),174,88,.52,0,'255,126,49');
        shade(c,...floor(5,4),242,122,.46,.11,'255,207,135');
    }else{
        box(.44,.44,9.55,9.55,'#20383346');
        for(let i=0;i<2;i++){
            const d=.17*i;
            box(1.13+d,1.1+d,8.28-d,7.53-d,null,'#203630a6',5);
            box(1.14+d,1.11+d,8.29-d,7.54-d,null,'#ddc081d1',1.65);
        }
        for(let j=0;j<27;j++){
            const x=.69+j*.32;
            if(j%8!==7)box(x,.48,x+.28,3.2+j%4*.12,'#ffdd9357');
        }
        shade(c,...floor(3.7,3.8),326,131,.35,-.31,'252,220,152');
        if(cleared)for(let i=1;i<20;i++){
            c.save();c.translate(...floor(4+.93*Math.sin(i*2),4+.74*Math.cos(i*4)));
            c.rotate(i*2.2);
            path(c,[[-4,-2],[6,-2],[i%3,4],[-6,3]],'#f4d69f','#613d27',.6);
            block(c,-1,-1,3,2,i%5?'#605044':'#9e3e29');c.restore();
        }
    }
}
const furniture={
    prince:{lionCage:cage,fatCandle:candles,skinRack:skins,skinRest:skins,wine:skins,lances},
    changle:{supper:feast,roundSeat:stool,highLamp:lantern,board:threeCups,wine:stores},
    jinlong:{tallPot:porcelain,shattered:stoolAndSword,letterTable:letters,writing:letters}
};
export function prepareAudience(g,host){
    const {style}=g.interior,paints=furniture[style];
    if(!paints)return;
    const used=host?.stop?.status==='done';
    const seated=['ready','side','active'].includes(host?.stop?.status);
    g.interior.wallArt=(c,L,H,d)=>partitions(c,L,H,d,style);
    g.interior.lightFloor=lightFloor;g.interior.cleared=used;
    for(const q of [...g.props,host]){
        const paint=q?.kind==='letterTable'&&host?.kind!=='speaker'?stool:paints[q?.kind];
        if(!paint)continue;
        const guestSeat=seated&&q.kind==='roundSeat'&&q.y===5&&(q.x===3||q.x===7);
        q.used=used;q.seated=guestSeat;
        if(q.kind==='roundSeat'&&q.x===7)q.flip=true;
        commission(q,[style,q.kind,q.x,q.y,q.kind==='letterTable'&&paint===stool?'seat':used?'used':guestSeat?'guest':'set'].join('-'),paint);
        if(q===host)q.wildLabel={prince:'皮囊',changle:'酒碗',jinlong:'信笺'}[style];
    }
}

