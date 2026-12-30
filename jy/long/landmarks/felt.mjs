// A felt shelter, anchored on the ground. The doorway opens onto +column.
// The stretched hide, bindings and smoke ring share one projected ellipse.
export function felt(c,variant='steppe'){
    const ink='#302423',cord='#745139',bronze='#d5a35a';
    const [band,hem,sheen]=variant==='west'?['#963f28','#613025','#edaa5c']:
        variant==='camp'?['#692728','#461a21','#ce8653']:['#235457','#20353e','#96b7a6'];
    const path=(pts,fill,stroke=ink,w=1.52)=>{
        c.beginPath();for(const p of pts)c.lineTo(...p);
        if(fill){c.closePath();c.fillStyle=fill;c.fill()}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
    };
    const oval=(x,y,a,b,fill,col=ink,w=1.2)=>{
        c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
        if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    };
    const light=colors=>{
        const g=c.createLinearGradient(-56,-35,44,-68);
        colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
    };
    const P=(a,h,r=61)=>[Math.cos(a)*r,Math.sin(a)*r*.475-h];
    const arc=(z,r=61,a=0,b=Math.PI)=>Array.from({length:43},(_,j)=>P(a+j*(b-a)/42,z,r));
    const edge=(z,h,r,col,light)=>{
        path([...arc(z,r),...arc(z+h,r,Math.PI,0)],col,hem,1.4);
        path(arc(z+h-1.2,r),null,light,1);
    };
    c.save();c.lineJoin='round';c.lineCap='round';
    oval(-6,1,74,32,'#21180e4f',null);
    oval(0,1,63,29,'#271b14a9',null);
    const felt=light(['#827056','#b7a180','#e7cea2','#fff1c9','#e9c899']);
    path([...arc(0,62),...arc(41,58,Math.PI,0)],felt,ink,2);
    for(let j=1;j<17;j++){
        const a=j*Math.PI/17;
        path([P(a,1,61),P(a-.024,22,60),P(a,39,58)],null,'#75462d70',1.04);
        path([P(a+.025,2,61),P(a+.012,24,60),P(a+.03,39,58)],null,'#fff2c346',1.24);
    }
    edge(0,5,62,band,sheen);edge(16,3,60,hem,bronze);edge(32,7,59,band,sheen);
    for(let j=1;j<20;j++){
        const a=j*Math.PI/20;
        path([P(a-.055,35,59),P(a,38,59),P(a+.055,35,59),P(a,33,59)],sheen,null);
    }
    const ridge=variant==='camp'?83:74;
    const top=light(['#9d8a74','#c9b48e','#ead9b2','#fff6d4','#f5dfb2']);
    path([...arc(41,61),...arc(ridge,15,Math.PI*2,Math.PI)],top,ink,2.1);
    for(let a=0;a<Math.PI+.01;a+=Math.PI/10){
        path([P(a,ridge,14),P(a-.016,ridge-15,36),P(a,41,61)],null,cord,1.21);
        path([P(a+.023,ridge,14),P(a+.023,ridge-15,36),P(a+.023,41,61)],null,'#fff6d3d0',1.14);
    }
    edge(37,5,61,band,sheen);
    edge(ridge-6,6,17,band,bronze);
    oval(0,-ridge,16,7,'#ead7b1',ink,1.8);oval(0,-ridge,12,5,'#463533',cord,1.4);
    for(const j of [-7,-2,3,8])path([[j-1,-ridge-4],[j+2,-ridge+4]],null,bronze,1.5);
    for(const a of [3.07,2.33,1.53,.15]){
        const b=P(a,-1,82);
        path([P(a,38,60),b],null,ink,1.8);
        path([P(a,39,61),[b[0],b[1]-1]],null,bronze,.85);
        path([[b[0]+.5,b[1]+.5],[b[0]+1,b[1]-6]],null,ink,3);
    }
    const d=(w,h)=>[40+w,20-w*.5-h];
    for(const [z,w,t]of [[0,19,'#a0562c'],[1,16,'#e2bc79'],[1,14,band],[1,11,'#211b18']])
        path([d(-w,z),d(w,z),d(w,42-19+w),d(-w,42-19+w)],t,ink,1.31);
    path([d(-13,39),d(-2,38),d(-9,22),d(-11,10),d(-14,4)],'#e3c79f',cord,1.5);
    path([d(3,37),d(14,39),d(15,4),d(7,19)],'#c99868',cord,1.35);
    path([d(-20,41),d(19,41),d(19,37),d(-20,37)],band,ink,1.5);
    path([d(-13,0),d(13,0),[68,21],[42,34]],band,ink,1.35);
    path([[40,31],[64,19]],null,'#e0ae70',2.3);
    c.restore();
}
