// Match the existing scene costumes for these named combatants.
const knownActors=new Map([[111,177],[451,244]]);
const islandNinja=[48,58,20];

export function battleActor(g,war,unit){
  // The island event uses face 93, which points at a female character in the
  // HD library. Use the existing masked and dark-clothed combat bodies here.
  if(war===128&&!unit.ally&&unit.i>=497&&unit.i<=514){
    return islandNinja[(unit.i-497)%islandNinja.length];
  }
  return knownActors.get(unit.i)??g.face(unit.i);
}
