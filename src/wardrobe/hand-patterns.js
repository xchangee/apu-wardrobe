import {garden} from './hand-garden.js';
import {treats} from './hand-treats.js';
import {journey} from './hand-journey.js';
import {toys} from './hand-toys.js';
export const handPatterns=Object.fromEntries(
  Object.entries({...garden,...treats,...journey,...toys}).map(([key,make])=>['hand'+key,make])
);
