// Local controls reuse the GLB clips. All channels, including the embroidered
// eyelids and curl joints, advance on the same clock.
export function mountMotions(mixer,clips,initial,play,isPlaying) {
  const choices=[
    ['Soft Breathing','呼吸','idle'],['Wave','挥手','wave'],['Bow','鞠躬','bow'],
    ['March','踏步','march'],['Dance','跳舞','dance'],
    ['Jump','蹦起来','jump'],['Spin','转圈','spin'],['Cry','趴着','prone']
  ].map(([name,label,pose])=>({name,label,pose,clip:clips.find(c=>c.name===name)})).filter(c=>c.clip);
  const el=id=>document.getElementById('motion-'+id);
  if(!mixer||!initial||choices.length<2||!el('tools'))return null;
  const bar=el('tools'),toggle=el('toggle'),menu=el('menu');
  const closet=document.getElementById('closet'),tabs=document.getElementById('closet-tabs');
  const items=document.getElementById('closet-items');
  const art=document.getElementById('closet-art').content;
  const icon=name=>art.querySelector('[data-glyph="'+name+'"]').cloneNode(true);
  const movie=document.getElementById('export-motion');
  const open=document.createElement('button');
  open.id='motion-open';
  open.type='button';
  open.className='closet-tab';
  open.setAttribute('role','tab');
  open.setAttribute('aria-controls',bar.id);
  open.setAttribute('aria-selected','false');
  open.tabIndex=-1;
  const caption=document.createElement('span');
  caption.textContent='动作';
  open.append(icon('PersonSimpleRun'),caption);
  // Motions stay last even if the expression panel is ready first.
  tabs.append(open);

  const back=document.createElement('button');
  back.id='motion-close';
  back.type='button';
  back.setAttribute('aria-label','返回衣橱');
  back.append(icon('CaretLeft'),'衣橱');
  const title=document.createElement('h2');
  title.id='motion-title';
  title.textContent='切换动作';
  title.hidden=back.hidden=true;
  document.getElementById('closet-close').before(back,title);
  back.onclick=()=>show(false);

  // Keep the last clothes grid and its search position intact during playback.
  function show(visible,focus=true){
    const previous=document.getElementById(items.getAttribute('aria-labelledby'));
    const active=visible?open:previous;
    for(const tab of [previous,open]){
      tab.tabIndex=tab===active?0:-1;
      tab.setAttribute('aria-selected',String(tab===active));
    }
    title.hidden=back.hidden=bar.hidden=!visible;
    closet.setAttribute('aria-labelledby',visible?title.id:'closet-title');
    closet.classList.toggle('choosing-motion',visible);
    if(focus){
      active.focus({preventScroll:true});
      active.scrollIntoView({block:'nearest',inline:'nearest'});
    }
  }
  open.onclick=()=>show(true);
  tabs.addEventListener('click',event=>{
    const tab=event.target.closest('.closet-tab');
    if(!bar.hidden&&tab&&tab!==open)show(false,false);
  },true);
  window.addEventListener('hashchange',()=>{
    if(!bar.hidden&&/^#city(?:\/|$)/.test(location.hash))show(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||bar.hidden||closet.hidden||closet.inert||
      document.querySelector('dialog[open],#export-menu:not([hidden]),#export-job:not([hidden])'))return;
    event.preventDefault();
    event.stopImmediatePropagation();
    show(false);
  },true);

  const menuButtons=[];
  let current=initial,fade=null;
  function status(){
    const {label,name,clip}=choices.find(c=>c.clip===current.getClip());
    const playing=isPlaying(),duration=Number(clip.duration.toFixed(2))+' 秒';
    bar.dataset.playing=String(playing);
    bar.dataset.clip=name;
    el('name').textContent=label;
    el('duration').textContent=duration;
    el('state').textContent=playing?'暂停动作':'播放动作';
    for(const b of menuButtons)b.setAttribute('aria-pressed',String(b.dataset.motion===name));
    movie.querySelector('small').textContent=label+' · '+duration;
  }
  function finishFade(){
    if(!fade)return;
    for(const a of fade.from.keys())if(a!==current)a.stop();
    current.setEffectiveWeight(1);
    fade=null;
  }
  function choose(clip){
    const target=mixer.clipAction(clip);
    if(target===current){
      finishFade();
      current.reset().play();
    }else{
      // A second choice during a transition starts from the blended pose.
      const from=new Map();
      for(const {clip:c} of choices){
        const action=mixer.existingAction(c);
        if(!action?.isScheduled())continue;
        from.set(action,action.getEffectiveWeight());
        // Hold the outgoing turn so the shortest path back to the front
        // cannot flip direction at 180 degrees during a crossfade.
        if(c.name==='Spin')action.paused=action!==target;
      }
      if(!from.has(target))target.reset().setEffectiveWeight(0).play();
      current=target;
      fade={from,time:0};
    }
    play(true);
  }
  for(const {clip,name,label,pose} of choices){
    const b=document.createElement('button');
    b.type='button';
    b.className='garment';
    b.dataset.motion=name;
    const picture=document.createElement('span');
    picture.className='piece-picture';
    picture.append(el('art').content.querySelector('[data-pose="'+pose+'"]').cloneNode(true));
    const tick=document.createElement('span');
    tick.className='picked';
    tick.append(icon('Check'));
    b.append(picture,label,tick);
    b.onclick=()=>choose(clip);
    menu.append(b);menuButtons.push(b);
  }
  toggle.onclick=()=>play(!isPlaying());
  menu.addEventListener('keydown',event=>{
    const i=menuButtons.indexOf(event.target),n=menuButtons.length;
    if(i<0)return;
    const cols=getComputedStyle(menu).gridTemplateColumns.split(' ').length;
    const col=i%cols;
    const above=i>=cols?i-cols:col+Math.floor((n-1-col)/cols)*cols;
    const below=i+cols<n?i+cols:col;
    const next={Home:0,End:n-1,ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,ArrowUp:above,ArrowDown:below}[event.key];
    if(next!==undefined){
      event.preventDefault();
      menuButtons[next].focus();
    }
  });
  status();movie.hidden=false;
  return {
    status,
    advance(dt){
      if(fade){
        const u=Math.min(1,(fade.time+=dt)/.31);
        const k=u*u*(3-2*u);
        for(const [a,value] of fade.from)a.setEffectiveWeight(value*(1-k));
        current.setEffectiveWeight(k+(fade.from.get(current)||0)*(1-k));
        if(u===1)finishFade();
      }
      mixer.update(dt);
    },
    // Sample exactly one loop for export. Restore a paused frame afterwards.
    capture(){
      finishFade();
      const time=current.time,duration=current.getClip().duration;
      const sample=t=>{current.time=t;mixer.update(0)};
      return {duration,draw:f=>sample(f*duration),restore:()=>sample(time)};
    }
  };
}
