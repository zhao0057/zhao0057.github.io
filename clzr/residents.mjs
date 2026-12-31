// A portrait number in a dialogue is not a unique map actor. Some pictures
// also contain a fraction of a prop. Only stage the known composites. Never
// modify the actual event array, collision flags, scripts, or save records.
import {speakerName} from './castnames.mjs';
// In 3842 the waiter explicitly directs guests to the innkeeper for a room.
// Event 1002 borrows a character's portrait. Keep it for these lines only.
const inns=new Set([1,3,40,60,61]);
const lodgingLines=[3843,3844,3845];
const pieces=new Map([
  // scene: original event index, cropped sprite, centre index, centre sprite
  [26,[[1,2859,0,2860],[1,2954,0,2955]]],
  [27,[[53,2852,54,2853]]],
  [29,[[0,2854,1,2855]]],
  [31,[[1,2858,0,2857]]],
  [35,[[1,3180,0,3181],[2,3182,0,3181]]],
  [48,[[1,3051,0,3050]]],
  [55,[[12,2892,13,2905],[14,2918,13,2905]]],
  [57,[[0,2847,1,2848]]],
  [58,[[9,2849,10,2850],[11,2851,10,2850]]],
  [69,[[1,3041,0,3040]]],
  [71,[[2,3395,3,3396],[4,3397,3,3396]]]
]);
const courtyard=new Map([
  // The guest at the door, the singers in the gallery and the occupants of
  // each room share talk face 224. Use existing full bodies, not new portraits.
  [7,213],[8,168],[20,178],[21,225],
  [2,167],[3,247],[4,220],[5,150],[6,136],[19,200],
  [14,202],[17,117],[29,119],[30,240],
]);
const palace=new Map([[4,238],[9,127],[10,77],[11,89],[12,189]]);
const diners=new Map([
  // sprite -> [one of the four cells, actor sheet, side]. A zero is a
  // table or sleeve fragment. Preserve the event even on these fragments.
  [2545,[3,37,-1]],[2546,[0,0,0]],[3205,[0,38,1]],[3206,[1,0,0]],
  [3142,[0,0,0]],[3145,[3,93,-1]],[3143,[1,108,1]],[3144,[2,0,0]],
  [3276,[0,0,0]],[3275,[3,113,-1]],[3277,[1,90,1]],[3278,[2,0,0]],
  [3280,[0,0,0]],[3279,[3,81,-1]],[3281,[1,231,1]],[3282,[2,0,0]],
  [3284,[0,0,0]],[3283,[3,94,-1]],[3285,[2,0,0]],
  [3291,[0,0,0]],[3290,[3,85,-1]],[3292,[1,230,1]],[3293,[2,0,0]],
  [3302,[0,49,1]],[3325,[1,0,0]],[2861,[3,35,-1]]
]);
const direction=[[0,0],[1,0],[1,1],[0,1]];
const tableSlot=prop=>prop>=1229&&prop<=1232?prop-1229:prop>=1265&&prop<=1268?prop-1265:-1;
export function roomRole(g,id,code,d,face){
  const s=g.sc;
  const pieceInfo=pieces.get(s)?.find(([index,pic])=>id===index&&pic===code);
  if(pieceInfo){
    const centre=g.event(pieceInfo[2]);
    // Only fold a live hit area into the central character if its script
    // and target are still identical after any later story change.
    const live=d[2]>0||d[3]>0;
    if(!live||(centre?.[5]>>1)===pieceInfo[3]&&d[2]===centre[2]&&d[3]===centre[3]){
      return {fragment:true,mainId:(centre?.[5]>>1)===pieceInfo[3]?pieceInfo[2]:null,name:live?g.who(({26:26,55:34,71:71})[s]??face):'',verb:live?'交谈':'查看'};
    }
  }
  if(code>=2629&&code<=2631)return {face:213,actor:99,name:'大雪怪'};
  if(code>=2638&&code<=2641&&s===10)return {face:215,actor:101,name:'彩雪蛛'};
  // Both invitations open on a line from Wei Xiaobao. His first line is
  // not the identity of the woman waiting for the player at home.
  if(s===70&&id===49&&code===3515&&d[2]===187)return {face:86,actor:g.db.faces[86],name:'阿珂'};
  if(s===70&&id===50&&code===3518&&d[2]===189)return {face:87,actor:g.db.faces[87],name:'苏荃'};
  if(s===7&&code===3098)return {face:212,actor:98,name:'大蟒蛇'};
  if(s===7&&code===3105)return {face:226,actor:104,name:'神雕'};
  if(s===24&&id>=2&&id<=7&&code>=2610&&code<=2612)
    return {face:203,name:'神龙教徒',actor:[97,172,92,97,179,172][id-2]};
  if(s===26&&id===0&&code===2955)return {face:26,name:'任我行',actor:26};
  if(s===26&&id===94&&code===3609)return {face:234,name:'向问天',actor:224};
  if(s===74&&id===12&&code===2567&&d[2]===416)return {face:39,name:'龙岛主',actor:39};
  if(s===74&&id===13&&code===2569&&d[2]===416)return {face:40,name:'木岛主',actor:40};
  if([19,23,32,47,48,75,98].includes(s)){
    // Peach Blossom Island courtship and the two routes after it.
    // The shifted facing frames have no individual face pointer in the MOD.
    const who=({4001:55,4002:56,3986:61,3985:60,4109:60,4119:57,3062:69})[code]
      ??(s===75&&id===36&&code===4000?69:undefined);
    if(who!=null)return {face:who,actor:g.db.faces[who],name:g.who(who)};
  }
  if(s===17&&code===3389)return {face:208,actor:id===13?190:[88,172,159,179,88,141,179,88,172,159][id-14]??88,name:'清兵'};
  if(s===17&&code===3403&&id>=5&&id<=12)return {face:227,name:'回部百姓',actor:[113,157,185,123,209,131,152,158][id-5]};
  if(s===17&&id===2&&code===3404)return {face:227,name:'回部百姓',actor:220};
  // 232 introduces one group in the village, then puts those same six
  // people outside the prison. Only sprite 3503 stays for recruitment.
  if((s===17||s===8)&&code===3503)return {name:'陈家洛',actor:116,face:75};
  if((s===17||s===8)&&[2985,2986,3028,3034,2945,3392].includes(code)){
    const actor=({2985:139,2986:139,3028:142,3034:180,2945:137,3392:164})[code];
    return {name:'红花会众',actor};
  }
  if(s===8&&id===8&&code===3146)return {name:'文泰来',face:151,actor:201};
  if(s===26&&id===55&&code===3039)return {face:26,name:'任我行',actor:26};
  if(s===26&&id===95&&code===3608)return {face:234,name:'向问天',actor:224};
  if(s===28&&id===14&&code===3194)return {face:114,name:'扫地老僧',actor:110};
  if(s===55&&id===3&&[787,798].includes(d[2]))return {name:'丹青生',verb:'交谈'};
  if(s===55&&[5,6].includes(id)&&d[2]===797)return {name:'秃笔翁',verb:'交谈'};
  if(s===55&&id===25&&d[2]===803)return {face:33,name:'黑白子',actor:33};
  if(s===55&&id===9&&[791,802].includes(d[2]))return {face:33,name:'黑白子',actor:33};
  if(s===55&&[20,21,22,23].includes(id)&&d[5]>0){
    const face=({20:33,21:31,22:32,23:34})[id];
    return {face,name:g.who(face),actor:face};
  }
  if(s===55&&id===8&&code===3024&&d[2]===789)return {face:31,name:'丹青生'};
  if(s===55&&[10,11].includes(id)&&d[2]===791)return id===10?{face:32,name:'秃笔翁'}:{face:31,name:'丹青生'};
  if(s===55){
    if([12,13,14,15].includes(id)&&[793,795].includes(d[2]))return {name:'黄钟公',verb:'交谈'};
    if([6,7].includes(id)&&[789,790].includes(d[2]))return {name:'秃笔翁',verb:'交谈'};
    if(d[2]===799)return {name:'酒坛',verb:'查看'};
  }
  if((s===24||s===102)&&id===1&&code===0&&d[2]===31)return {face:223,name:'行商',verb:'买卖'};
  if(s===2&&id===6&&d[2]===46)return {name:'水盆',verb:'查看'};
  if(code>=2553&&code<=2555){
    if(d[2]===31)return {name:'行商',face:223,verb:'交易'};
    if(d[2]===1002&&inns.has(s))return {name:'掌柜',face:223,actor:g.db.faces[111],verb:'投宿'};
    if(d[2]===30)return {name:'掌柜',face:223,verb:'投宿'};
  }
  if(code===3042||code===3043){
    if(s===69&&courtyard.has(id))return {name:'丽春院姑娘',actor:courtyard.get(id),face:224};
    if(s===12&&palace.has(id))return {name:'灵鹫宫弟子',actor:palace.get(id),face:240};
    if(s===52){
      if(d[2]===538)return {name:'阿朱',face:104};
      if(d[2]===539)return {name:'阿碧',face:105,actor:168};
      if(id===4||id===13)return {name:'侍女',actor:id===4?117:128};
    }
  }
  if(s===69){
    if(code===4105&&d[2]===84)return {name:'汪帮主',actor:175};
    if(code===3186&&d[2]===85)return {name:'客人',actor:226};
    if(code===3040&&d[2]===83)return {name:'客人',actor:233};
  }
  if(s!==70&&[2545,2546,3205,3206].includes(code))return null;
  const piece=diners.get(code);
  if(!piece)return null;
  const slot=tableSlot(g.layer(1,d[9],d[10])>>1);
  if(piece[0]!==slot)return null;
  const [dx,dy]=direction[slot],ax=d[9]-dx,ay=d[10]-dy;
  const seat={ax,ay,side:piece[2],slot};
  if(code===2545||code===2546)return {face:37,name:'狄云',seat,verb:'交谈'};
  if(code===3205||code===3206)return {face:38,name:'石破天',seat,verb:'交谈'};
  if(code===3302||code===3325)return {face:49,name:'虚竹',seat};
  if(code===2861)return {face:35,name:'令狐冲',seat};
  return {name:code>=3142&&code<=3145?'丐帮弟子':'酒客',actor:piece[1]||undefined,seat,verb:'听听'};
}
export function talkName(g,scene,face,line){
  return roomSpeaker(g,scene,face,line)??speakerName(g,scene,face,line)??g.who(face,scene);
}
function roomSpeaker(g,scene,face,line){
  if(scene===69&&face===224)return '丽春院姑娘';
  if(face===111&&inns.has(scene)&&lodgingLines.some(id=>line===g.db.talk[id]))return '掌柜';
  if(face===223&&(line===g.db.talk[2975]||line===g.db.talk[2976]))return '行商';
  return null;
}
export function seatTarget(view,ev){
  const {ax,ay}=ev.seat,g=view.g;
  if(ev.active)return ev;
  // Partial images of the same table may have no handlers. Clicks on the
  // other drinker can use the shared, live talk handler of this exact table.
  for(const [dx,dy] of direction){
    const e=view.eventInfo(g.idAt(ax+dx,ay+dy));
    if(e?.active&&e.seat?.ax===ax&&e.seat.ay===ay&&e.d[2]>0&&e.d[3]<=0)return e;
  }
  return null;
}
export function roomTarget(view,ev){
  if(!ev)return null;
  // Composite thrones fill two or three solid cells. A side with its own
  // live script keeps it. Otherwise use the actual centre dispatch slot,
  // preserving which part the player is facing for proximity and items.
  if(ev.fragment&&ev.mainId!=null){
    if(ev.active){
      // After the challenge all four qin cells say 795. Two guests now
      // block the left end. A click on that end must reach the host.
      if(view.g.sc===55&&ev.id===12&&ev.d[2]===795&&!view.g.near(ev.x,ev.y).some(p=>view.g.pass(p.x,p.y))){
        const host=view.eventInfo(ev.mainId);
        if(host?.active&&host.d[2]===795&&view.g.idAt(host.x,host.y)===host.id)return host;
      }
      return ev;
    }
    const center=view.eventInfo(ev.mainId);
    if(center?.active&&view.g.idAt(center.x,center.y)===center.id&&
       Math.abs(center.x-ev.x)+Math.abs(center.y-ev.y)===1){
      return {...center,x:ev.x,y:ev.y,via:ev.id};
    }
    return null;
  }
  // In Li Chun Yuan two women interrupt Tian Boguang. While he is there
  // the back seat is enclosed on all four sides. Use the live group scene
  // at the front. It reverts to the ordinary line once he has gone.
  if(view.g.sc===69&&ev.id===29&&ev.code===3042&&ev.d[2]===873){
    const front=view.eventInfo(30);
    if(front?.code===3042&&front.d[2]===871&&view.g.event(28)?.[2]===871)return front;
  }
  if(ev.seat)return seatTarget(view,ev);
  return ev;
}

