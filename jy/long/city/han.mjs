// A handscroll on the west of Xiangyang. Coordinates are positions in a painting,
// not directions or distances on the overworld. Nothing here reads or saves a slot.
import rects from '../art/rects.mjs'
const file = '神雕侠侣（三）.md'
const marker = {
  key:'xy-han', at:'xiang', district:'汉水', landmark:'dock', inside:false,
  title:'汉水西山', label:'并辔登眺',
  detail:'汉水边的路碑，郭靖和杨过当年也见过。两人为何匆匆赶回城门？',
  clue:'城西五景', source:'第二十一回 襄阳鏖兵',
  refs:[[file,55,59,['天明','四城','并骑','黄蓉']],
        [file,61,63,['檀溪','的卢','刘皇叔','杨康','伤感']],
        [file,65,67,['汉水','难民','石碑','唐工部郎杜甫故里']],
        [file,69,71,['杜甫','几十遍','文武','贩夫走卒']],
        [file,73,73,['西方','隆中','二十里','诸葛亮']],
        [file,77,79,['回头','前涌','城门','郭靖']]]
}
// guess = 0 for Guo Jing, 1 for Yang Guo. Both readings are supported by the text.
// The two men are riding together, but neither has access to the other's interior monologue.
const eyes = [
  {x:1042,y:422,w:182,name:'檀溪',heading:'山下那条小溪',hint:'溪水从山脚横出来，窄得像能纵马越过。别往大江里找。',
    caption:'郭靖说，当年有人断定的卢马会妨主。刘备遇上追兵，救他跃过檀溪的偏是这匹马。',
    ask:'谁听出话里并无讥刺，心里却还横着父仇？',guess:1,
    voices:['郭靖想起杨康，叹好人坏人哪有定数，端看当下一念。','杨过斜眼看他，见他真在伤感。可一想到父亲的死，还是没法信服。']},
  {x:2302,y:295,w:219,name:'汉水',heading:'登崖看水势',hint:'登上小山，找那一片向南流去的宽阔水面。再看近岸的人正往哪儿去。',
    caption:'汉水向南流去。四野的人携儿带女，沿着岸上的路往襄阳去。远处望来，路上没有一处清静。',
    ask:'是谁拿马鞭指着人群，想到四乡正在遭难？',guess:0,
    voices:['郭靖望见这一家家离乡的人，断定蒙古兵又在四乡加紧屠戮。','杨过和郭靖一同上了小山。从山头往下看，走向襄阳的路边还立着一块碑。']},
  {x:1684,y:389,w:125,name:'杜甫碑',heading:'路边八个大字',hint:'从山头望下去，顺着人走的路往山脚寻。路旁只有一块立碑。',
    caption:'碑上刻着「唐工部郎杜甫故里」。郭靖扬鞭吟起杜诗，杨过跟着念了几句，越念越有味。',
    ask:'是谁读了几十遍，临到开口还只记得几句？',guess:0,
    voices:['郭靖说，前几日谈起城防，黄蓉写了这首诗给他。他没背全，最佩服杜甫忧国爱民的心。','杨过想到昨夜谈的侠义。文武两途，原来都是为国为民。郭靖听了很欢喜，说贩夫走卒也能是好汉。']},
  {x:288,y:215,w:182,name:'西山',heading:'循着马鞭向西',hint:'往画卷西端去，望一望那片层层青翠的丘陵。再往襄阳西去二十里，便是隆中。',
    caption:'郭靖沉吟许久，指向西边葱茏的丘陵。二十里外的隆中，是诸葛亮当年隐居耕种的地方。',
    ask:'是谁先问起，襄阳到底守不守得住？',guess:1,
    voices:['郭靖和黄蓉也反复谈过。他说，就连诸葛亮也未必看得透成败，只能尽一生的心力去做。','杨过才听出文武同理，紧接着问的就是眼前这座城。郭靖没给他一句准话。']},
  {x:3094,y:285,w:157,name:'城门',heading:'回看城外的人流',hint:'沿汉水找到襄阳城门。留意最靠近城门的人，他们走的方向变了。',
    caption:'城门口的人突然回头奔逃，后面的人仍拥上来。两股人流迎面撞在一起。守兵手里的箭，竟对着百姓。',
    ask:'谁先惊问为何不开城门，纵马直奔城下？',guess:0,
    voices:['郭靖赶到城下，守将才开门放二人进去。他追问的却是门外那些百姓。','杨过随郭靖进了城。守将解释，怕人群里混有奸细，奉命不能放百姓进来。']}
]
const order=[3,0,2,1,4]
const digits='一二三四五'
const {sin,cos,abs,min,max,floor,round}=Math
const limit=(x,a,b)=>x<a?a:x>b?b:x
function seeded(s){
  return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}
}
function band(c,y,h,stops){
  const g=c.createLinearGradient(0,y,0,h)
  stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v))
  return g
}
function shape(c,d,body,edge,width=1){
  const p=typeof d==='string'?new Path2D(d):d
  if(body){c.fillStyle=body;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
  return p
}
function line(c,x,y,u,v,tint,width=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=tint;c.lineWidth=width;c.stroke()
}
function oval(c,x,y,w,h,fill,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fillStyle=fill;c.fill()
}
function rect(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
// Use only existing hand-painted trees and river rocks from the exploration atlas.
// The brush drawing remains available if the optional atlas fails to decode.
function terrain(c,id,x,y,h,flip=false){
  const spr=c.scenery,p=rects['p'+id]
  if(!spr||!p)return false
  const [u,v,w,h0,fw,fh,ax,ay]=p,k=h/fh
  c.save();c.translate(x,y)
  if(flip)c.scale(-1,1)
  oval(c,4,h*.002,h*.25,h*.057,'#182a253e')
  oval(c,1,h*.003,h*.115,h*.032,'#242b225e')
  c.drawImage(spr,u,v,w,h0,-ax*k,-ay*k,fw*k,h)
  c.restore()
  return true
}
const ink='#433f2c'
function brushRock(c,r,x,y,w,h,tone=0){
  c.save();c.translate(x,y);c.scale(w/100,h/60)
  const cols=tone?['#56736a','#80927b','#b3b696','#354b47']:['#827a61','#b09d77','#dbc798','#564d36']
  const a=15+r()*18,b=55+r()*17,f=-10-r()*13
  const p=shape(c,`M0 0 L9 ${f} L${a} -41 L${b} -57 L87 -42 L100 -6 L81 3 L40 -2Z`,cols[0],cols[3],1.3)
  c.clip(p)
  shape(c,`M8 ${f} L${a} -41 L${b} -57 L87 -42 L61 -39 L42 -27 L27 -6 L19 -2Z`,cols[1])
  shape(c,`M7 ${f} L${a} -41 L${b} -57 L87 -42 L56 -45 L34 -35Z`,cols[2])
  shape(c,`M82 -40 L69 -21 L75 -3 L94 -5 L94 -21Z`,cols[3]+'8a')
  for(let j=0;j<17;j++){
    const u=r()*95,v=-r()*48
    line(c,u,v,u-r()*12,v+1+r()*13,j%4?cols[3]+'83':cols[2],.65+r())
  }
  c.restore()
}
function bush(c,r,x,y,w,deep=false){
  if(c.scenery){
    // Curved clipping keeps the high foliage of the original leafy sprites
    // without showing trunks or hard rectangular seams on the far hills.
    const [u,v,rw,rh]=rects[r()<.5?'p1396':'p1397']
    const b=w*(1.04+.19*r()),t=w*(.62+r()*.28)
    c.save();c.translate(x,y)
    if(r()>.5)c.scale(-1,1)
    c.globalAlpha=y<290 ? .74 : .94
    oval(c,0,t*.37,b*.79,t*.56,deep?'#274937ba':'#465c3a99')
    c.beginPath();c.ellipse(0,0,b,t,0,0,Math.PI*2);c.clip()
    c.drawImage(c.scenery,u,v,rw,rh*.54,-b,-t,2*b,t*2.21)
    c.restore()
    return
  }
  const b=deep?['#203d36','#36594a','#638046','#a4a75e']:['#3b6754','#577e55','#89974f','#bfc677']
  oval(c,x,y,w,.58*w,b[0])
  for(let i=0;i<15;i++){
    const u=x+w*(r()-.5)*1.72,v=y+w*(r()-.62),s=w*(.18+.29*r())
    oval(c,u,v,s,s*.72,b[1])
    oval(c,u-s*.18,v-s*.39,s*.88,s*.51,b[2])
    if(i%3===0)oval(c,u-s*.4,v-s*.63,s*.38,s*.2,b[3],-.22)
  }
}
function pine(c,r,x,y,h,flip=false){
  const species=[1394,1395,1396,1397,1399,1400,1401,1398,1404]
  if(terrain(c,species[abs(floor(x*31+y*13))%species.length],x,y,h*1.11,flip))return
  c.save();c.translate(x,y);c.scale(h/210*(flip?-1:1),h/210)
  shape(c,'M-19 1Q-10 -11 -10 -27L-17 -70 -8 -92Q7 -114 6 -144L5 -163L15 -211L12 -169L14 -124L-5 -70L-2 -36L5 -13L20 -1Q0 -5 -19 1Z','#78503a','#3f3429',1.55)
  shape(c,'M-2 -5L-9 -65L10 -126L7 -167L12 -196L15 -132L-4 -67L9 -7Z','#3c372c')
  shape(c,'M-13 -68L-5 -94L2 -106M-10 -44L-6 -10M8 -151L7 -124','#e6c697','#dfb179',1.4)
  for(const [u,v,x1,y1,w] of [[-7,-81,-83,-100,35],[0,-93,68,-109,29],[7,-119,-45,-152,34],[9,-137,61,-143,27],[10,-153,34,-178,29],[12,-165,-28,-187,24],[14,-186,11,-212,27]]){
    const m=(u+x1)*.5
    shape(c,`M${u} ${v}L${m} ${v-5}L${x1} ${y1}L${m} ${v-10}L${u} ${v-8}Z`,'#654230','#342d26',1.2)
    for(let i=0;i<4;i++)bush(c,r,x1+(r()-.5)*w*1.8,y1-i*3,w*(.49+.3*r()),true)
  }
  c.restore()
}

function mountain(c,r,base,depth,colors,seed) {
  const p=new Path2D()
  p.moveTo(-610,base+40)
  const points=[]
  for(let x=-610;x<4200;x+=5){
    const y=base-depth*(.46+.195*sin(seed+x*.0085)+.13*sin(seed*2+x*.024)+.09*cos(seed+x*.043)+.065*r())+r()*3
    p.lineTo(x,y);points.push([x,y])
  }
  p.lineTo(4200,base+41);p.closePath()
  shape(c,p,band(c,base-depth*.85,base,colors),colors[0],1)
  c.save();c.clip(p)
  for(const [x,y] of points){
    if(r()<.15){
      const h=depth*(.12+.16*r())
      shape(c,`M${x} ${y}l${-h*.83} ${h}l${h*1.2} ${-h*.34}Z`,'#ffefa81a')
    }
    for(let j=0;j<3;j++){
      const n=x+r()*7,m=y+r()*depth*.32
      line(c,n,m,n-2-r()*10,m+4+r()*13,'#1c424e27',r()*1.3+.4)
    }
  }
  c.restore()
}
function ridge(c,r,x,y,w,h){
  const p=new Path2D(),edge=[]
  p.moveTo(x-w,y+40)
  for(let i=-120;i<=120;i++){
    const t=i/120,u=x+w*t
    const v=y-h*(1-abs(t)**1.6)*(.92+.055*sin(t*14)+.024*sin(t*44)+.018*r())
    p.lineTo(u,v);edge.push([u,v])
  }
  p.lineTo(x+w,y+12);for(let i=0;i<45;i++)p.lineTo(x+w-2*w*i/44,y+25+sin(i)*6+r()*8);p.closePath()
  shape(c,p,band(c,y-h,y+45,['#315f59','#558569','#9eab65']),'#446153',2)
  c.save();c.clip(p)
  for(let i=0;i<450;i++){
    const [u,v]=edge[floor(r()*240)],b=r()*50+22,t=r()*60
    const n=u+t-20,m=v+r()*h*.8
    shape(c,`M${n} ${m}q${b*.32} ${b*.9} ${b} ${b*1.1}l-14 2Z`,i%3?'#18473e2f':'#cad89148')
  }
  for(let i=0;i<135;i++){
    const [u,v]=edge[floor(r()*240)]
    bush(c,r,u,v+r()*h*.93,9+r()*22,i%3===2)
  }
  c.restore()
  for(let i=0;i<85;i++){
    const [u,v]=edge[floor(r()*240)]
    bush(c,r,u,v+2,5+r()*8,i%3===2)
  }
}
function landscape(c,r) {
  rect(c,-610,-15,4900,689,band(c,0,680,['#7bb5bd','#e5dcac','#9aa970','#b9ae62','#625b33']))
  for(let j=0;j<20;j++){
    const x=r()*4800-580,y=38+r()*90
    for(let i=0;i<25;i++){
      const u=x+r()*380
      oval(c,u,y+r()*16+4*sin(u*.02),12+35*r(),.65+3.3*r(),'#fff6d271',-.035)
    }
  }
  mountain(c,r,185,152,['#829fa1','#c8cfac'],7)
  mountain(c,r,211,145,['#60898b','#b3bd97'],2)
  mountain(c,r,249,137,['#456f70','#98a887'],15)
  for(let i=0;i<530;i++)bush(c,r,r()*4700-550,205+r()*52,5+9*r())
  const river=shape(c,'M1250 241 Q1358 216 1595 217 C1980 207 2100 212 2300 217 S2620 210 2770 258 L2800 295 C2755 303 2495 328 2420 354 S1912 341 1600 376 L1260 352Z',band(c,200,389,['#aed2bd','#5ea4a0','#436e74']),'#486f62',1.1)
  c.river=river
  c.save();c.clip(river)
  for(let i=0;i<1160;i++){
    const x=1230+r()*1690,y=204+r()*174
    line(c,x,y,x+4+r()*43,y+r()*2,i%3?'#f6ecc390':'#245a64a0',.4+r()*1.5)
  }
  for(let i=0;i<35;i++){
    const x=r()*580+1920,y=r()*94+232
    oval(c,x,y,43+r()*113,1+r()*5,'#f9efb438',-.04)
  }
  c.restore()
  for(let i=0;i<300;i++){
    const x=1460+r()*1180
    const y=357-sin(x*.014)*9+r()*45
    line(c,x,y,x+10+r()*41,y-2,'#cccd847d',2)
  }
  ridge(c,r,-125,371,638,291);ridge(c,r,472,365,621,290)
  ridge(c,r,141,429,415,245);ridge(c,r,725,401,426,202)
  ridge(c,r,1310,321,357,159)
  for(let i=0;i<49;i++){
    const x=70+r()*1310,y=318+r()*103
    pine(c,r,x,y,45+r()*71,i%2)
  }
  for(let i=0;i<94;i++){
    const x=r()*1610-170,y=342+r()*78
    bush(c,r,x,y,14+r()*42,!!(i%2))
  }
  // The smaller stream winds down through the foothills. Its water is a distinct
  // colour and width from the main river, both remain in place during revisits.
  const creek=shape(c,'M1238 338 C1107 358 820 330 891 391 Q908 412 1075 425 Q1154 436 1094 448 C891 472 553 445 691 553 Q734 578 919 680 L1350 680 C1053 573 774 531 873 508 C963 488 1334 470 1165 428 Q1088 407 963 392 Q879 373 1238 338Z',band(c,320,690,['#9ac7aa','#6eaca0','#316973','#2c595e']),'#476c58',2)
  c.creek=creek
  c.save();c.clip(creek)
  for(let i=0;i<830;i++){
    const x=580+r()*805,y=331+r()*360
    line(c,x,y,x+9+r()*42,y-1+r()*5,i%4?'#d2e6b3ba':'#41635c',.75+r()*1.1)
  }
  c.restore()
  for(const [u,v] of [[852,395],[906,411],[1040,404],[1125,482],[1190,458],[826,448],[933,521],[1230,436],[1387,631],[689,625],[568,515]]){
    for(let i=0;i<9;i++)brushRock(c,r,u-69+r()*104,v+r()*25,28+r()*61,9+r()*23,1)
    for(let i=0;i<9;i++)bush(c,r,u-62+r()*130,v-19+r()*21,r()*13+8,true)
  }
  for(let j=0;j<62;j++){
    const [x0,y0]=[[1150,400],[927,466],[650,491],[895,555],[1239,494],[968,623]][j%6]
    const x=x0+99*(r()-.5),y=y0+r()*31
    if(j%3===1)terrain(c,[1486,1489,1499,1490][j%4],x,y,15+r()*22,!!(j%2))
    else terrain(c,[1144,1145][j%2],x,y,6+r()*21)
  }
  // Hide the stream's source among the trees, keeping its far bend visible.
  const edge=seeded(2241)
  for(let i=0;i<27;i++)bush(c,edge,1090+edge()*177,339+edge()*31,9+edge()*19,true)
  for(let i=0;i<31;i++){
    const x=927+edge()*256,y=539+(x-921)*.388+edge()*21
    if(i%6===0)brushRock(c,edge,x,y,23+edge()*26,8+edge()*10)
    else terrain(c,[1144,1145][i%2],x,y,8+edge()*15)
  }
  for(const [x,y,h] of [[409,470,195],[661,448,174],[1338,517,208],[2677,319,81],[2604,339,69]])pine(c,r,x,y,h)
}

function city(c,r){
  // The wall steps back to the left. The dark gate is the only opening on the rampart.
  for(let i=0;i<16;i++){
    const x=2700+i*77,y=204+30*sin(i)
    shape(c,`M${x-33} ${y}l15 -20h72l22 20z`,'#365661','#53422b',1)
    rect(c,x-20,y,84,16,'#bf9d67')
  }
  // Carry the far bank behind the wall so the rampart has a footing in the water.
  shape(c,'M2500 345Q2544 323 2544 304L2561 289 2563 266 2628 252 2753 278 2859 326 2725 349Z',
    band(c,250,345,['#6e7b54','#a7a563','#bdba76']))
  shape(c,'M2520 338Q2548 319 2544 305L2561 288 2564 267',null,'#596f58',1.4)
  for(const [x,y,w] of [[2551,308,14],[2570,296,12],[2591,304,18],[2560,319,13],[2601,315,16]]){
    oval(c,x,y,w*1.48,w*.38,'#526440')
    shape(c,`M${x-w} ${y}l5 -9 11 -5 9 4 5 10Z`,'#8d8c6e','#52604e',1.25)
    line(c,x-w+4,y-9,x+1,y-13,'#c6bc8b',2)
  }
  const wall=shape(c,'M2592 215L2920 191L3320 191L4200 101L4200 351L2850 334L2564 277Z',
    band(c,170,339,['#ada081','#776f5d','#515649']),'#454133',2)
  c.save();c.clip(wall)
  for(let j=0;j<23;j++){
    const y=125+j*10
    line(c,2540,y,4200,y,'#41393499',1)
    for(let i=2560;i<3680;i+=23){
      const x=i+j%2*11
      rect(c,x,y+1,22,8,['#e3c48b29','#ffffff15','#1f303727'][floor(r()*3)])
      line(c,x,y,x,y+10,'#433d3290',.9)
    }
  }
  c.restore()
  for(let i=0;i<47;i++){
    const x=2596+34*i,y=x<2920?211+(2920-x)*.07:x<3320?193:193-(x-3320)*.1
    rect(c,x,y-17,22,17,'#bba782');rect(c,x,y-17,5,17,'#7e7764')
    rect(c,x-1,y-19,24,3,'#e4cf99')
  }
  c.save();c.translate(3094,0)
  rect(c,-160,166,320,174,'#ad9974');rect(c,-160,180,320,11,'#554c3c')
  for(let j=0;j<11;j++)for(let i=0;i<11;i++){
    const x=-159+29*i+(j%2?10:0)
    rect(c,x,194+j*13,min(27,160-x),12,['#907e65','#9c8d72','#a38b64','#897e6c'][floor(r()*4)])
  }
  shape(c,'M-64 337V267A64 64 0 0 1 64 267V337Z','#523d31','#4f3c2a',2)
  shape(c,'M-53 337V268A53 53 0 0 1 53 268V337Z','#4a231b','#cda970',4)
  for(let i=-4;i<=4;i++){
    const a=i*12
    rect(c,a-4.5,232+abs(i)**2*1.7,10,103-abs(i)**2*1.7,i%2?'#742f23':'#803d27')
    for(let j=0;j<4;j++)oval(c,a,267+j*18,1.8,1.8,'#d9a95e')
  }
  rect(c,-3,222,6,113,'#34241a')
  for(let i=0;i<17;i++){
    const a=Math.PI*i/16
    line(c,56*cos(a),268-56*sin(a),72*cos(a),268-72*sin(a),'#543d2b',1.1)
  }
  for(const [x,y,w,h] of [[0,168,270,53],[0,111,200,50]]){
    rect(c,x-w*.5,y-h,w,h,'#5e3426')
    for(let i=0;i<=6;i++){
      const u=x-w*.5+w*i/6
      rect(c,u-4,y-h,8,h,'#a55638');rect(c,u-3,y-h,1.5,h,'#eabe73')
      if(i<6)rect(c,u+5,y-h+20,w/6-10,16,'#2c342c')
    }
    rect(c,-w*.55,y-7,w*1.1,9,'#5a3829')
    const v=y-h+11
    const roof=shape(c,`M${-w*.7} ${v-15} Q${-w*.41} ${v-4} ${-w*.35} ${v-46} Q0 ${v-36} ${w*.35} ${v-46} Q${w*.41} ${v-4} ${w*.7} ${v-15} Q0 ${v+23} ${-w*.7} ${v-15}Z`,'#354849','#392d22',2)
    c.save();c.clip(roof)
    for(let j=-27;j<=27;j++){
      line(c,j*w/55,v-48,j*w/40,v+6,j%2?'#8c9280':'#566d68',1.8)
    }
    c.restore()
    shape(c,`M${-w*.7} ${v-15}Q0 ${v+23} ${w*.7} ${v-15}`,null,'#362d24',4)
    shape(c,`M${-w*.7} ${v-18}Q0 ${v+20} ${w*.7} ${v-18}`,null,'#d9b880',1.5)
    shape(c,`M${-w*.38} ${v-49}Q0 ${v-40} ${w*.38} ${v-49}`,null,'#3c443c',6)
  }
  for(const [u,base] of [[135,160],[100,101]]){
    for(let i=-3;i<3;i++){
      const x=i*u/3
      for(let j=0;j<6;j++){
        line(c,x+5+j*u/24,base-28,x+5+j*u/24,base-4,'#a17649',1.1)
      }
      rect(c,x+4,base-20,u/3-7,1.6,'#876344')
      rect(c,x+4,base-12,u/3-7,1.5,'#876344')
      rect(c,x,base-34,u/3,3,'#251f20')
      rect(c,x-8,base-32,17,3,'#ca8852')
      rect(c,x-6,base-28,13,3,'#bb7043')
    }
    rect(c,-u-8,base+3,2*u+16,2.2,'#d09b67')
  }
  for(let i=0;i<900;i++){
    const x=-160+r()*317,y=193+r()*141
    if(abs(x)<76&&y>198)continue
    line(c,x,y,x+r()*5,y+r()*1.4,'#70544047',.72+r())
  }
  c.restore()
  for(let i=0;i<39;i++)bush(c,r,2594+r()*320,282+r()*50,10+r()*26,true)
  for(let i=0;i<40;i++)bush(c,r,3276+r()*665,322+r()*87,19+r()*40,true)
}
function sign(c,r){
  c.save();c.translate(1684,423)
  oval(c,36,37,107,19,'#212a2366',.08)
  shape(c,'M-83 31L-77 11L49 10L76 18L79 39L51 45L-82 44Z','#968166',ink,1.6)
  shape(c,'M-77 11L49 10L76 18L44 24L-83 22Z','#d5bf98',ink,1.1)
  shape(c,'M-49 19L-49 -137L-37 -163L19 -167L46 -152L50 -128L50 15L34 24Z','#817362',ink,2)
  shape(c,'M-49 19L-49 -137L-37 -163L21 -164L34 -141L34 24Z',
    band(c,-164,22,['#dac9a8','#c4b08c','#998665']),ink,1.6)
  shape(c,'M-42 13V-133L-31 -155L17 -157L26 -137L27 16Z',null,'#887659',1.1)
  for(let i=0;i<135;i++){
    const x=r()*73-43,y=r()*142-132
    oval(c,x,y,r()*2+.15,r()+.3,'#604c3036',r()*2)
  }
  c.textAlign='center';c.textBaseline='middle'
  c.font='600 18px "STKaiti","Kaiti SC",KaiTi,"Songti SC",SimSun,serif'
  const letters='唐工部郎杜甫故里'
  for(let i=0;i<8;i++){
    c.fillStyle='#ffecb7';c.fillText(letters[i],-6,-138+19*i)
    c.fillStyle='#382f24';c.fillText(letters[i],-7,-139+19*i)
  }
  for(let j=0;j<6;j++)brushRock(c,r,-118+r()*80,44+r()*13,42+r()*25,15+r()*21)
  bush(c,r,59,34,21,true)
  c.restore()
}

const road=t=>[1544+1550*t,544-211*t+14*sin(6.28*t)+11*sin(12.56*t)+126*max(0,1-t/.16)**2+16*max(0,(t-.84)/.16)**1.2]
function ground(c,r){
  const p=new Path2D()
  for(let k=0;k<2;k++)for(let j=0;j<=120;j++){
    const t=k?1-j/120:j/120,[x,y]=road(t),h=(1-t)*32+11
    p.lineTo(x,y+(k?1:-1)*h*(.86+r()*.17))
  }
  p.closePath()
  shape(c,p,band(c,300,568,['#d5b77e','#e5c485','#ceaf7b']),'#8d8e5b',1.5)
  c.save();c.clip(p)
  for(let i=0;i<1240;i++){
    const [x,y]=road(r()),v=y+86*(r()-.5)
    line(c,x,v,x+3+r()*12,v-r(),i%3?'#755b3429':'#ece1ae8b',.7+r()*1.6)
  }
  c.restore()
  for(let i=0;i<352;i++){
    const t=r(),[x,y]=road(t),v=y+(i%2?1:-1)*(25+(1-t)*32+r()*52)
    if(v<369||abs(x-1684)<80)continue
    if(i%7===0)bush(c,r,x,v,12+r()*14)
    for(let j=0;j<10;j++){
      const u=x+r()*15
      line(c,u,v,u+7*(r()-.5),v-8*r()-2,j%2?'#68713c':'#e2d778',1.25)
    }
  }
  for(let i=0;i<74;i++){
    const x=r()*810+1485
    bush(c,r,x,398+18*sin(x*.011)+10*r(),5+r()*9)
  }
  shape(c,'M2857 346Q2958 335 3040 335H3155Q3124 345 3103 361Q3037 355 2986 362Q2923 359 2855 354Z','#d9be86')
  line(c,3041,338,3152,338,'#a98961',2)
  for(let i=0;i<11;i++){
    const x=3010+r()*151
    line(c,x,349,x-7,355,'#a9844e44',1.1)
  }
  for(let i=0;i<74;i++){
    const u=2960+r()*162,v=337+r()*14
    line(c,u,v,u+2+r()*11,v-.8,i%2?'#ecd097':'#876e4544',1.2)
  }
  sign(c,r)
  shape(c,'M-590 483 Q246 435 571 562 Q744 595 864 687H-600Z',
    band(c,445,655,['#848d51','#3f543c']),'#444e36',1.5)
  shape(c,'M1170 675L1431 582Q1515 516 1590 560 Q1773 605 1842 559 T2245 546 Q2540 451 2780 495 T3440 428 Q3591 387 4080 459 L4080 698Z',
    band(c,438,690,['#acb56d','#8d9251','#55633c']),'#56663d',2)
  for(let i=0;i<114;i++){
    const x=r()*4900-610
    if(x>819&&x<1300)continue
    const y=617+31*sin(x*.01)+r()*51
    brushRock(c,r,x,y,54+r()*163,20+r()*45,i%3===0)
    bush(c,r,x,y+10,12+r()*30,true)
  }
  for(let i=0;i<104;i++){
    const x=2750+r()*695,y=442+27*sin(x*.009)+r()*57
    if(i%4===0)bush(c,r,x,y,9+r()*22,true)
    if(i%11===0)brushRock(c,r,abs(x-3425)<48?x-85:x,y,22+r()*37,14+r()*17,0)
  }
  for(const [x,y,h] of [[42,612,258],[552,603,279],[1433,594,191],[1940,677,121],[2673,648,214],[3425,552,302]]){
    pine(c,r,x,y,h)
  }
  for(let j=0;j<1800;j++){
    const x=r()*3540,y=385+r()*180
    if(x<1350&&x>540||abs(x-1684)<90)continue
    if(x>1520&&x<3160&&abs(y-road((x-1544)/1550)[1])<46)continue
    const l=3+r()*9
    line(c,x,y,x+l,y-r()*l*.19,'#8f8b4d66',1.15)
    if(j%4===0)line(c,x,y,x+r()*5,y-l,'#555d3888',1.3)
  }
  for(let j=0;j<1730;j++){
    const x=r()*4280-325,y=560+r()*118
    if(x>712&&x<1380)continue
    line(c,x,y,x+3+r()*12,y-1,j%3?'#24332854':'#decb6e77',.9+r())
  }
}
// Low viewpoint figures move along the same road. Only the head of the file
// reverses course when the city gate is closed.
function people(c,clock,turned,lo,hi){
  const coats=['#713c29','#324e56','#624130','#9d5832','#473837','#3b664a','#756143','#5a4242']
  for(let j=0;j<88;j++){
    const n=(j*37)%89, lead=n>=78, dir=turned&&lead?-1:1
    const t=lead ? .818+.17*((((n-78)/11+dir*clock*.046)%1+1)%1):.176+.664*((n/78+clock*.013)%1)
    const [x,y]=road(t)
    if(x<lo-35||x>hi+35)continue
    const yy=y+(12-((j*17)%26))*(1.31-t*.75)+sin(j*6.12)
    const small=j%8===2, scale=(.70-.36*t)*(small ? .65 : 1)
    c.save();c.translate(x,yy);c.scale(scale*dir,scale)
    oval(c,0,0,13,3,'#50401d69')
    const step=sin(clock*6+j*1.69)*5
    line(c,-1,-11,-step-2,0,'#342824',3)
    line(c,1,-11,step+2,0,'#392d25',3)
    shape(c,'M-8 -7Q-4 -15 -4 -26L1 -31 7 -29 8 -18 5 -17 8 -8Z',coats[j%8],'#302b26',1.4)
    oval(c,4,-33,5,6,'#362d28')
    oval(c,7,-32,3.5,4.5,'#bb8551')
    line(c,-3,-21,6,-21,'#b69764',1.7)
    if(!small&&j%5===1)oval(c,4,-39,4,3,'#2c2e23')
    line(c,5,-26,10+step*.42,-18,coats[j%8],3.7)
    c.restore()
  }
}
const LX=262,RX=3210,H=650
function painting(canvas,changed){
  const c=canvas.getContext('2d',{alpha:false})
  const master=document.createElement('canvas')
  // Retain the detailed ink once. Never rebuild it while dragging.
  const density=limit((window.devicePixelRatio||1)*.95,canvas.clientWidth>=1700?1.55:1.30,1.65)
  const px=master.width=round(4700*density),py=master.height=round(H*density)
  const a=master.getContext('2d',{alpha:false})
  a.scale(px/4700,py/H);a.translate(610,0)
  a.lineJoin=a.lineCap='round'
  function compose(){
    const r=seeded(7315359)
    landscape(a,r);city(a,r);ground(a,r)
    // Fine, sparse paper tooth, fixed to the terrain instead of the screen.
    for(let j=0;j<97000;j++){
      const x=r()*4690-604,y=r()*650
      rect(a,x,y,.6+r()*2,.4+r(),j%2?'#f0e4c11d':'#3c310e12')
    }
  }
  let painted=false
  const plate=new Image()
  function render(image){
    if(master.width<2||painted&&!image)return
    a.scenery=image;compose();painted=true;changed()
  }
  const fallback=setTimeout(()=>render(null),650)
  plate.decoding='async'
  plate.onerror=()=>render(null)
  plate.onload=()=>{clearTimeout(fallback);render(plate)}
  plate.src=new URL('../art/land.webp',import.meta.url).href
  let far=0,width=1,height=1,k=1,field=0,vTop=0,vHigh=0
  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const d=limit(devicePixelRatio||1,1,2)
    if(width===round(w*d)&&height===round(h*d))return
    canvas.width=width=round(w*d);canvas.height=height=round(h*d)
    k=max(height/H,width/1720);far=width/k
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium'
  }
  function draw(x,focus,clock,index){
    if(!painted)return
    const view=far/(1+focus*(index===4 ? .08:.28)),ceil=width/view
    const high=height/ceil
    const ev=eyes[index]
    const top=limit(index===4?0:(H-high)*.5+(ev.y-H/2)*focus*.5,0,max(0,H-high))
    const lo=x-view/2
    field=view;vTop=top;vHigh=high
    c.setTransform(1,0,0,1,0,0)
    c.drawImage(master,(610+lo)*px/4700,top*py/H,view*px/4700,high*py/H,0,0,width,height)
    c.setTransform(ceil,0,0,ceil,-lo*ceil,-top*ceil)
    if(x+view*.5>1510)people(c,clock,index===4,lo,lo+view)
    if(x+view*.5>1700||abs(x-1042)<view*.7){
      for(let i=0;i<72;i++){
        const u=i<49?1850+(i*199)%723:943+(i*119)%102
        const v=i<49?232+(i*37)%96:421+(i*43)%19
        const z=.5+.5*cos(clock*2+i*4.9)
        if(u<lo||u>lo+view)continue
        line(c,u,v,u+12*z+.8,v-.7,'rgba(255,251,214,'+(.14+.64*z)+')',z+.5)
      }
    }
    c.setTransform(1,0,0,1,0,0)
  }
  // The two waterways are far wider than a typical marker. A tap on any bend
  // of a painted stream should work even when the marker lies off-centre.
  function at(pos,dx,dy,index){
    const x=pos+(dx-.5)*(field||far),y=vTop+dy*vHigh
    const path=index===0?a.creek:index===1?a.river:null
    return path&&c.isPointInPath(path,x,y)?eyes[index].x:x
  }
  return {draw,size,at,span:()=>field||far,release(){clearTimeout(fallback);plate.onload=plate.onerror=null;a.scenery=null;canvas.width=canvas.height=master.width=master.height=1}}
}

const skin=`
:host{display:block;width:100%;height:100%;color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
main{outline:none;position:absolute;inset:0;--gold:#e3bf79;--paper:#f6e8c6;--line:#bc9b5f63;--jade:#122e2c;--serif:"STKaiti","Kaiti SC",KaiTi,"Songti SC",SimSun,serif;
 display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;background:#102523;color:var(--paper);overflow:hidden;
 font:16px/1.5 "PingFang SC","Microsoft YaHei UI",system-ui,sans-serif;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
button{font:inherit;cursor:pointer;min-width:42px;min-height:44px;color:inherit;border:1px solid var(--line);border-radius:5px;background:#1f413b;padding:.3em .8em;touch-action:manipulation;white-space:nowrap}
button:disabled{cursor:default;opacity:.52}
button:focus-visible,input:focus-visible{outline:2px solid #ffe3a0;outline-offset:2px}
button:active:not(:disabled){filter:brightness(1.21)}
@media(hover:hover){button:hover:not(:disabled){border-color:#ffe4af;background-color:#746345}}
nav{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:.2em;border-bottom:1px solid #ebc57f99;background:linear-gradient(100deg,#152322,#1b3930,#142821);padding:calc(5px + env(safe-area-inset-top,0px)) max(9px,env(safe-area-inset-right,0px)) 5px max(9px,env(safe-area-inset-left,0px))}
nav button{font-size:.95em;color:#d7ddca;border-color:transparent;background:transparent}
nav button:first-child{justify-self:start}nav button:last-child{justify-self:end}
h1,h2,p{margin:0}h1,h2{font-family:var(--serif);line-height:1.24;font-weight:600}
h1{font-size:clamp(21px,2.3vw,29px);letter-spacing:.14em;display:flex;align-items:center;gap:.45em}
h1 small{font:normal .55em/1 var(--serif);letter-spacing:.02em;color:#ffecb8;border:1px solid #e5bf8899;background:#903826;box-shadow:inset 0 0 0 2px #732d1e;padding:.32em .24em}
.stage{position:relative;overflow:hidden;min-height:0;min-width:0;background:#a4baa2;isolation:isolate}
canvas{width:100%;height:100%;display:block;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}
.stage:after{content:"";position:absolute;inset:0;box-shadow:inset 0 3px 12px #352b182e,inset 0 -20px 52px #34221139;pointer-events:none}
#landmark,#heading{position:absolute;top:4.5%;pointer-events:none;color:#f9e8ba;text-shadow:0 1px 2px #19160f}
#landmark{left:3%;font:normal clamp(25px,4.4vh,47px)/1.25 var(--serif);background:linear-gradient(#102925c9,#0d2724bd);border-block:1px solid #d1a56e;padding:.32em .17em;writing-mode:vertical-rl;letter-spacing:.1em}
#heading{left:50%;transform:translateX(-50%);white-space:nowrap;font-size:.89em;border:1px solid #ccad6c91;border-radius:20px;background:#0c2422d8;padding:6px 18px}
#aim{position:absolute;inset:18% 50% 16%;pointer-events:none;opacity:.95}
#aim:before,#aim:after{content:"";position:absolute;left:-8px;width:16px;height:16px;border:solid #fdf2bc;border-width:0 3px 3px 0;transform:rotate(45deg);filter:drop-shadow(0 1px 2px #5e390f)}
#aim:after{bottom:1%;transform:rotate(225deg)}
#aim.ready:before,#aim.ready:after{border-color:#fffce7;background:#a13f2adb}
.track{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:13px;padding:1px max(env(safe-area-inset-right,0px),15px) 1px max(env(safe-area-inset-left,0px),15px);background:#132d2b;border-block:1px solid var(--line)}
.track>button{background:transparent;border:0;font-family:var(--serif);font-size:16px;color:var(--gold);padding:0}
.bar{position:relative;display:flex;align-items:center;height:42px}
.bar:before{content:"";position:absolute;left:0;right:0;height:10px;background:repeating-linear-gradient(90deg,#b4b29055 0 1px,transparent 1px 3%);pointer-events:none}
.bar:after{content:"";position:absolute;left:0;right:0;height:1px;background:#ccab716a;pointer-events:none}
.bar i{position:absolute;pointer-events:none;width:8px;height:8px;transform:translateX(-4px) rotate(45deg);background:#4e5b46;border:1px solid #e9cf8fa8}
.bar i.hit{background:#ebc176}
input{position:relative;z-index:1;display:block;cursor:ew-resize;appearance:none;-webkit-appearance:none;width:calc(100% + 20px);margin:0 -10px;height:42px;background:transparent;touch-action:none}
input::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:20px;height:25px;background:#a73b22;box-shadow:inset 0 0 0 2px #892e19,inset 0 0 0 3px #d18e54;border:1.7px solid #ffe4a6;border-radius:4px}
input::-moz-range-thumb{width:18px;height:23px;background:#a73b22;border:2px solid #ffe4a6}
.panel{position:relative;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,27%);align-items:center;gap:1.3em;padding:15px max(4vw,env(safe-area-inset-right,0px)) calc(16px + env(safe-area-inset-bottom,0px)) max(4vw,env(safe-area-inset-left,0px));background:linear-gradient(135deg,#193832,#102422)}
.panel .copy{max-width:880px;justify-self:center;width:100%}
.top{display:flex;gap:.65em;align-items:center;margin-bottom:.42em}
.number{font:600 14px/1.5 var(--serif);letter-spacing:.08em;color:var(--gold);white-space:nowrap;border-right:1px solid var(--line);padding-right:.62em}
h2{color:#fff2cf;font-size:clamp(19px,2.2vw,24px)}
p{line-height:1.6;letter-spacing:.015em}
#body{color:#f4ead1}
#message{color:#a9cfbb;padding-top:.32em;font-size:.94em;min-height:1.85em}
#message.alert{color:#ffd691}
.actions{display:grid;gap:.5em;grid-template-columns:1fr 1fr}
.actions button:only-child,.actions .full{grid-column:1/-1}
.promote{background:linear-gradient(170deg,#efcf8a,#cf9d57);border-color:#f2d79b;box-shadow:inset 0 0 0 2px #996a36;font:600 1.13em/1.2 var(--serif);color:#302617}
.actions .person{display:flex;align-items:center;gap:.36em;justify-content:center;padding:.25em .4em;min-height:48px}
.person img{width:40px;height:41px;object-fit:contain;align-self:flex-end;border-radius:3px}
#visit{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
#visit button{font-size:.93em;min-height:37px;flex:1;padding:.2em .5em}
#visit [aria-pressed=true]{color:#f6d28c;border-color:#cca768;background:#513825}
.mask{position:absolute;z-index:6;inset:0;display:grid;place-items:center;background:#0c211dc9;padding:13px}
.help{padding:1.25em;max-width:28em;max-height:94%;overflow:auto;overscroll-behavior:contain;border:1px solid #d8b875;background:#1a322e;box-shadow:inset 0 0 0 4px #11221eee}
.help p{margin:.7em 0}.help button{width:100%}
@media(max-width:760px) and (min-height:500px){
 main{font-size:15px}
 .panel{grid-template-columns:1fr;gap:9px;padding:13px 4vw calc(12px + env(safe-area-inset-bottom,0px))}
 button{padding:.3em .6em}
 .track{padding-inline:9px;gap:10px}
 .actions .person{min-height:44px}
 .person img{height:36px;width:36px}
 #heading{padding:4px 12px}
}
@media(max-height:499px) and (orientation:landscape), (min-aspect-ratio:2/1){
 main{grid-template-columns:minmax(0,1fr) clamp(274px,34vw,456px);grid-template-rows:auto minmax(0,1fr) auto;font-size:clamp(14px,1.6vw,17px)}
 nav{grid-column:1/-1;padding-block:1px}
 .stage{grid-column:1;grid-row:2}.track{grid-column:1;grid-row:3}
 .panel{grid-column:2;grid-row:2/4;align-content:safe center;align-items:start;grid-template-columns:1fr;gap:9px;overflow:auto;padding:10px max(env(safe-area-inset-right),14px) max(env(safe-area-inset-bottom),10px) 14px}
 .track{gap:9px;padding-inline:max(env(safe-area-inset-left),10px) 12px}
 .person img{width:31px;height:32px}
 .actions button{padding:.35em .5em}
 .actions .person{min-height:42px}
 .top{margin-bottom:.24em}
 .panel p{line-height:1.5}
 #visit button{min-height:35px}
}
@media(max-width:354px),(max-height:360px){
 main{font-size:14px}.panel{padding-block:9px;gap:6px}nav{padding-block:0}
 h1{font-size:19px}
 .top{margin-bottom:.3em}
}
`

const markup=`<main tabindex="-1" aria-label="汉水登眺">
  <nav><button id="back" type="button">‹ 返回</button><h1><small>襄阳</small>并辔登眺</h1><button id="help" type="button">玩法</button></nav>
  <div class="stage">
    <canvas id="view" aria-label="左右拖动画卷，点景物或移至中央察看"></canvas>
    <span id="landmark"></span><div id="heading"></div><span id="aim" hidden></span>
  </div>
  <div class="track"><button id="west" aria-label="向西移一景">‹ 西</button><div class="bar"><input id="scrub" type="range" min="${LX}" max="${RX}" value="1450" step="1" aria-label="移动视线"></div><button id="east" aria-label="向东移一景">东 ›</button></div>
  <div class="panel">
    <div class="copy" aria-live="polite">
      <div class="top"><span class="number" id="number"></span><h2 id="title"></h2></div>
      <p id="body"></p><p id="message"></p>
    </div>
    <div class="actions" id="actions"></div>
  </div>
  <div class="mask" id="sheet" hidden>
    <div class="help" role="dialog" aria-modal="true" aria-labelledby="legend">
      <h2 id="legend">怎么看这幅画</h2>
      <p>沿着提示找五处景物。手指左右拖卷，点一下要看的地方。也可拖动下方朱印，把风景移到两枚尖角之间，再按「细看」。</p>
      <p>找着景物，辨一辨是哪位在说、在想。认错时可看另一人的心思，随时再选。看完五处，点景名就能回看。</p>
      <p>方向键左右换景，回车细看，数字 1、2 选人。按 Esc 返回。全程不限时。</p>
      <button id="close" class="promote">回到画卷</button>
    </div>
  </div></main>`
const portraits=[55,58].map(n=>new URL('../art/portrait/'+n+'.webp',import.meta.url).href)
function play(root,ctx={}){
  if(ctx.signal?.aborted)return Promise.resolve({status:'back'})
  const shadow=root.shadowRoot||root.attachShadow({mode:'open'})
  shadow.innerHTML='<style>'+skin+'</style>'+markup
  const $=id=>shadow.getElementById(id)
  const main=shadow.querySelector('main'),canvas=$('view'),scrub=$('scrub'),actions=$('actions')
  const panel=shadow.querySelector('.panel'),track=shadow.querySelector('.track')
  const reduces=matchMedia('(prefers-reduced-motion: reduce)').matches
  const graphic=painting(canvas,()=>{dirty=true;canvas.style.visibility='visible'})
  canvas.style.visibility='hidden'
  const disposals=[]
  const listen=(who,type,fun,options)=>{
    who.addEventListener(type,fun,options)
    disposals.push(()=>who.removeEventListener(type,fun,options))
  }
  const cue=(id=0)=>{try{ctx.cue?.(2,id)}catch{}}
  const focus=el=>el?.focus({preventScroll:true})
  const pins=eyes.map(e=>{
    const i=document.createElement('i')
    i.style.left=(100*(e.x-LX)/(RX-LX))+'%'
    scrub.before(i)
    return i
  })
  let pos=1435,dest=pos,zoom=0,phase='intro',idx=0,count=0,won=!!ctx.completed
  let raf=0,last=-1,dirty=true,drag=null,dead=false,resize=null,guideFocus=null,mistakes=0
  let resolve
  const done=new Promise(res=>{resolve=res})
  function leave(status){
    if(dead)return
    dead=true;cancelAnimationFrame(raf);resize?.disconnect()
    for(const off of disposals)off()
    graphic.release();shadow.replaceChildren()
    resolve({status})
  }
  function size(){
    if(dead)return
    graphic.size();dirty=true
  }
  function caption(node,value){if(node.textContent!==value)node.textContent=value}
  function headings(){
    const aim=eyes[idx],current=phase==='find'
    const aligned=abs(dest-aim.x)<=aim.w
    scrub.value=String(round(dest))
    scrub.setAttribute('aria-valuetext',aligned?aim.heading:dest<aim.x?'目标在右侧':'目标在左侧')
    $('aim').hidden=!current;$('heading').hidden=!current
    $('landmark').hidden=current
    if(!current)return
    caption($('heading'),aligned?'正对景物 · 细看':dest<aim.x?'往右找  →':'←  往左找')
    $('aim').classList.toggle('ready',aligned)
    $('west').disabled=dest<=LX+1
    $('east').disabled=dest>=RX-1
  }
  function pan(x,snap=false){
    dest=limit(x,LX,RX)
    if(snap||reduces)pos=dest
    dirty=true;headings()
  }
  function tick(now){
    if(dead)return
    raf=requestAnimationFrame(tick)
    if(!$('sheet').hidden||document.hidden)return
    const z=phase==='find'||phase==='intro'?0:1
    const moving=abs(dest-pos)>.1||abs(zoom-z)>.002
    if(!dirty&&!moving&&(reduces||now-last<50))return
    const delta=limit((now-last)/1000,.001,.06)*(ctx.speed===2?2:1)
    last=now
    if(reduces){pos=dest;zoom=z}
    else if(moving){
      const smooth=1-Math.exp(-delta*11)
      pos+=(dest-pos)*smooth;zoom+=(z-zoom)*smooth
    }
    graphic.draw(pos,zoom,reduces?0:now*.001,idx)
    dirty=false
  }
  function copy(num,title,body,msg){
    caption($('number'),num);caption($('title'),title);caption($('body'),body)
    $('message').classList.remove('alert')
    caption($('message'),msg)
    $('message').hidden=!msg
  }
  function button(id,label,cls=''){
    const b=document.createElement('button')
    b.type='button';b.id=id;b.className=cls;b.textContent=label
    actions.append(b)
    return b
  }
  function person(j,name){
    const b=button('person'+j,name,'person')
    const img=new Image();img.alt='';img.src=portraits[j]
    img.addEventListener('error',()=>img.remove(),{once:true})
    b.prepend(img)
  }
  function screen(next){
    drag=null
    phase=next;dirty=true
    main.dataset.mode=next
    track.hidden=next!=='find'
    const ev=eyes[idx],num='第'+digits[idx]+'景'
    caption($('landmark'),ev.name)
    actions.replaceChildren()
    panel.scrollTop=0
    if(next==='intro'){
      caption($('landmark'),'城西行')
      copy('汉水',won?'重游城西':'天明，并辔出城','昨夜的事，郭靖体谅杨过，不愿再提。两人一人一骑，要去巡看城防。先到城西山下，有一条小溪。','左右展卷，找出五处风景，听一听两个人的心事。')
      if(won)button('again','重走一遍')
      button('next',won?'回看五景':'展开画卷','promote')
    }else if(next==='find'){
      mistakes=0
      copy(num,ev.heading,ev.hint,'拖动画卷，点景物。也可把景物移到正中再细看。')
      button('inspect','细看','promote')
      for(const [j,p] of pins.entries())p.classList.toggle('hit',j<count)
    }else if(next==='ask'){
      copy(num,ev.name,ev.caption,ev.ask)
      person(0,'郭靖');person(1,'杨过')
      pan(ev.x)
    }else if(next==='read'){
      count=max(count,idx+1)
      copy(num,ev.name,ev.voices[ev.guess],ev.voices[1-ev.guess])
      button('next',idx===4?'看遍五景':'再看一景','promote')
    }else if(next==='end'){
      copy('卷尾','城西这一程','檀溪畔，杨过一想起父亲，仍不服郭靖那番话。到了杜甫碑前，他却听懂了，习武的和写诗的原来有同一副心肠。','刚说到贩夫走卒也能是好汉，郭靖就望见了被挡在城外的百姓。')
      button('review','回看五景')
      button('finish','完成','promote')
    }else if(next==='review'){
      copy('重游',ev.name,ev.caption,ev.voices.join(''))
      const nav=document.createElement('div')
      nav.id='visit';nav.className='full'
      eyes.forEach((s,j)=>{
        const btn=button('scene'+j,s.name)
        btn.setAttribute('aria-pressed',String(j===idx))
        nav.append(btn)
      })
      actions.append(nav)
      button('again','重新展卷')
      button('finish','完成','promote')
      pan(ev.x)
    }
    headings();size()
    if(actions.contains(guideFocus))guideFocus=null
    focus(main)
  }

  function scroll(direction){
    if(phase==='review'){
      idx=(idx+direction+eyes.length)%eyes.length;screen('review')
      return
    }
    if(phase!=='find')return
    const j=(direction===1?order:[...order].reverse()).find(j=>direction*(eyes[j].x-dest)>43)
    pan(j==null?(direction<0?LX:RX):eyes[j].x)
    cue()
  }
  function inspect(x=dest){
    if(phase!=='find')return
    const ev=eyes[idx]
    if(abs(x-ev.x)<=ev.w){
      cue(3);screen('ask')
    }else{
      pan(x)
      const j=eyes.findIndex(t=>abs(t.x-dest)<=t.w)
      mistakes++
      const wrong=j>=0&&j<count?'这里是'+eyes[j].name+'。':'再看一看。'
      $('message').classList.add('alert')
      caption($('message'),wrong+(dest<ev.x?'往右':'往左')+'找「'+ev.heading+'」。')
      if(mistakes>=2&&!$('hint'))button('hint','指路')
      cue(1)
    }
  }
  function choose(j){
    if(phase!=='ask')return
    const ev=eyes[idx]
    if(j===ev.guess){cue(3);screen('read')}
    else{
      $('message').classList.add('alert')
      caption($('message'),ev.voices[j]+' 再想想，'+ev.ask)
      $('person'+j).disabled=true;cue(1);focus(main);panel.scrollTop=0
    }
  }
  function act(id){
    if(dead||!id)return
    if(id==='person0'||id==='person1'){choose(Number(id.at(-1)));return}
    if(id==='inspect'){inspect();return}
    cue(id==='finish'?3:0)
    if(id==='next'){
      if(phase==='intro'){
        idx=0;screen(won?'review':'find')
      }else if(phase==='read'){
        if(idx===4)screen('end')
        else{idx++;screen('find')}
      }
    }else if(id==='review'){idx=0;screen('review')}
    else if(id==='finish'&&(phase==='review'||phase==='end'))leave('won')
    else if(id==='again'){idx=count=0;pan(1435);screen('find')}
    else if(id==='hint'){pan(eyes[idx].x);caption($('message'),'景物已在画卷正中，可以细看了。')}
    else if(id.startsWith('scene')&&phase==='review'){
      idx=Number(id.slice(5));screen('review')
    }
  }
  function guide(show){
    if(show){
      guideFocus=shadow.activeElement
      $('sheet').hidden=false;drag=null
      focus($('close'))
    }else{
      $('sheet').hidden=true;focus(guideFocus||main)
      last=-1;dirty=true
    }
  }
  listen($('back'),'click',()=>leave('back'))
  listen($('help'),'click',()=>guide(true))
  listen($('close'),'click',()=>guide(false))
  listen($('west'),'click',()=>scroll(-1))
  listen($('east'),'click',()=>scroll(1))
  listen(scrub,'input',()=>pan(Number(scrub.value),true))
  listen(actions,'click',e=>{
    const btn=e.target.closest('button')
    if(btn&&!btn.disabled)act(btn.id)
  })
  listen(canvas,'pointerdown',e=>{
    if(phase!=='find'||e.button!==0||!e.isPrimary)return
    focus(main)
    drag={id:e.pointerId,x:e.clientX,pos,moved:false}
    canvas.setPointerCapture(e.pointerId)
    pan(pos,true)
  })
  listen(canvas,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(!drag.moved&&abs(dx)<5)return
    drag.moved=true
    pan(drag.pos-dx*graphic.span()/max(1,canvas.clientWidth),true)
  })
  listen(canvas,'pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const still=!drag.moved
    drag=null
    if(still){
      const box=canvas.getBoundingClientRect()
      inspect(graphic.at(pos,(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height,idx))
    }
  })
  for(const t of ['pointercancel','lostpointercapture'])listen(canvas,t,()=>{drag=null})
  listen(shadow,'keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return
    const k=e.key
    if(k==='Tab'){
      const list=[...main.querySelectorAll('button:enabled,input')].filter(b=>b.getClientRects().length)
      const j=list.indexOf(shadow.activeElement)
      if(!$('sheet').hidden){e.preventDefault();focus($('close'));return}
      if(e.shiftKey?j<=0:j===list.length-1){
        e.preventDefault();focus(e.shiftKey?list.at(-1):list[0])
      }
      return
    }
    const shift=k==='ArrowLeft'||k==='ArrowRight'
    if(!['Escape','?','F1','1','2','Enter',' ','ArrowLeft','ArrowRight'].includes(k))return
    e.stopPropagation();e.preventDefault()
    if(e.repeat&&!shift)return
    if(!$('sheet').hidden){
      if(['Escape','?','Enter',' '].includes(k))guide(false)
      return
    }
    if(k==='Escape'){leave('back');return}
    if(k==='?'||k==='F1'){guide(true);return}
    if(shift){scroll(k==='ArrowLeft'?-1:1);focus(main);return}
    if(k==='1'||k==='2'){choose(Number(k)-1);return}
    const btn=shadow.activeElement
    if(btn?.tagName==='BUTTON'&&!btn.disabled){btn.click();return}
    if(phase==='find')inspect()
    else if(phase==='ask')focus($('person0').disabled?$('person1'):$('person0'))
    else if(phase==='end'||phase==='review')act('finish')
    else act('next')
  })
  if(ctx.signal)listen(ctx.signal,'abort',()=>leave('back'),{once:true})
  resize=new ResizeObserver(size);resize.observe(canvas)
  screen('intro')
  raf=requestAnimationFrame(tick)
  return done
}
export const activities=[{...marker,play}]
