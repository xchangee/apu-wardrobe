import {christmasCoat} from "./christmas-coat.js";
// Cut in the lamb's bind pose. Dimensions include clearance for the long curls.
import * as T from "three";
import {panel,sew,wrapUV} from "./sewing.js";
import {stitch,cord,floss} from "./city-seams.js";
import {drape,textile} from "./city-drape.js";
import {woodButton} from "./wood-buttons.js";
import {daisy} from "./embroidery.js";
import {cloth,solid,ball,tube,loft,put,shade} from "./tailor.js";

const sides=[-1,1], tau=2*Math.PI, {sin,cos}=Math, power=.85;
const sp=x=>Math.sign(x)*Math.abs(x)**power;
const lerp=(a,b,t)=>a+(b-a)*t;
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const bodice=[
  [.292,.521,.398],[.312,.539,.409],[.343,.545,.416],[.385,.551,.423],
  [.433,.55,.422],[.49,.546,.418],[.536,.544,.417],[.584,.538,.414],
  [.62,.53,.411],[.67,.519,.408],[.705,.513,.407],[.743,.51,.411],
  [.79,.504,.418],[.836,.505,.428],[.88,.506,.443],[.942,.5,.45],[.997,.43,.392]
];

// Follow the rounded chest even at the edges of sewn-on patches.
function front(x,y,lift=0,back=1){
  const level=T.MathUtils.clamp(y,.30,.99);
  const i=bodice.findIndex(row=>row[0]>=level);
  const a=bodice[i-1],b=bodice[i],t=(level-a[0])/(b[0]-a[0]);
  const z=lerp(a[2],b[2],t)*Math.max(0,1-Math.abs(x/lerp(a[1],b[1],t))**(2/power))**(power/2);
  return [x,y,back*(z+lift)];
}
function band(g,m,y,h,x,z,cx=0,cz=0,d=.029,repeats){
  const lip=Math.min(d*.31,h*.15);
  const profile=[[0,lip],[.13,.28*lip],[.31,0],[.65,0],[.87,.25*lip],[1,lip]];
  const piece=loft(g,m,profile.map(([v,inset])=>[y+v*h,x-inset,z-inset,cx,cz]),power);
  if(!repeats)repeats=Math.max(1,Math.round(4*(x+z)));
  wrapUV(piece,profile.length,repeats);
  shade(piece,(x,level)=>.79+.23*Math.sin(Math.PI*(level-y)/h));
  return sew(piece,d,{radial:true,cx,cz,roll:.83,lining:.46});
}
function torso(g,mat,depth,style){
  const profile=[];
  for(let j=1;j<bodice.length;j++){
    const a=bodice[j-1],b=bodice[j];
    for(let k=0;k<3;k++)profile.push(a.map((q,i)=>lerp(q,b[i],k/3)));
  }
  profile.push(bodice.at(-1));
  const piece=loft(g,mat,profile,power,144);
  const {position}=piece.geometry.attributes;
  for(let i=0;i<position.count;i++){
    const a=tau*(i%145/144-.5),y=position.getY(i);
    // Gently puff the body above the welt, leaving the button line in place.
    const fullness=style==="sailor"?0:style==="cardigan"?.022:.011;
    const swell=fullness*Math.exp(-(((y-.483)/.123)**2))*sin(a)**4;
    const gathers=fullness*.3*cos(19*a+.5*sin(8*y))*Math.exp(-(((y-.42)/.09)**2));
    position.setXYZ(i,position.getX(i)+(swell+gathers)*sin(a),y,position.getZ(i)+gathers*cos(a));
  }
  piece.geometry.computeVertexNormals();
  wrapUV(piece,profile.length,4);
  shade(piece,(x,y,z)=>{
    const underarm=Math.exp(-((Math.abs(x)-.48)**2/.014+(y-.731)**2/.023));
    const hem=Math.exp(-(((y-(style==="cardigan"?.38:.342))/.028)**2));
    const placket=z>0&&style!=="sailor"?Math.exp(-((x/.098)**2)):0;
    return (1-.32*underarm)*(1-.23*hem)*(1-.42*placket)*(1-.36*T.MathUtils.smoothstep(y,.729,.93));
  });
  return sew(piece,depth,{radial:true,lining:.44});
}
function seam(g,m,x,z,y,r=.004,cz=0){
  tube(g,m,sample(64,t=>[x*sp(sin(t*tau)),y,cz+z*sp(cos(t*tau))]).slice(0,-1),r,true);
}
function stitches(g,m,fn,n,r=.0039){
  stitch(g,m,fn,n,r,.703);
}

