// Two gatherings in different houses. 天龙八部 4113–4134, 4183–4191.
// 神雕侠侣（二） 509–511, 599–611, 989. The route stays open after a fight.
import {shade} from '../art/cast.mjs';
import {fade,block} from './finish.mjs';
import {commission,course,ewer,guest} from './roomPieces.mjs';

const dark='#241c20',gold='#e8af5d',red='#912320';
const brass=['#ffcc71','#b47a35','#653416'],rosewood=['#995535','#723421','#471e1a'];
const walnut=['#77513c','#573929','#342527'],jet=['#615553','#40363a','#2c252c'];
const bowlGlaze=['#e4e9d1','#adbfbc','#6a8982'];
function shield(art,x,y,z,r,cracked=false){
    const {c,p,oval,line}=art;
    const [u,v]=p(x,y,z);
    c.save();c.translate(u,v);c.rotate(-.21);c.scale(.83,1);
    const rim=fade(c,-r,-r,r*.4,r,'#d3dacf','#55626b','#afcad1','#394248','#aaa390');
    oval(-3,1,r,r,'#252834',dark,2);
    oval(0,0,r,r,rim,dark,1.85);
    oval(0,0,r-3,r-3,null,'#ddd7c6',1.14);
    oval(0,0,r-6,r-6,fade(c,0,-r,0,r,'#2b303b','#4c646d','#a7b4af','#28323e'),dark,1.7);
    for(let j=0;j<16;j++){
        const t=j*Math.PI/8,dx=Math.cos(t),dy=Math.sin(t);
        oval((r-9)*dx,(r-9)*dy,1.55,1.55,'#e7bc72','#392823',.92);
        if(j%2===0){
            line([dx*11,dy*11],[dx*(r-12),dy*(r-12)],'#30353d',3.3);
            line([dx*11+1,dy*11],[dx*(r-13)+1,dy*(r-13)],'#b6c8be',1.1);
        }
    }
    oval(0,0,r*.38,r*.38,'#51545a','#2a2120',2.1);
    oval(0,0,r*.30,r*.30,rim,'#c1b38c',1.4);
    oval(2,-3,5,3,'#eaebd788');
    if(cracked)for(const j of [-1,1])line([j*12,0],[j*21,-4],'#242027',1.55);
    c.restore();
}
function armour(art,q){
    const {stand,box,rod,shadow}=art;
    if(q.used){
        shadow(41,13);
        box(-13,-17,2,22,28,6,jet);
        shield(art,0,0,23,25,true);
        return [51,24];
    }
    stand(17,22,28,walnut);
    box(-7,-15,28,6,30,62,jet);
    for(const i of [-9,9])rod([12,i,31],[-6,i,68],dark,4);
    shield(art,4,0,61,31);
    return [92,32];
}
function jar({p,c,oval,pit,path,line},x,y,z,r,open=false){
    pit(x,y,z,r*1.73);
    const [a,b]=p(x,y,z);
    c.save();c.translate(a,b);c.scale(r/22,r/22);
    path([[-12,0],[-21,-7,-29,-33,-12,-40],[-11,-47],[12,-47],[12,-40],
          [27,-32,23,-12,13,0],[1,5,-12,0]],
        fade(c,-23,0,24,0,'#321c24','#804931','#a26743','#67362c','#351d20','#1e1b21'),dark,2.1);
    for(const y of [-33,-15]){
        path([[-19,y],[0,y+11,19,y]],null,'#291c1b',4.2);
        path([[-19,y-1],[0,y+10,19,y-1]],null,'#b28b5a',1.7);
    }
    oval(0,-46,14,6,'#925430',dark,2);
    if(open){
        oval(0,-46,10.6,4.1,'#101f2a','#d1a173',1.7);
        line([-7,-45],[2,-43],'#aed3d1',2);
    }else{
        path([[-14,-47],[-17,-39],[-8,-40],[-2,-36],[7,-42],[15,-40],[13,-48]],'#95251c',dark);
        oval(0,-48,14,5,'#bb3527',dark);oval(-1,-51,6,3.5,'#eb6734',dark);
        path([[-13,-44],[0,-38,13,-44]],null,gold,1.7);
    }
    oval(-12,-28,3,6,'#fff1c554',null,1,.2);
    c.restore();
}
export function stores(art,q){
    const {box,shadow}=art;
    shadow(46,18);
    box(-25,-23,2,48,48,5,walnut);
    jar(art,-9,-10,8,16);jar(art,-11,14,7,13);jar(art,12,4,8,16,q.x===1);
    return [57,39];
}
function parting(art,q){
    const {p,oval,stand,bowl,box,rod}=art;
    stand(25,42,33,walnut);
    box(-24,-39,33,48,78,2,jet);
    jar(art,-6,-18,35,16,true);
    if(q.used){
        for(let i=0;i<3;i++)oval(...p(6+6*i,2+i*4,35),11,4,'#6b929689');
        for(const y of [0,24]){
            oval(...p(4,y,37),9,4.5,'#70908b',dark,1.2);
            oval(...p(4,y,40),5,2.5,'#d4e1cc',dark,1);
        }
        rod([14,-8,37],[20,29,37],'#b9936c',2.4);
    }else for(const [x,y]of [[-9,7],[9,-2],[10,20],[-8,28]])bowl(x,y,35,9.5,'#b5bc9b',bowlGlaze);
    return [69,60];
}

