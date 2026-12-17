import {noelBoots} from './christmas-boots.js';
import {makePair} from './shoe-kit.js';
import {sport} from './shoe-sport.js';
import {dress} from './shoe-dress.js';
import {garden} from './shoe-garden.js';
import {cozy} from './shoe-cozy.js';

export const collection={...sport,...dress,...garden,...cozy};
export function makeShoes(id){
  if(id==='noelBoots')return makePair(noelBoots,id);
  if(Object.hasOwn(collection,id))return makePair(collection[id],id);
}
