// 小玄子与小桂子。鹿鼎记（一）1155–1199，1251。
// The banquet table belongs to the training room only. Neither the emperor's
// desk nor his insignia are visible from here.
import {fade,block} from './finish.mjs';
import {commission} from './roomPieces.mjs';

const ink='#321e22',dark='#4b3029',brass='#d69b5d',gold='#ffdf90';
const walnut=['#a96436','#774129','#532620'];
const bagPos=[[1,2],[1,4],[1,6]],dummyPos=[[3,1],[4,1],[7,1]];
export const training=[
    ...bagPos.map(([x,y])=>['punchbag',x,y]),
    ...dummyPos.map(([x,y])=>['padded',x,y])
];

function dummy({c,shadow,path,oval,line},q){
    const t=q.x===3;
    const base=t?'#764330':'#975c36';
    const tan=fade(c,-27,0,26,0,'#4d2d28',base,t?'#a76139':'#c7854b',base,'#482927');
    const sew=(a,b)=>{
        line(a,b,'#492928',2);
        c.setLineDash([2.6,3.6]);line(a,b,'#d7ae77',1.2);c.setLineDash([]);
    };
    shadow(38,13,.46);c.save();c.rotate(q.x===7?.115:-.095);
    // Sewn stuffed limbs and the overlapping leather patches take the wear.
    for(const d of [-1,1]){
        c.save();c.scale(d,1);
        path([[3,-42],[16,-41],[18,-22],[21,-12],[28,-5,16,1],[6,-3],[4,-20]],tan,ink,1.9);
        sew([12,-30],[13,-6]);
        path([[18,-74],[28,-75,32,-52],[37,-37,33,-29,24,-33],[18,-46],[13,-58]],tan,ink,2);
        sew([24,-61],[31,-37]);
        c.restore();
    }
    path([[-10,-84],[-28,-79,-22,-63],[-14,-46],[-18,-35],[-5,-28,18,-33,18,-37],[15,-51],[22,-68],[23,-83,9,-84]],tan,ink,2.2);
    path([[-14,-72],[-2,-70,16,-73],[10,-52],[-11,-53]],'#62382885',dark,1.2);
    sew([-10,-68],[12,-69]);sew([-3,-68],[-1,-54]);
    path([[-8,-65],[-3,-61],[6,-65]],null,'#d998549c',2);
    oval(0,-38,17.4,5.1,'#482622',ink,1.5);
    oval(0,-41,17.5,4.4,base,ink,1.4);
    oval(-1,-93,14.7,16.9,tan,ink,2.2);
    line([-4,-106],[1,-79],dark,1.6);
    for(let k=0;k<6;k++)line([-6+k*.8,-104+k*4],[-1+k*.8,-104+k*4],brass,.96);
    path([[-8,-103],[-15,-96,-10,-89]],null,'#e2b26975',2.1);
    c.restore();return[107,23];
}

function sack({c,path,oval,line,shadow},q){
    const n=q.y>>1,top=-(n===2?105:n===1?122:110),bottom=top+83;
    shadow(42,16,-.46);
    path([[-46,-146],[-75,-129,-69,-41],[-37,-53],[-30,-144]],'#3721161a',null);
    // Project the bracket back to the wall so the ropes meet a visible beam.
    line([-32,-175],[6,-156],ink,10);
    line([-32,-175],[6,-156],'#744124',6.7);
    line([-31,-178],[5,-160],brass,1.5);
    line([-31,-142],[-9,-165],ink,6);line([-31,-142],[-9,-165],'#9a613a',3.5);
    oval(1,-150,4,7,null,dark,3);oval(1,-150,4,7,null,brass,1.2);
    for(const i of [-1.55,1.55]){
        line([i,-147],[i,top],dark,3.6);line([i-.4,-147],[i-.4,top],'#c89959',1.45);
    }
    const canvas=fade(c,-24,0,24,0,'#694532','#b4844a','#d6ad70','#bd935e','#89613d','#64412d');
    path([[-6,top],[-27,top+14,-23,top+32],[-22,bottom-13],[-24,bottom+4,-4,bottom+4,13,bottom+1],[22,bottom-2,21,bottom-16],[22,top+24],[21,top+7,6,top]],canvas,ink,2.2);
    path([[4,top+2],[10,top+14,8,bottom-6]],null,'#734b2a',2.4);
    c.setLineDash([3,3.3]);line([10,top+20],[10,bottom-6],'#ebc384',1.38);c.setLineDash([]);
    for(const d of [-1,1]){
        for(let k=0;k<3;k++){
            const u=d*(6+3*k);
            line([u*.55,top+1],[u,top+13+k*3],'#654427a8',1.45);
            line([u*.55,bottom-4],[u,bottom-14+k*3],'#60382784',1.24);
        }
    }
    for(let i=0;i<4;i++){
        path([[-8,top-i*2],[0,top-i*2+2,8,top-i*2]],null,dark,3.3);
        path([[-7,top-i*2],[0,top-i*2+2,7,top-i*2]],null,brass,1.66);
    }
    path([[-22,bottom-12],[1,bottom-5,21,bottom-11]],null,'#43291d',3);
    path([[-22,bottom-13],[1,bottom-6,21,bottom-12]],null,'#dab472',1.61);
    return[151,21];
}

