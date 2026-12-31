// Display identity is local to a scene slot and its current sprite. The first
// voice in a shared event often belongs to a different person in that scene.
const mongolia=[
  [4106,130,160], // 449 / 1655 柯镇恶
  [3023,131,215], // 450 / 1656 朱聪
  [3392,134,142], // 453 / 1659 张阿生
  [2699,136,216], // 455 / 1661 韩小莹
  [3028,132,138], // 451 / 1657 韩宝驹
  [2978,135,143], // 454 / 1660 全金发
  [2944,133,231], // 452 / 1658 南希仁
  [4001,55,55],   // 456 / 1676 郭靖
];

const local={
  '8/16':[3028,'红花会众'],'8/17':[3034,'红花会众'],
  '8/18':[2945,'红花会众'],'8/19':[2986,'红花会众'],'8/22':[3392,'红花会众'], // 232 / 586, 237
  '10/0':[3034,59,59], // 223: 小龙女 stays after 周伯通 leaves.
  '11/90':[2726,10], // 295 switches the slot to 296; 298 has two speakers.
  '11/101':[2644,15], // 281 installs 283 / 950.
  '19/28':[3062,69],'19/29':[3076,65],'19/30':[4119,57], // 507 / 2113-2115, 511
  '26/5':[3023,31], // 891 / 3533 丹青生
  '26/7':[2644,'洞中老妇'], // 321 shares the 金蛇山洞 encounter.
  '40/23':[3039,106],'40/25':[3581,19], // 762 / 3067-3073 and 767 / 3107-3110
  '40/45':[3578,36], // 768 / 3112 林平之
  '45/3':[3587,161], // 842 attacks Cheng Ying and the blacksmith.
  '45/5':[3511,'冯默风',177], // 845 / 3365 and 3369 call him 默风.
  '70/45':[3511,'冯默风',177], // the same smith moves after event 845.
  '46/7':[2644,'洞中老妇',184], // 321 / 1153-1157; name revealed by encounter.
  '47/3':[2703,120],'47/10':[2702,120],'47/6':[3075,65], // 480 / 1908, 491 / 1965, 508 / 2117
  '55/16':[3032,33],'55/17':[3026,31],'55/18':[3029,32], // 793 / 梅庄四友 shared event.
  '62/4':[3402,242], // 52, battle 92
  '62/5':[2966,137], '62/3':[3398,138],
  '66/0':[2566,253], // 576 / 2520, 578 / 2522, 579 / 2523
  '72/7':[3527,216], // battle 151 and item 231, not the toad in Wuliang.
  '74/3':[2568,40],'74/11':[2977,20], // 398/400 and 412/413 / 1558
  '81/4':[2591,'陆大有'], // 754 installs 六猴 only for this exchange.
  '82/1':[3039,'牢中人',26], // 804 / 3260-3276 withholds the prisoner's introduction.
  '95/6':[2707,198],'95/7':[2695,181],'95/8':[3054,180], // 365 / 1372 and 362 / 1365-1368
  '95/12':[2589,183],'95/13':[2702,182], // 363 / 1369 and 364 / 1371
  '105/4':[3399,'村民',233], // 878–881, teaches village children.
  '105/3':[3588,262,192],'105/5':[3591,265,191],
  '105/6':[3589,263,154],'105/8':[3590,264,195],
  '100/3':[3076,250], // 583 and 584 / 2527; 561 is the same man in a later stage.
};

// Members use the same costume and MOD dialogue-face slot. Read only
// names introduced in their own dialogue, including the in-world nicknames.
const goldDragon=[
  [342,1242,'李卡多'],[341,1241,'卢西奥'],[340,1240,'索林'],[339,1239,'马特拉齐'],
  [337,1237,'贝克汉姆'],[336,1236,'齐达内'],[338,1238,'罗那个弟弟噢'],[335,1235,'费哥'],
  [333,1233,'劳尔'],[334,1234,'罗姓弟子'],[332,1232,'鲁尼'],[331,1231,'米卢'],
];

// Scene -> [MOD face, displayed name, dialogue lines]. Resolve from the line
// itself so a journal opened after a reveal preserves each earlier greeting.
const spokenNames={
  28:[[50,'萧峰',[2428,2430,2436,2452,2461,2463,2465,2467,2476,2477,2485,2508,2489,2491]]],
  40:[[208,'王家公子',[3066,3079,3082]],[208,'王氏门人',[3075,3077,3078]]],
  // 589: the stranger may just laugh (2560). He introduces himself as
  // He Shiwo on 2561 and the script changes to Huo Du's face on 2565.
  60:[[207,'何师我',[2561,2563]]],
  81:[[195,'陆大有',[3000,3003]]], // 750/2988 identifies 六猴, 754/3002 calls to him.
  // Four branches of 882 share the opening 3441. Some later replies are
  // shared as well, so a line number alone cannot identify the speaker.
  83:[
    [257,'厨子',[3462,3464,3466,3468,3470]],
    [258,'柳无色',[3471,3464,3466,3473,3475]],
    [259,'小虾米',[3443,3445,3447,3449,3451]],
    [260,'小小猪',[3453,3445,3457,3459,3461]],
  ],
  // Event 375 borrows school faces. War 167 and the four visitors in
  // encounters.mjs identify them separately from the Chang Le attendants.
  94:[[203,'范一飞',[1412]],[195,'吕正平',[1415]],[191,'高三娘子',[1417]],[192,'风良',[1419]]],
};

