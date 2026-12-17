import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {bundle} from '../../../scripts/compile.mjs';
export const root=fileURLToPath(new URL('../',import.meta.url));
export const req=createRequire(path.resolve(root,'../../package.json'));
export const {chromium,webkit}=req('playwright-core');
export const cache=path.resolve(root,'../../test-results/beat-show');
export const url=process.env.BEAT_URL || 'http://127.0.0.1:4173/games/beat-show/';
fs.mkdirSync(cache,{recursive:true});
export async function browserFor(engine='chrome',opt={}){
  if(engine==='webkit'){
    const bin=webkit.executablePath(),dir=path.dirname(path.dirname(bin));
    const installed=fs.existsSync(dir)?fs.readdirSync(dir).filter(x=>/^webkit-[0-9]+$/.test(x))
      .map(x=>path.join(dir,x,'pw_run.sh')).reverse().find(x=>fs.existsSync(x)):null;
    return webkit.launch({headless:true,executablePath:process.env.BEAT_WEBKIT||(fs.existsSync(bin)?bin:installed||bin),...opt});
  }
  return chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--disable-background-timer-throttling'],...opt});
}
export async function portraitMode(p){
  // Only this Playwright tab receives the studio entry. Keep SRI and the
  // site's content policy intact, without adding a public test switch.
  const script=await bundle('../games/beat-show/src/stage-test.js');
  const digest=createHash('sha256').update(script).digest('base64');
  const studio=new URL('studio.js',url).href;
  await p.route(studio,route=>route.fulfill({body:script,contentType:'text/javascript'}));
  await p.route(url+'*',async route=>{
    if(!route.request().isNavigationRequest())return route.fallback();
    const response=await route.fetch();
    const html=await response.text();
    const replaced=html.replace(/src="[^"]*\/game-[a-f0-9]+\.js" integrity="sha256-[^"]+"/,
      'src="studio.js" integrity="sha256-'+digest+'"');
    if(html===replaced)throw Error('Cannot locate the performance entry');
    await route.fulfill({response,body:replaced});
  });
}
export async function surface(b,w=1420,h=868,opts={}){
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,...opts});
  const errors=[],external=[],warnings=[],log=[];
  p.on('pageerror',e=>errors.push(e.stack||e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(0,128));});
  p.on('console',m=>{
    if(m.type()==='error')errors.push(m.text().slice(0,2000));
    else if(m.type()==='warning')warnings.push(m.text().slice(0,500));
    else log.push(m.text().slice(0,500));
  });
  p.setDefaultTimeout(16000);
  const shot=async name=>{
    await p.screenshot({path:path.resolve(cache,name+'.jpg'),quality:94,scale:'css'});
  };
  const visit=async(q='')=>{
    await p.goto(url+q,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>document.body.dataset.ready||document.body.dataset.error,null,{timeout:180000});
    if(await p.evaluate(()=>!!document.body.dataset.error))throw Error(JSON.stringify(errors));
  };
  return {p,shot,visit,errors,external,warnings,log};
}
