import * as T from "three";
import {finished,barrette,sprout} from "./head-workroom.js";
import {put,ball} from "./tailor.js";
import {finish,gold,pearl,nap,silk,thread,tint} from "./head-finishes.js";
import {panel} from "./sewing.js";
import {crown,ribbon,dashes,strand} from "./head-needlework.js";
import {markTrim} from './head-trim.js';

const {PI,sin,cos,sqrt}=Math, tau=2*PI;
const samples=(n,at)=>Array.from({length:n},(_,i)=>at(i/(n-1)));
function mount(parent,pos,angles=[0,0,0],scale=1){
  const g=new T.Group();
  g.position.set(...pos);
  g.rotation.set(...angles);
  g.scale.setScalar(scale);
  parent.add(g);
  return g;
}
function cord(parent,mat,r,points,n=12){
  const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  return put(parent,new T.TubeGeometry(line,n,r,7),mat);
}
function bead(parent,mat,pos,r,rot){
  const m=put(parent,new T.SphereGeometry(1,16,10),mat,pos,rot);
  m.scale.set(...(typeof r==="number"?[r,r,r]:r));
  return m;
}
// Silk leaves. Both the corded veins and the contrasting midrib follow the curl.
function leaf(parent,pos,angle,len,color="#538465",tilt=0){
  const g=mount(parent,pos,[0,tilt,angle],len);
  const at=(u,t)=>{
    const a=tau*u,s=sin(PI*t),y=-.257*sin(a)*s**.79*(1+.074*cos(14*PI*t));
    return [t,y+.084*s,.096*cos(a)*s+1.28*y*y+.147*t*t+.026*s+.012*s*cos(6*a)];
  };
  const blade=panel(g,silk(color),24,21,at,.496,.681,true);
  tint(blade,(x,y,z,i)=>{
    const rib=.081*cos(tau*(i%25)/24*4)+.044*sin(x*34-17*Math.abs(y));
    return [.445+.426*x+rib,.616+.296*x+rib,.771-.145*x+rib];
  });
  const midrib=thread("#bfd787"),rib=thread("#92b469");
  strand(g,midrib,t=>at(0,.041+t*.912),19,t=>.0148-.0118*t);
  for(let i=0;i<4;i++)for(const s of [-1,1]){
    const start=.105+.16*i+(s<0?.035:0);
    strand(g,rib,t=>{
      const [x,y,z]=at(.165*s*t,start+.165*t+.054*t*t);
      return [x,y,z+.0016];
    },8,t=>.0081-.0062*t);
  }
  return {g,at};
}

// Five folded thread loops form small accent flowers, sized to sit in the
// gaps of the main bloom. Each head is gathered at the base by a gold bead.
function floret(parent,p,r,color="#ffead0",tilt=-.19){
  const g=mount(parent,p,[tilt,.09,p[0]*8],r),silky=silk(color);
  for(let k=0;k<5;k++){
    const a=k*tau/5;
    const petal=put(g,new T.SphereGeometry(1,9,6),silky,[.535*sin(a),.535*cos(a),.077]);
    petal.rotation.set(.289,0,-a,"ZXY");
    petal.scale.set(.323,.541,.272);
    tint(petal,(x,y,z)=>[.893+.106*y,.733+.247*y,.596+.355*y]);
  }
  put(g,new T.SphereGeometry(.285,10,7),gold(),[0,0,.292]);
}
function blossom(parent,pos,size,spin=0,color="#fff4d7",angle=-.4){
  const g=mount(parent,pos,[angle,0,spin],size);
  const petal=silk(color),heart=finish("gilt","#df8f2f"),filament=thread("#ffdb88");
  for(let i=0;i<9;i++){
    const p=mount(g,[0,0,0],[.104*cos(i*4.12),-.09*sin(i*2.2),tau*i/9]);
    const surface=(u,t)=>{
      const a=tau*u,b=Math.PI*t,h=sin(b)**.72;
      const y=-.231*h*sin(a)*(.782+.435*t);
      const notch=.059*cos(a)**2*t**12;
      const crease=.032*h*cos(4*a)*cos(a),tip=.086*sin(PI*t)*t+.059*t**7;
      return [.144+(.877+.031*sin(7.5*i))*t-notch,y,.044+.089*h*cos(a)+tip+2.33*y*y+.071*sin(i*1.4)*t-crease];
    };
    const m=panel(p,petal,20,13,surface,.164,.392,true);
    tint(m,(x,y,z,i)=>{
      const fold=.065*(1+cos(4*tau*(i%21)/20));
      return [.842+.148*x-fold*.42,.457+.539*x-fold,.215+.78*x-fold];
    });
    for(const sign of [-1,1])strand(p,filament,t=>surface(sign*.055*t,.184+.508*t),7,t=>.012-.0096*t,false,5);
  }
  tint(bead(g,heart,[0,0,.137],[.363,.363,.236]),(x,y,z)=>[.731+.269*z*z,.471+.52*z*z,.216+.752*z*z]);
  const ochre=thread("#cf7219"),butter=thread("#ffdc76");
  for(let i=0;i<29;i++){
    const r=.327*sqrt(i/29),a=2.4*i,h=.137+.235*sqrt(1-(r/.363)**2);
    const seed=put(g,new T.SphereGeometry(1,8,6),i%3===1?ochre:butter,[r*cos(a),r*sin(a),h]);
    seed.scale.set(.053,.053,.065+.018*cos(i*2.426));
    seed.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(cos(a)*r*2.56,sin(a)*r*2.56,1).normalize());
  }
}

