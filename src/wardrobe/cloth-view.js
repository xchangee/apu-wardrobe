import {garmentGLB} from '../outfit-glb.js';
import {mountComparison} from './cloth-compare.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {cityMap} from './cities.js';
import {standaloneCloth} from './dressing.js';
import {prepareCloth} from './tailor.js';
import {fibres} from './city-fabric.mjs';

const $=id=>document.getElementById('cloth-'+id);
const views=[
  ['正面',0,4],['侧面',81,4],['背面',180,6],['看内里',17,64],['看底部',-27,-47]
];
const rad=T.MathUtils.degToRad;
const dispose=group=>{
  group.traverse(o=>{
    o.geometry?.dispose();
    const m=o.material;
    if(!m)return;
    if(m.userData.cityPrint){
      for(const map of new Set([m.map,m.normalMap,m.roughnessMap,m.aoMap]))map?.dispose();
    }
    m.dispose();
  });
};
const navigation=`
  <div class="cloth-top">
    <button id="cloth-list" aria-haspopup="dialog" data-icon="SquaresFour">逐件对照</button>
    <nav>
      <button id="cloth-download" data-icon="DownloadSimple" disabled><span>下载 GLB</span></button>
      <a id="cloth-try" data-icon="CoatHanger">试穿此款</a>
    </nav>
  </div>
  <div class="cloth-title">
    <div id="cloth-kind"></div>
    <h1><b id="cloth-city"></b><span id="cloth-title"></span></h1>
  </div>
  <div id="cloth-stage">
    <div class="cloth-pager">
      <button id="cloth-prev" data-icon="CaretLeft" title="上一款" aria-label="上一款"></button>
      <button id="cloth-next" data-icon="CaretRight" title="下一款" aria-label="下一款"></button>
    </div>
    <div role="status" id="cloth-progress">正在展开裁片…</div>
  </div>
  <div class="cloth-tools">
    <div id="cloth-angles" role="group" aria-label="查看角度"></div>
    <div id="cloth-optics">
      <button id="cloth-light" data-icon="Sun" aria-pressed="false" title="从侧面打光，查看凹凸和缝线">侧光</button>
      <button id="cloth-minus" data-icon="Minus" title="缩小" aria-label="缩小"></button>
      <button id="cloth-plus" data-icon="Plus" title="放大" aria-label="放大"></button>
      <button id="cloth-reset" data-icon="ArrowCounterClockwise" title="恢复视角" aria-label="恢复视角"></button>
    </div>
  </div>
  <div class="cloth-info">
    <p id="cloth-note" aria-live="polite"></p>
    <p id="cloth-help">拖动旋转，滚轮或双指缩放，双击复位。</p>
  </div>
`;

