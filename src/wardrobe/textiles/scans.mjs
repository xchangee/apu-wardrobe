import fs from "node:fs";
import {packLoops} from "./loops.mjs";

// Source scans are tileable sets. The colour keys describe the yarn in each
// swatch, independent of the tint of a particular piece of the wardrobe.
const scans=[
  // [asset, width, reflectance mean, contrast, occlusion mean]
  ["denmin_fabric_02",1024,70,.82,200],
  ["gingham_check",1024,121,1,243],
  ["caban",768,122,3.6,239],
  ["terry_cloth",640,72,3.2,216],
  ["cotton_jersey",512,176,6.7,235],
  ["knitted_fleece",768,78,1.65,230],
  ["wool_boucle",640,110,.23,224]
];
const clip=x=>Math.min(255,Math.max(0,Math.round(x)));

async function encode(sharp,[id,size,mid,gain,aoMean]){
  const read=async(suffix,rgb=false)=>{
    const file=fs.readFileSync(new URL(id+suffix+".jpg",import.meta.url));
    const tex=sharp(file).resize(size,size,{fit:"fill",kernel:"lanczos3"});
    return (rgb?tex.toColourspace("srgb"):tex.greyscale()).raw().toBuffer();
  };
  const [base,norm,rough,ao]=await Promise.all([
    read("",true),read("_nor_gl",true),read("_rough"),read("_ao")
  ]);
  const pixels=size*size,albedo=Buffer.alloc(pixels),surface=Buffer.alloc(pixels*3);
  for(let i=0;i<pixels;i++){
    const k=i*3;
    // The red channel separates the green checks from the undyed cotton.
    // Keep the scanned warp/weft coverage as a dye mask.
    if(id==="gingham_check"){
      albedo[i]=clip((base[k]-29)*1.18);
    }else{
      const Y=base[k]*.299+base[k+1]*.587+base[k+2]*.114;
      albedo[i]=clip(196+(Y-mid)*gain+(ao[i]-aoMean)*.58);
    }
    // Three.js reads occlusion from red and roughness from green.
    surface[k]=clip(224+(ao[i]-aoMean)*2.1);
    surface[k+1]=clip(rough[i]*.94+38);
    surface[k+2]=0;
    if(id==="denmin_fabric_02"){
      norm[k]=clip(norm[k]+11);
      norm[k+1]=clip(norm[k+1]+5);
    }
  }
  const output=async(data,pass,channels,quality)=>{
    const pixels=await sharp(data,{raw:{width:size,height:size,channels}})
      .webp({quality,smartSubsample:true,effort:3}).toBuffer();
    return '<img data-fabric="'+id+'" data-pass="'+pass+'" alt="" src="data:image/webp;base64,'+pixels.toString("base64")+'">';
  };
  return (await Promise.all([output(albedo,"weave",1,94),output(norm,"normal",3,95),
    output(surface,"surface",3,86)])).join("");
}
export async function packScans(sharp){
  const credits=scans.map(([id])=>"https://polyhaven.com/a/"+id).join(" ");
  const images=await Promise.all([...scans.filter(s=>s[0]!=="wool_boucle").map(s=>encode(sharp,s)),packLoops(sharp)]);
  return "<!-- CC0 textiles: "+credits+" -->"+images.join("");
}
