// Anonymous supporting cast. Front views use the game's hand-painted heads;
// every body, sleeve, hand, boot and weapon is articulated in its own space.
// Optics for named actors, battlefield shadows and opacity belong to tableau.
import {image,standing} from '../art/cast.mjs';
import rects from '../art/rects.mjs';

const pictures=new Map(),pending=new Map(),poses=new Map();
function preload(sheet){
    if(pictures.has(sheet))return;
    if(pending.has(sheet))return pending.get(sheet);
    const request=new Promise((yes,no)=>{
        const src=typeof sheet==='number'?standing(sheet):new URL('./extras/'+sheet+'.webp',import.meta.url).href;
        const pic=new Image();
        pic.decoding='async';pic.onload=()=>{pictures.set(sheet,pic);poses.clear();yes()};
        pic.onerror=()=>no(new Error('Missing battle extras '+src));pic.src=src;
    }).finally(()=>pending.delete(sheet));
    pending.set(sheet,request);return request;
}
const military=['soldier','guard','armour','archer'];
// Reuse the same loader and retry policy for the illustrations around the field.
export const prepareScenery=names=>Promise.all(names.map(preload));
export const scenery=name=>pictures.get(name);
const pack=o=>o.young||o.kind==='monk'||o.kind==='elder'||(o.kind==='lady'&&o.old)
    ?'wayfarers':military.includes(o.kind)?'company':null;
export async function prepareExtras(kinds=[],plans=null){
    const wanted=Array.isArray(plans)&&plans.length?plans.map(o=>{const r=fit(o);return r.sheet??r.face}):
        kinds.length?kinds.flatMap(kind=>[pack({kind}),'wayfarers',...(headmates[kind]||[])]):
        ['company','wayfarers',...Object.values(headmates).flat()];
    await Promise.all([...new Set(wanted)].filter(Boolean).map(preload));
}

const line='#371f1b',hair='#2b2324',gilt='#dda853',light='#ffdfa1',
      skin='#efb882',cheek='#b56844',steel='#becdda';
const pigment={
    soldier:[['#83402c','#3e3c3b','#bd904a','#d76230'],['#404e5e','#43484a','#d79d5d','#902e22'],
             ['#9d482f','#563932','#cc9b66','#f1c475'],['#695a43','#693728','#e4b768','#a03520']],
    guard:  [['#1e3e4a','#2a2d32','#d6b887','#b33c25'],['#5e3631','#322f2d','#cb9e5e','#d68a3b'],
             ['#3e4354','#623c2f','#dcb771','#a93623'],['#2c4941','#383129','#be8d46','#ab4328']],
    armour: [['#4e5860','#3d3f44','#cfad6d','#98562a'],['#8c3930','#67422b','#d3a04d','#982920'],
             ['#325658','#3d464c','#d9b878','#d6a74f'],['#714c39','#464044','#c9954e','#913c26']],
    archer: [['#48644b','#41332c','#d49140','#9e4b2e'],['#7f4025','#513520','#e5b160','#c5995c'],
             ['#33496a','#473734','#e4cd95','#773627'],['#8f633b','#4d362b','#dcb66e','#57302a']],
    fighter:[['#7b4933','#4a3834','#d5af7c','#a13923'],['#35514a','#393532','#dbb35a','#ab6643'],
             ['#704037','#4e3c32','#f2d7a0','#c39044'],['#4c5366','#3f3932','#a8c7be','#7e4129']],
    swordsman:[['#3c496a','#48342c','#dbc48a','#be8453'],['#b16e32','#422b2f','#e4c370','#904133'],
               ['#877354','#413333','#d8d1ab','#8f4535'],['#38565b','#41372c','#e9bd71','#ad492a']],
    monk:   [['#be812f','#584537','#e9c074','#804333'],['#74725f','#474037','#c8b598','#7f4b33'],
             ['#81684b','#5c4131','#ebc168','#79412d'],['#ae6727','#563423','#ffd078','#63291c']],
    tibet:  [['#8a2923','#4e2924','#e7ac3c','#dd8339'],['#bd7332','#693325','#edb649','#892d23'],
             ['#732323','#593130','#efac4d','#e19b2d'],['#a64228','#502e28','#f3c756','#e7a439']],
    elder:  [['#663e43','#362d2e','#d2a664','#573832'],['#45615b','#47372e','#d0b67c','#764526'],
             ['#664e3d','#3e2a25','#d7b16a','#814332'],['#41405b','#473c3c','#c0aaa6','#784235'],
             ['#58596c','#493635','#d2ae6e','#783733']],
    lady:   [['#815059','#58343f','#e8c284','#564453'],['#5f867c','#324343','#fff1c4','#994038'],
             ['#5b4a64','#483340','#e5baba','#934142'],['#75613d','#443234','#e8d6a4','#718058']],
    youth:  [['#753133','#41272c','#daab6f','#bb6933']]
};
const headmates={fighter:[94,79,85,82,80,78,86],swordsman:[81,78,84,86,90,82,85],lady:[77,89,77,89]};
const weapons=['sword','sabre','staff','bow','palm','fan'];
const defaults={fighter:'palm',swordsman:'sword',lady:'sword',elder:'palm',soldier:'sabre',guard:'sabre',armour:'sabre',archer:'bow',monk:'staff'};
function fit(o){
    const kind=Object.hasOwn(defaults,o.kind)?o.kind:'fighter',v=(o.variant>>>0)%7;
    const m=military.indexOf(kind),old=!!o.old||kind==='elder',young=!!o.young;
    const lama=kind==='monk'&&!!o.tibet;
    const type=young?'youth':lama?'tibet':kind,choices=pigment[type];
    const [coat,leather,edge,tie]=choices[v%choices.length];
    const weapon=weapons.includes(o.weapon)?o.weapon:defaults[kind];
    const sheet=pack({...o,kind}),face=young?7:kind==='elder'?v%5:kind==='monk'?(lama?12:8)+(old?3:v%4)
        :kind==='lady'&&old?5:m>=0?m*4+v%4:headmates[kind]?.[v%headmates[kind].length]??79;
    const plate=!young&&(kind==='soldier'||kind==='armour'||(kind==='archer'&&v%2)||kind==='guard'&&v%4===2);
    return {kind,v,old,young,lama,m,type,weapon,sheet,face,plate,coat,leather,edge,tie,
        skirt:kind==='elder'||kind==='lady'||kind==='monk'||kind==='swordsman'||young,
        cord:kind==='monk',fur:kind==='armour'||kind==='archer',iron:!!o.iron,
        wide:young?.91:kind==='lady'?.92:plate?1.06:1};
}
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const blend=(a,b,t)=>a+(b-a)*t;
const cache=new Map();
function tone(a,b,t){
    const key=a+b+t;if(cache.has(key))return cache.get(key);
    let s='#';
    for(let k=1;k<7;k+=2)s+=Math.round(blend(parseInt(a.slice(k,k+2),16),parseInt(b.slice(k,k+2),16),t)).toString(16).padStart(2,'0');
    cache.set(key,s);return s;
}
const dark=(a,t=.31)=>tone(a,'#271924',t),lit=(a,t=.33)=>tone(a,'#fff0be',t);
const paths=new Map();
function brush(c){
    function paint(p,fill,stroke=line,w=.38){
        let q;
        if(typeof p==='string'){
            if(!paths.has(p))paths.set(p,new Path2D(p));
            q=paths.get(p);
        }else{
            q=new Path2D();q.moveTo(p[0],p[1]);
            for(let j=2;j<p.length;j+=2)q.lineTo(p[j],p[j+1]);
            if(fill)q.closePath();
        }
        if(fill){c.fillStyle=fill;c.fill(q)}
        if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(q)}
    }
    function dot(x,y,w,h,fill,stroke=line,n=.29){
        c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);
        if(fill){c.fillStyle=fill;c.fill()}
        if(stroke){c.lineWidth=n;c.strokeStyle=stroke;c.stroke()}
    }
    function at(x,y,r=0,w=1,h=1){c.save();c.translate(x,y);if(r)c.rotate(r);if(w!==1||h!==1)c.scale(w,h)}
    const stroke=(p,col,w=.29)=>paint(p,null,col,w);
    const bone=(a,b,h=1)=>at(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]),Math.hypot(b[1]-a[1],b[0]-a[0])/6,h);
    return {c,p:paint,dot,l:stroke,at,bone,end:()=>c.restore()};
}