// Unfold the centreline of each shoulder strap, then project across its
// width perpendicular to the warp. This keeps stripes square on the slant.
function strapUV(mesh,cols){
  const {position,uv}=mesh.geometry.attributes;
  const point=i=>new T.Vector3().fromBufferAttribute(position,i);
  const mid=Math.floor(cols/2);
  let rise=0;
  for(let k=mid;k<position.count;k+=cols){
    const p=point(k),a=k>=cols?point(k-cols):p,b=k+cols<position.count?point(k+cols):p;
    rise+=p.distanceTo(a);
    const tangent=new T.Vector3().subVectors(b,a).normalize();
    for(let dx=-mid;dx<=mid;dx++){
      const delta=point(k+dx).sub(p),along=delta.dot(tangent);
      const across=delta.addScaledVector(tangent,-along).length()*Math.sign(dx);
      uv.setXY(k+dx,across/.8+.375,(rise+along)/.8);
    }
  }
}

// Pipes and rolled tape use a small strip of the same cloth.
function piping(g,mat,points,r,closed=false){
  const {geometry}=tube(g,mat,points,r,closed);
  const {uv}=geometry.attributes,length=geometry.parameters.path.getLength();
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*length/.8,uv.getY(i)*tau*r/.8);
}

function button(g,x,y,z,r,wood,thread){
  const trim=floss(thread.userData.thread);
  woodButton(g,[x,y,z+.007],r,wood,trim,x*.738,(y-.56)*.748);
}
function sleeves(g,style,body,cuff,trim){
  for(const s of sides){
    const arm=new T.Group();g.add(arm);
    arm.userData.movingSleeve=true;
    arm.position.set(s*.531,.827,.056);
    arm.rotation.z=s*.53;
    const depth=style==="sailor"?.029:style==="cardigan"?.041:.048;
    const sleeve=loft(arm,body,[
      [-.137,.18,.223,0,.022],[-.116,.186,.23,0,.023],[-.085,.19,.24,0,.023],
      [-.061,.194,.251,0,.022],[-.036,.194,.253,0,.022],[.005,.187,.248,0,.015],
      [.045,.178,.241,0,.002],[.118,.16,.222,0,-.014],[.165,.139,.188,-s*.01,-.02],
      [.21,.105,.15,-s*.04,-.02],[.24,.088,.121,-s*.064,-.02]
    ],.94,112);
    const {position}=sleeve.geometry.attributes;
    for(let i=0;i<position.count;i++){
      const a=tau*(i%113/112-.5),y=position.getY(i);
      const puff=(style==="sailor"?.003:.009)*cos(a*11+.7*sin(24*y))*Math.exp(-(((y+.053)/.079)**2));
      position.setXYZ(i,position.getX(i)+puff*sin(a),y,position.getZ(i)+puff*cos(a));
    }
    sleeve.geometry.computeVertexNormals();
    wrapUV(sleeve,11,2);
    shade(sleeve,(x,y)=>1-.24*Math.exp(-(((y+.088)/.024)**2))-.32*T.MathUtils.smoothstep(y,.079,.223));
    sew(sleeve,depth,{radial:true,cz:.014});
    band(arm,cuff,-.157,.073,.198,.253,0,.022,depth);
    if(style==="sailor"){
      band(arm,trim,-.108,.038,.202,.258,0,.022,.014);
      band(arm,trim,.006,.046,.193,.256,0,.01,.016);
    }else{
      if(style==="cardigan")seam(arm,trim,.199,.254,-.102,.005,.022);
      else stitches(arm,trim,t=>[.2*sp(sin(t*tau)),-.127,.022+.255*sp(cos(t*tau))],34,.0037);
    }
  }
}

function patch(g,mat,thread,cx,bottom,w,h,lift,back=1,selvedge=null){
  const point=(u,v)=>{
    const d=2*u-1;
    const x=cx+w*.5*d*(1-.18*(1-v)**5);
    const y=bottom+h*(v+.17*d**6*(1-v))+.012*v**3*d**2;
    return front(x,y,lift+.018*sin(u*Math.PI)*sin(v*Math.PI*.78),back);
  };
  const po=(u,v)=>{const p=point(u,v);p[2]+=.004*back;return p};
  const fabric=panel(g,mat,22,10,(u,v)=>point(back>0?u:1-u,v),w/.8,h/.8);
  const top=sample(14,u=>point(u,.99));
  const fold=[...sample(5,v=>point(0,1-v)),...sample(16,u=>point(u,0)).slice(1),...sample(5,v=>point(1,v)).slice(1)];
  if(selvedge){
    shade(fabric,(x,y,z)=>{
      const floral=back>0?Math.exp(-42*(x*x+(y-.594)**2)):.08;
      return (1-.42*floral)*(.98-.23*Math.exp(-((y-bottom-h+.018)**2)/.0002));
    });
    // Cut pockets on the straight grain. Rounded corners are folded in.
    const {position,uv}=fabric.geometry.attributes;
    for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)*back/.8,position.getY(i)/.8);
    piping(g,selvedge,top,.011);
    piping(g,selvedge,fold,.007);
    stitches(g,thread,t=>po(.07+.86*t,.91),Math.round(w/.024),.0027);
  }else{
    tube(g,mat,top,.012);
    tube(g,mat,fold,.008);
  }
  sew(fabric,selvedge?.019:.028,{out:.0015,lining:.46});
  stitches(g,thread,u=>po(.08+.84*u,.10),Math.round(w/.028));
  for(const u of [.10,.90])stitches(g,thread,v=>po(u,.15+.72*v),Math.round(h/.035));
}

