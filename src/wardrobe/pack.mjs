import {cityAssets} from './city-pack.mjs';
import fs from "node:fs";
import sharp from "sharp";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {items,slots,christmas} from "./catalog.mjs";
import {charmIds} from "./charms/catalog.mjs";
import {suggestions} from "./looks.js";
import {packContact} from "./contact.mjs";
import {packScans} from "./textiles/scans.mjs";
import {packTextiles} from "./textiles/city-cloth.mjs";

// Sprite rectangles, in source pixels, independent of display sizes and order.
const bounds = {
  beret:[9,47,258,231], straw:[258,54,516,231], knit:[516,13,748,244],
  cap:[759,44,993,236], bow:[998,52,1250,243],
  cardigan:[0,282,269,488], denim:[269,263,488,505], gingham:[488,264,758,503],
  sailor:[731,282,998,479], coat:[998,254,1254,505],
  scarf:[6,510,262,772], bowtie:[262,568,510,723], satchel:[515,512,715,768],
  cape:[715,544,1020,747], pack:[1020,524,1245,767],
  sunflower:[22,774,250,1027], bread:[259,782,494,1018], wand:[524,773,712,1032],
  berry:[763,777,973,1022], camera:[994,774,1242,1019],
  rain:[13,1036,247,1243], maryjane:[251,1038,499,1237], sneakers:[502,1037,742,1240],
  boots:[746,1027,990,1237], bunny:[992,1038,1253,1238]
};

export async function packWardrobe(emit) {
  // Compile just the icons in use. The offline page needs no React runtime.
  const names=["Buildings","MagnifyingGlass","CoatHanger","Sparkle","PersonSimpleRun","X","Check","Shuffle","CaretRight","CaretLeft",
    "DownloadSimple","ImageSquare","VideoCamera","Prohibit","Plus","ArrowCounterClockwise","Cube","Minus","Sun","SquaresFour",
    "Heart","HeartStraight","LockSimple","LockSimpleOpen","BookmarkSimple","ClockCounterClockwise","FolderSimple",
    "ArrowUpRight","Trash","Camera","Cards","CheckCircle","FrameCorners","DeviceRotate","GridNine","Play","Pause",...slots.map(slot=>slot.icon)];
  const icons=await Promise.all(names.map(async name=>{
    const module=await import("@phosphor-icons/react/dist/ssr/"+name);
    const weight=["Check","CoatHanger","CaretRight","CaretLeft","Shuffle","X"].includes(name)?"bold":"duotone";
    return renderToStaticMarkup(createElement(module[name],{
      size:"1em",weight,"aria-hidden":"true","data-glyph":name,focusable:"false"
    }));
  }));
  const source=fs.readFileSync(new URL("./pieces.png",import.meta.url));
  const photos=await Promise.all([...items.keys()].map(async id=>{
    if(christmas.includes(id)){
      const photo=fs.readFileSync(new URL("./look-art/"+id+".webp",import.meta.url));
      return '<img data-photo="'+id+'" draggable="false" alt="" src="data:image/webp;base64,'+photo.toString("base64")+'">';
    }
    if(charmIds.has(id)){
      const webp=fs.readFileSync(new URL("./charms/art/"+id+".webp",import.meta.url));
      return '<img data-photo="'+id+'" draggable="false" alt="" src="data:image/webp;base64,'+webp.toString("base64")+'">';
    }
    if(items.get(id).slot==="feet"&&!bounds[id]){
      const shoe=fs.readFileSync(new URL("./shoe-art/"+id+".webp",import.meta.url));
      return '<img data-photo="'+id+'" draggable="false" alt="" src="data:image/webp;base64,'+shoe.toString("base64")+'">';
    }
    if(items.get(id).slot==="head"&&!bounds[id]){
      const art=fs.readFileSync(new URL("./head-art/"+id+".webp",import.meta.url));
      return '<img data-photo="'+id+'" draggable="false" alt="" src="data:image/webp;base64,'+art.toString("base64")+'">';
    }
    if(id.startsWith("hand")&&items.get(id).slot==="hand"){
      const webp=fs.readFileSync(new URL("./hand-art/"+id+".webp",import.meta.url));
      return '<img data-photo="'+id+'" draggable="false" alt="" src="data:image/webp;base64,'+webp.toString("base64")+'">';
    }
    const [left,top,right,bottom]=bounds[id];
    const buffer=await sharp(source).extract({left,top,width:right-left,height:bottom-top})
      .resize(192,192,{fit:"inside",withoutEnlargement:true}).webp({quality:92,alphaQuality:95}).toBuffer();
    return '<img data-photo="'+id+'" draggable="false" alt="" src="data:image/webp;base64,'+buffer.toString("base64")+'">';
  }));
  const looks=suggestions.map(({key})=>{
    if (!/^[a-z0-9-]+$/.test(key)) throw Error("Invalid look key: "+key);
    const file=new URL("./look-art/"+key+".webp",import.meta.url);
    // A new combination can render with its first piece until the contributor
    // creates the fitted thumbnail via npm run thumbnail -- <key>.
    if (!fs.existsSync(file)) return "";
    const bytes=fs.readFileSync(file);
    return '<img alt="" draggable="false" data-look="'+key+'" src="data:image/webp;base64,'+bytes.toString("base64")+'">';
  }).join("");

  const [swatches,contact,city,cityCloths]=await Promise.all([packScans(sharp),packContact(),cityAssets(emit),packTextiles(sharp)]);
  const css=["wardrobe","cities","cloth-view"].map(key=>fs.readFileSync(new URL("./"+key+".css",import.meta.url),"utf8")).join("\n");
  const library={swatches,contact,cityCloths,city,photos};
  return {css,library,assets:'<template id="closet-art">'+icons.join("")+looks+photos.join("") +swatches+contact+cityCloths+city.html+'</template>'};
}