const sin=Math.sin,cos=Math.cos,pi=Math.PI;
const smooth=t=>t*t*(3-2*t);
const pulse=(p,b,m,e)=>smooth(clamp((p-b)/(m-b)))*smooth(clamp((e-p)/(e-m)));
const add=(a,x,y)=>[a[0]+x,a[1]+y];
function elbow(a,b,side,weight=.47){
    const x=b[0]-a[0],y=b[1]-a[1],len=Math.max(.05,Math.hypot(x,y));
    const h=Math.sqrt(Math.max(.65,31-len*len*.25))*side;
    return [a[0]+x*weight-y/len*h,a[1]+y*weight+x/len*h];
}
function bones(r,pose,phase,rear){
    const bow=r.weapon==='bow',staff=r.weapon==='staff',fan=r.weapon==='fan';
    const walk=pose==='walk',hit=pose==='hurt',cut=pose==='attack';
    const q=cut?phase:0;
    const strike=pulse(q,.28,.62,1),wind=pulse(q,0,.27,.49),follow=pulse(q,.51,.78,1);
    const back=hit?pulse(phase,0,.31,1):0;
    const draw=bow?pulse(q,0,.48,.63):0;
    const walkAngle=walk?(phase+.015)*pi*2:0;
    const forward=sin(walkAngle),up=walk?cos(walkAngle):0;
    const weight=(r.v%3-1)*.52;
    const lunge=bow?.23:1;
    const slide=(3.54*strike+.84*follow-1.72*wind)*lunge-2.58*back;
    const waist=[slide+forward*.4, -16.22+.36*weight+1.45*strike+1.01*wind+.72*back-1.18*Math.abs(up)];
    const bend=1.14+.47*weight+(2.64*strike+.82*follow-2*wind)*lunge-3.9*back+(walk?.95:0);
    const neck=add(waist,bend,-10.84+Math.abs(bend)*.22);
    const tilt=Math.atan2(bend,waist[1]-neck[1]);
    const hip=rear?-1:1;
    const spread=walk?0:5.45+weight;
    const toe=walk?forward*6.3:spread+4.35*strike+1.6*wind-1.2*back;
    const heel=walk?-forward*6.3:-spread-2.98*strike-2.3*wind;
    const lift=Math.max(up,0)*3.5+back*2.4,lower=Math.max(-up,0)*3.8+strike*.9;
    const lead=[toe+1,-2.56-hip*.83-lift],trail=[heel-1,-2.56+hip*.66-lower];
    const bones=[];
    for(const [foot,sign,h] of [[lead,1,lift],[trail,-1,lower]]){
        const root=add(waist,sign*1.44,.24);
        const knee=[blend(root[0],foot[0],.57)+1.4+1.2*Math.sign(sign)+h*.72,
            blend(root[1],foot[1],.47)-.74-h*.36+strike*.73];
        bones.push({root,knee,foot,h,sign});
    }
    const near=add(neck,-3.5*r.wide,1.72),far=add(neck,3.42*r.wide,1.3);
    const reach=rear?-2.95:1.2;
    let hand=add(waist,1.6+weight+14.06*strike-8.5*wind-5*back-forward*6,
                        -5.18+weight+strike*reach-2.31*strike-6.57*wind+back*2.5+forward*1.3);
    let guard=add(waist,8+weight-6.2*strike+1.4*wind+forward*4.7,
                        -7.32-weight+4.12*strike+2.4*wind-3.6*back+forward*1.5);
    let angle=.53+weight*.28-2.56*wind-(rear?.98:.56)*strike+.38*follow+.66*back+forward*.15;
    if(staff){
        // The haft crosses the line of the shoulders below the jaw, including
        // the pre-strike recoil. Leaving the old pitch unchanged hid the eyes.
        hand=add(waist,.45+7.42*strike-3.91*wind-1.36*back-1.24*forward,-3.26-3.72*strike+1.12*wind+.35*back);
        const a=-.58+weight*.17+(rear?.41:.64)*strike-.03*wind-.22*back+.19*forward;
        angle=Math.max(a,-Math.atan2(Math.max(.22,hand[1]-neck[1]-.34),Math.max(.2,neck[0]+5.94-hand[0])));
        guard=add(hand,7.92*cos(angle),7.92*sin(angle));
    }else if(bow){
        guard=add(waist,11.1+2.31*draw+1.85*strike-1.34*back,-5.4-3.5*draw-2.52*strike+back*2);
        hand=add(waist,7.28-6.85*draw+1.86*strike-back*4,-5.27-2.98*draw-2.21*strike+back);
        angle=.09-.15*draw-.11*strike+.12*forward+back*.31;
    }else if(fan){
        hand=add(hand,1.6*(1-strike),1.7*(1-strike));
        angle-=.17+.13*strike;
    }
    return {waist,neck,bones,tilt,hand,guard,near,far,angle,phase,rear,pose,wind,back,
        strike,draw,forward,hood:tilt*.39-back*.17-wind*.11,
        elbow:elbow(near,hand,!bow&&wind>.55?-1:1),off:elbow(far,guard,1)};
}
function leg(g,r,b){
    const {bone,at,p,l,dot,end}=g,{root,knee,foot,h,sign}=b;
    const wrap=r.cord||(r.kind==='fighter'&&r.v%2),cloth=dark(r.leather,sign>0?.33:.12);
    const sole=wrap?'#473831':'#553427',boot=wrap?'#d7b589':'#77472d';
    bone(knee,foot);
    p('M-1 -2.1Q2-2.4 6.3-1.58L6.7 1.6Q3 2.1-.5 2.08Z',boot);
    p('M0 .36L4.83 .2L6.5 1.44L.4 1.93Z',dark(boot,.31),null);
    if(wrap){
        l('M1 -1.8L2.6 1.9M1.8-1.8L3.5 1.75M4-1.78L4.9 1.6M4.1 1.6L5.6-1.43','#8e7252',.28);
    }else{
        p('M1-2.16L1.85-2L2.1 2.17L.88 2.23Z','#b78654',line,.23);
        l('M1.24-1.86L1.49 1.77M4.28-1.4L5.46-.81',light,.19);
        l('M3.16 .29L4.72-.1L4 1.17','#372927',.23);
    }
    end();
    at(foot[0],foot[1],sign*h*-.043);
    p('M-1.83-.85L1.1-1Q2-.21 3.34-.06Q4.71 .56 4.54 1.64L3.88 2.39L-1.96 2.17Z',sole);
    p('M-1.92 1.35Q1.72 1.99 4.44 1.08L4.58 1.89Q2.39 2.9-1.92 2.21Z','#33201f',line,.27);
    l('M-1.55 1.78Q2.48 2.13 4.09 1.61',r.edge,.25);
    l('M.72-.48L.22 .19L1.62 .17M2.15 .42L3.23 .6','#ba8355',.29);
    end();
    bone(root,knee);
    p('M-.75-2.68Q2-3.12 5.77-2.52L7.17-1.55L6.9-.49L7.29 .53L6.18 1.97L4.48 2.02Q1.3 3.28-.7 2.65Z',cloth);
    p('M-.28-2.27L3.45-2L1.41-1.22L5.91-.64L3.51 .03L6.51 .61L5.4 1.5L.3 2.32Z',dark(cloth,.48),null);
    p('M2.2-2.52Q4-2.83 5.9-2.15L6.47-1.5L4.99-1.9L4.56-1.24Z',lit(cloth,.26),null);
    l('M5.5 1.11L6.24 .2M3.92-.55L5.75-1.12',lit(cloth,.2),.19);
    end();
}
function arm(g,r,root,elbow,hand,near){
    const {bone,p,l,dot,end}=g,base=near?r.coat:dark(r.coat,.19);
    const bracer=r.plate||r.m>=0,bare=r.lama||(!bracer&&!r.young&&r.v%4===0&&r.kind==='fighter');
    bone(root,elbow);
    p('M-1.65-1.58Q.5-2.85 5.9-2.21L6.8-1.19L6.3 1.76Q4.66 3.13 .28 2.55Q-1.98 2.16-1.65-1.58Z',bare?skin:base);
    p('M-.71 .21L2.08 .46L5.8-.41L4.16 .68L5.87 1.11L5.49 1.8L1.22 2.32Z',bare?cheek:dark(base,.37),null);
    if(!bare)l('M.88-2.06L3.03-1.73L2.52-1.34L4.11-1.36',lit(base),.3);
    if(r.plate){
        p('M-2-2.36Q.8-3.69 3.5-2.79L3.68 2.67Q1.66 3.58-1.99 2.15L-2.77-.51Z',r.leather);
        p('M2.96-2.93L3.63-2.74L3.68 2.74L2.78 2.93Z',r.edge,line,.18);
        l('M-1.4-2.35L-1.04 2.25M.52-2.72L.87 2.54',lit(r.leather,.26),.24);
        for(let j=0;j<3;j++)dot(1.83,(j-1)*1.67,.23,.23,light,null);
    }else if(bare){
        p('M-1.7-1.55L1.43-2.54L2.74-1.81L2.06 2.15L-.69 2.3Z',base);
        l('M1.45-2.24L1.11 2.22',r.edge,.48);
    }
    end();bone(elbow,hand);
    const cape=(r.skirt||r.cord)&&!bracer&&!bare;
    if(cape){
        p('M-1.21-1.56Q2-2.84 5.25-2.83L5.86 3.91Q2.45 4.13-.92 1.76Z',base);
        p('M-.18 1.33L3.71-.87L2.4 .75L5.3-.11L5.15 3.34L1.92 2.95Z',dark(base),null);
        p('M4.54-2.82L5.62-2.74L6.05 3.66L4.94 3.99Z',r.edge,line,.28);
        l('M1.76-1.95L2.83-1.45L3.81-2.26',lit(base),.21);
    }else{
        const fill=bracer?dark(r.leather,.11):bare?skin:r.leather;
        p('M-.97-1.64Q1.7-2.08 5.2-1.39L6.03 1.31L-.1 2L-1.3 .93Z',fill);
        p('M-.81 .34L3.2-.61L2.53 .32L4.91-.31L5.55 1.14L.48 1.77Z',bare?cheek:dark(fill,.37),null);
        for(const u of bracer?[.76,2.08,4.36]:[3.66,4.42])
            l([u,-1.47,u+.24,1.36],bracer?r.edge:'#edc087',.39);
        if(bracer)dot(3.21,-.35,.29,.29,light,null);
    }
    end();
}
function fist(g,x,y,tilt=0,open=false){
    const {at,p,l,end}=g;
    at(x,y,tilt);
    if(open){
        p('M-1-1L-.28-1.52L.36-.65L2.43-.87L2.69-.22L2.13 .87L.38 1.39L-1 1.07Z',skin,line,.31);
        l('M.09 .87L1.91 .36M.85-.15L2.25-.33',cheek,.22);
    }else{
        p('M-1.34-.68L-.28-1.6L.57-1.53L1.49-.54L1.29 .96L.26 1.39L-1.13 .95Z',skin,line,.34);
        l('M-1.12-.42L.28 .26L1.12-.16M.33 .55L.2 1.15',cheek,.25);
        l('M-.75-.87L-.12-1.13L.66-.88','#ffdda8',.33);
    }
    end();
}


