import {makeCanvas} from '../art/cast.mjs';
import {fade} from './finish.mjs';

// 安西车阵。《书剑恩仇录》上册 1227、1255、1259、1265 行。
// 车里是谁、包袱和经书的下落都留给原来的调查事件。
export function desertWagon(covered,variant=0){
    const w=292,h=218,foot=166,res=1.75;
    const img=makeCanvas(Math.ceil(w*res),Math.ceil(h*res));
    const c=img.getContext('2d',{willReadFrequently:true});
    c.scale(res,res);c.translate(w/2-(covered?15:0),foot);
    c.lineJoin=c.lineCap='round';
    const ink='#39251f',burnt='#623720',wood='#a05b31',rim='#dcaa63';
    const line=(path,col,width=1)=>{c.strokeStyle=col;c.lineWidth=width;c.stroke(new Path2D(path))};
    const shape=(path,fill,edge=ink,l=1.6)=>{
        const t=new Path2D(path);c.fillStyle=fill;c.fill(t);
        if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke(t)}
    };
    const circle=(x,y,r,fill,col,width=1)=>{
        c.beginPath();c.arc(x,y,r,0,Math.PI*2);
        if(fill){c.fillStyle=fill;c.fill()}
        if(col){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
    };
    const rail=(a,b,l=6)=>{
        const edge='M'+a.join(' ')+' L'+b.join(' ');
        line(edge,ink,l+2.4);line(edge,wood,l);
        c.save();c.translate(-.2,-l*.34);line(edge,rim,1);c.restore();
    };
    function wheel(x,y,shade){
        c.save();c.translate(x,y);c.transform(.87,.408,0,1,0,0);
        circle(4,-4,26,null,ink,7);circle(3.2,-3.2,26,null,burnt,5.4);
        circle(0,0,25,null,ink,6);
        for(let j=0;j<7;j++){
            c.rotate(Math.PI/7);
            line('M0 -24V24',ink,3.6);line('M0 -24V24',wood,2);
            line('M-.66 -22V22',rim,.6);
        }
        circle(0,0,25,null,'#97532d',3.7);circle(0,0,26.4,null,rim,.8);
        circle(0,0,28.1,null,'#352c2b',2.5);circle(0,0,28.8,null,'#a27d64',.6);
        circle(0,0,7,wood,ink,1.3);circle(-3,2,5,burnt,ink);
        circle(-4,2,4,'#c09054',ink);circle(-4,2,1.6,'#5a3832');
        if(shade)circle(0,0,29,'#321f234c');
        c.restore();
    }
    if(!covered){
        c.scale(variant===1?-.79:.78,.78);
    }
    c.save();c.translate(4,5);c.rotate(.34);c.scale(1,.44);
    const shadow=c.createRadialGradient(0,0,22,0,0,89);
    shadow.addColorStop(0,'#321a13b3');shadow.addColorStop(.54,'#321a1380');shadow.addColorStop(1,'#45261900');
    circle(0,0,90,shadow);c.restore();
    wheel(27,-42,true);
    rail([45,-35],[137,8]);rail([0,-12],[93,32]);
    for(const [x,y]of [[130,5],[86,29]]){
        c.save();c.translate(x,y);for(let j=0;j<3;j++){line('M1 -3L-1 2',ink,2.5);line('M1 -3L-1 2','#c89d5c',1.6);c.translate(2.4,1.18)}c.restore();
    }
    shape('M-81 -49L-15 -81 80 -34 13 -2Z','#b9854e');
    shape('M-81 -49L13 -2V10L-81 -36Z',fade(c,-10,-4,-10,10,wood,burnt));
    shape('M13 -2L80 -34V-22L13 10Z','#70442b');
    line('M-79 -47L13 0 79 -32 M-77 -41L11 3',rim,1.45);
    if(covered){
        shape('M-75 -99L17 -53V-5L-75 -51Z',fade(c,-56,-79,-69,-55,'#643523','#b36a37'));
        shape('M17 -54L75 -85V-35L17 -5Z','#291d22');
        line('M-71 -86L12 -45 M-71 -69L12 -28 M-71 -61L12 -20','#452719',1.6);
        for(let j=0;j<4;j++){
            c.save();c.translate(-71+j*28,-96+j*14);
            rail([0,0],[0,46],4);
            for(const v of [9,36,44])circle(.26,v,1.32,'#e2b468','#45261e',.8);
            c.restore();
        }
        // A bent bamboo hoop and tensioned cloth, with a dark second layer.
        shape('M-79 -88C-78 -114 -67 -132 -49 -134Q-37 -137 -16 -128L79 -82Q35 -94 14 -43Z',
              fade(c,-23,-121,-49,-72,'#f1d9a3','#cda967','#b18a57','#98734b'));
        for(let i=0;i<4;i++){
            c.save();c.translate(i*30,i*14.76);
            const edge='M-78 -89C-77 -115 -65 -134 -47 -134Q-32 -134 -17 -127';
            line(edge,'#805938',4.35);line(edge,'#edcc8a',1.75);c.restore()
        }
        shape('M-81 -94Q-71 -87 -54 -81Q-38 -70 -22 -65Q-3 -56 16 -47L15 -39L-10 -49 -17 -54Q-25 -55 -47 -68L-53 -73Q-68 -76 -82 -85Z','#86613c');
        line('M-80 -90L15 -43','#ebc57f',2.25);
        shape('M14 -41Q13 -86 44 -90Q73 -92 80 -74L78 -32 15 -3Z','#251d21');
        shape('M18 -42Q18 -80 47 -85Q67 -87 75 -73L75 -34 17 -5Z',fade(c,16,-50,68,-29,'#45686a','#263e43','#112b30'));
        for(const x of [23,33,53,62,71]){
            const y=1-.49*x;
            const path='M'+x+' '+(y-48)+' q-4 15 1 44';
            line(path,'#132930',3.4);line(path,'#68817a',1.25);
        }
        shape('M17 -42Q15 -82 42 -88Q72 -92 78 -73L75 -62Q55 -67 38 -45Q30 -38 18 -37Z',
              fade(c,33,-82,42,-50,'#dcbc80','#b28c52','#a67942'));
        line('M20 -43Q39 -56 48 -62Q64 -73 76 -68','#efd097',1.8);
        line('M19 -12L74 -39','#bb894c',2.4);
        line('M16 -4L14 -43Q13 -87 44 -90Q73 -92 80 -74L78 -33',ink,5);
        line('M16 -5L14 -43Q13 -87 44 -90Q73 -92 80 -74L78 -33','#bf8741',2);
        line('M45 -58L47 -30 M46 -53L43 -39',ink,1.7);
        circle(45,-57,2.6,'#d4a457',ink);
        for(const x of [18,76])circle(x,-x*.5,1.3,rim);
    }else{
        for(let j=0;j<3;j++){
            c.save();c.translate(j*27,j*13);
            const a=variant?'#846043':'#446366',b=variant?'#d5aa70':'#93a4a0';
            shape('M-71 -71L-19 -97 3 -86V-57L-49 -31 -71 -42Z',a);
            shape('M-71 -71L-19 -97 3 -86 -49 -60Z',b);
            line('M-49 -60V-32 M-61 -73L-41 -63V-36',ink,2.5);
            line('M-61 -74L-41 -64V-37',rim,1.4);
            c.restore();
        }
        rail([-78,-57],[12,-12]);rail([12,-12],[75,-43],4);
    }
    wheel(-36,-9,false);
    return {img,w,h,foot};
}