function cardigan(g,cream,thread,wood,tuck){
  const gold=cloth("#ffc85f","knit"),ribs=cloth("#f5b74f","rib");
  const twist=cloth("#ffcf70","strand"),edge=cloth("#d78b33","felt");
  cream=cloth("#fff1da","lace");
  torso(g,gold,.039,"cardigan");
  sleeves(g,"cardigan",gold,ribs,twist);
  band(g,ribs,.294,.089,.564,.437,0,0,.045,4);
  seam(g,twist,.565,.437,.368,.007);
  for(const s of sides){
    for(const x of [.142,.312]){
      // A real plait with the two yarns alternating front and back.
      for(const phase of [0,Math.PI]){
        const yarn=tube(g,twist,sample(72,t=>{
          const a=2.6*tau*t+phase;
          return front(s*(x+.032*cos(a)),.357+.506*t,.019+.017*sin(a)-.044*(Math.abs(2*t-1)**10));
        }),.023);
        const {position,normal,uv}=yarn.geometry.attributes;
        for(let i=0;i<position.count;i++){
          const u=uv.getX(i),v=uv.getY(i);
          const twist=.0023*sin(tau*(v*3+u*12));
          position.setXYZ(i,position.getX(i)+twist*normal.getX(i),position.getY(i)+twist*normal.getY(i),position.getZ(i)+twist*normal.getZ(i));
          uv.setXY(i,u*.75,v*.14);
        }
        yarn.geometry.computeVertexNormals();
      }
    }
    tube(g,edge,sample(21,t=>front(.081*s,.315+.511*t,.023)),.005);
    if(tuck)continue;
    const collar=(u,v)=>{
      const x=.009+.296*u-.03*u*v;
      const y=lerp(.858+.043*u-.105*Math.sin(Math.PI*u)**.77,.953+.024*u,v);
      return front(s*x,y,.075+.027*Math.sin(Math.PI*v)*sin(Math.PI*u)-.069*v**4+.023*u);
    };
    const face=panel(g,cream,32,12,(u,v)=>collar(s>0?u:1-u,v),.38,.23);
    shade(face,(x,y,z,i)=>.99-.34*(Math.floor(i/33)/12)**3);
    sew(face,.047,{lining:.57,roll:.86});
    stitches(g,thread,t=>{const [x,y,z]=collar(.045+.91*t,.11);return [x,y,z+.002]},14,.0044);
  }
  const placket=panel(g,ribs,16,24,(u,v)=>front(.149*(u-.5),.292+.56*v+.026*(2*u-1)**4*(1-v)**7,
    .032+.011*sin(u*Math.PI)),.18,.7);
  shade(placket,(x,y)=>.94-.36*Math.exp(-((x*x+(y-.466)**2)/.006))-.36*Math.exp(-((x*x+(y-.668)**2)/.006)));
  sew(placket,.04,{lining:.44});
  for(const y of [.466,.668])button(g,0,y,front(0,y,.049)[2],.059,wood,thread);
}