// A long cloth hides the space beneath the table. The pastry colours and the
// spaces on the plates carry the little change on a return visit.
function pastry({c,stand,p,poly,path,rod,oval,line,box},q){
    const a=53,b=33,z=56;
    stand(a,b,z,walnut);
    const cloth=['#bb553d','#9b342b','#71212a'];
    box(-a,-b,z-.5,a*2,b*2,1.7,cloth,ink,1.5);
    for(const side of [true,false]){
        const pt=(u,h)=>side?p(u,b,h):p(a,u,h);
        let half=side?a:b,shade=side?'#691f23':'#922d26';
        const vent=side?16:-5;
        const edge=x=>10+Math.max(0,1-Math.abs(vent-x)/14)*12;
        for(let x=-half;x<half;x+=2){
            let u=Math.min(x+2,half);
            const wash=Math.sin((x+half)*.43);
            const color=wash>.62?'#bd4b34':wash<-.51?'#58161c':shade;
            path([pt(x,z+1),pt(u,z+1),pt(u,edge(u)),pt(x,edge(x))],color,color,.8);
            line(pt(x,edge(x)+4),pt(u,edge(u)+4),brass,2.2);
            line(pt(x,edge(x)),pt(u,edge(u)),ink,1.37);
        }
        line(pt(-half,z-3),pt(half,z-3),gold,1.45);
        line(pt(-half,z-7),pt(half,z-7),brass,1);
        for(let j=-half+7;j<half-1;j+=14){
            let h=edge(j)+11;
            path([pt(j-3,h),pt(j,h+4),pt(j+3,h),pt(j,h-4)],null,'#e4a259',1);
        }
    }
    for(const i of [-1,1])for(const j of [-1,1]){
        if(i+j===-2)continue;
        rod([i*a,j*b,11],[i*a,j*b,2],ink,4);
        rod([i*a,j*b,12],[i*a,j*b,3],brass,2.5);
    }
    for(let ix=0;ix<4;ix++)for(let iy=0;iy<3;iy++){
        let x=-37.5+25*ix,y=-21+21*iy;
        const [u,v]=p(x,y,z+2);
        oval(u+1,v+2,14.8,7.7,'#41171c9a');
        oval(u,v,13.9,7,'#a9ac9f',ink,1.28);
        oval(u,v-1.5,13.9,6.6,'#e6e6cf',ink,1);
        oval(u,v-1.7,11.5,5.2,'#f5ebce','#3e6869',1);
        let kind=(ix*2+iy)%4;
        const count=q.spent?((ix+iy)%3):ix+iy===5?2:3;
        for(let j=0;j<count;j++){
            const dx=j===2?0:j===1?5:-5,dy=j===2?1.7:-2.45;
            const xx=u+dx,yy=v+dy-3;
            if(kind===0){
                const tx=x+dx*.5+dy,ty=y-dx*.5+dy;
                for(let k=0;k<3;k++)box(tx-2.7,ty-2.7,z+3+1.8*k,5.4,5.4,1.8,
                    ['#ffdf95','#ebad50','#c5793c'],'#864727',.57);
            }else if(kind===1){
                path([[xx-4,yy],[xx-5,yy-4,xx-1,yy-4],[xx+2,yy-6],[xx+5,yy-2,xx+4,yy+1],[xx+2,yy+3,xx-4,yy]],'#fff3cf','#80552e',.87);
                oval(xx,yy-3.1,2.2,1.2,'#b95e2f');
            }else{
                oval(xx,yy,5,3.55,kind===2?'#cf812c':'#ebaf8d','#8e4b2b',1);
                oval(xx-.5,yy-1.6,4.1,2.6,kind===2?'#f6b754':'#f7e0c4');
                oval(xx+.6,yy-1.8,.86,.8,'#a0452d');
            }
        }
    }
    if(q.spent)for(const [x,y] of [[41,22],[38,29],[34,29],[32,27]])oval(...p(x,y,z+2),1.56,1,gold);
    return [64,69];
}