// Concentric rolled fabric petals enclose a tightly wound, darker heart.
function rose(parent,pos,r,spin,palette){
  const g=mount(parent,pos,[-.275,pos[0]*.71,spin],r);
  const [centre,inside,outside]=palette.map(silk);
  // Each satin petal doubles back around the lip. Close the petal into a
  // thin section, with its grain following the arc from throat to curled rim.
  ball(g,centre,[0,0,.055],[.564,.564,.279]);
  for(const [n,rad,high,phase,mat,turn] of [
    [7,.751,.549,.28,outside,.289],[5,.555,.673,.681,inside,.213],
    [4,.327,.747,.23,inside,.118],[3,.197,.781,.68,centre,.031]
  ]){
    for(let k=0;k<n;k++){
      const cup=(u,v)=>{
        const a=tau*(k+phase+1.829*(.5-v))/n+.043*sin(3*k+2*v);
        const full=sin(PI*v)**.391,b=.5-.5*cos(tau*u);
        const t=b*full,w=sin(tau*u)*full;
        const curl=t**3.7*(turn+.053*cos(v*11+1.6*k));
        const radius=rad*(.673+.281*t+.312*(v-.5))+.057*w+curl;
        const z=-.127+(.13+high+.044*sin(k*12.4+5*v))*t+.027*w
          -.527*curl*t+.037*sin(4*PI*v+phase)*t**3+.029*t**7*sin(21*v+k);
        return [radius*cos(a),radius*sin(a),z];
      };
      const petal=panel(g,mat,18,18,cup,.521,.492,true);
      if(n===7||n===5){
        const selvedge=thread(n===7?"#ffddd0":"#ffbcb1");
        strand(g,selvedge,t=>cup(.481,.07+.86*t),16,t=>.0028+.0067*sin(t*PI),false,5);
      }
      tint(petal,(x,y,z,i)=>{
        const a=tau*(i%19)/18,b=.5-.5*cos(a),v=Math.floor(i/19)/18;
        const light=Math.min(1,b*(.373+.623*sin(PI*v))+.128*(1+sin(a)));
        const lip=b**10*.19,base=(n-3)*.038,vein=.024*cos(47*v-.98*cos(a));
        return [.819+.178*light,.226+.376*light+lip+base+vein,.256+.448*light+lip+base*.396+vein];
      });
    }
  }
  // A rolled, tapering petal disappears inside the bud. Both edges start
  // beneath the preceding whorl, leaving a natural opening at the centre.
  const throat=panel(g,centre,12,60,(u,t)=>{
    const a=tau*(1.776*t+.081),h=.5-.5*cos(tau*u);
    const r=.023+.199*t+.024*sin(tau*u)+.037*h*h;
    const top=.749+.062*sin(PI*t)-.263*t**7+.017*sin(a*1.3);
    return [r*cos(a),r*sin(a),.313+h*(top-.313)];
  },.287,.773,true);
  tint(throat,(x,y,z,i)=>{
    const s=(.5-.5*cos(tau*(i%13)/12))**4;
    return [.413+.587*s,.112+.674*s,.213+.73*s];
  });
}
function rosebuds(parent){
  barrette(parent,[0,2.016,.463],.318,[-.302,0,0],"#557655",-.014);
  const vine=nap("braid","#477857"),bud=pearl();
  const carmine=["#cd1e4d","#ff6883","#ffa8ad"];
  const blush=["#fa7156","#ffad7d","#ffdbc2"];
  const arc=x=>[x,2.021-.86*x*x,.495+.195*x*x];
  cord(parent,vine,.023,samples(17,t=>arc(.71*(t-.5))),48);
  for(const s of [-1,1])for(const [x,top] of [[.112,1],[.232,-1],[.352,1]]){
    const [u,v,w]=arc(s*x);
    const at=t=>[u+s*.016*t,v+.075*t*top,w+.051*t+.017*sin(t*PI)];
    const first=parent.children.length;
    strand(parent,gold(),at,12,.0021);
    bead(parent,bud,at(1),.0113);
    markTrim(parent,first,at(0),at(1),'stem');
  }
  for(const s of [-1,1]){
    for(const [x,a,len] of [[.055,1.03,.149],[.191,.63,.145],[.254,-1.21,.106],[.294,.43,.138],[.292,-.51,.121],[.072,-1.13,.125]]){
      leaf(parent,arc(x*s),s===1?a:PI-a,len,a<0?"#42765f":"#719d64",-.25);
    }
    for(const [x,a] of [[.211,1.34],[.303,.92],[.079,-1.53]]){
      const [u,v,w]=arc(s*x),tip=[u+s*.108*cos(a),v+.115*sin(a),w+(a<0?.138:.034)];
      const first=parent.children.length;
      if(a<0){
        cord(parent,gold(),.00285,[[u,v,w],[u-.009*s,v-.037,w+.033],[u,v-.083,w+.076],tip]);
      }else cord(parent,vine,.005,[[u,v,w],[(u+tip[0])*.5,v+.05*sin(a),w+.024],tip]);
      ball(parent,bud,tip,[.021,.022,.021]);
      const base=tip.map((c,k)=>c*.843+[u,v,w][k]*.157);
      bead(parent,gold(),base,.013);
      markTrim(parent,first,[u,v,w],tip,'stem');
    }
    for(const [x,y,z,d] of [[.129,.056,.067,.018],[.232,.053,.06,.022],[.26,.034,.077,.013],[.357,-.013,.036,.018]]){
      const [u,v,w]=arc(s*x);
      const tip=[u+s*.01,v+y,w+z];
      strand(parent,vine,t=>[u+s*.01*t,v+y*t,w+z*t],6,.00277);
      floret(parent,tip,d);
    }
    rose(parent,arc(.302*s),.074,.29*s,blush);
    rose(parent,arc(.176*s),.096,.45*s,s===1?carmine:blush);
  }
  rose(parent,[0,2.023,.519],.126,.68,carmine);
}

