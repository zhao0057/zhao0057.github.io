function fallen(c,code){
  const fabric=['#675142','#4d6656','#525778','#864d42','#73583e'][code%5];
  shade(c,62,18,4,2,.33);c.scale(code%2?-1:1,1);c.rotate(.24);
  line(c,'M-45 -7L-64 -6 -60 3 -49 4 -37 12 -51 11 -57 16 -41 23 -22 10 -15 -3Z','#423539');
  line(c,'M-49 -8L-16 -13 -3 5 -27 20 -41 14 -28 4 -46 4Z','#756961');
  line(c,'M-41 -3L-26 -6 -32 0 M-28 16L-17 6',null,'#4c4540');
  line(c,'M23 -12L14 -24 -3 -21 -4 -14 11 -10Z','#5a4841');
  line(c,'M-29 -15L-8 -19 14 -15 33 -10 31 8 14 11 -3 8 -18 16Z',fabric);
  line(c,'M-21 -9L-10 -6 -19 -11 M-14 10L3 -4 15 -6 M6 -12L23 -7',null,'#383438');
  line(c,'M-8 -18L-2 -18 2 8 -4 10Z M25 -12L33 -12 33 8 27 7Z','#af8e67');
  line(c,'M38 8Q27 1 34 -14 Q37 -22 49 -18 Q56 -19 61 -24 Q70 -14 60 -9 Q61 4 46 7 L53 10Z','#2b2527');
  line(c,'M50 2Q43 10 33 7 L33 -3 38 0 43 -7 Q46 -1 50 2Z','#c4916b');
  line(c,'M43 -14Q52 -11 58 -14 M41 -10L53 -8',null,'#55423c');
  line(c,'M14 -6L24 3 20 13 -5 22 -11 15 1 4Z',fabric);
  line(c,'M-11 15L-14 18 -6 25 -3 21Z','#cfb890');
  line(c,'M-13 19L-20 23 -14 27 -5 24Z','#c6926b');
}
function column(c,flip){
  c.scale(flip?-1:1,1);
  line(c,'M-49 0L-44 -148 -29 -166 17 -156 23 -12 9 12 -27 19Z','#676762');
  line(c,'M-44 -148L-29 -166 17 -156 -5 -141Z','#a5a396');
  line(c,'M-46 -142L-5 -141 -12 9 -26 16 -48 -2Z','#858377');
  for(const k of [0,1,2,3,4]){
    c.save();c.translate(-k*.9,-k*31);
    line(c,'M-45 -19L-9 -14 17 -23',null,'#44453e',2);
    line(c,'M-43 -17L-12 -12 M-38 -37L-40 -22',null,'#aba899',1.8);
    c.restore()
  }
  line(c,'M-42 -148L-8 -141 -17 -120 -27 -107 -26 -129 -43 -116Z','#516044','#444e38');
  line(c,'M-42 0L-14 8 -19 12 -38 10Z','#485441',null);
}
function furniture(c,type){
  if(type==='tableR')c.scale(-1,1);
  if(type==='bench'||type==='seat')c.scale(.74,.82);
  shade(c,72,25,3,2);
  if(type==='seat'||type==='bench'){
    line(c,'M-56 -52L-56 -118 -32 -128 9 -108 10 -43Z','#784429');
    line(c,'M-52 -115L-32 -124 6 -106 -10 -95Z','#c28847');
    line(c,'M-48 -105L-16 -90 -16 -59 -48 -76Z','#a06033');
  }
  line(c,'M-65 -58L-54 -59 -53 -5 -65 -8Z M13 -18L13 26 24 21 24 -32Z M58 -43L56 0 65 -3 65 -46Z','#674028');
  line(c,'M-70 -51L-21 -75 70 -31 19 -6 -70 -46Z','#744028');
  line(c,'M-70 -57L-20 -82 70 -38 19 -12Z','#bc7f49');
  line(c,'M-66 -55L18 -15 67 -38 M-26 -70L41 -37',null,'#e4b373');
}
export function paintRelic(c,kind,code,X,Y,highlight,time){
  c.save();c.translate(X,Y);c.lineJoin='round';c.lineCap='round';
  let hit=[-43,-54,86,67];
  if(kind==='slot'||kind==='niche'||kind==='etch'){
    c.scale(kind==='slot'?.94:1,1);c.transform(1,kind==='slot'||kind==='etch'?.45:-.46,0,1,0,0);
    if(kind==='etch'){
      c.fillStyle='#f8d4a3b4';c.font='bold 18px KaiTi,serif';c.textAlign='center';
      for(let x=-1;x<=1;x++)for(let i=0;i<4;i++){
        c.fillText(['重剑无锋','大巧不工','玄铁剑法'][x+1][i],x*21,-121+19*i);
      }
    }else{
      line(c,'M-27 -21L-26 -107 -18 -116 18 -116 27 -107 27 -21 17 -10 -18 -10Z','#51473b','#2c2824',2.6);
      line(c,'M-25 -23L-24 -107 -17 -113 19 -113 M22 -110L24 -105 24 -23',null,'#c7a261');
      line(c,'M-21 -23L-21 -103 -14 -109 13 -109 20 -102 20 -22 14 -17 -16 -17Z','#776b52','#362f2b',1.6);
      for(const x of [-15,15])for(const y of [-99,-26]){shade(c,3.4,3.4,x,y,.75);shade(c,2,2,x-1,y-1,.5)}
      line(c,'M-12 -81L-6 -85 -5 -100 4 -100 6 -85 13 -84 12 -79 6 -79 5 -34 -3 -24 -7 -34 -7 -78 -12 -78Z','#211e1c','#b9a476');
    }
    hit=[-36,-126,72,119];
  }
  else if(kind==='seal'){tile(c,code,highlight);hit=[-58,-38,116,63]}
  else if(kind==='sword'){blade(c);hit=[-39,-150,91,162]}
  else if(kind==='fallen'){fallen(c,code);hit=[-64,-23,128,52]}
  else if(kind==='arch'||kind==='pillar')column(c,kind==='pillar');
  else if(kind==='rug')line(c,'M-65 0L0 -32 65 0 0 32Z','#7e462d','#c19351');
  else if(kind==='fish'){
    for(let i=0;i<3;i++){let f=(time/2100+i/3)%1;c.globalAlpha=(1-f)*.8;c.beginPath();c.ellipse(0,0,4+39*f,2+17*f,0,0,Math.PI*2);c.lineWidth=1.8;c.strokeStyle='#d9ecc8';c.stroke()}
    hit=[-39,-21,78,41];
  }else if(kind==='flag'){
    shade(c,38,13,8,0);
    line(c,'M-4 0L-3 -154 4 -154 5 0Z','#ac7146');
    line(c,'M0 -155L41 -176 79 -185 78 -77 37 -64 0 -45Z','#2f526d');
    line(c,'M4 -151L41 -170 74 -180 74 -81 38 -68 4 -51Z',null,'#e3b363');
    line(c,'M0 -165L-6 -153 0 -142 6 -153Z','#bd8347');
  }else if(kind==='post'||kind==='candle'){
    shade(c,23,8,3,2);
    line(c,'M-10 3L-12 -40 12 -40 10 3 Q0 11 -10 3Z','#805032');
    shade(c,12,6,0,-40,.55);
    line(c,'M-12 -36Q1 -29 12 -36M-12 -31Q1 -24 12 -31',null,'#e0b374',2.5);
    if(kind==='candle'){
      line(c,'M-5 -40L-5 -76 5 -76 5 -40Z','#ab3526');
      line(c,'M0 -92Q13 -70 0 -75 Q-7 -75 0 -92Z','#fff0bc','#f2ab32',1.5);
    }
  }else furniture(c,kind);
  c.restore();return hit;
}
// Visual-only fallbacks for the MOD's extra sprite bank.
// Visibility, collision and state changes still come from the supplied events.
const extras={
  2975:199,2976:199,2980:202,2981:202,2983:208,3153:229,3527:211,
  3530:230,3531:231,3532:182,3533:181,3534:183,3536:204,3554:205,
  3563:137,3564:217,3566:108,3567:107,3569:91,3575:141,3576:142,3579:141,3580:198,3583:141,
  3586:208,3587:208,3606:0,3607:0,3608:208,3610:205,3627:217,3628:218,3629:219
};
const objects={1265:'rug',1266:'tableR',1268:'tableL',2847:'seat',2918:'bench',3180:'candle',3524:'sword',3845:'arch',3873:'arch',3903:'pillar',3931:'pillar',4006:'flag'};
export function guestObject(code,sc,d){
  if(code<=0&&d){
    if(sc===1&&d[2]===668)return 193;
    if(sc===3&&d[2]===663)return 199;
    if(sc===102&&d[2]===1014)return 88;
    return;
  }
  if([3575,3576,3579,3580,3583].includes(code)){
    if(sc===57)return code===3580?198:code===3575?19:code===3579?142:141;
    if(sc===56)return code===3576?36:200;
    if(sc===40)return 190;
  }
  if(code===3554&&sc===16)return 103;
  return extras[code];
}
const boats=['w3723','w3715','w3727','w3719'];
export const boatKey=code=>boats[code-3555];
export function relic(code,sc,d){
  if(code===636&&sc===21||code>=3538&&code<=3546)return 'seal';
  if(code===2619||code>=2714&&code<=2722||code===3572||code===3585)return 'fallen';
  if(objects[code])return objects[code];
  if(code<=0&&d){
    if(sc===79&&d[3]>=203&&d[3]<=206)return 'slot';
    if(d[3]===18)return 'niche';
    if(d[2]===214&&d[9]===37)return 'etch';
    if(d[2]===490&&sc===95)return 'fish';
    if(d[2]===31&&(sc===24||sc===102))return 'merchant';
    if(d[2]===29&&sc===0)return 'tableL';
    if(d[2]===536||d[2]===537)return 'post';
  }
}
export function useText(sc,ev,d,code,prop){
  const key=d[2];
  if(sc===21&&ev>=1&&ev<=9)return ['九宫石板','按下'];
  if(key===536||key===537)return ['木桩','查看'];
  if(boatKey(code))return ['渡船','上船'];
  if(code===3524)return ['重剑','试拔'];
  if(relic(code,sc,d)==='fallen')return ['','搜查'];
  if(key===699)return ['铜镜','照镜'];
  if(key===31)return ['行商','买卖'];
  if([265,343,800,267].includes(key))return ['','查看'];
  if(key===490)return ['水面','查看'];
  if(key===50)return ['功德箱','查看'];
  if(key===214)return ['石壁','查看'];
  if(key===925||d[3]===925)return ['墓碑','查看'];
  if(sc===25&&code===2331)return ['书架','放书'];
  if(sc===79&&d[3]>=203&&d[3]<=205)return ['刀槽','使用物品'];
  if([1348,1303,1305,1475,1477,1747,1749,2331,2332,2333,1245,1233].includes(code>0?code:prop)&&key>0)return ['','打开'];
  if([2315,2233,2366].includes(code))return ['','采摘'];
  if(key<=0&&d[3]>0)return ['','使用物品'];
}
const paths=new Map();
function line(c,path,fill,outline='#2a2423',width=2.1){
  let p=paths.get(path);if(!p){p=new Path2D(path);paths.set(path,p)}
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(outline){c.lineWidth=width;c.strokeStyle=outline;c.stroke(p)}
}
function shade(c,rx,ry,x=0,y=0,opacity=.35){
  c.fillStyle='rgba(17,18,14,'+opacity+')';c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
}
// The only information visible is the number the story has already exposed.
function tile(c,code,hover){
  const on=code!==636;
  line(c,'M-63 0L0-31.5 63 0 63 4 0 36 -63 4Z','#434746','#393631');
  line(c,'M-62 0L0 31.2 0 35 -62 4Z','#63645b',null);
  c.translate(0,on?1:-5);
  const pat=c.createLinearGradient(-30,-19,25,22);
  pat.addColorStop(0,on?'#958a70':'#bdb79f');pat.addColorStop(.46,on?'#c7af79':'#a39f88');pat.addColorStop(1,on?'#928261':'#858776');
  line(c,'M-62 0L0-31 62 0 0 31Z',pat,hover?'#fff1bd':'#413f33',hover?3.2:1.8);
  line(c,'M-56 0L0-28 56 0M-43 4L-4 23',null,on?'#fbe4a4':'#ded5ae',1.5);
  line(c,'M-49 0L0-24 49 0 0 24Z',null,on?'#71583e':'#68695c',1.6);
  line(c,'M-45 2L-34 2 -34 -2 -39 -2M45 -2L34 -2 34 2 39 2M-5 -19L0 -16 5 -19M-5 19L0 16 5 19',null,'#6d644e',1.6);
  if(on){
    c.scale(1,.76);c.font='bold 40px KaiTi, STKaiti, serif';c.textAlign='center';c.textBaseline='middle';
    const title='一二三四五六七八九'[code-3538];c.fillStyle='#f7e3a7';c.fillText(title,1,3);c.fillStyle=code===3542?'#843e26':'#463c2c';c.fillText(title,0,1);
  }else{
    line(c,'M-8 0L0 -4 8 0 0 4Z','#827962','#75735f',1.25);
    line(c,'M0 4L8 0 M-18 12L-13 14 M14-12L20-9',null,'#d2c9a4',1.2);
  }
}
function blade(c){
  shade(c,49,19,6,4);
  line(c,'M-46 4L-26 -18 -4 -25 25 -19 42 -1 34 9 4 17 -30 15Z','#706758');
  line(c,'M-46 4L-4 -14 8 -11 -20 5 -30 15Z','#918576',null);
  line(c,'M-17 3L2 -9 40 -3 30 8 5 16 -15 9Z','#4b4947',null);
  c.rotate(.18);
  line(c,'M-10 -6L-14 -105 14 -105 10 -6 0 0Z','#454853','#221e21',2.6);
  line(c,'M-10 -6L-14 -103 -8 -98 -5 -9Z','#b1bdc1',null);
  line(c,'M14 -104L10 -7 5 -7 8 -98Z','#828694',null);
  line(c,'M-1 -100L-1 -14 M-4 -83L0 -90 4 -83 0 -76Z',null,'#76798a',1.5);
  line(c,'M-5 -108L-6 -143 5 -143 5 -108Z','#4a3023');
  for(let k=0;k<7;k++){c.save();c.translate(0,k*4);line(c,'M-5 -140L5 -137',null,'#b48655',1.7);c.restore()}
  line(c,'M-7 -149L7 -149 8 -141 0 -137 -8 -141Z M-32 -105L-7 -112 7 -112 32 -105 27 -98 12 -101 0 -95 -12 -101 -27 -98Z','#9c6938');
  line(c,'M-26 -105L-7 -109 7 -109 25 -105 M-5 -146L5 -146',null,'#f5cf86');
  line(c,'M-6 -105L0 -109 6 -105 0 -100Z','#36292b');
}
