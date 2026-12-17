// Additional repeating yarn designs for individual scarves and printed sleeves.
// Palette and repeat direction are drawn from the garment reference.
export const motifs={
  camelplaid:['twill','驼色格纹',.452,['e3b68c','39211a','85342c']],
  roseikat:['brocade','玫红艾德莱斯',.352,['fff0c4','b42142','75225a','e8a426']],
  seasilk:['brocade','蓝红艾德莱斯',.467,['e8a732','bc0f29','14245d','b82924']],
  pomegranate:['twill','石榴纹棉布',.388,['f9ddad','b71c1d','035154','e99132']],
  laguna:['linen','湖蓝石榴印',.442,['ffe7be','bd0e2e','1a7373','ff9623']],
  shibori:['linen','蓝靛扎染棉麻',.527,['183773','fff1d9']],
  indigo:['twill','靛蓝锯齿纹',.388,['0c194a','193aa5','aede07','fff6de']],
  hibiscus:['linen','橙花棉麻',.493,['f8e3be','eda441','e56933','53755b','87471f']],
  palm:['linen','绿叶花布',.512,['f5e4c2','e79c2a','c94738','196458','ffd86a']],
  orchid:['linen','红花印布',.476,['ffedcf','ee5f1a','e23233','147354','e9b034']],
  frost:['knit','白雪蓝底提花',.411,['17427d','e8edeb']],
  nordic:['knit','冰蓝提花',.398,['719dc7','feeccf']],
  forest:['knit','深绿金色提花',.386,['0e4150','e8b558']],
  nutmeg:['knit','米白红色提花',.421,['ffe9c6','841627']],
  ginger:['knit','红底雪花提花',.374,['ae1010','ffeed9']],
  redplaid:['knit','红白格纹',.322,['ae0a19','ffeace']],
  narrowplaid:['rib','朱红格纹',.347,['b00614','f6bba3']],
  firplaid:['rib','松绿格纹',.302,['a10909','16422c']],
  barber:['knit','红白条纹',.426,['b20d17','ffedda']],
  tip:['knit','红白条纹垂片',.424,['b20d17','ffedda']],
  fisherman:['twill','青灰人字斜纹',.358,['36384c','b7aa96','756554']],
  melon:['twill','焦糖人字纹',.418,['eac69e','ae693b']],
  cornplaid:['twill','鹅黄格子布',.333,['d79849','fff1d9']],
  checkblue:['twill','蓝白格纹',.452,['154f89','f9e8d6']],
  sprout:['jersey','豆绿细格布',.302,['a4ac66','ffefd9']],
  aqua:['jersey','水青横条棉',.367,['77babc','ffead7']],
  russet:['jersey','橘白格纹',.347,['e87537','ffebd2']],
  holly:['knit','酒红雪晶提花',.33,['7e1928','ffe8d3']]
};
const {cos,sin,abs,floor,hypot,atan2,max,min,PI}=Math,tau=2*PI;
const fract=x=>x-floor(x),wrap=x=>fract(x+.5)-.5;
const strand=(a,b,t)=>a.map((c,i)=>c+t*(b[i]-c));
const hex=code=>[0,2,4].map(k=>parseInt(code.slice(k,k+2),16));
const palettes=Object.fromEntries(Object.entries(motifs).map(([key,[,,,colors]])=>[key,colors.map(hex)]));
const clips=[[.17,.27,.24,0],[.64,.74,.205,1],[.61,.18,.17,1],[.145,.765,.145,0],[.427,.466,.132,1],[.909,.533,.171,1]];
function hibiscus(u,v,swatch){
  const [cream,mango,red,teal,amber]=swatch;
  let result=cream;
  for(const [cx,cy,r,i] of clips){
    const x=wrap(u-cx),y=wrap(v-cy);
    const a=atan2(y,x)+r*31,d=hypot(x,y)/r;
    const petal=cos(a*6.015);
    if(d>1.5)continue;
    if(d<1.44&&d>.82&&cos(a*4.03+.26*d)>.12+.52*abs(d-1.1))result=teal;
    if(d<.82+.165*petal){
      result=i?red:mango;
      if(cos(6*a)<-.79||abs(sin(a*12+5*d))<.049)result=strand(result,cream,.6);
      if(d<.206)result=amber;
      if(abs(d-.31)<.032&&cos(9*a)>.11)result=cream;
      break;
    }
  }
  return result;
}
export function pigment(id,u,v){
  const palette=palettes[id],[a,b]=palette;
  if(id==='shibori'){
    // The resisted folds radiate from a bound centre. Restrict the dye
    // bloom to one repeat so the selvedges meet on the back seam.
    const x=wrap(u+.329),y=wrap(v+.544);
    const loose=.46*cos(tau*(19*u+7*v))+.33*sin(tau*(11*u-21*v))+.21*cos(tau*(64*u+43*v));
    const r=hypot(x,y)+.021*loose,a=atan2(y,x);
    const pleat=13*a+.65*sin(4*a+.571)+1.14*loose+.19*sin(83*r+11*a);
    const ray=.5+.5*cos(pleat);
    const t=max(0,min(1,(.473-r)*9));
    const fade=t*t*(3-2*t);
    const band=.4+.6*max(0,min(1,(.54-r)*3.9));
    const print=fade*band*(.17+.87*ray**.82+.1*sin(23*r)+.077*cos(107*r+12*a));
    const white=max(0,min(1,print+.059*loose+.055));
    return strand(palette[0],b,white);
  }
  if(id==='fisherman'){
    const x=wrap(u*3),y=fract(7*v+abs(x)*1.35);
    const fleck=(.5+.5*cos((abs(x)*9+y*.45)*tau))**1.6;
    if(y<.061)return palette[2];
    if((y>.11&&y<.215)||(y>.54&&y<.612))return strand(a,b,.33+.397*fleck);
    return strand(a,b,.199*fleck);
  }
  if(id==='camelplaid'){
    const bar=k=>abs(wrap(k));
    const a=bar(u),b=bar(v);
    const left=abs(a-.116)<.043,right=abs(b-.116)<.043;
    if(a>.455||b>.456)return palette[2];
    if(left&&right)return palette[1];
    if((left&&b<.175)||(right&&a<.175))return [245,229,203];
    if(left||right||a<.035||b<.035)return palette[1];
    if(a<.175||b<.175)return [247,227,192];
    return palette[0];
  }
  if(palette.length===4){
    const grain=wrap(41*u)*.118+.028*sin(tau*(55*u+3*v))+.025*sin(tau*21*u);
    const X=wrap(u*2),Y=wrap(v+(u>.25&&u<.75?.5:0)+grain);
    if(id==='indigo'){
      const p=fract(1.68*abs(X)+2*v+grain);
      return palette[p<.31?1:p<.58?2:p<.79?0:3];
    }
    const d=abs(X)*.94+abs(Y);
    const p=palette[d<.077?3:d<.244?1:d<.379?0:d<.597?2:d<.751?0:1];
    return strand(p,palette[0],.05*abs(grain));
  }
  if(palette.length>2)return hibiscus(u,v,palette);
  const x=u+.003*cos(2*tau*v),y=v+.003*sin(3*tau*u);
  const cx=fract(x*4),cy=fract(y*4);
  switch(id){
  case 'barber':return fract(x+.003*sin(v*tau*3))>.5?a:b;
  case 'tip':return fract(y+.003*sin(u*tau*3))>.5?a:b;
  case 'melon':return fract((y+abs(wrap(x*4))*.174)*6)>.52?a:b;
  case 'firplaid':return abs(wrap(4*x))<.046?[243,181,51]:fract(x*2)<.53?a:b;
  case 'holly':{
    const i=abs(floor(19*wrap(x)+.5)),j=abs(floor(19*wrap(y)+.5));
    const flake=(i===j&&i<=5)||(!i&&j<=6)||(!j&&i<=6)||
      (min(i,j)===1&&max(i,j)===5)||(min(i,j)===2&&max(i,j)===4);
    const checks=i+j===9||(i===8&&j===7)||(i===7&&j===8);
    return flake||checks?b:a;
  }
  case 'narrowplaid':return strand(a,b,(cx<.26?.7:0)+(cy<.28?.3:0));
  case 'aqua':return fract(y*4)<.47?a:b;
  case 'sprout':case 'redplaid':case 'checkblue':case 'cornplaid':case 'russet':
    return strand(a,b,(cx<.48?.54:0)+(cy<.46?.46:0));
  default:{
    const dx=wrap(2*x),dy=wrap(2*y),theta=atan2(dy,dx);
    const r=hypot(dx,dy);
    const tick=(r<.302&&abs(wrap(theta*3/PI))*r<.032)||
      (r<.298&&r>.175&&abs(abs(wrap(theta*3/PI))*r-(r-.175)*.652)<.019);
    return tick||(abs(dx)>.391&&abs(dy)<.03)||abs(dy)>.452?b:a;
  }}
}
