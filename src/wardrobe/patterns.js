// The packer and viewer call the same pattern cutters, including the versions
// folded underneath a scarf or widened to fit over a jacket.
import {hats} from "./hats.js";
import {clothes} from "./clothes.js";
import {accessories} from "./accessories.js";
import {shoes,held} from "./small.js";

export const patterns={head:hats,body:clothes,accessory:accessories,hand:held,feet:shoes};
export function cutsFor(slot,id){
  if(id==="camera")return [false,true,"skirt"];
  if(slot==="accessory"&&id==="satchel")return [false,true,"skirt","bib"];
  if(slot==="accessory"&&id==="pack")return [false,true,"skirt"];
  if(slot==="accessory"||["cardigan","sailor","coat","noelCoat"].includes(id))return [false,true];
  return [false];
}
export function fitFor(slot,id,body,acc){
  if(id==="camera")return body==="gingham"?"skirt":!!body;
  if(slot==="accessory"){
    if(body==="gingham"&&(id==="satchel"||id==="pack"))return "skirt";
    if(body==="denim"&&id==="satchel")return "bib";
    return !!body;
  }
  if(id==="noelCoat")return !!acc&&acc!=="pack";
  if(id==="cardigan")return acc==="scarf"||acc==="cape";
  return (id==="coat"||id==="sailor")&&!!acc&&acc!=="pack";
}
export const pieceKey=(id,fit)=>!fit?id:id+"-"+(fit===true?"layered":fit);
