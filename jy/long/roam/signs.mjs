import {drawLocal} from '../art/locals.mjs';

// Abstract, local map marks. A trace can be a sound or an observation, so
// the sign is never a container or an item that could appear in inventory.
const signs={
    cup:'M-10 -4Q-9 3 -4 5H4Q9 3 10 -4ZM-7 8H7M-3 -10L-4 -7M3 -10L2 -7',
    desk:'M-10 -3H10V1H-10ZM-8 1V9M8 1V9M-8 4H8M-6 -6V-9H5V-6',
    censer:'M-7 -2H7Q11 5 4 6H-4Q-11 5 -7 -2ZM-7 -2L-10 -4V1M7 -2L10 -4V1M-4 6L-6 9M4 6L6 9M-3 -5Q0 -6 -2 -10M2 -5Q5 -7 3 -10',
    horse:'M-7 9Q0 6 -1 1L-3 -3L3 1L8 0L7 -4L2 -8L-3 -10V-6Q-8 -6 -10 -1L-6 -2L-9 3L-7 9L4 9Q0 6 1 3M3 -4L4 -4',
    hill:'M-11 6L-4 -7L1 1L5 -4L11 6ZM-7 -1L-4 0L-3 -2L0 0',
    house:'M-11 -2Q-5 -3 0 -9Q5 -3 11 -2ZM-8 -1V7H8V-1M-2 7V2H2V7M-10 8H10',
    plate:'M-10 3H10L6 7H-6ZM-8 0A4 4 0 0 1 0 0A4 4 0 0 1 8 0M-4 -5A4 4 0 0 1 4 -5',
    hand:'M-4 9L-10 -1Q-10 -5 -7 -3L-4 0L-6 -7Q-4 -10 -2 -7L0 -2L-1 -9Q1 -12 3 -8L4 -2L5 -7Q7 -8 8 -5L7 4L4 9Z',
    flower:'M0 -6C-6 -13 -11 -6 -6 -2C-15 -1 -10 7 -4 5C-4 12 4 12 4 5C10 7 15 -1 6 -2C11 -6 6 -13 0 -6ZM3 0A3 3 0 1 1 -3 0A3 3 0 1 1 3 0',
    flag:'M-6 10V-10M-5 -8Q1 -6 9 -8L5 -3L9 1Q1 4 -5 2',
    stele:'M-6 6V-6Q0 -12 6 -6V6M-2 -4V2M2 -4V2M-9 7H9',
    sound:'M-10 -1V2M-5 -6V6M0 -10V10M5 -6V6M10 -1V2',
    writing:'M-8 -8H8V8H-8ZM-3 -4V4M1 -4V1M5 -4V4',
    blade:'M-5 3L5 -8L10 -10L8 -5L-3 6ZM-8 1L-1 8M-5 5L-9 9',
    way:'M-8 9Q1 6 0 2T3 -5H8M5 -9L9 -5L5 -1M-10 -4H-5',
    health:'M-10 1H-6L-3 -5L0 6L4 -8L6 1H10',
    water:'M-10 -3Q-6 -7 -2 -3T8 -3M-10 3Q-6 -1 -2 3T8 3',
    look:'M-10 0Q0 -13 10 0Q0 13 -10 0ZM3 0A3 3 0 1 1 -3 0A3 3 0 1 1 3 0',
    done:'M-8 0L-3 6L8 -6',
    gate:'M-9 8V-8H4V-4M4 5V8H-9M-4 0H10L6 -4M10 0L6 4'
};
const paths=new Map();
export function signPath(key){return signs[key]||signs.look}
function stroke(c,k){
    if(!paths.has(k))paths.set(k,new Path2D(signs[k]));
    c.stroke(paths.get(k));
}
const tau=Math.PI*2;
export function sign(c,q,p,t,now,alpha,active){
    const done=q.done,gate=q.role==='gate';
    const a=active?.86:0;
    const r=Math.max(11,Math.min(18,t*.125))*(gate?1.13:done?.67:1);
    const h=r*((done?.58:1.5)+a*.12*Math.sin(now*3.6));
    const gilt=gate?'#ffdf9b':done?'#cee8d3':'#ffe197';
    c.save();
    c.translate(p.x,p.y);c.globalAlpha*=alpha*(done?.7:1);
    c.lineCap=c.lineJoin='round';
    c.beginPath();c.ellipse(0,1,r*.93,r*.32,0,0,tau);c.fillStyle='#18221964';c.fill();
    c.strokeStyle=gilt;c.lineWidth=1.65;
    if(!done){
        c.beginPath();c.moveTo(0,1);c.lineTo(0,-h);c.stroke();
    }
    c.translate(0,-h);c.scale(r/14,r/14);
    const bg=c.createLinearGradient(-10,-12,9,13);
    bg.addColorStop(0,gate?'#b15536':'#30524b');bg.addColorStop(1,gate?'#72251f':'#102522');
    c.beginPath();c.arc(0,0,14,0,tau);
    c.fillStyle=bg;c.fill();c.lineWidth=1.3;c.stroke();
    if(!done){
        c.lineWidth=1;
        c.beginPath();c.arc(0,0,16.4,-.9,.9);c.stroke();
        c.beginPath();c.arc(0,0,16.4,Math.PI-.9,Math.PI+.9);c.stroke();
    }
    c.lineWidth=2.05;
    stroke(c,gate?'gate':done?'done':q.symbol);
    c.restore();
}

// Patrol and escort figures carry no portrait or plot actor number.
export function inkFigure(c,p,t,q,guard,walking){
    drawLocal(c,p,q,walking?Math.floor(q.phase*3):0,t,1,guard);
}
