// Send genuine multi-touch input to Chrome and keyboard input to WebKit.
import {surface,browserFor,cache} from './common.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const engine=process.argv[2]||'chrome';
const phone=engine==='chrome';
const b=await browserFor(engine);
const {p,visit,shot,errors,external,warnings}=await surface(b,phone?375:1200,phone?812:758,
  {hasTouch:phone,isMobile:phone,deviceScaleFactor:phone?2:1});
const cdp=phone?await p.context().newCDPSession(p):null;
const click=async code=>{
  const x=p.locator('[data-do="'+code+'"]:visible').last();
  await x[phone?'tap':'click']();
};
const snapshot=async name=>{await p.waitForTimeout(225);await shot(engine+'-lesson-'+name);};
const report={steps:[],engine};
try{
  await visit();await click('lesson');
  const wait=async(step,word)=>{
    await p.waitForFunction(([step,word])=>document.querySelector('.track-label strong')?.textContent===step+' / 4'
       &&document.querySelector('#count')?.textContent===word,[step,word],{timeout:23000});
    await snapshot(String(step));
  };
  const start=async (...lanes)=>{
    if(phone){
      const points=[];
      for(const i of lanes){
        const r=await p.locator('[data-lane="'+i+'"]').boundingBox();
        points.push({id:i+1,x:Math.round(r.x+r.width*.5),y:Math.round(r.y+r.height*.5)});
      }
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});
    }else for(const i of lanes)await p.keyboard.down('dfjk'[i]);
  };
  const up=async (...lanes)=>{
    if(phone)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    else for(const i of lanes)await p.keyboard.up('dfjk'[i]);
  };
  await wait(1,'现在按');
  await start(0);await p.waitForTimeout(70);await up(0);
  report.steps.push('tap');
  await wait(2,'按住');
  await start(1);await p.waitForTimeout(160);await up(1);
  await p.waitForFunction(()=>document.getElementById('reaction')?.textContent==='松早了');
  report.steps.push('early-release');
  await wait(2,'按住');
  await start(1);await p.waitForTimeout(1160);await up(1);
  report.steps.push('sustain');
  await wait(3,'一起按');
  await start(0);await up(0);await start(3);await up(3);
  await p.waitForTimeout(920);
  assert.equal(await p.locator('#count').textContent(),'一起按');
  assert.equal(await p.locator('#combo').textContent(),'0');
  report.steps.push('reject separate taps in chord lesson');
  await start(0,3);await p.waitForTimeout(80);await up(0,3);
  report.steps.push('chord');
  await wait(4,'现在按');
  await start(2);await p.waitForTimeout(80);await up(2);
  await snapshot('switch');
  await p.waitForSelector('[data-view="trained"]');
  await snapshot('done');
  const get=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('apu.beatshow.v1')));
  const state=await get();
  assert.equal(state.tutorial,true);
  assert.equal(state.unlocked.length,6);
  assert.equal(state.record.cherry[0].plays,0);
  report.steps.push('dress');
  await click('start');await p.waitForSelector('#screen:not([inert]) #bed');
  await p.waitForTimeout(2380);
  await start(0);await p.waitForTimeout(65);await up(0);
  await p.waitForFunction(()=>document.querySelector('#combo').textContent==='1');
  report.steps.push('live single');
  await click('pause');await p.waitForSelector('dialog[data-view=paused]');
  await click('restart');await click('returnPause');await click('continue');
  await p.waitForTimeout(2370);await click('pause');await click('quit');await click('home');
  await p.waitForSelector('[data-screen=home]');
  const saved=await get();
  assert.equal(saved.record.cherry[0].plays,0);
  report.steps.push('pause, cancel, resume, quit');
  report.state=await p.evaluate(()=>({...document.body.dataset}));
  assert.equal(external.length,0);
  assert(!warnings.some(s=>/GL_INVALID|Pattern vertex/i.test(s)));
  assert.equal(errors.length,0);
  report.ok=true;
}finally{
  report.errors=errors.slice(0,3);report.warnings=warnings.slice(0,4);report.external=external;
  console.log(report);
  fs.writeFileSync(cache+'/'+engine+'-lesson.json',JSON.stringify(report,null,2));
  await b.close();
}
