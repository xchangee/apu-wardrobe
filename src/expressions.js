// Additional embroidery is attached to the existing head in bind coordinates.
// One reusable mesh per chosen expression. The default still uses the original
// skinned stitches and the original clip for both of its eyes.
export function initExpressions(model,wake,T,mountPicker,view){
  const options=[
    ['laugh','开怀'],['wink','调皮'],['love','心动'],['spark','星星眼'],['wow','惊讶'],
    ['shy','害羞'],['plead','委屈'],['mad','气鼓鼓'],['kiss','亲亲'],['sleep','困困'],['cry','哭']
  ].map(([id,name])=>({id,name}));
  const head=model.getObjectByName('Apu_Head');
  const original=[],cloth=[];
  let blink;
  model.traverse(obj=>{
    if(!obj.isMesh)return;
    const name=obj.userData.name||obj.parent.userData.name||obj.name;
    if(/^(Eye |Satin fill |Embroidered glints |Little embroidered smile|Dimple |Satin and lock stitches )/.test(name)){
      original.push(obj);
      if(name==='Eye L')blink=obj.morphTargetInfluences;
    }
    if(name==='Face - inset milk fleece'||name==='Milk plush')cloth.push(obj.geometry);
  });
  if(!head||!blink||!original.length)return;
  const bindOrigin=head.position.clone().setScalar(0);
  // Recover the bind pivot, even when a new expression is selected mid-dance.
  const skin=original.find(o=>o.skeleton)?.skeleton;
  const idx=skin?.bones.indexOf(head)??-1;
  if(idx>=0)bindOrigin.applyMatrix4(skin.boneInverses[idx]);
  else bindOrigin.copy(head.position).negate();

  // No changes to the cheek stitches. Lift only the old contact shadow under
  // the mouth, restoring the exact vertex colours on return to the original.
  const shadows=cloth.map(g=>{
    const {position,color}=g.attributes;
    const plain=color.clone();
    for(let i=0;i<position.count;i++){
      const x=position.getX(i)-.025,y=position.getY(i);
      if(Math.abs(x)<.094 && y>1.211 && y<1.307 && position.getZ(i)>.6){
        plain.setXYZ(i,1,1,1);
      }
    }
    return on=>{g.setAttribute('color',on?plain:color)};
  });
  const cache=new Map();
  const thread=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,metalness:0});
  // All distances below are in the original sculpt's design units (lamb.py).
  const brown=[.071,.019,.006],eye=[.084,.020,.005],light=[1,.963,.848];
  const pink=[1,.173,.224],rose=[.77,.038,.095],red=[.066,.008,.006];
  const gold=[1,.60,.086],ice=[.155,.565,.85],blush=[.72,.079,.094];
  const unit=.003521106,pi=Math.PI, {cos,sin,sqrt,abs,max,min,pow}=Math;
  const face=(x,y)=>.6758-.323*(x-.022)**2-.708*(y-1.338)**2;

  // A full loop starts and ends on the selected pose. Only an explicit
  // reset can take its weight down to zero and reveal the original stitches.
  const period={laugh:4.2,wink:3.2,love:4.5,spark:4.3,wow:3.6,
                shy:4.8,plead:5.2,mad:4.1,kiss:3.8,sleep:6,cry:6};
  function smooth(a,b,x){
    const u=max(0,min(1,(x-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function weight(id,phase){
    // The drops and mouth already animate independently of the eyelids.
    if(id==='cry')return 1;
    // The two small Zs need a shallower pulse to keep their full outlines.
    return 1-(id==='sleep' ? .035 : .10)*sin(pi*phase)**2;
  }
  function embroider(id){
    // Each strip of thread retains the same topology in both poses. The
    // original curved face is also used at intermediate positions.
    const p=[],neutral=[],colors=[],indices=[],parts=[];
    let part;
    function section(kind,x=0,y=0){
      part={kind,x,y,start:p.length,end:p.length};
      parts.push(part);
    }
    function vertex(x,y,h,c,shade=1,origin){
      const [a,b,d]=origin||[part.x,part.y,-.85];
      p.push(x,y,h);
      neutral.push(a,b,d);
      colors.push(c[0]*shade,c[1]*shade,c[2]*shade);
      part.end=p.length;
    }
    function grid(n,m,emit){
      const start=p.length/3;
      for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
        emit(i/n,j/m);
        if(i<n&&j<m){
          const a=start+i*(m+1)+j,b=a+m+1;
          indices.push(a,b,b+1,a,b+1,a+1);
        }
      }
    }
    function patch(x,y,w,c,edges,base=-.55,rise=4.9,origin){
      const ribCount=max(5,Math.round(1.42*w));
      grid(ribCount*5,24,(u,v)=>{
        const a=sin((u-.5)*pi),b=sin((v-.5)*pi);
        const [low,high]=edges(a);
        const dome=sqrt(max(0,(1-a*a)*(1-b*b)));
        const rib=cos(2*pi*(u*ribCount+v*.18));
        vertex(x+a*w,y+low+(high-low)*(b+1)*.5,base+rise*dome+.044*rib,
               c,.95+.055*rib+.06*dome,origin?.(a,b,dome));
      });
    }
    const oval=(x,y,w,h,c,base,rise,origin)=>patch(x,y,w,c,t=>{
      const a=h*sqrt(max(0,1-t*t));return [-a,a];
    },base,rise,origin);
    const heartEdge=(w,t)=>{
      const a=abs(t),edge=sqrt(max(0,1-a*a));
      return [w*(.26-1.18*edge*(1-a*.85)),w*(.26+.63*sqrt(max(0,4*a*(1-a))))];
    };
    const smile=t=>-29.5+6.35*t*t+2.8*t**8;
    const relaxedMouth=(a,b)=>{
      const t=min(1,max(-1,a/.89)),cap=(a-.89*t)/.11;
      const tilt=Math.atan((12.7*t+22.4*t**7)/17.5),r=2.45-.4*t*t;
      const side=sqrt(max(0,1-cap*cap));
      return [.2+17.5*t+r*(cos(tilt)*cap-sin(tilt)*b*side),
              smile(t)+r*(sin(tilt)*cap+cos(tilt)*b*side),
              .6+r*side*sqrt(max(0,1-b*b))];
    };
    const relaxedEye=x=>(a,b,dome)=>[x+a*12.9,b*16.3*sqrt(1-a*a),-.5+5.02*dome];
    const pearl=x=>(a,b,dome)=>[x-4.13+a*4.2,6.29+b*4.9*sqrt(1-a*a),3.58+1.66*dome];

    // Swept stitches on a Catmull-Rom path, with rounded thread ends.
    const puckering=[];
    function stitch(c,r,points,z=.97,fromSmile=false){
      const K=points.length-1,n=K*10;
      const at=f=>{
        const t=min(K-1e-6,max(0,f*K)),i=Math.floor(t),s=t-i;
        const a=points[max(i-1,0)],b=points[i],d=points[i+1],e=points[min(i+2,K)];
        return b.map((v,k)=>v+.5*s*(d[k]-a[k]+s*(2*a[k]-5*v+4*d[k]-e[k]+s*(3*(v-d[k])+e[k]-a[k]))));
      };
      grid(n,12,(u,v)=>{
        const [x,y]=at(u),a=at(u-.002),b=at(u+.002);
        const dir=Math.atan2(b[1]-a[1],b[0]-a[0]),phi=v*2*pi;
        const radius=r*(.83+.17*sin(pi*u)),off=radius*cos(phi);
        let origin;
        if(fromSmile){
          const t=2*u-1,tilt=Math.atan((12.7*t+22.4*t**7)/17.5),rr=2.45-.4*t*t;
          origin=[.2+17.5*t-sin(tilt)*rr*cos(phi),smile(t)+cos(tilt)*rr*cos(phi),.6-rr*sin(phi)];
          // The kiss turns back twice. Sweep the thread along the moving
          // path instead of pinching its cross-section at each bend.
          if(id==='kiss'&&v===0)puckering.push({start:p.length,x,y,dx:b[0]-a[0],dy:b[1]-a[1],t,rr,radius});
        }
        vertex(x-sin(dir)*off,y+cos(dir)*off,z-radius*sin(phi),c,.97+.035*sin((u*n+v)*pi),origin);
      });
      for(const t of [-1,1]){
        const [x,y]=points[t<0?0:K];
        oval(x,y,r*.84,r*.84,c,z-.38,r*1.18,fromSmile?
          (a,b,dome)=>[.2+17.5*t+a*2.1,smile(t)+b*2.1*sqrt(1-a*a),.55+dome*2.18]:null);
      }
    }
    function roundEye(x,rx=12.9,ry=16.3,y=0,kind='plain'){
      section(kind==='heart'?'heart':'eye',x,y);
      if(kind==='heart')patch(x,y,rx,rose,t=>heartEdge(rx,t),-.55,4.8,relaxedEye(x));
      else oval(x,y,rx,ry,eye,-.5,5.02,relaxedEye(x));
      section('glint',x,y);
      if(kind==='star'){
        oval(x-6,y+8,2.05,2.25,light,4,1.08,pearl(x));
        section('spark',x,y);
        patch(x-1,y+1,rx*.78,gold,t=>{
          const h=ry*.8*pow(1-pow(abs(t),.66),1.65);return [-h,h];
        },4.38,1.3);
        oval(x+6,y-6,1.8,1.9,light,4,1.1);
      }else if(kind==='heart'){
        oval(x-.45*rx,y+.48*rx,.14*rx,.16*rx,light,2.8,1.28,pearl(x));
      }else{
        oval(x-rx*.32,y+ry*.38,rx*.325,ry*.30,light,3.58,1.66,pearl(x));
        if(kind==='dewy'){
          section('dew',x,y);
          oval(x+rx*.35,y+ry*.20,rx*.16,ry*.13,light,4.3,1.05);
          patch(x,y-ry*.60,rx*.70,ice,t=>[-3.1+3*t*t,1+1.1*t*t],3,1.35);
        }
      }
    }
    function shutEye(x,s){
      const angle=id==='kiss'||id==='wink'||id==='cry';
      const w=angle?10.65:13.75;
      section('lid',x);
      patch(x,0,w,brown,t=>{
        const y=id==='laugh'?6-10*t*t:angle?-4.1*s*t-3.9:-5.7+5.7*t*t;
        const r=(angle?2.93:2.72)*min(1,2.7*sqrt(1-t*t));
        return [y-r,y+r];
      },-.15,3.53,relaxedEye(x));
      section('reflection',x);
      oval(x-3,-4,.01,.01,light,3.1,0,pearl(x));
      if(angle){
        section('lash',x-9*s,-.2);
        stitch(brown,2.88,[[x-9*s,-.2],[x+2*s,4],[x+10*s,8.3]]);
      }
    }
    for(const s of [-1,1]){
      const x=s*41.7;
      switch(id){
        case 'cry':{
          shutEye(x,s);
          section('brow',x,20);
          stitch(brown,2.45,[[x-11*s,26],[x-4*s,20],[x+9*s,16.5]]);
          // One tapered drop and a pearl catchlight move together on the cheek.
          const a=x+7*s;
          section('drop',a,-8);
          patch(a,-26,8.1,ice,t=>[-9.7*sqrt(1-t*t),18.2*(1-abs(t))**.7],-.28,4.75);
          oval(a-2.1,-24,1.94,2.93,light,4.12,1.3);
          break;
        }
        case 'love':roundEye(x,17.7,17.7,0,'heart');break;
        case 'spark':roundEye(x,15.5,18.6,1,'star');break;
        case 'wow':
          roundEye(x,13.75,15.3,1);
          section('brow',x,19);
          stitch(brown,2.1,[[x-8,25],[x,29],[x+8,25]]);break;
        case 'plead':
          roundEye(x,14.65,16.55,-2,'dewy');
          section('brow',x,19);
          stitch(brown,2.05,[[x-10*s,27],[x-4*s,22],[x+7*s,20]]);break;
        case 'mad':
          roundEye(x,10,12.5,-3);
          section('brow',x,21);
          stitch(brown,2.92,[[x-13*s,11],[x-4*s,14],[x+9*s,21]]);break;
        default:
          if(id==='wink'&&s<0)roundEye(x);
          else shutEye(x,s);
          if(id==='shy')for(let k=0;k<3;k++){
            const a=s*(73+8*k);
            section('blush',a,-18.5);
            stitch(blush,1.28,[[a-2,-23],[a+2,-14]],4.3);
          }
      }
    }
    section('mouth');
    const lip=points=>stitch(brown,2.45,points,.97,true);
    switch(id){
      case 'cry':
        patch(0,-36,21,red,t=>{
          const a=sqrt(max(0,1-t*t));
          return [-a*(3.55+7*t*t),a*(22-8*t*t)];
        },-.5,4.8,relaxedMouth);
        section('tongue',0,-34);
        oval(0,-34,12.7,4.85,pink,3.42,1.36);
        break;
      case 'laugh':
      case 'spark':{
        const [w,y,h]=id==='laugh'?[22,-17,23]:[15.8,-20,16];
        patch(0,y,w,red,t=>{
          const a=sqrt(max(0,1-t*t));return [-h*a,a*(3-1.8*a)];
        },-.5,4.45,relaxedMouth);
        section('tongue',0,-30);
        patch(0,y-.64*h,.71*w,pink,t=>{
          const a=sqrt(max(0,1-t*t));return [-h*.23*a,h*.26*a];
        },3.29,.97);
        break;
      }
      case 'wink':
        lip([[-16,-21],[-11,-26],[0,-29],[12,-26],[18,-20]]);
        section('tongue',7,-27);
        patch(7,-26,8.7,pink,t=>[-10*sqrt(max(0,1-t*t)),1.8*t-1.7],2.25,1.3);
        stitch(rose,.83,[[7,-28],[7,-32]],3.68);break;
      case 'love':lip([[-18,-20],[-14,-25],[-7,-25.5],[0,-21],[7,-25.5],[14,-25],[18,-20]]);break;
      case 'wow':
        oval(0,-27,9.7,12,red,-.55,4.9,relaxedMouth);
        section('tongue',0,-32);
        oval(0,-33,5,2.65,pink,3.3,1);break;
      case 'shy':lip([[-12,-21],[-6,-25],[0,-26],[7,-25],[12,-21]]);break;
      case 'plead':
        lip([[-14,-29],[-9,-25],[0,-23],[9,-25],[14,-29]]);
        section('tear',51,-15);
        patch(52,-25,5.3,ice,t=>[-5.7*sqrt(max(0,1-t*t)),10*(1-abs(t))],-.4,3.95);
        oval(50.5,-24,1.32,1.68,light,3.2,.95);break;
      case 'mad':
        lip([[-13,-26],[-6,-28],[0,-25],[6,-28],[13,-26]]);
        for(const s of [-1,1]){
          section('crease',s*22,-26);
          stitch(brown,1.92,[[s*22,-21],[s*24,-26],[s*22,-31]]);
        }
        break;
      case 'kiss':
        lip([[-7,-15],[3,-16],[7,-20],[-1,-25],[7,-29],[4,-34],[-6,-35]]);
        section('kiss',12,-25);
        patch(24,-25,7.1,rose,t=>heartEdge(7.1,t),-.55,4.8);
        oval(20.8,-21.6,1,1.14,light,2.8,1.28);break;
      case 'sleep':
        oval(0,-27,6.1,6.9,red,-.55,4.9,relaxedMouth);
        for(const [a,b,k] of [[54,17,5],[70,30,7]]){
          section('sleep',a-7,b-10);
          stitch(brown,1.65,[[a-k,b+k-1],[a+k,b+k+1],[a-k,b-k-1],[a+k,b-k+1]]);
        }
        break;
    }
    const geometry=new T.BufferGeometry();
    const position=new T.Float32BufferAttribute(p,3),color=new T.Float32BufferAttribute(colors,3);
    geometry.setAttribute('position',position);
    geometry.setAttribute('color',color);
    geometry.setIndex(indices);
    const mesh=new T.Mesh(geometry,thread);
    mesh.name='Expression_'+id;
    mesh.position.copy(bindOrigin);
    mesh.frustumCulled=false;
    const dst=position.array;
    const openMouth=['sleep','wow','laugh','spark','cry'].includes(id);
    function pose(amount,phase,lids){
      const swing=sin(4*pi*phase);
      // Two short bursts of sobbing with a pause for breath.
      const sob=id==='cry'?max(...[34,46,57,78,89,100,110].map(f=>1-smooth(0,5,abs(144*phase-f)))):0;
      const lips=smooth(id==='sleep' ? .29 : .04,1,amount);
      for(const {kind,x:cx,y:cy,start,end} of parts){
        let mix=amount,blinkAmount=0,scale=1,dy=0,dx=0;
        const shut=kind==='lid'||kind==='reflection';
        const highlight=kind==='glint'||kind==='reflection'||kind==='dew'||kind==='spark';
        switch(kind){
          case 'lid': case 'reflection':
            mix=smooth(0,id==='sleep' ? .87 : .94,amount);
            blinkAmount=lids*(1-smooth(.05,.5,amount));
            break;
          case 'heart':case 'eye':case 'glint':
            blinkAmount=lids;
            if(id==='love')scale=1+.058*amount*swing;
            break;
          case 'spark':case 'dew':
            mix=smooth(.14,.83,amount);blinkAmount=lids;
            if(kind==='spark')scale=1+.12*mix*swing;
            break;
          case 'mouth':mix=lips;break;
          case 'tongue':mix=smooth(.27,.9,amount);break;
          case 'lash':mix=smooth(.56,.94,amount);break;
          case 'blush':case 'crease':mix=smooth(.24,.95,amount);break;
          case 'brow':mix=smooth(.02,.82,amount);dy=-2.5*mix*sob;break;
          case 'drop':
            mix=smooth(.45,.95,amount);
            scale=1+mix*(.16*sin(14*pi*phase+(cx<0?0:1.64))+.11*sob);
            break;
          case 'tear':
            mix=smooth(.54,1,amount);dy=-2.3*mix*swing;break;
          case 'kiss':
            mix=smooth(.45,1,amount);dx=3*mix*swing;dy=1.6*mix*swing;break;
          case 'sleep':{
            const large=cx>55;
            mix=smooth(large ? .82 : .63,1,amount);
            const drift=sin(4*pi*phase-(large ? .75 : 0));
            dx=2.6*mix*drift;dy=4.2*mix*drift;
            break;
          }
        }
        for(let i=start;i<end;i+=3){
          let x=neutral[i]+(p[i]-neutral[i])*mix;
          let y=neutral[i+1]+(p[i+1]-neutral[i+1])*mix;
          let h=neutral[i+2]+(p[i+2]-neutral[i+2])*mix;
          if(scale!==1){
            x=cx+(x-cx)*scale;
            y=cy+(y-cy)*scale;
          }
          if(kind==='heart'){
            for(let k=0;k<3;k++)color.array[i+k]=colors[i+k]*(mix+(1-mix)*eye[k]/rose[k]);
          }
          if(kind==='mouth'&&openMouth){
            for(let k=0;k<3;k++)color.array[i+k]=colors[i+k]*(mix+(1-mix)*brown[k]/red[k]);
          }
          if(kind==='reflection')h-=3*smooth(.55,.85,mix);
          if(blinkAmount>0){
            const base=shut?neutral[i+1]:y;
            y+=(-5.1+3.68*((x-cx)/12.9)**2+.132*base-y)*blinkAmount;
            h+=((highlight?-1.9:.48*h+.29)-h)*blinkAmount;
          }
          if(id==='cry'&&(kind==='mouth'||kind==='tongue')){
            y+=(y+16)*mix*(.065*swing-.30*sob);
          }else if((kind==='mouth'||kind==='tongue')&&(id==='sleep'||id==='laugh'||id==='wow')){
            const center=id==='laugh'?-17:-27;
            y+=(y-center)*mix*swing*(id==='sleep' ? .2 : .075);
          }
          const X=.02487+unit*(x+dx),Y=1.35533+unit*(y+dy);
          dst[i]=X;dst[i+1]=Y;dst[i+2]=face(X,Y)+unit*h;
        }
      }
      for(const {start,x,y,dx,dy,t,rr,radius} of puckering){
        const a=1-lips;
        const phi=Math.atan2(a*(12.7*t+22.4*t**7)*.008+dy*lips,a*.14+dx*lips);
        for(let j=0;j<=12;j++){
          const i=start+j*3,off=(a*rr+lips*radius)*cos(j*pi/6);
          const X=.02487+unit*(a*(.2+17.5*t)+lips*x-sin(phi)*off);
          const Y=1.35533+unit*(a*smile(t)+lips*y+cos(phi)*off);
          dst[i]=X;dst[i+1]=Y;dst[i+2]=face(X,Y)+unit*(a*neutral[i+2]+lips*p[i+2]);
        }
      }
      if(id==='love'||openMouth)color.needsUpdate=true;
      position.needsUpdate=true;
      geometry.computeVertexNormals();
    }
    return {mesh,pose};
  }

  // Use the same clock as the body, so a paused pose, background tab or
  // offline export never advances just the face.
  let chosen='',active='',phase=0,resetElapsed=0,attached=null;
  const resetDuration=.48;
  function display(id,at,fade=1){
    const target=cache.get(id);
    if(target!==attached){
      if(attached)head.remove(attached.mesh);
      if(target)head.add(target.mesh);
      attached=target;
      for(const item of original)item.visible=!target;
      for(const set of shadows)set(!!target);
    }
    target?.pose(weight(id,at)*fade,at,blink[0]);
  }
  function render(){
    display(active,phase,1-smooth(0,resetDuration,resetElapsed));
  }
  function choose(id){
    if(id&&!cache.has(id))cache.set(id,embroider(id));
    chosen=id;
    document.body.dataset.expression=id||'default';
    resetElapsed=0;
    // Swap directly, even when the previous reset was still fading out.
    if(id||!view?.isPlaying()){
      active=id;
      phase=0;
    }
    render();
    wake();
  }
  const preview=mountPicker(options,choose,view&&{...view,head,bindOrigin,wake});
  return {
    frame(dt){
      if(active&&(dt>0||!chosen)){
        if(chosen)phase=(phase+dt/period[chosen])%1;
        else{
          resetElapsed+=dt;
          if(resetElapsed>=resetDuration||!view?.isPlaying())active='';
        }
        render();
      }
      preview?.();
    },
    // Still images and turntables show the chosen expression at its peak.
    // A motion movie samples whole facial cycles so both endpoints align.
    capture(duration){
      if(!chosen&&!active)return;
      if(!duration&&view?.isPlaying())display(chosen,0);
      const cycles=chosen&&duration?max(1,Math.round(duration/period[chosen])):0;
      return {
        draw(f){display(chosen,f*cycles%1)},
        restore:render
      };
    }
  };
}