function cloak(g,r,z){
    const {at,p,l,end}=g,[x,y]=z.neck;
    if(r.fur||r.plate&&r.v%2===1){
        at(x,y,z.tilt*.62+z.forward*.055);
        const fall=r.m===3?13.5:16.3;
        p([-1,-.4,-5,1,-6.2,7,-10.5-z.strike*3,fall,-6.6,fall-1,-5.8,fall+.32,-1,fall-2.5,3,10,4,1],dark(r.tie,.23));
        l([-4.75,3,-5.91,7.62,-8.82-z.strike*3,fall-1.1,-6.41,fall-2],r.edge,.44);
        p('M-4 1.71L-4.4 8.5L-7.9 12.4L-3.1 10.88L-5 14.5L-1 10.9L.4 3.2Z',dark(r.tie,.5),null);
        end();
    }
    if(r.kind==='lady'&&!r.old||r.kind==='swordsman'&&r.v%3===0||r.young){
        at(x-3,y-.14,-.08+z.forward*.16);
        if(r.young){
            l('M.2-2Q-1 3.4-3.93 6Q-5.24 8.92-5.02 11',hair,1.35);
            l('M-1 2L-2 2.49M-2.7 4.37L-3.62 4.38M-3.9 6.86L-4.8 7.1','#684c43',.42);
            l('M-5.73 10.86L-4.12 10.85',r.tie,.72);
        }else{
            p('M-1-3L-2.9-1.7C-3.25 2-6.3 6-7.44 7.25L-6.47 6.81Q-5.96 9-8.41 12.5L-5.05 10.4L-5.33 12.82Q.1 8.52 .41-1Z',hair);
            l('M-2.56-.27Q-3.42 4-6.37 6.43M-3.43 5.42L-4.75 9.49','#634942',.48);
            p('M-2.58-1.3Q-6-1.07-7.02 2.15L-5.88 1.32L-6.04 2.65L-1.15-.71Z',r.tie,line,.3);
        }
        end();
    }
    if(r.weapon==='bow'){
        at(x-3.3,y+2.5,-.38);
        for(let j=0;j<3;j++){
            at(j*1.1-1,-(j%2)*.9,(j-1)*.096);
            l([0,-6,0,4],line,.69);l([0,-6,0,4],r.edge,.29);
            p('M0-6.21L.44-7.02L.6-5.43L0-4.13L-.55-5.51L-.43-6.98Z',j%2?r.tie:'#ecdfc3',line,.25);
            end();
        }
        p('M-2-1L2.1-1L2.42 7.58L1.8 9L-1.98 9Z',r.leather);
        l('M-1.71.01L1.76.08M-1.56 6.7L1.96 6.93',r.edge,.61);end();
    }
}
function jacket(g,r,z){
    const {at,p,l,dot,end}=g,[wx,wy]=z.waist;
    at(wx,wy,z.forward*.058+z.tilt*.26,r.wide);
    const deep=r.skirt?10:r.plate?7.8:6.45;
    const f=deep+Math.abs(z.forward)*.44;
    p([-4.6,-.8,-6.2,2,-8.1-z.strike*1.65,f-.85,-3.92,f,-.84,f-.38,.68,3.43,2.71,f-.23,7.68,f-1.49,5.04,-.39],r.coat);
    p([-4.72,.5,-6.96,f-1.47,-3.27,f-1.22,.1,2.13,-1.44,f-2,-2.59,f-.33,-1.1,f-.57,1.03,2.8,-.3,.17],dark(r.coat,.37),null);
    p([1.1,2.9,3.04,f-.72,5.23,f-1.13,2.04,.38],lit(r.coat,.24),null);
    l([-7.11-z.strike*1.65,f-1.49,-4.11,f-.69,-1.68,f-.99,-.18,3.97],r.edge,.52);
    l([.67,1.57,3.13,f-.87,6.9,f-1.93],r.edge,.52);
    if(r.plate){
        for(const dir of [1,-1]){
            at(dir*3.16,0,-dir*.185);
            p('M-2 0L2.38 .12L2.24 6.33L-2.04 6.38Z',r.leather);
            l('M-1.56.36L-1.71 5.97L1.93 5.96L1.98.52',r.edge,.34);
            l('M-1.48 2L1.87 2M-1.54 4.12L1.82 4.08',line,.23);
            for(const d of [-.93,1])for(const v of [1.37,3.3,5.21])dot(d,v,.19,.19,r.edge,null);
            end();
        }
    }
    end();
    at(wx,wy,z.tilt,r.wide);
    const {coat,leather,edge,tie}=r;
    p('M-4.19.56L-4.48-3L-5.2-8.17L-3.74-10.15L-1.36-10.93L1.9-11L4.85-9.16L4.69-4.22L4.09.77Z',coat);
    p('M-4.42-8.17L-2.26-5.45L1.27-4.28L-1.52-3.2L2.98-3.11L-1.68-.34L-4.27-.58Z',dark(coat),null);
    p('M1.67-8.34L4.12-8.89L4.25-5.41L2.82-4.84L3.55-6.85L2.56-5.47Z',lit(coat,.32),null);
    if(r.plate){
        p('M-4.51-8.27L4.51-8.86L4.1-1.54L-4.42-1.14Z',leather);
        for(let y=-7.1;y<=-2;y+=1.76){
            l([-4.28,y,4.19,y-.33],line,.25);
            for(let x=-3.52;x<4.5;x+=1.74){
                l([x,y-.07,x-.03,y+1.56],dark(leather,.42),.22);
                dot(x+.38,y+.49,.18,.19,edge,null);
            }
        }
        l('M-4.11-8.11L-4.01-1.98M3.93-8.44L3.76-1.74',edge,.39);
        if(!z.rear)l('M-.83-8.46L.03-1.83',lit(leather,.38),.55);
    }else if(r.m===1||r.young||r.kind==='fighter'&&r.v%2){
        l('M1.59-10.19L1.12-1.04',dark(coat,.57),.53);
        if(!z.rear)for(const y of [-7.13,-5.3,-3.47]){
            l([-.11,y,2.51,y-.09],line,.62);l([.02,y-.14,2.4,y-.22],edge,.32);dot(1.13,y-.14,.28,.26,light,line,.19);
        }
    }else if(!z.rear){
        p('M-2.92-10.19L1.5-5.68L3.15-9.82L3.69-9.6L3.69-8.68L1.63-3.77L-3.99-8.98Z',r.cord?edge:'#f3dfb1',line,.31);
        p('M3.93-9.45L4.81-8.38L-1.61-1.4L-3.48-1.54Z',r.cord?tie:edge,line,.32);
        l('M2.62-6.81L-1.84-2.38',lit(edge,.37),.35);
    }
    if(r.cord&&!z.rear){
        for(let j=0;j<10;j++){
            const a=.1+j*Math.PI*.106,x=.28+3.46*cos(a),y=-9.58+4.21*sin(a);
            dot(x,y,.69,.71,'#75422c',line,.29);dot(x-.16,y-.28,.22,.18,'#e4ab68',null);
        }
    }
    p('M-4.74-1.92Q-.05-1.4 4.36-2.14L4.41-.24Q1 .83-4.72.19Z',tie);
    l('M-4.21-1.34Q.13-.97 3.99-1.62',lit(tie),.3);
    if(!z.rear){
        dot(.83,-.7,1.16,1.07,edge,line,.3);
        dot(.83,-.76,.59,.6,leather,line,.25);
        dot(.56,-1.13,.25,.2,light,null);
    }
    if(r.fur){
        p('M-5.66-6.98L-6.08-9.47L-4.87-9.56L-5.41-10.38L-3.48-11.01L-3.66-11.67L-1.24-11.46L2.08-12L4.01-10.96L4.7-11.17L5.88-9.35L5.21-9.41L5.53-7.66L3.88-8.33L4.08-7.54L2.29-8.01L1.43-7.17L-.95-8.24L-.39-7.36L-2.36-8.08L-2.23-7.44L-4.74-8.31Z','#c9a675',line,.31);
        l('M-4.76-8.63L-3.92-9.82L-3.28-8.82L-2.14-9.24M1.98-8.78L3.31-9.69L4.43-8.9',light,.41);
    }else if(!r.cord){
        p('M-3.62-10.67L-1.62-11.57L1.83-11.38L3.9-10.68L2.73-8.67L1.19-8.18L-3.42-9.15Z',r.m>=0?tie:coat);
        l('M-2.21-9.71L.95-8.73L2.66-9.77',r.m>=0?lit(tie):edge,.4);
    }
    end();
}


