// The source uses the same graphic for unrelated people (and several
// different graphics for a single person as the scene advances). Resolve
// these only at their matching scene, event slot and original graphic.
const actors=new Map();
function cast(sc,id,sprites,face,actor,name,verb){
  for(const code of [].concat(sprites))actors.set((sc*200+id)*8192+code,{face,actor,name,verb});
}
// The tea-house scene (740) leads to the Qingcheng attack.
cast(1,26,3812,35);
cast(1,25,3386,200,81,'青城弟子');
cast(1,28,3386,200,76,'青城弟子');
cast(8,13,4120,151,201,'文泰来');
// The Ming leaders are seated before the rescue. Speaker 11, not the
// generic robe, identifies the man on the left in 261.
cast(11,90,2726,11);
cast(11,9,2689,169,170,'空闻');
cast(11,3,2726,11);
cast(11,6,2667,10);
cast(11,108,2642,9);
cast(11,77,2651,194,80,'明教弟子');
cast(11,78,2651,194,85,'明教弟子');
// 227 pits the six Mongol guests of war 74 against the heroes.
cast(19,18,4108,62);
cast(19,21,4106,160,91,'达尔巴');
for(const [id,code,actor] of [[14,3401,234],[15,2947,204],[19,3381,140],[20,3381,149]])
  cast(19,id,code,217,actor,'蒙古高手');
cast(24,7,2609,203,92,'神龙教徒');
// The four villains reappear together at Shaolin after the encounter
// at Wuliang (521, battle 191). The staff has a second facing frame.
for(const [slot,body,face] of [[1,3563,44],[2,3564,100],[3,2665,99],[4,3993,98]]){
  cast(99,slot,body,face);
  if(slot<=2)cast(28,67-slot,body,face);
}
// The same Five Mountains leaders occupy the other end of the hall in
// war 218, and are gathered by their own disciples at the Songshan meet.
cast(27,24,2616,21);
cast(27,25,2615,20);
cast(27,26,2614,23);
cast(27,27,2613,19);
cast(27,28,2617,195,82,'华山弟子');
cast(28,77,2617,195,82,'华山弟子');
cast(28,78,2983,22);
cast(28,79,3581,19);
cast(28,80,2967,21);
cast(28,81,2963,23);
cast(28,82,2975,20);
cast(28,63,2665,99);
cast(28,64,4106,98);
cast(28,62,3042,105,144,'燕子坞侍女');
cast(28,68,3042,104,213,'阿朱');
cast(28,69,4120,50);
cast(28,70,4108,103,91);
cast(28,67,3566,113);
// 242: Chen and the Red Flower Society rescue Wang Weiyang. The older
// man stands up once Zhang Zhaozhong is defeated.
cast(38,2,[2727,2659],235,133,'王维扬');
cast(38,7,3525,75,116,'陈家洛');
for(const [id,code,actor] of [[3,2985,139],[4,3029,142],[5,3393,164],[6,2946,137]])
  cast(38,id,code,152,actor,'红花会众');
cast(40,39,3575,36);
cast(40,46,3575,36);
cast(40,38,3583,79);
cast(40,48,3583,79);
cast(40,33,4107,106,177,'王元霸');
cast(40,27,3579,195,82,'华山弟子');
cast(40,37,3579,195,82,'华山弟子');
cast(42,2,3376,211,102,'莽牯朱蛤','查看');
// 883: the family confronts Linghu Chong in Fuzhou.
cast(56,7,2981,19);
cast(56,8,3583,79);
cast(56,9,3576,36);
cast(62,5,[2966,2963],137);
cast(62,3,3398,138);
// 89: the three opponents are the same trio as in battle 136.
cast(76,0,3146,229,171,'陈永华');
cast(76,1,2978,150);
cast(76,2,3153,139);
cast(76,11,3515,86);
// 346 removes the attacker immediately after battle 161.
cast(80,0,3533,184,139,'玉真子');
cast(80,6,2682,185,243,'穆人清');
cast(80,11,3531,91,168,'温青青');
cast(92,11,3026,165);
cast(99,8,3026,101);
cast(100,3,3113,250,236,'智光大师','查看');

