// Height field of one repeat. The weft passes beneath the warp, or over
// a float of several warp ends. Slubs and highlights follow the yarn axis.
// The input coordinates, including their perturbations, are periodic.
const {sin,cos,abs,max,min,PI,round,floor,exp,sqrt,atan2}=Math;
const turn=2*PI;
const ridge=t=>.5+.5*cos(turn*t);
const wrapped=t=>t-round(t);
// Ends, picks, repeat, warp float, step, radius in units of thread pitch,
// irregularity of the thread and depth of the twist.
const loom={
  twill:   [72,64,4,3,1,.584,.123,.092],
  flannel: [63,60,3,2,1,.608,.148,.081],
  canvas:  [44,44,4,2,2,.566,.089,.095],
  linen:   [50,52,2,1,1,.549,.114,.098],
  gauze:   [64,64,2,1,1,.495,.085,.076],
  brocade: [65,55,5,3,2,.591,.073,.102],
  satin:   [75,55,5,4,2,.641,.062,.093],
  shell:   [72,72,2,1,1,.6,.04,.054],
  ramie:   [24,26,2,1,1,.489,.134,.105],
  burlap:  [24,22,2,1,1,.496,.141,.113],
  crepe:   [60,60,2,1,1,.584,.155,.107],
  slub:    [52,50,2,1,1,.56,.126,.108],
};
function woven(kind,x,y,p){
  const [ends,picks,period,over,step,dia,jitter,twist]=p;
  const u=x*ends+jitter*(sin(turn*(2*y+7*x))+.59*sin(turn*(5*y-3*x))+.38*cos(turn*13*x));
  const v=y*picks+jitter*(sin(turn*(5*x-9*y))+.53*cos(turn*(3*x+7*y))-.41*sin(turn*13*y));
  const i=round(u),j=round(v),a=u-i,b=v-j;
  const mode=kind==='canvas'?floor(i/2)*2:step*i;
  const flip=(I,J)=>((mode+I*step+J+period*80)%period)<over?1:-1;
  const phase=flip(0,j),dx=abs(a),dy=abs(b);
  // Neighbouring floats join with zero slope. A submerged strand comes
  // to the surface halfway between two successive intersections.
  const next=flip(0,j+(b<0?-1:1));
  const nextX=kind==='canvas'?((i+(a<0?-1:1)+80)%2===(a<0?1:0)?phase:-phase):flip(a<0?-1:1,j);
  const A=next===phase?phase:phase*cos(PI*dy);
  const B=nextX===phase?-phase:-phase*cos(PI*dx);
  const slub=kind==='slub'||kind==='ramie'||kind==='burlap';
  const sx=slub?.154*ridge(5*x+3*y+.4*sin(turn*7*x))**7:0;
  const sy=slub?.24*ridge(7*y+3*x+.3*cos(turn*4*y))**6:0;
  const wa=dia+sx+jitter*.39*sin(turn*(7*x+2*y)),wb=dia+sy+jitter*.4*cos(turn*(11*y-3*x));
  const da=sqrt(max(0,1-(a/wa)**2)),db=sqrt(max(0,1-(b/wb)**2));
  const tA=1.38*a+23*y+.16*sin(turn*(3*x-7*y)),tB=1.45*b-25*x+.17*sin(turn*(3*y+4*x));
  const twistA=twist*(ridge(tA)**3-.29+.36*sin(turn*(3.17*a+44*y)));
  const twistB=twist*(ridge(tB)**3-.29+.34*cos(turn*(3.04*b-43*x)));
  const hA=(da*(.53+twistA+sx)+.23*A-.113)*(da>0?1:0);
  const hB=(db*(.53+twistB+sy)+.23*B-.113)*(db>0?1:0);
  const fabric=max(hA,hB);
  const bias=kind==='twill'?.112*cos(turn*((u+v-.55)/period))+.044*cos(turn*(u+v)*.5):0;
  const ribs=kind==='shell'?.118*(ridge(7*x)**12+ridge(7*y)**12):0;
  const ripples=kind==='crepe'?.088*sin(turn*(20*x+15*y+.44*cos(turn*7*y))):0;
  const base=.50+1.24*(fabric-.53)+bias+ribs+ripples;
  if(kind!=='flannel')return base;
  const tufts=sin(turn*(16*x+14*y+.47*sin(turn*(6*x-5*y))))+
    .46*cos(turn*(36*x+17*y+.35*cos(turn*(4*y-5*x))))+
    .57*cos(turn*(51*y-39*x+.921*cos(turn*7*y)));
  return .38+.297*(base-.44)+.061*tufts;
}
// A fine rolled cord. U follows its centre line and V goes around its
// circumference. The three plies share a common pitch on the closed seam.
function cord(u,v){
  const t=3*v-4*u+.023*sin(turn*4*u);
  const groove=ridge(t);
  const fly=.021*cos(turn*(26*v-31*u))+.031*cos(turn*(17*v-18*u));
  return .513+.21*(groove-.5)-.18*(1-groove)**5+fly;
}
// A tonal jacquard in the pink dress. Rounded petal outlines, tiny stems
// and leaves change the warp direction without adding a second dye.
function damask(x,y){
  const row=round(6*y),u=wrapped(6*x+row*.5),v=6*y-row;
  const a=atan2(v,u)+row*PI/3;
  const r=sqrt(u*u+v*v);
  const ring=(d,w)=>exp(-(d*d)/(w*w));
  const petal=ring(r-(.283+.034*cos(6*a+.69)),.025);
  const curl=ring(r-(.157+.038*sin(4*a-.85)+.018*sin(a)),.022);
  const heart=ring(r-.057,.019);
  const axis=(u+.15*v-.167*sin(4.34*v));
  const leaf=ring((abs(axis)-.368)**2/.0087+(v-.034)**2/.025-1,.44);
  const vein=ring(abs(axis)-.368,.023)*ring(v-.034,.117);
  return max(petal,.84*curl,.68*heart,.72*leaf,vein*.77);
}
export function loomHeight(id,x,y,course){
  const draft=loom[id];
  if(draft)return woven(id,x,y,draft);
  if(id==='petalTwill'){
    const stitch=damask(x,y);
    return .27*woven('twill',x,y,loom.twill)+.32+.232*stitch+.048*stitch*cos(turn*(74*x+52*y));
  }
  if(id==='cloudPile'){
    // Direction changes in the same dyed nap give the dinosaur suit the
    // understated scroll of the original short-pile ground.
    const row=round(7*y),u=wrapped(7*x+.5*row),v=7*y-row;
    const a=atan2(v,u)+row*PI/3;
    const r=sqrt(u*u+v*v),b=r+.036*sin(3*a+.6);
    const fall=exp(-((r/.405)**6));
    const fur=loomHeight('plush',x,y,course);
    const swirl=cos(35*b+a+.31*sin(5*a))*.047+cos(53*r-2*a)*.029;
    return .31+.39*fur+swirl*fall+.019*fall*ridge(58*x-11*y);
  }
  if(id==='plied')return cord(x,y);
  if(id==='jersey'){
    const u=x*32+.056*sin(turn*(4*x+3*y)),v=y*38+.053*cos(turn*(5*x-3*y));
    return 1.89*course(u,v,'stockinette')+.195+.038*ridge(64*x+38*y);
  }
  if(id==='cord'){
    const wale=18*x+.056*sin(turn*(2*x+5*y));
    const a=ridge(wale);
    return .078+.646*a**.59+.073*ridge(wale*2-72*y)+.058*ridge(72*x+4*y)+.083*sin(turn*(54*y+11*x))*a;
  }
  if(id==='floss'){
    const line=21*y+2*x+.043*cos(turn*x*5);
    return .33+.318*ridge(line)**.58+.071*cos(turn*(63*y-29*x))+.038*sin(turn*(8*x+12*y));
  }
  // A nap has a direction and clusters but no underlying checker pattern.
  if(id==='plush'||id==='boucle'||id==='velvet'||id==='suede'){
    const amp=id==='boucle'?1:id==='plush'?.74:id==='velvet'?.45:.41;
    const U=x+.019*sin(turn*(6*y+3*x))+.009*cos(turn*(7*x-y));
    const V=y+.021*cos(turn*(4*x-3*y))+.008*sin(turn*(2*x+9*y));
    const groups=.48*sin(turn*(11*U+4*V))+.29*cos(turn*(15*V-3*U))+.23*sin(turn*(3*V+4*U));
    const brush=cos(turn*(28*x+6*y+.553*groups))*.35+sin(turn*(57*U+3*V))*.19+cos(turn*(33*U-11*V))*.32+
      cos(turn*(47*x+13*y+groups))*.19;
    return .48+amp*(.128*groups+.164*brush);
  }
  return null;
}