// Uniformed groups still belong to their faction. Match an appearance to
// the original room, slot and costume. No RNG, player position or save keys.
// A later script that replaces the occupant must not inherit the uniform.
const groups=new Map([
  [8, [[3046],{0:88,1:190,2:172,13:88,14:159,15:88}]],
  [16,[[3075,3076],{6:91,7:65,8:207,9:96,12:65,13:207,14:91,17:96,18:65,20:96}]],
  [19,[[3053,3054,3056],{4:95,5:163,6:175}]],
  [25,[[2589,2590,2591],{58:82,59:143,60:149,61:138,62:193,63:82,64:228,65:149,66:179,67:82,68:193,69:179,70:82,71:138}]],
  [31,[[2597,2598,2600],{2:83,3:129,4:197,5:194,6:83,7:197}]],
  [33,[[2698,2701],{3:77,4:238,5:117,6:77,7:127,8:200,9:77,10:89}]],
  [35,[[3183,3184,3185,3186],{4:87,5:92,6:179,7:87,8:188,9:172,10:87,12:94,13:92,14:87}]],
  [39,[[2632,2633,2635],{0:90,1:95,2:76,5:76,6:90,7:134,8:95}]],
  [48,[[3046,3047,3049],{2:94,3:132,4:88,5:190,6:138,7:94,8:132,9:94,10:138,11:88,23:138,24:94}]],
  [51,[[3132,3133,3136,3137,3138,3139,3140,3141],{0:93,1:196,2:211,3:173,4:93,5:108,6:173,7:211,8:93,9:196,10:93,11:211,12:211,13:93,15:196,16:211,17:173,18:93,19:108}]],
  [56,[[3046,3048],{0:190,3:138}]],
  [57,[[2589,2590,2591],{2:82,3:138,4:179,15:193}]],
  [58,[[2593,2594,2596],{0:86,1:188,2:231,12:86,13:188,20:143}]],
  [59,[[3399,3401],{2:138,3:85,4:230,5:241,6:94,7:188,8:143,9:142,10:82,11:80,12:179,13:132}]],
  [71,[[3391,3392,3394],{5:97,6:92,7:97,8:172,9:97,10:92,11:97,12:172,13:92,14:97,15:92,16:97,17:172,18:92}]],
  [76,[[2702,2703],{7:94,8:138,9:142,10:94}]],
  [94,[[2594],{0:86,1:188}]],
  [96,[[3399,3400],{1:85,2:188,3:87,4:85,5:87,6:85,7:188,8:87}]]
]);
const masters={28:34,29:33,30:31,31:32,33:139,35:224,36:163,37:237,38:222,39:175,53:20,54:23,57:77};
const masterCodes={28:3036,29:3032,30:3024,31:3028,33:3058,35:3058,36:3058,37:3058,38:3058,39:3058,53:2977,54:2985,57:2699};
const invaders=[[141,149,179,172],[188,190,138,143],[179,193,172,141],[149,172,141,179]];
export function ensembleRole(g,id,code,role,d){
  const s=g.sc;
  if(s===25&&code===masterCodes[id]&&d[2]<=0){
    const actor=masters[id];
    return {actor,name:code===3058||code===2699?'全真门人':g.who(actor),face:actor};
  }
  if(s===104&&id>=3&&id<=39&&code>=3627&&code<=3630){
    // Last standing commander and four distinct ranks. Do not vary
    // his appearance as the encounter changes.
    return {actor:id===3?160:id===12?193:invaders[Math.floor((id-4)/9)][(id-4)%4],uniform:true};
  }
  if(s===26&&code>=2944&&code<=2946&&(id===82||id>=6&&id<=35))
    return {actor:id===82?92:id===28?172:[92,172,179,97,92,179,172][(id+code)%7],uniform:true};
  const a=groups.get(s);
  if(!a||!a[0].includes(code)||a[1][id]==null||role?.seat)return null;
  return {actor:a[1][id],uniform:true};
}
const assembly={2711:96,2699:77,2945:92,3020:231,3047:88,3054:95,3149:76,
  3184:87,3379:91,3399:85,3392:97,2667:94,3028:32,2613:175,2614:83,3062:65,
  3076:207,3039:26,3147:50,3060:63,2568:40,2648:18,4005:62};
export function silentBody(scene,prop,x,y){
  if(scene===19&&x===37){
    if(y===22&&prop===2698)return 77;
    if(prop===3057)return ({23:222,24:237,26:224,27:165,28:57})[y];
  }
  if(scene===104&&x>=22&&x<=32&&y>=15&&y<=18)return assembly[prop];
}
