// Paint in board coordinates so the shore, rafters and cliffs cannot slide
// underfoot as the camera follows a player. These layers carry no hitboxes.
import {plate as P,brush} from './ink.mjs';
import {shade} from '../art/cast.mjs';

export function raft(c,r){
    const {line,oval,grad,poly}=brush(c);
    const start=6.34,end=10.38,a=1.92,b=5.09;
    const p=(x,y,z=0)=>P(x,y,z);
    poly([p(start,a,-9),p(start,b,-9),p(end,b,-9),p(end,a,-9)],'#2117088a');
    c.save();c.scale(1,.5);
    const uv=(x,y,z=0)=>{const [u,v]=p(x,y,z);return [u,v*2]};
    const stroke=(x0,y0,x1,y1,z,col,w)=>line(uv(x0,y0,z),uv(x1,y1,z),col,w);
    for(let i=0;i<14;i++){
        const y=a+.23*i;
        const X=start-r()*.23,V=end+r()*.24;
        stroke(X,y,V,y,0,'#30211b',25);
        stroke(X,y,V,y,1,'#583121',21);
        stroke(X,y,V,y,3,i%2?'#895430':'#905f39',18);
        stroke(X,y,V,y,6,i%2?'#c3884d':'#b88352',11);
        for(let j=0;j<6;j++){
            const x0=X+r()*(V-X-.8),e=y+.05*r();
            stroke(x0,e,x0+.74*r(),e+.012,5,j%2?'#71331594':'#fcd78c8a',1.45);
        }
        const [u,v]=uv(V,y,1);
        oval(u,v,11,5,grad([u-6,v],[u+8,v],'#c39765','#855126'),'#3b2117',1,.79);
        oval(u,v,6,2,null,'#55321b',1,.79);
    }
    for(const x of [6.73,7.98,9.04,10]){
        stroke(x,a,x,b,4,'#463120',10.6);
        stroke(x,a,x,b,5,'#a37a4d',7.3);
        for(let y=a;y<b-.11;y+=.1){
            stroke(x-.028,y+.057,x+.036,y,5,'#f0d193',2);
        }
    }
    c.restore();
}

export function tiles(c,X,Y,r){
    const {line,oval,grad,poly}=brush(c);
    const surface=(x0,y0,x1,y1,col)=>poly([P(x0,y0),P(x1,y0),P(x1,y1),P(x0,y1)],col);
    surface(.5,.5,X,Y,'#15202bec');
    for(let x=.5;x<X;x+=.235){
        for(let y=.5;y<Y;y+=.47){
            const upper=y<5;
            const a=P(x,y),b=P(x+.24,y),d=P(x+.24,y+.49),e=P(x,y+.49);
            poly([a,b,d,e],grad(a,b,upper?'#445c72':'#293c4a',upper?'#576f7a':'#344c56',upper?'#263246':'#1b2b38'),'#172130',1.2);
            line(upper?a:e,upper?b:d,r()<.42?'#6b878a':'#889ba2',1.63);
            line(a,e,'#101f32',4);
            line([a[0]+1,a[1]-2],[e[0]+1,e[1]-2],'#668691',2.23);
        }
        oval(...P(x,Y,1),6,5,'#375562','#11262e',1,.49);
    }
    line(P(.5,5,7),P(X,5,7),'#16232d',16);
    line(P(.5,5,10),P(X,5,10),'#6291a3',7.25);
}

export function eaves(c,X,Y){
    const {line,poly,oval,grad}=brush(c);
    for(const side of [1,-1]){
        const n=side===1?Y:X;
        const p=(a,z=0)=>side===1?P(X,a,z):P(a,Y,z);
        poly([p(.5),p(n),p(n,-125),p(.5,-125)],grad(p(.5),p(.5,-104),'#211817','#58402e','#2a2e34'));
        for(let a=.5;a<n-.49;a+=1){
            poly([p(a+.09,-29),p(a+.91,-29),p(a+.91,-91),p(a+.09,-91)],a%3<1.5?'#6d4c34':'#b87c3f','#271c1c',2);
            for(let j=0;j<5;j++)line(p(a+.17+j*.16,-29),p(a+.17+j*.16,-92),'#342a22',3);
            for(let j=0;j<3;j++)line(p(a+.087,-46-j*16),p(a+.91,-46-j*16),'#382821',3);
            line(p(a,-15),p(a,-124),'#341b16',8);
            line(p(a-.012,-15),p(a-.012,-124),'#74341f',4);
        }
        line(p(.5,-9),p(n,-9),'#231f1e',18);line(p(.5,-6),p(n,-6),'#704833',7);
        line(p(.5,-25),p(n,-25),'#261917',7);line(p(.5,-91),p(n,-91),'#261917',8);
        for(let a=.55;a<n;a+=.235)oval(...p(a,-1),7.3,5.4,'#365365','#122633',1.38,side*-.4);
    }
}