// Vary ranks inside a unit using the outfit sheets of the corresponding
// faction. The repeating pattern is tied to each standing tile, so pan,
// reload, player movement and respawn do not reshuffle costumes.
const ranks=new Map();
function rank(sc,first,last,code,name,face,wardrobe){
  for(let i=first;i<=last;i++)ranks.set(sc*200+i,{code,name,face,wardrobe});
}
rank(11,11,18,2706,'昆仑弟子',192,[78,82,143,138,175]);
rank(11,20,27,2702,'崆峒弟子',193,[94,156,132,179,123]);
rank(11,29,35,2591,'华山弟子',195,[82,138,143,228,193]);
rank(11,36,46,2713,'少林弟子',210,[96,194,207,196,125]);
rank(11,48,56,2701,'峨嵋弟子',191,[77,129,197,83,127]);
rank(11,58,64,2696,'武当弟子',190,[95,76,134,163,175]);
rank(27,29,34,2601,'嵩山弟子',198,[84,141,149,179,188]);
rank(27,35,38,2599,'恒山弟子',197,[83,129,194,197,77]);
rank(27,39,42,2595,'衡山弟子',196,[86,138,143,193,188]);
rank(27,43,46,2586,'泰山弟子',199,[95,134,175,163,141]);
rank(27,47,50,2590,'华山弟子',195,[82,138,143,228,193]);
rank(28,1,6,2710,'少林弟子',210,[96,194,207,196,125]);
rank(28,26,33,2710,'少林弟子',210,[96,194,207,196,125]);
rank(28,49,58,3133,'丐帮弟子',207,[93,196,108,173,211]);
rank(40,34,35,3049,'侍卫',228,[88,172,159,190,179]);
rank(40,49,53,2591,'华山弟子',195,[82,138,143,228,193]);
rank(48,25,26,3047,'铁掌帮众',228,[94,138,88,132,190]);

// During a cut, several scripts place the next copy of an actor before
// clearing the former. Only suppress the old pose while the new one is
// really on stage. These guards do not change collision, targets or scripts.
const changes={
  740:[[22,3571,27,3571]],
  210:[[11,3096,5,3105]],
  469:[[0,3050,22,3994]],
  232:[[0,3502,4,3523]],
  375:[[9,3514,4,3535]],
  523:[[11,2687,5,2687]],
  529:[[20,3157,17,3156],[20,3157,15,3154]],
  268:[[90,2726,3,2726],[104,2642,108,2642]],
  280:[[91,2659,101,2658],[92,2662,111,2662]],
  766:[[25,3581,36,4111],[23,3039,33,4107],[24,3509,38,3583],[26,3577,39,3575],[8,3582,41,3582]],
  772:[[25,3581,47,4111],[44,3571,48,3583],[45,3578,46,3575]]
};
export function behindCut(g,script,event){
  const poses=changes[script];
  if(!poses||!event)return false;
  return poses.some(([id,code,next,pose])=>event.id===id&&event.code===code&&g.event(next)?.[5]===pose*2);
}

// Correct identities for the scripted crowds that are placed after the
// scene's original event table is built. Keep these matches narrow: event id,
// sprite and current script state all have to agree.
export function procession(g,id,code,d,face){
  const scene=g.sc;
  const who=code>0&&actors.get((scene*200+id)*8192+code);
  if(who)return {face:who.face,actor:who.actor??g.db.faces[who.face],name:who.name??g.who(who.face),
    verb:who.verb??'交谈'};


  const group=ranks.get(scene*200+id);
  if(group&&code===group.code&&d[2]===0){
    const {face,name,wardrobe}=group;
    return {name,face,actor:wardrobe[(d[9]+2*d[10])%wardrobe.length],uniform:true};
  }
  // 227 stages the guest assembly at Chongyang Palace. The seven 3058 slots
  // are the Quanzhen row behind the named speakers, not copies of Qiu Chuji.
  if(scene===19&&code===3058&&d[2]===0){
    const actors={1:175,11:163,2:95,12:175,3:163,13:95,10:175};
    if(id in actors)return {name:'全真教徒',actor:actors[id]};
  }

  // The active Xuanci is id 12 (script 702). Three inactive 2686 slots are
  // repeated monks in the Shaolin line and should use the disciple identity.
  if(scene===28&&code===2686&&d[2]===0&&[0,34,35].includes(id))
    return {name:'少林弟子',face:210,actor:[96,194,207,196,125][(d[9]+2*d[10])%5]};

  return null;
}
