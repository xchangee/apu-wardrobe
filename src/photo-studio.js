import {drawScenery} from './scenery.js';
import {plateKey,proofOf,negative,drawPlate,softenSet,printLight} from './studio-paper.js';
import {signatureArtwork} from './signature.js';
import {previewProfile} from './identity.js';

const scenes=[
  ['cream','奶油摄影棚'],['window','阳光窗边'],['forest','森林草地'],
  ['shelf','玩具收藏柜'],['travel','城市旅行'],['moon','月光云海']
];
const $=id=>document.getElementById(id);

function paintBackdrop(paper,id,city,light,image,bokeh){
  const {width,height}=paper;
  const ctx=paper.getContext('2d',{alpha:false});
  if(image){
    const floor=drawPlate(ctx,width,height,id,image);
    if(id==='travel'&&city)drawScenery(ctx,width,height,id,city,floor);
    if(bokeh)softenSet(ctx,width,height);
    printLight(ctx,width,height,id,light);
    return;
  }
  drawScenery(ctx,width,height,id,city);
  if(light==='soft')return;
  // The tint falls off towards the floor. The subject is lit separately in 3D.
  const warm=light==='warm';
  const wash=ctx.createLinearGradient(warm?0:width,0,warm?width:0,height);
  wash.addColorStop(0,warm?'#ffb0404d':'#a0d6ff62');
  wash.addColorStop(.68,warm?'#ffad5721':'#85b4f423');
  wash.addColorStop(1,warm?'#bf61460d':'#627eda0d');
  ctx.fillStyle=wash;
  ctx.fillRect(0,0,width,height);
}

export function photographicSet(width,height,id,city,light='soft',image=null,bokeh=false){
  const paper=document.createElement('canvas');
  paper.width=width;paper.height=height;
  paintBackdrop(paper,id,city,light,image,bokeh);
  return paper;
}