// One continuous strip runs from the front bib up and over the shoulder to
// the back. The grain and the two rows of topstitching follow the full arc.
function suspenders(g,mat,thread,edge,dress){
  for(const s of sides){
    const w=dress?.121:.105,bottom=dress?.718:.77,high=.906;
    const p=(u,v)=>{
      const reach=Math.min(v,1-v);
      const f=Math.min(1,reach*4.4);
      const a=Math.PI*T.MathUtils.clamp((v-1/4.4)/(1-2/4.4),0,1);
      const x=s*(.194+.066*f)+w*(u-.5);
      const y=lerp(bottom,high,f)+(dress?.009:0)*(2*u-1)**4*(1-f)**8;
      const rise=dress?.042:.023;
      const soft=.007*sin(u*Math.PI);
      const [,,z]=front(x,y,rise*(1-f)**1.6+.003+soft);
      // Turn the outer edge down around each shoulder. Keep the full
      // rise at the crown and the same anchor points at both buttons.
      const outer=.5+s*(u-.5);
      const riseAtEdge=.119-.085*outer**2*cos(a)**2;
      // The back of the lamb is flatter than its chest. Ease each
      // strap inward from the bib, keeping the button seat planar.
      const inset=(.053-.027*cos(a))*f;
      let depth=z-inset;
      if(dress&&v<.25){
        const plane=.438-Math.tan(.204*.738)*(s*x-.204);
        const radius=Math.hypot(x-s*.204,y-.755);
        depth=lerp(plane,depth,T.MathUtils.smoothstep(radius,.037,.082));
      }else if(dress&&v>.75){
        // Sew the rear ends onto the outside of the curved waistband.
        const seat=.434*(1-(Math.abs(x)/.519)**(2/power))**(power/2)+.015+soft*.5;
        depth=lerp(seat,depth,T.MathUtils.smoothstep(y,.744,.845));
      }
      return [x+.045*s*sin(a),y+riseAtEdge*sin(a),depth*cos(a)];
    };
    const face=panel(g,mat,12,70,p);
    strapUV(face,13);
    shade(face,(x,y,z,i)=>.99-.19*Math.cos(Math.PI*(i%13)/12)**6-.27*Math.exp(-(((y-.787)/.033)**2)));
    sew(face,dress?.023:.026,{out:.001,lining:.48});
    for(const u of [.124,.876]){
      const coords=t=>{
        const [x,y,z]=p(u,t);return [x,y,z+.0018*Math.sign(z)];
      };
      for(const origin of [0,.752])stitches(g,thread,t=>coords(origin+.247*t),dress?9:7,.0028);
      if(dress)piping(g,edge,sample(47,t=>p(u<.5?0:1,t)),.0047);
    }
  }
}

