import * as T from "three";

// Tile coordinates run upwards, like the patterns' UVs. Keep colour, relief
// and roughness in registration. These small swatches are shared by dye lots.
const {abs,cos,sin,exp,floor,sqrt,min,max}=Math,tau=Math.PI*2;
const fract=x=>x-floor(x),smooth=x=>x*x*(3-2*x);
const mix=(a,b,x)=>a+(b-a)*x;
const swatches=new Map();
function seed(x,y,n,salt=0){
  let v=Math.imul((x%n+n)%n+47,73856093)^Math.imul((y%n+n)%n+71,19349663)^salt;
  v=Math.imul(v^(v>>>16),0x7feb352d);
  v=Math.imul(v^(v>>>15),0x846ca68b);
  return ((v^(v>>>16))>>>0)/4294967296;
}
function noise(u,v,n){
  const x=u*n,y=v*n,i=floor(x),j=floor(y),s=smooth(x-i),t=smooth(y-j);
  return mix(mix(seed(i,j,n),seed(i+1,j,n),s),mix(seed(i,j+1,n),seed(i+1,j+1,n),s),t)-.5;
}
// Distance to the nearest centre and the soft creases between neighbours.
function cells(x,y,n){
  const a=floor(x),b=floor(y);
  let near=4,second=4,jitter=0;
  for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){
    const dx=x-i-.05-.9*seed(i,j,n,123),dy=y-j-.05-.9*seed(i,j,n,583);
    const d=dx*dx+dy*dy;
    if(d<near){second=near;near=d;jitter=seed(i,j,n,97)}
    else if(d<second)second=d;
  }
  return [sqrt(near),sqrt(second)-sqrt(near),jitter];
}
function stripe(x,center,r){
  const delta=abs(fract(x-center+.5)-.5);
  return 1-smooth(min(1,max(0,(delta-r)*180+.5)));
}

