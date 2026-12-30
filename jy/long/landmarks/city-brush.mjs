// The road, house and masonry share the world's 2:1 ground plane.
// Coordinates here use 50 brush units per grid step. Nothing in this
// renderer knows where the player is or decides whether a tile is passable.
export const pitch=(x,y,z=0)=>[x-y,(x+y)*.5-z];
const ink='#251f1a',clay='#563221',wood='#8d4227',red='#a53b23',gold='#ebad52';
const palette={
    slate:['#1d292c','#354448','#506065','#728383','#a6ada2'],
    blue:['#1c2632','#344658','#49677a','#698898','#abc2bd'],
    moss:['#1e302b','#364c3d','#526b55','#7c926a','#b9c39f'],
    celadon:['#173234','#21534e','#38736b','#64978a','#aac6a2'],
    jade:['#142e30','#244541','#356257','#568675','#a2b99a'],
    plum:['#432426','#703939','#974e32','#be7044','#ebaa64'],
    ochre:['#5d3117','#96501d','#c57720','#e6a935','#ffe583'],
    ash:['#332d29','#534e42','#746855','#9d9478','#dbccaa']
};
const green=[
    ['#193b2f','#315844','#42734a','#618745','#94a950'],
    ['#2c4426','#486832','#6f863d','#96a745','#c0bf5c'],
    ['#18322d','#284e41','#2c654b','#528358','#86a363'],
    ['#682f21','#9c4b24','#c36b26','#d89836','#f4ca5d']
];
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const bend=(a,b,t,d)=>{const q=mix(a,b,t);q[1]+=Math.sin(t*Math.PI)*d;return q};

