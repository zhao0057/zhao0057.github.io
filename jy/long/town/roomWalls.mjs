// Static cutaway backdrops. The wall transform and clipping are provided
// by chamber() so the floor plan, windows and solid grid always agree.
import {block,fade,inkWash} from './finish.mjs';
import {random} from '../roam/terrain.mjs';
import {shade} from '../art/cast.mjs';

const ink='#2a1c1b',iron='#18171a';
function line(c,x,y,u,v,color=ink,n=1.15){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=n;c.stroke();
}
function shape(c,p,col,stroke,n=1){
    c.beginPath();c.moveTo(...p[0]);
    for(let i=1;i<p.length;i++)c.lineTo(...p[i]);
    c.closePath();c.fillStyle=col;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=n;c.stroke()}
}
function dot(c,x,y,a,b,col,edge,n=1){
    c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);
    if(col){c.fillStyle=col;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=n;c.stroke()}
}
function ironWall(c,w,h,side){
    const r=random(side*5271),count=Math.round(w/88),stride=w/count,mid=w/2;
    block(c,0,0,w,h,fade(c,0,0,0,h,'#27232b','#635952','#534743','#352b29'),iron);
    function rivet(x,y){
        dot(c,x,y,2.4,2.3,'#3b3430',iron,.75);
        dot(c,x-.59,y-.75,.95,.71,'#dca665');
    }
    for(let i=0;i<count;i++){
        const x=i*stride;
        block(c,x,10,stride,h-18,i%2?'#9c75601d':'#38263230',iron,1.7);
        for(const y of [44,h-53]){
            line(c,x,y,x+stride,y,iron,1.7);
            line(c,x+.8,y+.95,x+stride,y+.95,'#e1ad7d44');
        }
        for(let j=0;j<70;j++){
            const a=x+stride*r(),b=11+(h-22)*r();
            line(c,a,b,a+1.3,b+3.5*r(),j%2?'#ead9bd2c':'#17111d37',.65+r()*.69);
        }
        for(const d of [x+6,x+stride-6])for(const y of [19,37,53,h-62,h-44,h-19])rivet(d,y);
        line(c,x+1.1,10,x+1.1,h-8,'#edd2af59');
    }
    for(const x of [0,w-14])block(c,x,0,14,h,fade(c,x,0,x+14,0,iron,'#85705b','#302629'),ink,1.6);
    for(const y of [0,h-13])block(c,0,y,w,13,fade(c,0,y,0,y+12,'#8c6852','#514038','#2c2025'),ink,1.6);
    if(side<0){
        block(c,mid-75,13,150,h-13,iron,'#987959',1.3);
        for(const x of [mid-72,mid+1]){
            block(c,x,17,71,h-19,fade(c,x,0,x+71,0,'#30272b','#695046','#493730'),ink,1.78);
            for(const y of [23,63,h-49,h-17]){
                block(c,x,y,71,11,fade(c,0,y,0,y+11,'#84776a','#413937','#25242a'),iron);
                for(let i=0;i<5;i++)rivet(x+7+i*14,y+5.6);
            }
        }
        for(const x of [mid-18,mid+18]){
            const y=h*.55;
            shape(c,[[x,y-13],[x+12,y],[x,y+13],[x-12,y]],'#353131','#a08154');
            dot(c,x,y+10,8,10,null,iron,5);dot(c,x,y+9,8,10,null,'#ab8251',2.15);
            dot(c,x,y,4,4,'#c69a61',iron);
        }
    }
    for(const x of [w*.24,w*.78])shade(c,x,h*.6,128,136,.3,0,'246,111,36');
}
export const wallArt={'144.1':ironWall};


