// Resolve gravity in the glass coordinate system first. A phone held nearly
// upright can jump between +90 and -90 gamma without changing gravity.
const rad=Math.PI/180;
const {cos,sin,hypot}=Math;
export function screenGravity({beta,gamma},angle){
  if(!Number.isFinite(beta)||!Number.isFinite(gamma))return;
  const b=beta*rad,g=gamma*rad;
  return rotated(sin(g)*cos(b),-sin(b),-cos(g)*cos(b),angle);
}
function rotated(x,y,z,angle){
  const a=angle*rad;
  return [x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
}

// The first valid reading, at any comfortable reading angle, is neutral.
// Project onto the two tangents there. Avoid rotating the page or camera.
export function calibrated([x,y,z]){
  const len=hypot(y,z);
  if(len<.12)return;
  const up=y/len,depth=z/len;
  return ([a,b,c])=>[len*a-x*(up*b+depth*c),depth*b-up*c];
}
export function limited(x,y){
  const distance=hypot(x,y);
  if(distance<.022)return [0,0];
  const gain=Math.min(1,(distance-.022)/.52)/distance;
  return [x*gain,y*gain];
}

export function phoneInput(change,status){
  let source,zero,timer,active=false,sign,revision=0;
  const angle=()=>screen.orientation?.angle??window.orientation??0;
  function reset(){
    zero=null;sign=0;
    change(0,0);
  }
  function read(type,v){
    if(!v||source&&source!==type||!active||document.hidden)return;
    if(!zero){
      zero=calibrated(v);
      if(!zero)return;
      source=type;
      clearTimeout(timer);
      status('sensor','轻轻倾斜手机试试');
    }
    change(...limited(...zero(v)));
  }
  function orientation(e){read('orientation',screenGravity(e,angle()))}
  function motion(e){
    if(source==='orientation')return;
    const a=e.accelerationIncludingGravity;
    if(!a||![a.x,a.y,a.z].every(Number.isFinite))return;
    const size=hypot(a.x,a.y,a.z);
    if(size<7||size>12)return;
    const v=rotated(a.x/size,a.y/size,a.z/size,angle());
    // Motion events on different platforms have opposite conventions.
    sign||=(Math.abs(v[1])>.45?v[1]:v[2])>0?-1:1;
    read('motion',v.map(n=>n*sign));
  }
  function detach(){
    clearTimeout(timer);
    window.removeEventListener('deviceorientation',orientation);
    window.removeEventListener('devicemotion',motion);
    screen.orientation?.removeEventListener?.('change',reset);
    window.removeEventListener('orientationchange',reset);
    source=zero=null;sign=0;
  }
  function stop(){
    revision++;active=false;
    document.removeEventListener('visibilitychange',visible);
    detach();
  }
  function manual(message){
    stop();
    status('manual',message);
  }
  function visible(){
    detach();change(0,0);
    if(document.hidden||!active)return;
    screen.orientation?.addEventListener?.('change',reset);
    window.addEventListener('orientationchange',reset);
    window.addEventListener('deviceorientation',orientation);
    // Only use acceleration when orientation isn't available. Never request
    // another permission outside the originating button gesture.
    if(!window.DeviceMotionEvent?.requestPermission||!window.DeviceOrientationEvent){
      window.addEventListener('devicemotion',motion);
    }
    timer=setTimeout(()=>manual('未收到感应数据，可拖动圆点'),2000);
  }
  return {stop,async start(){
    stop();
    const api=window.DeviceOrientationEvent||window.DeviceMotionEvent;
    if(!isSecureContext||!api||(!navigator.maxTouchPoints&&!matchMedia('(pointer:coarse)').matches)){
      manual('拖动圆点，松手回正');
      return;
    }
    const current=revision;
    status('pending','保持舒适的握持角度');
    if(typeof api.requestPermission==='function'){
      let permission;
      try{permission=await api.requestPermission()}catch{}
      if(current!==revision)return;
      if(permission!=='granted')return manual('未获感应权限，可拖动圆点');
    }
    active=true;
    document.addEventListener('visibilitychange',visible);
    visible();
  }};
}
