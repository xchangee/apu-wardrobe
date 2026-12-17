import {gameUrl} from './location.mjs';
import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const req=createRequire(path.resolve('package.json'));
const {chromium}=req('playwright-core');
const errors=[],checks=[];
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl']});
const base=gameUrl;
for(const [label,width,height] of [['desk',1366,820],['touch',390,844],['mini',320,568],['land',844,390]]){
 if(process.argv.length>2&&!process.argv.includes(label))continue;
 const mobile=label!=='desk';
 const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
 const log=s=>{console.log(label,s);errors.push(label+' '+s);};
 p.on('pageerror',e=>log(e.stack?.slice(0,600)));
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('Pattern vertex'))log(m.text().slice(0,620))});
 p.on('response',r=>{if(r.status()>=400)log(r.url()+' '+r.status())});
 p.setDefaultTimeout(6000);
 try{
  const delay=t=>p.waitForTimeout(t);
  const click=async s=>{const el=p.locator('[data-act="'+s+'"]').last();await el[mobile?'tap':'click']();await delay(90)};
  const shot=async s=>{
    await delay(330);
    const problems=await p.evaluate(()=>{
      const sheet=document.querySelector('dialog');
      const els=Array.from(document.querySelectorAll((sheet.open?'dialog':'#ui')+' button'));
      const fail=[];
      for(const el of els){
        const b=el.getBoundingClientRect();
        if(b.width&&b.height&&(b.x<-.5||b.right>innerWidth+.5||b.bottom>innerHeight+1&&!el.closest('#grid,dialog')||b.top<0&&!el.closest('dialog,#grid')))fail.push(el.dataset.act+':outside');
        if(b.width&&b.height&&!el.closest('dialog,#grid')&&b.x>=0&&b.y>=0&&b.bottom<=innerHeight&&b.right<=innerWidth&&!el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))fail.push(el.dataset.act+':blocked');
      }
      return fail;
    });
    if(problems.length)log(s+' '+problems.slice(0,6).join(','));
    await p.screenshot({path:'test-results/cloud-post/'+label+'-'+s+'.jpg',quality:91});console.log(label,s);
  };
  await p.goto(base);await p.waitForSelector('[data-ready=true]',{timeout:30000});
  await shot('home');
  const firstPortrait=await p.locator('.portrait').getAttribute('src');
  assert(firstPortrait.startsWith('data:image/jpeg;'),'avatar capture');
  await click('pet');await delay(510);await shot('pet');
  await click('garden');await shot('garden');
  await click('landscape:1');await shot('summer');await click('landscape:2');await shot('autumn');
  await click('landscape:3');await shot('snow');await click('keep-yard');
  assert(await p.locator('.display-case').isVisible());
  await click('courier');await click('friend:4');await delay(408);await shot('bird');
  await click('friend:0');await click('follow');await click('keep-yard');await delay(212);
  const player=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('apu.cloudpost.player.1')).users[0]);
  assert.equal((await player()).season,0);assert.equal((await player()).friend,0);assert.equal((await player()).guide,false);
  await click('garden');await click('follow');await click('keep-yard');assert((await player()).guide);
  await click('map');await shot('map');await click('relay');await shot('relay');await click('close');await click('map');await click('area:3');await click('choose:9');await click('close');
  await click('daily');await shot('daily');await click('close');
  await click('player');await shot('player');await click('rename');
  await p.locator('#nickname').fill('圆圆');await click('save-name');await click('close');
  await click('album');await shot('album');await click('close');
  await click('wardrobe');await shot('wardrobe');
  for(let i=0;i<3;i++){
    await click('preset:'+i);await p.waitForFunction(()=>!document.querySelector('#wear .primary').textContent.includes('试穿中'));
    assert((await p.locator('#item strong').textContent()).includes('5 件'));await shot('look-'+i);
  }
  await click('revert');await click('tab:city');
  assert.equal(await p.locator('.garment').count(),568);
  if(height>width){
    await click('expand');await delay(380);await shot('expanded');
  }
  await click('available');const free=await p.locator('.garment').count();
  assert(free>1&&free<568);assert.equal(await p.locator('.garment [data-i="LockSimpleF"]').count(),0);
  await click('filter');await click('power:1');await shot('filter');await click('apply-filter');
  const guarded=await p.locator('.garment').count();
  assert(guarded>0&&guarded<free);await shot('guarded');
  await p.locator('.garment').first()[mobile?'tap':'click']();
  await p.waitForFunction(()=>!document.querySelector('#wear .primary').textContent.includes('试穿中'));
  assert.match(await p.locator('#item').textContent(),/晴天/);
  await click('filter');await click('reset-filter');await click('apply-filter');
  assert.equal(await p.locator('.garment').count(),568);
  if(height>width){await click('expand');await delay(310);}
  await click('revert');
  await click('tab:head');await click('try:straw');await click('tab:hand');await click('try:wand');
  await click('favorite');await click('tab:city');
  await p.locator('#query').fill('成都');
  await click('try:city022');await delay(650);await shot('city');
  await click('tab:saved');await click('outfit:0');
  await click('abilities');await shot('abilities');await click('close');
  await click('wear');await delay(480);
  const nextPortrait=await p.locator('.portrait').getAttribute('src');
  assert(nextPortrait.startsWith('data:image/jpeg;')&&nextPortrait!==firstPortrait,'changed avatar');
  await click('start');await shot('intro');
  if(mobile){
    const c=await p.context().newCDPSession(p);
    const q=await p.locator('#pad').boundingBox(),x=q.x+q.width/2,y=q.y+q.height/2;
    const drag=async(type,pt)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pt});
    await drag('touchStart',[{x,y}]);await drag('touchMove',[{x,y:y-44}]);await delay(1860);await drag('touchEnd',[]);
  }else{
    await p.keyboard.down('w');await delay(1700);await p.keyboard.up('w');
  }
  await shot('walk');
  const value=+(await p.locator('#collected').textContent());
  assert(value>=2,'no stars collected');
  await click('route-view');await shot('pause');assert(await p.locator('#course').isVisible());
  await click('exit');await p.reload();await p.waitForSelector('[data-ready=true]',{timeout:30000});
  assert.equal(await p.locator('.portrait').getAttribute('src'),nextPortrait);
  await click('resume-run');
  assert.equal(await p.locator('#collected').textContent(),String(value));
  await click('pause');await click('retry');await click('pause');await click('exit');
  await click('settings');await shot('settings');await click('music');
  await click('fine');await click('reduce');await click('close');
  await p.reload();await p.waitForSelector('[data-ready=true]',{timeout:35000});
  await shot('lightweight');
  const options=await p.evaluate(()=>JSON.parse(localStorage.getItem('apu.cloudpost.player.1')));
  assert(!options.fine&&options.reduce&&!options.music);
  await click('settings');await click('reduce');await click('fine');await click('close');
  await click('player');await click('profiles');await shot('profiles');
  await click('new-user');await p.locator('#nickname').fill('阿示');await click('save-name');
  assert.equal(await p.locator('.identity strong').textContent(),'阿示');
  await click('player');await click('profiles');await click('user:0');
  assert.equal(await p.locator('.identity strong').textContent(),'圆圆');
  if(label==='desk'){
    await click('player');await click('profiles');
    const [dl]=await Promise.all([p.waitForEvent('download'),click('backup')]);
    const file=await dl.path();
    const exported=JSON.parse(fs.readFileSync(file,'utf8'));
    assert.equal(exported.player.name,'圆圆');
    const [chooser]=await Promise.all([p.waitForEvent('filechooser'),click('import')]);
    await chooser.setFiles(file);await p.waitForFunction(()=>!document.querySelector('dialog[open]'));
    await click('player');await click('profiles');
    assert.equal(await p.locator('.user-row').count(),3);
    const local=await p.evaluate(()=>JSON.parse(localStorage.getItem('apu.cloudpost.player.1')));
    assert.notEqual(local.users[0].id,local.users[2].id);
    assert.equal(local.current,local.users[2].id);
    assert.deepEqual(local.users[2].look,exported.player.look);
    assert.deepEqual(local.users[2].outfits,exported.player.outfits);
    console.log('Independent backup restored');
  }
  checks.push({label,width,height,collected:value,freeCities:free,guardedCities:guarded,presets:3,guide:true,graphics:true,portraitRestored:true,...(label==='desk'?{backupRestored:true}:{})});
 }catch(err){
   log(err.stack?.slice(0,600));await p.screenshot({path:'test-results/cloud-post/'+label+'-error.jpg'});
 }finally{await p.close();}
}
await b.close();
console.log(JSON.stringify({checks,errors},null,2));
fs.writeFileSync('test-results/cloud-post/UI-'+checks.map(c=>c.label).join('-')+'.json',JSON.stringify({checks,errors},null,2));
if(errors.length)process.exitCode=1;
