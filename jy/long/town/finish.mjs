// Scenic details shared by the cutaway and the little pieces of furniture.
// All coordinates here are local to an already placed, non-animated drawing.
import rects from '../art/rects.mjs';
import {image,makeCanvas,shade,sprite} from '../art/cast.mjs';
import {random} from '../roam/terrain.mjs';

export function stamp(c,key,x,y,size,mirror=false,byWidth=false){
    const d=rects[key];
    if(d)sprite(c,'land',key,x,y,size/d[byWidth?4:5],mirror);
}
export function fade(c,x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i]);
    return g;
}
export function block(c,x,y,w,h,col,edge,lw=1.2){
    c.fillStyle=col;c.fillRect(x,y,w,h);
    if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.strokeRect(x,y,w,h)}
}
function line(c,x,y,u,v,col,z=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=z;c.stroke();
}
function sprig(c,x,y,d,h,r,ink){
    const u=x+d,v=y-h;
    line(c,x,y,x+d*.28,y-h*.51,ink,1.1);
    line(c,x+d*.28,y-h*.51,u,v,ink,.83);
    for(let j=0;j<4;j++){
        const k=.15+j*.24;
        const a=x+d*(k-.1),b=y-h*k;
        const reach=(r()>.47?1:-1)*(3+r()*6);
        line(c,a,b,a+reach,b-2.8,ink,.65);
        for(let m=-1;m<=1;m++){
            const t=(6+r()*6)*(Math.sign(reach)||1),z=m*4+(r()-.55)*4;
            c.beginPath();c.moveTo(a+reach,b-2.8);
            c.quadraticCurveTo(a+reach+t*.66,b-5+z*.5,a+reach+t,b+z-2);
            c.quadraticCurveTo(a+reach+t*.62,b-2+z*.52,a+reach,b-2.8);
            c.fillStyle=ink;c.fill();
        }
    }
}
// The ink painting is kept within the paper, including when the same brushwork
// is used on the smaller folding screen in a study.
export function inkWash(c,x,y,w,h,s,r){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    c.translate(x,y);c.scale(w/43,h/85);
    const cold=['#496360','#354943','#5f775d'][s%3];
    block(c,0,0,43,85,fade(c,0,0,43,47,'#b59867','#f0dcb4','#d0b789'));
    if(s%3===0){
        sprig(c,5,72,19,58,r,cold+'83');sprig(c,12,79,21,50,r,cold);
        sprig(c,5,54,3,34,r,cold+'ae');sprig(c,13,68,25,19,r,cold+'d4');
    }else{
        c.beginPath();c.arc(11+r()*19,18+r()*11,4.1,0,Math.PI*2);c.fillStyle='#b45238b9';c.fill();
        for(let j=0;j<3;j++){
            const u=7+26*((j+s)%2),v=37+j*16;
            c.beginPath();c.moveTo(-3,v+9);
            for(let i=-3;i<47;i+=2.2)c.lineTo(i,v-Math.max(0,20-Math.abs(i-u)*1.09)*(.77+r()*.28)-r()*6);
            c.lineTo(46,v+10);c.closePath();c.fillStyle=fade(c,0,v-26,0,v+10,cold+(j?'f2':'b8'),cold+'09');c.fill();
            for(let k=0;k<10;k++){
                const a=r()*36,b=v+r()*7;line(c,a,b,a+r()*10,b-.5,'#e9dcb99c',.7);
            }
        }
        sprig(c,3,87,2,23,r,'#213f33bf');
    }
    block(c,33,70,4.1,5.2,'#aa402a','#8b3520',.6);
    block(c,34,72,1.8,1.5,'#edc997');
    c.restore();
}
const dark='#39262a';
function rail(c,x,y,w,h,bright,low){
    block(c,x,y,w,h,fade(c,0,y,0,y+h,bright,low),dark,1.26);
    block(c,x+1,y+1,w-2,.93,'#ffe0a54c');
    block(c,x+2,y+h-2,w-4,1,'#301a1f99');
}
function pillar(c,x,h,wood,bright,rustic,royal,side){
    const d=rustic?5.7:8;
    const glint=royal?'#dd8253':bright;
    const col=fade(c,x-side*d,0,x+side*d,0,'#392323',wood,glint,wood,'#472724','#241922');
    block(c,x-d,-2,d*2,h+2,col,dark,1.35);
    block(c,x-side*3.5,4,1,h-12,'#fff7d338');
    if(!rustic){
        const base=fade(c,x-11,0,x+11,0,'#41434a','#767568','#aaa082','#5c5549','#34343b');
        for(const [y,w,z]of [[h-17,8,10],[h-10,10,7],[h-4,11,4]]){
            block(c,x-w,y,w*2,z,base,dark,1.3);
            block(c,x-w+2,y+1,w*2-4,1,'#ddcca49a');
        }
        for(const y of [12,18,h-21]){
            block(c,x-d-1,y,d*2+2,3,'#b38544','#563425',1.06);
            block(c,x-5,y+.3,5.5,1.2,'#f6dda0');
        }
    }else{
        block(c,x-d-1,h-9,d*2+2,7,'#4d3932',dark);
        for(const y of [11,h-10])block(c,x-d-1,y,d*2+2,1.3,'#ca965e');
    }
}
function lattice(c,L,H,z,bright,wood,r,rustic,boat,side,seed){
    const x=17,w=L-34,y=z+6,h=H-y-40;
    const teal=boat||!rustic&&side===1;
    rail(c,x-4,y-4,w+8,h+9,bright,wood);
    block(c,x,y,w,h,fade(c,0,y,0,y+h,'#eeb96f','#ffefc3',teal?'#85aaa5':'#c5bc87'),dark,2);
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    if(boat)block(c,x,y+h-20,w,20,'#2d747aa3');
    c.globalAlpha=.27;stamp(c,rustic?'p1815':'p2290',x+w*.78,y+h+23,h*1.49,side===1);
    c.globalAlpha=.34;
    if(!boat)stamp(c,seed%2?'p1813':'p1399',x+w*.05,y+h+20,h*.93);
    c.restore();
    const twig=rustic?'#593b28':'#52332b';
    const fret=(a,b,u,v,z=1.7)=>line(c,x+a,y+b,x+u,y+v,twig,z);
    block(c,x+4,y+4,w-8,h-8,'#0000',twig,1.4);
    if(rustic){
        for(let i=1;i<8;i++)fret(i*w/8,.5,i*w/8,h,1.8);
        for(const k of [10,h-13])fret(0,k,w,k,2.2);
        if(seed%3!==0){
            const count=3+seed%6;
            for(let i=0;i<count;i++)block(c,x-2,y+i*3,w+4,2.4,i%2?'#a87b48':'#d6af6d','#573123',.6);
            for(const a of [7,w-7])fret(a,-3,a,count*3+6,1.2);
        }
    }else{
        const margin=h*.21;
        for(const k of [margin,h-margin])fret(0,k,w,k,2.5);
        for(let i=1;i<7;i++)for(const b of [3,h-margin])fret(i*w/7,b,i*w/7,b+margin-3,1.5);
        for(const i of [9,w*.5,w-9])fret(i,2,i,h-2,i===w*.5?2.8:1.9);
        for(const i of [9,w*.5]){
            const a=w*.5-9;
            for(const t of [0,1]){
                const v=t?h-margin:margin;
                fret(i,v,i+a*.5,h*.5,1.45);fret(i+a*.5,h*.5,i+a,v,1.45);
            }
        }
    }
    rail(c,x-6,y+h,w+12,5.3,bright,wood);
    for(let j=0;j<7;j++)block(c,x+r()*w,y+h+1,r()*4+1,.85,'#fde89786');
}
function rush(c,L,H,r,soft){
    for(let u=3;u<L-3;u+=7+r()*3){
        const warm=r()>.5,hi=warm?'#edcf95':'#d8b47a';
        block(c,u,10,8,H-31,fade(c,u,0,u+8,0,'#795036',hi,soft?'#c39d6f':'#af8352','#755039'));
        for(let i=22+r()*32;i<H-28;i+=35+r()*8){
            block(c,u-.6,i,9.5,1.7,'#5b38258f');
            block(c,u,i+1.1,8,1.1,'#ffedb6ab');
        }
        block(c,u+1,15,1,H-47,'#ffe8a842');
    }
}
// Draw one whole wall side in local coordinates. The local vertical stays
// upright, so the ink, cane and bracket joints share the room's perspective.
export function siding(c,{theme,seed},side,L,H,r){
    const rustic=['village','market','inn','maskshop'].includes(theme),boat=theme==='barge';
    const royal=theme==='palace',shrine=theme==='shrine',kitchen=theme==='kitchen';
    const warm=rustic||boat;
    const bright=royal||shrine?'#b55c40':warm?'#b48457':'#a06a43';
    const low=royal?'#681d25':shrine?'#54242a':warm?'#604231':'#50312a';
    const surface=royal?'#d2a970':kitchen?'#aaa696':warm?'#c09970':shrine?'#c2b182':'#d2c497';
    const patina=image(kitchen?'t-rock':warm?'t-timber':'t-rug');
    for(let j=0;j<5;j++){
        c.save();c.translate(j*L,0);
        const variation=(seed+17*j+side+9)>>>0;
        const window=boat||j===1||j===3||rustic&&j===4;
        block(c,0,0,L,H,surface,dark,1.5);
        if(rustic&&theme!=='market'||!warm&&!kitchen&&j===0)rush(c,L,H,r,!warm);
        c.save();c.globalAlpha=warm?.15:.11;
        c.drawImage(patina,variation%745,(variation*31)%269,L-2,H,1,0,L-2,H);
        c.restore();
        block(c,1,0,L-2,H,fade(c,0,0,0,H,'#301f2bac',side===-1?'#a46e3822':'#fffad633','#fffde011','#2324338d'));
        block(c,0,1,L,H-2,fade(c,0,0,L,0,'#130f2669','#20193100','#49352600','#110f224f'));
        // Low stone plinth or fitted wainscot beneath the plaster.
        const sill=kitchen?36:28;
        if(kitchen){
            block(c,0,H-sill,L,sill,fade(c,0,H-sill,0,H,'#838075','#545458'));
            for(let i=0;i<3;i++){
                block(c,1,H-i*11-2,L-2,1.55,'#252429ae');
                for(let k=i%2?11:26;k<L;k+=31)block(c,k,H-i*11-12,1.6,11,'#363032bd');
            }
        }else{
            block(c,0,H-sill,L,sill,fade(c,0,H-sill,0,H,low,bright,low));
            for(let i=0;i<9;i++){
                const x=i*L/9;
                block(c,x,H-sill,1.7,sill,dark);block(c,x+2,H-sill,1.7,sill,'#f2d19365');
                if(i%3===1&&!warm)block(c,x-8,H-20,29,12,'#54271766','#efbb7568',1);
            }
        }
        rail(c,0,H-sill-1,L,4.5,bright,low);rail(c,0,H-7,L,6,bright,low);
        if(window)lattice(c,L,H,12,bright,low,r,warm,boat,side,variation);
        else if(!warm&&!kitchen&&(j===2||j===(side<0?4:0))&&!shrine){
            const w=44,h=H-76,x=(L-w)/2,y=30;
            block(c,x+1,y+1,w+5,h+5,'#2a172d64');
            block(c,x-2,y-2,w+4,h+4,side===1?'#6c3a2b':'#444033','#342220');
            inkWash(c,x,y,w,h,side<0?0:variation%2+1,r);
            for(const k of [y-3,y+h+2])rail(c,x-5,k,w+10,3.55,'#b58d5c',dark);
        }else if(!warm&&!kitchen&&j!==0){
            const l=13,t=18;
            block(c,l,t,L-2*l,H-54,'#2723350e',low,2.4);
            block(c,l+4,t+4,L-2*l-8,H-62,'#0000',bright,1.4);
            const u=L*.5,v=H*.5-8;
            c.save();c.translate(u,v);c.rotate(Math.PI/4);
            block(c,-16,-16,32,32,'#5334274f',low,2);
            block(c,-10,-10,20,20,'#553b3059',bright,1.4);
            block(c,-4,-4,8,8,'#d5a766',dark);c.restore();
        }else if(kitchen){
            // Cool smoke-stained masonry behind the iron pot.
            for(let i=0;i<7;i++){
                const y=H-45-12*i;
                block(c,0,y,L,1.1,'#61554f79');block(c,0,y+1,L,1,'#eee1bb7a');
                for(let k=i%2?20:7;k<L;k+=33)block(c,k,y-11,1.4,12,'#645b535b');
            }
        }
        for(let i=0;i<41;i++){
            const x=4+r()*(L-8),y=14+r()*(H-20);
            if(window&&x>14&&x<L-14&&y<H-33)continue;
            block(c,x,y,1+r()*1.6,.9+r()*1.3,i%3?'#45232628':'#ffe7a740');
        }
        rail(c,0,-1,L,14,bright,low);
        block(c,0,11,L,12,fade(c,0,11,0,23,'#201b28a1','#130c2200'));
        block(c,1,.5,L-2,2,'#fed99085');
        c.restore();
    }
    for(let j=0;j<=5;j++)pillar(c,j*L,H,low,bright,warm,royal,side);
}

