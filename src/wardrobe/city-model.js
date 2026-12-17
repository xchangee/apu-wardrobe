import {fitOverSleeves} from './sleeve-ease.js';
import {atShoulder} from './wrist.js';
import {tailoring} from './city-tailoring.js';
import {continuousBibs,joinShorts} from './city-trouser.js';
import {insertPanels} from './city-inset.js';
import {shoulderDrape} from './city-forms.js';
import {travelWear} from './city-travel.js';
import {workFront} from './city-fine.js';
import {winter} from './city-winter.js';
import {baskets} from './city-baskets.js';
import {accessories} from './city-pockets.js';
import {bagInsignia} from './city-applique.js';
import {handwork} from './city-handwork.js';
import {letters} from './city-letters.js';
import {chapters} from './city-chapters.js';
import {stories} from './city-stories.js';
import {mountain} from './city-mountain.js';
import {stitchwork} from './city-stitchwork.js';
import {regions} from './city-regions.js';
import {fitYoke,makeBadge,fullCut,tropical} from './city-fitting.js';
import {makeDetails} from './city-make.js';
import {recutFront,signature} from './city-signature.js';
import {textile,drape} from './city-drape.js';
import {pressCloth} from './textiles/fibre-light.mjs';
import {cutTorso,bodySize as size,relief as bump} from './city-body.js';
import {setSleeve,trousers} from './city-limbs.js';
import {finishEdges} from './city-edge.js';
import {stitch as hemStitch,cord} from './city-seams.js';
import {fibres} from './city-fabric.mjs';
import {dressU} from './city-surface.mjs';
import {faceAndLining,splitChartBack} from './city-binding.js';
// One pattern implementation for the in-page dresser and the GLB exporter.
// Bind space is the same as clothes.js. The lamb faces +Z and is Y-up.
import {addDetails} from './city-details.js';
import {addTails} from './city-tails.js';
import {finishFrontA} from './city-repair-a.js';
import {finishFrontB} from './city-repair-b.js';
import {refineCity} from './city-finish.js';
import {editionA} from './edition-a.js';
import {editionB} from './edition-b.js';
import {editionC} from './edition-c.js';
import {wind} from './edition-thread.js';
import {loosePart} from './city-swing.js';
import {addScarf} from './city-scarves.js';
import * as T from 'three';
import {panel,sew,wrapUV} from './sewing.js';
import {cloth,loft,ball,tube,shade} from './tailor.js';
import {linedHood} from './clothes.js';
const {sin,cos,PI,abs,pow}=Math,tau=2*PI,sides=[-1,1];
const ease=(t,a=0,b=1)=>T.MathUtils.smoothstep(t,a,b),mix=T.MathUtils.lerp;
const sp=(x,k=.85)=>Math.sign(x)*pow(abs(x),k);
const samples=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n));
const offset=([x,y,z],r)=>[x*(1+r),y,z*(1+r)];
function dragonTail(g,base){
  // Changzhou. The tail is part of the romper and sits behind the right arm.
  const tail=new T.Group();g.add(tail);
  tail.position.set(.345,.343,-.185);tail.rotation.z=-1.36;tail.rotation.x=-.42;
  // Pull only the buried root clear of the shoe. Keep the tip, spines
  // and the original hinge position.
  const body=loft(tail,base,[[.08,.077,.097,-.017,-.039],[.122,.105,.139],[.24,.095,.122],
    [.349,.074,.081,-.018],[.45,.047,.047,-.051],[.5,.028,.034,-.079],[.525,.005,.008,-.11]],.94,40);
  wrapUV(body,7,1);sew(body,.004,{radial:true});
  for(const [x,y] of [[-.112,.301],[-.11,.411]])
    ball(tail,cloth('#ee9216','felt'),[x,y,0],[.074,.049,.04],[0,0,-.32]);
  const end=new T.Vector3(-.11,.525,0).applyQuaternion(tail.quaternion).add(tail.position);
  loosePart(g,g.children.indexOf(tail),'tail',tail.position.toArray(),end.toArray());
}
export function cutCity(row,texture,tuck=false){
  if(tuck)row={...row,tucked:true};
  const {type,dye,trim,features,n}=row,has=flag=>features.includes(flag);
  const g=new T.Group();g.position.x=.00792;g.name=row.id;
  const dress=['dress','pleat','robe'].includes(type),pleat=type==='pleat';
  const bib=type==='bib',apron=type==='apron',cape=type==='cape';
  const short=type==='scarf'||(cape&&row.span<145);
  const patch=type==='badge';
  const {finish}=row,fabric=finish.fabric;
  const base=textile(dye,fabric,'裁片'),edge=textile(trim,'satin','包边'),bias=textile(row.cuff,fabric,'贴边');
  const thread=textile(new T.Color(trim).lerp(new T.Color(dye),.34),'floss','明线');
  const handmade=recutFront(n);
  const paint=handmade?textile(n===350?'#f9e7d6':n===100?row.sleeve:dye,n===27?'shibori':n===305?'melon':n===351?'roseikat':tropical(n)||fabric,'衣身'):
    textile('#ffffff',fabric,'刺绣面料',true);
  const data=atob(row.relief);
  if(type==='scarf'){
    addScarf(g,row,paint,tuck);
    return drape(g,row,texture);
  }
  if(patch){
    makeBadge(g,row,paint,size,(u,v)=>bump(data,u,v));
    return drape(g,row,texture);
  }
  const cut=cutTorso(row,data);
  const {bottom,top,A,pos,basis,open,shorts}=cut;
  g.userData.hem={bottom,shorts};
  const columns=pleat?160:128,levels=40;
  // Cut both armholes into the side panels. A square grid around each
  // opening is redistributed on an ellipse before sewing the folded edge.
  const dx=columns/16+3,dy=n===61?10:shorts?9:8,cy=n===61?17:shorts?28:29;
  const centre=n===61?28:open?Math.round(columns*(1.462-open)/(tau-2*open)):columns/4+2;
  const openings=(n===499||shoulderDrape(n)||bib||apron||(short&&n!==61)||n===63)?[]:[centre,columns-centre];
  const drops=openings.map(cx=>{
    if(finish.sleeve==='none')return 0;
    let l=0,r=.84;
    for(let k=0;k<16;k++){
      const m=(l+r)/2;
      if(pos(cx/columns,m)[1]<.617)l=m;else r=m;
    }
    return Math.max(-.268,l-(cy-dy)/levels);
  });
  const pattern=(u,v)=>{
    for(const [h,cx] of openings.entries()){
      const x=(u*columns-cx)/dx,y=(v*levels-cy)/dy,d=Math.max(abs(x),abs(y));
      if(abs(x)<1.47){
        const factor=d>.001&&d<1.25?mix(d/Math.hypot(x,y),1,ease(d,1,1.25)):1;
        const a=(cx+x*dx*factor)/columns,b=(cy+y*dy*factor)/levels;
        const drop=ease(b,0,(cy-dy)/levels)*(1-ease(b,(cy-dy)/levels,(cy+dy)/levels));
        return [a,b+drops[h]*drop*(1-ease(abs(x*factor),.19,1.45))];
      }
    }
    if(n===320)u+=(.093*sin(PI*(1-v)*2.1)-.06)/tau*(1-ease(abs(u-.5),0,.129));
    return [u,v];
  };
  const body=panel(g,paint,columns,levels,(u,v)=>{
    const q=pos(...pattern(u,v));
    return openings.length&&finish.sleeve!=='none'?atShoulder(q):q;
  },1,1,!open);
  const geom=body.geometry;
  shade(body,(x,y,z,k)=>{
    const v=Math.floor(k/(columns+1))/levels;
    const underarm=Math.exp(-((abs(x)-.48)**2/.014+(y-.731)**2/.023));
    return (1-.23*underarm)*(1-.26*ease(y,.781,.95))*(continuousBibs.has(n)?1:.9+.1*ease(v,0,.075));
  });
  const holes=[],armholes=[];
  if(openings.length){
    const ids=geom.index.array,keep=[];
    for(let k=0;k<ids.length;k+=6){
      const x=ids[k]%(columns+1),y=Math.floor(ids[k]/(columns+1));
      if(openings.some(cx=>x>=cx-dx&&x<cx+dx&&y>=cy-dy&&y<cy+dy))continue;
      keep.push(...ids.subarray(k,k+6));
    }
    geom.setIndex(keep);
    for(const cx of openings){
      const ids=[];
      for(const [x,y,m,r,count] of [[-dx,-dy,0,1,dy*2],[-dx,dy,1,0,dx*2],
          [dx,dy,0,-1,dy*2],[dx,-dy,-1,0,dx*2]]){
        for(let k=0;k<count;k++)ids.push((cy+y+r*k)*(columns+1)+cx+x+m*k);
      }
      armholes.push(ids);
      const opening=ids.map(id=>({
        xyz:new T.Vector3().fromBufferAttribute(geom.attributes.position,id).toArray(),
        x:(id%(columns+1)-cx)/dx,y:(Math.floor(id/(columns+1))-cy)/dy
      }));
      if(!setSleeve(g,row,opening,(cx>columns/2?1:-1)*(open?-1:1)))holes.push(ids);
    }
  }
  if(continuousBibs.has(n))joinShorts(g,body,row,cut,holes);
  else faceAndLining(body,textile(n===100?row.sleeve:n===484?'#7b4123':n===490?'#f2d7b4':n===61?'#80a5c4':dye,n===61?'flannel':fabric,'内里'),finish.depth/1000,{radial:true,lining:.62,steps:5,holes},outer=>{
    const {uv}=outer.attributes;
    // The opening is the selvedge on a split jacket. Keep its warp
    // continuous across centre back. A pullover closes at centre back
    // on a whole repeat, including the normal and roughness maps.
    if(handmade)outer.userData.grain=true;
    // The exposed fabric at the shoulders belongs to the pink bodice.
    // Only the petticoat visible between the lower pleats is ivory.
    if(n===350){
      const c=outer.attributes.color;
      const pink=new T.Color('#f47c8c'),ivory=new T.Color('#f9e7d6');
      for(let i=0;i<c.count;i++)if(outer.attributes.position.getY(i)>.49)
        c.setXYZ(i,c.getX(i)*pink.r/ivory.r,c.getY(i)*pink.g/ivory.g,c.getZ(i)*pink.b/ivory.b);
    }
    const tile=fibres[paint.userData.cloth][1];
    const circumference=shoulderDrape(n)?3.88:3.24;
    const repeat=open?circumference:tile*Math.round(circumference/tile);
    for(let j=0;j<=levels;j++)for(let i=0;i<=columns;i++){
      const [u,v]=pattern(i/columns,j/levels);
      const a=A(u,v),across=dressU(a)+(open&&handmade&&a<0?1:0);
      uv.setXY(j*(columns+1)+i,across*(handmade?repeat:1),v*(handmade?top-bottom:1));
    }
    if(open&&!handmade)splitChartBack(outer,columns,levels);
  });
  if(typeof document!=='undefined')pressCloth(body.geometry,row,cut);
  // Each two-tone shell shares the pattern edge, the armholes and the
  // lining. Subdivide the index list instead of stacking a second skin.
  if(n===484||n===490||n===454||n===452||n===312||n===320||n===283||n===322||n===354||n===399||n===400){
    const a=body.geometry,b=a.clone(),indices=a.index.array,primary=[],contrast=[];
    for(let i=0;i<indices.length;i+=6){
      const k=indices[i],u=k%(columns+1),v=Math.floor(k/(columns+1));
      const other=n===484?v>=20:n===490?v>=22:n===454?u<columns*.5:n===452?v>=21:n===399?v>=11:n===400?v>=33:n===354?v>=24:n===320?u>=columns/2:n===322?(Math.floor(v/5)%2===0):v>=(n===312?22:18);
      (other?contrast:primary).push(...indices.subarray(i,i+6));
    }
    // BufferGeometry.clone shares userData. A split panel owns only its
    // own indices, so its pile and contact samples must not alias the body.
    b.userData={...a.userData};
    a.setIndex(primary);b.setIndex(contrast);
    if(typeof document==='undefined')a.userData.checkFullIndex=indices;
    a.userData.pileCount=primary.length;b.userData.pileCount=contrast.length;
    g.add(new T.Mesh(b,textile(n===484?'#7e4324':n===490?'#f0d9ba':n===454?'#ebd0a8':n===452?'#f5e5d0':n===399?'#c296ac':n===400?'#f07618':n===354?'#ed7d33':n===320?'#ffedd5':n===322?'#fff0d7':n===312?'#e4aeab':'#f7f7ed',n===490?'linen':n===452?'jersey':n===399?'satin':n===354?'jersey':finish.fabric,n===484?'栗色短衣':n===490?'杏色短褂':n===454?'黄河入海':n===452?'翻领罩衫':n===399?'交领上襦':n===400?'橘色肩片':n===354?'橘色内衫':n===320?'奶色拼片':n===322?'米白针织间条':n===312?'短上襦':'白色肩片')));
  }
  if(n===559||n===570)insertPanels(body,n,k=>{
    const [u,v]=pattern(k%(columns+1)/columns,Math.floor(k/(columns+1))/levels);
    return [A(u,v),v];
  },armholes);
  const trimStart=g.children.length;
  const sewStand=finishEdges(g,row,cut);
  function finishGarment(){
    if(![24,45,140,178,318,323].includes(n)){
      const stitch=n<=180?editionA:n<=360?editionB:editionC;
      const start=g.children.length;
      g.userData.needlework=stitch(g,row,cut);
      g.userData.workPieces=g.children.length-start;
      wind(g,start);
    }
    if(finish.sleeve!=='none')fitOverSleeves(g,trimStart,row);
    sewStand?.();
    return drape(g,row,texture);
  }
  if(shorts&&!continuousBibs.has(n))trousers(g,row,bottom,a=>basis(a,0));
  if(bib||apron){
    if(row.sleeve)fitYoke(g,row,cut);
    if(n!==523&&n!==82)for(const sign of sides){
      const anchor=n===566?sign*.501:n>360?sign*.417:n===188?sign*.513:row.sleeve?sign*({97:.574,100:.503,162:.489,163:.495}[n]||.423):n===22?(sign<0?-.645:.543):n===328?sign*.55:sign*.32;
      const [x,y,z]=basis(anchor,.877,-.009);
      const strap=(u,v)=>{
        const a=PI*v;
        if(row.sleeve){
          const w=n===566?.086:n===97?.064:.113;
          const X=x+sign*.047*sin(a)+(u-.5)*w;
          const Y=y+(n===566?.274:.245+.012*sin(4*u))*sin(a)-.014*cos(a)**2;
          const [b,h]=size(Y);
          const surface=(h+.081)*pow(1-pow(abs(X)/(b+.046),2/.85),.425);
          // Stay on the raised inner shirt as it narrows at the neck.
          const inset=.035+.017*abs(cos(a))**14+.053*sin(a)**2;
          const Z=(surface-inset)*Math.tanh(cos(a)*3.9)+.004*sin(u*PI);
          return [X,Y,Z];
        }
        if(n>360){
          const ax=anchor+(u-.5)*.234;
          const side=cos(a)<0?sign*PI-ax:ax;
          const foot=basis(side,.847+.034*(2*u-1)**4,.017);
          const depth=abs(foot[2])-.042*sin(a)+.038*sin(Math.min(1,sin(a)/.57)*PI)**1.48;
          return [foot[0]+sign*.048*sin(a),foot[1]+.252*sin(a),depth*cos(a)+.004*sin(u*PI)];
        }
        return [x+sign*.093*sin(a)+(u-.5)*.122,y+.273*sin(a),(z-.058*sin(a))*cos(a)-.012*cos(a)**4+.003*sin(u*PI)];
      };
      sew(panel(g,n===379?textile(trim,'linen','紫色背带'):row.sleeve?textile(dye,'twill','背带'):base,8,44,strap,.14,1.4),.028,{steps:4});
      for(const x of [.1,.9])hemStitch(g,thread,t=>offset(strap(x,t),.006),34);
    }

    if(n<=360&&![22,188,190,206,252,316,328].includes(n)&&!row.sleeve)for(const s of sides){
      const [x,y,z]=basis(s*.32,.903,.009);
      const button=cloth(trim,'felt');
      ball(g,button,[x,y,z],[.045,.045,.021],[0,s*.21,0]);
      for(const slope of sides)tube(g,base,[[x-.016,y-.016*slope,z+.018],[x,y,z+.025],[x+.016,y+.016*slope,z+.018]],.0042);
    }
  }
  const details=makeDetails(g,row,cut,tuck);
  if(n>360){
    travelWear(details,tuck);
    if(!tuck&&has('hood')&&!short)linedHood(g,base,edge,thread);
    return finishGarment();
  }
  tailoring(details,tuck);
  winter(details,tuck);handwork(details);workFront(details);bagInsignia(details);accessories(details);baskets(details);fullCut(details);regions(details);stitchwork(details);mountain(details,tuck);stories(details,tuck);chapters(details,tuck);letters(details,tuck);
  if(!tuck&&has('hood')&&!short)linedHood(g,base,n===94?textile('#46aaa2','plush','绒面帽里'):n===41?textile('#8d481f','flannel','绒面帽里'):edge,thread);
  if(n===308)dragonTail(g,base);
  if(short&&has('hood')){
    const height=n===117?.878:n===250?.93:.506;
    const closure=basis(0,height,.028);
    ball(g,cloth(n===250?'#bc6939':'#c69969','felt'),closure,[.052,.059,.038]);
    tube(g,thread,[basis(-.23,height,.016),basis(0,height-.023,.065),basis(.23,height,.016)],.008);
  }
  addTails(g,row,basis,bottom,top);
  signature(g,row,cut);
  addDetails(g,row,basis,bottom,top);
  finishFrontA(g,row,basis,bottom,top);
  finishFrontB(g,row,basis,bottom,top);
  refineCity(g,row,cut);
  return finishGarment();
}