function armament(g,r,z){
    if(r.weapon==='palm')return;
    const {p,l,dot,at,end}=g;
    if(r.weapon==='bow'){
        const [x,y]=z.guard;
        const dx=z.hand[0]-x,dy=z.hand[1]-y;
        const a=dx*cos(z.angle)+dy*sin(z.angle),b=dy*cos(z.angle)-dx*sin(z.angle);
        at(x,y,z.angle);
        const bow='M-2.76-11.37L-1.97-9.68Q1.41-8.36.63-4.21Q-.01-2.56 0-.23Q-.12 2.55.54 4.04Q1.37 7.22-1.92 9.44L-2.7 10.76';
        l(bow,line,1.23);l(bow,'#b07534',.68);l(bow,'#eed18a',.2);
        l('M-.06-1.44L-.08 1.48',hair,1.24);
        l([-2.55,-11.18,a,b,-2.54,10.76],line,.68);
        l([-2.45,-11.18,a+.15,b,-2.44,10.74],'#ffedb4',.28);
        if(z.pose!=='attack'||z.phase<.53||z.phase>.91){
            const tip=a+18.7;
            l([a,b,tip,b-.13],line,.68);l([a,b-.09,tip,b-.27],'#deae68',.31);
            p([tip+1.7,b-.1,tip-1.25,b-1.19,tip-.79,b-.24,tip-1.26,b+.9],steel,line,.27);
            p([a-.6,b-.71,a+2,b-.69,a+2.98,b,a+1,b+.61,a-.41,b+.68,a,b],r.tie,line,.24);
        }
        for(const j of [-1,1])dot(-2.57,j*10.96,.46,.46,gilt,line,.24);
        end();return;
    }
    at(z.hand[0],z.hand[1],z.angle);
    if(r.weapon==='fan'){
        const span=.91-z.wind*.65+z.strike*.21;
        const open=r.old?'#cba95e':'#f3d89d';
        for(let j=0;j<10;j++){
            const a=span*(-1+j*.2),b=span*(-.8+j*.2);
            p([3.27*cos(a),3.27*sin(a),10.6*cos(a),10.6*sin(a),10.6*cos(b),10.6*sin(b),3.27*cos(b),3.27*sin(b)],
                j%2?open:dark(open,.13),line,.18);
            l([-.42,0,9.1*cos(a),9.1*sin(a)],'#875231',.26);
            l([9.61*cos(a),9.61*sin(a),9.61*cos(b),9.61*sin(b)],'#752a24',.39);
        }
        for(const j of [-1,1]){
            l([-.58,0,10.89*cos(span),10.89*sin(j*span)],line,.8);
            l([-.54,0,10.83*cos(span),10.83*sin(j*span)],gilt,.27);
        }
        dot(-.57,0,.74,.74,gilt);
    }else if(r.weapon==='staff'){
        if(r.iron){
            l([-9.35,0,21.42,0],line,1.96);l([-9.2,0,21.31,0],'#53616c',1.21);
            l([-9.1,-.28,21.2,-.28],'#e0e5e4',.23);
            for(const x of [-8.85,-7.97,19.92,20.83])l([x,-.66,x,.66],steel,.42);
            end();return;
        }
        l([-9.35,0,21.42,0],line,1.73);l([-9.22,0,21.3,0],'#865532',1.07);l([-9.1,-.21,21.2,-.21],'#e8b375',.29);
        for(const x of [-8.76,-8.09,19.98,20.72])l([x,-.61,x,.63],gilt,.41);
        if(r.m>=0&&!r.young){
            p([20.87,0,21.7,-1.22,26.72,0,21.72,1.24],steel,line,.3);
            p([21.05,0,26.15,0,21.8,1.05],'#83939d',null);
            p([20.56,.18,18.23,2.09,17.66,1.92,15.11,2.13,17.89,.54],r.tie,line,.23);
        }
    }else{
        const sword=r.weapon==='sword';
        l([-3.11,0,3.01,0],line,1.52);l([-3.11,0,3.01,0],'#86512c',.88);
        if(sword){
            p('M1.74-1.09L17.35-.89L21 0L17.35.84L1.74 1.05Z','#d5dfe5',line,.31);
            p('M2.08-.03L20.12 0L17.36.62L2.08.82Z','#8395a3',null);
            l('M3.1-.66L17.45-.5','#fff3d1',.24);
            p('M1.28-2.28L2.05-2.49L2.93-1.31L2.91.92L2.14 2.56L1.35 2.24L1.66 1.01L1.63-1.23Z',gilt,line,.31);
            l('M2.01-1.87L2.47-1.04L2.49.47',light,.32);
        }else{
            p('M1.81-.64Q11.59-.28 16.74-2.21L20.21-4.56Q18.29-.48 15.03.68Q11.26 1.97 2.14 1.42Z',steel,line,.31);
            p('M2.55-.37Q12.04-.12 17.62-2.4L15.87-.64Q10.5 1.51 2.68 1.04Z','#84939a',null);
            l('M3.13 1.12Q15.13 1.93 18.19-1.74','#ffeed1',.37);
            dot(2.17,.13,.81,2.15,gilt);
        }
        dot(-3.32,0,.71,.87,gilt);
        l('M-2.42-.45L-1.94.46M-1.77-.45L-1.42.46',light,.19);
    }
    end();
}