// Bake the ground and the tint once. Only the slim margins outside the
// room image need sampling from a repeating pattern when the camera moves.
export function surround(c,pad,colour,g){
    const tile=makeCanvas(pad.naturalWidth,pad.naturalHeight);
    const p=tile.getContext('2d',{alpha:false,willReadFrequently:true});p.drawImage(pad,0,0);
    block(p,0,0,tile.width,tile.height,colour);
    // A transformed fillRect with a CanvasPattern can switch the live
    // canvas to software rasterization when even a single edge peeks out.
    // Blit only the visible tile slices instead, including half a texel
    // of overlap where they meet. Camera pans keep the exact same origin.
    const dx=tile.width*.9,dy=tile.height*.9;
    function cover(ctx,x,y,w,h){
        for(let i=Math.floor(x/dx);i*dx<x+w;i++)for(let j=Math.floor(y/dy);j*dy<y+h;j++){
            const u=i*dx,v=j*dy;
            const x0=Math.max(x,u),y0=Math.max(y,v),x1=Math.min(x+w,u+dx),y1=Math.min(y+h,v+dy);
            if(x1<=x0||y1<=y0)continue;
            ctx.drawImage(tile,(x0-u)/.9,(y0-v)/.9,(x1-x0)/.9,(y1-y0)/.9,x0-.36,y0-.36,x1-x0+.72,y1-y0+.72);
        }
    }
    cover(c,-740,-269,1480,987);
    const r=random(g.seed^224);
    const {theme}=g.interior;
    if(!['barge','camp','swordhall'].includes(theme)){
        // Leave the ground that the player can stand on entirely free. All
        // silhouettes on these banks recede *behind* the tall back walls.
        const garden=!['village','inn','maskshop','market','kitchen'].includes(theme);
        for(const side of [-1,1]){
            c.save();c.scale(side,1);
            for(let i=0;i<4;i++){
                const x=218+i*127+r()*49,y=x*.5-195-r()*59;
                if(garden){
                    c.beginPath();c.ellipse(x,y+5,38,17,0,0,Math.PI*2);c.fillStyle='#42382a';c.fill();
                    c.strokeStyle='#241d1f';c.lineWidth=6;c.stroke();
                    c.strokeStyle='#a9997f';c.lineWidth=3;c.stroke();
                }
                shade(c,x+21,y+7,117,30,.52,.19,'9,28,32');
                const seed=(g.seed+i*7+side*3)>>>0;
                const tag=['p1813','p1815','p1399','p1815','p1400','p2292'][seed%6];
                stamp(c,tag,x,y,(tag==='p1815'?119:156)*(1+r()*.33),!!(seed%3));
                for(let j=0;j<3;j++){
                    stamp(c,j===0?'p1870':r()>.5?'p1145':'p1144',x+r()*99-47,y+r()*26,21+r()*16,r()>.5,true);
                }
            }
            if(garden){
                // Potted greens belong on the paved terrace.
                for(let j=0;j<3;j++){
                    const x=224+j*199+r()*29,y=703-x*.5;
                    shade(c,x+11,y,55,13,.46);
                    stamp(c,j%2?'p1474':'p1473',x,y,58+r()*19);
                }
                c.restore();continue;
            }
            for(let j=0;j<16;j++){
                const x=110+r()*571,y=712-x*.5+r()*62;
                shade(c,x+12,y,47,13,.29,-.12);
                stamp(c,j%4===0?'p1870':j%7===0?'p1161':'p1144',x,y,19+r()*39,r()>.5,true);
            }
            c.restore();
        }
    }
    return {
        borders(c){
            const {a,d,e,f}=c.getTransform(),x=-e/a,y=-f/d,w=c.canvas.width/a,h=c.canvas.height/d;
            if(x<-739)cover(c,x,y,-739-x,h);
            if(x+w>739)cover(c,739,y,x+w-739,h);
            if(y<-268)cover(c,-740,y,1480,-268-y);
            if(y+h>716)cover(c,-740,716,1480,y+h-716);
        },clear(){tile.width=1}
    };
}
export function carpet(c,box,floor,x,y,u,v){
    const m=(x+u)/2,n=(y+v)/2;
    for(const a of [x+.42,u-.42]){
        const d=a<m?1:-1;
        for(const b of [y+.49,v-.49]){
            const e=b<n?1:-1;
            for(let i=0;i<2;i++){
                const gap=i*.119;
                box(a+d*gap,b+e*gap,a+d*(.82-gap),b+e*(.82-gap),'#0000',i?'#deb05a6e':'#ddd2965e',1.7);
            }
            box(a+.06*d,b+.06*e,a+d*.34,b+e*.34,'#be935d9a','#cead6b79',1.3);
        }
        for(let i=0;i<31;i++){
            const b=y+(v-y)*i/31;
            const [j,k]=floor(a-d*.4,b),[l,o]=floor(a-d*(.48+(i%3)*.017),b);
            line(c,j,k,l,o,'#ecd59c70',1.44);
        }
    }
    c.save();c.translate(...floor(m,n));c.scale(1,.5);
    for(const rad of [72,81,88]){
        c.beginPath();c.arc(0,0,rad,0,Math.PI*2);c.strokeStyle='#c9a76f75';c.lineWidth=1.5;c.stroke();
    }
    for(let j=0;j<16;j++){
        c.rotate(Math.PI/8);
        const d=j%2?49:69;
        c.beginPath();c.moveTo(0,10);c.bezierCurveTo(5,22,17,37,0,d);c.bezierCurveTo(-17,38,-5,22,0,10);
        c.fillStyle='#d09c4422';c.fill();c.strokeStyle='#f2ca805d';c.lineWidth=1.55;c.stroke();
        block(c,-2,75,4,4,'#ddbf8665');
    }
    c.restore();
}
export function daylight(c,g,{floor,box,min,max,rustic}){
    const {theme}=g.interior;
    const r=random(g.seed^0x1872);
    c.save();
    c.beginPath();for(const a of [[min,min],[min,max],[max,max],[max,min]])c.lineTo(...floor(...a));
    c.closePath();c.clip();
    for(const side of [-1,1]){
        c.save();c.scale(side,1);
        const deep=side===-1,cut=deep?1.79:.94;
        // Long eave shade and short contact occlusion where wall meets floor.
        for(const [d,col]of [[cut+.09,'#0f233329'],[cut,deep?'#12213f4f':'#10253724'],[.38,'#14233a23'],[.18,'#09162945'],[.061,'#20181a63']]){
            box(min,min,max,min+d,col);
        }
        for(let j=0;j<5;j++){
            const a=min+(max-min)*j*.2;
            shade(c,...floor(a,min),14,7,.43);
            if(!deep||!(j===1||j===3||rustic&&j===4))continue;
            const w=1.22,h=.82;
            const u=a+.27,v=min+.57;
            const p=floor(u,v),q=floor(u+w,v+h);
            const muntins=rustic?7:6;
            box(u-.04,v-.04,u+w+.04,v+h+.04,'#ffdd8520');
            for(let i=0;i<muntins;i++)for(let t=0;t<4;t++){
                const x=u+w*i/muntins,y=v+h*t/4;
                box(x,y,x+w/muntins-.027,y+h/4-.032,fade(c,...p,...q,'#fff8c466','#ffe69636'));
            }
            const [x,y]=floor(u+.55,v+.49);
            shade(c,x,y,121,56,.12,-.48,'255,225,148');
        }
        c.restore();
    }
    for(const q of g.props){
        const [x,y]=floor(q.x,q.y);
        const tall=['screen','shelf','books','scrolls','pantry','maskwall','hearth','canopy'].includes(q.kind);
        const wide=['desk','writing','counter','bench','board','tea','tray','kitchen','silkcase'].includes(q.kind);
        if(tall||wide)shade(c,x,y,wide?66:62,24,.48,-.37,'24,19,29');
        const w=tall?94:wide?71:52;
        shade(c,x+w*.38,y+6,w,wide?25:20,tall?.48:.37,.18,'10,26,43');
    }
    for(let i=0;i<193;i++){
        const [x,y]=floor(min+r()*9,min+r()*9);
        block(c,x,y,.7+r()*1.8,.5+r(),i%2?'#fff9d140':'#130d1f47');
    }
    c.restore();
}