// Six Harmony Pagoda. Cancel the wall's vertical shear for the horizon,
// sails and the top-down fields. Only the aperture follows the building.
function riverWall(c,w,h,side){
    const r=random(side*8237),b=h-34;
    block(c,0,0,w,h,fade(c,0,0,0,h,'#905934','#623323','#4e342b'),ink);
    if(w<=105||h<=92){
        block(c,13,18,w-26,h-36,'#693923','#bd8d53',1.35);
        block(c,16,21,w-32,h-42,'#552d22','#996237',1.2);
        for(let y=29;y<h-29;y+=17){
            const x=w*.5;
            shape(c,[[x-8,y+8],[x,y],[x+8,y+8],[x,y+16]],'#78512f','#f7bb674c',1);
            dot(c,x,y+8,1.9,1.9,'#c99d61');
        }
    }else{
        c.save();c.beginPath();c.rect(12,14,w-24,b-14);c.clip();
        c.transform(1,-.5,0,1,0,0);
        const water=fade(c,0,44,0,256,'#faeac0','#b9d3c2','#709e9b','#477a80');
        block(c,0,0,w,w*.5+h,water);
        for(let t=0;t<3;t++){
            const ridge=[[0,108+t*14]];
            for(let x=0;x<=w+9;x+=8)
                ridge.push([x,25+t*29+Math.sin(x/23+t)*9+r()*6-Math.sin(x/53+side)*12]);
            ridge.push([w+9,108+t*14]);
            shape(c,ridge,['#9cb3a6','#879f91','#5f8378'][t]);
        }
        block(c,0,91,w,70,fade(c,0,91,0,159,'#eddcad00','#c4dcc991','#b0c8b300'));
        for(let i=0;i<236;i++){
            const x=w*r(),y=133+r()*180;
            line(c,x,y,x+2+r()*18,y-.25,i%3?'#e3f0d543':'#41726b50',.41+r()*.76);
        }
        const bank=w*.48+48;
        shape(c,[[0,bank+80],[w*.52,bank+15],[w*.82,bank+20],[w,bank-7],[w,bank+150],[0,bank+150]],
            '#8f9a52','#d5bc86',3);
        for(let i=0;i<14;i++)for(let j=0;j<8;j++){
            const x=w-(i+1)*25+j*7,y=bank+19+j*11+i*2.6;
            shape(c,[[x,y],[x+22,y-1],[x+27,y+7],[x+5,y+9]],
                ['#819456','#acaa59','#bcc080','#75915a'][(i*5+j*13+Math.round(r()*2))%4],'#756741a1',.67);
        }
        for(let i=0;i<58;i++){
            const x=w*.55+r()*w*.52,y=bank+10+(w-x)*.06+r()*8;
            dot(c,x,y,3.4,2.5,i%2?'#546c41':'#6e8543');
        }
        const boat=(x,y,s)=>{
            c.save();c.translate(x,y);c.scale(s,s);
            line(c,-12,2,16,2,'#e6edcfbd',1.4);
            shape(c,[[-11,-2],[8,-2],[11,-4],[8,.5],[-8,.5]],'#623d23',ink,.57);
            line(c,0,-22,0,-2,'#674431',1.08);
            shape(c,[[0,-21],[6,-16],[8,-5],[0,-5]],'#fff3d3','#735633',.79);
            shape(c,[[-1,-19],[-1,-6],[-7,-6],[-6,-13]],'#dbc79d','#765436',.54);
            for(const t of [-7,-11,-15])line(c,1,t,6,t,'#998468',.55);
            c.restore();
        };
        const fleet=side>0?[[.21,145,.7],[.32,155,.54],[.67,209,.74],[.82,215,.84]]:
            [[.17,144,.65],[.37,149,.53],[.44,186,.91],[.65,176,.54],[.73,211,.67],[.86,222,.88]];
        for(const [a,y,s]of fleet)
            boat(a*w,y+side*5,s);
        c.restore();
        const bays=4;
        for(let j=0;j<=bays;j++){
            const x=10+(w-20)*j/bays;
            block(c,x-4,6,8,b,fade(c,x-4,0,x+4,0,'#472821','#98653a','#4f3027'),ink);
            if(j===bays)break;
            for(let i=1;i<=6;i++)block(c,x+(w-20)*i/(7*bays),15,2.8,19,'#5c3c2c');
        }
        for(const t of [14,32,b])block(c,0,t,w,t===b?9:4,'#72432b',ink,1);
        for(let x=14;x<w-14;x+=12)line(c,x,b+11,x,h-12,'#55301f',1.2);
        if(side>0){
            // The pulley and scroll are visible. The mirror is behind it.
            const x=w*.5;
            block(c,x-53,11,106,h-24,'#4c3229',ink,1.5);
            for(let i=-47;i<=47;i+=11)block(c,x+i,16,9,h-34,'#6b422c','#3f271c',.8);
            block(c,x-37,19,74,h-44,'#813420','#281b16',1.42);
            block(c,x-34,22,68,h-50,'#b28548','#e0bd78');
            inkWash(c,x-29,27,58,h-60,1,r);
            for(const t of [17,h-31])block(c,x-43,t,86,5,'#9b6c3e',ink);
            line(c,x+46,18,x+46,h-42,'#e8c67d',1.45);
            dot(c,x+46,h-42,3.2,4.25,'#d29239',ink);
            shape(c,[[x+46,h-39],[x+42,h-28],[x+50,h-28]],'#b43a20',ink,.9);
        }
    }
    for(const x of [0,w-11])block(c,x,0,11,h,fade(c,x,0,x+11,0,'#43251e','#b57444','#552e22'),ink);
    for(const t of [0,h-12])block(c,0,t,w,12,fade(c,0,t,0,t+12,'#c48145','#724130','#402322'),ink,1.45);
}
function receptionWall(c,w,h,side){
    block(c,0,0,w,h,fade(c,0,0,0,h,'#43201e','#84452d','#4b251d'),ink,1.4);
    if(h>85){
        const count=Math.max(1,Math.floor(w/58)),step=w/count;
        for(let i=0;i<count;i++){
            const a=i*step+6,b=step-12;
            block(c,a,20,b,h-43,'#52281f',ink);
            block(c,a+3,24,b-6,h-51,fade(c,a,20,a+2,h,'#a77a4b','#f1d3ae','#b38e5a'),ink);
            const xc=a+b*.5,y=h*.48;
            for(let t=-1;t<=1;t++)shape(c,[[xc,y-22+t*24],[xc+12,y+t*24],[xc,y+22+t*24],[xc-12,y+t*24]],
                '#8e572943','#673728',1.7);
            for(const z of [xc-14,xc+14])line(c,z,23,z,h-26,'#73402a',2.1);
        }
        if(side>0&&w>450){
            const a=w*.245,b=w-2*a,claret=fade(c,a,33,a+b,44,'#6c1e19','#ac3925','#952617','#ac3925','#651c18');
            block(c,a-5,24,b+10,116,'#3a1518',ink,2);
            block(c,a,27,b,109,claret,'#d99c44',1.4);
            for(const y of [31,119])for(let i=0;i<22;i++){
                const x=a+8+i*(b-16)/21;
                shape(c,[[x,y],[x+4,y+5],[x,y+10],[x-4,y+5]],'#c68b384d','#dd9f5c',.76);
            }
            block(c,a+6,46,b-12,68,'#49102125','#c68b45',1.15);
            c.font='bold 27px STKaiti,KaiTi,serif';c.textAlign='center';c.textBaseline='middle';
            // Embroidery is part of the brocade, not an overlay or hotspot.
            for(const [i,v]of Array.from('以武会友群英毕至').entries()){
                const x=a+20+(b-40)*(7-i)/7;
                c.fillStyle='#631c22';c.fillText(v,x+1,83);
                c.fillStyle='#f0c56f';c.fillText(v,x,81);
            }
            for(const x of [a,a+b])for(const d of [-1,1]){
                const u=x+d*7;
                line(c,u,25,u,135,'#6f241b',5);line(c,u,25,u,135,'#f5a94a',2);
                dot(c,u,133,4,5,'#d99037',ink);line(c,u,137,u,145,'#a33724',5.5);
            }
        }
    }
    for(const x of [0,w-10])block(c,x,0,10,h,fade(c,x,0,x+10,0,'#4c211e','#ae4b2c','#54201b'),ink,1.3);
    for(const y of [0,h-12])block(c,0,y,w,12,'#752c1b',ink,1.2);
}
Object.assign(wallArt,{'152.3':riverWall,'144.5':receptionWall});