function redCandle(art,x,y,h,off=false){
    const {c,p,path,oval,line}=art;
    const [a,b]=p(x,y,h);
    line([a,b+3],[a,b-21],dark,9);
    line([a,b+2],[a,b-21],'#bd2417',7);
    line([a-2,b+1],[a-2,b-19],'#fb7437',2);
    line([a+2,b-9],[a+3,b-20],'#e74424',2);
    oval(a,b-21,4.4,2,'#f46938','#621919');
    line([a,b-21],[a-.8,b-26],dark,1.7);
    if(off)return;
    shade(c,a,b-21,31,35,.51,0,'255,131,37');
    path([[a,b-39],[a-1,b-32,a+9,b-27,a,b-23],[a-7,b-27,a-3,b-32,a,b-39]],'#ffb52a','#ffec83',1.25);
    oval(a,b-28,2.4,4.9,'#fffdeb');
}
function candleRack(art,q){
    const {box,shadow,rod}=art;
    const tall=q.x===1,r=tall?61:44;
    shadow(34,12);
    box(-13,-13,1,26,26,4,jet);box(-8,-8,5,16,16,6,brass);
    box(-3,-3,10,6,6,r-11,brass);
    box(-6,-6,r-10,12,12,6,brass);
    for(let i=-1;i<=1;i++){
        const z=r+(i===0?14:0);
        rod([0,0,r-7],[0,15*i,r],dark,4);
        rod([0,0,r-7],[0,15*i,r],gold,2.1);
        box(-2,15*i-2,r,4,4,z-r+3,brass);
        box(-7,15*i-6,z+3,14,12,3,brass);
        redCandle(art,0,15*i,z+6,q.used&&i!==0&&q.y!==1);
    }
    return [r+59,27];
}
function mainSeats(art){
    const {stand,box,bowl,rod}=art;
    stand(25,60,33,rosewood);
    box(-27,-60,33,54,120,1.3,['#bb3c26','#8b1b1c','#571c1e']);
    box(25,-58,11,2,116,22,['#d34820','#8c1513','#591922']);
    for(const z of [13,16,31])rod([27,-58,z],[27,58,z],gold,1.4);
    for(const y of [-39,0,39]){
        bowl(-10,y,35,7);
        bowl(9,y-7,35,5.7,'#c8b891',bowlGlaze);
        rod([-16,y+10,35],[5,y+10,35],dark,1.7);
        rod([-16,y+13,35],[5,y+13,35],dark,1.3);
    }
    return [45,82];
}
function cornerCandles(art,q){
    const {box,stand,bowl,p,rod}=art;
    stand(18,29,30,rosewood);
    for(const y of [-19,18]){
        box(-10,y-7,30,14,14,3,brass);
        redCandle(art,-3,y,34,q.used);
    }
    bowl(1,-1,31,6,'#c8bbb1',bowlGlaze);
    for(let y of [-5,3])rod([7,y-4,32],[12,y+16,32],gold,1);
    return [69,45];
}