// Open the clothing alone, without decoding the lamb.
// All geometry and lighting come from the same offline file as try-on.
export async function inspectCloth(canvas,studio){
  const art=document.getElementById('closet-art'),hdr=document.getElementById('studio');
  const box=document.createElement('section');
  box.id='cloth';box.innerHTML=navigation;
  document.body.classList.add('detail-cloth');
  // Keep the open dialog connected and modal until the first draw.
  const modal=document.getElementById('lamb-progress');
  for (const child of [...document.body.children]) {
    if (child !== modal && child !== art && child !== hdr) child.remove();
  }
  document.body.append(box);
  for(const b of box.querySelectorAll('[data-icon]')){
    const svg=art.content.querySelector('[data-glyph="'+b.dataset.icon+'"]');
    if(svg)b.prepend(svg.cloneNode(true));
  }
  $('stage').prepend(canvas);
  canvas.setAttribute('aria-label','服装道具 3D 细节。方向键旋转，加减号缩放，双击复位。');
  canvas.tabIndex=0;
  const ids=Array.from(cityMap.keys());
  const current=()=>{
    const code=/^#city\/(\d{1,3})$/.exec(location.hash)?.[1];
    const key=code?'city'+code.padStart(3,'0'):'city022';
    return cityMap.has(key)?key:ids[0];
  };
  const describe=id=>{
    const row=cityMap.get(id),no=id.slice(4);
    const name=row.city+' · '+row.title;
    const target=new URL(location.href);
    target.search='';
    target.hash='city/'+no;
    $('try').href=target.href;
    const file=no+'-'+row.city+'-'+row.title+'.glb';
    $('download').disabled=true;
    $('download').dataset.file=file;
    $('download').setAttribute('aria-label','下载 '+name+' 的 GLB');
    $('kind').textContent=no+'　·　'+fibres[row.finish.fabric][0];
    $('city').textContent=row.city;
    $('title').textContent=row.title;
    $('note').textContent=row.finish.note;
    document.title=no+' '+name+' | 3D 细看';
  };
  describe(current());
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.NeutralToneMapping;
  renderer.toneMappingExposure=1.05;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.02,14);
  studio(scene,renderer);
  const key=scene.children.find(s=>s.isDirectionalLight&&s.castShadow);
  const angleLight=key.position.clone(),power=key.intensity;
  key.shadow.mapSize.set(1536,1536);
  Object.assign(key.shadow.camera,{left:-1.33,right:1.33,top:1.21,bottom:-1.21,near:3.92,far:10.21});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias=.0037;key.shadow.intensity=.53;
  const control=new OrbitControls(camera,canvas);
  control.enableDamping=false;
  control.zoomToCursor=true;control.minZoom=.62;control.maxZoom=9;
  control.maxTargetRadius=1.08;
  control.minPolarAngle=.018;control.maxPolarAngle=Math.PI-.018;
  control.zoomSpeed=.88;
  let garment=null,half=.92,mode=0,ticket=0,frame=0;
  const comparison=mountComparison($('list'), art.content, current, () => garment, renderer, scene, camera);
  let exporting=false;
  $('download').onclick = async () => {
    if (exporting || !garment || garment.name !== current()) return;
    const button=$('download'), label=button.querySelector('span'), name=button.dataset.file;
    exporting=true;
    button.disabled=true;
    button.setAttribute('aria-busy','true');
    label.textContent='生成中…';
    try {
      const blob=await garmentGLB(garment);
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);
      link.download=name;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    } catch (error) {
      console.error(error);
      $('help').textContent='生成失败，请重试。';
    } finally {
      exporting=false;
      button.removeAttribute('aria-busy');
      button.disabled=garment?.name!==current();
      label.textContent='下载 GLB';
    }
  };
  const buttons=views.map(([label],i)=>{
    const b=document.createElement('button');b.textContent=label;
    $('angles').append(b);b.onclick=()=>preset(i);return b;
  });
  function request(){
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(garment)renderer.render(scene,camera)});
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=$('stage');
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(2.5,devicePixelRatio,2650/Math.max(w,h)));
    renderer.setSize(w,h,false);
    const room=w-(w<590?66:92);
    const r=half*Math.max(w/Math.max(1,room),w/h*.776);
    Object.assign(camera,{left:-r,right:r,top:r*h/w,bottom:-r*h/w});
    camera.updateProjectionMatrix();
    request();
  }
  function mark(i){buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))}
  function preset(i){
    mode=i;
    const [,az,el]=views[i];
    camera.position.setFromSphericalCoords(4,rad(90-el),rad(az));
    control.target.set(0,0,0);camera.zoom=1;
    if(garment){
      // Compute the projected bounds at the requested angle. A hanging
      // tassel, raised hood or curved tail stays inside the frame.
      camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
      garment.updateMatrixWorld(true);
      const b=new T.Box3(),p=new T.Vector3(),matrix=new T.Matrix4();
      garment.traverse(m=>{
        if(!m.isMesh)return;
        matrix.multiplyMatrices(camera.matrixWorldInverse,m.matrixWorld);
        const a=m.geometry.attributes.position;
        for(let k=0;k<a.count;k++)b.expandByPoint(p.fromBufferAttribute(a,k).applyMatrix4(matrix));
      });
      const c=b.getCenter(p);c.z=0;c.applyQuaternion(camera.quaternion);
      control.target.copy(c);camera.position.add(c);
      half=.538*Math.max(b.max.x-b.min.x,(b.max.y-b.min.y)/.776,.36);
    }
    mark(i);control.update();resize();
  }
  function zoom(f){
    camera.zoom=T.MathUtils.clamp(camera.zoom*f,control.minZoom,control.maxZoom);
    camera.updateProjectionMatrix();control.update();request();
  }
  function step(by){
    const k=ids.indexOf(current());
    location.hash='city/'+ids[(k+by+ids.length)%ids.length].slice(4);
  }
  function reset(){preset(0)}
  control.addEventListener('start',()=>mark(-1));
  control.addEventListener('change',request);
  canvas.addEventListener('dblclick',reset);
  $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
  $('minus').onclick=()=>zoom(1/1.39);$('plus').onclick=()=>zoom(1.39);
  $('reset').onclick=reset;
  $('light').onclick=()=>{
    const active=$('light').getAttribute('aria-pressed')!=='true';
    $('light').setAttribute('aria-pressed',String(active));
    if(active)key.position.set(-6.5,2.15,1.37);else key.position.copy(angleLight);
    scene.environmentIntensity=active?.72:1;
    key.intensity=active?3.28:power;
    request();
  };
  new ResizeObserver(resize).observe($('stage'));
  window.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]'))return;
    if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented)return;
    if(e.key==='Home')reset();
    else if(e.key==='+'||e.key==='=')zoom(1.2);
    else if(e.key==='-')zoom(1/1.2);
    else if(e.key==='PageDown'||e.key==='PageUp')step(e.key==='PageDown'?1:-1);
    else if(e.key.startsWith('Arrow')){
      const t=new T.Spherical().setFromVector3(camera.position.clone().sub(control.target));
      t.theta+=rad(e.key==='ArrowLeft'?-15:e.key==='ArrowRight'?15:0);
      t.phi+=rad(e.key==='ArrowUp'?-15:e.key==='ArrowDown'?15:0);
      camera.position.setFromSpherical(t.makeSafe()).add(control.target);
      mark(-1);control.update();
    }else return;
    e.preventDefault();
  });
  const init=prepareCloth();
  async function change(){
    const key=current(),seq=++ticket;
    comparison.loading();
    describe(key);$('progress').hidden=false;canvas.hidden=true;
    $('progress').textContent='正在展开裁片…';
    delete document.body.dataset.inspect;
    await init;
    if(ticket!==seq)return;
    const next=await standaloneCloth(key);
    if(seq!==ticket){dispose(next);return}
    const bounds=new T.Box3().setFromObject(next);
    next.position.sub(bounds.getCenter(new T.Vector3()));
    if(garment){scene.remove(garment);dispose(garment)}
    garment=next;scene.add(next);
    preset(mode);renderer.render(scene,camera);
    canvas.hidden=false;$('progress').hidden=true;
    $('download').disabled=exporting;
    comparison.refresh();
    document.body.dataset.ready='true';document.body.dataset.inspect=key;
  }
  window.addEventListener('hashchange',()=>change().catch(e=>{
    console.error(e);comparison.fail();$('progress').textContent='无法切换，请刷新后重试。';
  }));
  await change();
}
