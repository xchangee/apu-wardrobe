// Exercise browser controls, saved settings, timing and opt-in light mode.
import {surface,browserFor,cache} from './common.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const engine=process.argv[2]||'chrome',b=await browserFor(engine);
const {p,shot,visit,external,warnings,errors}=await surface(b,1278,782);
const report={steps:[],engine},mark=n=>{report.steps.push(n);console.log(n)};
const click=op=>p.locator('[data-do="'+op+'"]:visible').last().click();
const wait=selector=>p.waitForSelector(selector,{timeout:28500});
const stored=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('apu.beatshow.v1')));
const ready=()=>wait('body[data-ready=true] #screen:not([inert])');
try{
  await visit();await ready();
  await click('mute');assert.equal((await stored()).options.mute,true);
  await click('preview');await wait('.preview[aria-pressed=true]');
  assert.equal((await stored()).options.mute,false);
  await click('level:2');assert(await p.locator('.preview[aria-pressed=true]').count());
  await click('step:1');await wait('body[data-look="3"]');
  assert.equal((await stored()).track,1);
  assert.equal(await p.locator('.preview').getAttribute('aria-pressed'),'false');
  await p.keyboard.press('ArrowLeft');await wait('body[data-look="0"]');
  await p.keyboard.press('ArrowLeft');await wait('body[data-look="15"]');
  await p.keyboard.press('ArrowRight');await wait('body[data-look="0"]');
  mark('mute, preview, stop, difficulty, keyboard wraparound');
  await click('songs');await click('track:6');
  await wait('body[data-screen=album]');assert.equal((await stored()).track,0);
  await click('level:0');await click('track:0');
  await click('looks');await click('look:1');await wait('body[data-look="1"]');
  assert.equal(await p.locator('.closet .primary').textContent(),'去挑战《樱桃开麦》');
  await click('track:0');await wait('body[data-look="0"]');
  assert.equal((await stored()).unlocked.length,6);mark('locked song and locked outfit preview');
  await click('looks');
  // Select a complex print and switch again as soon as its decode begins.
  await p.evaluate(async()=>{
    document.querySelector('[data-do="look:17"]').click();
    await new Promise(requestAnimationFrame);
    document.querySelector('[data-do="look:3"]').click();
  });
  await wait('body[data-look="3"]');await p.waitForTimeout(800);
  assert.equal(await p.getAttribute('body','data-look'),'3');
  const frame=await p.locator('#frame').boundingBox(),x=frame.x+frame.width/2,y=frame.y+frame.height/2;
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+219,y,{steps:10});await p.mouse.up();
  await p.waitForTimeout(238);await shot(engine+'-turn');
  await click('equip');await wait('body[data-screen=home][data-look="3"]');
  assert.equal((await stored()).outfit[0],3);
  mark('fast dressing, turn and equip across songs');
  await click('settings');await click('help');await wait('dialog[data-view=help]');
  await p.keyboard.press('Escape');await wait('dialog[data-view=settings]');
  for(const [id,steps] of [['music',4],['sounds',5],['speed',3],['timing',2]]){
    await p.locator('#'+id).focus();
    for(let j=0;j<steps;j++)await p.keyboard.press('ArrowRight');
  }
  await click('toggle:reduced');
  assert.equal(await p.getAttribute('body','data-motion'),'reduced');
  const conf=(await stored()).options;
  assert.equal(conf.music,78);assert.equal(conf.sounds,61);assert.equal(conf.speed,1.15);
  assert.equal(conf.timing,10);await click('toggle:reduced');
  await click('calibrate');await wait('dialog[data-view=calibrate]');
  await p.waitForTimeout(1515);
  for(let j=0;j<8;j++){
    if(j)await p.waitForTimeout(617);
    await p.keyboard.press('Space');
  }
  await wait('button[data-do=apply]:enabled');report.calibration=await p.textContent('#feedback');
  await shot(engine+'-calibrate');await click('apply');
  const ms=Number(await p.locator('#timing').inputValue());
  assert.equal(ms,(await stored()).options.timing);assert(ms>=-260&&ms<=260);
  mark('help, music, effects, speed, timing, motion, eight-tap calibration');
  await click('toggle:light');await click('close');
  await wait('body[data-ready=true][data-light=true][data-look="3"]');
  await p.waitForTimeout(500);await shot(engine+'-flat');
  assert.equal((await stored()).options.light,true);
  await click('looks');assert(!(await p.locator('.turn-guide').isVisible()));await click('back');
  await click('start');await wait('#screen:not([inert]) #bed');
  await p.waitForTimeout(1160);await shot(engine+'-flat-play');
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await wait('dialog[data-view=paused]');
  await click('restart');await click('start');await wait('#screen:not([inert]) #bed');
  await p.keyboard.press('Space');await wait('dialog[data-view=paused]');
  await p.keyboard.press('Space');await p.waitForTimeout(600);
  assert.equal(await p.locator('#count').textContent(),'3');
  await p.keyboard.press('Escape');await click('quit');await click('home');await wait('body[data-screen=home]');
  assert.equal((await stored()).record.cherry[0].plays,0);
  mark('light play, automatic pause, retry, countdown, no progress on exit');
  await click('settings');await click('toggle:light');await click('close');
  await wait('body[data-ready=true]:not([data-light])[data-look="3"]');
  await wait('#screen:not([inert]) button[data-do=looks]');
  assert.equal((await stored()).options.light,false);
  mark('restored 3D and preserved preferences on reload');
  assert.equal(errors.length,0);assert.equal(external.length,0);
  assert(!warnings.some(s=>/GL_INVALID|Pattern vertex/i.test(s)));
  report.ok=true;
}finally{
  if(!report.ok)await shot(engine+'-controls-error').catch(()=>{});
  Object.assign(report,{errors:errors.slice(0,3),warnings:warnings.slice(0,4),external});
  fs.writeFileSync(cache+'/'+engine+'-controls.json',JSON.stringify(report,null,2));
  console.log(report.ok,report.calibration,errors.slice(0,3),warnings.slice(0,2));
  await b.close();
}