export function mountStudio(readLook,{resize,reset,zoomBy,lighting,watchZoom}){
  const body=document.body,stage=$('stage'),studio=$('photo-studio'),space=$('photo-space');
  const opener=$('studio-open'),back=$('studio-back'),art=$('closet-art').content;
  const glyph=name=>art.querySelector('[data-glyph="'+name+'"]').cloneNode(true);
  const background=document.createElement('canvas');
  background.id='scene-backdrop';
  background.setAttribute('aria-hidden','true');
  stage.append(background);
  const sceneButtons=[],formats=[...studio.querySelectorAll('[data-format]')];
  const lights=[...studio.querySelectorAll('[data-light]')],lightTrigger=$('studio-light');
  const play=$('studio-play'),motions=$('motion-tools'),grid=$('studio-grid');
  const focus=$('studio-bokeh'),none=$('studio-none');
  let selected='none',format='1:1',city='',cache='',active=false,light='soft';
  let bokeh=false;
  // Remember the user's set between visits. Only the studio applies it.
  const currentSet=()=>active
    ?{id:selected,mode:light,blur:bokeh}
    :{id:'none',mode:'soft',blur:false};
  const ratio=()=>{const [w,h]=format.split(':');return w/h};
  const printWidth=()=>Math.round(2048*ratio());

  for(const [element,icon] of [
    [opener,'Camera'],[back,'CaretLeft'],[grid,'GridNine'],[lightTrigger,'Sun'],
    [$('studio-plus'),'Plus'],[$('studio-minus'),'Minus'],[$('studio-shutter'),'Camera'],
    [$('studio-reset'),'ArrowCounterClockwise']
  ])element.prepend(glyph(icon));

  $('studio-reset').onclick=reset;
  $('studio-minus').onclick=()=>zoomBy(1/1.14);
  $('studio-plus').onclick=()=>zoomBy(1.14);
  watchZoom((value,min,max)=>{
    const scale=Math.round(value*100)+'%';
    if($('studio-scale').textContent!==scale)$('studio-scale').textContent=scale;
    if($('studio-minus').disabled!==min)$('studio-minus').disabled=min;
    if($('studio-plus').disabled!==max)$('studio-plus').disabled=max;
  });
  grid.onclick=()=>{
    const show=grid.getAttribute('aria-pressed')!=='true';
    grid.setAttribute('aria-pressed',String(show));
    stage.classList.toggle('has-thirds',show);
  };
  function syncPlayback(){
    const on=motions.dataset.playing==='true';
    play.hidden=!motions.dataset.clip;
    play.replaceChildren(glyph(on?'Pause':'Play'));
    play.title=on?'暂停动作':'播放动作';
    play.setAttribute('aria-label',play.title);
  }
  play.onclick=()=>$('motion-toggle').click();
  new MutationObserver(syncPlayback).observe(motions,{attributes:true,attributeFilter:['data-playing','data-clip']});
  syncPlayback();
  // Route the shutter through the same abortable PNG job and filename generator.
  $('studio-shutter').onclick=()=>$('export-image').click();
  focus.onclick=()=>{
    bokeh=!bokeh;
    focus.setAttribute('aria-pressed',String(bokeh));
    draw();
    if(lightOpen()){
      popLights(false);
      lightTrigger.focus({preventScroll:true});
    }
  };

  function draw(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    const scale=Math.min(2,active?Math.max(1.6,devicePixelRatio):devicePixelRatio,Math.sqrt(3500000/(w*h)));
    const width=Math.round(w*scale),height=Math.round(h*scale);
    const {id,mode,blur}=currentSet();
    const plate=plateKey(id,width,height);
    const entry=negative(plate);
    const key=[id,id==='travel'?city:'',mode,width,height,blur,entry?.loaded].join('/');
    if(cache===key)return;
    background.width=width;background.height=height;
    paintBackdrop(background,id,city,mode,entry?.image||proofOf(plate),blur);
    cache=key;
    if(entry&&!entry.loaded){
      stage.dataset.plate='loading';
      entry.ready.then(()=>{if(cache===key)draw()});
    }else stage.dataset.plate=entry?.image?plate:'';
  }
  // Draw only the mark at print resolution. A transparent full-size preview
  // layer would cost another 16 MB on a phone. Guides stay outside the export.
  function showSignature(){
    $('studio-stamp')?.remove();
    if(!active)return;
    const width=printWidth(),height=2048;
    const artwork=signatureArtwork(previewProfile(),width,height);
    if(!artwork)return;
    const {mark,x,y}=artwork;
    mark.id='studio-stamp';
    mark.setAttribute('aria-hidden','true');
    Object.assign(mark.style,{left:100*x/width+'%',top:100*y/height+'%',width:100*mark.width/width+'%'});
    stage.append(mark);
  }
  $('identity').addEventListener('signaturechange',showSignature);
  function fit(){
    if(active){
      const region=space.getBoundingClientRect();
      const [w,h]=format.split(':').map(Number);
      const unit=Math.min(region.width/w,region.height/h);
      if(unit<=0)return;
      const width=Math.round(unit*w),height=Math.round(unit*h);
      const set=(key,n)=>stage.style.setProperty('--photo-'+key,n+'px');
      // Use an integer origin so that the renderer stays pixel aligned.
      set('w',width);set('h',height);
      set('x',Math.round(region.left+(region.width-width)/2));
      set('y',Math.round(region.top+(region.height-height)/2));
      const room=(region.height-height)/2;
      studio.style.setProperty('--room',room+'px');
      studio.toggleAttribute('data-roomy',room>=55);
      if(lightOpen()&&!lightTrigger.offsetWidth)popLights(false);
    }
    draw();
    resize();
  }
  function preview(btn){
    const travel=btn.dataset.scene==='travel';
    const sceneCity=travel?city:'';
    const old=btn.querySelector('canvas');
    const landscape=old.clientWidth>old.clientHeight*1.28;
    const key=sceneCity+'/'+landscape;
    if(btn.dataset.thumb===key)return;
    btn.dataset.thumb=key;
    btn.dataset.city=sceneCity;
    const id=btn.dataset.scene;
    const canvas=photographicSet(landscape?430:314,300,id,sceneCity,'soft',proofOf(id));
    canvas.setAttribute('aria-hidden','true');
    old.replaceWith(canvas);
    if(travel)btn.title=city?city+' · 城市旅行':'城市旅行';
  }
  function updateScene(){
    const plain=selected==='none';
    none.setAttribute('aria-pressed',String(plain));
    none.querySelector('svg')?.remove();
    none.prepend(glyph(plain?'Check':'Prohibit'));
    focus.disabled=plain;
    for(const b of sceneButtons){
      if(active)preview(b);
      b.setAttribute('aria-pressed',String(selected===b.dataset.scene));
    }
    $('studio-city').textContent=selected==='travel'&&city?city:'';
    updateLight();
  }
  function updateFormat(){
    for(const b of formats)b.setAttribute('aria-pressed',String(format===b.dataset.format));
    $('export-image').querySelector('small').textContent='当前视角 · '+format+' · PNG';
    $('export-video').querySelector('small').textContent='旋转一圈 · '+format+' · 6 秒';
    $('studio-size').textContent=printWidth()+' × 2048 px';
    $('studio-shutter').title='保存当前取景 · '+printWidth()+' × 2048 PNG';
    showSignature();
    fit();
  }
  function updateLight(){
    for(const b of lights){
      b.setAttribute('aria-pressed',String(light===b.dataset.light));
      if(light===b.dataset.light){
        lightTrigger.title='灯光与景深 · '+b.textContent;
        lightTrigger.setAttribute('aria-label',lightTrigger.title);
        lightTrigger.dataset.tone=light;
      }
    }
    const {id,mode}=currentSet();
    body.dataset.scene=id;
    lighting(mode,id);
    draw();
  }
  function popLights(show){
    lightTrigger.setAttribute('aria-expanded',String(show));
    if(show)lights.find(b=>b.dataset.light===light).focus({preventScroll:true});
  }
  const lightOpen=()=>lightTrigger.getAttribute('aria-expanded')==='true';
  lightTrigger.onclick=()=>popLights(!lightOpen());
  const closeLights=e=>{
    if(active&&lightOpen()&&!$('studio-lightbox').contains(e.target))popLights(false);
  };
  document.addEventListener('pointerdown',closeLights,true);
  document.addEventListener('focusin',closeLights,true);
  for(const b of lights)b.onclick=()=>{
    light=b.dataset.light;
    updateLight();
    if(lightOpen()){
      popLights(false);
      lightTrigger.focus({preventScroll:true});
    }
  };

  function toggle(on){
    active=on;
    body.classList.toggle('photo-mode',on);
    studio.hidden=!on;
    opener.setAttribute('aria-expanded',String(on));
    opener.hidden=on;
    popLights(false);
    if(on)$('studio-look').textContent=readLook().name;
    showSignature();
    fit();
    updateScene();
    (on?back:opener).focus({preventScroll:true});
    if(on)revealScene();
  }
  none.onclick=()=>{
    selected='none';
    light='soft';
    bokeh=false;
    focus.setAttribute('aria-pressed','false');
    updateScene();
    revealScene();
  };
  for(const [id,name] of scenes){
    const btn=document.createElement('button');
    btn.type='button';btn.dataset.scene=id;
    const label=document.createElement('span');
    label.textContent=name;
    const thumb=document.createElement('canvas');
    thumb.width=thumb.height=1;
    btn.append(thumb,label,glyph('Check'));
    btn.onclick=()=>{
      if(selected!==id){selected=id;updateScene()}
      revealScene();
    };
    $('studio-scenes').append(btn);sceneButtons.push(btn);
  }
  function revealScene(){
    const row=$('studio-scenes');
    if(!active||row.scrollWidth<=row.clientWidth)return;
    if(selected==='none'){row.scrollLeft=0;return}
    const btn=sceneButtons.find(b=>b.dataset.scene===selected);
    const box=btn.getBoundingClientRect(),strip=row.getBoundingClientRect();
    if(box.left<strip.left+6||box.right>strip.right-6)
      row.scrollLeft+=box.left+box.width/2-strip.left-strip.width/2;
  }
  for(const b of formats)b.onclick=()=>{
    if(format!==b.dataset.format){format=b.dataset.format;updateFormat()}
  };
  function open(requested){
    if(active||!$('export-job').hidden)return;
    if(scenes.some(([id])=>id===requested))selected=requested;
    $('export-menu').hidden=true;
    $('export-open').setAttribute('aria-expanded','false');
    toggle(true);
  }
  opener.onclick=()=>open();
  back.onclick=()=>toggle(false);
  window.addEventListener('keydown',e=>{
    if(!active||e.key!=='Escape'||document.querySelector('dialog[open]'))return;
    if(!$('export-menu').hidden||!$('export-job').hidden||!$('export-notice').hidden)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(lightOpen()){popLights(false);lightTrigger.focus({preventScroll:true})}
    else toggle(false);
  },true);
  // The print is higher in the DOM than its measuring box. Changing its
  // size inside the observer would trigger a second (skipped) WebKit layout
  // notification. Coalesce the box and thumbnail events into the next frame.
  let layoutFrame=0;
  function queueFit(){
    if(!active||layoutFrame)return;
    layoutFrame=requestAnimationFrame(()=>{
      layoutFrame=0;
      if(!active)return;
      fit();
      for(const b of sceneButtons)preview(b);
      revealScene();
    });
  }
  const layout=new ResizeObserver(queueFit);
  layout.observe(space);
  layout.observe($('studio-scenes'));
  window.addEventListener('resize',queueFit);
  new ResizeObserver(draw).observe(stage);
  function outfit(){
    const look=readLook(),next=look.city||'';
    if(active)$('studio-look').textContent=look.name;
    if(next!==city){city=next;if(active)updateScene()}
  }
  city=readLook().city||'';
  updateFormat();
  updateScene();
  return {
    outfit,open,
    get active(){return active},
    get ratio(){return ratio()},
    async paper(w,h){
      const {id,mode,blur}=currentSet(),town=city;
      const image=await negative(plateKey(id,w,h))?.ready;
      return photographicSet(w,h,id,town,mode,image,blur);
    },
    get sceneName(){
      const {id}=currentSet();
      return scenes.find(([key])=>key===id)?.[1]||'';
    }
  };
}
