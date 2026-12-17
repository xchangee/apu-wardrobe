export function controls(app,act,getMode,audio){
  const input={x:0,z:0,jump:false,dash:false};
  const keys=new Set();
  let stick=null,view=null;
  function release(){
    if(stick)stick.el.style.transform='';
    stick=view=null;keys.clear();
    Object.assign(input,{x:0,z:0,jump:false,dash:false});
  }
  function position(ev){
    const x=ev.clientX-stick.x,y=ev.clientY-stick.y,m=Math.hypot(x,y);
    const len=Math.min(1,m/34);
    stick.u=m>5?x*len/m:0;stick.v=m>5?y*len/m:0;
    stick.el.style.transform='translate('+stick.u*32+'px,'+stick.v*32+'px)';
  }
  function engage(ev){
    const b=ev.target.closest('[data-act]');
    if(b){act(b.dataset.act);return;}
    if(!document.querySelector('#sheet').open)return;
    if(ev.target.id==='sheet'){
      const rect=ev.target.getBoundingClientRect();
      if(ev.clientX<rect.left||ev.clientX>rect.right||ev.clientY<rect.top||ev.clientY>rect.bottom)act('back');
    }
  }
  window.addEventListener('click',engage);
  window.addEventListener('pointerdown',e=>{
    audio.unlock();
    const mode=getMode();
    if(e.button!==0||document.querySelector('#sheet').open)return;
    const button=e.target.closest('[data-act]')?.dataset.act;
    if(button==='jump'||button==='dash'){
      input[button]=true;e.preventDefault();return;
    }
    if(button||e.target.closest('.closet'))return;
    if(mode==='play'&&!stick&&(e.target.closest('#pad')||e.clientX<innerWidth*.44&&e.clientY>innerHeight*.44)){
      const node=document.getElementById('pad'),rect=node.getBoundingClientRect();
      const centered=e.target.closest('#pad');
      stick={id:e.pointerId,x:centered?rect.left+rect.width/2:e.clientX,y:centered?rect.top+rect.height/2:e.clientY,
        el:node.querySelector('i'),u:0,v:0};
      position(e);
    }else if(mode==='wardrobe'||mode==='play'){
      view={id:e.pointerId,x:e.clientX};
    }
    if(stick?.id===e.pointerId||view?.id===e.pointerId)e.target.setPointerCapture(e.pointerId);
  });
  window.addEventListener('pointermove',e=>{
    if(stick?.id===e.pointerId){position(e);return;}
    const mode=getMode();
    if(view?.id===e.pointerId){
      const dx=e.clientX-view.x;
      if(mode==='wardrobe')app.spin(dx*.011);
      if(mode==='play')app.turn(-dx*.006);
      view.x=e.clientX;
    }else if(mode==='home'&&e.pointerType==='mouse'){
      app.parallax={x:e.clientX/innerWidth-.5,y:e.clientY/innerHeight-.5};
    }
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>{
    if(stick?.id===e.pointerId){stick.el.style.transform='';stick=null;}
    if(view?.id===e.pointerId)view=null;
  });
  document.querySelector('#sheet').addEventListener('cancel',e=>{e.preventDefault();act('back');});
  window.addEventListener('keydown',e=>{
    audio.unlock();
    if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return;
    const mode=getMode(),code=e.code,dialog=document.querySelector('#sheet');
    if(e.target.tagName==='INPUT'&&e.key!=='Escape'){
      if(e.key==='Enter'&&e.target.id==='nickname')act('save-name');return;
    }
    if(dialog.open)return;
    if(mode==='delivering'&&!e.repeat&&['Enter','Escape','Space'].includes(code)){e.preventDefault();act('skip');return;}
    if(code==='Escape'||(code==='KeyP'&&mode==='play')){e.preventDefault();act('back');return;}
    if(mode==='home'&&['Enter','Space'].includes(code)&&e.target.tagName!=='BUTTON'){
      e.preventDefault();if(!e.repeat)document.querySelector('.launch-btn')?.click();return;
    }
    if(mode!=='play')return;
    if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight','KeyJ','KeyR'].includes(code)){
      e.preventDefault();keys.add(code);
      if(!e.repeat){
        if(code==='Space')input.jump=true;
        if(code==='ShiftLeft'||code==='ShiftRight'||code==='KeyJ')input.dash=true;
        if(code==='KeyR')app.turn(-app.angle);
      }
    }
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  const held=(a,b)=>Number(keys.has(a)||keys.has(b));
  return {input,release,read(){
    const x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+(stick?.u||0);
    const z=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')+(stick?.v||0);
    const c=Math.cos(app.angle),s=Math.sin(app.angle);
    input.x=x*c+z*s;input.z=-x*s+z*c;
    return input;
  }};
}
