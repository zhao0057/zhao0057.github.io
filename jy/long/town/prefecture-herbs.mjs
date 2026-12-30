import {makeCanvas,shade} from '../art/cast.mjs';

// 连城诀 1331–33: a single violet flower amid fallen roof tiles.
// The transparent margin leaves the stems crisp on an enlarged canvas.
export function flowerStones(){
    const w=132,h=94,foot=69;
    const img=makeCanvas(w*2,h*2),c=img.getContext('2d');
    c.scale(2,2);c.translate(w*.5,foot);c.lineCap='round';c.lineJoin='round';
    const mark=(d,ink,width=1)=>{
        c.lineWidth=width;c.strokeStyle=ink;c.stroke(new Path2D(d));
    };
    function area(d,fill,rim='#332b2c',width=1.4){
        const p=new Path2D(d);
        c.fillStyle=fill;c.fill(p);
        if(!rim)return;
        c.strokeStyle=rim;c.lineWidth=width;c.stroke(p);
    }
    // Paint only the two soft shadows in software. Keep the flower and
    // its hairline outlines on the same antialiased surface as before.
    const base=makeCanvas(w*2,80),b=base.getContext('2d',{willReadFrequently:true});
    b.setTransform(2,0,0,2,w,30);
    shade(b,0,4,61,18,.39,-.038);shade(b,-4,5,41,11,.31,-.16);
    c.drawImage(base,-w*.5,-15,w,40);
    for(const [x,y,tilt,scale]of [[-35,-5,-.38,.74],[-25,5,.23,1],[8,-1,-.13,.89],[31,1,-.57,.85]]){
        c.save();c.translate(x,y);c.rotate(tilt);c.scale(scale,scale);
        // Fractured half-round clay tiles with an exposed warm break.
        area('M-17 1 Q-8 -3 2 -10 L13 -9 16 -3 2 7 -12 7 Z','#414548');
        area('M-16 1 Q-7 -5 2 -10 L7 -9 -2 -2 0 2 -8 4 Z','#788482');
        area('M-16 1 L-8 4 -1 2 2 6 -6 9 -13 7 Z','#675645');
        mark('M-15 1 L-9 3 -2 1 M-10 -2 L1 -9','#c7b58b',1.18);
        mark('M3 2 L13 -6 M6 3 L14 -3','#565d5e',1.35);
        c.restore();
    }
    for(const [x,y,r]of [[-42,5,3.5],[-35,10,2.7],[-13,13,3.3],[19,12,2.6],[39,-8,2.5],[42,5,4.1],[30,7,3.6],[12,9,3]]){
        c.save();c.translate(x,y);c.scale(r,r);
        area('M-1 0 L-.6 -.9 0 -1 1 -.2 .8 .4 -.4 .6 Z','#84745d','#453c35',.37);
        mark('M-.65 -.58 L-.04 -.9 .55 -.5','#c3b491',.29);
        c.restore();
    }
    for(const [x,y,a,s]of [[-33,2,-.73,.57],[36,-3,.76,.67],[-30,-5,.05,.57],[-5,6,-.96,1.13],
        [0,6,-.46,.94],[-2,6,.98,1.09],[3,7,.48,.77],[5,6,1.37,.78],[-4,8,-1.48,.65]]){
        c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
        area('M0 0 Q-9 -7 -3 -20 Q6 -16 0 0 Z','#60794b','#2f422a',1.55);
        mark('M0 -2 Q-3 -8 -3 -17','#a9b768',1.16);
        c.restore();
    }
    mark('M-1 3 Q-8 -17 6 -39','#243d27',3.6);
    mark('M0 2 Q-6 -18 6 -39','#859e50',1.6);
    area('M1 -22 Q9 -33 22 -27 Q16 -18 1 -22 Z','#839a48','#314423');
    mark('M2 -22 Q11 -25 18 -27','#c5ca6f',1.1);
    area('M-2 -12 Q-14 -12 -20 -26 Q-6 -24 -2 -12 Z','#809848','#293d27');
    c.translate(7,-40);c.rotate(.18);c.scale(1,.82);
    for(let i=0;i<5;i++){
        c.save();c.rotate(i*2*Math.PI/5);
        area('M0 1 Q-9 -4 -6 -10 Q-4 -14 0 -11 Q6 -13 6 -7 Q6 -2 0 1 Z',
            ['#bd8edd','#aa6acc','#9956b8','#9255b7','#b982d2'][i],'#382745',1.55);
        mark('M-5 -8 Q-4 -12 -1 -10','#f2cffa',1.75);
        mark('M0 -2 L-1 -7 M1 -1 L3 -6','#773795',1.25);
        c.restore();
    }
    area('M-3 1 L-1 -3 3 -2 4 1 0 4 Z','#e9ae41','#713b36',1);
    mark('M-1 -1 L1 0','#fff2a0',2);
    return {img,w,h,foot};
}