// Samples are height in texels, local roughness, then sRGB reflectance.
// No view-dependent highlights are painted into the base colour.
const samples={
  metal(u,v,f){
    // Fine parallel polishing marks, interrupted by a much slower waviness
    // from forming the sheet. Modulate the highlight, not the hue of gold.
    const pull=noise(0,v,122),roll=noise(u,v,8);
    const lathe=cos(tau*v*86+.37*roll),satin=noise(u,v,73);
    const brush=.53*pull+.205*f+.23*lathe+.109*satin;
    return [.068*brush+.14*roll+.055*satin,.799+.24*brush+.099*roll,
      .954+.03*f+.052*roll,.936+.035*f+.062*roll,.931+.046*f+.086*roll];
  },
  nacre(u,v,f){
    // Thickness variations in the shell are independent from its rolling
    // ridges. Store them in a separate film-thickness swatch.
    const cloud=noise(u,v,4)+.42*noise(u,v,11)+.191*noise(u,v,24);
    const contour=tau*(v*14+.53*cloud)+1.28*sin(tau*u*2);
    const stria=.48*sin(contour)+.21*sin(2*contour+u*tau)+.31*sin(.5*contour);
    const film=.524+.491*cloud+.037*stria;
    return [.056*stria+.072*cloud+.008*f,.86+.141*cloud+.047*stria,
      .973+.03*cloud,.965-.033*cloud,.976-.042*cloud,film];
  },
  plume(u,v,f){
    // Overlapping rows of silk scales. The line of the warp and the optical
    // thickness both run out along the veins of the wing.
    const warp=sin(tau*(v*88+.38*sin(2*tau*u))+.19*f);
    const x=u*24,y=v*21+.238*sin(tau*2*u),row=floor(x);
    const bed=(i)=>Math.hypot(.333*(x-i),fract(y+.5*i)-.5);
    let d=1;
    for(let i=0;i<3;i++)if(bed(row-i)<.519)d=bed(row-i);
    const lip=exp(-240*(d-.458)**2),satin=.5+.5*cos(v*tau*7+sin(tau*u));
    const q=.806+.072*warp+.157*lip+.072*satin+.056*f;
    return [.211*warp+.433*lip+.094*f,.841-.241*lip+.067*warp,q-.053,q+.081*lip,q+.069*satin,
      .503+.263*sin(tau*(2*u-v))+.089*lip+.108*noise(u,v,11)];
  },
  aerated(u,v,f){
    const q=noise(u,v,14),grain=noise(u,v,102),air=max(0,-grain-.245);
    const tone=.967+.012*q+.026*grain-.119*air;
    return [.074*q+.052*grain-.375*air+.018*f,.836+.084*grain+.32*air,tone,tone-.008*q,tone-.03*q];
  },
  glaze(u,v,f){
    const ripple=noise(u,v,7)+.38*noise(u,v,22),cloud=noise(u,v,45);
    const base=.966+.029*ripple+.018*cloud;
    return [.139*ripple+.044*cloud+.014*f,.838+.126*ripple+.07*cloud,base,base+.028*ripple,base+.064*ripple];
  },
  floss(u,v,f){
    const strand=cos(tau*(u*5+v*3)+.091*f);
    const twist=cos(tau*(u*38+v*21)+.31*strand);
    const tone=.919+.074*strand+.022*twist+.027*f;
    return [.69*strand+.113*twist+.035*f,.844-.082*strand+.069*f,tone];
  },
  hide(u,v,f){
    const drift=noise(u,v,5),grain=noise(u,v,48);
    const x=u*32+.37*noise(u,v,11)+.28*drift;
    const y=v*32+.48*noise(v,u,12);
    const [d,gap,k]=cells(x,y,32);
    const groove=exp(-12*gap),pore=max(0,-f-.34)*4;
    const wrinkles=sin(tau*(12*u+29*v)+3.15*noise(u,v,9)+1.1*grain);
    const crease=max(0,wrinkles-.58)**2*max(0,.225+drift);
    const q=.94+.092*drift+.073*grain+.068*(k-.5)-.057*groove-.073*pore-.378*crease;
    return [.412*(1-d)-.38*groove+.152*f+.102*grain-.14*pore-1.22*crease,.789+.16*groove+.096*f+.17*grain+.2*crease,q,q-.015*groove,q-.032*groove];
  },
  tweed(u,v,f){
    // Two differently coloured yarns cross in a broken twill. Reverse each
    // group of diagonal floats to weave a herringbone inside the windowpane.
    const warp=fract(u*8)<.5?1:-1;
    const bias=sin(tau*(abs(fract(u*8)-.5)*6+v*48));
    const nap=noise(u,v,67),crimp=cos(tau*(v*80+u*warp*16));
    const yarn=t=>.34*stripe(t,0,.167)+.14*stripe(t,.5,.092)+.23*stripe(t,.226,.016)+.23*stripe(t,.774,.016);
    const light=t=>stripe(t,.5,.016)+.78*stripe(t,0,.009)+.63*(stripe(t,.205,.006)+stripe(t,.795,.006));
    const a=.5+bias*.4,check=mix(yarn(u),yarn(v),a)+.21*(yarn(u)+yarn(v));
    const line=.29*max(light(u),light(v));
    const slub=noise(u,v,27)*.049+noise(u,v,14)*.03;
    const accent=max(stripe(u,.367,.011),stripe(v,.367,.011));
    const sky=max(stripe(u,.405,.006),stripe(v,.405,.006));
    const base=.815-check*.881+line*.898+.165*nap+.188*f+.066*bias+.041*crimp+slub;
    return [.227*bias+.162*crimp+.209*f+.167*nap,.918-.06*bias+.042*f,
      base+.037-.302*accent-.187*sky,
      base*.792-.098*check+.102*line-.24*accent+.049*sky,
      base*.659-.107*check+.251*line-.097*accent+.139*sky];
  },
  twill(u,v,f){
    const bias=sin(tau*(u*61+v*61)+.22*f),pick=cos(tau*(u-v)*56);
    const nub=noise(u,v,57),ply=sin(tau*(27*u+27*v)+.22*nub);
    const light=.904+.039*bias+.023*pick+.074*f+.086*nub+.025*ply;
    return [.251*bias+.086*pick+.096*f+.111*ply,.879-.085*bias+.06*f,light];
  },
  silk(u,v,f){
    const fibre=noise(u,v,33),ribs=sin(tau*v*58+.124*f),warp=cos(tau*u*76);
    const satin=cos(tau*(v*29+u*11)),pick=warp*(.57-.37*satin);
    const q=.942+.032*ribs+.024*pick+.05*f+.013*satin+.028*fibre;
    return [.154*ribs+.09*pick+.049*f+.041*fibre,.819-.124*ribs+.079*f+.043*fibre,q];
  },
  wale(u,v,f){
    const rib=(.5+.5*cos(tau*(24*u+.029*noise(u,v,12))))**.48;
    const q=.731+.244*rib+.088*f+.098*noise(u,v,67)+.023*cos(78*tau*v);
    return [1.37*rib+.21*f+.093*sin(78*tau*v),.939-.167*rib+.108*f,q];
  },
  brocade(u,v,f){
    // Woven, overlapping fans in a deeper shade of the silk ground.
    const x=u*10,y=v*20,row=floor(y);
    const ring=(i)=>Math.hypot(fract(x+.5*i)-.5,.245*(y-i));
    let d=ring(row);
    for(let i=1;i<3;i++){const r=ring(row-i);if(r<=.51)d=r}
    const mark=(.5+.5*cos(tau*d*9))**4;
    const warp=sin(tau*v*86),l=.836+.036*warp+.065*f+.05*noise(u,v,36);
    const dot=max(0,1-18*abs(d-.412))*max(0,cos(tau*x*8));
    return [.342*mark+.09*warp+.067*f+.325*dot,.89-.36*mark+.098*f,l+.158*mark,l+.132*mark+.2*dot,l-.119*mark];
  },
  sponge(u,v,f){
    const med=noise(u,v,47),fine=noise(u,v,96);
    const [d,,j]=cells(28*u+.21*med,28*v+.21*fine,28);
    const pit=max(0,1-(d/(.12+.23*j))**2)**1.3;
    const tiny=max(0,(-fine-.13)*2.85);
    const q=.892+.136*med+.085*f+.104*fine-.294*pit-.119*tiny;
    return [.41*med+.245*f+.265*fine-.945*pit-.4*tiny,.869+.112*pit+.085*f,
      q+.04,q-.061*pit,q-.091*pit];
  },
  preserve(u,v,f){
    const seed=noise(u,v,34),fleck=exp(-128*(seed-.463)**2);
    const pulp=noise(u,v,6)+.53*noise(u,v,19)+.21*seed,q=.809+.244*pulp+.028*f;
    return [.113*pulp+.029*f+.107*fleck,.761+.119*pulp+.049*f,q+.151*fleck,q+.336*fleck+.149*pulp,q-.353*pulp];
  },
  sugar(u,v,f){
    const bloom=noise(u,v,31),pore=max(0,(-noise(u,v,89)-.23)*3);
    return [.158*f+.214*bloom-.39*pore,.916+.09*f,.963+.057*f+.052*bloom-.103*pore];
  },
  rind(u,v,f){
    const pit=max(0,(-noise(u,v,81)-.197)*2.91);
    const blush=noise(u,v,10)+.68*noise(u,v,4)+.31*noise(u,v,23);
    const freckle=max(0,noise(u,v,62)-.308)*4.33;
    const q=.929+.12*blush+.037*f-.075*pit;
    return [.085*f+.127*blush-.208*pit-.053*freckle,.757+.18*pit+.138*f+.17*blush,q+.129*freckle,q+.151*blush+.274*freckle,q-.111*blush+.116*freckle];
  },
  shell(u,v,f){
    const wave=sin(tau*2*u)+.61*sin(tau*(v+u*5));
    const g=noise(u,v,9),h=cos(tau*v*47+wave+.77*g);
    const lustre=sin(tau*v*5+wave+.56*g);
    const q=.956+.033*h+.021*f;
    return [.145*h+.16*lustre+.033*f,.78+.078*h+.107*lustre,q,q-.07+.096*lustre,q-.025+.074*sin(wave+v*tau*5),.47+.26*lustre+.285*g+.12*h];
  },
  jade(u,v,f){
    const cloud=noise(u,v,5)+.56*noise(u,v,13)+.22*noise(u,v,46);
    const seam=exp(-30*abs(cloud+.135*noise(u,v,64)-.21));
    const q=.822+.194*cloud+.127*seam+.036*f;
    return [.017*cloud+.011*f,.79+.094*cloud,q+.053*seam,q,q-.09*cloud];
  },
  // Guilloche under the translucent enamel. The engraving follows the
  // centre of each scale. Fade at the edge so all four sides of the
  // tile meet, including around the reverse of a domed cell.
  guilloche(u,v,f){
    const x=u-.5,y=v-.5,d=Math.hypot(x,y),a=Math.atan2(y,x);
    const weight=smooth(min(1,max(0,(.496-d)*14)))*smooth(min(1,d*23));
    const wheel=(.5+.5*cos(tau*d*18+2.1*sin(9*a+d*11)))**3;
    const ray=cos(a*33-d*32),cut=(.71*wheel+.29*ray)*weight;
    const foil=max(0,noise(u,v,62)-.28)*3,ground=.846+.177*cut+.063*f+.087*foil;
    return [.332*cut+.052*f+.056*foil,.846-.207*cut-.177*foil+.055*f,
      ground+.048,ground+.165*cut+.19*foil,ground-.129*cut+.061*foil];
  },
  cloisonne(u,v,f){
    // Minute, irregular foil inclusions under continuous glass. The top
    // reflection remains unbroken even as the ground catches the light.
    const shade=noise(u,v,11)+.31*noise(u,v,30);
    const [d,,k]=cells(u*49,v*49,49);
    const foil=exp(-21*d*d)*(.3+.7*k),tone=.919+.087*shade+.031*f;
    return [.073*shade+.033*f+.073*foil,.851-.248*foil+.091*shade,
      tone+.098*foil,tone+.206*foil-.053*shade,tone+.101*foil-.117*shade];
  },
  stardust(u,v,f){
    const cloud=noise(u,v,4)+.5*noise(u,v,8)+.18*noise(u,v,19);
    const [d,,j]=cells(26*u,26*v,26),dust=exp(-d*d*98)*j;
    const q=.706+.41*cloud+.086*f;
    return [.038*f+.127*dust,.84-.41*dust+.08*f,q+.36*dust,q+.22*dust,q+.119];
  }
};

