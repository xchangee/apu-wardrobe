// Optional demo URLs leave the usual restored outfit unchanged.
export function demoLook(){
  const id=new URLSearchParams(location.search).get('demo');
  return ({
    seams:{items:['gingham','bunny'],clip:'March'},
    inseam:{items:['denim','rally'],clip:'March'},
    cuffs:{items:['city362','boots'],clip:'Wave'},
    pressure:{items:['bow','pearlShell','handpopsicle','maryjane'],clip:'Spin'},
    touch:{items:['beret','gingham','handbasket','maryjane'],clip:'March'},
    ears:{items:['bunnybonnet','gingham','maryjane'],clip:'Dance'},
    magic:{items:['witch','cardigan','moonWatch'],clip:'Spin'},
    pom:{items:['knit','cardigan','scarf'],clip:'Jump'},
    cherries:{items:['cherry','gingham'],clip:'Dance'},
    hatbow:{items:['bunnybonnet','cardigan'],clip:'Bow'},
    luggage:{items:['gingham','pack','camera','maryjane'],clip:'Spin'},
    purse:{items:['gingham','cherryPurse','handbasket'],clip:'Dance'},
    layers:{items:['gingham','scarf','maryjane'],clip:'Dance'},
    floor:{items:['gingham','scarf','maryjane'],clip:'Cry'},
    cape:{items:['cardigan','snowMantle'],clip:'Wave'},
    dance:{items:['gingham','moonWatch','maryjane'],clip:'Dance'},
    spin:{items:['gingham','moonWatch','maryjane'],clip:'Spin'},
    bow:{items:['cardigan','scarf'],clip:'Bow'},
    jump:{items:['gingham','collegeTie','maryjane'],clip:'Jump'},
    bag:{items:['sailor','cherryPurse','handbasket'],clip:'March'}
  })[id];
}
export function attachComparison(dynamics,wake,reduced,camera,controls,resize){
  const bar=document.querySelector('.motion-playback');
  if(!bar||!dynamics)return;
  const btn=document.createElement('button');
  btn.type='button';
  btn.id='gravity';
  const style=document.createElement('style');
  style.textContent=`
    #closet #gravity{min-height:38px;padding:0 13px;border-radius:14px;gap:6px;white-space:nowrap;background:var(--soft)}
    #closet #gravity[aria-pressed=true]{color:#994316;background:#ffebd8}
    #closet #gravity:before{content:"";width:7px;height:7px;border-radius:50%;background:#b2a598}
    #closet #gravity[aria-pressed=true]:before{background:#e56816}
    #closet #gravity:focus-visible{text-decoration:underline;text-underline-offset:4px}
    @media (hover:hover){#closet #gravity:hover{filter:brightness(.96)}}
    @media (max-width:1000px){#motion-duration{display:none} #closet #motion-toggle{padding-inline:8px;min-width:36%} #closet #gravity{padding-inline:10px}}
  `;
  document.head.append(style);
  document.getElementById('motion-toggle').before(btn);
  function sync(){
    btn.textContent='物理模拟';
    btn.setAttribute('aria-pressed',String(dynamics.enabled));
    btn.title='切换头饰、衣服和配饰的重力、惯性与碰撞';
  }
  btn.onclick=()=>{dynamics.enabled=!dynamics.enabled;sync();wake();};
  sync();
  const demo=demoLook();
  if(demo){
    style.textContent+=`@media(min-width:750px) and (min-height:551px) and (orientation:landscape){
      body:not(.closet-closed) #stage{--fit-height:.71}
    }`;
    resize();
    if(demo.clip==='Bow'){
      camera.position.setFromSphericalCoords(controls.getDistance(),controls.getPolarAngle(),-1.12);
      controls.update();
    }
    document.getElementById('motion-open').click();
    if(!reduced)document.querySelector('[data-motion="'+demo.clip+'"]').click();
  }
}