function walls(c,L,H,d,lu){
    const rail=lu?'#85271b':'#40322e',shine=lu?'#d67935':'#887156',body=lu?'#742e25':'#554b43';
    block(c,-1,-1,L+3,H+3,fade(c,0,0,0,H,dark,body,rail,dark));
    if(H<75||L<75){
        block(c,3,5,L-6,H-10,rail,shine,1.7);
        block(c,6,9,L-12,H-18,body,shine,1);return;
    }
    const count=Math.max(1,Math.round(L/(lu?140:108))),w=L/count;
    for(let i=0;i<count;i++){
        const x=i*w;
        const view=lu?(d===1||i===0||i===count-1):d===1;
        if(view){
            block(c,x+6,15,w-12,H-57,fade(c,0,18,0,H,lu?'#191222':'#657578',lu?'#6d3631':'#edd798',lu?'#b26734':'#cbb578'),dark,3);
            if(lu)innerFeast(c,x+9,w-18,H-44);
            else{
                c.save();
                c.beginPath();c.rect(x+8,17,w-16,H-63);c.clip();
                for(const [y,color]of [[100,'#84755581'],[129,'#514b39aa']]){
                    c.beginPath();c.moveTo(x-12,H);c.lineTo(x-2,y);
                    c.lineTo(x+w*.4,y-33);c.lineTo(x+w*.76,y-15);c.lineTo(x+w,y-32);
                    c.lineTo(x+w,H);c.closePath();c.fillStyle=color;c.fill();
                }
                for(let u=x+13;u<x+w-10;u+=13)block(c,u,17,3,H-59,rail);
                for(const y of [37,44,H-70,H-63])block(c,x+6,y,w-12,3,rail);
                c.restore();
            }
        }else if(lu){
            // Crimson paired doors behind the Lu family's seats.
            block(c,x+6,15,w-12,H-55,fade(c,x,14,x+w,9,red,'#4a161d',red),gold);
            for(const part of [x+17,x+w*.5+4]){
                const width=w*.5-21;
                block(c,part,21,width,H-85,'#4a1920',shine,2);
                for(let a=part+5;a<part+width-2;a+=10)block(c,a,27,2.5,H-99,shine);
                for(const y of [33,43,H-91,H-81])block(c,part,y,width,3,shine);
            }
        }else{
            // Fieldstone below an exposed oak brace and dowels.
            block(c,x+5,18,w-10,H-27,'#53534e');
            for(let j=18;j<H-39;j+=17){
                const start=x+7+(((j-18)/17)%2?14:0);
                for(let u=start;u<x+w-12;u+=29){
                    let span=Math.min(28,x+w-7-u);
                    block(c,u,j,span,16,fade(c,0,j,0,j+16,'#a39981','#877d6c','#736957'),'#393837',.83);
                }
            }
            block(c,x+8,31,w-16,4,rail);
            for(const sign of [-1,1]){
                c.save();c.translate(sign===1?x+5:x+w-5,15);c.rotate(sign*Math.PI*.32);
                block(c,0,-2,7,43,rail,dark,1.4);block(c,2,-1,2,39,shine);c.restore();
            }
        }
        block(c,x+4,H-42,w-8,36,rail,dark,2);
        block(c,x+11,H-36,w-22,24,body,shine,1.25);
        block(c,x+16,H-32,w-32,16,rail,lu?'#ae743d':'#6a5844',.9);
        if(lu){
            c.fillStyle='#b12819';c.strokeStyle='#521b20';c.lineWidth=1.5;
            c.beginPath();c.moveTo(x+1,6);c.quadraticCurveTo(x+w*.5,49,x+w,6);
            c.lineTo(x+w,17);c.quadraticCurveTo(x+w*.5,71,x,17);
            c.closePath();c.fill();c.stroke();
            c.beginPath();c.moveTo(x+1,15);c.quadraticCurveTo(x+w*.5,67,x+w,15);c.strokeStyle=gold;c.stroke();
        }
    }
    for(let i=0;i<=count;i++){
        const x=i*w;
        block(c,x-7,0,14,H,fade(c,x-7,0,x+7,0,dark,shine,rail,dark),dark);
        for(const y of [15,18,H-29,H-18])block(c,x-8,y,16,3,lu?gold:'#a28556');
        if(lu&&i&&i!==count){
            block(c,x-1,6,2,25,gold);
            shade(c,x,54,39,42,.45,0,'255,107,18');
            c.beginPath();c.ellipse(x,51,14,23,0,0,Math.PI*2);c.fillStyle=fade(c,x-12,0,x+12,0,'#8f1c19','#ff7823','#c32916');c.fill();
            c.strokeStyle='#521721';c.lineWidth=1.7;c.stroke();
            for(const y of [28,69])block(c,x-7,y,14,5,gold,dark);
            for(const u of [-3,0,3])block(c,x+u-1,74,2,17,red);
        }
    }
    block(c,0,0,L,10,rail,dark,2);
    for(const y of [8,H-7])block(c,0,y,L,2,lu?gold:shine);
}