// Cuihan Hall: the garden is outside, not a fountain in the room.
function pondWall(c,w,h,side){
    const r=random(side*1317);
    block(c,0,0,w,h,fade(c,0,0,0,h,'#5c251c','#742c1e','#501e16'),ink);
    if(w>120&&h>92){
        c.save();c.beginPath();c.rect(9,12,w-19,h-32);c.clip();
        c.transform(1,-.5,0,1,0,0);
        const fall=w*.69;
        block(c,0,0,w,h+w*.5,fade(c,0,15,w*.14,h,'#68848d','#2d5355','#203f41'));
        for(let i=0;i<52;i++){
            const x=w*r(),y=x*.5+r()*50;
            dot(c,x,y,24,46,i%3?'#2c5145':'#34644b');
            for(let j=0;j<12;j++)dot(c,x+r()*32-16,y+r()*32-16,6+r()*7,3+r()*5,j%3?'#6280514d':'#1e423cb3');
        }
        const edge=[];
        for(let i=-10;i<w+12;i+=12){
            const y=i*.47+85+Math.sin(i*.047)*3.5;
            edge.push([i,y]);
            const dy=r()*24;
            shape(c,[[i-5,y-1],[i+5,y-15-dy],[i+24,y-12-dy],[i+28,y+4]],'#38423c','#344038');
            line(c,i+5,y-15-dy,i+23,y-12-dy,'#678471',2.81);
        }
        shape(c,[...edge,[w,h+w*.5],[0,h+w*.5]],fade(c,0,64,w*.34,256,'#467778','#325f67','#1d495c','#2a5652'));
        if(side<0&&w>253){
            const y=fall*.48+82;
            for(let i=0;i<56;i++){
                const x=fall+r()*51-24;
                line(c,x,y-139-r()*6,x+r()*6-3,y+r()*13,i%3?'#ceede558':'#a5c9be68',1+r()*5);
                if(i%2)dot(c,x,y+r()*10,r()*14+2,r()*3+1,'#c5e6eb59');
            }
            for(let i=0;i<5;i++)dot(c,fall,y+7,25+i*9,3+i*3,null,'#acded763',1.14);
        }
        for(let i=0;i<70;i++){
            const a=w*r(),b=a*.48+84+r()*65;
            line(c,a,b,a+6+r()*20,b,'#daede04c',.76);
        }
        for(let i=0;i<48;i++){
            const x=w*r(),y=97+x*.5+r()*45;
            dot(c,x,y,4+r()*10,2+r()*2,i%2?'#5b8949':'#39765c','#2c483e',.7);
            line(c,x,y,x+5,y-1,'#a0b75f',.75);
            if(i%4)continue;
            line(c,x,y,x-2,y-18,'#7e9948',1.11);
            for(let j=-2;j<=2;j++){
                const b=x+j*3-2,d=y-17+Math.abs(j)*1.3;
                shape(c,[[x-3,y-11],[b-3,d],[b,d-4],[b+3,d],[x,y-11]],j%2?'#d64d5c':'#f78b84','#8a2e37',.64);
            }
            dot(c,x-1,y-14,2,1,'#f5cc65');
        }
        c.restore();
        const count=Math.max(1,Math.round(w/106));
        for(let i=1;i<count;i++)block(c,w*i/count-4.5,6,9,h-18,'#713022',ink);
        for(let j=0;j<Math.floor(w/11);j++)block(c,10+j*11,8,3,24,'#54251b');
        for(const y of [30,h-29])block(c,0,y,w,5,'#6f3023',ink,.85);
    }
    for(const x of [0,w-11])block(c,x,0,11,h,fade(c,x,0,x+11,0,'#48201b','#a54d34','#472217'),ink);
    for(const y of [0,h-11])block(c,0,y,w,11,fade(c,0,y,0,y+11,'#c18d4c','#8d4626','#491d17'),ink);
}
wallArt['148.s2.1']=pondWall;