function overalls(g,cream,thread,wood){
  const denim=cloth("#7186a0","denim"),cuff=cloth("#95a9bf","denim");
  const pocket=cloth("#798fa9","denim"),worn=cloth("#a4b8ca","denim");
  const brass=solid("#bf813b",.36,.36),dark=solid("#78421f",.52,.28);
  // Each leg runs from a round ankle to half of the waistband. The turn at
  // the inseam rises gently to the fly instead of sealing the bottom flat.
  const ankle=(a,xRadius,zRadius)=>{
    const z=sp(cos(a));
    // Flatten the inner wall where the two soft turn-ups press together.
    const x=sin(a)<0?-(Math.max(0,1-Math.abs(z)**5.3)**(1/5.3)):sp(sin(a));
    return [.267+xRadius*x,zRadius*z];
  };
  const legPoint=(u,v)=>{
    const y=.29+.334*v,a=tau*(u-1/12),angle=1.5*Math.PI*u;
    const t=T.MathUtils.smoothstep(v,.04,.30);
    const [,,z]=front(0,Math.max(.30,y));
    const w=.533+.016*sin(Math.PI*v);
    const upper=u<2/3?[w*sp(sin(angle))-.004,z*sp(cos(angle))]:[-.004,-z*cos(3*Math.PI*(u-2/3))];
    const [xx,zz]=ankle(a,.27,.405);
    const x=lerp(xx,upper[0],t);
    const crease=.012*Math.exp(-(((x-.095)/.104)**2))*sin(v*13+7*x)*(1-v);
    const rise=(.017-.067*x)*(1-t);
    // The centre wall ends at the gusset. The outside still runs up to
    // the full waistband. The two closed turn-ups keep the same stitch run.
    const inseam=u>2/3?.238*v*T.MathUtils.smoothstep(sin(3*Math.PI*(u-2/3)),0,.48):0;
    return [x,y+rise-inseam,lerp(zz,upper[1],t)*(1+crease/.402-.03*Math.exp(-((x/.056)**2)))];
  };
  const gusset=loft(g,denim,[
    [.266,.048,.166],[.28,.084,.252],[.296,.128,.321],[.323,.167,.365],
    [.34,.172,.38],[.361,.184,.389],[.391,.207,.398],[.406,.19,.396]
  ],.71);
  wrapUV(gusset,8,2);
  shade(gusset,(x,y)=>.68+.23*T.MathUtils.smoothstep(y,.275,.393));
  sew(gusset,.019,{radial:true});
  gusset.userData.gusset=true;
  for(const s of sides){
    const half=new T.Group();g.add(half);half.scale.x=s;
    const leg=panel(half,denim,96,22,legPoint,1,1,true);
    wrapUV(leg,23,3);
    shade(leg,(x,y,z)=>{
      const bottom=Math.exp(-(((y-.382+.072*x)/.031)**2));
      const waist=Math.exp(-(((y-.577)/.037)**2));
      const crotch=Math.exp(-((x/.065)**2));
      const crease=Math.exp(-(((y-.502+.23*x)/.034)**2));
      return (1-.48*bottom-.44*waist)*(1-.29*crotch)*(1-.22*crease)*(1-.36*Math.exp(-26*(x*x+(y-.57)**2)));
    });
    sew(leg,.024,{radial:true,cx:.268,lining:.4});
    const outline=(u,t,raise=0)=>{
      const a=tau*(u-1/12),lip=.013*Math.pow(2*t-1,4);
      const [x,z]=ankle(a,.282-lip,.446-lip+raise);
      return [x,.264+.116*t-.091*(x-.267)+.004*cos(3*a),z];
    };
    const turnUp=panel(half,cuff,112,8,outline,1,1,true);
    wrapUV(turnUp,9,3);
    shade(turnUp,(x,y,z,i)=>.79+.21*sin(Math.PI*Math.floor(i/113)/8));
    sew(turnUp,.042,{radial:true,cx:.267,lining:.51});
    // Fold the cloth inside, with ease for the rolled cuff of a boot.
    // Leave a true opening around each foot, even from directly underneath.
    const facing=panel(half,denim,112,7,(u,v)=>{
      const [x,y,z]=outline(u,0),a=tau*(u-1/12);
      const t=1-v,inside=.018+.071*t;
      return [lerp(.267+(x-.267)*.908,.26+.245*sp(sin(a)),t),
        y+inside,lerp(z*.923,.012+.357*sp(cos(a)),t)];
    },1,1,true);
    wrapUV(facing,8,3);
    shade(facing,(x,y,z,i)=>.78+.19*Math.floor(i/113)/7);
    sew(facing,.021,{radial:true,cx:.254,lining:.85});
    stitches(half,thread,t=>outline(t,.754,.0025),67,.003);
    piping(half,worn,sample(112,t=>outline(t,.917,.001)).slice(0,-1),.005,true);
    // Soft wear at the stitched corner where the curved hip pocket starts.
    const hip=t=>front(.295+.208*t,.577-.149*Math.sqrt(t),.009);
    piping(half,pocket,sample(24,hip),.012);
    stitches(half,thread,t=>{const [x,y]=hip(t);return front(x+.005,y+.017,.008)},13,.0029);
    stitches(half,thread,t=>legPoint(.323,.281+.578*t),9,.0029);
  }
  band(g,denim,.567,.063,.554,.436,0,0,.029,4);
  stitches(g,thread,t=>[.556*sp(sin(t*tau)),.605,.437*sp(cos(t*tau))],94,.0032);
  for(const b of sides){
    const bib=(u,v)=>front((2*u-1)*(.286-.031*v),.536+.278*v+.013*(2*u-1)**2*(1-v)**5,.034+.004*sin(Math.PI*u),b);
    const chest=panel(g,denim,28,14,(u,v)=>bib(b>0?u:1-u,v));
    shade(chest,(x,y)=>{
      const pocket=1-T.MathUtils.smoothstep(Math.max(Math.abs(x)-.174,y-.719),-.005,.037);
      const rivet=Math.exp(-(((Math.abs(x)-.191)**2+(y-.761)**2)/.0026));
      return (1-.48*pocket)*(1-.43*rivet);
    });
    const {position,uv}=chest.geometry.attributes;
    for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)*b/.8,position.getY(i)/.8);
    sew(chest,.023,{out:.0015,lining:.49});
    piping(g,pocket,sample(16,u=>bib(u,1)),.011);
    stitches(g,thread,t=>bib(t,.94),16);
    for(const s of sides){
      piping(g,pocket,sample(11,v=>bib(.5+.5*s,v)),.006);
      stitches(g,thread,t=>bib(.5+.463*s,t*.8+.08),9,.0029);
      const [x,y,z]=bib(.5+.37*s,.85);
      ball(g,brass,[x,y,z+b*.007],[.039,.039,.019]);
      ball(g,dark,[x,y,z+b*.022],[.028,.028,.007]);
      tube(g,brass,sample(16,t=>[x+.03*cos(t*tau),y+.03*sin(t*tau),z+b*.024]).slice(0,-1),.005,true);
      for(const slope of sides)tube(g,thread,[[x-.012,y-slope*.012,z+b*.03],[x,y,z+b*.034],[x+.012,y+slope*.012,z+b*.03]],.004);
    }
    const inseam=t=>front(0,.381+.164*t,-.004-.006*(1-t)**6,b);
    piping(g,pocket,sample(13,inseam),.008);
    stitches(g,thread,t=>front(.017,.39+.143*t,-.005,b),7,.0032);
  }
  suspenders(g,denim,thread,pocket,false);
  patch(g,pocket,thread,0,.483,.35,.235,.059,1,worn);
  for(const s of sides)patch(g,denim,thread,s*.225,.402,.256,.153,.023,-1,cuff);
  daisy(g,[0,.607,.497],[0,0,.152],2);
}

