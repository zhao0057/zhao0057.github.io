// Dialogue blocking uses the original scene slots, independent of the portrait,
// the position of the text box and the interaction cell of a shared table.
// H is the traveller, also the position of a companion speaking from the party.
import {DIR,heroFace} from './game.mjs';
const H=-1;
const pair=(a,b,...others)=>[[a,b],[b,a],...others];
const cues=new Map();
function stage(scene,script,ranges){
  const lines=new Map();
  for(const [first,last,looks] of ranges){
    for(let n=first;n<=last;n++)lines.set(n,looks);
  }
  cues.set(script,{scene,lines});
}

// 李莫愁 addresses the smith before the traveller calls out from off camera.
stage(45,842,[
  [3350,3352,pair(3,5,[4,3],[H,3])],
  [3353,3355,pair(3,H,[4,3],[5,3])],
  [3356,3356,[]],
]);
stage(45,845,[[3364,3377,pair(5,H)],[3393,3393,[]]]);
stage(95,362,[[1365,1368,pair(7,8)]]); // 闵子华 and 洞玄

// 胡青牛 and 王难姑 talk to each other, then to the visitor. Slot 2 only
// exists between the reveal and the fight. Its last voice is off stage.
stage(44,305,[
  [1064,1066,pair(0,1)],
  [1067,1068,pair(H,0,[1,H])],
  [1069,1069,pair(2,0,[1,2],[H,2])],
  [1070,1071,pair(0,1,[2,0],[H,2])],
  [1072,1072,pair(H,2,[0,H],[1,H])],
  [1073,1073,[]],
  [1074,1075,pair(0,H,[1,H])],
  [1076,1076,pair(1,H)],
  [1077,1078,pair(0,H,[1,H])],
  [1079,1080,pair(0,1)],
  [1081,1081,pair(H,0,[1,H])],
  [1082,1082,pair(0,1)],
  [1083,1083,pair(1,H,[0,H])],
]);
stage(57,749,[[2983,2985,pair(5,6)],[2986,2987,pair(H,5)]]); // 岳灵珊
stage(52,541,[ // 段誉 keeps looking at 王语嫣 through the interruption.
  [2270,2270,pair(20,2)],[2271,2271,[[H,20],[20,2]]],
  [2272,2272,pair(20,2)],[2273,2273,pair(2,20,[1,20])],[2274,2274,pair(1,20)],
]);
stage(92,249,[[708,708,pair(0,2)],[709,710,pair(2,1)],[711,713,pair(0,1)]]);
// The seven teachers take turns speaking to 郭靖.
stage(6,456,[
  [1676,1676,pair(7,H)],[1677,1678,pair(1,7)],[1679,1679,pair(5,7)],
  [1680,1680,pair(4,7)],[1681,1682,pair(2,7)],[1683,1683,pair(6,7)],
  [1684,1684,pair(3,7)],[1685,1686,pair(7,H)],[1687,1688,pair(0,7)],
  [1689,1689,pair(H,7)],
]);

// The two men at the inn share face 200. Seats 11/13 and 20/22 are
// cleared when the actors regroup on the floor after the fight.
stage(1,740,[
  [2917,2917,pair(11,13)],[2918,2918,pair(20,22)],
  [2920,2920,pair(22,20)],[2919,2919,pair(13,11)],
  [2921,2926,pair(23,11,[13,23])],[2927,2927,pair(H,23)],
  [2928,2930,pair(20,22)],[2931,2931,pair(25,23,[28,23])],
  [2932,2933,pair(H,23)],[2934,2934,pair(26,23)],
  [2935,2936,pair(H,26,[27,H])],[2937,2937,pair(27,H)],
  [2938,2938,pair(H,26,[27,H])],[2939,2940,pair(26,23)],
  [2941,2941,[[H,23],[27,23]]],
]);
stage(69,871,[
  [3397,3399,pair(28,29,[30,28])],[3400,3402,pair(28,H)],
  [3403,3405,pair(31,28)],[3406,3406,pair(28,H)],[3407,3407,[]],
  [3408,3414,pair(28,H)],
]);
stage(74,398,[
  [1535,1535,pair(2,H,[3,H])],[1536,1539,pair(3,H,[2,H])],
  [1540,1541,pair(2,H,[3,H])],[1542,1543,pair(3,H,[2,H])],
  [1544,1547,pair(2,H,[3,H])],[1548,1548,pair(3,H,[2,H])],
]);