// Wing patterns are drawn on the folded surface. Both sides have a velvet
// binding, with an inset satin panel and hand-stitched veins on the face.
function butterfly(parent){
  const g=mount(parent,[.081,1.92,.595],[-.51,.145,-.125],.939);
  barrette(g,[0,-.013,-.047],.234,[0,0,.012],"#233155",-.052);
  const border=nap("velvet","#21334f"),teal=finish("wing","#24888c");
  const azure=finish("wing","#a8fff2"),floss=finish("gilt","#ffdf97");
  const metal=gold(),ivory=pearl(),fine=thread("#b6f1e2");
  ball(g,border,[0,0,-.012],[.113,.042,.036]);
  for(const side of [-1,1]){
    const half=mount(g,[0,0,0]);
    half.scale.x=side;
    for(const upper of [false,true]){
      const first=half.children.length;
      const outline=new T.Shape();
      outline.moveTo(.013,.004);
      if(upper){
        outline.bezierCurveTo(.073,.094,.249,.243,.296,.171);
        outline.bezierCurveTo(.316,.137,.281,.082,.263,.059);
        outline.bezierCurveTo(.253,.022,.213,.005,.165,.002);
        outline.bezierCurveTo(.11,-.012,.057,-.027,.013,.004);
      }else{
        outline.bezierCurveTo(.141,.022,.247,-.021,.221,-.087);
        outline.bezierCurveTo(.22,-.127,.182,-.135,.151,-.137);
        outline.bezierCurveTo(.127,-.173,.083,-.169,.061,-.128);
        outline.bezierCurveTo(.031,-.094,.021,-.047,.013,.004);
      }
      const [cx,cy]=upper?[.164,.083]:[.115,-.068];
      const bend=(x,y)=>x*(.101+.72*x)+.09*y+(upper?.014:-.008);
      const flutes=(x,y)=>{
        const a=Math.atan2(y+.003,x-.02),d=Math.hypot(x-.02,y+.003);
        return .0032*sin(a*37+16*d)+.0023*cos(a*17.0-13*d);
      };
      const layers=[[1,border,0],[.848,upper?teal:azure,.012],[.67,upper?azure:teal,.021]];
      const padding=(v,h)=>h+.012*(1-v*v)-(h?.0092:0)*T.MathUtils.smoothstep(v,.895,1);
      const path=samples(89,u=>outline.getPointAt(u));
      // Intersect the radial ray with the outline to carry every wire over
      // the puffed silk, even where the two raised insets overlap.
      const surfaceZ=(x,y)=>{
        const X=x-cx,Y=y-cy;
        let fraction=0;
        for(let j=0;j<88;j++){
          const a=path[j],b=path[j+1],dx=b.x-a.x,dy=b.y-a.y;
          const cross=X*dy-Y*dx;
          if(Math.abs(cross)<1e-9)continue;
          const t=((a.x-cx)*Y-(a.y-cy)*X)/cross;
          if(t<0||t>1)continue;
          const reach=((a.x-cx)*dy-(a.y-cy)*dx)/cross;
          if(reach>0){fraction=1/reach;break}
        }
        let height=0;
        for(const [scale,,h] of layers)if(fraction<scale)height=Math.max(height,padding(fraction/scale,h));
        return bend(x,y)+height+flutes(x,y);
      };
      for(const [scale,mat,h] of layers){
        const p=(u,v)=>{
          const a=outline.getPointAt(u),t=v*scale;
          const x=cx+t*(a.x-cx),y=cy+t*(a.y-cy);
          return [x,y,bend(x,y)+padding(v,h)+flutes(x,y)];
        };
        const wing=panel(half,mat,88,17,p,1,.41,true);
        const uv=wing.geometry.attributes.uv;
        tint(wing,(x,y,z,k)=>{
          const t=Math.floor(k/89)/17,s=sin(31*x+2*cos(17*y));
          const f=.771+.184*flutes(x,y)/.0055+.04*s;
          const reach=T.MathUtils.smoothstep(x,.04,.28);
          if(scale===1)return [.67+.22*t,.758+.185*t,.883+.074*t];
          const az=Math.atan2(y+(upper?.021:-.018),x+.006);
          const radial=Math.hypot(y,x);
          uv.setXY(k,radial*4.59,az*.819+.193*radial);
          const gold=T.MathUtils.smoothstep(t,.77,1);
          const wash=.53+.47*cos(az*19-1.52);
          return [(.114+.742*t+.148*wash)*f,(.257+.568*reach+.121*t+.097*wash)*f,
            .759+.139*wash+.083*reach-.471*gold];
        });
        if(scale===.67){
          // Overlapping couching stitches turn the edge of the pleated satin.
          for(let j=0;j<39;j++){
            const u=(j+.21)/39,at=(t,h=.0017)=>{
              const [x,y,z]=p(u+.012*t,.968-.125*t);
              return [x,y,z+h];
            };
            if(at(0)[0]<.071)continue;
            strand(half,j%3?fine:floss,at,4,t=>.00129*(1-.768*t),false,5);
          }
        }
        if(scale===.848){
          strand(half,metal,u=>{
            const [x,y,z]=p(u,.956);
            return [x,y,z+.0029];
          },111,.00149,true);
          for(let j=0;j<17;j++){
            const u=(j+.5)/17;
            const [x,y,z]=p(u,.886);
            if(x>.088)bead(half,fine,[x,y,z+.0034],.0029);
          }
        }
        if(scale===1){
          const reverse=(u,v)=>{
            const [x,y,z]=p(1-u,v);
            return [x,y,z-.031*(1-v*v)];
          };
          panel(half,mat,88,8,reverse,.66,.22,true);
          strand(half,thread("#3c757d"),u=>reverse(u,.865),90,.00213,true);
          dashes(half,floss,25,u=>p(u,.918),.0019);
          dashes(half,floss,25,u=>reverse(1-u,.918),.00141);
          // Rolled overcast binding joins the navy lining to the silk.
          strand(half,border,u=>p(u,1),107,.00235,true);
        }
      }
      // A tapered satin inlay sits between the fine gold ribs. The
      // inlay is cut on the bias and rises smoothly towards its fold.
      for(const [x,y,dx,dy,w] of (upper?[[.093,.045,.219,.138,.0098],[.128,.041,.236,.096,.0083],[.095,.02,.17,.038,.0063]]:[[.068,-.039,.117,-.121,.0076],[.089,-.042,.17,-.096,.0092],[.116,-.033,.18,-.053,.0069]])){
        const length=Math.hypot(dx-x,dy-y),a=-(dy-y)/length,b=(dx-x)/length;
        const rayon=panel(half,finish("wing",upper?"#d5fff0":"#82e4dc"),8,15,(u,t)=>{
          const r=sin(PI*t)**.78*(.62+.84*t),v=(u-.5)*2;
          const X=x+(dx-x)*t+a*w*r*v,Y=y+(dy-y)*t+b*w*r*v+.0052*sin(PI*t);
          return [X,Y,surfaceZ(X,Y)+.00051+r*.0043*(1-v*v)];
        },.195,.501);
        tint(rayon,(x,y,z,i)=>{
          const f=Math.floor(i/9)/15;
          return [.514+.438*f,.625+.355*f,.719+.268*f];
        });
      }
      for(const [x,y] of (upper?[[.198,.133],[.237,.112],[.185,.072],[.143,.036]]:[[.165,-.041],[.137,-.083],[.088,-.115]])){
        strand(half,fine,t=>{
          const X=.052+(x-.052)*t,Y=(upper?.009:-.031)*(1-t)+y*t+.006*sin(PI*t);
          return [X,Y,surfaceZ(X,Y)+.00133];
        },19,t=>.00195*(1-.724*t));
      }
      for(const [x,y] of (upper?[[.253,.146],[.231,.066],[.162,.048]]:[[.179,-.08],[.11,-.116]])){
        cord(half,floss,.00234,samples(24,t=>{
          const X=.038*(1-t)+x*t,Y=y*t+.011*sin(PI*t);
          return [X,Y,surfaceZ(X,Y)+.00231];
        }),32);
        const r=upper?.012:.0108;
        bead(half,metal,[x,y,surfaceZ(x,y)+.0025],[r*1.307,r*1.307,r*.59]);
        bead(half,upper?ivory:finish("crystal","#7bd8cb"),[x,y,surfaceZ(x,y)+.0085],r);
        for(let i=0;i<5;i++){
          const a=tau*i/5;
          put(half,new T.SphereGeometry(.0023,7,5),metal,[x+r*cos(a),y+r*sin(a),surfaceZ(x,y)+.0116]);
        }
      }
      // The gold veins, gems, lining and edge all flex with the same wing.
      const edge=(x,y)=>[x,y,bend(x,y)+flutes(x,y)];
      markTrim(half,first,edge(.013,.004),upper?edge(.296,.171):edge(.221,-.087),'wing');
    }
    const first=half.children.length;
    const curl=new T.CatmullRomCurve3([[.003,.064,.041],[.024,.131,.054],[.063,.163,.066],
      [.078,.158,.071],[.077,.143,.07],[.065,.142,.069]].map(p=>new T.Vector3(...p)));
    strand(half,metal,t=>curl.getPointAt(t).toArray(),37,t=>.0045-.00211*t,false,8);
    bead(half,ivory,[.066,.145,.07],.00791);
    markTrim(half,first,curl.getPointAt(0).toArray(),curl.getPointAt(1).toArray(),'stem');
  }
  ball(g,border,[0,0,.033],[.027,.12,.025]);
  for(let i=0;i<5;i++){
    const y=-.09+.039*i,r=.013+.002*i;
    bead(g,metal,[0,y,.051],[r+.002,r+.002,r*.72]);
    ball(g,i===4?metal:i===2?finish("jade","#27afaa"):ivory,[0,y,.059],[r,r,r]);
  }
  // Suspended pear drop, its narrow top gathered into a little ferrule.
  const loop=put(g,new T.TorusGeometry(.011,.0029,7,28),metal,[0,-.119,.049]);
  loop.rotation.x=.11;
  const first=g.children.length;
  bead(g,metal,[0,-.133,.05],[.009,.008,.009]);
  const drop=panel(g,finish("jade","#53dcca"),26,15,(u,t)=>{
    const a=u*tau,k=.018*sin(PI*t)**.717*(1.4-.92*t);
    return [k*sin(a),-.18+.049*t,.052+k*cos(a)];
  },.57,.72,true);
  tint(drop,(x,y,z,i)=>[.59+.343*i/432,.618+.36*i/432,.706+.246*i/432]);
  markTrim(g,first,[0,-.13,.05],[0,-.18,.052],'drop');
}

