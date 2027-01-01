// The script, scene and battle tables use the DOS music table's zero-based
// index. Keep this representation everywhere, including while music is muted.
// Only filenames are one-based (slot 13 is GAME14.XMI -> HD14).
export function musicFile(cue){
  return Number.isInteger(cue)&&cue>=0&&cue<24?cue+1:null;
}

const WORLD=16,HOME=70,PROLOGUE=2;
export function sceneMusic(db,scene,from,current){
  if(scene<0){
    // A normal exit uses the score of the scene being left. A new world
    // session has no previous room and starts with the MOD's world theme.
    const exit=from>=0&&from!=null?db.scene[from]?.[6]:null;
    return musicFile(exit)?exit:WORLD;
  }
  const enter=db.scene[scene]?.[7];
  if(musicFile(enter))return enter;
  // -1 means keep playing on a real transition. A loaded save must not
  // inherit the title menu, a previous campaign or a fight. The opening
  // script sets cue 2 at home, including when replayed from a fresh start.
  if(from!=null&&musicFile(current))return current;
  return scene===HOME?PROLOGUE:WORLD;
}
