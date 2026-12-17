// The offline photographs are native renders of the same model.
// Keep their transform separate from the WebGL camera.
export function gallery(area, options, cover) {
  const images = [...area.querySelectorAll("img")];
  images[1].src = cover.src;
  let slide = 0, scale = 1, x = 0, y = 0;
  let tap = null;
  const pts = new Map();
  const limit = (v, max) => Math.max(-max, Math.min(max, v));
  function draw(){
    const img = images[slide];
    x = limit(x, Math.max(0, (img.offsetWidth * scale - area.clientWidth) / 2));
    y = limit(y, Math.max(0, (img.offsetHeight * scale - area.clientHeight) / 2));
    img.style.transform = 'translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
    area.classList.toggle('enlarged', scale>1);
  }
  function reset(){
    scale = 1; x = y = 0; pts.clear(); tap = null; draw();
  }
  function select(i){
    slide = (i+images.length)%images.length;
    images.forEach((img,j)=>{img.hidden = j !== slide});
    options.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===slide)));
    reset();
  }
  options.forEach((btn,i)=>btn.onclick=()=>select(i));
  images.forEach(img=>img.addEventListener('load',draw));
  new ResizeObserver(draw).observe(area);
  function zoom(factor,ax=0,ay=0){
    const next = Math.min(6, Math.max(1, scale * factor));
    x = ax + (x-ax) * next/scale;
    y = ay + (y-ay) * next/scale;
    scale = next;
    draw();
  }
  const point=e=>{
    const r=area.getBoundingClientRect();
    return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};
  };
  function gesture(){
    const [a,b] = pts.values();
    if(!b) return {...a,span:1};
    return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,span:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  area.onpointerdown=e=>{
    if (e.button!==0 || pts.size>=2) return;
    area.setPointerCapture(e.pointerId);
    const p = point(e);
    pts.set(e.pointerId,p);
    tap = pts.size===1 ? p : null;
  };
  area.onpointermove=e=>{
    if(!pts.has(e.pointerId)) return;
    const p = point(e), before = gesture();
    pts.set(e.pointerId,p);
    const now = gesture();
    if(tap && Math.hypot(p.x-tap.x,p.y-tap.y)>5) tap=null;
    x+=now.x-before.x; y+=now.y-before.y;
    zoom(now.span/before.span,now.x,now.y);
  };
  area.onpointerup=e=>{
    if (!pts.delete(e.pointerId)) return;
    if(tap){
      if(scale>1) reset();
      else zoom(2.35,tap.x,tap.y);
    }
    tap=null;
  };
  area.onpointercancel=area.onlostpointercapture=e=>{
    if (pts.delete(e.pointerId)) tap=null;
  };
  area.addEventListener("wheel",e=>{
    e.preventDefault();
    const p=point(e);
    zoom(Math.exp(-Math.sign(e.deltaY)*Math.min(.27,Math.abs(e.deltaY)*.0025)),p.x,p.y);
  },{passive:false});
  return {zoom,reset,select,next:step=>select(slide+step)};
}
