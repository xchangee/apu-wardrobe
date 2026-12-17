import {plateau,plateauLayer} from './edition-c-541.js';
import {southwest,swLayer} from './edition-c-511.js';
import {central,centralLayer} from './edition-c-466.js';
import {east,shellHem} from './edition-c-406.js';
import {handwork} from './edition-c-core.js';
import {north,iceCoat} from './edition-c-361.js';
const charts={...north,...east,...central,...southwest,...plateau};
const layered={405:iceCoat,424:shellHem,...centralLayer,...swLayer,...plateauLayer};
export function editionC(g,row,cut){
  const spec=row.tucked&&layered[row.n]||charts[row.n];
  if(spec)return handwork(g,row,cut,spec);
  return '';
}
