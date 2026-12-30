// The open reception hall at Shuangliuzi Hutong. The speakers, golden
// flute and sword practice belong to the existing encounter. The flags,
// geometry and light here are painted scenery with no independent event.
import {shade} from '../art/cast.mjs';

export function court(c,{shape,line,oval,material,box,floor,min,max,r}){
    const span=max-min;
    const stone='#4d504b',dark='#29231f',rim='#aba389',edge='#ded4ab',red='#8e3d27',oak='#532a1f';
    box(min,min,max,max,material('stone',.84),dark,3.6);
    box(min,min,max,max,'#d5b27329',stone,3);
    // Flat, worn paving, the open middle left clear for movement.
    for(let j=0;j<16;j++)for(let i=0;i<10;i++){
        const s=span/16,t=span/9;
        const a=min+i*t-(j%2)*t*.5,b=min+j*s;
        const x=Math.max(min,a),u=Math.min(max,a+t);
        if(x>=u)continue;
        const v=b+s;
        box(x,b,u,v,r()<.45?'#8582642b':'#c8d2dc1e','#3a373257',1.4);
        line(floor(x+.035,b+.025),floor(u-.024,b+.025),'#eee2be60',1.1);
        if(r()<.17){
            const [h,k]=floor((x+u)*.5,v);
            line([h,k],[h+3,k-7],'#38362f55',1.4);
            line([h+3,k-7],[h+10,k-10],'#38362f42',1.15);
        }
    }
    for(let i=0;i<3;i++){
        const d=1.18+i*.12;
        box(min+d,min+d,max-d,max-d,null,[stone,rim,stone][i],i===1?6:2.25);
    }
    // The octagonal centre is flush stone, never an obstacle.
    function octagon(radius,tone,w){
        const points=[];
        for(let j=0;j<=8;j++){
            const angle=(j+.5)*Math.PI*.25;
            points.push(floor(5+Math.cos(angle)*radius,5+Math.sin(angle)*radius));
        }
        shape(points,null,tone,w);
    }
    octagon(2.48,'#ddcca153',8);octagon(2.54,'#39382d72',2.1);octagon(2.42,'#39382d8a',1.9);
    const tiles=['#1d282d','#304248','#516167','#7e9189'];
    // Two eaves meet in the corner. Narrow side panels admit daylight.
    for(const mirror of [1,-1]){
        c.save();c.scale(mirror,1);
        const p=(x,z,d=0)=>floor(x,min+d,z);
        const face=(a,b,lo,hi,fill,rim=dark,w=1.7,d=0)=>shape([p(a,lo,d),p(b,lo,d),p(b,hi,d),p(a,hi,d)],fill,rim,w);
        const side=(a,z,h,fill,w,d=0)=>line(p(a,z,d),p(a,h,d),fill,w);
        const stage=(x,d=0)=>floor(x,min+d);
        shape([stage(min),stage(max),stage(max,1.22),stage(min,1.22)],'#2325173d',null);
        const width=span/5;
        for(let n=0;n<5;n++){
            const a=min+n*width,b=a+width;
            const doors=n===2;
            face(a,b,0,150,'#bfac89');
            face(a,b,0,16,'#73756b');
            face(a,b,14,17,edge);
            if(doors){
                face(a+.08,b-.08,1,139,'#271e1c');
                const low=[p(a+.15,3),p(b-.15,3),p(b-.15,0,-.31),p(a+.15,0,-.31)];
                shape(low,'#654535',dark);
                for(const u of [a+.05,b-.47]){
                    face(u,u+.42,3,133,oak);
                    face(u+.05,u+.37,10,51,'#8f4026');
                    face(u+.05,u+.37,57,117,'#d4ae80');
                    for(let i=1;i<4;i++)side(u+.08*i+.05,58,117,oak,1.74);
                    for(let i=1;i<6;i++)face(u+.05,u+.37,57+10*i,59+10*i,oak,null);
                    oval(...p(u+.22,42),3.5,4,'#ba8a45',dark);
                }
            }else{
                const a0=a+.11,b0=b-.11;
                const light=c.createLinearGradient(...p(a0,37),...p(a0,119));
                light.addColorStop(0,'#5d725c');light.addColorStop(.6,'#aeb98b');light.addColorStop(1,'#e9ddb1');
                face(a0,b0,37,119,light,oak,4);
                for(let i=0;i<18;i++){
                    const x=a0+.13+r()*(b0-a0-.26);
                    oval(...p(x,48+r()*47),4+r()*6,6+r()*5,i%2?'#47684973':'#8f9e6670');
                }
                for(let i=1;i<9;i++)side(a0+i*(b0-a0)/9,37,119,oak,i%3?1.9:3.5);
                for(let i of [40,48,105,114])face(a0,b0,i,i+2.5,oak,null);
                for(let i of [0,1]){
                    const x=a0+i*(b0-a0)*.5;
                    face(x+.055,x+(b0-a0)*.5-.055,19,33,'#9f8262',oak);
                }
            }
        }
        face(min,max,120,138,'#622821');
        face(min,max,126,130,'#be8a4e',null);
        for(let i=0;i<=5;i++){
            const a=min+i*width;
            const [x,y]=p(a,0);
            shade(c,x+9,y+2,37,13,.37);
            oval(x,y-3,13,6,'#68665c',dark);
            oval(x,y-7,13,6,'#b0ad98',dark);
            side(a,9,149,dark,18);side(a,12,146,oak,14);
            side(a-.042,13,146,red,8);side(a-.078,13,146,'#c1713c',2);
            for(const z of [13,19,112,116,121]){
                face(a-.129,a+.13,z,z+3.7,'#b8874d',oak,1.2);
            }
            face(a-.205,a+.205,125,131,red);
            face(a-.29,a+.29,132,136,'#90563e');
            if(i===2||i===3){
                side(a,83,119,oak,2.7,.34);
                const [u,v]=p(a,92,.34);
                oval(u,v,13,19,'#bd492d',oak,2.1);
                oval(u-3,v-1,8,17,'#ed7835');
                line([u-9,v-15],[u+9,v-15],dark,4.5);
                line([u-8,v+15],[u+8,v+15],dark,4.4);
                line([u,v+17],[u,v+30],'#ad4329',2.7);
            }
        }
        const roof=(x,k=0)=>p(x,180-45*k+13*k*k+13*Math.pow((x-min)/span,10),-.12+.55*k);
        const outer=max+.2;
        face(min,max,139,149,tiles[1],dark);
        const lip=Array.from({length:129},(_,i)=>roof(min+i*(outer-min)/128,1));
        shape([roof(min),roof(outer),...lip.slice().reverse()],tiles[1],tiles[0],3);
        for(let i=0;i<=97;i++){
            const x=min+i*(outer-min)/97;
            const a=roof(x,0),b=roof(x,.5),u=roof(x,1);
            shape([a,b,u],null,i%2?tiles[2]:tiles[0],i%2?2.44:1.72);
            oval(...u,2.95,3.7,tiles[2],tiles[0],1.26);
        }
        shape(lip,null,tiles[3],1.5);
        line(roof(min),roof(outer),tiles[0],7.8);line(roof(min),roof(outer),tiles[2],3.6);
        c.restore();
    }
    for(let j=0;j<260;j++){
        const x=min+r()*span,y=min+r()*span;
        if(x>2.25&&y>2.25&&x<7.9&&y<7.9)continue;
        const [u,v]=floor(x,y);
        line([u,v],[u+r()*4+1,v+r()*2],['#c4a0448c','#98703685','#797e4187'][j%3],1.45);
    }
}