function cherry(parent){
  const green=finish("piping","#456d37");
  const tie=mount(parent,[-.115,2.006,.514],[-.54,-.121,.15]);
  barrette(tie,[.007,.015,-.014],.218,[.039,.077,.015],"#a65e2e",.008);
  const leafBlade=leaf(tie,[0,0,.01],.34,.241,"#4b8a51");
  for(const [u,t,r] of [[-.107,.619,.043],[-.126,.518,.02],[.087,.737,.026]]){
    const [x,y,z]=leafBlade.at(u,t);
    bead(leafBlade.g,finish("crystal","#b8fff3"),[x,y,z+r*.34],[r,r,r*.822]);
  }
  leaf(tie,[0,0,.01],PI-.19,.199,"#739c4b");
  leaf(tie,[0,0,.01],1.08,.119,"#7aa553");
  ribbon(tie,nap("gingham","#df9242","#fff6cf"),[0,0,.047],.437,[-.01,0,-.07],true);
  blossom(tie,[0,0,.095],.067,.14,"#fff4d7",0);
  for(const [x,y,z,r,s,color] of [
    [-.238,1.786,.66,.092,1,"#b71b3e"],[-.046,1.824,.676,.102,-1,"#ec3b31"]
  ]){
    const first=parent.children.length;
    const fruit=mount(parent,[x,y,z],[.247,.14*s,-.134*s],r);
    // Put the stem in the actual dimple after tilting the cherry. In a
    // three-quarter view the little collar stays concentric with the fruit.
    fruit.updateMatrix();
    const base=new T.Vector3(0,.674,0).applyMatrix4(fruit.matrix);
    const stem=new T.CatmullRomCurve3([base,base.clone().add(new T.Vector3(.007*s,.041,-.009)),
      new T.Vector3(x+.057*s,y+.163,z-.076),new T.Vector3(-.115,2.013,.531)]);
    const pick=strand(parent,green,t=>stem.getPointAt(t).toArray(),31,t=>.0068+.0042*t**4+.0063*(1-t)**8,false,10);
    tint(pick,(x,y,z,i)=>{
      const t=Math.floor(i/11)/31;
      return [.641+.313*t,.349+.594*T.MathUtils.smoothstep(t,.036,.423),.315+.36*t];
    });
    const at=(u,v)=>{
      const a=tau*u,b=PI*(v-.5),w=cos(b)*(1+.089*sin(b)-.033*cos(2*a)-.018*Math.max(0,cos(a+.36*s))**36);
      return [w*sin(a),sin(b)*.954-.303*Math.max(0,sin(b))**13+.032*sin(a)*cos(b),w*cos(a)];
    };
    const skin=panel(fruit,finish("fruit",color),80,50,at,1,.63,true);
    tint(skin,(x,y,z)=>{
      const l=T.MathUtils.smoothstep(y,-.97,.69),cavity=T.MathUtils.smoothstep(y,.619,.745)*Math.exp(-9*(x*x+z*z));
      const blush=(1+.49*sin(3.8*x-2*y+.73*z)+.38*cos(7.1*y+4.5*z))*.5;
      const light=T.MathUtils.smoothstep(y+.183*x*s,-.017,.739);
      const q=.24+.511*l-.378*cavity+.115*blush+.13*light;
      return [q,.098+.314*l+.236*blush+.343*light-.153*cavity,.549+.201*l+.238*(1-blush)-.283*light];
    });
    bead(fruit,finish("piping","#753922"),[0,.665,0],[.158,.052,.152]);
    const collar=put(fruit,new T.TorusGeometry(.129,.028,8,25),finish("bronze","#c58c42"),[0,.704,0]);
    collar.rotation.x=-PI/2;
    for(let k=0;k<5;k++){
      const a=tau*k/5;
      const crown=bead(fruit,gold(),[.132*sin(a),.691,.132*cos(a)],[.045,.036,.093]);
      crown.rotation.y=a;
    }
    // Use the bottom of the tilted fruit and the tied end of its own stem.
    const tip=new T.Vector3(...at(0,0)).applyMatrix4(fruit.matrix);
    const pendant=markTrim(parent,first,stem.getPointAt(1).toArray(),tip.toArray(),'drop');
    pendant.bob={center:[x,y,z],radius:r*1.02};
  }
}