// Clicking any of the six rescuers runs 237. Only slot 20 is 陈家洛,
// even though a second member has been assigned the same dialogue face.
stage(8,237,[[623,628,pair(20,H)]]);
// 令狐冲 speaks from the party on the return to 华山. 陆大有 exits
// before 3049, so there is no longer a listener in slot 15.
stage(57,759,[[3044,3048,pair(15,H)]]);
// On 思过崖, the compliment is for 令狐冲. The next voice is 陆大有
// calling to him. The intervening farewell is spoken off stage.
stage(81,754,[[2999,2999,pair(H,3)],[3000,3000,pair(3,4)],[3001,3001,[]]]);
// The grandson shares a face with a guard. At the grove 绿竹翁 walks
// indoors (slot 41) to show the score, then returns to his original spot.
stage(40,766,[
  [3079,3079,pair(23,30)],[3095,3095,pair(41,40,[33,41])],[3099,3099,pair(8,33)],
]);
stage(80,346,[[1270,1273,pair(0,H)]]); // 玉真子 challenges the traveller.
stage(95,322,[[1159,1160,pair(1,2,[3,2])],[1161,1161,pair(3,2,[1,3])]]);

// A few guest sheets were designed with a fixed sleeve or scar. Only a
// verified second identity may turn, and only while it has a real target.
// Key each exception by room, body slot, original sprite, face and sheet.
const standIns={
  '19/0/3057/123/139':[721],                         // 马钰
  '19/6/3053/209/163':[726],                         // 全真弟子
  '40/23/3039/106/177':[762,763,766,767,774],        // 王元霸 at home
  '40/33/4107/106/177':[766],                        // after moving to the grove
  '45/5/3511/236/177':[842,845],                     // 冯默风
  '47/3/2703/120/125':[480],                         // 樵夫 before and after passage
  '47/10/2702/120/125':[491],
  '57/15/2591/195/193':[750,759],                    // 陆大有
  '80/0/3533/184/139':[346],                         // 玉真子
  '81/4/2591/195/193':[754],                         // 陆大有 at 思过崖
  '95/2/3049/179/125':[322],                         // 黎刚
  '95/8/3054/180/139':[362],                         // 洞玄
};
function borrowedSheet(g,o,e){
  if(o.hero||o.ev?.id!==o.slot)return false;
  const key=[g.sc,o.slot,o.ev.code,o.face,o.actor??g.db.faces[o.face]].join('/');
  // The village smith has a sequence of alternating offers and item
  // handoffs. The actual event must still be active on this same anvil.
  if(key==='70/45/3511/236/177')return e.id===45&&e.code>=847&&e.code<=868&&
    (o.ev.d[2]===e.code||o.ev.d[3]===e.code);
  return standIns[key]?.includes(e.code)??false;
}