function petticoat(g,lace,thread,skirt){
  // A square of 4 × 4 quads in every scallop is pulled into a circle and cut
  // out of both layers. The hand-turned eyelet rims meet the lining inside.
  const scallops=27,pitch=16,n=scallops*pitch,cols=n+1;
  const rows=[0,.031,.064,.08,.096,.112,.127,.149,.171,.194,.225,.264,.31,.39,.49,.6,.72,.85,1];
  const at=(i,j)=>{
    const dx=i%pitch-8,dy=j-4;
    if(Math.max(Math.abs(dx),Math.abs(dy))<=2){
      const length=Math.max(1,Math.hypot(dx,dy));
      const r=Math.max(Math.abs(dx),Math.abs(dy))*.5;
      return skirt((Math.floor(i/pitch)+.5+.094*r*dx/length)/scallops,.096+.031*r*dy/length,true);
    }
    return skirt(i/n,rows[j],true);
  };
  const under=panel(g,lace,n,rows.length-1,(u,v)=>at(Math.round(n*u),Math.round((rows.length-1)*v)),1,1,true);
  const geom=under.geometry,idx=geom.index.array,keep=[],holes=[];
  for(let k=0;k<idx.length;k+=6){
    const i=idx[k]%cols%pitch,j=Math.floor(idx[k]/cols);
    if(i>=6&&i<10&&j>=2&&j<6)continue;
    for(let m=0;m<6;m++)keep.push(idx[k+m]);
  }
  geom.setIndex(keep);
  const {uv}=geom.attributes;
  for(let j=0;j<rows.length;j++)for(let i=0;i<=n;i++){
    uv.setXY(j*cols+i,i*5/n,rows[j]*.6);
  }
  shade(under,(x,y,z,i)=>1-.14*cos(tau*(i%cols)/pitch)-.31*T.MathUtils.smoothstep(y,.264,.348));
  for(let k=0;k<scallops;k++){
    const hole=[],rim=[];
    for(const [x,y,dx,dy] of [[6,2,0,1],[6,6,1,0],[10,6,0,-1],[10,2,-1,0]]){
      for(let d=0;d<4;d++){
        const i=k*pitch+x+d*dx,j=y+d*dy;
        hole.push(j*cols+i);
        const p=at(i,j);rim.push([p[0]*1.003,p[1],p[2]*1.003]);
      }
    }
    holes.push(hole);
    piping(g,thread,rim,.0039,true);
  }
  sew(under,.013,{radial:true,roll:.59,lining:.67,holes});
  piping(g,thread,sample(324,t=>skirt(t,0,true)).slice(0,-1),.0078,true);
}

function gingham(g,cream,thread,wood){
  const fabric=cloth("#d45969","check","#fff3e6"),edge=cloth("#d86771","lace");
  const lace=cloth("#fff4df","lace"),stitch=cloth("#fffaf0","lace");
  const skirt=(u,t,lace=false)=>{
    const a=tau*(u-.5);
    const wave=sin(19*a+.22*cos(5*a));
    const ripple=wave*(.033-.023*t)+.007*cos(7*a)+.004*cos(38*a)+.011*sin(19*a-.6)*t**4;
    const r=ripple+(lace?-.032+.007*cos(27*a)*(1-t):-.039*t**8);
    const y=lerp(lace?.24:.326,.686,t)+.012*sin(6*a)*(1-t)+(lace?-.014*cos(27*a)*(1-t):0);
    return [sp(sin(a))*lerp(.65+r,.52+r,t),y,sp(cos(a))*lerp(.506+r,.419+r,t)];
  };
  // A scalloped cotton petticoat under a separately gathered gingham skirt.
  const first=g.children.length;
  petticoat(g,lace,stitch,skirt);
  for(let i=first;i<g.children.length;i++)g.children[i].userData.petticoat=true;
  const topstitch=(u,v,under)=>{
    const [x,y,z]=skirt(u,v,under);
    return [x*1.007,y,z*1.007];
  };
  const pleats=panel(g,fabric,228,22,skirt,1,1,true);
  wrapUV(pleats,23,5);
  shade(pleats,(x,y,z,i)=>{
    const a=tau*((i%229)/228-.5),t=Math.floor(i/229)/22;
    const trough=.5-.5*sin(19*a+.22*cos(5*a));
    return (1.025-.37*trough**1.7)*(1-.46*t**5-.17*(1-t)**8);
  });
  sew(pleats,.024,{radial:true,roll:.89,lining:.58});
  piping(g,edge,sample(228,t=>skirt(t,0)).slice(0,-1),.007,true);
  stitches(g,thread,t=>topstitch(t,.049,false),125,.0025);
  const bib=loft(g,fabric,[[.665,.535,.436],[.674,.544,.441],[.697,.538,.438],[.752,.519,.433],[.779,.514,.432],[.786,.511,.429]],power);
  wrapUV(bib,6,4,.012);
  shade(bib,(x,y)=>.99-.42*Math.exp(-(((Math.abs(x)-.204)**2+(y-.745)**2)/.004)));
  sew(bib,.029,{radial:true,lining:.5});
  piping(g,edge,sample(64,t=>[.544*sp(sin(t*tau)),.671,.442*sp(cos(t*tau))]).slice(0,-1),.009,true);
  stitches(g,thread,t=>[.519*sp(sin(t*tau)),.766,.436*sp(cos(t*tau))],94,.0027);
  const maple=solid("#cc8b51",.57);
  suspenders(g,fabric,thread,edge,true);
  for(const s of sides)button(g,s*.204,.755,.44,.05,maple,thread);
}

