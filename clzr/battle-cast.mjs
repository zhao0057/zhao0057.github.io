import {duelActor} from './duels.mjs';
// Match the existing scene costumes for these named combatants.
const knownActors=new Map([[111,177],[451,244]]);
const islandNinja=[48,58,20];

export function battleActor(g,war,unit){
  if(!unit.ally){
    if(war>=212&&war<=214&&unit.i>=461&&unit.i<=478)return 254;
    if(war>=215&&war<=217&&unit.i>=479&&unit.i<=496)return 255;
  }
  // The island event uses face 93, which points at a female character in the
  // HD library. Use the existing masked and dark-clothed combat bodies here.
  if(war===128&&!unit.ally&&unit.i>=497&&unit.i<=514){
    return islandNinja[(unit.i-497)%islandNinja.length];
  }
  return duelActor(g,war,unit)??knownActors.get(unit.i)??g.face(unit.i);
}