// A shallow glazed planter hides the sprite's bare root on the paved hall.
export function planter(c,x,y,t,alpha){
    const k=t/128;
    c.save();c.translate(x,y);c.scale(k,k);c.globalAlpha*=alpha;
    shade(c,2,2,32,10,.43);
    const ring=(x,y,r,h,color,stroke)=>{
        c.beginPath();c.ellipse(x,y,r,h,0,0,2*Math.PI);
        c.fillStyle=color;c.fill();
        if(stroke){c.strokeStyle=stroke;c.lineWidth=1.45;c.stroke()}
    };
    ring(0,0,14,5.4,'#434940','#312b24');
    const glaze=c.createLinearGradient(-23,0,23,0);
    glaze.addColorStop(0,'#394746');glaze.addColorStop(.34,'#77938a');
    glaze.addColorStop(.68,'#47665f');glaze.addColorStop(1,'#263332');
    c.beginPath();c.moveTo(-23,-16);c.lineTo(-15,-1);
    c.bezierCurveTo(-9,5,10,5,15,-1);c.lineTo(23,-16);c.closePath();
    c.fillStyle=glaze;c.fill();c.strokeStyle='#34281b';c.lineWidth=1.5;c.stroke();
    c.beginPath();c.ellipse(0,-16,23.5,7.7,0,0,Math.PI);
    c.strokeStyle='#382c1e';c.lineWidth=4.8;c.stroke();
    c.strokeStyle='#c8ab67';c.lineWidth=2;c.stroke();
    for(let i=-2;i<=2;i++)ring(i*6,-12+Math.abs(i)*.71,3.35,1.8,i%2?'#576445':'#7c824f');
    c.restore();
}
