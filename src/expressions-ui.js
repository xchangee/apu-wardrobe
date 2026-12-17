// Independent of the five clothing slots. Keep the wardrobe mounted behind
// the picker to preserve the active category, search, selections and scroll.
export function mountExpressionPicker(options,select,view) {
  const closet=document.getElementById("closet");
  const tabs=document.getElementById("closet-tabs");
  const items=document.getElementById("closet-items");
  const art=document.getElementById("closet-art").content;
  const portraits=document.getElementById("expression-art")?.content;
  const icon=name=>art.querySelector('[data-glyph="'+name+'"]')?.cloneNode(true);
  const photo=id=>portraits?.querySelector('[data-face="'+(id||"default")+'"]')?.cloneNode(true);
  function element(tag,className,...children){
    const node=document.createElement(tag);
    if(className)node.className=className;
    node.append(...children.filter(Boolean));
    return node;
  }
  function control(id,glyph,title){
    const button=element("button","",icon(glyph),title);
    button.type="button";
    button.id="expression-"+id;
    return button;
  }

  const open=control("open","Smiley",element("span","","表情"));
  open.className="closet-tab";
  open.setAttribute("role","tab");
  open.setAttribute("aria-selected","false");
  open.tabIndex=-1;
  const back=control("close","CaretLeft","衣橱");
  back.setAttribute("aria-label","返回衣橱");
  const title=element("h2","","切换表情");
  title.id="expression-title";
  const heading=element("div","expression-heading",back,title);
  const preview=element("div","expression-preview");
  const grid=element("div","expression-grid");
  grid.setAttribute("role","group");
  grid.setAttribute("aria-label","选择表情");
  const content=element("div","expression-content",preview,grid);
  const panel=element("section","",heading,content);
  panel.id="expression-panel";
  panel.setAttribute("role","tabpanel");
  panel.setAttribute("aria-labelledby",open.id);
  panel.hidden=true;
  open.setAttribute("aria-controls",panel.id);
  // Keep these adjacent whether the model also includes motion clips.
  document.getElementById("closet-tab-feet").after(open);
  items.after(panel);

  let current="",live;
  const choices=[...options,{id:"",name:"暂不选择"}].map(({id,name})=>{
    const mark=element("span","picked",icon("Check"));
    mark.setAttribute("aria-hidden","true");
    const picture=id?element("span","expression-thumb",photo(id)):
                     element("span","piece-picture",icon("Prohibit"));
    const button=element("button","",picture,element("span","expression-name",name),mark);
    button.type="button";
    if(id)button.dataset.expression=id;
    else button.id="expression-reset";
    button.setAttribute("aria-label",name);
    button.addEventListener("click",()=>choose(id));
    grid.append(button);
    return button;
  });
  function update(){
    const label=options.find(o=>o.id===current)?.name||"默认微笑";
    open.title="当前表情 · "+label;
    for(const button of choices)button.setAttribute("aria-pressed",(button.dataset.expression||"")===current);
    const image=photo(current);
    if(image)image.alt=label;
    preview.querySelector("img")?.remove();
    if(image)preview.prepend(image);
  }
  function choose(id){
    if(id===current)return;
    select(id);
    current=id;
    update();
  }
  function toggle(visible,focus=true){
    // The mounted clothes grid identifies the previous category, including
    // when a city link changed it while the expression panel was visible.
    const previous=document.getElementById(items.getAttribute("aria-labelledby"));
    for(const tab of [previous,open]){
      const selected=tab===(visible?open:previous);
      tab.setAttribute("aria-selected",selected);
      tab.tabIndex=selected?0:-1;
    }
    closet.classList.toggle("choosing-expression",visible);
    closet.setAttribute("aria-labelledby",visible?title.id:"closet-title");
    panel.hidden=!visible;
    if(visible&&live){
      live.hidden=true;
      view.wake();
    }
    if(focus){
      const tab=visible?open:previous;
      tab.focus({preventScroll:true});
      tab.scrollIntoView({block:"nearest",inline:"nearest"});
    }
  }
  tabs.addEventListener("click",event=>{
    const tab=event.target.closest(".closet-tab");
    if(!panel.hidden&&tab&&tab!==open)toggle(false,false);
  },true);
  open.addEventListener("click",()=>toggle(true));
  back.addEventListener("click",()=>toggle(false));
  grid.addEventListener("keydown",event=>{
    const i=choices.indexOf(event.target);
    if(i===-1)return;
    const n=choices.length;
    const cols=getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const col=i%cols;
    const above=i>=cols?i-cols:col+Math.floor((n-1-col)/cols)*cols;
    const below=i+cols<n?i+cols:col;
    const next={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,ArrowUp:above,ArrowDown:below,Home:0,End:n-1}[event.key];
    if(next===undefined)return;
    event.preventDefault();
    choices[next].focus();
    choices[next].click();
  });
  // The wardrobe handles Escape on document bubble. Leave it open when
  // dismissing the expression panel, even after the user dragged the toy.
  document.addEventListener("keydown",event=>{
    if(event.key!=="Escape"||panel.hidden||closet.inert||closet.hidden||
       document.querySelector("dialog[open],#export-menu:not([hidden]),#export-job:not([hidden])"))return;
    event.preventDefault();
    event.stopImmediatePropagation();
    toggle(false);
  },true);
  window.addEventListener("hashchange",()=>{
    if(!panel.hidden&&/^#city(?:\/|$)/.test(location.hash))toggle(false);
  });
  update();
  if(!view)return;

  // A second camera on the same scene samples the pose already advanced by
  // the stage. Keep the WebP behind the live canvas, including on GL loss.
  const {renderer,scene,camera,head,bindOrigin,wake}=view;
  const canvas=element("canvas","expression-live");
  const ctx=canvas.getContext("2d",{alpha:false});
  if(!ctx)return;
  live=canvas;
  live.hidden=true;
  live.setAttribute("aria-hidden","true");
  preview.append(live);
  const source=renderer.domElement;
  const lens=camera.clone();
  lens.clearViewOffset();
  lens.aspect=1.48/.915;
  lens.zoom=1;
  lens.updateProjectionMatrix();
  const distance=.915/(2*Math.tan(lens.fov*Math.PI/360));
  const center=bindOrigin.clone();
  center.x+=.025;
  center.y+=1.307;
  center.z+=.676;
  const upright=lens.quaternion.clone().identity();
  const viewport=renderer.getViewport({copy:v=>v.clone()});
  const scissor=viewport.clone();
  const shadows=renderer.shadowMap;
  source.addEventListener("webglcontextlost",()=>{live.hidden=true});
  new ResizeObserver(()=>{
    if(!panel.hidden&&!closet.hidden&&!closet.inert)wake();
  }).observe(preview);

  return function renderExpressionPreview(){
    if(panel.hidden||closet.hidden||closet.inert||document.hidden)return;
    const w=preview.clientWidth;
    if(!w||!preview.clientHeight||!source.width||!source.height)return;
    const ratio=renderer.getPixelRatio();
    const width=Math.min(810,source.width,Math.floor(source.height*lens.aspect),
                         Math.round(w*Math.max(1.5,ratio)));
    const height=Math.round(width/lens.aspect);
    if(live.width!==width||live.height!==height){
      live.width=width;
      live.height=height;
    }
    // Keep gentle tilts visible. Follow deeper bows or turns closely enough
    // that the eyes and mouth remain in the frame.
    head.localToWorld(lens.position.copy(center));
    head.getWorldQuaternion(lens.quaternion);
    lens.quaternion.rotateTowards(upright,.10);
    lens.translateZ(distance);
    renderer.getViewport(viewport);
    renderer.getScissor(scissor);
    const clipped=renderer.getScissorTest();
    const {autoUpdate,needsUpdate}=shadows;
    try{
      // Draw only into a small corner. The immediately following stage pass
      // repaints the main canvas and performs the single shadow update.
      shadows.autoUpdate=shadows.needsUpdate=false;
      renderer.setViewport(0,0,width/ratio,height/ratio);
      renderer.setScissor(0,0,width/ratio,height/ratio);
      renderer.setScissorTest(true);
      renderer.render(scene,lens);
      ctx.fillStyle="#fcf6f3";
      ctx.fillRect(0,0,width,height);
      ctx.drawImage(source,0,source.height-height,width,height,0,0,width,height);
      live.hidden=false;
    }catch{
      live.hidden=true;
    }finally{
      shadows.autoUpdate=autoUpdate;
      shadows.needsUpdate=needsUpdate;
      renderer.setViewport(viewport);
      renderer.setScissor(scissor);
      renderer.setScissorTest(clipped);
    }
  };
}
