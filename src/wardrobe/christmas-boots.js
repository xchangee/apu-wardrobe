import {shade} from './tailor.js';
import {finish,measure} from './shoe-materials.js';
import {panel,sew} from './sewing.js';
import {seat,bead,ring,strand} from './shoe-notions.js';

const {sin,cos,PI,abs,sqrt}=Math,tau=2*PI;
const cream='#fff3de',holly='#145440',cranberry='#b51f36';

// Turn the shearling over the lip of the boot. The small radial gathers are
// periodic at the back seam. Keep the inside of the ankle clear of its mate.
function shearling({p,patch,s}){
  const wool=finish('teddy',cream);
  const profile=[
    [.216,-.004],[.211,.005],[.214,.014],[.226,.023],[.245,.029],
    [.268,.034],[.294,.036],[.324,.036],[.346,.034],[.373,.031],
    [.388,.029],[.398,.024],[.403,.021],[.405,.014],[.405,.001],[.405,-.007]
  ];
  const cuff=patch(wool,(u,v)=>{
    const a=tau*(u-.5),[h,r]=profile[Math.round(v*(profile.length-1))];
    const tuck=.5-.5*s*sin(a);
    const [x,y,z]=p(a,h,r*(1-.22*tuck**4));
    const curl=.0037*sin(18*a+1.6*sin(13*v))+.0028*cos(27*a-21*v)+.0022*sin(41*a+33*v);
    const lip=.012*sin(PI*Math.max(0,v-.6)/.46);
    return [x+curl*sin(a),y+.0026*cos(11*a)+curl*.46+lip,
      z+curl*cos(a)+.008*cos(a)*sin(v*PI)];
  },144,profile.length-1,.009,1,1,true);
  shade(cuff,(x,y)=>.96-.09*cos((y-.211)*32));
}

// Fold the two ends of a velvet ribbon around a brass sleigh bell. Draw
// each loop back into the vamp before it meets the rolled white cuff.
function bow(k){
  const forest=finish('velvet',holly),silk=finish('satin','#197257');
  const hem=finish('silk','#97c7a3'),brass=finish('brass','#ffc454');
  const knot=seat(k,0,.178,.021);
  for(const side of [-1,1]){
    const tail=(u,v)=>{
      const w=2*u-1,r=1-v;
      const a=side*(.045+.36*r)+w*(.042+.072*r);
      const y=.179-.073*r+.010*side*w+.015*r**5*(1-abs(w));
      return k.p(a,y,.011+.011*sin(PI*r)+.004*w*w);
    };
    k.patch(forest,tail,10,12,.006);
    for(const edge of [0,1])k.cord(hem,t=>tail(edge,t),.00153,13);
    const loop=(u,v)=>{
      const a=tau*u*side,f=sin(a),t=sin(v*1.56);
      const gather=.29+.71*t;
      const x=.006+.115*v+.008*f*v**5-.006*v**6*f*f;
      return [side*x,.023*v-.047*f*gather,
        .006+.026*gather*cos(a)+.014*sin(PI*v)-.037*v**3+.006*cos(7*f)*(1-v)];
    };
    const wing=measure(panel(knot,forest,36,16,loop,1,1,true),true);
    shade(wing,x=>.74+.26*sin(13*abs(x)));
    sew(wing,.004,{lining:.40,steps:3});
    strand(knot,hem,t=>loop(t,.943),.00185,38,true);
    strand(knot,silk,t=>loop(.25*side,.088+.86*t),.0023,18);
  }
  bead(knot,silk,[0,.002,.014],.027,.034,.024,22);
  ring(knot,brass,[0,.013,.037],.013,.0033);
  const bell=bead(knot,brass,[0,-.024,.049],.037,.036,.036,32);
  shade(bell,(x,y)=>.945+.055*y);
  const rim=ring(knot,brass,[0,-.023,.049],.037,.0028,30);
  rim.rotation.x=PI/2;rim.scale.y=.036/.037;
  const slit=finish('enamel','#59301a');
  for(const side of [-1,1]){
    bead(knot,slit,[.010*side,-.038,.0805],.0049,.005,.0026);
    strand(knot,slit,t=>{
      const x=.010*side*(1-t),y=-.014-.012*t;
      return [x,y-.024,.049+.036*sqrt(1-(x/.037)**2-(y/.036)**2)];
    },.0016,8);
  }
}

// A small six-pointed embroidered snowflake on the outer quarter. Sample
// its branches on the curved last so the stitching bends with the toe.
function snowflake(k){
  const ivory=finish('silk',cream);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    const pt=(x,y)=>k.p(k.s*(1.84+(x*cos(a)+y*sin(a))*.17),.141+.051*(y*cos(a)-x*sin(a)),.003);
    k.cord(ivory,t=>pt(0,t),.0042,10);
    for(const side of [-1,1])k.cord(ivory,t=>pt(side*.276*t,.47+.29*t),.0034,6);
  }
  bead(k.g,finish('brass','#ffc454'),k.p(k.s*1.84,.141,.006),.009,.009,.009,14);
}

function make(k){
  const leather=finish('nappa','#99182c'),thread=finish('thread','#ffdaa0');
  const cap=(u,v)=>{
    const a=2*u-1;
    return k.p(a*1.28,k.low+v*(.038+.082*(1-a*a)),.006);
  };
  k.patch(finish('suede',cranberry),cap,66,14,.008);
  k.cord(leather,t=>cap(t,1),.0043,67);
  k.stitch(thread,t=>cap(t,.85),32,.0022);
  const heel=(u,v)=>k.p(PI+(2*u-1)*(.085+.042*(1-v)),k.low+.16*v,.008);
  k.patch(leather,heel,12,16,.01);
  for(const edge of [.12,.88])k.stitch(thread,t=>heel(edge,t),10,.0018);
  const rivet=seat(k,PI,.162,.010);
  bead(rivet,finish('brass','#ffc454'),[0,0,0],.013,.013,.006,18);
  shearling(k);
  snowflake(k);
  bow(k);
}

export const noelBoots={
  name:'圣诞铃铛雪靴',shape:'boot',upper:()=>finish('velvet',cranberry),
  inside:['terry',cream,cream],sole:'#824524',edge:'#b87741',tread:'#512b1d',
  thread:'#ffe5ac',make
};