export function brush(c,seed){
    const p=pitch;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const path=(q,fill,edge=null,w=.77,close=true)=>{
        c.beginPath();c.moveTo(...q[0]);
        for(let i=1;i<q.length;i++)c.lineTo(...q[i]);
        if(close)c.closePath();
        if(fill){c.fillStyle=fill;c.fill()}
        if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
    };
    const line=(a,b,color,w=1)=>path([a,b],null,color,w,false);
    const seg=(a,b,color,w=1)=>line(p(...a),p(...b),color,w);
    const oval=(x,y,w,h,color,r=0,edge=null,lw=.5)=>{
        c.beginPath();c.ellipse(x,y,w,h,r,0,Math.PI*2);c.fillStyle=color;c.fill();
        if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
    };
    function grad(a,b,...colors){
        const g=c.createLinearGradient(...a,...b);
        colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
        return g;
    }
    function rect(x,y,w,d,z,color,edge=null,lw=.68){
        path([p(x,y,z),p(x+w,y,z),p(x+w,y+d,z),p(x,y+d,z)],color,edge,lw);
    }
    function prism(x,y,w,d,z,h,colors,edge=ink,lw=.64){
        const a=p(x+w,y,z),b=p(x+w,y+d,z),t=p(x,y+d,z);
        const u=z+h,A=p(x+w,y,u),B=p(x+w,y+d,u),T=p(x,y+d,u);
        path([t,b,B,T],colors[2],edge,lw);
        path([a,b,B,A],colors[1],edge,lw);
        path([p(x,y,u),A,B,T],colors[0],edge,lw);
    }
    function shadow(x,y,w,d,height=.36,theta=.15){
        const [a,b]=p(x,y);
        c.save();c.translate(a,b);c.rotate(theta);c.scale(w,d);
        const g=c.createRadialGradient(0,0,.05,0,0,1);
        g.addColorStop(0,'rgba(27,24,18,'+height+')');
        g.addColorStop(.62,'rgba(27,25,23,'+height*.72+')');
        g.addColorStop(1,'rgba(29,28,21,0)');
        c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    function lantern(x,y,z,s=1){
        const [a,b]=p(x,y,z);
        c.save();c.translate(a,b);c.scale(s,s);
        line([0,-2],[0,11],'#682d1d',1.25);
        oval(0,4.7,2.95,3.9,'#962b19',0,ink,.66);
        oval(.5,4.1,2.26,3.09,'#e54522');
        oval(1.2,3.7,1,2.18,'#fe9543');
        for(const h of [.72,8.31])line([-1.68,h],[1.68,h],'#f4b646',1.1);
        line([0,9],[0,11.6],'#e74521',1.13);c.restore();
    }
    // Ridge runs along the y axis. The shallow tilt of the eaves and the
    // separate porcelain highlights let even a 30px house keep its silhouette.
    function roof(x,y,z,w,d,h,tint='slate',ornate=false){
        const col=palette[tint],r=Math.max(1.6,d-w*.77),curl=ornate?Math.min(4,d*.21):Math.min(2.2,d*.16);
        const low=z+curl;
        const a=p(x-w,y+d,low),b=p(x+w,y+d,low),e=p(x+w,y-d,low);
        const end=p(x,y+r,z+h+curl*.52),top=p(x,y-r,z+h+curl*.52);
        const lip=(l,u,o=0)=>Array.from({length:11},(_,i)=>{
            const t=bend(l,u,i*.1,curl);t[1]+=o;return t;
        });
        const sculpt=(l,u,slope,color)=>{
            const q=Array.from({length:8},(_,i)=>bend(l,u,i/7,slope));
            path(q,null,ink,ornate?1.95:1.12,false);
            path(q.map(([a,b])=>[a,b-.5]),null,color,ornate?.96:.56,false);
        };
        // Small triangular return towards the rear wall.
        const back=p(x-w,y-d,low);
        path([a,back,e,top,end],col[1],col[0],.59);
        for(const [l,u,m,n,lit] of [[a,b,end,end,false],[b,e,end,top,true]]){
            const lower=lip(l,u),upper=Array.from({length:11},(_,i)=>bend(n,m,i*.1,Math.min(.55,curl*.23)));
            const thick=ornate?2.45:1.55;
            path([...lower,...lip(u,l,thick)],lit?'#704126':'#4f2a1a',ink,.62);
            path(lip(l,u,thick*.66),null,ornate?lit?'#d3933b':'#a5622a':lit?'#b58052':'#8b5a32',ornate?.73:.48,false);
            const g=grad(mix(m,n,.5),mix(l,u,.5),col[1],col[lit?2:1],col[lit?3:2]);
            path([...lower,...upper],g,col[0],.56);
            const count=Math.ceil((lit?d:w)/(ornate?1.35:1.68));
            for(let i=1;i<count;i++){
                const f=i/count,C=bend(l,u,f,curl),D=bend(m,n,f,.5);
                const mid=mix(C,D,.49);mid[1]+=h*.12;
                const start=mix(D,mid,lit?0:.27);
                path([start,mid,C],null,col[0],ornate?.64:.49,false);
                path([[start[0]+.45,start[1]],[mid[0]+.42,mid[1]],[C[0]+.52,C[1]]],null,
                    lit?col[4]+'ae':col[3]+'a6',ornate?.57:.37,false);
                if(ornate)oval(C[0],C[1]+.42,.45,.43,col[4]);
            }
            path(lower,null,col[0],.77,false);
            if(ornate){
                for(let j=1;j<count;j+=3){
                    const q=bend(l,u,j/count,curl);
                    line([q[0],q[1]+1.4],[q[0],q[1]+3.4],lit?gold:'#aa622c',.95);
                }
            }
        }
        for(const [l,u] of [[a,end],[b,end],[e,top]])sculpt(l,u,curl*.55,col[ornate?4:3]);
        sculpt(end,top,.6,col[4]);
        if(ornate){
            for(const q of [end,top]){
                const dir=q===end?-1:1;
                path([[q[0]-dir*2,q[1]+1],q,[q[0]+dir*2,q[1]-3],[q[0]+dir*2.4,q[1]-.1],[q[0]+dir*.3,q[1]+1]],col[2],ink,.7);
                oval(q[0]+dir*1.96,q[1]-2.7,.75,.89,gold);
            }
            for(const q of [a,b,e]){
                const dir=q===a?-1:q===e?1:0;
                line(q,[q[0]+dir*1.5,q[1]-2.3],col[0],1.3);
                oval(q[0]+dir*1.5,q[1]-2.21,.58,.62,col[4]);
            }
        }
    }
    function hall(x,y,z,w,d,h,tint='slate',mode=0){
        const grand=mode>0,shop=mode<0;
        const a=x-w,b=y-d,X=x+w,Y=y+d;
        const walls=grand?['#7b3921','#973920','#61291e']:shop?['#9c7452','#be8354','#836045']:['#b7a888','#e8d6ae','#b2a389'];
        prism(a,b,2*w,2*d,z,h,walls,ink,grand?.88:.65);
        for(const axis of [1,-1]){
            const side=axis>0,start=side?b:a,end=side?Y:X;
            const point=(v,ht)=>side?p(X,v,z+ht):p(v,Y,z+ht);
            const stroke=(v,k,u,l,t,n)=>line(point(v,k),point(u,l),t,n);
            const panel=(v,u,k,l,color)=>path([point(v,k),point(u,k),point(u,l),point(v,l)],color);
            const n=grand?Math.max(2,Math.round((end-start)/7.6)):Math.max(2,Math.round((end-start)/8));
            for(let i=0;i<n;i++){
                const t=(end-start)/n,l=start+t*i,r=l+t;
                const entrance=(side&&Math.abs(i+.5-n/2)<.85);
                const top=h-(grand?2.83:1.6),lo=entrance?.25:h*.32;
                panel(l+1.18,r-1.18,lo,top,side?'#442d24':'#332524');
                if(grand||!entrance){
                    panel(l+1.68,r-1.68,lo+.72,top-.62,grand?side?'#c4773b':'#9b452a':'#5e4834');
                    for(let a=l+2.3;a<r-1.6;a+=1.36)stroke(a,lo+.48,a,top-.16,grand?'#492417':'#32271e',.49);
                    if(grand)stroke(l+1.44,(lo+top)*.5,r-1.36,(lo+top)*.5,'#4a2415',.63);
                }else stroke(l+2.4,lo,l+2.4,top,wood,.68);
                stroke(l,.16,l,h,side?grand?'#b23e21':'#805036':grand?'#78231a':'#6c432c',grand?1.93:1.1);
                if(grand)stroke(l+.45,1.45,l+.45,h-1.7,side?'#f8923e':'#b56732',.48);
            }
            stroke(end,.14,end,h,grand?'#712519':'#593827',1.48);
            stroke(start,.2,end,.2,ink,1.37);
            stroke(start,h-.77,end,h-.77,grand?'#632718':'#523426',2.62);
            stroke(start,h-1.91,end,h-1.91,grand?gold:'#a68155',.66);
            if(grand){
                for(let v=start+.9;v<end;v+=3.1){
                    stroke(v,h-1.5,v,h+1.72,side?'#23635a':'#21483e',1.67);
                    stroke(v-.85,h+.1,v+.94,h+.1,'#d59b43',.74);
                }
            }
        }
        roof(x,y,z+h+1,w+(grand?3.79:2.2),d+(grand?3.94:2.28),grand?w*.76+2:w*.73+1,tint,grand);
        if(mode===2)for(const sign of [-1,1])lantern(X+.8,y+sign*(d-1.42),z+h-.7,.69);
        if(shop){
            const cloth=['#9b3724','#bf7928','#387067','#c6a675'][Math.floor(rand()*4)];
            const awn=sign=>[p(X,y+sign*d*.77,z+h*.77),p(X+4.1,y+sign*d*.77,z+h*.61)];
            const [f,g]=awn(-1),[i,j]=awn(1);
            path([f,g,j,i],cloth,ink,.58);line(g,j,'#ebbe71',.66);
            for(const sign of [-1,1])seg([X+3.65,y+sign*d*.72,z],[X+3.65,y+sign*d*.72,z+h*.61],clay,.72);
        }
    }
    function tree(x,y,h=16,tone=0,willow=false){
        const [a,b]=p(x,y),col=green[tone];
        const rad=h*(willow?.45:.43);
        shadow(x,y,rad*1.54,rad*.59,.39,-.19);
        line([a,b],[a-.5,b-h*.62],'#4b3524',1.7);
        line([a,b],[a+.5,b-h*.4],'#956438',.5);
        line([a,b-h*.24],[a+rad*.79,b-h*.59],'#473120',1);
        const top=b-h*.73;
        for(let j=0;j<5;j++){
            const u=(j-2)*rad*.37,v=top+Math.abs(u)*.3;
            oval(a+u,v,rad*.55,rad*.6,col[0],0,'#1e3524',.57);
            if(willow){
                for(let k=-2;k<=2;k++){
                    const end=v+h*(.25+rand()*.42),l=a+u+k*rad*.22;
                    c.beginPath();c.moveTo(l,v);c.quadraticCurveTo(l-3,v+4,l-2,end);
                    c.lineWidth=1.1;c.strokeStyle=col[(j+k+4)%3+1];c.stroke();
                }
            }
        }
        for(let j=0;j<26;j++){
            const a0=j*2.394,d=rad*(.93-j/33);
            const u=Math.cos(a0)*d,v=Math.sin(a0)*d*.58;
            const t=j<7?1:j<17?2:3;
            const r=(.2+rand()*.28)*rad;
            oval(a+u,top+v-r*.33,r,r*.78,col[t],a0);
            for(let i=0;i<3;i++)oval(a+u+r*(rand()-.4),top+v-r*.68-rand()*r*.43,r*.46,r*.21,col[t+1],rand()*.72-.36);
        }
    }
    function flag(x,y,z=0,s=1,color='#9a2c1d'){
        const [a,b]=p(x,y,z);
        c.save();c.translate(a,b);c.scale(s,s);
        line([0,0],[0,-32],ink,1.74);line([.35,-1],[.35,-32],'#926235',.81);
        oval(0,-33,.99,1.55,gold,0,ink,.56);
        const arr=[[0,-30],[-5,-31],[-12,-29],[-18,-30],[-15,-24],[-19,-19],[-11,-18],[-5,-20],[0,-19]];
        path(arr,color,ink,.66);path(arr.slice(0,4),null,'#f4bd59',.78,false);
        path([[0,-20],[-6,-21],[-10,-19],[-16,-19]],null,'#ce8e39',.69,false);
        path([[-7,-28],[-3.8,-25],[-7,-22],[-10.1,-25]],'#e8ad45','#692f19',.58);
        c.restore();
    }
    return {p,rand,path,line,seg,rect,oval,grad,prism,shadow,lantern,roof,hall,tree,flag};
}
