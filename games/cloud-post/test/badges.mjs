// Playwright imports a simulated completed route book using the game's
// normal import control, then tests both new and decorated profiles.
import {gameUrl} from './location.mjs';
import {pilot} from './journey.mjs';
import {newPlayer,record,firstLook,awards} from '../src/save.mjs';
import {levels,daily,dateKey,relay} from '../src/journey.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const req=createRequire(path.resolve('package.json'));
const {chromium,webkit}=req('playwright-core'),sharp=req('sharp');
const root='test-results/cloud-post/';
fs.mkdirSync(root,{recursive:true});
const profile=newPlayer();
for(let n=6;n>=1;n--){
  const day=dateKey(Date.now()-n*86400000);
  const l=daily(day);
  const {r,result}=pilot(l);
  assert(result.win);record(profile,result,r.mail,day);
}
for(const l of levels){
  const {r,result}=pilot(l);
  record(profile,result,r.mail);
}
for(let round=1;round<=4;round++){
  const l=relay(round,profile.run?.bank,profile.run?.lives);
  const {r,result}=pilot(l);
  assert(result.win);record(profile,result,r.mail);
}
profile.owned=['cardigan','cherry','handkoi','meadow','aviator'];profile.coins-=185;
profile.look={...firstLook,body:'city022'};profile.friend=4;profile.season=3;
const report={origin:gameUrl,source:'simulated route book supplied through normal import',views:[],errors:[]};
for(const engine of ['Chrome','WebKit']){
  const safari=engine==='WebKit';
  const b=safari?await webkit.launch({headless:true,executablePath:process.env.CLOUDPOST_WEBKIT||webkit.executablePath()}):
    await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl']});
  const p=await b.newPage({isMobile:safari,hasTouch:safari,viewport:safari?{width:393,height:852}:{width:1366,height:820}});
  p.on('pageerror',e=>report.errors.push(engine+': '+e.message));
  p.on('console',e=>{if(e.type()==='error')report.errors.push(engine+': '+e.text().slice(0,200))});
  p.setDefaultTimeout(11000);
  const wait=ms=>p.waitForTimeout(ms);
  const click=async id=>{await p.locator('[data-act="'+id+'"]').last()[safari?'tap':'click']();await wait(122)};
  const shot=async name=>{await wait(400);await p.screenshot({path:root+name+'.jpg',quality:94})};
  const ready=async()=>{await p.waitForSelector('body[data-ready=true]',{timeout:35000});await wait(600)};
  const active=()=>p.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('apu.cloudpost.player.1'));
    return state.users.find(u=>u.id===state.current);
  });
  const layout=async()=>{
    const sizes=safari?[[393,852]]:[[1366,820],[1280,720],[390,844],[375,667],[320,568],[844,390],[667,375]];
    for(const [width,height] of sizes){
      await p.setViewportSize({width,height});await wait(253);
      const dims=await p.locator('#sheet').evaluate(d=>{
        const rect=d.getBoundingClientRect();
        return {scrollY:d.scrollHeight-d.clientHeight,scrollX:d.scrollWidth-d.clientWidth,
          outside:[...d.querySelectorAll('button')].filter(el=>{
            const b=el.getBoundingClientRect();
            return b.top<rect.top||b.left<rect.left||b.right>rect.right||b.bottom>rect.bottom||
              !el.contains(document.elementFromPoint(b.x+b.width*.5,b.y+b.height*.5));
          }).map(el=>el.dataset.act)};
      });
      assert.deepEqual(dims.outside,[],engine+' '+width+' '+JSON.stringify(dims));
      assert(dims.scrollX===0&&dims.scrollY<=1,engine+' '+width+' '+JSON.stringify(dims));
      report.views.push({engine,width,height,...dims});
      if([1366,390,320,844,393].includes(width))await shot('medals-'+width);
    }
    if(!safari)await p.setViewportSize({width:1440,height:900});
  };
  try{
    await p.goto(gameUrl);await ready();await click('player');
    assert.equal(await p.locator('.achievement.earned').count(),0);
    assert.equal(await p.locator('.achievement').count(),10);
    await click('inspect:Trophy');assert.match(await p.locator('.badge-detail').innerText(),/0 \/ 36/);
    assert.equal(await p.locator('[data-act="pin:Trophy"]').count(),0);
    await click('inspect:MagicWand');await click('wardrobe');await click('exit-ward');
    await click('player');await click('profiles');
    const [chooser]=await Promise.all([p.waitForEvent('filechooser'),click('import')]);
    await chooser.setFiles({name:'test-player.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'apu.cloudpost.v1',player:profile}))});
    await p.waitForSelector('dialog',{state:'hidden'});
    await p.waitForFunction(()=>document.querySelector('.identity em').textContent!=='Lv.1');
    await click('player');
    assert.equal(await p.locator('.achievement.earned').count(),10);
    for(const a of awards){
      await click('inspect:'+a.id);await click('pin:'+a.id);
      assert.equal((await active()).badge,a.id);
      assert.equal(await p.locator('.profile .medallion.pin-'+a.id).count(),1);
    }
    await layout();
    await click('close');await p.reload();await ready();
    assert.equal((await active()).badge,'Trophy');
    assert.equal(await p.locator('.profile .medallion.pin-Trophy').count(),1);
    await click('map');await click('relay');
    assert.equal(await p.locator('.ranking.mine .pin-Trophy').count(),1);
    await click('close');
    await click('camera');await click('feel:2');
    await p.locator('#wish').fill('四季的信都送到了，这张留给你。');await wait(280);
    if(!safari){
      await shot('gold-airmail');
      const [download]=await Promise.all([p.waitForEvent('download'),click('download')]);
      const file=root+'gold-airmail.png';await download.saveAs(file);
      const info=await sharp(file).metadata();
      assert.equal(info.width,1800);assert.equal(info.height,1200);
      report.postcard=[info.width,info.height];
    }
    await click('keep');await click('back');await click('player');await click('pin:Trophy');
    assert.equal((await active()).badge,'');assert.equal((await active()).cards[0].badge,'Trophy');
    await click('profiles');await click('user:0');
    assert.equal((await active()).badge,'');assert.equal((await active()).cards.length,0);
    report[engine]={used:10,locked:true,reload:true,keptCard:true,ranking:true,separate:true};
    console.log(engine,report[engine]);
  }catch(err){
    await shot('medals-failed-'+engine).catch(()=>{});report.errors.push(err.message.slice(0,500));throw err;
  }finally{
    await b.close();fs.writeFileSync(root+'badges.json',JSON.stringify(report,null,2));
  }
}
assert.deepEqual(report.errors,[]);
