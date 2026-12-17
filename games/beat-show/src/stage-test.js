import {stage} from './scene.js';
import {songs,looks} from './collection.mjs';
const data=JSON.parse(document.getElementById('program').textContent);
const start=performance.now();
const id=Number(new URLSearchParams(location.search).get('look'))||0;
stage(document.getElementById('stage'),document.getElementById('frame'),songs[looks[id].track],id,data.sizes,(n,l)=>{
  if(!window.lastLoad||window.lastLoad!==l)console.log(l,Math.round(performance.now()-start));window.lastLoad=l;
}).then(s=>{
  window.board=s;let last=performance.now(),at=0;
  function tick(t){
    const dt=Math.max(0,(t-last)/1000);
    at+=dt;last=t;
    s.update(dt,at);
    if(!window.frozen)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  document.body.dataset.ready='true';
  console.log('stage ready in',performance.now()-start,JSON.stringify(s.renderer.info.render));
}).catch(e=>{console.error(e.stack);document.body.dataset.error=e.message;});