export function snowCorner(c,X,Y,dark){
    const {oval,line,poly}=brush(c);
    const [x,y]=P(X+.56,Y+.56);
    poly([[x-39,y-19],[x,y],[x+39,y-19],[x+39,y-4],[x,y+15],[x-39,y-4]],'#4a4b4a');
    for(let i=-4;i<=4;i++){
        const a=x+i*9,b=y-Math.abs(i)*4.5-3;
        oval(a,b+1,11,4.3,dark?'#8491a5':'#b9cad4');
        oval(a,b-1,11,4.7,dark?'#b7c0ce':'#edf4f7');
    }
    line([x-5,y+8],[x+8,y+6],'#7d7d7f',1.2);
}

export function cliffside(c,g,r,X,Y){
    const {line,poly,grad,oval,texture}=brush(c);
    const cold=g.venue.pave==='snow',dusk=g.venue.time==='late';
    const top=cold?'#435b74':dusk?'#6e5947':'#4f5658';
    const low=cold?'#99b6cc':dusk?'#bb9170':'#9bbab7';
    for(const side of [1,-1]){
        const p=(a,b,d=0)=>side>0?P(X+b,a,d):P(a,Y+b,d);
        const n=side>0?Y:X;
        const ridge=[];
        for(let i=0;i<=42;i++){
            const a=.5+(n-.5)*i/42;
            const b=.24+Math.pow(.48+.48*Math.cos(2.27*a),2)*.36+r()*.2;
            ridge.push([a,b]);
        }
        ridge.push([n+.29,.37]);
        const base=([x,y])=>p(x,y);
        let lastEnd=p(ridge[0][0],ridge[0][1],-130);
        for(let j=1;j<ridge.length;j++){
            const [a,b]=ridge[j],w=base(ridge[j-1]),u=base(ridge[j]);
            const ht=134+20*Math.cos(a*3.7)+r()*15;
            const end=p(a+.02,b+.03,-ht),t=[u[0]-side*12,u[1]+ht*.43];
            const clouds=[w[0],w[1]+130];
            poly([w,u,end,lastEnd],grad(w,clouds,top,'#3b495bb0',low+'00'));
            poly([w,u,t],j%3?'#98b2b65c':'#11132191');
            poly([w,t,lastEnd],grad(w,clouds,j%2?'#edf2eb2d':'#16233062','#4682bd00'));
            line(w,t,side>0?'#162b3b7d':'#172033a0',1.86);
            lastEnd=end;
        }
        const cover=[p(.5,-.1),...ridge.map(base),p(n+.39,.39),p(n,-.18)];
        poly(cover,texture(cold?'snow':'rock',.73));
        for(let j=1;j<ridge.length;j++){
            const [a,b]=ridge[j],u=base(ridge[j]),w=base(ridge[j-1]);
            line(w,u,cold?'#b1c5ce':'#322d25',3.3);
            const size=5+r()*14;
            if(cold){
                oval(u[0],u[1]-4,size,size*.41,'#e9f1f3',null,0,side*-.39);
                if(r()<.39)poly([u,[u[0]+5,u[1]-3],[u[0]+2,u[1]+6+r()*17]],'#a4d2df9d');
            }else if(r()<.31)line(p(a,b-.15),p(a+.1,b-.47),'#443a32',1.8);
        }
    }
    shade(c,...P(X,Y,-94),174,63,.33,0,cold?'217,230,242':'197,199,191');
}

// Far mountains painted once, beyond the highest playable ridge.
export function distant(c,r,X,Y,cold,dusk){
    const {poly,line,grad}=brush(c);
    const left=-Y*64-215,right=X*64+215;
    for(let j=0;j<3;j++){
        const colors=cold?['#bfceda','#91a7ba','#5b7898']:dusk?['#b19b8b','#8d7e73','#716052']:['#a3beb8','#718f92','#496365'];
        const silhouette=[];
        for(let x=left;x<right;x+=24+r()*39){
            const y=156+j*78+r()*82+95*Math.sin(x*.009+j*2.47)+26*Math.cos(x*.031+j*3);
            silhouette.push([x,y]);
        }
        const end=678;
        const t=grad([0,213],[0,end],colors[j]+'db',colors[j]+'85',colors[j]+'00');
        poly([[left,end],...silhouette,[right,end]],t);
        for(let h=1;h<silhouette.length;h++){
            const a=silhouette[h-1],b=silhouette[h],m=[a[0]+r()*55-37,a[1]+67+r()*83];
            poly([a,b,m],b[1]>a[1]?'#0c33402e':'#eee2d51e');
            line(a,m,'#c7dfdf2d',1.5);
            if(cold)poly([a,b,[a[0]+10,a[1]+9+r()*22]],'#e6f4ff64');
        }
    }
}
