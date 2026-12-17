import {portraitMode,browserFor,surface} from './common.mjs';
const b=await browserFor(process.argv[2]);
const {p,shot,visit,errors,external,warnings,log}=await surface(b);
try{
  await portraitMode(p);await visit();await p.waitForTimeout(620);await shot('set');
  console.log(await p.evaluate(async()=>{
    const t=performance.now(),s=board;
    let n=0,frames=[];
    while(performance.now()<t+1300){
      await new Promise(requestAnimationFrame);frames.push(performance.now()-t);n++;
    }
    return {n,frames:frames.slice(-12),calls:s.renderer.info.render.calls,tri:s.renderer.info.render.triangles,extra:s.actor.extra};
  }));
  await p.setViewportSize({width:393,height:852});await p.waitForTimeout(460);await shot('set-phone');
}finally{
  console.log({log,errors:errors.slice(0,4),external,warnings:warnings.slice(0,5)});
  await b.close();
}