// Only follow voices in the same uninterrupted run of dialogue. A branch,
// camera move, fight, appearance or narration separates the two runs. Do not
// guess a listener at a three-way handoff or when a repeated line is ambiguous.
const speakers=new WeakMap();
function partner(g,e){
  if(speakers.has(e))return speakers.get(e);
  const row=g.db.events[e.code]??[],voice=f=>heroFace(f)?H:g.speaker(f);
  const current=voice(e.face),matches=new Set();
  let run=[];
  const finish=()=>{
    for(let i=0;i<run.length;i++){
      if(run[i].n!==e.n||run[i].who!==current)continue;
      let left=i-1,right=i+1;
      while(left>=0&&run[left].who===current)left--;
      while(right<run.length&&run[right].who===current)right++;
      const prev=run[left]?.who,next=run[right]?.who;
      if(prev!=null&&next!=null&&prev!==next){
        // A sustained exchange A-B-A followed by a new voice C.
        const reply=run[left-1]?.who===current,lead=run[right+1]?.who===current;
        matches.add(reply===lead?null:reply?prev:next);
      }else matches.add(prev??next??null);
    }
    run=[];
  };
  for(let i=0;i<row.length;){
    const op=row[i];
    if(op===1&&row[i+3]!==2&&!/^\s*[＜〈]/.test(g.db.talk[row[i+1]])){
      run.push({n:row[i+1],who:voice(row[i+2])});
    }else if(op!==0)finish();
    i+=g.db.sizes[op]||1;
  }
  finish();
  const answer=matches.size===1?[...matches][0]:null;
  speakers.set(e,answer);
  return answer;
}

function infer(g,e,actors){
  const from=heroFace(e.face)?H:e.face,to=partner(g,e);
  const trigger=actors.get(e.id);
  const direct=trigger&&trigger.ev?.id===e.id&&
    (trigger.ev.d[2]===e.code||trigger.ev.d[3]===e.code);
  // A sole reply from the person the traveller actually interacted with.
  if(to==null){
    if(!direct||from===H)return [];
    // Lodging uses speaking face 111 on the counter sprite (face 223).
    // The other merchants in the room must stay at their own counters.
    const clerk=e.code===1002&&from===111&&trigger.face===223&&trigger.counter&&
      trigger.ev.code===2553&&e.n>=3843&&e.n<=3845;
    return trigger.face===from||clerk?pair(e.id,H):[];
  }
  const locate=face=>{
    if(face===H)return H;
    let slot;
    for(const [id,o] of actors){
      if(o.face!==face||o.hero)continue;
      if(id===e.id&&direct&&(from===H||to===H))return id;
      if(slot!==undefined)slot=null;
      else slot=id;
    }
    return slot;
  };
  const a=locate(from),b=locate(to);
  if(a==null||b==null||a===b)return [];
  const one=actors.get(a),two=actors.get(b);
  if(!one||!two)return [];
  // Voice-only party members and remote namesakes must not recruit an NPC
  // across the map. Long scripted camera cuts are handled by the cues above.
  if(Math.abs(one.x-two.x)+Math.abs(one.y-two.y)>10)return [];
  return pair(a,b);
}

// Match the actual foot positions in View.draw, including table placement,
// displaced furniture and the traveller's temporary clearance at a bench.
function point(o,clearance){
  const dx=o.hero?clearance:o.counter?-32:o.floor?.[0]??(o.desk?24:0);
  const dy=o.seat?-6-(o.actor===108?22:0):o.counter?-28:o.floor?.[1]??(o.desk?-37:3);
  return [(o.x-o.y)*64+(o.offset||0)+dx,(o.x+o.y)*32-(o.rise||0)+dy];
}

export function dialogueGaze(g,e,objects,clearance=0){
  if(!e||e.side===2||g.sc<0)return null;
  const cue=cues.get(e.code);
  const fixed=cue?.scene===g.sc?cue.lines.get(e.n):null;
  if(!fixed&&/^\s*[＜〈]/.test(e.text))return null;
  const actors=new Map();
  for(const o of objects){
    if(o.hero)actors.set(H,o);
    else if(o.slot!=null)actors.set(o.slot,o);
  }
  const turns=new Map();
  for(const [from,to] of fixed??infer(g,e,actors)){
    const a=actors.get(from),b=actors.get(to);
    if(!a||!b)continue;
    const [x,y]=point(a,clearance),[tx,ty]=point(b,clearance);
    if(Math.abs(tx-x)<1)continue;
    // The traveller has a rear sheet. Other actors only have two sides.
    const rear=a.hero&&ty<y;
    const dir=tx<x?(rear?DIR[2]:DIR[3]):(rear?DIR[0]:DIR[1]);
    turns.set(a,{dir,borrowed:borrowedSheet(g,a,e)});
  }
  return turns;
}
