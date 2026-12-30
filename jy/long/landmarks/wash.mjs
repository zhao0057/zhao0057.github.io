// One 280 × 222 local sheet rendered on entering the camera, then cached
// by posts. Staffage and ground contacts use the same 2:1 pitch as the map.
export function brush(c){
    const ink='#44342c';
    function shape(d,fill,line=ink,w=1.6){
        const p=new Path2D(d);
        if(fill){c.fillStyle=fill;c.fill(p)}
        if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
    }
    const wash=(d,fill)=>shape(d,fill,null);
    const pen=(d,line=ink,w=1.04)=>shape(d,null,line,w);
    function oval(x,y,a,b,paint,border,w=1){
        c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=paint;c.fill();
        if(border){c.lineWidth=w;c.strokeStyle=border;c.stroke()}
    }
    function blend(x,y,u,v,...colors){
        const g=c.createLinearGradient(x,y,u,v);
        colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
    }
    function shade(x,y,a,b,color){
        c.save();c.translate(x,y);c.scale(a,b);
        const g=c.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,color);g.addColorStop(.58,color.slice(0,7)+'59');g.addColorStop(1,color.slice(0,7)+'00');
        oval(0,0,1,1,g);c.restore();
    }
    function at(x,y,s,fn,args=[],flip=false){
        c.save();c.translate(x,y);c.scale(flip?-s:s,s);fn(...args);c.restore()
    }
    // A stable local hash prevents the boughs and stones changing at zoom.
    const rand=n=>Math.sin(n*379.317+6.4)**2;
    return {c,shape,wash,pen,oval,blend,shade,at,rand};
}

export function shale(b,x,y,size,snow=false,hue){
    const {c,at,shape,wash,pen,oval,rand}=b;
    const [edge,dark,middle,bright,top]=hue||(snow?
        ['#3c5364','#43586b','#6c8697','#9dafb8','#dce8e5']:
        ['#5c513c','#554e40','#81795c','#aa9d74','#d9c498']);
    at(x,y,size,()=>{
        c.scale((x+y)%3?1:-.91,.73+.42*rand(x+y));
        oval(1,0,12,3,'#2d2f255e');
        shape('M-11 -2 -9 -8 -4 -12 4 -13 9 -10 11 -5 8 -1 2 1 -6 1Z',dark,edge,1.4);
        wash('M-10 -2 -9 -8 -4 -12 4 -12 9 -9 4 -3 0 0 -7 0Z',middle);
        wash('M-10 -4 -8 -8 -4 -12 4 -12 6 -10 1 -8 -1 -5 -5 -7Z',bright);
        if(snow){
            shape('M-11 -5 -10 -9 -6 -13 3 -15 9 -12 9 -10 5 -8 1 -8 -2 -5 -5 -6Z','#c7d9e4',edge,1.06);
            wash('M-10 -7 -8 -11 -4 -13 3 -14 7 -12 1 -10 -1 -8 -4 -9Z','#f6f9fc');
        }else pen('M-7 -9 -4 -11 1 -11',top,1.4);
    });
}

export function trail(b,x,y,u,v,frost=false){
    const {pen,rand,oval}=b;
    const curve='M'+x+' '+y+' C'+(x+19)+' '+(y+12)+' '+(u-31)+' '+(v-4)+' '+u+' '+v;
    pen(curve,frost?'#415b7048':'#59463855',13);
    pen(curve,frost?'#deecf5ac':'#dcc1939e',10);
    for(let i=1;i<19;++i){
        const t=i/19,side=i%2?1:-1,dx=side*rand(i)*5;
        const a=x+(u-x)*t-dx*.7,m=y+(v-y)*t+dx;
        oval(a,m,.7+rand(i+15)*2,.7,frost?'#496e8c9d':'#64422f83');
        if(i%3)oval(a-.4,m-.7,1.3,.55,frost?'#fff':'#f8dba9ae');
    }
}