// In the MOD the same portrait index is also used for unrelated groups.
// Bind the HUD, spoken name and journal to one local identity. Never change
// a battle role or a face bitmap as a side effect of a name correction.
function affiliation(scene,face){
  if(face===236&&(scene===45||scene===70))return '冯默风';
  if(face===208){
    if(scene===56)return '镖师';
    if(scene===48)return '铁掌帮众';
    if(scene===17)return '清兵';
  }
  if(face===201&&scene===96)return '五仙教徒';
  if(face===201&&scene===105)return '村民';
  if(face===196&&scene===94)return '长乐帮众';
  if(face===193&&scene===76)return '守卫';
  if(face===199&&scene===60)return '丁氏门人';
  return null;
}
function resolve(g,entry){
  const [,identity,actor]=entry;
  if(typeof identity==='string')return actor==null?{name:identity}:{name:identity,actor};
  const person={name:g.db.names[identity],face:identity};
  if(actor!=null)person.actor=actor;
  return person;
}

function heard(g,scene,event,line){
  return g.s.journal.some(([e,s,positions])=>e===event&&s===scene&&positions.some(pc=>g.db.events[e][pc+1]===line));
}

export function roleInScene(g,id,code,d,face){
  const scene=g.sc,script=d[2];
  if(scene===99&&id>=1&&id<=4&&code>=2610&&code<=2612)
    return {face:203,name:'神龙教徒',actor:[0,97,94,92,188][id]};
  if(scene===62&&id>=6&&id<=9&&code>=3047&&code<=3049)
    return {name:'铁掌帮众',actor:[97,88,94,80][id-6]};
  if(scene===60&&code===2585&&script===368)
    return {name:'丁氏门人',actor:({22:76,23:95,24:81})[id]};
  // 589 swaps the beggar's costume after 2564, before the reply from 84.
  // The temporary slot has no script, so the generic lookup selects Wen Qingqing.
  if(scene===60&&id===20&&code===3569&&script===0)return {face:84,name:g.who(84)};
  if(scene===17&&id===13&&code===3047)return {name:'清兵',actor:88};
  if(scene===40){
    if(id===30&&code===3049&&script===761)return {name:'王家公子'};
    if(id===31&&code===3387&&(script===764||script===765))return {name:'王氏门人'};
  }
  if(scene===6){
    const entry=mongolia[id];
    return entry?.[0]===code?resolve(g,entry):null;
  }
  if(scene===19&&id===0&&code===3057){
    if([228,496,497,499,500,510,723].includes(script))return resolve(g,[code,68]);
    if(script===511)return {name:'重阳宫道长'};
  }
  if(scene===36&&id===1&&script===733&&heard(g,scene,733,2909))return {name:'罗人杰'};
  if(scene===57&&id===15&&code===2591&&(script===750&&heard(g,scene,750,2988)||script===759&&heard(g,scene,759,3045)))
    return {name:'陆大有'};
  if(scene===59&&(code===3401||code===3399)){
    const member=goldDragon[id-2];
    if(member&&(script===330||script===member[0])){
      const [event,line,name]=member;
      return {name:heard(g,scene,event,line)?name:id===13?'金龙帮教头':'金龙帮弟子'};
    }
  }
  const entry=local[scene+'/'+id];
  if(entry?.[0]===code)return resolve(g,entry);
  const group=affiliation(scene,face);
  return group?{name:group}:null;
}

export function speakerName(g,scene,face,line){
  const said=n=>line===g.db.talk[n];
  for(const [id,name,lines] of spokenNames[scene]??[]){
    if(face===id&&lines.some(said))return name;
  }
  const group=affiliation(scene,face);
  if(group)return group;
  // Taiwan's event 89 reuses the Kangxi dialogue face for two Chen family
  // figures. Lines before the fight are Chen Yonghua; the later reunion is
  // Chen Jinnan, identified by Xiao Bao and the anti-Qing restoration mission.
  if(scene===76&&face===229){
    if([336,339,341,343,347].some(said))return '陈永华';
    if([366,368,370].some(said))return '陈近南';
  }
  if(scene===26||scene===46){
    if(face===176&&(said(1153)||said(1155)))return '洞中老妇';
  }
  if(scene===36){
    if(face===209)return '青城弟子';
    if(face===200&&said(2909))return '罗人杰';
  }
  if(scene===57&&face===195){
    if(said(2988)||said(3046)||said(3048)||said(3044)&&heard(g,scene,750,2988))return '陆大有';
  }
  if(scene===59&&face===201){
    const member=goldDragon.find(([,n])=>said(n));
    if(member)return member[2];
    if([3993,3994,3995].some(said))return '米卢';
    return '金龙帮弟子';
  }
  if(scene===82&&face===26)return '牢中人';
  return null;
}