function wall(c,L,H,side){
    const wood='#733428',glint='#cb7751',edge='#40201e',pine='#203939';
    block(c,-2,-2,L+4,H+3,fade(c,0,8,0,H,'#785a43','#d5b67c','#cba571','#997355'),edge,2);
    for(let i=1;i<=L/25;i++){
        const x=i*25;
        block(c,x,0,1,H,'#3d180c12');
        block(c,x+1,0,1,H,'#ffe4b416');
    }
    const horizon=H-36;
    block(c,0,horizon,L,36,fade(c,0,horizon,0,H,pine,'#37615c','#152527'),edge,2);
    for(let i=5;i<L-45;i+=47){
        block(c,i,horizon+6,41,21,'#264440','#16272b');
        block(c,i+3,horizon+9,35,15,'transparent','#ac9853',1);
    }
    for(const y of [horizon,H-7,24]){
        block(c,0,y-3,L,7,wood,edge,2);
        block(c,1,y-2,L-2,1.3,brass);
    }
    if(side>0){
        // Shutters frame the courtyard outside. Its moon gate is beyond
        // the sill, never a second exit in the collision map.
        const x=L*.562,y=33,w=170,h=92;
        block(c,x-w/2-5,y-5,w+10,h+10,wood,edge,2.2);
        c.save();c.beginPath();c.rect(x-w/2,y,w,h);c.clip();
        block(c,x-w/2,y,w,h,fade(c,x,y,x,y+h,'#b4d7dc','#dae8c4','#fbecb7'));
        block(c,x-w/2,y+23,w,h,'#e0c38c');
        block(c,x-w/2,y+18,w,8,'#47655c',pine,1.7);
        for(let j=-w/2;j<w/2;j+=7.2)block(c,x+j,y+17,3.4,10,'#779081','#304c41',.86);
        c.fillStyle=fade(c,x,y,x,y+92,'#487567','#91ad74','#e6d794');
        c.strokeStyle='#456464';c.lineWidth=6;
        c.beginPath();c.arc(x+8,y+68,31.7,0,Math.PI*2);c.fill();c.stroke();
        block(c,x-15,y+81,44,12,'#c6bf8c');
        for(let j=0;j<50;j++){
            let u=x+(j%2?1:-1)*(47+Math.sin(j*1.3)*23),v=y+(j%2?61:16)+Math.cos(j*1.87)*13-(u-x)*.26;
            c.fillStyle=['#396256','#578265','#85aa63','#b3bd6e'][j%4];
            c.beginPath();c.ellipse(u,v,11,4.1,j*.68,0,Math.PI*2);c.fill();
        }
        c.restore();
        for(let i=0;i<4;i++){
            const u=x-w/2+i*w/4;
            block(c,u,y,w/4,h,'transparent',edge,3.3);
            for(const v of [y+5,y+71])block(c,u+4,v,w/4-8,16,'transparent',wood,1.9);
            for(const v of [u+7,u+w/4-7])block(c,v,y+21,1.7,50,wood);
        }
        block(c,x-w/2-12,y+h+1,w+24,7,wood,edge,1.6);
        block(c,x-w/2-10,y+h+1,w+20,2,brass);
    }
    for(const x of [0,L,side===-1?L*.43:L*.318,side===-1?L*.79:L*.78]){
        block(c,x-8,6,16,H-6,fade(c,x-8,0,x+8,0,'#492023','#ae5234',wood,edge),edge,1.6);
        for(const y of [21,H-19])block(c,x-9,y,18,5,'#956238',edge,1);
        block(c,x-11,H-11,22,11,'#534840',edge,1.1);
    }
    block(c,0,0,L,17,fade(c,0,0,0,19,edge,'#7f402c',edge),edge,2);
    block(c,0,6,L,2,glint);
}
export function yardLight(c,{box,floor},r){
    box(.5,.5,8.5,7.5,'#31221741');
    // The light is projected from the single window, in floor coordinates.
    for(let j=0;j<4;j++){
        const x=4+j*.55;
        for(let k=0;k<3;k++){
            const y=1.13+k*.71;
            box(x,y,x+.48,y+.64,['#ffdf7e2e','#fff49c44','#ffd19738'][k]);
        }
    }
    for(const [a,b]of [[4.65,1.81],[3.66,3.15]]){
        const [x,y]=floor(a,b);
        c.save();c.translate(x,y);c.scale(1,.5);
        const glow=fade(c,-75,-122,78,46,'#f7dc9129','#f7dc9100');
        c.rotate(.18);c.beginPath();c.ellipse(0,0,179,105,0,0,Math.PI*2);c.fillStyle=glow;c.fill();c.restore();
    }
    for(let n=0;n<165;n++){
        const a=r()*Math.PI*2,b=r()**.47,u=4.1+Math.cos(a)*2.4*b,v=4.5+Math.sin(a)*1.62*b;
        const [x,y]=floor(u,v);
        c.fillStyle=n%4?'#ce945e52':'#41241830';
        c.beginPath();c.ellipse(x,y,1.5+7*r(),.8,r()-.5,0,Math.PI*2);c.fill();
    }
}
export function preparePractice(g,host){
    g.interior.wallArt=wall;
    for(let q of [...g.props,host]){
        if(q?.kind==='punchbag')commission(q,'cloth-'+q.y,sack);
        else if(q?.kind==='padded')commission(q,'rag-'+q.x,dummy);
        else if(q?.kind==='snack'){
            q.spent=host?.stop?.status==='done';
            commission(q,q.spent?'pastry-gone':'pastry',pastry);
        }
    }
}

