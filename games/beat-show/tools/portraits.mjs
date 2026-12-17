// Run the studio entry in an isolated browser. Capture real rigged
// poses with alpha. These also provide an in-game fallback on non-WebGL hosts.
import fs from 'node:fs';
import path from 'node:path';
import {portraitMode,browserFor,cache,root,surface,req} from '../test/common.mjs';
import {looks,songs} from '../src/collection.mjs';
import assert from 'node:assert/strict';
const sharp=req('sharp'),b=await browserFor();
const {p,visit,errors,warnings}=await surface(b,820,820);
const dir=process.argv.includes('--replace') ? path.join(root,'assets/cast') : path.join(cache,'cast');
fs.mkdirSync(dir,{recursive:true});
try{
  await portraitMode(p);await visit();
  await p.evaluate(()=>window.frozen=true);
  await p.waitForTimeout(100);
  const images=[];
  for(const [i,look] of looks.entries()){
    const [url,ms,triangles]=await p.evaluate(async({i,look})=>{
      const s=board,{actor,scene,camera,renderer}=s;
      s.band.fix.visible=false;s.band.mobile.visible=false;
      renderer.setClearColor(0,0);
      const start=performance.now();
      await s.tryOn(i);
      const pose=['Wave','Dance','Wave','Wave','March','Wave','Soft Breathing','March','Wave',
        'Wave','Dance','Soft Breathing','Wave','March','Wave','Wave','Dance','Wave'][i];
      const expression=['','wink','spark','','laugh','love','','wink','laugh','','spark','love','','wink','laugh','','wow','spark'][i];
      actor.root.rotation.y=[-.112,.131,-.11][i%3];
      actor.posePicture(pose,pose==='Wave'?.215:pose==='Dance'?.09:.137,expression);
      const y=1.196+actor.extra/2;
      const d=9;
      camera.clearViewOffset();camera.position.set(0,2.02,d);
      camera.aspect=1;camera.fov=2*Math.atan((2.707+actor.extra)/(d*2))*180/Math.PI;
      camera.lookAt(0,y,0);camera.updateProjectionMatrix();
      renderer.render(scene,camera);
      return [renderer.domElement.toDataURL('image/png'),performance.now()-start,
        renderer.info.render.triangles];
    },{i,look});
    const data=Buffer.from(url.split(',')[1],'base64');
    const clean=await sharp(data).ensureAlpha().trim({threshold:2}).png().toBuffer({resolveWithObject:true});
    const {width,height}=clean.info;
    console.log(i,look.name,Math.round(ms)+'ms',triangles,width,height);
    const padded=await sharp(clean.data).resize({width:608,height:610,fit:'inside'}).png().toBuffer({resolveWithObject:true});
    const image=await sharp({create:{width:640,height:640,channels:4,background:'#00000000'}})
      .composite([{input:padded.data,left:Math.floor((640-padded.info.width)/2),top:624-padded.info.height}])
      .webp({quality:92,alphaQuality:95}).toBuffer();
    fs.writeFileSync(path.join(dir,i+'.webp'),image);
    images.push({left:i%6*212,top:Math.floor(i/6)*212,input:await sharp(image).resize(212,212).png().toBuffer()});
  }
  await sharp({create:{width:1272,height:636,channels:3,background:'#302143'}})
    .composite(images).jpeg({quality:95}).toFile(path.join(cache,'looks.jpg'));
  for(const song of songs){
    const url=await p.evaluate(({song})=>{
      const s=board,{actor,renderer,scene,camera}=s;
      s.band.fix.visible=s.band.mobile.visible=true;actor.root.visible=false;
      s.theme(song);s.band.update(.001,1,1,.8,false);
      renderer.setSize(1440,960,false);
      camera.position.set(0,2.67,7.67);camera.aspect=1.5;
      camera.fov=2*Math.atan(4.04/(2*7.8))*180/Math.PI;
      camera.lookAt(0,1.11,0);camera.updateProjectionMatrix();
      renderer.render(scene,camera);
      return renderer.domElement.toDataURL('image/png');
    },{song});
    await sharp(Buffer.from(url.split(',')[1],'base64')).webp({quality:89}).toFile(path.join(dir,song.id+'.webp'));
  }
  console.log({errors,warnings:warnings.slice(0,3)});
  assert(!errors.length&&!warnings.some(s=>/GL_INVALID|Pattern vertex/i.test(s)));
}finally{await b.close();}
