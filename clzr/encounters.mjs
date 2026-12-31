// The MOD reuses bodies between unrelated cutscenes. These entries describe
// only live scene slots with the source costume that identifies that stage.
const stages=new Map();
function add(scene,ids,sprites,role,script=null){
  if(!stages.has(scene))stages.set(scene,new Map());
  const slots=stages.get(scene);
  for(const [i,id] of ids.entries()){
    if(!slots.has(id))slots.set(id,[]);
    slots.get(id).push({sprites,script,role:typeof role==='function'?role(i):role});
  }
}
function person(scene,id,sprites,name,face,actor,script){
  add(scene,[id],sprites,{name,face,actor},script);
}
function group(scene,ids,sprites,name,actors,script){
  add(scene,ids,sprites,i=>({name,actor:actors[i%actors.length]}),script);
}

// 556/585: the witnesses arrive at the Beggars' Sect.
group(51,[26,27,28,29,30,31],[3133],'丐帮弟子',[93,196,108,173,211,169], [557,595]);
group(51,[32,33,34,35,36,37],[3134],'丐帮弟子',[196,211,173,93,169,108], [557,595]);
// 594 reuses the same seats as the earlier witnesses. Frame 3188 also
// belongs to Ding Dang elsewhere. Here 596 invites A-Zi back to the village.
person(51,39,[3188],'阿紫',47,47,[596]);
person(51,38,[3190],'游坦之',48,48,[597]);
person(51,38,[3076],'智光大师',250,170);
person(51,39,[2566],'谭公',253,160);
person(51,45,[3043],'阿朱',104,213);
group(51,[46],[3043],'燕子坞侍女',[144]);

// 529/547: Yan Zi Wu has two maids in both outcomes of the alliance.
person(52,3,[3042],'阿碧',105,144,[539,548]);
person(52,5,[3042],'阿朱',104,213,[538,549]);
person(52,14,[3554],'鸠摩智',103,91);

// 566/567: the You brothers convene the gathering, where A-Zhu is treated.
person(54,10,[2944],'游骥',110,148);
person(54,11,[2944],'游驹',111,177);
person(54,15,[3042],'阿朱',104,213);
person(54,32,[3042],'阿朱',104,213,[567]);
group(54,[20,21,22,23],[3133],'丐帮弟子',[93,196,173,211]);
group(54,[16,17,18,19],[3021,2712,2591,2595],'赴会群侠',[81,96,82,86]);

const immortals=[['桃根仙',143,188],['桃干仙',144,203],['桃枝仙',145,190],
  ['桃叶仙',146,182],['桃花仙',147,208],['桃实仙',148,211]];
function immortalGroup(scene,ids,sprites){
  add(scene,ids,sprites,i=>{
    const [name,face,actor]=immortals[i];
    return {name,face,actor};
  });
}

// 754/755 and 757: the challenge, then the Peach Valley Six Immortals.
group(57,[18,21,22,23],[2591],'华山弟子',[82,138,179,193]);
group(57,[24,25,26,27,28],[3580],'嵩山弟子',[84,141,149,179,188]);
person(57,19,[3575],'令狐冲',35,35);
person(57,20,[3579],'成不忧',141,141);
immortalGroup(57,[24,25,26,27,28,30],[3186]);

group(60,[22,23,24],[2585],'丁氏门人',[76,95,81],[368,369]);

// 458/745: Ouyang Ke interrupts Guo Jing. In a separate story, Mount Hua
// arrives only after the Qingcheng disciples have fled from Lin Pingzhi.
person(61,15,[3986],'欧阳克',61,61);
group(61,[21,22,23,24,25],[3386],'青城弟子',[81,95,134,163,76]);
person(61,20,[3575,3576],'林平之',36,36);
person(61,21,[2980],'岳不群',19,19);
group(61,[26,27,28,30,32],[2590,2592],'华山弟子',[82,138,179,193,82]);

// Temple and desert mobs mix many schools. Where the encounter never
// identifies individual slots, leave them as anonymous members of the mob.
group(63,[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16],
  [3383,3384,3385,3386,3390,2611],'争书群侠',
  [87,193,141,149,95,85,81,188,88,190,179,94,172,143,132,207]);
group(68,[3,13],[2706],'昆仑弟子',[78,175],[257,258]);

// 281: the same old-woman sprite appears twice as the scene moves her.
for(const id of [0,9])person(73,id,[2644],'金花婆婆',15,15);
person(73,5,[2611],'流云使',174,153);
person(73,6,[2611],'辉月使',175,130);
person(73,7,[2611],'妙风使',173,149);

person(81,3,[3812],'令狐冲',35,35,[754]);
person(81,4,[2591],'陆大有',195,193);
immortalGroup(81,[5,6,7,8,9,10],[3372,3374,3375]);
person(81,12,[3578],'林平之',36,36);
person(81,14,[2603,2717],'嵩山弟子',198,84);
person(81,15,[2981],'岳不群',19,19);
group(81,[16,19],[2591],'华山弟子',[82,193]);
group(81,[17,20],[2595],'五岳弟子',[86,188]);
group(81,[18,22],[2599],'五岳弟子',[179,85]);
group(81,[21,23],[2603],'嵩山弟子',[84,141]);
group(81,[24,25],[2587],'泰山弟子',[95,134]);

group(87,[2,3,4,5,6,7,8,9,10,11,12,13],
  [2609,2610,3383,3384,3385,3386,3387],'寻宝客',
  [92,172,97,141,188,87,94,85,95,81,179,88]);

// 783/887: Xiang Wentian is first surrounded and later returns with Ren.
group(93,[0,1],[2710],'少林弟子',[96,194]);
person(93,7,[3586],'向问天',234,224);
group(93,[8,10,22],[3388],'日月教徒',[92,172,97]);
group(93,[9,23],[3385],'泰山弟子',[95,134]);
group(93,[11,12,13],[3386],'青城弟子',[81,95,76]);
group(93,[14,15,16,17,18],[3383],'五岳弟子',[84,86,82,141,149]);
group(93,[19,20,21],[3384],'师太',[83,194,197]);
person(93,27,[3039],'任我行',26,26);
person(93,28,[3608],'向问天',234,224);

// 375: the four challengers' costumes and dialogue faces also match war 167.
person(94,5,[2589],'吕正平',195,82);
person(94,6,[2708],'风良',192,78);
person(94,7,[2611],'范一飞',203,97);
person(94,8,[2701],'高三娘子',191,244);

person(95,1,[3184],'史秉文',178,138);
person(95,2,[3049],'黎刚',179,125);
person(95,3,[3185],'史秉光',177,141);

group(97,[3,4,5],[2632],'雪山弟子',[90,95,134]);
person(97,7,[3536],'丁不三',162,171);
person(97,8,[3536],'丁不四',163,165);

// 760: the trapped Mount Hua party and its Songshan attackers.
person(103,4,[3581],'岳不群',19,19);
group(103,[6,7,8,9,12],[2589],'华山弟子',[82,138,179,193,82]);
person(103,13,[3580],'成不忧',141,141);
person(103,14,[3580],'封不平',142,176);
group(103,[15,16,17,18,19,20,21,22,23,24,25,26],[2604],
  '嵩山弟子',[84,188,149,179,141,193,149,179,84,193,188,138]);

export function encounter(g,id,code,d,face){
  const entries=stages.get(g.sc)?.get(id);
  return entries?.find(row=>row.sprites.includes(code)&&(!row.script||row.script.includes(d[2])))?.role??null;
}
