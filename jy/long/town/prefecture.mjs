import {cities} from './prefecture-cities.mjs';
import {streets} from './prefecture-streets.mjs';
import {estates} from './prefecture-estates.mjs';
import {jingzhou} from './prefecture-jing.mjs';

// Only the towns with completed, authored street plans take this branch.
// A missing plan leaves the previous layout and all of its stops intact.
export function layoutPrefecture(place,stops,seed,kit){
    if(place.id==='jing')return jingzhou(place,stops,seed,kit);
    if(Object.hasOwn(cities,place.id))return cities[place.id](place,stops,seed,kit);
    if(Object.hasOwn(streets,place.id))return streets[place.id](place,stops,seed,kit);
    if(Object.hasOwn(estates,place.id))return estates[place.id](place,stops,seed,kit);
    return null;
}
