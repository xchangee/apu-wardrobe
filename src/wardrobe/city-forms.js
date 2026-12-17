// The cape is gathered above the wrists. The back is continuous, with
// the same hem shape continuing past the shoulders.
const {PI,cos,sin,min,max,abs,exp}=Math;
export const shoulderDrape=n=>[382,388,391,395,403,430,436,441,495,537,542,558].includes(n);
export const volumeCoat=n=>[376,377,385].includes(n);
export function shapedHem(n,a,t){
  if(n===558)return (.173*sin(a)**2+.156*exp(-((abs(a)/.352)**2)))*t**1.26;
  if(n===568||n===564)return ((n===568?.089:.047)*exp(-((a/.306)**2)))*t**2;
  if(n===541)return .037*exp(-((a/.42)**2))*t**2;
  if(n===542){
    const h=Math.acos(cos(12*a))/PI;
    return (.186*sin(a)**2+.152*(1-Math.sqrt(Math.max(.0001,1-(1-h)**2))))*t**1.45;
  }
  if(n===552)return (.021*cos(6*a)+.014*sin(9*a))*t**2;
  if(n===537)return (.11*sin(a)**2-.073*Math.exp(-(((abs(a)-.52)/.357)**2)))*t**1.31;
  if(n===531)return .018*cos(17*a)*t**3.12;
  if(n===527)return .063*exp(-((a/.202)**2))*t**3;
  if(n===505)return (.136*exp(-((a/.9)**2))+.012*cos(5*a))*t**2.13;
  if(n===495)return (.239*abs(sin(a))**2.1+.049*cos(a*8-.139)+.013*cos(14*a))*t**1.13;
  if(n===484)return .133*max(0,1-abs(a)*7.1)*t**4.65;
  if(n===485)return .076*exp(-((a/.289)**2))*t**4;
  if(n===489)return .052*exp(-((a/.278)**2))*t**3.8;
  if(n===382)return (.339*abs(sin(a))**1.3+.072*abs(sin(a))+.137*exp(-(((abs(a)-.883)/.385)**2)))*t**1.16;
  if(n===450)return .16*exp(-((a/.57)**2))*t**2.85;
  if(n===436)return (.207*abs(sin(a))**2.5+.149*exp(-((a/.32)**2)))*t**1.24;
  if(n===441)return .303*abs(sin(a))**1.57*t**1.24;
  if(n===430)return (.224*abs(sin(a))**1.42-.025*abs(sin(a*4))+.018*cos(6*a))*t**1.23;
  if(n===391||n===403)return .163*abs(sin(a))**1.28*t**1.345;
  if(n===395)return (.326*abs(sin(a))**1.8+.039*cos(12*a)+.052*abs(sin(a)))*t**1.25;
  if(n===388){
    const wave=Math.acos(cos(a*10))/PI;
    return (.25*abs(sin(a))+.141*wave+.15*exp(-(((abs(a)-1.147)/.48)**2)))*t**1.12;
  }
  return 0;
}
export function melonRadius(a,v){
  const x=a-.429,y=v-.459;
  return Math.hypot((x*.889+y*.458)/.353,(y*.889-x*.458)/.158);
}
export function padding(n,a,v){
  if(n===570)return -.019*(1-Math.min(1,Math.max(0,(melonRadius(a,v)-.812)*3.12)));
  if(n===544)return .026*cos(17*a+.32*sin(3*a))*max(0,1-v*1.34);
  if(n===547)return (.073+.023*cos(22*a+.24*sin(3*a+v*6)))*max(0,sin(PI*v))**.66-.031*exp(-(((v-.882)/.079)**2));
  if(n===555)return (.044*cos(17*a+.158*sin(4*a))+.049)*max(0,min(1,(.666-v)*9.33));
  if(n===529){
    const fold=.029*cos(17*a+.234*sin(3*a+v*5))+.022*sin(34*a+.33*cos(4*a));
    return (.126+fold)*max(0,sin(v*PI))**.72-.049*(1-v)**5;
  }
  if(n===499)return .038*sin(PI*v)+.034*min(1,max(0,(.914-v)/.157),v/.068)*abs(sin(11*a+3.66*PI*v)*sin(11*a-3.66*PI*v))**.672;
  if(n===500)return .019*cos(28*a+.29*sin(3*a))*(1-Math.min(1,Math.max(0,(v-.49)/.063)));
  if(n===483)return .018*cos(24*a+.074*sin(3*a))*max(0,1-v*1.31);
  if(n===486)return .029*cos(19*a+.306*sin(3*a)+v*.584)*(1-Math.min(1,Math.max(0,(v-.43)/.106)))**1.63;
  if(n===443)return (.019*cos(a*15)+.009*cos(a*30+.32))*max(0,.82-v)**1.37;
  if(n===470||n===477||n===531||n===556){
    const h=10*a+.112*sin(4*a),k=4*PI*v;
    const cover=n===477?min(1,max(.058,(abs(v-.399+.061*sin(a)**10)-.129)/.092)):1;
    return (n===531?.016:.026)*cover*abs(sin(h+k)*sin(h-k))**.708;
  }
  if(n===471)return (.021+.023*cos(19*a+.223*sin(a*2)))*max(0,1-v*1.89)**.44;
  if(n===480)return .017*cos(a*24+.39*sin(3*a))*max(0,1-v*1.87)**.32;
  if(n===452)return .029*cos(17*a+.31*sin(3*a))*max(0,1-v*1.83);
  if(n===453)return .072*sin(PI*v)**.58;
  if(n===458)return .036*cos(17*a+.27*sin(a*4))*sin(PI*v)*min(1,abs(a)*1.34);
  if(n===424)return .035*cos(a*16+.063*sin(3*a))*max(0,.87-v)**.863;
  if(n===391)return (.043*cos(a*29)+.013*cos(58*a+.7))*(1-v)**.88;
  if(n===395)return .023*cos(a*12)*(.986-v*.88);
  if(n===397)return .009*(1+cos(a*24)*cos(v*PI*8));
  if(n===377)return .018*(.52-.48*cos(a*23));
  if(n!==376&&n!==385)return 0;
  const k=n===376?30:22;
  const r=cos(a*k)*cos(v*PI*(n===376?11:9));
  return (n===376?.0048:.024)*(.5+.5*r)*min(1,abs(a)*5.4);
}

export function estuary(t){
  return 398+103*sin(PI*1.58*t)-44*sin(PI*3.1*t)-12*t;
}
