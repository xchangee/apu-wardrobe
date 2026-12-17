import {MathUtils} from 'three';
import {mid} from './binding.js';
// Offsets in thousandths of a bind-pose unit. The bow clears the horn
// and the flat cake plates sit on the hood. The rounded mitten has a
// radius near .120. Rest the inside of each grip at .104, in the padding.
// Move before baking the handle pivot, so the case still turns around it.
const offsets={
  bow:[53,1,35],rosebuds:[1,3,5],shortcake:[0,12,10],pudding:[0,14,10],macaron:[0,19,12],
  handtulips:[-7,-18,10],handkoi:[-8,-10,6],handpinwheel:[-7,-12,7],
  handhydrangea:[-8,-14,8],handbutterfly:[-8,-13,5],
  handgelato:[-67,-23,15],handboba:[-75,-48,5],handdango:[-27,-26,9],
  handcandy:[-30,-24,6],handpopsicle:[-38,-36,23],
  handsuitcase:[-17,-24,21],handbasket:[-12,-21,25],handlantern:[-10,-20,16],
  handwatering:[-14,-24,28],handradio:[-11,-20,23],
  handmoonbell:[-10,-18,11],handrocket:[-8,0,9],handballoon:[-3,-8,3],
  handmicrophone:[-26,-32,13],handwhale:[-29,-40,36],
  sunflower:[-10,-17,10],bread:[-11,-5,17],wand:[-9,-15,6],berry:[-11,-9,24],
  camera:[-12,-21,24],'camera-layered':[-14,-24,27],'camera-skirt':[-8,-22,31]
};
export function seatPiece(root,key){
  const delta=offsets[key];
  if(delta){
    const [x,y,z]=delta;
    root.position.x+=.001*x;
    root.position.y+=.001*y;
    root.position.z+=.001*z;
  }
}

// Broad bands pass over the shoulder cap. Bias only their sides toward
// the outside seam, carrying the braid and lining with the shell. Keep
// both floating ends, buckles and embroidery at their stitched positions.
// Bare coat, sleeveless layer, and raised sleeve cap respectively.
const widths={scarf:[.105,.06,.156],foxWrap:[.071,.077,.167],regatta:[.119,.12,.197],
  cityScarf:[.105,.06,.158]};
const pendants={pearlShell:.032,moonWatch:.025,acornCharm:.018};
export const overShoulder=(id,row)=>!!widths[id]||row?.type==='scarf';
export function settle(id,row,layer,fit){
  const sleeves=layer?.userData.coversArms;
  const width=widths[row?.type==='scarf'?'cityScarf':id]?.[sleeves?2:layer?1:0];
  const depth=!fit&&pendants[id];
  // The short bag and the wickerwork both sit above the toes. Take the
  // length out of the strap above the eyelet, so the hinge, clasp and all
  // of the basketry move together. Wide skirts already move them forward.
  const sling=!layer&&(id==='satchel'?.097:id==='tulipBasket'?.049:0);
  if(!width&&!depth&&!sling)return fit;
  const {abs,sign}=Math,{smoothstep}=MathUtils;
  return (geo,obj)=>{
    fit?.(geo,obj);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)-mid,y=p.getY(i),z=p.getZ(i);
      if(sling){
        const w=obj.userData.pinHeight?1:1-smoothstep(y,.682,.972);
        p.setY(i,y+w*sling);
        p.setZ(i,z+w*sling*.35*smoothstep(z,.074,.206));
      }else if(width){
        const side=smoothstep(abs(x),.252,.51);
        const w=side*(1-smoothstep(abs(z),sleeves?.178:.109,sleeves?.48:.399));
        p.setX(i,mid+x+sign(x)*width*w);
        p.setY(i,y+w*((id==='regatta'?.032:.016)+(sleeves?.022:0)));
        if(sleeves){
          const curve=smoothstep(abs(z),.045,.243)*(1-smoothstep(abs(z),.33,.504));
          const rear=id==='regatta'?smoothstep(-z,.24,.364)*smoothstep(y,.785,.926):0;
          p.setZ(i,z+.075*sign(z)*curve*side-.052*rear);
        }
      }else{
        // Use the same setback for a pendant and its eyelet. Keep the
        // linked chain continuous around the neck and over the shoulders.
        p.setZ(i,z-depth*smoothstep(z,.115,.365));
      }
    }
  };
}
