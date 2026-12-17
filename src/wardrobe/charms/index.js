import {T} from "./craft.js";
import * as packs from "./packs.js";
import * as mantles from "./mantles.js";
import * as ribbons from "./ribbons.js";
import * as bags from "./bags.js";
import * as jewels from "./jewels.js";

export const makers={...jewels,...bags,...ribbons,...mantles,...packs};
// Keep rigid parts on one set of weights at their attachment point.
// Straps, cords and the cloth around them still bend with the lamb.
const anchors={moonWatch:.752,starGazer:.63,acornCharm:.684,pearlShell:.627,
  sunCorsage:.68,morpho:.758,trailPack:.674,tulipBasket:.545};
export function makeCharm(id,worn=false){
  const root=new T.Group();
  root.position.x=.00792;
  root.name=id;
  makers[id](root,!!worn);
  if(anchors[id])for(const child of root.children){
    if(child.userData.catalogueFace)child.traverse(o=>{if(o.isMesh)o.userData.pinHeight=anchors[id]});
  }
  return root;
}