export function grain(kind){
  if(typeof document==="undefined")return {};
  if(swatches.has(kind))return swatches.get(kind);
  const size=256,pixels=size*size,H=new Float32Array(pixels);
  const albedo=new Uint8ClampedArray(4*pixels),orm=albedo.slice(),normal=albedo.slice();
  const sample=samples[kind],film=["shell","nacre","plume"].includes(kind)?albedo.slice():null;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=x+y*size,j=4*i;
    const [h,r,q,g=q,b=q,thickness]=sample(x/size,1-y/size,seed(x,y,size,21)-.5);
    H[i]=h;
    if(film){film[j]=film[j+1]=film[j+2]=255*thickness;film[j+3]=255}
    albedo[j]=255*q;albedo[j+1]=255*g;albedo[j+2]=255*b;albedo[j+3]=255;
    orm[j]=255;orm[j+1]=255*r;orm[j+2]=255;orm[j+3]=255;
  }
  const at=(x,y)=>H[(x+size)%size+(y+size)%size*size];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const j=(x+y*size)*4;
    const a=(at(x-1,y)-at(x+1,y))*.5,b=(at(x,y+1)-at(x,y-1))*.5;
    const z=127.5/sqrt(1+a*a+b*b);
    normal[j]=127.5+a*z;normal[j+1]=127.5+b*z;normal[j+2]=127.5+z;normal[j+3]=255;
  }
  function tile(data,pass){
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=size;
    canvas.getContext("2d").putImageData(new ImageData(data,size,size),0,0);
    const map=new T.CanvasTexture(canvas);
    map.name="head-"+kind+"-"+pass;
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
    if(pass==="base")map.colorSpace=T.SRGBColorSpace;
    return map;
  }
  const result={map:tile(albedo,"base"),normalMap:tile(normal,"normal"),roughnessMap:tile(orm,"orm")};
  if(film)result.iridescenceThicknessMap=tile(film,"thickness");
  swatches.set(kind,result);
  return result;
}
