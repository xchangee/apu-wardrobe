import fs from 'node:fs';

const asset=name=>fs.readFileSync(new URL('./intro/'+name,import.meta.url));
const art=['bud','lamb','eyes'].map(name=>
  '<img class="'+name+'-layer" alt="" draggable="false" src="data:image/webp;base64,'+
  asset(name+'.webp').toString('base64')+'">').join('');
const styles=asset('style.css').toString();

// The modal stays open through model decoding, the initial outfit and
// the first visible thumbnails. A failed load always offers a retry.
function openWardrobe(split){
  const modal=document.getElementById('lamb-progress');
  const detail=new URLSearchParams(location.search).get('cloth')==='1';
  const status=document.getElementById('lamb-status');
  const number=document.getElementById('lamb-percent');
  const thread=modal.querySelector('.thread');
  const retry=modal.querySelector('button');
  const body=document.body;
  const state=body.dataset;
  // A modal keeps pointer, focus and assistive technology out of the wardrobe.
  // Stop its document/window shortcuts too, including the Escape close action.
  const lock=e=>e.stopPropagation();
  modal.oncancel=e=>e.preventDefault();
  modal.showModal();
  window.addEventListener('keydown',lock,true);
  retry.onclick=()=>location.reload();
  let timer,opening=false;
  function waiting(){
    clearTimeout(timer);
    retry.hidden=true;
    timer=setTimeout(()=>{retry.hidden=false},25000);
  }
  function progress(percent){
    thread.setAttribute('aria-valuenow',percent);
    thread.style.setProperty('--loaded',percent/100);
    if(split)number.textContent=percent+'%';
  }
  modal.report=percent=>{
    if(modal.hasAttribute('data-failed'))return;
    waiting();
    progress(percent);
  };
  function stop(){
    clearTimeout(timer);
    observer.disconnect();
    window.removeEventListener('error',onError,true);
  }
  function fail(message){
    stop();
    modal.dataset.failed='';
    thread.setAttribute('role','presentation');
    status.textContent=message;
    number.textContent='';
    retry.hidden=false;
  }
  function onError(e){
    if(e.target instanceof HTMLScriptElement || (e instanceof ErrorEvent &&
       (e.filename===location.href.split('#')[0] || [...document.scripts].some(s=>s.src && s.src===e.filename)))){
      fail('衣橱加载失败，请重试');
    }
  }
  const ready=()=>state.ready==='true' &&
    !state.dressing && !state.unavailable && !state.transferFailed && !modal.hasAttribute('data-failed');
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  async function check(){
    if(state.transferFailed)return fail('资源加载失败，请检查网络');
    if(state.unavailable)return fail('暂时无法显示 3D 模型');
    if(opening||!ready())return;
    opening=true;
    try{
      // Let a restored outfit or #city deep link update and scroll into place.
      await frame();
      if(!detail){
        const grid=document.getElementById('closet-items');
        const box=grid.getBoundingClientRect();
        const visible=Array.from(grid.querySelectorAll('img')).filter(image=>{
          const rect=image.getBoundingClientRect();
          return rect.bottom>box.top && rect.top<box.bottom;
        });
        await Promise.all(visible.map(img=>img.decode()));
      }
      await frame();
      if(!ready()){opening=false;return}
      stop();
      retry.hidden=true;
      progress(100);
      if(modal.animate && matchMedia('(prefers-reduced-motion: no-preference)').matches){
        await modal.animate([{opacity:1},{opacity:0}],{duration:220,easing:'ease-out',fill:'forwards'}).finished.catch(()=>{});
      }
      modal.close();
      modal.remove();
      window.removeEventListener('keydown',lock,true);
    }catch{
      fail('衣橱加载失败，请重试');
    }
  }
  const observer=new MutationObserver(check);
  observer.observe(body,{attributes:true,attributeFilter:['data-ready','data-dressing','data-transfer-failed','data-unavailable']});
  window.addEventListener('error',onError,true);
  if(split)progress(0);
  waiting();
}

export function withIntro(html, split){
  const script = '(' + openWardrobe.toString() + ')(' + split + ');';
  const markup=`<dialog id="lamb-progress" aria-label="阿噗的衣橱" closedby="none">
  <div class="opening">
    <div class="peek" aria-hidden="true"><div class="toy">${art}</div></div>
    <div class="thread" role="progressbar" aria-label="衣橱加载进度"><i></i></div>
    <div class="caption"><span id="lamb-status" role="status">正在打开阿噗的衣橱</span><span id="lamb-percent" aria-hidden="true"></span></div>
    <button type="button" hidden>重新加载 3D</button>
  </div>
</dialog>
<script id="lamb-start">${script}</script>`;
  return html
    .replace('</head>', () => '<style id="lamb-style">' + styles + '</style>\n</head>')
    .replace('<body>\n', () => '<body>\n' + markup + '\n');
}