function sailor(g,cream,thread,wood,tuck){
  const blue=cloth("#263b56","lace"),crimson=textile("#be2430","satin","水手领巾");
  cream=cloth("#ffedcf","lace");
  torso(g,cream,.028,"sailor");
  for(const bottom of [.394,.531,.668,.805]){
    const stripe=panel(g,blue,72,5,(u,v)=>{
      const a=tau*(u-.5),y=bottom+.054*v;
      const i=bodice.findIndex(row=>row[0]>=y);
      const left=bodice[i-1],right=bodice[i],t=(y-left[0])/(right[0]-left[0]);
      return [(lerp(left[1],right[1],t)+.006)*sp(sin(a)),y,(lerp(left[2],right[2],t)+.006)*sp(cos(a))];
    },1,1,true);
    wrapUV(stripe,6,4);
    sew(stripe,.009,{radial:true,lining:.72});
  }
  sleeves(g,"sailor",cream,cream,blue);
  // The back of the sailor collar folds over the shoulders, ending in two lapels.
  sew(panel(g,cream,30,8,(u,v)=>front(.69*(.5-u),.69+.304*v+.012*(u*2-1)**6,.048,-1),.82,.44),.032);
  for(const y of [.716,.75])tube(g,blue,sample(20,t=>front(.68*(.5-t),y+.012*(2*t-1)**6,.049,-1)),.011);
  for(const s of sides){
    const lapel=(u,v)=>front(s*(.416*u+.045*v),.722+.156*u+.173*v-.036*sin(u*Math.PI),
      .063+.074*sin(Math.PI*v)*u+.036*sin(Math.PI*u)*(1-v)-.088*v**5);
    const collar=panel(g,cream,28,12,(u,v)=>lapel(s>0?u:1-u,v),.6,.24);
    shade(collar,(x,y,z,i)=>.88+.16*Math.sin(Math.PI*(i%29)/29));
    sew(collar,.036,{lining:.55});
    const ribbon=panel(g,blue,28,4,(u,v)=>{
      const [x,y,z]=lapel(s>0?u:1-u,.19+.2*v);
      return [x,y,z+.007];
    },.6,.05);
    sew(ribbon,.011);
    stitches(g,thread,t=>lapel(.03+.93*t,.073),15,.0026);
    if(!tuck){
      const strip=(u,v)=>front(s*(.018+.361*u),.689+.132*u+.04*u**3-.021*sin(u*Math.PI)+(.044+.045*u)*v,
        .074+.02*sin(v*Math.PI)+.036*sin(u*Math.PI)-.065*u**4);
      const tie=panel(g,crimson,22,8,(u,v)=>strip(s>0?u:1-u,v),.53,.108);
      shade(tie,(x,y,z,i)=>.81+.19*sin(Math.PI*Math.floor(i/23)/8));
      sew(tie,.026,{lining:.56});
      const tail=new T.Group();g.add(tail);
      tail.position.set(s*.084,.604,.497);tail.rotation.set(.058,.08*s,s*.58);
      const silk=loft(tail,crimson,[[-.138,0,0],[-.126,.023,.013],[-.073,.047,.028],
        [-.015,.06,.038],[.056,.053,.031],[.1,.039,.022],[.142,.02,.017],[.149,0,0]],.91);
      wrapUV(silk,8,.44);
      shade(silk,(x,y,z)=>.92-.25*Math.exp(-((x/.013)**2))*T.MathUtils.smoothstep(y,-.1,.065)-.27*T.MathUtils.smoothstep(y,.041,.139));
    }
  }
  if(!tuck)ball(g,crimson,[0,.704,.509],[.076,.068,.051]);
  band(g,cream,.297,.056,.553,.423,0,0,.034,4);
  stitches(g,thread,t=>[.554*sp(sin(t*tau)),.329,.425*sp(cos(t*tau))],96,.003);
}

