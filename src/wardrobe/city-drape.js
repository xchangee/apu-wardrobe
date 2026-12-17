import {motifs} from './textiles/jacquard.mjs';
import {finishYarn,pressSleeve} from './textiles/fibre-light.mjs';
import * as T from 'three';
import {getSwatch} from './tailor.js';
import {fibres} from './city-fabric.mjs';
import {clothSurface,hasFlaps} from './city-surface.mjs';

const {abs,min,max,round,hypot}=Math;
const older={denim:'twill',lace:'floss',petal:'velvet',felt:'flannel',seed:'boucle',fleece:'boucle',strand:'jersey',knit:'knit',chunky:'knit',rib:'rib',wideRib:'cord'};
const cache=new Map(),rawTiles=new Map();
export function textile(color,cloth,role,print=false){
  if(!fibres[cloth])throw Error('Unknown cloth '+cloth);
  const model=new T.MeshStandardMaterial({color,vertexColors:true});
  model.userData={cloth,role,cityPrint:print,thread:new T.Color(color)};
  return model;
}
function rgba(img){
  const surface=document.createElement('canvas');
  surface.width=img.naturalWidth;surface.height=img.naturalHeight;
  const ctx=surface.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(img,0,0);
  return ctx.getImageData(0,0,surface.width,surface.height).data;
}
function textures(name,texture,row){
  const backing=motifs[name]?.[0];
  const swatch=getSwatch('city-'+name);
  const tile=backing?{...getSwatch('city-'+backing),...swatch}:swatch;
  if(!tile)throw Error('Unloaded cloth '+name);
  const make=pass=>{
    const pic=texture?new T.DataTexture(source[pass],source.width,source.height,T.RGBAFormat,T.UnsignedByteType):
      new T.Texture(tile[pass]);
    pic.flipY=false;
    if(!texture)pic.wrapS=pic.wrapT=T.RepeatWrapping;
    pic.anisotropy=8;
    pic.minFilter=T.LinearMipmapLinearFilter;
    pic.magFilter=T.LinearFilter;
    pic.generateMipmaps=true;
    if(pass==='weave')pic.colorSpace=T.SRGBColorSpace;
    pic.needsUpdate=true;
    return pic;
  };
  if(!texture&&cache.has(name))return cache.get(name);
  let source;
  if(texture){
    if(!rawTiles.has(name))rawTiles.set(name,Object.fromEntries(Object.entries(tile).map(([key,img])=>[key,rgba(img)])));
    source=clothSurface(row,rgba(texture.image),rawTiles.get(name));
  }
  const orm=make('surface');
  const maps={map:make('weave'),normalMap:make('normal'),aoMap:orm,roughnessMap:orm};
  if(!texture)cache.set(name,maps);
  return maps;
}
// Use the length of each pattern in 3D, not its bounding-box projection.
// A cut piece and its turned edge keep the same warp pitch after posing.
function fitGrain(mesh,tile,printed,plied){
  const geom=mesh.geometry,{uv,position:p}=geom.attributes,meta=geom.userData;
  if(!uv)return;
  if(printed){
    for(let k=0;k<uv.count;k++)uv.setY(k,1-uv.getY(k));
    return;
  }
  // Tiny sewing threads and braided cords have their own transverse UV.
  // Fit an integer number of ply turns at a closed seam so the highlights
  // continue around the cuff. V wraps exactly once around the strand.
  if(plied){
    if(meta.stitchSpan)return;
    const {path,radius,closed}=geom.parameters;
    const repeat=path.getLength()/max(.021,radius*10.7);
    const count=closed?max(1,round(repeat)):repeat;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*count,1-uv.getY(i));
    return;
  }
  let U=1,V=1;
  const {x:sx,y:sy,z:sz}=mesh.scale;
  const dist=(i,j)=>hypot((p.getX(i)-p.getX(j))*sx,(p.getY(i)-p.getY(j))*sy,(p.getZ(i)-p.getZ(j))*sz);
  if(meta.grain){U=V=1/tile;}
  else if(meta.cut){
    const {cols,wrapped}=meta.cut;
    const count=meta.faceVertices||p.count,rows=count/cols,mid=Math.floor(rows*.5)*cols;
    let width=0,height=0;
    for(let k=1;k<cols;k++)width+=dist(mid+k,mid+k-1);
    for(let j=1;j<rows;j++)for(let i=0;i<cols;i++)height+=dist(j*cols+i,(j-1)*cols+i)/cols;
    const w=width/tile;
    U=(wrapped&&w>1.5?round(w):w)/max(.0001,abs(uv.getX(cols-1)-uv.getX(0)));
    V=(height/tile)/max(.0001,abs(uv.getY(count-cols)-uv.getY(0)));
  }else if(geom.type==='TubeGeometry'){
    const {path,radius,closed}=geom.parameters;
    const times=path.getLength()/tile;
    U=(closed&&times>1?round(times):times)/max(.001,uv.getX(uv.count-1));
    V=radius*2*Math.PI/(tile*max(.001,uv.getY(uv.count-1)));
  }else{
    geom.computeBoundingBox();
    const d=geom.boundingBox.getSize(new T.Vector3()).multiply(mesh.scale);
    U=max(.03,(abs(d.x)+abs(d.z))*1.43/tile);V=max(.03,abs(d.y)*1.54/tile);
  }
  for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*U+.125,1-uv.getY(k)*V);
}
// Welded seams may have coincident UVs at a pole. For those vertices provide
// a stable perpendicular tangent instead of passing NaNs to a glTF importer.
export function tangents(geo){
  if(!geo.index||!geo.attributes.uv)return;
  geo.computeTangents();
  const {normal:n,tangent:t}=geo.attributes;
  for(let k=0;k<t.count;k++){
    const x=n.getX(k),y=n.getY(k),z=n.getZ(k);
    let a=t.getX(k),b=t.getY(k),c=t.getZ(k);
    let length=hypot(a,b,c);
    if(!(length>.01)||!Number.isFinite(length)){
      if(abs(x)<.88){a=0;b=-z;c=y}else{a=-z;b=0;c=x;}
      length=hypot(a,b,c);
      if(!length){a=length=1;b=c=0;}
    }
    t.setXYZW(k,a/length,b/length,c/length,t.getW(k)<0?-1:1);
  }
}
export function drape(g,row,print,detailsOnly=false){
  const mats=new Map();
  let embroidered;
  g.traverse(obj=>{
    if(!obj.isMesh)return;
    const original=obj.material,data=original.userData;
    const painted=data.cityPrint,cloth=data.cloth||older[data.fabric];
    if(detailsOnly&&!data.cloth&&!obj.geometry.userData.stitchSpan)return;
    const strand=obj.geometry.userData.stitchSpan||obj.geometry.type==='TubeGeometry';
    const twist=cloth&&strand&&(obj.geometry.userData.stitchSpan||cloth==='floss'||cloth==='satin'&&obj.geometry.parameters?.radius<=.011);
    const name=twist?'plied':row.n===308&&cloth==='plush'?'cloudPile':cloth;
    if(!name)return;
    const [description,tile,roughness,sheen,nap]=fibres[name];
    const dye=data.thread?.isColor?data.thread:original.color;
    const role=data.role||(name==='floss'?'绣线与扣结':'拼布与贴花');
    const key=[name,dye.getHexString(),role,!!painted].join('-');
    if(!mats.has(key)){
      const tint=painted?new T.Color(row.dye):dye.clone();
      const fibre=motifs[name]?.[0]||name;
      const silk=['satin','floss','plied','brocade'].includes(fibre);
      const directional=({satin:.51,plied:.38,brocade:.35,floss:.35,velvet:.248,cloudPile:.185,cord:.162})[fibre]||0;
      const relief=({satin:1.01,plied:1.16,floss:1.08,brocade:1.12,twill:.94,knit:.93,flannel:.97,cord:1.02})[fibre]??.89;
      const mat=new T.MeshPhysicalMaterial({
        color:painted||motifs[name]?0xffffff:tint.clone(),
        side:T.DoubleSide,roughness:1,metalness:0,
        vertexColors:true,sheen,sheenRoughness:silk?.565:roughness>.9?.88:.79,
        anisotropy:directional,anisotropyRotation:fibre==='plied'||fibre==='floss'?0:Math.PI*.5,
        sheenColor:tint.clone().lerp(new T.Color('#fff1dd'),.11),
        aoMapIntensity:.79,normalScale:new T.Vector2(relief,relief)
      });
      if(row.n===395&&(role==='内里'||role==='衣身')){mat.transparent=true;mat.opacity=role==='内里'?.145:.48;mat.depthWrite=false}
      if(role==='瀑布纱片'){mat.transparent=true;mat.opacity=.61;mat.depthWrite=false}
      if(role==='金鲤鱼灯'){mat.emissive.setHex(0xffb32c);mat.emissiveIntensity=.443}
      if(role==='皮影绢片'){mat.transparent=true;mat.opacity=.853;mat.depthWrite=false}
      if(role==='牡丹披帛'){mat.transparent=true;mat.opacity=.69;mat.depthWrite=false}
      if(role==='梨花透纱'){mat.transparent=true;mat.opacity=.47;mat.depthWrite=false}
      if(role==='墨染软纱'){mat.transparent=true;mat.opacity=.331;mat.depthWrite=false}
      if(role==='水滴纱'){mat.transparent=true;mat.opacity=.62;mat.depthWrite=false}
      if(role==='蜜色包纱'){mat.transparent=true;mat.opacity=.084;mat.depthWrite=false}
      if(role==='蜜色披纱'){mat.transparent=true;mat.opacity=.329;mat.depthWrite=false}
      if(role==='透纱披帛'){mat.transparent=true;mat.opacity=.43;mat.depthWrite=false}
      if(role==='珠光裙摆'){mat.iridescence=.59;mat.iridescenceIOR=1.38;mat.iridescenceThicknessRange=[229,402];mat.clearcoat=.23}
      // Trim the nap of appliqués around the sewn pupils and small embroidery.
      let pile=motifs[name]?nap*.27:painted?nap*.66:nap;
      if(role==='蛋壳绣点'||name==='plied')pile=0;
      if(role==='拼布与贴花'||role==='贴布绣')pile*=.77;
      if(row.n===22&&role==='拼布与贴花'&&name==='boucle')pile=nap*.424;
      if(row.n===496&&name==='curls'&&role==='袖片')pile=.0092;
      if(row.n===385&&(name==='boucle'||name==='plush'))pile*=.709;
      if(row.n===559&&role==='袖片'&&dye.getHexString()==='888365')pile=.0035;
      mat.name=role+' · '+description;
      mat.userData={cityFabric:name,cityPrint:!!painted,thread:tint,
        pile,fabric:({curls:'fleece',chunky:'seed',suede:'felt',boucle:'fleece',plush:'seed',knit:'knit',cord:'wideRib',
          flannel:'felt',cloudPile:'seed',rib:'rib',velvet:'felt',jersey:'strand',twill:'denim'})[name]||'lace'};
      if(typeof document!=='undefined'){
        const maps=painted?(embroidered??=textures(name,print,row)):textures(name,null,row);
        Object.assign(mat,maps);
        if(row.n)finishYarn(mat);
      }
      mats.set(key,mat);
    }
    if(typeof document!=='undefined'&&row.n&&obj.userData.sleevePart==='shell')pressSleeve(obj.geometry,row);
    fitGrain(obj,tile,painted,twist);
    if(painted&&hasFlaps(row)){
      const {uv}=obj.geometry.attributes;
      const offset=data.flap?1:0;
      for(let i=0;i<uv.count;i++)uv.setY(i,(uv.getY(i)+offset)*.5);
    }
    obj.material=mats.get(key);
  });
  return g;
}