// The 16 component cells were checked individually against the source atlas.
// A few beard tips hang below one quarter of the sheet. The horizontal row
// cuts therefore follow the transparent gutters rather than quarter pixels.
const heads={
    company:{
       rows:[0,315,631,952,1254],
       chin:[302,303,302,303,614,610,613,613,932,928,930,931,1236,1236,1236,1236],
       x:[183,481,797,1106,158,479,778,1098,162,472,792,1100,166,466,779,1098]
    },
    wayfarers:{
       rows:[0,328,645,950,1254],
       chin:[296,301,295,296,606,610,612,609,911,908,906,904,1222,1213,1222,1212],
       x:[163,471,794,1102,174,481,792,1096,163,472,781,1092,157,465,779,1089]
    }
};
// Crop coordinates are relative to the 510-pixel export of the existing
// anonymous standees. These use no plot character or historical portrait.
const local={
  77:[27,0,174,129,108],78:[13,0,168,128,101],79:[3,0,156,122,86],
  80:[2,0,186,124,117],81:[23,0,181,116,115],82:[36,0,178,115,119],
  84:[70,0,180,127,119],85:[0,0,172,108,117],86:[5,0,181,117,91],
  89:[19,0,171,127,109],90:[44,0,203,127,131],94:[49,0,198,124,133]
};
function front(g,r){
    const {c}=g;
    if(r.sheet){
        const sheet=pictures.get(r.sheet);
        if(!sheet)return false;
        const {rows,chin,x}=heads[r.sheet],id=r.face,i=id>>2;
        const y=rows[i],height=rows[i+1]-y,left=(id%4)*313.5;
        const scale=r.kind==='monk'?.0401:r.young?.0415:r.sheet==='wayfarers'?.0396:.0398;
        const z=sheet.naturalWidth/1254;
        c.drawImage(sheet,left*z,y*z,313.5*z,height*z,
            (left-x[id])*scale,(y-chin[id])*scale+.48,313.5*scale,height*scale);
        return true;
    }
    const full=pictures.get(r.face),atlas=full||image('cast'),head=local[r.face];
    const d=full?[0,0,full.naturalWidth,full.naturalHeight]:rects['s'+r.face];
    if(!atlas||!head||!d)return false;
    const [x,y,w,h]=d,[left,top,right,bottom,pivot]=head;
    const unit=11.24/(bottom-top),wide=510*w/h;
    const a=(left-pivot)*unit,b=(right-pivot)*unit;
    c.save();
    c.beginPath();c.moveTo(a,-11.4);c.lineTo(b,-11.4);c.lineTo(b,-2.2);c.lineTo(b-.88,.06);
    c.lineTo(1.38,.46);c.lineTo(-1.82,.38);
    if(r.face===84){c.lineTo(-2.81,-1.75);c.lineTo(a,-4.27)}
    else if(r.face===82){c.lineTo(-3.38,-1.98);c.lineTo(-4.47,-5.42);c.lineTo(a,-8.62)}
    else c.lineTo(a,-1.36);
    c.closePath();c.clip();
    c.drawImage(atlas,x+left/wide*w,y+top/510*h,(right-left)/wide*w,(bottom-top)/510*h,
        a,-11.04,b-a,11.57);
    c.restore();return true;
}
function backHat(g,r,rear){
    const {p,l,dot,at,end}=g;
    const cap=r.old?'#a59c91':hair,gloss=lit(cap,.26);
    const guard=r.kind==='guard',v=r.v%4,monk=r.kind==='monk';
    const helm=r.m>=0&&!guard&&!r.young;
    const dome=helm?r.leather:r.young?'#843932':guard&&v===2?'#9e3b24':cap;
    p('M-3.9-6.16L-.1-9.05Q4.48-8.89 4.58-5.11L5.04-3.86L4.45-3.37L3.85-.96L1.12-.21L-.26.55L-2.8-.27Z',skin);
    if(monk){
        p('M-2.72-.31Q-5.21-1.54-5.03-5.67Q-4.62-10.41.52-10.08Q4.98-9.56 4.65-5.22L3.63-2.1L1.4-.45L-1.44-.1Z',skin);
        p('M-4.47-4.36Q-4.2-8.19-.08-9.71L1.85-8.7Q-1.59-7.88-2.03-4.23L1.35-1.23Q-3.83-.38-4.47-4.36Z',dark(skin,.19),null);
        if(!r.lama)for(let i=0;i<3;i++)dot(-1.62+i*1.17,-8.64,.25,.24,hair,null);
    }else{
        p('M-3.41-.04L-4.89-3.12Q-6.42-8.56-.72-9.52Q3.21-9.65 4.4-6.57L3.45-4.04L2.18-4.71L1.09-2.12L-.08-.23Z',cap);
        l('M-4.04-6.6Q-4.15-3.69-2.83-2.04M-2.76-6.19Q-2.66-3.14-1.2-2.42M-1-5.67L.07-3.55',gloss,.47);
        p('M-3.18-.35L-1.4-.31L-1.86-1.07L-.5-.5L.09-1.29L.54-.94L1.47-2.28L-.23-4.61Z',dark(cap),null);
    }
    dot(2.9,-3.28,1.14,1.39,skin,line,.31);
    l('M3.39-3.73L2.85-4.03L2.29-3.27L2.96-2.94',cheek,.28);
    if(!rear){
        p('M-.73-5.25L1.74-5.58L4.08-4.56L4.38-2.73L2.73-.27L.07-.43Z',skin,null);
        l('M.28-4.48L2.05-4.09L1.58-3.69M3.3-4.2L4.07-4.59',hair,.47);
        dot(1.62,-3.61,.41,.59,hair,null);dot(3.51,-3.71,.32,.5,hair,null);
        l('M1.71-1.44L3.11-1.61',line,.33);
    }
    if(helm||guard||r.young){
        const high=helm||r.young||guard&&v>0&&v<3;
        if(high){
            p('M-5.59-5.42Q-5.36-10.31-.18-10.61Q4.61-10.6 5.16-6.59L2.21-5.33L-1.4-4.88Z',dome);
            l('M-3.31-5.81Q-3.17-9.94-.8-10.25M-.08-5.64Q1.37-8.57.34-10.15M3.33-6.39L2.15-9.23',lit(dome,.4),.34);
            if(r.fur&&[0,3].includes(v)||r.kind==='archer'){
                p('M-5.63-4.18L-6.07-6.13L-5.27-6.4L-5.42-7L-3-6.7L-2.7-7.04L-.96-6.76L1.17-7.43L1.91-7.1L4.73-7.89L5.6-6.14L4.17-5.41L4.05-4.98L2.56-5.15L1.1-4.37L.93-4.8L-1.48-4.08L-2.08-4.37L-3.11-3.94Z',v%2?'#62412e':'#c5956b',line,.3);
                l('M-5.02-5.28L-4.12-5.94L-3.28-5.74L-1.92-6.03M.88-5.97L1.93-6.31L2.41-5.97',lit(r.leather),.36);
            }else{
                p('M-5.93-6.02Q-1.16-5.46 5.02-7.06L5.88-6.18Q1.82-4.03-5.61-4.61Z',guard||r.young?hair:r.edge,line,.34);
                dot(-.07,-10.72,.71,.61,gilt,line,.26);
                if(helm){
                    p('M-5.42-4.59L1.77-4.89L.75-.91L-4.88-1.36L-6.18-1.99Z',dark(r.leather));
                    l('M-4.94-3.13L.98-3.31M-5.42-2.24L.65-2.02',r.edge,.22);
                }
            }
        }else{
            p('M-5.18-4.45L-5.3-8.2L-3.23-10.44L-.68-9.8L2.12-10.12L4.29-8.1L5.12-6.12L1.83-5.57Z',hair);
            l('M-3.96-8.17L-3.05-9L-.55-8.89L-2.72-8.03L-4.24-6.73',gloss,.64);
            l('M-4.93-5.31L.95-5.78L4.28-6.51',r.tie,.69);
        }
    }else if(!monk){
        at(-1,-9.41,-.28);
        dot(0,0,2.89,2,cap,line,.37);
        l('M-1.97-.23Q-.17-2.11 1.78-.68',gloss,.42);
        l('M-2.34 1.04L1.44 1.54',r.tie,.75);end();
    }
}
function head(g,r,z){
    const {at,end}=g;
    at(z.neck[0]-.18,z.neck[1]+.57,z.hood);
    if(z.rear||!front(g,r))backHat(g,r,z.rear);
    end();
}