// Three lengths of yarn alternately pass under and over one another.
// Transport the braid plane around the curve so it hugs the temple.
function daisychain(parent){
  const path=new T.CatmullRomCurve3([
    [.088,2.045,.447],[.192,2.004,.516],[.327,1.919,.557],
    [.402,1.817,.58],[.47,1.698,.605],[.508,1.551,.607]
  ].map(p=>new T.Vector3(...p)));
  const cordAt=t=>path.getPointAt(t).toArray();
  barrette(parent,[.305,1.926,.527],.221,[-.29,-.168,-.699],"#456a44",.065);
  ["#4a805d","#89a559","#aabb60"].forEach((color,i)=>{
    cord(parent,nap("braid",color),.016,samples(79,t=>{
      const axis=path.getTangentAt(t),side=new T.Vector3(-axis.y,axis.x,0).normalize();
      const a=tau*(4*t+i/3);
      return path.getPointAt(t).addScaledVector(side,.029*cos(a))
        .addScaledVector(axis.cross(side),.014*sin(2*a)).toArray();
    }),125);
  });
  for(const [t,angle,size] of [[.09,1.74,.116],[.24,-1.85,.127],[.37,.85,.131],[.52,-2.41,.099],[.632,.57,.095],[.79,-2.68,.107]]){
    leaf(parent,cordAt(t),angle,size,t<.5?"#83ac61":"#669f61",-.23);
  }
  // Flecks of ivory between the flowers sit on the actual braided path.
  for(const [t,sign] of [[.196,1],[.403,-1],[.597,1],[.781,-1]]){
    const [x,y,z]=cordAt(t);
    const stalk=u=>[x+sign*.059*u,y+sign*.039*u-.013*sin(PI*u),z+.031*u];
    const first=parent.children.length;
    strand(parent,gold(),stalk,9,.002);
    bead(parent,gold(),stalk(.835),.009);
    bead(parent,pearl(),stalk(1),.0131);
    markTrim(parent,first,stalk(0),stalk(1),'stem');
  }
  for(const [t,side] of [[.19,-1],[.395,1],[.591,-1],[.759,1]]){
    const [x,y,z]=cordAt(t);
    const first=parent.children.length;
    // The two short stems share one stitch on the braid.
    for(const d of [0,1]){
      const at=u=>[x+side*(.079-d*.018)*u,y+side*(.018+.032*d)*u+.011*sin(PI*u),z+.048*u];
      strand(parent,nap("braid","#689354"),at,11,.0024);
      floret(parent,at(1),d?.016:.021,d?"#fff0c9":"#94bffc");
    }
    markTrim(parent,first,[x,y,z],[x+side*.079,y+side*.018,z+.048],'stem');
  }
  const centers=[[.077,.084],[.294,.067],[.483,.091],[.688,.066],[.853,.05]];
  for(const [t,r] of centers){
    const [x,y,z]=cordAt(t);
    blossom(parent,[x,y,z+.034],r,t*6,t===.294?"#ffc44d":"#fff7dc",-.59+.38*t);
  }
  ribbon(parent,nap("gingham","#6389bc","#eef8ff"),[.508,1.565,.633],.314,[-.17,.35,-.213]);
  bead(parent,gold(),[.518,1.57,.661],.014);
  bead(parent,pearl(),[.52,1.571,.67],.0116);
}

