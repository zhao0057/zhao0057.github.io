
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
// 3632 is Zhong Ling's animal. The white tail, brown ears and paws
// distinguish it from the human who speaks if she is travelling with us.
function marten(c,time){
  const dark='#433733',soft='#bcafa0',white='#fff4d8';
  shade(c,37,9,-1,0,.36);shade(c,18,4,3,1,.24);
  c.save();c.translate(12,-14);c.rotate(Math.sin(time*.0025)*.066);
  line(c,'M0 2C10 0 10 -6 12 -14 C16 -32 31 -35 38 -27 C28 -29 29 -22 28 -15 C27 -2 15 6 5 6Z',white,dark,1.8);
  line(c,'M4 4Q22 3 23 -18Q25 -28 33 -28Q28 -26 27 -16Q26 0 4 5Z',soft,null);
  line(c,'M14 -15Q18 -27 27 -28',null,'#fffdf0',2.2);c.restore();
  line(c,'M-9 -16L-1 -3L-4 1L-15 1L-14 -3L-18 -10 M14 -11L22 -2L20 1L10 1L5 -7',soft,dark,1.7);
  line(c,'M-18 -7C-26 -12 -23 -22 -15 -26Q-7 -26 0 -22 C15 -28 26 -16 19 -6L16 -4L15 -1L5 0Q2 -2 9 -6L-6 -6L-11 3L-22 3Q-25 0 -19 -2Z',white,dark,1.8);
  line(c,'M-16 -3Q-13 -11 -6 -11Q-2 -8 4 -10Q2 -17 12 -18Q4 -15 10 -8L16 -8L10 -4L8 -2L14 -2L16 -5L18 -7L11 -5L-7 -5L-13 2L-20 2Z',soft,null);
  c.save();c.translate(-17,-23);c.rotate(Math.sin(.002*time)*.04);
  line(c,'M-12 -4Q-17 -11 -13 -12Q-10 -14 -6 -8 Q-2 -10 2 -7 Q7 -12 10 -8Q13 -5 8 -2 Q10 8 1 10Q-11 12 -17 4L-19 2Q-16 -2 -12 -4Z',white,dark,1.7);
  line(c,'M3 -5Q8 -10 8 -6L6 -3 M-13 -7L-12 -10L-10 -7','#c59282','#7d6251',1.05);
  line(c,'M-17 5Q-6 9 6 2Q3 15 -12 8Z',soft,null);
  line(c,'M-18 0Q-22 0 -19 4L-16 2Z M-12 -1Q-9 -4 -8 -1Q-8 3 -11 2Z',dark,dark,.8);
  line(c,'M-13 3L-25 7 M-13 4L-22 10',null,'#e7d1b2',.9);
  c.fillStyle='#fff';c.fillRect(-10.8,-1.3,1.35,1.35);c.restore();
}
export function paintRelic(c,kind,code,X,Y,highlight,time){
  c.save();c.translate(X,Y);c.lineJoin='round';c.lineCap='round';
  let hit=[-43,-54,86,67];
  if(kind==='orchid'){orchid(c);hit=[-33,-80,72,86]}
  else if(kind==='marten'){marten(c,time);hit=[-48,-58,100,72]}
  else if(kind==='slot'||kind==='niche'||kind==='etch'){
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
const objects={1265:'rug',1266:'tableR',1268:'tableL',2847:'seat',2918:'bench',3180:'candle',3524:'sword',3845:'arch',3873:'arch',3903:'pillar',3931:'pillar'};
export function guestObject(code,sc,d){
  if(code<=0&&d){
    if(sc===1&&d[2]===668)return 193;
    if(sc===3&&d[2]===663)return 199;
    // Zu Qianqiu is normally painted on the table (roof tile 3631).
    // His invisible talk cell stays live through the cup and retry branches.
    if(sc===102&&d[9]===19&&d[10]===24&&[1014,1015,1017].includes(d[2]))return 88;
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
  if(sc===49&&code===2233&&d?.[2]===836)return 'orchid';
  if(code===3632)return 'marten';
  if(code===636&&sc===21||code>=3538&&code<=3546)return 'seal';
  if(sc===11&&code>=2654&&code<=2657||code===2577&&(sc===32||sc===98)||
     sc===66&&code===3262&&d?.[2]===560)return 'fallen';
  if(code===2619||code===3983||code>=2714&&code<=2722||code===3572||code===3585)return 'fallen';
  if(objects[code])return objects[code];
  if(code<=0&&d){
    if(sc===79&&d[3]>=203&&d[3]<=206)return 'slot';
    if(d[3]===18)return 'niche';
    if(d[2]===214&&d[9]===37)return 'etch';
    if(d[2]===490&&sc===95)return 'fish';
    if(d[2]===29&&sc===0)return 'tableL';
    if(d[2]===536||d[2]===537)return 'post';
  }
}
export function useText(sc,ev,d,code,prop){
  const key=d[2];
  if(sc===21&&ev>=1&&ev<=9)return ['九宫石板','按下'];
  if(code===3874&&ev===3)return ['石门','查看'];
  if(sc===49&&code===2233&&key===836)return ['兰花','查看'];
  if(code===3632)return ['闪电貂','查看'];
  if(key===536||key===537)return ['木桩','查看'];
  if(boatKey(code))return ['渡船','上船'];
  if(code===3524)return ['重剑','试拔'];
  if(sc===11&&code>=2654&&code<=2657)return ['明教弟子','查看'];
  if(sc===66&&code===3262&&key===560)return ['赵钱孙','查看'];
  if((sc===32||sc===98)&&code===2577)return ['欧阳克','查看'];
  if(relic(code,sc,d)==='fallen')return ['','搜查'];
  if(key===699)return ['铜镜','照镜'];
  if(key===31)return ['行商','买卖'];
  if([265,343,800,267].includes(key))return ['','查看'];
  if(key===490)return ['水面','查看'];
  if(key===50)return ['功德箱','查看'];
  if(key===214)return ['石壁','查看'];
  if(key===925||d[3]===925)return ['墓碑','查看'];
  if(d[3]===18)return ['凹槽','使用物品'];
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
// The common HD end table comes with a teapot and a cup already on it.
// Use a bare, single-tile stand when the room supplies its own centrepiece.
export function sideTable(c,X,Y){
  c.save();c.translate(X,Y);c.lineJoin='round';c.lineCap='round';
  const ink='#392123';
  shade(c,46,18,2,1,.26);
  for(const [x,y] of [[0,-19],[-38,0],[38,0],[0,19]]){
    c.save();c.translate(x,y);
    shade(c,10,4,1,1,.39);
    line(c,'M-5 -52H5L4 -9L8 -6L7 0L1 3L-7 -1L-7 -6L-4 -9Z','#764123',ink,2);
    line(c,'M1 -42L4 -44V-9L1 -7Z M1 -4L7 -6V-1L1 2Z','#4f2820',null);
    line(c,'M-3 -39V-10M-6 -6L1 -3L6 -5',null,'#ba7542',1.1);
    c.restore();
  }
  line(c,'M-50 -62L0 -87L50 -62V-51L0 -26L-50 -51Z','#814227',ink,2.3);
  line(c,'M0 -37L50 -62V-51L0 -26Z','#633326',ink,1.7);
  line(c,'M-50 -62L0 -87L50 -62L0 -37Z','#a85f35',ink,2.2);
  line(c,'M-41 -62L0 -82L41 -62L0 -42Z','#93512e','#d79959',1.2);
  line(c,'M-44 -57L-3 -36M5 -35L30 -48',null,'#c88b50',1.1);
  shade(c,19,7,1,-62,.26);
  c.restore();
}
// The little tiled stone lantern in the west pond is a decoration on
// the top map layer, separate from the fishing interaction on the pier.
export function pondLantern(c,X,Y){
  c.save();c.translate(X,Y);c.lineJoin='round';c.lineCap='round';
  shade(c,62,22,8,5,.28);shade(c,44,15,1,0,.40);
  line(c,'M-43 -12L0 -32L44 -12V-4L0 17L-43 -4Z','#676662','#383539');
  line(c,'M-43 -12L0 -32L44 -12L0 9Z','#b1aa93','#434147');
  line(c,'M-43 -12L0 9V16L-43 -4Z','#8b8777','#474340',1.3);
  line(c,'M-28 -33L0 -46L28 -33L28 -13L0 0L-28 -13Z','#817967','#453d38');
  line(c,'M-28 -33L0 -20V-1L-28 -13Z','#d1c7a8','#453d38',1.6);
  line(c,'M-34 -41L0 -57L34 -41V-33L0 -17L-34 -33Z','#8c8068','#513d31');
  line(c,'M-34 -41L0 -57L34 -41L0 -25Z','#e7dab1','#5c493b');
  line(c,'M-24 -75H24V-40L0 -29L-24 -40Z','#653e2e','#472f24');
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    line(c,'M4 -58L20 -66V-43L4 -35Z',side<0?'#ffdb88':'#edac5c','#3b2e2b',1.5);
    line(c,'M12 -61V-39M4 -47L20 -55',null,'#794330',1.8);
    line(c,'M0 -45L50 -67Q29 -68 0 -93Z',side<0?'#995134':'#773b28','#452821');
    line(c,'M0 -51Q39 -65 51 -74Q25 -74 0 -101Z',side<0?'#d68949':'#a25a31','#553027');
    line(c,'M0 -52Q4 -82 0 -100M16 -58Q18 -76 0 -100M33 -64Q30 -76 0 -100',null,'#783c24',2);
    line(c,'M0 -54Q38 -68 51 -75M1 -97Q24 -72 49 -75',null,side<0?'#ffbf6c':'#da8140',2.5);
    c.restore();
  }
  line(c,'M0 -122Q10 -108 6 -105L9 -99L0 -94L-9 -99L-6 -105Q-10 -108 0 -122Z','#ce8742','#4b322b');
  line(c,'M-4 -108L-1 -115M-4 -101L1 -99',null,'#ffe2a3',2.2);
  c.restore();
}
// This orchid remains outside the manor throughout the story.
function orchid(c){
  shade(c,20,6,1,0,.37);
  for(const [dir,h] of [[1,1],[-1,.78]]){
    c.save();c.scale(dir,h);
    line(c,'M-1 2 Q-8 -42 33 -35 Q3 -32 6 1 M-5 0 Q-8 -29 9 -48 Q-2 -26 1 -1Z','#496633','#294323',1.6);
    line(c,'M0 2 Q20 -30 34 -11 Q21 -21 5 2 M-1 1 Q1 -28 -16 -31 Q-2 -21 -6 0Z','#839c43','#34471f',1.2);
    line(c,'M0 -3 Q13 -22 26 -16 M-4 -9 Q-4 -39 23 -35',null,'#c9d86c',1.1);
    c.restore();
  }
  line(c,'M1 0 Q-14 -56 6 -68 M-5 -21 Q-9 -41 -21 -45 M-1 -43 Q6 -56 24 -50',null,'#263923',3.6);
  line(c,'M1 0 Q-14 -56 6 -68 M-5 -21 Q-9 -41 -21 -45 M-1 -43 Q6 -56 24 -50',null,'#afc867',1.3);
  for(const [x,y,s,r] of [[5,-65,1,-.22],[-21,-44,.76,-.58],[21,-49,.8,.4]]){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);
    line(c,'M0 0Q-16 -3 -14 -12Q-5 -13 0 -3Q0 -17 4 -16Q12 -12 4 -2Q17 -9 17 -4Q15 1 2 2Q15 4 11 9Q8 11 1 5Q-11 15 -11 7L-3 1Z','#9085df','#363967',1.6);
    line(c,'M-11 -10Q-2 -5 0 0L4 -12M0 1L12 -4M-1 2L-8 8',null,'#dcdcff',2);
    line(c,'M-4 1Q1 -3 4 0L7 6Q6 11 0 11L-5 8Z','#f1deff','#6268aa',1.3);
    line(c,'M-2 2L4 2 2 7 -1 5Z','#ffce57','#835589',1);
    c.restore();
  }
}
// The two source half-tables and Su Xinghe's sprite share this chessboard.
// Keep the four free-standing stone seats, never an extra seat under the host.
let goSurface;
export function paintGoTable(c,X,Y){
  if(!goSurface){
    const sheet=document.createElement('canvas');
    sheet.width=320;sheet.height=292;
    const b=sheet.getContext('2d');b.scale(2,2);b.translate(80,113);
    b.lineJoin='round';b.lineCap='round';
    const ring=(x,y,w,h,fill,outline,width=1.8)=>{
      b.beginPath();b.ellipse(x,y,w,h,0,0,2*Math.PI);b.fillStyle=fill;b.fill();
      if(outline){b.strokeStyle=outline;b.lineWidth=width;b.stroke()}
    };
    const ink='#302930';
    shade(b,49,19,1,-1,.27);
    line(b,'M-33 -13V-3L0 13L33 -3V-13L0 -28Z','#747277',ink);
    line(b,'M0 12V1L32 -13V-4Z','#50515a',null);
    line(b,'M-33 -13L0 3L33 -13M-21 -13V-54H20V-13L0 -3Z','#979592',ink,1.8);
    line(b,'M0 -3V-37H20L20 -13Z','#58585e',null);
    line(b,'M-65 -60V-48C-65 -8 65 -8 65 -48V-60Z','#817d79',ink,2.6);
    ring(0,-60,65,32,'#a8a6a0',ink,2.5);
    ring(0,-60,60,28,'#aeada7','#dad5c5',1.3);
    line(b,'M-54 -61V-55L0 -28L54 -55V-61Z','#945d36','#46372f',1.5);
    line(b,'M0 -28V-35L53 -61V-55Z','#673d2a',null);
    line(b,'M-54 -61L0 -88L54 -61L0 -34Z','#dda965','#ffe2a1',1.2);
    b.save();b.transform(2.61,1.305,-2.61,1.305,0,-84.49);
    b.strokeStyle='#69442b';b.lineWidth=.22;b.beginPath();
    for(let i=0;i<19;i++){b.moveTo(0,i);b.lineTo(18,i);b.moveTo(i,0);b.lineTo(i,18)}
    b.stroke();
    for(const x of [3,9,15])for(const y of [3,9,15])ring(x,y,.41,.41,'#59321c');
    b.restore();
    // Sparse groups make the position legible at the ordinary camera distance.
    const black=['cc','cd','de','ec','fc','gf','hg','fi','ik','jk','kj','jn','km','ml','ol','on','po','rp','cq','cp','dp','dn','op','ko','ro','rm','oh','of','ng','qd'];
    const white=['dc','dd','ed','fd','fg','gh','gi','hi','ij','jj','ji','jm','im','lo','mn','nn','om','pn','pp','cn','cm','do','ep','fp','en','mp','pg','pf','qf','rd'];
    for(const [keys,dark] of [[black,true],[white,false]])for(const s of keys){
      const u=s.charCodeAt(0)-97,v=s.charCodeAt(1)-97,x=(u-v)*2.61,y=-85+(u+v)*1.305;
      ring(x+.4,y+.6,2.37,1.54,'#57351e');
      ring(x,y,2.22,1.65,dark?'#211f24':'#fff4dc',dark?'#171419':'#886040',.52);
      ring(x-.7,y-.55,.75,.5,dark?'#777075':'#ffffff');
    }
    goSurface=sheet;
  }
  c.drawImage(goSurface,X-80,Y-113,160,146);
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

// The plum manor's original instrument and player occupied three sliced
// cells. A single inked table keeps the legs, strings and soundboard level.
export function paintQin(c,X,Y,plain=false,extra=false){
  c.save();c.translate(X,Y);
  if(extra)c.transform(1.235,.1175,0,1,0,0);
  c.lineCap='round';c.lineJoin='round';
  const dark='#322022',edge='#572b1d',gold='#d49350';
  const path=(d,fill,stroke,width=1.7)=>{
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
  };
  // Keep all of the verticals in screen space. Horizontal parts
  // share the same 2:1 projection as the floor and the other furniture.
  for(const u of [-89,89])for(const v of [-25,25]){
    const x=u-v,y=(u+v)/2;
    c.save();c.translate(x,y);
    c.fillStyle='#21171359';c.beginPath();c.ellipse(1,0,15,6,.2,0,Math.PI*2);c.fill();
    path('M-7 -62H6L5 -11L8 -6V-1L2 3L-7 -1L-6 -10Z','#6e381f',dark,2.4);
    path('M2 -58L6 -59L5 -9L1 -5Z','#402321');
    path('M-4 -44L-4 -10M-4 -6L1 -4L5 -6',null,'#c2783e',1.3);
    path('M-6 -13L1 -10L5 -12',null,dark);
    c.restore();
  }
  path('M-136 -94L67 7L136 -27V-44L-64 -144L-136 -110Z','#63301e',dark,2.6);
  path('M67 6L136 -27V-44L67 -10Z','#442225',dark);
  path('M-123 -95L55 -6 M78 -6L123 -28',null,gold,1.5);
  c.save();c.transform(1,.5,-1,.5,0,-78);
  path('M-102 -34H102V34H-102Z','#985229',dark,2.5);
  path('M-102 34H102V28H-102Z','#b97536',dark,1);
  path('M-96 -28H96V28H-96Z','#ac6935','#e1a157',1.6);
  for(let k=0;k<4;k++){
    c.fillStyle='#ebb967';c.fillRect(k%2?88:-90,k<2?19:-22,3,3);
  }
  if(plain){c.restore();c.restore();return}
  path('M-78 -14C-68 -8 -60 -8 -58 -11H20L32 -15H78L84 -7V14L80 19H44L36 14H-58L-61 10L-78 16Z','#321a19','#301b1e',2.4);
  path('M-78 -17L-61 -12H22L34 -17H81L83 -12V10L79 14H41L35 9H-55L-60 6L-78 10Z','#593027','#25191b',2);
  path('M-78 -15L-61 -10H23L34 -15H78 M-74 9H-78V-13',null,'#af6740',1.45);
  path('M-68 -10V5 M68 -14V11',null,'#191516',3.1);
  for(let i=0;i<7;i++){
    const a=-6+i*1.68,b=-10+i*2.9;
    path('M-68 '+a+'L68 '+b+'L78 '+b,null,i%2?'#cfa365':'#fde3a4',.82);
  }
  for(const f of [1/8,1/6,1/5,1/4,1/3,2/5,1/2,3/5,2/3,3/4,4/5,5/6,7/8]){
    c.fillStyle='#ffdf99';c.beginPath();c.arc(-68+136*f,6.5+3*f,f===.5?1.6:1.08,0,2*Math.PI);c.fill();
  }
  c.restore();c.restore();
}

// The storage tiles for the fourteen volumes are single pieces of wall.
// Give each inscription a freestanding base and a closed cap. The source
// order for 書 / 神 differs from the event order, so keep the actual inlay.
const standards=new WeakMap();
export function bookStandard(image,art){
  if(standards.has(art))return standards.get(art);
  const [,sx,sy]=art;
  const stamp=document.createElement('canvas');stamp.width=224;stamp.height=484;
  const c=stamp.getContext('2d');
  c.scale(2,2);c.translate(56,210);
  c.lineJoin='round';
  shade(c,46,15,3,4,.22);shade(c,38,11,0,2,.22);
  const bronze='#bc8950',deep='#30222a';
  // A stepped stone foot and a thin bronze shoe, seated on the floor.
  line(c,'M-40 -13L-13 -27 40 0 40 8 13 21 -40 -5Z','#3b383b',deep,1.6);
  line(c,'M-40 -13L13 13 40 0 13 21 13 13 -40 -13 -40 -5 13 21 13 13Z','#675b55',deep,1.2);
  line(c,'M-40 -13L-13 -27 40 0 13 13Z','#857465',deep,1.6);
  line(c,'M-34 -21L-13 -32 34 -8 34 0 13 10 -34 -13Z','#4b2e23',deep,1.5);
  line(c,'M-33 -16L13 7 34 -3',null,bronze,2);
  line(c,'M-34 -21L-13 -32 34 -8 13 2Z','#a97b46',deep,1.6);
  // The face is on the same 2:1 plane as the lectern. Add a visible edge.
  line(c,'M-25 -86L21 -63 21 -4 -25 -27Z','#65322a',deep,1.5);
  line(c,'M21 -63L27 -66 27 -7 21 -4Z','#472426',deep,1.3);
  line(c,'M-21 -82L17 -63 17 -10 -21 -29Z','#38232a',bronze,1.3);
  line(c,'M-2 -46L5 -34 -2 -29 -9 -41Z','#1f4143',bronze,1.7);
  line(c,'M-36 -183L27 -151 27 -52 -36 -84Z','#532623',deep,1.8);
  line(c,'M27 -151L36 -156 36 -57 27 -52Z','#442627',deep,1.7);
  c.save();
  const frame=new Path2D('M-34 -181L25 -151.5 25 -56 -34 -85.5Z');
  c.clip(frame);c.drawImage(image,sx+3,sy+122,112,239,-34,-181,59,125.9);c.restore();
  c.strokeStyle=bronze;c.lineWidth=1.25;c.stroke(frame);
  line(c,'M-38 -86L27 -54 38 -59 38 -55 27 -49 -38 -82Z','#955834',deep,1.5);
  line(c,'M-38 -86L27 -54 38 -59',null,'#d4a467',1.25);
  line(c,'M-40 -188L27 -154 40 -161 40 -154 27 -147 -40 -181Z','#69382a',deep,1.6);
  line(c,'M-40 -188L-27 -195 40 -161 27 -154Z','#9a6540',deep,1.8);
  line(c,'M-39 -186L27 -153 39 -159',null,'#d5a05f',1.5);
  line(c,'M-33 -188L-26 -191 33 -161 26 -158Z','#6d4131','#ca9654',1);
  const standard={stamp,rect:[0,0,0,224,484]};
  standards.set(art,standard);return standard;
}
