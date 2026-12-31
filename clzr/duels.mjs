// Match one existing appearance across the original room, lines and bout.
// Distinct Quanzhen disciples share face 209 in the source dialogue.
const roles={
  724:{scene:19,slot:5,sprite:3056,actor:95,lines:{2897:209,2898:209},war:220,opponent:291},
  726:{scene:19,slot:6,sprite:3053,actor:163,lines:{2900:209}},
  727:{scene:19,slot:4,sprite:3054,actor:76,lines:{2901:209}},
  731:{scene:36,slot:0,sprite:3020,actor:86,lines:{2897:209,2907:200},war:219,opponent:211}
};

export function duelScene(g,id,sprite,d){
  const role=roles[d[2]];
  if(role?.scene===g.sc&&role.slot===id&&role.sprite===sprite)return {actor:role.actor};
  return null;
}

export function duelPortrait(g,e){
  const role=roles[e.code];
  if(role?.scene===g.sc&&role.slot===e.id&&role.lines[e.n]===e.face)return role.actor;
  return null;
}

export function duelActor(g,war,unit){
  if(unit.ally)return null;
  for(const role of Object.values(roles)){
    if(role.scene===g.sc&&role.war===war&&role.opponent===unit.i)return role.actor;
  }
  return null;
}
