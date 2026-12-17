import {phoneInput,limited} from './tilt-input.mjs';

// The level has its own pointer capture. Orbit, zoom and the animation clock
// keep their original meanings, including when an action is paused.
export function mountTilt(dynamics,wake,controls,reduced){
  const panel=document.createElement('section');
  panel.id='tilt-controls';
  panel.innerHTML=`
    <span id="tilt-hint" role="status"></span>
    <button type="button" id="tilt-pad" hidden aria-label="拖动改变重力方向，松手回正，也可以按住方向键"><i></i></button>
    <button type="button" id="tilt-toggle" aria-pressed="false" aria-label="重力感应"><span>重力感应</span></button>`;
  const toggle=panel.querySelector('#tilt-toggle'),pad=panel.querySelector('#tilt-pad');
  const label=toggle.firstElementChild,hint=panel.querySelector('#tilt-hint');
  const icon=document.getElementById('closet-art').content.querySelector('[data-glyph="DeviceRotate"]');
  if(icon)toggle.prepend(icon.cloneNode(true));
  document.getElementById('stage').append(panel);
  let mode='',timer,drag,example=0,tail=0;
  let x=0,y=0,tx=0,ty=0;
  function target(u,v){
    if((tx===u&&ty===v)||((u||v)&&Math.hypot(tx-u,ty-v)<.012))return;
    tx=u;ty=v;
    tail=1.45;
    wake();
  }
  function status(state,message){
    mode=state;
    panel.dataset.mode=state;
    toggle.setAttribute('aria-pressed',String(!!mode));
    toggle.title=mode?'关闭重力感应':'根据手机倾斜或手动拖动改变重力';
    label.textContent=({sensor:'感应中',manual:'手动重力',pending:'连接中'})[state]||'重力感应';
    pad.hidden=state!=='manual';
    clearTimeout(timer);
    hint.textContent=message||'';
    if(message)timer=setTimeout(()=>hint.textContent='',3200);
    if(state==='manual'&&!reduced.matches){
      example=1.85;
      wake();
    }
  }
  const sensor=phoneInput(target,status);
  status('');
  function off(){
    sensor.stop();example=0;drag=null;
    status('');target(0,0);
  }
  const physics=document.getElementById('gravity');
  physics?.addEventListener('click',()=>{
    if(!dynamics.enabled&&mode)off();
  });
  toggle.onclick=()=>{
    if(mode)return off();
    if(!dynamics.enabled)physics?.click();
    sensor.start();
  };
  function release(){
    if(mode!=='manual')return;
    example=0;drag=null;
    target(0,0);
  }
  pad.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    example=0;hint.textContent='';
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    pad.setPointerCapture(e.pointerId);
    target(0,0);
  };
  pad.onpointermove=e=>{
    if(drag?.id===e.pointerId)target(...limited((e.clientX-drag.x)/92,(e.clientY-drag.y)/92));
  };
  pad.onlostpointercapture=pad.onblur=release;
  panel.onkeydown=e=>{
    if(!mode)return;
    if(e.key==='Escape'){off();toggle.focus({preventScroll:true});e.stopPropagation();return}
    if(mode!=='manual')return;
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
    if(dir){
      e.preventDefault();example=0;
      target(...dir);
    }
  };
  panel.onkeyup=e=>{if(e.key.startsWith('Arrow'))release()};
  // Clicking the level moves focus from the toggle *after* pointerdown.
  // Preserve that new drag while still releasing a keyboard tilt on blur.
  toggle.onblur=()=>{if(!drag)release()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
  controls.addEventListener('change',()=>{if(mode&&(tx||ty))tail=1.45});
  return {
    get moving(){return tail>0||example>0},
    refit(){if(mode){tail=1.45;wake()}},
    step(dt){
      if(example>0){
        example=Math.max(0,example-dt);
        const t=1-example/1.85;
        tx=example?Math.sin(2*Math.PI*t)*.94:0;
        ty=example?.29*Math.sin(Math.PI*t):0;
        tail=1.45;
      }
      if(!tail)return;
      tail=Math.max(0,tail-dt);
      const f=1-Math.exp(-dt/.085);
      x+=(tx-x)*f;y+=(ty-y)*f;
      if(!tail){x=tx;y=ty}
      const a=controls.getAzimuthalAngle(),c=Math.cos(a),s=Math.sin(a);
      dynamics.tilt(.60*(x*c+y*s),.60*(y*c-x*s));
      pad.style.setProperty('--dx',x*11+'px');
      pad.style.setProperty('--dy',y*11+'px');
      icon&&toggle.firstElementChild.style.setProperty('transform','rotate('+(x*32)+'deg)');
    }
  };
}