function mushroom(parent){
  const anchor=mount(parent,[0,0,0]);
  anchor.matrixAutoUpdate=false;
  anchor.matrix.set(1,0,0,-.102, 0,1,0,1.884, .095,-.325,.713,.569, 0,0,0,1);
  const pose=mount(anchor,[0,0,0],[.209,-.066,.224],.535);
  pose.rotation.order="ZXY";
  const g=mount(pose,[0,-2.05,0]);
  const milk=nap("rib","#efce97"),cream=nap("felt","#fff1d2"),red=nap("velvet","#c12934");
  const patches=nap("cloud","#fff4db"),hem=thread("#ecb97c");
  crown(g,milk,[
    [2.087,0,0],[2.069,.21,.19],[2.043,.323,.292],[2.072,.362,.326],[2.13,.346,.306],[2.222,.293,.28]
  ],{tile:.409,layout:"base",shape:([x,y,z],a,t)=>[x,y+.042*sin(a)**2*sin(t*PI),z]});
  strand(g,hem,t=>[.233*sin(tau*t),2.063+.026*sin(tau*t)**2,.212*cos(tau*t)],76,.005,true);
  sprout(g,[0,2.079,-.038],.08,thread("#9e542c"),[PI/2,0,0]);
  crown(g,cream,[
    [2.181,.275,.249],[2.166,.384,.335],[2.184,.527,.46],[2.21,.558,.476]
  ],{segments:216,patternU:2.96,patternV:.29,shape:([x,y,z],a)=>[x,y-.014*cos(a*36),z]});
  const at=crown(g,red,[
    [2.192,.407,.35],[2.17,.533,.456],[2.184,.573,.491],
    [2.229,.59,.51],[2.326,.546,.479],[2.44,.449,.393],
    [2.528,.329,.29],[2.588,.163,.151],[2.597,0,0]
  ],{segments:144,tile:.847,layout:"dome",rows:48,
    dye:(a,t)=>{
      const val=.513+.452*T.MathUtils.smoothstep(t,.291,.736)+.031*sin(14*a+5*t);
      return [val,val**1.55,val**1.88];
    },
    shape:([x,y,z],a,t)=>[x-.058*t*t,y+.018*sin(4*a+.7)*(1-t),z]});
  // Sample the cap directly for the appliqué dots, including its uneven rim.
  for(const [t,n,phase,w] of [[.51,11,0,.066],[.681,9,.057,.067],[.851,5,.037,.062]]){
    for(let j=0;j<n;j++){
      const u=j/n+phase,v=t+.03*sin(j*4.52),s=w*(1+.31*cos(5.12*j+v*17));
      const p=new T.Vector3(...at(u,v));
      const tangent=(a,b)=>new T.Vector3(...at(u+a,v+b)).sub(p).normalize();
      const normal=tangent(.001,0).cross(tangent(0,.001)).normalize();
      const dot=mount(g,p.toArray());
      dot.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);
      strand(dot,cream,t=>[s*.957*sin(t*tau),s*.89*cos(t*tau),.0035],26,.0045,true);
      tint(bead(dot,patches,[0,0,.001],[s,s*.94,s*.319]),(x,y,z)=>[.865+.13*z*z,.761+.238*z*z,.584+.411*z*z]);
      dashes(dot,hem,Math.round(144*s+4),u=>[s*.843*sin(tau*u),s*.792*cos(tau*u),s*.184+.001],.00225);
    }
  }
  strand(g,thread("#faad70"),t=>at(t,.261),121,.0027,true);
  const floss=thread("#ffd895");
  // Running leaf stitch between the welt and the first row of felt spots.
  for(let k=0;k<34;k++){
    const u=k/34;
    for(const s of [-1,1]){
      strand(g,floss,t=>{
        const [x,y,z]=at(u+s*(.002+.0061*t),.376+.027*t);
        return [x*1.0028,y+.0014,z*1.0028];
      },5,t=>.0017+.0022*sin(PI*t),false,5);
    }
  }
  dashes(g,thread("#ffb77e"),78,t=>at(t,.354),.0038);
  const binding=new T.CatmullRomCurve3(samples(89,t=>new T.Vector3(...at(t,.302))).slice(0,-1),true);
  put(g,new T.TubeGeometry(binding,148,.0057,7,true),silk("#a62c28"));
  const brooch=mount(g,[.239,2.195,.466],[-.04,.489,.09],1.215);
  leaf(brooch,[0,0,0],.24,.165,"#61905b");
  leaf(brooch,[0,0,0],-.297,.137,"#86a450");
  blossom(brooch,[0,0,.032],.086,.16,"#fff8db",0);
}

export const garden=finished({rosebuds,butterfly,cherry,daisychain,mushroom});