function innerFeast(c,x,w,y){
    c.save();c.beginPath();c.rect(x,18,w,y-18);c.clip();
    for(const [v,F]of [[38,.47],[80,.71]]){
        block(c,x,v,w,7,'#2d1b21');
        for(let u=x-1;u<x+w;u+=45){
            block(c,u,v+6,4,y-v,'#4e201c');
            block(c,u+16,v+6,2,11,'#e9a651');
            shade(c,u+17,v+23,25,25,.43,0,'255,132,28');
            c.beginPath();c.ellipse(u+17,v+24,11*F,15*F,0,0,Math.PI*2);
            c.fillStyle='#ec6823';c.fill();
            block(c,u+17-6*F,v+23+15*F,12*F,2,'#c89752');
        }
    }
    block(c,x,y-16,w,16,'#2c1820');
    block(c,x,y-22,w,6,'#9f5030');
    c.restore();
}

function roundTable(art,q){
    const {c,p,pit,line,box,oval,rod,bowl,shadow}=art;
    const v=q.x+(q.y===9?1:0),r=43;
    shadow(52,24);
    for(const y of [-16,10])for(const x of [-16,10])box(x,y,0,7,7,29,walnut);
    for(const [h,r1,color] of [[22,39,'#48312a'],[27,41,'#955236'],[30,r,'#522417'],[34,r,'#a85a34']])
        oval(0,-h,r1,r1*.51,color,dark,1.4);
    oval(0,-34,r-3,(r-3)*.51,v%2?'#b5673b':'#985334','#eaaa68',.83);
    const menu=[['#a63f23','#df9a49','#ffcd74'],['#766326','#afcc52','#7ca248'],['#e6af58','#d7984a','#f9d48b'],
        ['#833326','#ae421b','#528544'],['#fff1aa','#f6dba2','#cd9f71']];
    const spin=v*1.4;
    for(let i=0;i<3;i++){
        const angle=spin+i*Math.PI*2/3;
        const x=11*Math.cos(angle)+11*Math.sin(angle),y=11*Math.cos(angle)-11*Math.sin(angle);
        if(!i&&!(v%3))ewer(art,x,y,34);
        else course(art,x,y,34,10.7,menu[(v+i)%5],q.used?3:7);
    }
    for(let i=0;i<4;i++){
        const t=i*Math.PI/2+spin*.3,x=19*Math.cos(t)+19*Math.sin(t),y=19*Math.cos(t)-19*Math.sin(t);
        bowl(x,y,34,5.1,'#ae873d',bowlGlaze);
        for(const d of [0,3]){
            const a=t+.26+.08*d;
            rod([28*Math.cos(a),-28*Math.sin(a),35],[14*Math.cos(a),-14*Math.sin(a),35],dark,1.25);
        }
    }
    return [54,46];
}
function occupied(art,q){
    const {box,shadow,rod}=art;
    shadow(52,22);
    for(const y of [-26,17])box(-4,y,1,8,9,16,walnut);
    box(-10,-32,15,20,64,6,rosewood);
    for(const j of [-3,1])rod([j,-29,21],[j,31,21],gold,.65);
    const i=(q.x*2+q.y*3)%5;
    if((q.x+q.y)%2)guest(art,1,0,i);
    else{guest(art,0,-16,i);guest(art,0,19,i+3)}
    return [86,43];
}
function toppled({rod,box,shadow,p,oval}){
    shadow(51,15);
    box(-4,-28,1,5,56,18,walnut);
    for(const y of [-25,19]){
        for(const h of [2,14]){
            box(0,y,h,22,5,4,rosewood);
            box(18,y-.5,h-.5,5,6,5,walnut);
        }
    }
    oval(...p(-12,13,4),9,4,'#a5b39e',dark,1.17);
    oval(...p(-12,13,7),6.5,3,'#d5d5b2',dark,.7);
    rod([-9,-28,2],[-8,-6,2],'#704a32',2);
    return [19,42];
}

