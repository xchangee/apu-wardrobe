// A soft yarn scatters across its brushed tips, a long silk float reflects
// along the warp. All colours below come from the actual dyed texel. The
// roughness map already carries the gaps between threads in its red channel.
import {motifs} from './jacquard.mjs';

// Gap shadow, grazing sheen, sheen roughness, specular gain, normal gain.
const cotton = [.72,.36,.76,.65,1.19];
const canvas = [.93,.32,.78,.63,1.21];
const jersey = [.80,.46,.75,.61,1.20];
const knit   = [1.04,.64,.72,.54,1.21];
const pile   = [.56,.83,.59,.52,1.03];
const plush  = [.51,.94,.52,.49,.95];
const silk   = [.40,.53,.42,.97,1.03];
const thread = [.57,.43,.51,.86,1.07];
const shell  = [.43,.22,.69,.91,1.09];
const groups = {
  canvas,ramie:canvas,burlap:canvas,cord:knit,knit,rib:knit,chunky:knit,jersey,
  plush,cloudPile:plush,velvet:plush,suede:plush,boucle:pile,curls:pile,flannel:pile,
  satin:silk,brocade:silk,floss:thread,plied:thread,shell
};
const group=name=>groups[motifs[name]?.[0]||name]||cotton;

// The page's physical materials are also used for glTF export. These
// properties have standard glTF equivalents, without extra texture sets.
export function finishYarn(mat){
  const profile=group(mat.userData.cityFabric);
  mat.userData.yarnShadow=profile[0];
  mat.normalScale.multiplyScalar(profile[4]);
  mat.specularIntensity=profile[3];
  mat.sheen=profile[1];
  mat.sheenRoughness=profile[2];
  if(profile===silk){
    mat.anisotropy=.69;
    mat.roughness=.75;
  }
  if(profile===shell)mat.roughness=.91;
  return lightYarn(mat);
}

// Keep Three's Charlie sheen and split-sum lighting. Occlude the lower
// strand where the yarns cross, then use the exposed thread's local dye
// for the sheen. This also keeps white embroidery white on a dark ground.
// Reattach after cloning for the drape pass; its vertex shader stays intact.
export function lightYarn(mat){
  const shadow=mat.userData.yarnShadow;
  if(shadow===undefined)return mat;
  const compile=mat.onBeforeCompile;
  const key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-yarn-1';
  mat.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.uniforms.yarn={value:[shadow,mat.sheen]};
    shader.fragmentShader='uniform vec2 yarn;\n'+shader.fragmentShader
      .replace('#include <lights_physical_fragment>',`
        #include <lights_physical_fragment>
        float gap=max(0.,.958-texelRoughness.r);
        float exposed=1.-min(.45,yarn.x*gap);
        material.diffuseColor*=exposed;
        material.specularColor*=exposed;
        #ifdef USE_SHEEN
          vec3 eye=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
          float edge=1.-saturate(dot(nonPerturbedNormal,eye));
          float facing=dot(tbn[1],eye);
          float brushed=1.+edge*(1.25+.78*facing);
          vec3 dyed=sqrt(max(diffuseColor.rgb,vec3(0.)));
          material.sheenColor=mix(material.sheenColor,dyed*yarn.y,.81);
          material.sheenColor=min(vec3(1.),material.sheenColor*brushed*exposed);
        #endif
      `);
  };
  return mat;
}

// Press fine folds into the shading normal in bind space, before cutting
// colour panels and before tangent calculation. The seams, layer spacing,
// collision surface and embroidery positions remain those of the pattern.
const {sin,cos,abs,exp,atan2,hypot,max,min}=Math;
const bell=x=>exp(-x*x);
export function pressCloth(geo,row,{bottom,top,shorts,pleat}){
  const {position:p,normal:n,color:c}=geo.attributes;
  const material=group(row.finish.fabric);
  const flex=material===silk?1.17:material===knit||material===pile?.62:material===plush?.73:.98;
  const skirt=['dress','robe','cape'].includes(row.type);
  const fall=flex*(shorts?.32:pleat?.64:skirt?1:.69);
  const phase=row.n*.728;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
    // Skip the inside of a continuous bib and its turned-in trouser legs.
    if(nx*x+nz*z<.14||y<bottom||y>top)continue;
    const a=atan2(x,z),h=y-bottom,t=h/(top-bottom);
    const side=abs(sin(a)),edge=min(1,h*24,(top-y)*12);
    // The stitched hem holds the bottom of each fold; it opens just
    // above the stitches and dissipates as it approaches the waist.
    const wave=19*a+.64*sin(5*a+phase)+.48*cos(9*a)+t*1.72+phase;
    const tension=fall*bell((t-.22)/.275)*(.65+.35*side);
    const ripple=40*a-.63*sin(8*a+phase)+2.5*t;
    const gather=.11*flex*bell((h-.054-.013*cos(3*a))/.056);
    const along=tension*(.264*sin(wave)+.071*sin(wave*2)) + gather*sin(ripple);
    // Diagonal tension creases radiate down from the armholes, leaving
    // an unbroken area at centre front for lettering and appliqués.
    const fold=(y-.622-.33*(abs(x)-.48)-.024*sin(4*a+phase))/.042;
    const load=flex*bell((side-.78)/.33);
    const drag=load*(.66*fold*bell(fold)-.32*(fold+1.9)*bell(fold+1.9));
    const X=nx+edge*(along*cos(a)-Math.sign(x)*.33*drag);
    const Y=ny+edge*drag,Z=nz-edge*along*sin(a);
    const inv=1/(hypot(X,Y,Z)||1);
    n.setXYZ(i,X*inv,Y*inv,Z*inv);
    // Allow light to fall off inside each valley. Keep the original
    // colour ratios, including the two-tone vertex dyes on split skirts.
    const cavity=tension*.174*max(0,-cos(wave))**2+load*.143*bell(fold+1.16);
    const light=1-edge*cavity;
    c.setXYZ(i,c.getX(i)*light,c.getY(i)*light,c.getZ(i)*light);
  }
}

// A cuff gathers the outer sleeve across the grain. Use neighbours on
// the actual sleeve course so the fold also turns around the hidden arm.
export function pressSleeve(geo,row){
  const {position:p,normal:n,color:c}=geo.attributes;
  const {cols}=geo.userData.cut,rows=p.count/cols;
  const puff=['puff','balloon','bell','petal'].includes(row.finish.sleeve);
  const end=cols-1;
  for(let j=1;j<rows-1;j++){
    const v=j/(rows-1),gather=(puff?.236:.154)*bell((v-.725)/.21);
    for(let k=0;k<cols;k++){
      const i=j*cols+k,l=j*cols+(k+end-1)%end,r=j*cols+(k+1)%end;
      const x=p.getX(r)-p.getX(l),y=p.getY(r)-p.getY(l),z=p.getZ(r)-p.getZ(l);
      const angle=2*Math.PI*k/end;
      const fold=11*angle+.91*sin(angle*4+row.n)+v*1.56;
      const d=gather*sin(fold)/max(.008,hypot(x,y,z));
      const X=n.getX(i)+d*x,Y=n.getY(i)+d*y,Z=n.getZ(i)+d*z;
      const scale=1/(hypot(X,Y,Z)||1);
      n.setXYZ(i,X*scale,Y*scale,Z*scale);
      const light=1-.62*gather*max(0,-cos(fold))**2;
      c.setXYZ(i,c.getX(i)*light,c.getY(i)*light,c.getZ(i)*light);
    }
  }
}
