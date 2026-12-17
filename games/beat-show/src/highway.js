import {inks,keys} from './collection.mjs';

const tau=Math.PI*2;
const labels={perfect:'完美',good:'很棒',ok:'接住',miss:'错过',hold:'按住',empty:'空拍'};
const colors={perfect:'#ffdf63',good:'#71f8eb',ok:'#d5c9ff',miss:'#ff94ac',hold:'#fff8d3',empty:'#ffabc3'};
const clip=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));

export function highway(root,settings,session,tempo){
  const bed=root.querySelector('#bed'),canvas=root.querySelector('#fall');
  const ctx=canvas.getContext('2d');
  const pads=[...root.querySelectorAll('.pad')],shelf=root.querySelector('.pads');
  const banner=root.querySelector('#reaction');
  const tee=new Path2D(document.querySelector('#i-TShirt path').getAttribute('d'));
  const effects=[],sparks=[],pressed=[0,0,0,0];
  let width,height,xstep,yhit,cap,prev=performance.now(),dpr;
  const rect=(x,y,w,h,r,c)=>{
    ctx.beginPath();ctx.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)));ctx.fillStyle=c;ctx.fill();
  };
  const gradient=(y,h,stops)=>{
    const g=ctx.createLinearGradient(0,y,0,y+h);
    stops.forEach(([p,c])=>g.addColorStop(p,c));return g;
  };
  const star=(x,y,r,c)=>{
    ctx.beginPath();ctx.moveTo(x-r,y);
    ctx.quadraticCurveTo(x-r*.15,y-.15*r,x,y-r*1.24);
    ctx.quadraticCurveTo(x+.17*r,y-.15*r,x+r,y);
    ctx.quadraticCurveTo(x+.17*r,y+.15*r,x,y+1.24*r);
    ctx.quadraticCurveTo(x-r*.15,y+.15*r,x-r,y);
    ctx.fillStyle=c;ctx.fill();
  };
  function resize(){
    width=bed.clientWidth;height=bed.clientHeight;
    if(!width||!height)return;
    dpr=Math.min(2,devicePixelRatio);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    xstep=width/4;
    yhit=height-shelf.offsetHeight-19;
    cap=clip(Math.min(height*.064,xstep*.33),19,41);
  }
  resize();
  const observer=new ResizeObserver(resize);observer.observe(bed);
  const xOf=i=>xstep*(i+.5);
  const noteColor=n=>n.cue>=0?'#ffcf37':inks[n.lane];
  function capsule(n,y,t,tail,held){
    const x=xOf(n.lane),special=n.cue>=0;
    const color=noteColor(n);
    const w=xstep*(special?.84:.75),h=cap*(special?1.34:1);
    const xl=x-w/2,top=y-h/2;
    ctx.save();
    if(tail!==null){
      const a=tail-h*.34,len=y-a;
      if(len>0){
        rect(x-w*.317,a,w*.634,len,cap*.26,color+'41');
        rect(x-w*.244,a,w*.488,len,cap*.25,
          gradient(a,len,[[0,color+'ed'],[.76,color+'8d'],[1,color+'fe']]));
        rect(x-w*.236,a+1,w*.47,.31*cap,cap*.16,held?'#fffadd':color);
        for(let j=0,u=y-cap*.86;u>a+cap*.39;u-=cap*.85,j++){
          if(u<0||j>30)break;
          ctx.lineWidth=cap*.086;ctx.lineCap='round';ctx.beginPath();
          ctx.moveTo(x-w*.09,u-2);ctx.lineTo(x,u+cap*.067);ctx.lineTo(x+w*.09,u-2);
          ctx.strokeStyle='#fff9';ctx.stroke();
        }
      }
    }
    if(special&&!settings.reduced){
      ctx.shadowColor='#ffc535';ctx.shadowBlur=17*dpr;
      const k=1+.19*Math.sin(t*9);
      star(x-w*.52,y-h*.36,k*h*.19,'#fff68e');star(x+w*.47,y+h*.38,k*h*.142,'#fff68e');
    }
    rect(xl,top+h*.109,w,h,h*.49,'#100b27aa');
    rect(xl,top+h*.056,w,h,h*.49,color);
    ctx.shadowBlur=0;
    rect(xl,top+h*.056,w,h,h*.49,'#2508436b');
    rect(xl,top,w,h*.924,h*.49,gradient(top,h,[[0,'#fff9ef'],[.22,color],[1,color]]));
    rect(xl+w*.13,top+h*.065,w*.23,h*.092,h*.08,'#ffffff90');
    const symbol=special?'#623019':'#24173c';
    if(special){
      const unit=h*.668/256;
      ctx.save();ctx.translate(x-h*.34,y-h*.357);ctx.scale(unit,unit);ctx.fillStyle=symbol;ctx.fill(tee);ctx.restore();
      star(x-w*.315,y,h*.092,'#fffde7');star(x+w*.315,y,h*.092,'#fffde7');
    }else{
      ctx.font=`900 ${Math.round(h*.611)}px "Arial Rounded MT Bold",Arial,sans-serif`;
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=symbol;
      ctx.fillText(keys[n.lane],x,y+.012*h);
    }
    if(held){star(x+.3*w,y-1,h*.32,'#fffddd');star(x-.3*w,y+1,h*.24,'#fffddd');}
    ctx.restore();
  }
  function burst(event){
    const {n,grade,why}=event,hit=grade!=='miss'&&grade!=='empty';
    if(grade==='empty'&&effects.some(s=>s.life<.1&&s.hit))return;
    const word=why==='short'?'松早了':labels[grade];
    banner.textContent=word;
    banner.style.color=colors[grade];
    banner.getAnimations().forEach(a=>a.cancel());
    banner.animate([
      {opacity:1,transform:'translate(-50%,-45%) scale('+(settings.reduced?1:.85)+')'},
      {opacity:1,offset:.25,transform:'translate(-50%,-50%) scale(1)'},
      {opacity:1,offset:.7,transform:'translate(-50%,-50%) scale(1)'},
      {opacity:0,transform:'translate(-50%,-56%) scale(1)'}
    ],{duration:grade==='hold'?670:420,easing:'ease-out'});
    effects.push({i:n.lane,life:0,hit,color:hit?noteColor(n):'#ed3761'});
    if(hit&&!settings.reduced)for(let j=0;j<(n.cue>=0?20:8);j++){
      const a=Math.PI+Math.random()*Math.PI;
      sparks.push({i:n.lane,x:0,y:0,life:0,r:Math.random()*4+2,
        dx:Math.cos(a)*xstep*(1+Math.random()*.57),
        dy:Math.sin(a)*(89+Math.random()*159),color:j%2?noteColor(n):'#fffced'});
    }
  }
  function input(i,v){
    if(v)pressed[i]=1;
    pads[i].classList.toggle('down',v);
  }
  function draw(t,beat,notes=session.notes){
    if(!height||!width)return;
    const now=performance.now(),dt=Math.min(.1,(now-prev)*.001);prev=now;
    const lead=session.limit.lead/settings.speed;
    const speed=yhit/lead;
    const press=beat>=0&&!settings.reduced?Math.exp(-6*(beat%1)):0;
    ctx.clearRect(0,0,width,height);
    for(let i=0;i<4;i++){
      pressed[i]=Math.max(0,pressed[i]-dt*6.4);
      const left=i*xstep;
      const color=inks[i];
      const active=session.down[i]||session.holds[i];
      const alpha=Math.round(50+press*9+Math.max(active?1:0,pressed[i])*84);
      ctx.fillStyle=gradient(0,height,[[0,color+'07'],[.44,color+'10'],
        [yhit/height,color+alpha.toString(16).padStart(2,'0')],[1,color+'1f']]);
      ctx.fillRect(left,0,xstep,height);
      if(i>0){
        ctx.fillStyle='rgba(255,246,255,.15)';
        ctx.fillRect(left-.6,0,1.2,yhit+18);
      }
      for(let y=12;y<yhit-8;y+=17)rect(left+3,y,1.8,2,1,'#ffffff24');
      if(active){
        rect(left+1,0,xstep-2,yhit,2,gradient(0,yhit,[[0,color+'00'],[.85,color+'22'],[1,color+'66']]));
      }
    }
    const beatLen=60/tempo;
    for(let i=Math.floor(t/beatLen);i<=Math.ceil((t+lead)/beatLen);i++){
      const y=yhit-(i*beatLen-t)*speed;
      if(y<0||y>yhit-1)continue;
      ctx.fillStyle=i%4===0?'#fffee22b':'#fffefc12';ctx.fillRect(0,y,width,i%4?1:2);
    }
    ctx.save();
    ctx.shadowColor='#fff5bd';ctx.shadowBlur=(6+press*5)*dpr;
    rect(1,yhit-2,width-2,4,2,'#fffcde');
    ctx.shadowBlur=0;
    for(let i=0;i<4;i++){
      const x=xOf(i);
      rect(x-xstep*.385,yhit-4,xstep*.77,8,4,'#fffef0');
      rect(x-xstep*.385,yhit-2,xstep*.77,4,2,inks[i]);
    }
    ctx.restore();
    for(let i=notes.length-1;i>=0;i--){
      const n=notes[i];
      if(n.state==='done'||n.at-t>lead+.18)continue;
      if(n.end<t-.3)break;
      const held=n.state==='held',y=held?yhit:yhit-(n.at-t)*speed;
      const tail=n.end>n.at?yhit-(n.end-t)*speed:null;
      if(y<-cap)continue;
      const a=y>yhit?Math.max(.41,1-(y-yhit)/72):1;
      ctx.globalAlpha=a;
      capsule(n,Math.min(y,yhit+cap*.65),t,tail,held);
      ctx.globalAlpha=1;
    }
    for(let j=effects.length-1;j>=0;j--){
      const f=effects[j],life=(f.life+=dt)*3.3;
      if(life>1){effects.splice(j,1);continue;}
      const x=xOf(f.i);ctx.globalAlpha=1-life;
      rect(x-.477*xstep,yhit-1.27*cap,xstep*.954,1.82*cap,14,gradient(yhit-1.27*cap,cap*1.82,
        [[0,f.color+'00'],[.65,f.color+'ad'],[1,f.color+'00']]));
      if(f.hit&&!settings.reduced){
        ctx.strokeStyle='#fffef6';ctx.lineWidth=3*(1-life)+.1;
        ctx.beginPath();ctx.ellipse(x,yhit,xstep*(.16+life*.43),cap*(.17+.75*life),0,0,tau);ctx.stroke();
      }
    }
    for(let j=sparks.length-1;j>=0;j--){
      const f=sparks[j];f.life+=dt;
      if(f.life>.46){sparks.splice(j,1);continue;}
      f.x+=f.dx*dt;f.y+=f.dy*dt;f.dy+=333*dt;ctx.globalAlpha=1-f.life/.46;
      star(xOf(f.i)+f.x,yhit+f.y,f.r,f.color);
    }
    ctx.globalAlpha=1;
  }
  return {draw,burst,input,resize,destroy(){observer.disconnect();}};
}