export function prepareGathering(g,host){
    const lu=g.interior.identity==='153.1',used=host?.stop?.status==='done';
    g.interior.wallArt=(c,L,H,d)=>walls(c,L,H,d,lu);
    g.interior.cleared=used;
    const pieces=lu?{candles:candleRack,headTable:mainSeats,banquet:roundTable}:{wine:stores,screen:armour};
    const gathering=['ready','active','side'].includes(host?.stop?.status);
    for(const q of g.props){
        const bench=q.kind==='bench'||q.kind==='stool';
        const guestSide=lu?q.y===2:(q.x===4&&q.y===2||q.x===5&&q.y===8||q.x===6&&q.y===3);
        const fallen=!lu&&used&&(q.y===3||q.x===5||q.y===7);
        const paint=bench&&guestSide&&gathering?occupied:bench&&fallen?toppled:pieces[q.kind];
        if(!paint)continue;
        q.used=used;
        commission(q,'gather-'+q.kind+'-'+q.x+'-'+q.y+(used?'-cleared':''),paint);
    }
    if(!host||host.kind==='speaker')return;
    host.used=used;
    commission(host,'gather-'+(lu?'candles':'wines')+(used?'-cleared':''),lu?cornerCandles:parting);
    host.wildLabel=lu?'烛台':'酒碗';
}
export function gatheringFloor(c,world,{box,floor}){
    if(world.interior.identity==='153.1'){
        box(.51,.51,9.49,9.49,'#60263d74');
        for(const [a,b]of[[.55,2.48],[7.52,9.45]]){
            box(.55,a,9.45,b,'#83171bed','#cea264',3);
            for(const d of [.11,.15])box(.55+d,a+d,9.45-d,b-d,null,'#dea35e',1.8);
        }
        for(const {kind,x,y}of world.props)if(kind==='candles'){
            shade(c,...floor(x,y),176,105,.52,0,'255,160,48');
        }
        shade(c,...floor(5,5),380,159,.41,0,'255,193,104');
        for(let y=2.5;y<7.51;y++)for(let x=.5;x<9.5;x++)
            box(x+.01,y+.01,x+.98,y+.98,'#ffb76916','#57412f48',1.25);
    }else{
        box(.51,.51,9.49,9.49,'#1c303563');
        for(const [x,y]of[[3.4,2.5],[7,1.45],[3.3,7.5]])shade(c,...floor(x,y),167,68,.41,.47,'242,206,149');
        if(world.interior.cleared){
            const [u,v]=floor(3.75,4.3);
            shade(c,u,v,70,25,.62,.12,'61,38,34');
            for(let i=1;i<18;i++){
                c.save();c.translate(u+Math.sin(i*2)*i*4,v+Math.cos(i*7)*i*2);
                c.rotate(i*3.14/7);
                c.beginPath();c.moveTo(-6,-2);c.lineTo(5,3);c.lineTo(6,-3);c.closePath();
                c.fillStyle=i%4?'#905733':'#aebcaa';c.fill();c.strokeStyle='#3a2926';c.stroke();
                c.restore();
            }
        }
    }
}