function render(c,r,z){
    c.save();c.lineJoin='round';c.lineCap='round';
    const g=brush(c),bare=r.weapon==='palm';
    cloak(g,r,z);
    arm(g,r,z.far,z.off,z.guard,false);
    if(r.weapon!=='staff'&&r.weapon!=='bow')fist(g,...z.guard,.18,bare);
    leg(g,r,z.bones[0]);leg(g,r,z.bones[1]);
    jacket(g,r,z);
    if(r.weapon==='bow')armament(g,r,z);
    arm(g,r,z.near,z.elbow,z.hand,true);
    head(g,r,z);
    if(r.weapon!=='bow')armament(g,r,z);
    if(r.weapon==='staff'||r.weapon==='bow')fist(g,...z.guard,z.angle);
    fist(g,...z.hand,z.angle*.5,bare&&z.strike>.24);
    c.restore();
}
function still(r,z){
    const key=[r.kind,r.v,r.weapon,r.iron,r.old,r.lama,r.young,z.rear].join('/');
    if(poses.has(key))return poses.get(key);
    const frame=document.createElement('canvas');
    frame.width=340;frame.height=255;
    const a=frame.getContext('2d');
    a.setTransform(6,0,0,6,109,244);render(a,r,z);
    if(poses.size>=36)poses.delete(poses.keys().next().value);
    poses.set(key,frame);return frame;
}
export function drawExtra(c,x,y,opt={},tile=128){
    if(!(tile>0))return;
    const [dx=1,dy=0]=opt.dir||[1,0],mirror=dx-dy<0,rear=dx+dy<0;
    const r=fit(opt),pose=opt.pose||'idle';
    const phase=clamp(Number.isFinite(opt.progress)?opt.progress:(Math.floor(opt.frame||0)&3)/(pose==='walk'?4:3));
    const z=bones(r,pose,phase,rear),scale=tile/40.7;
    c.save();c.translate(x,y);c.scale(mirror?-scale:scale,scale);
    if(pose==='idle'&&(r.sheet?pictures.has(r.sheet):pictures.has(r.face)||image('cast'))){
        const frame=still(r,z);
        c.drawImage(frame,-109/6,-244/6,frame.width/6,frame.height/6);
    }else render(c,r,z);
    c.restore();
}