export function linedHood(g,shell,fleece,thread){
  const path=points=>new T.CatmullRomCurve3([...points,...points.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z])]
    .map(p=>new T.Vector3(...p)));
  const base=path([[.023,.774,.459],[.211,.8,.433],[.393,.854,.343],[.509,.902,.141],[.537,.882,-.073],
    [.434,.793,-.303],[.306,.692,-.401],[.166,.642,-.435],[0,.613,-.446]]);
  const crest=path([[.034,.848,.481],[.213,.931,.473],[.423,.976,.358],[.499,.995,.153],[.512,.989,-.104],
    [.426,.949,-.342],[.301,.916,-.466],[.142,.887,-.525],[0,.879,-.54]]);
  const cut=(u,v,layer=0)=>{
    const low=base.getPoint(u),high=crest.getPoint(u);
    const p=low.lerp(high,v);
    const axis=new T.Vector3(p.x,0,p.z).normalize();
    const back=T.MathUtils.smoothstep(-p.z,.19,.5);
    const dart=Math.exp(-((p.x/.024)**2))*back;
    p.addScaledVector(axis,layer+(.047+.027*back-.009*dart)*sin(v*Math.PI)+.018*back*cos(5*p.x));
    return p.toArray();
  };
  const face=panel(g,shell,128,20,(u,v)=>cut(u,v),4,.28);
  shade(face,(x,y,z,i)=>.89+.15*Math.sin(Math.PI*Math.floor(i/129)/20)-.28*Math.exp(-(((Math.floor(i/129)-16)/1.9)**2)));
  sew(face,.053,{radial:true,lining:.53});
  const turn=(u,v)=>cut(u,.704+.314*v,.013+.008*sin(Math.PI*v));
  const inside=panel(g,fleece,128,8,turn,3.25,.095);
  shade(inside,(x,y,z)=>.96-.26*T.MathUtils.smoothstep(y,.919,.966));
  sew(inside,.032,{lining:.66,radial:true});
  for(const side of sides)stitches(g,thread,t=>cut(.5+.005*side,.08+.59*t,.003),7,.0028);
}

function coat(g,cream,thread,wood,tuck){
  const shell=cloth("#90925b"),bias=cloth("#787b48"),pocket=cloth("#a2a469");
  torso(g,shell,.047,"coat");
  sleeves(g,"coat",shell,bias,thread);
  band(g,shell,.292,.064,.558,.429,0,0,.047,4);
  stitches(g,thread,t=>[.56*sp(sin(t*tau)),.317,.431*sp(cos(t*tau))],87,.0035);
  if(!tuck)linedHood(g,shell,cream,thread);
  for(const s of sides)patch(g,pocket,thread,s*.305,.393,.192,.204,.036);
  // One padded facing overlaps the other all the way to the turned hem.
  const flap=(u,v)=>front(-.084+.124*u-.026*(1-v)**4,
    .294+.572*v+.045*u**7*(1-v)**7,.036+.009*sin(u*Math.PI));
  const flapMesh=panel(g,shell,10,22,flap,.16,.72);
  shade(flapMesh,(x,y)=>.98-.28*T.MathUtils.smoothstep(y,.75,.89));
  sew(flapMesh,.038,{lining:.4});
  stitches(g,thread,t=>flap(.86,.03+.86*t),15,.0036);
  for(const y of (tuck?[.445,.633]:[.492,.711])){
    const tan=cloth("#c78449","petal"),toggle=solid("#d99447",.49);
    for(const s of sides){
      const tab=front(s*.121,y,.024);
      ball(g,tan,tab,[.049,.048,.019]);
      const rim=sample(26,t=>[tab[0]+.041*sin(t*tau),y+.041*cos(t*tau),tab[2]+.011]);
      tube(g,wood,rim.slice(0,-1),.0032,true);
      stitches(g,thread,u=>[tab[0]+.035*sin(tau*u),y+.035*cos(tau*u),tab[2]+.014],12,.00186);
    }
    for(const d of sides)cord(g,floss("#f9e5bd"),t=>front(.237*(t-.5),y+d*.011,.043+.021*sin(Math.PI*t)),.0095,25,false,9);
    const peg=ball(g,toggle,front(0,y,.081),[.032,.079,.024],[0,0,-.33]);
    shade(peg,(x,y,z)=>.871+.079*z+.038*sin(12*y+7*x)+.028*cos(14*x-3*y));
    for(const d of sides)ball(g,wood,front(d*.004,y+d*.012,.105),[.009,.009,.004]);
    tube(g,thread,[[-.004,y-.012,front(0,y,.108)[2]],[.004,y+.012,front(0,y,.108)[2]]],.0048);
  }
}

const designs={
  cardigan,denim:overalls,gingham,sailor,coat,
  noelCoat:(g,cream,thread,wood,tuck)=>christmasCoat(g,tuck,{front,torso,sleeves,band,seam})
};
export function clothes(id,tuck){
  const garment=new T.Group();
  garment.position.x=.00792;
  const cream=cloth("#fff2d9","fleece"),thread=cloth("#fff0cc"),wood=solid("#b36c33",.63);
  designs[id](garment,cream,thread,wood,tuck);
  return drape(garment,{n:0},null,true);
}
