// Individual stitch charts for the first 180 photos. All coordinates use
// the same 800 × 256 registration as the body panel. Radii and layer offsets
// use thousandths of a scene unit. No geometry depends on a DOM texture.
import {needle} from './city-needle.js';
import {sides,tau,cord,floss} from './city-seams.js';
const {PI,cos,sin,abs,hypot,sqrt,ceil,max}=Math;
const ivory='#ffefd4',cream='#ffdf9a',gold='#eab249',pink='#f59297',blue='#8fbed9',sage='#9eb673';

function tools(B){
  const materials=new Map();
  function silk(c){
    if(!materials.has(c))materials.set(c,B.mat(c,'floss','城市纹样盘绣'));
    return materials.get(c);
  }
  const line=(c,points,r=3.3,h=4)=>{
    const path=[];
    for(let j=0;j<points.length;j+=2)path.push([points[j],points[j+1]]);
    B.rope(silk(c),r*.001,path,h*.001);
  };
  const curve=(c,fn,r=3,h=4,k=16,loop=false)=>B.line(silk(c),t=>{
    const [x,y,z=h]=fn(t);
    return [x,y,z*.001];
  },r*.001,k,loop);
  const lace=(c,fn,k=15,r=2.25,h=4)=>B.tack(silk(c),t=>{
    const [x,y,z=h]=fn(t);
    return [x,y,z*.001];
  },k,r*.001);
  function oval(c,x,y,w,b=w,r=3,h=4){
    curve(c,t=>[x+w*cos(tau*t),y+b*sin(tau*t)],r,h,max(12,ceil((w+b)*.75)),true);
  }
  function petal(c,x,y,dx,dy,width,r=3,h=4){
    const size=hypot(dx,dy);
    curve(c,t=>{
      const u=.5-.5*cos(t*tau),v=width*sin(t*tau)*(.83+.26*u)/size;
      return [x+dx*u-dy*v,y+dy*u+dx*v,h+1.3*sin(PI*u)];
    },r,h,max(13,ceil(size*.62)),true);
  }
  function bloom(c,x,y,w,count=5,h=4,heart=cream,rotation=-PI/2){
    for(let i=0;i<count;i++){
      const a=rotation+i*tau/count,dx=w*cos(a),dy=w*sin(a);
      petal(c,x+.13*dx,y+.13*dy,.84*dx,.84*dy,w*.24,2.9,h);
    }
    oval(heart,x,y,.17*w,.16*w,3.7,h+3);
  }
  function snow(c,x,y,w,count=6,h=4){
    for(let i=0;i<count;i++){
      const a=i*tau/count,dx=w*sin(a),dy=w*cos(a);
      line(c,[x,y,x+dx,y+dy],3.3,h);
      line(c,[x+.75*dx-.19*dy,y+.75*dy+.19*dx,x+.52*dx,y+.52*dy,x+.75*dx+.19*dy,y+.75*dy-.19*dx],2.8,h+1);
    }
    oval(c,x,y,.16*w,.16*w,3,h+2);
  }
  function leaf(c,x,y,dx,dy,w,h=4){
    petal(c,x,y,dx,dy,w,3.2,h);
    line(c,[x,y,x+dx*.86,y+dy*.86],2.6,h+1);
    const q=w/hypot(dx,dy);
    for(const u of [.22,.46])for(const s of sides)
      line(c,[x+dx*u,y+dy*u,x+dx*(u+.22)-s*q*dy*.82,y+dy*(u+.22)+s*q*dx*.82],1.86,h+.9);
  }
  function curl(c,x,y,w,b,h=4,r=3){
    curve(c,t=>[x+w*(1-.81*t)*cos(t*tau*1.22),y+b*(1-.81*t)*sin(t*tau*1.22)],r,h,24);
  }
  function wave(c,x,y,w,b,n,h=4,r=3){
    curve(c,t=>[x+w*t,y+b*sin(tau*n*t)],r,h,ceil(n*16));
  }
  function roof(c,x,y,w,b,h=4){
    for(const s of sides)line(c,[x,y-b,x+.42*w*s,y-.43*b,x+w*s,y-.27*b,x+.87*w*s,y,x,y],3.1,h);
    for(let j=-2;j<=2;j++)line(c,[x+.31*w*j,y,x+.31*w*j,y+b*.72],2.8,h);
    line(c,[x-w*.81,y+b*.72,x+w*.81,y+b*.72],3.1,h);
  }
  function fan(c,x,y,w,b,k,h=4){
    for(let i=0;i<k;i++){
      const v=(2*i/(k-1)-1);
      curve(c,t=>[x+w*v*t,y-b*t*(1-.28*v*v),h+1.7*sin(PI*t)],2.85,h,7);
    }
  }
  // Follow each raised petal in its own local frame. Its centre and
  // ellipsoid are the values used by needle.flower for the satin applique.
  function stamens(c,x,y,d,n){
    for(let j=0;j<n;j++){
      const a=j*tau/n+.22,X=x+.229*d*cos(a),Y=y+.229*d*sin(a);
      const [px,py,pz]=B.at(X,Y,.024),b=B.tilt(X,Y);
      cord(B.g,silk(c),t=>{
        const u=.24-.62*cos(tau*t),v=.41*sin(tau*t);
        const xx=d*.000682*u,yy=d*.00037*v,z=.0018+.0063*sqrt(1-u*u-v*v);
        const dx=xx*cos(a)+yy*sin(a);
        return [px+dx*cos(b)+z*sin(b),py+yy*cos(a)-xx*sin(a),pz+z*cos(b)-dx*sin(b)];
      },.00262,15,true);
    }
  }
  return {line,curve,lace,oval,petal,bloom,snow,leaf,curl,wave,roof,fan,stamens};
}

export function editionA(g,row,cut){
  if(!cut||row.n>180)return null;
  const {line,curve,lace,oval,petal,bloom,snow,leaf,curl,wave,roof,fan,stamens}=tools(needle(g,row,cut));
  switch(row.n){
    case 1:
      for(const [x,y] of [[257,203],[301,197],[343,202],[550,196]]){
        oval(cream,x,y+4,6.9,4.6,1.8,13);
        curve('#dfc190',t=>[x+8*(2*t-1),y-2-5*sin(PI*t)],1.8,11,9);
      }
      lace('#e8cb96',t=>[259+83*t,177-3*sin(PI*t)],13);
      return '雪地爪印趾垫与袋底明线';
    case 2:
      line('#ffbc35',[268,78,289,106,342,114,389,105,417,78],5);
      for(let j=0;j<7;j++)curve('#eb691d',t=>[301+13*j+11*t,88+5*sin(PI*t)-abs(j-3)*2],3.2);
      wave(blue,247,123,184,5,3);wave(ivory,246,131,167,5,3);
      return '汉江龙舟鳞甲与船底水浪';
    case 3:
      for(const s of sides){
        const x=398+s*39;
        line(cream,[398,168,x,173,x+s*27,166,x+s*13,185,x,182,398,195]);
        oval(gold,x,179,8,5);
        curl('#facb80',x+s*9,199,13*s,9);
      }
      return '青铜兽面纹眼眶与卷角';
    case 4:
      for(const j of [0,1,2]){
        lace('#ffd387',t=>[239+86*t,25+j*38],9,2.1,15);
        lace('#ffd387',t=>[238+j*44,26+73*t],8,2,14);
      }
      for(const s of sides)curve('#ffe4bc',t=>[514+s*8*sin(PI*t),126+36*t,50+6*sin(PI*t)],2.35);
      return '窗格压金线与莲瓣芯线';
    case 5:
      for(const [x,y] of [[293,178],[505,180]]){
        for(let i=-2;i<=2;i++)petal(i?'#ef8e91':ivory,x,y,i*21,-44+6*abs(i),9,3.2);
        line('#789248',[x,y,x-5,207,x+1,230]);
        leaf(sage,x+1,y+25,36,-9,11);
      }
      return '并蒂荷花分瓣描绣与叶筋';
    case 6:
      for(const s of sides){
        curl('#ffc34f',399+s*102,192,36*s,27,6,4);
        curl(cream,399+s*102,192,30*s,22,7,2.45);
        line(gold,[399+s*19,198,399+s*52,210,399+s*96,213,399+s*134,204],4);
      }
      return '金绒袍下摆双层卷云';
    case 7:
      fan('#ffcc49',270,174,33,56,11,8);
      line('#df8d13',[270,189,266,164,252,126]);
      line('#34466c',[351,137,375,129,396,111,414,127,442,137],4);
      for(const y of [141,159])line('#f7b735',[360,y,395,y-1,434,y],3.5);
      return '红墙门楼飞檐与银杏叶脉';
    case 8:
      for(const [x,y] of [[299,190],[505,195]]){
        for(let j=0;j<8;j++){
          const a=j*tau/8;
          line('#ffedbf',[x+6*cos(a),y+6*sin(a),x+11*cos(a),y+10*sin(a)],2.5,72);
        }
        oval('#ffdb68',x,y,5.8,5.2,3,80);
      }
      return '荷塘双花金蕊放射绣';
    case 9:
      for(const x of [287,513]){
        bloom('#ffc5af',x,173,31,7,7,'#ffc653');
        bloom('#f58a9a',x,173,17,5,10,cream,.35);
      }
      return '牡丹重瓣与花心金圈';
    case 10:
      line(cream,[351,109,373,105,400,96,427,105,448,109],3.6);
      for(const [y,w] of [[112,43],[124,54],[131,48],[158,53]])
        line(gold,[400-w,y,400,y,400+w,y]);
      for(const x of [355,376,389,413,430,443])line(ivory,[x,135,x,154]);
      for(const x of [280,334,380,431,478,520])curve('#b6d4ba',t=>[x+21*cos(PI*t),214-13*sin(PI*t)],2.7);
      return '亭台双檐与青金海水纹';
    case 11:
      for(const [y,w,tip] of [[51,65,26],[82,84,63],[112,98,96]]){
        for(const s of sides){
          line('#edbb66',[402,tip,402+s*w*.48,y-12,402+s*w,y,402+s*w*.67,y+6],3);
          for(const t of [.3,.56,.8])line('#6188a7',[402+s*w*t,y-4,402+s*w*(t-.12),y+3],2.35);
        }
        line(cream,[402-w*.94,y,402,y-5,402+w*.94,y],2.7);
      }
      oval(gold,401,54,12,11);
      return '祈年殿三层蓝瓦与金檐柱';
    case 12:
      for(const [x,y,w,l] of [[497,117,52,40],[494,137,59,48],[490,157,65,53],[487,179,89,68]]){
        for(const s of sides){
          const m=s<0?w:l,drop=s<0?6:10;
          line('#f5b451',[x,y-7,x+s*m*.29,y-.6,x+s*m*.7,y+drop*.84,x+s*m,y+drop],3.25);
          line(cream,[x,y+1,x+s*m*.57,y+drop+1,x+s*m,y+drop+2],2.2);
          for(const t of [.28,.69])line('#e4a646',[x+s*m*t,y+drop+1,x+s*m*t-1,y+drop+9],2.5);
        }
      }
      line(gold,[500,95,499,106,497,116]);
      return '重楼逐层攒尖檐绣';
    case 13:
      for(let j=0;j<14;j++)line('#d4c6b4',[337+j*10,154,335+j*10,170],2.7,7);
      for(const s of sides)for(let j=0;j<3;j++)
        oval('#f5b441',401+s*(12+j*13),209,1.9,2,2.6,7);
      return '灰瓦垄线与双扇门钉';
    case 14:
      for(const s of sides){
        curl(cream,401+s*126,201,24*s,16,6,3.8);
        line('#f5bc4f',[401+s*77,219,401+s*91,207,401+s*108,211,401+s*149,209],3.7);
      }
      for(let j=0;j<3;j++)curve(cream,t=>[400+(23+10*j)*cos(PI*t),235-(15+j*8)*sin(PI*t)],3.1);
      return '裙甲祥云与三叠浪峰';
    case 15:
      roof('#ffd56b',400,154,47,16);
      for(const s of sides){
        if(s===1)line(ivory,[470,109,490,105,512,108,525,96],3.2);
        curl('#77bbb1',400+s*91,194,s*26,12);
        line(cream,[400+s*139,193,400+s*147,163,400+s*147,104],3);
      }
      return '飞燕掠过重檐与水纹';
    case 16:
      for(const x of [348,452]){
        oval(cream,x,123,9,9,2.35,43);
        for(const s of sides)curve('#eeaf49',t=>[x+s*(14+15*t),118+7*cos(PI*t),5],2.7);
        lace('#e89e42',t=>[x+26*cos(PI*t),149+29*sin(PI*t)],12,2.4);
      }
      return '成对铜门环底托与门钹锁边';
    case 17:
      wave('#baf0ee',259,127,154,6,2.5,42,3.5);
      wave('#e8fbec',325,143,122,5,1.75,40,3.5);
      bloom('#f6bc3c',306,178,11,5,6);
      return '博乐湖面细涟漪与岸花';
    case 18:
      for(const x of [288,350,450,512])for(const r of [19,29,39])
        curve(r===29?cream:blue,t=>[x+r*cos(t*PI),204-.67*r*sin(t*PI)],3.1);
      return '沧州袍脚叠浪金线';
    case 19:
      for(const s of [-7,0,8])line(s===0?ivory:'#3f98a2',[420+s,21,461+s,53,420+s,74,333+s,89,276+s,126,311+s,168,470+s,195,546+s,229],3);
      bloom(ivory,534,172,15,5,6);
      return '运河三股水绣与河畔小花';
    case 20:
      for(const [x,y,dx] of [[254,26,34],[267,55,-18],[303,14,24],[548,43,-24]])leaf(cream,x,y,dx,26,6);
      return '竹青披肩竹叶分脉';
    case 22:
      for(const s of sides){
        curve('#baa977',t=>[394+s*(91+7*sin(t*PI)),76+66*t,38+3*sin(t*PI)],2.85);
        lace('#ffe2b0',t=>[394+s*(102+19*t),101+53*t],9,2.6,38);
      }
      for(const [x,y,dx,dy] of [[512,170,-42,-22],[519,170,48,6],[515,169,51,-33]])
        for(const s of sides)curve('#f3dc73',t=>[x+dx*t,y+dy*t+s*3.4*sin(PI*t),46+8*sin(PI*t)],1.9);
      return '熊猫袋缝与竹叶双脉';
    case 23:
      for(const [x,y,w] of [[235,60,34],[231,82,54],[236,100,77],[236,119,80],[253,133,76]]){
        line('#f9ba6a',[216,y+7,x,y,x+w,y+13],3.35);
        for(let j=0;j<4;j++)line('#fda441',[x+6+9*j,y+6+2*j,x+7+9*j,y+12+2*j],2.6);
      }
      for(const y of [88,103])line(ivory,[453,y,493,y-10,536,y-20],3);
      for(let j=0;j<6;j++)line(ivory,[462+12*j,87-j*3,461+12*j,101-j*3],2.35);
      return '山城错层楼阁与轨道车窗';
    case 25:
      for(const s of sides)for(let j=0;j<3;j++){
        const x=399+s*(28+j*13);
        line(ivory,[x,190-j*6,x+s*9,204-j*6,x+s*18,188-j*6],3);
      }
      bloom(ivory,503,44,12,5,5,blue);
      return '扎染菱花与白族花枝';
    case 26:
      bloom('#ef91ba',274,174,26,7,6);
      for(const s of sides)curl(ivory,274+s*29,145,14*s,9);
      bloom(ivory,278,55,29,6,5,blue);
      return '绣袋桃花与靛白瓣线';
    case 27:
      for(let j=0;j<18;j++){
        const a=j*tau/18;
        curve(j%2?ivory:'#aacce2',t=>[495+(7+54*t)*cos(a+.04*sin(PI*t)),121+(7+54*t)*sin(a+.04*sin(PI*t))],2.85,5,9);
      }
      return '扎染菊纹放射线';
    case 28:
      line('#ffe8b8',[332,89,386,26,397,89,332,89],4.1);
      for(const y of [58,77])line('#3694b9',[385-(y-26)*.74,y,389,y],3.2);
      for(let j=-2;j<=2;j++)line('#fce6b6',[374,178,374+j*42,233],3.2);
      wave(ivory,292,219,128,7,2.3);
      return '三角帆面与海上星芒';
    case 29:{
      const scale=Math.min(1.28,max(1.015,1.07+(row.span-209)*.0017+(185-row.width)*.0012));
      function fold(x,y,h){
        const a=Math.sign(x-400)*Math.asin((abs(x-400)/(208*scale))**(1/.85));
        const p=cut.basis(a,(1-y/256)/1.126,0);
        p[2]+=h;
        return p;
      }
      const light=floss('#efce8e'),dark=floss('#679acc');
      cord(g,light,t=>fold(472-245*t,201*t,.036+.003*sin(PI*t)),.0033,39);
      cord(g,dark,t=>fold(464-245*t,201*t,.036+.003*sin(PI*t)),.0034,39);
      cord(g,light,t=>fold(235+330*t,213-21*(2*t-1)**2,.018),.0037,48);
      cord(g,dark,t=>fold(235+330*t,205-21*(2*t-1)**2,.019),.0038,48);
      return '蓝衣莲台交领与金边弧襟';
    }
    case 30:
      for(let i=-2;i<=2;i++)petal(ivory,275,186,i*16,-29+6*abs(i),6);
      curl(gold,497,201,14,7);
      for(const s of sides)wave(cream,245+(s>0?200:0),225,109,6,3);
      return '莲座花瓣与青金卷边';
    case 31:
      for(const s of sides){
        for(let i=0;i<3;i++)curve(cream,t=>[400+s*(117+(13+i*11)*cos(PI*t)),121-(33+i*13)*sin(PI*t)],2.65);
        lace(gold,t=>[400+s*(117+49*cos(PI*t)),120-71*sin(PI*t)],24);
      }
      return '双侧金绣拱形光晕';
    case 32:
      for(const s of sides)for(const y of [148,201])bloom(cream,400+s*(88+(y-148)*.18),y,12,6,6,gold);
      return '飞天裙片团花与金心';
    case 33:
      bloom('#e85528',420,159,24,8,6);
      for(const s of sides)curl(cream,423+36*s,204,19*s,13,7);
      line(gold,[416,185,438,187,454,195,475,195]);
      return '飞天莲花与飘带卷草';
    case 34:
      for(const s of sides){
        curl(cream,390+s*126,165,15*s,9,8);
        line(gold,[390+s*67,193,390+s*84,186,390+s*103,187,390+s*118,176],3.7,9);
        lace('#ffdc83',t=>[390+s*(21+112*t),224+10*sin(PI*t)],18);
      }
      return '醒狮马甲双云纹内芯';
    case 35:
      curl(cream,515,175,14,10,10,3.6);
      curl('#f5bb59',542,178,8,6,9);
      for(const s of sides)lace(cream,t=>[400+s*(12+22*t**5),67+149*t],22,2.55,5);
      return '单侧如意云勾线与对襟压线';
    case 36:
      for(const [x,y,w] of [[267,164,23],[315,141,34],[308,128,26],[512,138,42],[516,119,32]]){
        line('#343545',[x-w,y-6,x-w*.72,y,x+w*.71,y,x+w,y-6],4.1);
        for(const s of sides)line('#343545',[x+s*11,y+12,x+s*11,y+21],3.5);
      }
      curve('#634333',t=>[506+21*cos(PI*t),198-15*sin(PI*t)],4.2);
      return '坊巷黛瓦与门洞拱线';
    case 37:
      for(const s of sides){
        for(let j=0;j<3;j++)curve(j===1?ivory:blue,t=>[400+s*(22+t*143),175+j*12+6*sin(t*9+s+j)],3.35);
        line('#cdde89',[400+s*24,144,400+s*72,132,400+s*153,148],4.2);
      }
      curl(cream,291,108,19,10);
      return '草原层峦和三色水波';
    case 38:
    case 39:
    case 40:{
      // Reuse the curved front halves, not the undershirt. Follow the
      // distance of every needle from the placket on the printed lapel.
      const n=row.n;
      for(const s of sides){
        const point=(u,t)=>{
          const a=51+37*t+9*sin(PI*t)+8*s;
          return [400+s*(a+(184-12*t-a)*u),-14+t*(215-21*u)-6*sin(PI*t)+13*(1-u)**8*t**6,49-49*u**1.7+17*sin(PI*t)+6*cos(4*PI*u)*sin(PI*t)];
        };
        if(n===38){
          for(let i=0;i<6;i++)curve('#f6a232',t=>{
            const a=i*tau/6,r=.12*(1-cos(t*tau)),b=.064*sin(t*tau);
            return point(.49+r*cos(a)-b*sin(a),.55+.45*(r*sin(a)+b*cos(a)));
          },2.5,4,14,true);
        }else if(n===39){
          curve('#347453',t=>point(.37+.16*t,.4+.45*t),3.4);
          for(const j of [0,1,2])for(const k of sides)
            curve('#80ab66',t=>point(.383+.053*j+k*.23*t,.43+.115*j+.068*t+.018*sin(t*6)),2.7,4,9);
        }else{
          for(const j of [0,1])for(let i=0;i<5;i++)curve(j?'#dc4d2b':'#ffd769',t=>{
            const a=tau*i/5+1.13*j,r=(.16+.053*j)*sin(t*PI);
            return point(.41+.11*j+r*cos(a+.42*cos(t*PI)),.45+.28*j+.47*r*sin(a+.42*cos(t*PI)));
          },2.45,4,12,true);
        }
      }
      return n===38?'花衫金菊绣线':n===39?'开襟衬衫棕榈叶脉':'花衬衣红黄双瓣绣';
    }
    case 41:
      for(const v of [.229,.269,.479,.519,.729,.769]){
        const b=v*.575+.425,r=157*sqrt(1-.998*(2*b-1)**2);
        lace('#ffb267',t=>{
          const a=(2*t-1)*.92;
          return [400+a*r,-14+251*v-13*a*a*(1-v),15+(13+31*abs(sin(PI*v*4))**.736)*(1-a*a)];
        },23);
      }
      return '绗棉腹片三道弧褶双针线';
    case 42:
      for(const s of sides){
        curve(ivory,t=>[400+s*(20+127*t),162+39*t*t],4.4);
        for(let j=0;j<6;j++)line('#cbd6f4',[400+s*(32+19*j),163+1.19*j*j,400+s*(32+19*j),153+1.19*j*j]);
      }
      return '冰桥拱线和雪栏柱';
    case 43:
      for(let i=0;i<6;i++){
        const a=i*tau/6;
        petal('#d6f4ff',296,144,37*sin(a),37*cos(a),6,2.6,5);
      }
      oval(ivory,296,144,7,7,3,9);
      lace('#f2fcff',t=>[241+108*t,185-10*sin(t*PI)],16,2.2,6);
      return '绗棉大雪晶镂空六瓣';
    case 44:
      for(const [x,y,w] of [[487,96,15],[516,75,19],[543,96,14]]){
        line(ivory,[x-w,y+7,x,y-19,x+w,y+7],3.6);
        line('#c1d9fb',[x-w*.7,y+7,x-w*.7,y+36,x+w*.7,y+36,x+w*.7,y+7],3);
        oval('#68acd7',x,y+12,3,5);
      }
      return '雪屋山墙与蓝窗';
    case 46:
      for(const [x,y,r] of [[277,72,15],[340,87,11],[315,151,16],[523,108,14],[547,166,12]]){
        oval('#ffc150',x,y,r*.28,r*.28,3.4,12);
        for(let i=0;i<3;i++)line(cream,[x-r*sin(i*PI/3),y-r*cos(i*PI/3),x+r*sin(i*PI/3),y+r*cos(i*PI/3)],2.1,9);
      }
      return '红袄雪花琥珀芯与交叉绣';
    case 47:
      for(const [x,y,w] of [[245,127,8],[290,118,17],[335,154,8]]){
        for(const s of sides)line('#203c6e',[x,y-21,x+w*s,y,x+.69*w*s,y+10,x+.68*w*s,y+36],3.5);
        line(gold,[x,y-34,x,y-22]);oval(gold,x,y-32,3,3,2.7);
      }
      return '蓝瓦金顶三座尖塔';
    case 48:
      for(const s of sides){
        line(ivory,[297,78,297+s*19,103,297+s*16,121,297+s*19,166],4);
        line('#e8e5cf',[297,84,297+s*9,102,297+s*6,119],3.1);
      }
      for(const x of [258,276,300,323,339])curve(ivory,t=>[x+6*cos(PI*t),193-13*sin(PI*t)],3.3);
      return '冰蓝圆顶与回廊拱窗';
    case 49:
      for(const [x,y,w,c] of [[284,112,18,'#8ec479'],[323,125,12,blue],[515,112,19,'#99c170']]){
        for(const s of sides)line(c,[x,y-13,x+s*w,y,x+s*w*.72,y+11,x,y+12],4);
        for(let i=-1;i<=1;i++)line(gold,[x+i*w*.63,y+13,x+i*w*.63,y+27],2.55);
        line(cream,[x,y-22,x,y-13]);
      }
      return '红衣绿蓝彩穹与金塔尖';
    case 50:
      for(const [x,y,w] of [[240,118,13],[297,108,28],[356,128,9],[509,95,11]]){
        for(const s of sides)line('#285a8d',[x,y-w*.66,x+s*w*.81,y-2,x+s*w,y+9,x+s*w*.88,y+14],3);
        line(blue,[x-w*.9,y+14,x+w*.9,y+14]);
      }
      for(let j=-1;j<=1;j++)curve('#5282ac',t=>[298+13*j+5*cos(PI*t),146-13*sin(PI*t)],3.3);
      return '米色大衣冰蓝穹顶与拱窗';
    case 51:
      for(const [x,y,w] of [[247,115,7],[293,101,22],[334,119,8]]){
        for(const s of sides)line(cream,[x,y-w,x+s*w*.94,y-6,x+s*w*.76,y+8,x+s*w*.73,y+19],3);
        line(gold,[x,y-w-12,x,y-w]);
      }
      snow('#f7c65c',514,174,17);
      return '冬夜金塔剪影与雪星';
    case 52:
      for(const s of sides){
        for(const d of [74,98,122,147]){
          const x=400+s*d;
          curve('#d0eafa',t=>[x+6*cos(PI*t),208-9*sin(PI*t)],3);
          line('#234b88',[x-7,210,x-7,202,x,197,x+7,202,x+7,210],2.7);
        }
      }
      return '雪乡蓝线联拱冰宫';
    case 53:
      for(const [x,y,w] of [[447,159,7],[487,138,17],[511,159,4],[534,159,7],[557,161,4]]){
        line(gold,[x-w,y,x,y-20,x+w,y],3.1);
        line(cream,[x,y-28,x,y-20]);
        for(const s of sides)line('#ffd18b',[x+s*w*.71,y,x+s*w*.79,198],2.3);
      }
      return '藏蓝衣摆高低五座金塔';
    case 54:
      for(const [x,y,w] of [[278,158,21],[528,103,17]]){
        for(let j=0;j<7;j++)petal('#ff9ca8',x,y,w*cos(j*tau/7),w*sin(j*tau/7),4,2.6,25);
        oval(cream,x,y,6,6,3.3,32);
      }
      return '双牡丹内瓣与蜜色花芯';
    case 56:
      bloom('#ff9a92',265,191,21,8,7);
      leaf('#88a52d',275,189,27,-22,7);
      for(const y of [115,172])lace(cream,t=>[282+92*t,y+11+2*sin(t*PI)],13,2.1,6);
      return '花袄叶脉与扣边压针';
    case 57:
      for(let j=0;j<5;j++){
        const x=474+j*16;
        line('#f7f6ff',[x-5,119,x,154+13*cos(j*2.6),x+7,119],3.6);
      }
      wave(ivory,448,116,111,4,3,5,4);
      snow('#bfdafb',344,183,14);
      return '格巾下的冰棱与霜花';
    case 58:
      snow('#bc2535',251,171,19);
      for(const y of [191,199])curve('#b42125',t=>[284+t*147,y+5*cos(PI*t*10)],3.2,6,45);
      return '冰棍款左雪花和红色锯齿边';
    case 59:
      for(const x of [251,306,360])snow('#fce7d0',x,222,9,4,29);
      lace('#c3362e',t=>[260+144*t,179+7*cos(t*PI*8)],24);
      return '纸杯款罗纹边十字绣';
    case 61:
      for(const [x,y] of [[316,132],[488,132]]){
        for(let i=0;i<6;i++)petal('#ffe0ad',x,y,20*sin(i*tau/6),29*cos(i*tau/6),5,2.65,7);
        oval(ivory,x,y,6,7,2.6,9);
      }
      return '短披肩成对雪花内棱';
    case 62:
      for(const s of sides){
        lace('#a55231',t=>[400+s*(107+48*sin(PI*t)),34+193*t],31,2.4);
        lace('#7c2d20',t=>[400+s*(115+48*sin(PI*t)),38+185*t],29,2.1);
      }
      return '红肠棉衣弧面收口双缉线';
    case 63:{
      const white=floss('#fff7ed');
      for(let i=-2;i<=2;i++){
        const snowAt=(x,y)=>cut.basis(tau*(i/14+.01764*x),.514+.477*(.53+.31*y),.025+.013*sin((.53+.31*y)*PI));
        for(let j=0;j<6;j++){
          const a=j*PI/3,c=cos(a),s=sin(a);
          cord(g,white,t=>snowAt((.86-.29*t)*c+.32*(1-t)*s,(.86-.29*t)*s-.32*(1-t)*c),.0036,5);
          cord(g,white,t=>snowAt((.86-.29*t)*c-.32*(1-t)*s,(.86-.29*t)*s+.32*(1-t)*c),.0036,5);
        }
        cord(g,white,t=>snowAt(.26*cos(tau*t),.26*sin(tau*t)),.0034,14,true);
      }
      return '冰裙腰身六瓣雪晶枝杈';
    }
    case 64:
      for(const s of sides)for(let j=0;j<2;j++)
        curve(j?'#588bc9':'#86bcdf',t=>[400+s*(66+119*t),196+j*22+11*cos(PI*(t*2+.307))],2.65,17,27);
      for(let i=0;i<7;i++)line(gold,[447+16*cos(tau*i/7),89+16*sin(tau*i/7),447+20*cos(tau*i/7),89+20*sin(tau*i/7)],2.7);
      return '球衣海浪暗线和日芒';
    case 65:
      for(const s of sides)for(let i=0;i<3;i++)
        curve('#ffe586',t=>[495+s*(54+9*i)*t,103+(-24+28*i)*t-21*sin(PI*t),31],3,4,14);
      curve('#b7e3ec',t=>[232+183*t,181-36*sin(tau*t)],3.8,25,38);
      return '冲浪棕榈叶骨与浪脊';
    case 66:
      for(let i=0;i<9;i++){
        const a=tau*i/9;
        curve('#82b853',t=>[279+48*t*cos(a),114+38*t*sin(a)-11*sin(PI*t),27+4*sin(PI*t)],2.8,4,12);
      }
      for(const s of sides)line('#ffd570',[472+s*24,171,472+s*24,110,472,81],3.4,32);
      return '海口椰叶与红砖钟楼';
    case 67:
      for(const s of sides){
        curve(cream,t=>{const p=t*8,i=p|0;const path=[[121,160],[145,163],[161,152],[151,133],[143,115],[153,103],[132,105],[122,107],[126,114]];
          const [x,y]=path[i], [xx,yy]=path[Math.min(i+1,8)];return [400+s*(x+(xx-x)*(p-i)),y+(yy-y)*(p-i)];},3.4,4,24);
        line(gold,[400+s*167,136,400+s*144,147,400+s*139,141,400+s*151,117],3.8);
        line(cream,[400+s*140,165,400+s*138,178,400+s*147,184,400+s*153,182],3.2);
        lace(gold,t=>[400+s*(126+25*t),114+43*t],9);
      }
      return '双龙脊鳞和龙爪金线';
    case 69:
      for(let j=-3;j<=3;j++){
        const x=400+j*57;
        lace(j===2?'#f98d72':ivory,t=>[x-17-5*t,163+74*t,22],13);
        lace(j===2?cream:'#ccbf87',t=>[x-16+32*t,233+2*sin(PI*t),21],7);
      }
      return '玉佩裙七幅褶片明线';
    case 70:
      for(const [x,y,w,b] of [[408,179,32,12],[408,197,40,15],[409,222,48,21]]){
        line(cream,[x-w,y-1,x,y+1,x+w,y-1],3.8);
        for(const s of sides)line(gold,[x+s*w*.5,y-b,x+s*w*.72,y-3,x+s*w,y],3.35);
      }
      line(cream,[399,221,400,208,417,208,417,221]);
      return '马背红袍三层金楼门洞';
    case 71:
      for(const s of sides){
        const x=400+s*113;
        lace('#b3874d',t=>[400+s*(19+43*t),92+149*t],24,2.25,29);
        line('#eac594',[x-33,156,x-31,210,x-26,215,x+24,215,x+30,210,x+32,156],3.9,22);
        lace('#fff6de',t=>[x-33+65*t,154+4*sin(PI*t)],13,2.85,23);
        curve('#b88030',t=>[x+16*s*(t-.45),209-59*t,24],2.65);
        for(const u of sides)for(let j=0;j<4;j++)
          petal(u===s?'#dc9d35':'#fac655',x+s*(j*2.5-5),197-j*9,u*11+s*4,-12,3.2,3,24);
        petal('#ecbc56',x+s*6,163,4*s,-16,3.3,3.4,24);
      }
      return '黄粱穗粒双排绣与衣袋滚线';
    case 72:
      for(const [x,y,w] of [[246,164,30],[371,190,33],[486,193,33]]){
        for(const s of sides)line(ivory,[x,y-w,x+s*.52*w,y-.43*w,x+s*w,y,x+s*.51*w,y+w*.53,x,y+w],2.75);
        for(const s of sides)curl(cream,x+s*w*.32,y,-s*9,10,5,2.7);
      }
      return '袍摆三组盘长纹回钩';
    case 73:
      for(const t of [.18,.24,.72,.8])lace(t<.5?'#613824':cream,k=>{
        const u=.16+.68*k,a=2*u-1,b=2*t-1;
        return [394+a*(65-24*t)*sqrt(1-.97*b*b),130+108*(1-t),31+55*sin(PI*t)*(1-a*a)+7*cos(14*PI*u)*t**2];
      },16,2.9);
      return '锦囊褶口与袋底双排缝绣';
    case 74:
      for(const s of sides){
        line(cream,[400+s*14,162,400+s*35,205,400+s*68,224,400+s*172,228],3.4,6);
        for(let j=0;j<4;j++){
          const x=400+s*(64+32*j);
          line(gold,[x,227,x,241,x+s*26,241,x+s*26,229,x+s*8,229,x+s*8,235,x+s*17,235],2.75,5);
        }
      }
      return '龙袍下摆方折回纹';
    case 75:
      line('#965137',[317,134,343,130,368,115,442,115,468,128,491,134]);
      line(cream,[318,135,407,135,490,135],3.65);
      for(const x of [337,361,383,425,447,472])line('#ae4927',[x,139,x,156],3);
      for(const s of sides)curve('#995634',t=>[403+s*33*cos(t*PI/2),207-35*sin(t*PI/2)],3,5,15);
      for(const y of [165,174,186,195])for(const s of sides)line(ivory,[403+s*46,y,403+s*77,y],2.45);
      return '山下城门券拱砖缝与檐柱';
    case 77:
      line(ivory,[222,188,248,169,276,156,299,156,331,169,373,188],3.65);
      line('#eefaff',[222,200,254,176,279,164,301,165,340,181,372,194],3.3);
      curve(ivory,t=>[291+21*cos(PI*t),197-29*sin(PI*t)],3.5,4,19);
      for(const [x,y] of [[235,169],[250,156],[265,145],[280,139],[300,140],[318,146],[336,152],[354,161],[372,170]])line(ivory,[x,y,x+1,y+17],2.95);
      for(const y of [162,176,189,203,219])line('#f4efe1',[485,y-2,502,y-1,523,y+1],3.2);
      return '断桥拱券栏杆与湖畔塔檐';
    case 78:
      for(const s of sides)for(let i=0;i<3;i++)curve('#bde3d4',t=>[400+s*(36+143*t),181+i*17+15*sin(tau*t+1.8)],2.9,6,23);
      fan('#abc365',531,186,54,45,9);
      line('#678141',[530,177,534,198,541,238],3.6);
      return '西湖银杏扇脉和水波';
    case 79:
      line('#89c7de',[382,90,395,92,415,83,431,72,457,90,473,92],3.8);
      for(const [y,w] of [[100,41],[123,50],[152,51],[181,47]]){
        line('#669cca',[428-w,y-4,428-w*.58,y,428,y-1,428+w*.58,y,428+w,y-4],3.2);
        for(let i=-2;i<=2;i++)line(gold,[428+11*i,y+2,428+11*i,y+11],2.7);
      }
      line(cream,[384,57,397,62,410,55,415,40,408,30,398,30],3.7);
      return '月下楼阁檐线与明窗';
    case 80:
      line('#d7e2bf',[233,173,268,126,284,120,311,125,335,115],3.8);
      for(const s of sides)line('#f0f6df',[354,144,354+s*20,171,354+s*9,168,354+s*5,173,354,165],3.3,24);
      lace('#a0b35c',t=>[239+162*t,227-8*sin(PI*t*4)],32,2.55);
      return '山脊积雪和山脚草线';
    case 81:
      for(const [x,y] of [[235,178],[261,177],[295,175],[343,174],[373,173],[398,171]])line('#ffdb80',[x,y,x+2,y+29],3.5);
      line(gold,[211,160,233,158,257,155,371,150,404,153,419,146],3.7);
      line(cream,[222,126,240,134,267,118,340,115,372,127,393,124],3.2);
      line('#f9bf4a',[225,208,292,205,357,203,414,200],3.6);
      for(let j=0;j<10;j++)line(cream,[255+j*10,120,245+j*12,141],2.25);
      return '金顶寺院柱列与金瓦';
    case 82:
      for(const x of [309,494])for(let j=-2;j<=2;j++){
        const a=j*.478,h=30-3*abs(j);
        curve(j%2?'#feec87':'#fbda4b',t=>[x+h*sin(a)*t,227-h*cos(a)*t,24+5*sin(PI*t)],2.31,24,9);
      }
      for(const [x,y,w,h] of [[384,184,11,9],[397,187,9,10],[419,204,10,5],[439,187,9,9]])
        curve('#996044',t=>[x+w*cos(PI*t),y+h*sin(PI*t),32],2.26,32,12);
      lace('#efe7ab',t=>[349+102*t,135+3*sin(PI*t)],13,2.65,22);
      return '奶牛斑纹弧线与两丛金色草叶细脉';
    case 83:
      line('#9ac37a',[240,178,294,158,350,161,403,178,457,179,494,165],3.6);
      line('#b2cf7e',[259,212,314,199,358,208,397,227,448,216,503,211],3.6);
      for(const [x,y] of [[321,221],[398,211],[470,215]])for(const s of sides)petal(cream,x,y,s*11,-11,3,2.6);
      line(ivory,[345,73,393,47,451,74],3.4);
      return '毡房斜顶与羊群草坡';
    case 84:
      line('#b56226',[223,155,267,155,323,149,350,142,331,176,304,191,260,197,226,198],4);
      for(const y of [168,181])line('#efb769',[229,y,266,y,308,y-4,333,y-11],3.2);
      line(ivory,[255,70,304,79,301,110,305,134,256,130],3.6);
      for(const [x,y] of [[453,183],[478,176],[505,166],[550,172]])line(cream,[x-11,y,x-4,y-6,x+8,y-3],3);
      return '木船舷板、风帆与飞鸟';
    case 85:
      for(const u of [.27,.55,.8])lace(u===.55?'#d97657':'#ffb494',v=>[276+47*(2*u-1)*(.58+.39*sin(PI*v)),99+132*v+17*sin(PI*u)**2*(1-v)**4,26+39*sin(PI*u)*sin(PI*v)],21,2.4);
      for(const s of sides)line('#799649',[275,109,275+11*s,96,275+29*s,93],3,54);
      return '桃袋果瓣明线和桃叶脉';
    case 87:
      for(const [x,y,w] of [[355,108,6],[487,118,5],[380,145,4],[417,120,4],[443,143,6]])oval('#f8fdff',x,y,w,w,2.6);
      line('#aed8fb',[239,190,262,180,298,202,341,197,385,184,438,204,490,211,528,203,550,210],3.7);
      line(ivory,[344,134,327,120,301,124,294,159,319,179,349,183,400,166,437,185,473,189,497,172,497,140],3.7);
      return '卷浪飞沫和双重浪花';
    case 88:
      for(let j=0;j<3;j++)curve(j===1?'#fff5d8':'#b2d9c4',t=>[399+t*164,137+33*j+13*sin(tau*t),25],3.5,4,35);
      lace('#c5dfc4',t=>[265+137*t,69+151*t],23,2.3);
      return '三道泉纹贴绳嵌线与襟脚';
    case 89:
      oval(cream,504,82,36,40,3.1,28);
      for(let i=0;i<12;i++)line('#c1eef4',[346+12*i,175,346+12*i,158-20*sin(PI*i/4)**2],2.6,10);
      line('#1974ba',[504,108,504,71,505,58],3.5,29);
      for(const s of sides)line('#2375bc',[504+s*7,106,504+s*14,80,504+s*23,73],3.6,29);
      return '泉标金圈与城楼天际线';
    case 90:
      for(const x of [260,528])for(let i=0;i<8;i++){
        const a=i*tau/8;
        line('#b2d750',[x,x===260?168:192,x+39*cos(a),(x===260?168:192)+16*sin(a)],2.8,8);
      }
      line('#80d4e4',[371,110,375,66,387,47,407,51,414,72,414,113],3.4);
      return '泉边双荷叶放射叶脉';
    case 91:
      for(const [x,y] of [[257,162],[297,176],[349,159]])for(const w of [17,28,39])
        curve(w===28?'#7ab5e3':'#f3f7e7',t=>[x+w*cos(PI*t),y-w*.73*sin(PI*t)],2.85,10,14);
      return '青海波叠浪针绣';
    case 92:
      for(const s of sides){
        const x=400+136*s;
        fan('#c1da68',x,172,42,28,7,8);
        line('#bad557',[x,204,x+3*s,177,x,129],3.6,9);
      }
      for(const [x,y] of [[303,89],[327,138],[466,130],[501,87]])oval(ivory,x,y,5,6,2.7);
      return '柳叶荷塘叶骨与浮珠';
    case 93:
      for(let i=0;i<13;i++){
        const a=tau*i/13;
        line('#caad67',[510,188,510+63*cos(a),188+45*sin(a)],2.75,9);
      }
      oval('#98cfbe',364,172,83,16,2.7);
      oval(ivory,364,172,52,9,2.7);
      return '圆荷叶金丝与泉眼涟漪';
    case 94:
      for(let j=0;j<4;j++)wave(j%2?'#c0e5ed':'#8ebce7',221,175+j*12,202,12,1.2,8,3.4);
      for(const [x,y] of [[574,171],[581,219],[398,105]])oval('#e2fffe',x,y,10,9,2.8);
      return '泉脉层波与浮泡';
    case 95:
      for(const [x,y,w] of [[279,95,37],[279,121,58],[281,146,58],[282,168,64]])
        line('#f8cf98',[x-w,y-5,x-w*.77,y+1,x,y,x+w*.8,y-3,x+w,y-10],3.45);
      for(const x of [235,247,265,298,317,333])line('#ffd49b',[x,173,x+1,199],3.2);
      line('#9f5936',[523,178,537,163,533,144,538,111],4);
      line(cream,[450,203,471,188,483,196,503,178,522,192,542,178,561,195,573,205],3.4);
      return '鱼坠夹衣飞檐、松干和叠山';
    case 96:
      line('#5ad0d1',[451,170,492,181,456,197,414,205,442,214,506,228,519,242],3.8);
      for(const y of [144,161,181,200,220])line('#efe1c8',[226,y,277,y+1,326,y,383,y-2],3.25);
      for(let j=0;j<4;j++)for(let k=0;k<4;k++){
        const x=237+j*41+19*(k%2);line('#766756',[x,144+k*19,x+2,158+k*19],2.9);
      }
      return '三泉城墙错缝与青溪';
    case 97:
      line('#263c3e',[294,147,314,147,339,137,393,136,448,137,477,145,496,144],3.7);
      line('#80a6a1',[301,149,384,147,455,148,493,148],3.55);
      for(const x of [307,322,340,352,370,385,406,427,444,461,479])line('#ba381f',[x,153,x+1,181],3.7);
      line('#ffdcc0',[303,165,369,162,401,162,482,164],3.2);
      for(const y of [187,196,207])line(ivory,[274,y,363,y+1,401,y+2,526,y-1],2.8);
      return '书院青瓦、朱柱与台阶';
    case 98:
      line('#b2622f',[240,102,263,85,286,69,301,53,313,78,324,100],3.8);
      line('#783d21',[511,120,507,100,510,89,504,69],4.2);
      for(const [x,y] of [[491,103],[532,103],[480,77],[534,77],[505,60]])fan('#689149',x,y+7,18,16,5);
      for(const s of sides)curve(cream,t=>[395+s*39*t,199+34*(1-sqrt(1-t*t))],3.5);
      return '山寺披肩松针、山脊与如意纹';
    case 99:
      for(const [x,y,w] of [[242,137,26],[523,209,22]]){
        for(let i=-2;i<=2;i++)petal(i%2?'#ee8394':'#fcacc1',x,y,i*w*.59,-w*(1.54-.3*abs(i)),6.8,3.15);
        line('#438455',[x,y,x-2,y+16,x+2,y+31]);
      }
      return '济南章两侧粉荷分瓣';
    case 100:
      for(let i=0;i<9;i++)curve('#efaa76',t=>{
        const a=PI*(i+.49)/9;
        return [400+(50+18*t)*cos(a),176-(37+17*t)*sin(a),38];
      },3.15,4,7);
      for(const y of [89,96])lace('#ae663b',u=>[299+202*u,y+4*sin(PI*u),23],29,2.45);
      return '馕坑炉砖高光与围裙缝线';
    case 101:
      for(const s of sides){
        line(gold,[400+s*18,68,400+s*37,108,400+s*87,119,400+s*154,115],3.65);
        for(const [u,y,w] of [[46,76,13],[92,78,15],[128,89,14],[72,32,16]])curl('#f8cc75',400+s*u,y,w*s,w*.8);
      }
      return '紫锦短袄双面金钩卷草';
    case 102:
      for(const s of sides){
        for(let j=0;j<3;j++)curl('#f6c95b',400+s*(41+33*j),48-21*j,-s*15,13,7,3.4);
        line(gold,[400+s*67,204,400+s*79,226,400+s*122,218,400+s*143,222,400+s*168,218],3.9);
      }
      return '绸带琴交领金线与回钩';
    case 103:
      for(const s of sides){
        line('#f2ae37',[398,116,398+s*43,180,398,227],3.45);
        line('#fed47a',[398+s*53,77,398+s*87,107,398+s*130,115,398+s*168,108],3.45);
        for(let j=0;j<3;j++)petal('#ffce6d',398+s*141,83,s*(-24+22*j),-22-6*(j%2),5,3.25);
      }
      return '红宝石披肩枝花与裙心石榴纹';
    case 104:
      for(const x of [251,533]){
        for(const s of sides){
          line('#ffc043',[x,44,x+s*31,106,x,156],3.9);
          line('#ec5d40',[x,65,x+s*15,104,x,136],2.85);
          for(let j=0;j<4;j++)line(cream,[x+s*(24+j*4),90+j*6,x+s*(27+j*4),100+j*6],2.2);
        }
      }
      return '蓝袍双菱火焰纹与抽丝';
    case 105:
      for(const s of sides){
        curve('#f7d8a0',t=>[400+s*(35+139*t),113+24*sin(PI*.56*t),12],3.5,4,20);
        for(const [u,y,dx,dy] of [[84,67,-19,-23],[105,99,-16,-8],[127,99,3,-17],[92,75,21,-17]])
          line('#a26032',[400+s*u,y,400+s*(u+dx),y+dy],2.75,23);
      }
      return '蓝绒短袄卷草绣叶暗脉与弧边';
    case 106:
      for(const s of sides){
        line('#ffe2a8',[400+s*93,83,400+s*116,111,400+s*106,145,400+s*119,183,400+s*151,190],3.65);
        curl('#eabc7e',400+s*130,149,s*23,19,6,3.75);
        for(let i=-1;i<=1;i++)petal('#fac782',400+s*120,121,s*(17+i*10),-33+i*15,6,3.2);
      }
      return '蓝琴衣襟两侧缠枝花绣';
    case 107:
      for(const s of sides){
        line('#ffdd99',[400+s*108,114,400+s*86,91,400+s*114,66,400+s*95,38],3.9);
        for(let i=0;i<3;i++)petal(ivory,400+s*101,65+i*20,s*(22+i*4),-25+i*7,6,3.05);
        line(cream,[400+s*63,42,400+s*68,110,400+s*98,119,400+s*156,117],3);
      }
      return '红褐双辫袄三叶枝花与双滚边';
    case 108:
      for(const [x,w] of [[273,48],[522,42]]){
        for(const s of sides){
          line(cream,[x,28,x+s*w,116,x,209],3.4);
          line('#f06843',[x,76,x+s*.37*w,115,x,151],3.7);
          lace(ivory,t=>[x+s*(55-5*cos(PI*t)),30+185*t],26,2.3);
        }
      }
      return '棕袍织锦夹片双层菱花';
    case 109:
      for(const s of sides){
        line(cream,[400+s*72,18,400+s*73,92,400+s*89,122,400+s*156,125],3.6);
        curl('#f9cb95',400+s*130,93,-s*21,15,5,3.4);
        for(let j=-1;j<=1;j++)petal(ivory,400+s*111,87,s*j*20,-42+11*abs(j),8,3);
      }
      return '彩结褶裙上衣卷须与花叶';
    case 110:
      for(const s of sides){
        line(gold,[400+s*82,17,400+s*53,54,400+s*51,147,400+s*69,212,400+s*132,232],3.7);
        for(let i=0;i<5;i++)curl('#ffcb64',400+s*(65+2*abs(i-2)),65+i*28,11*s,10,4,3);
      }
      return '花帽马甲金色连环绣';
    case 111:
      for(const x of [266,331]){
        line(blue,[x,48,x-38,105,x-26,110,x+14,52,x,48],3.3);
        lace('#e2e5ce',t=>[x+10*t-30,47+65*t],10,2.3);
      }
      for(const y of [126,148])lace('#ebf8ef',t=>[215+135*t,y+2*sin(PI*t)],25,2.45);
      return '蓝绿短夹克斜袋唇与下缘双缉线';
    case 112:
      for(const x of [222,460]){
        line('#aad212',[x,61,x+26,42,x+67,82,x+98,49,x+117,63],4.1);
        line('#4a62d9',[x,83,x+26,65,x+67,107,x+98,73,x+116,86],3.7);
        for(let j=0;j<6;j++)line('#d1fb62',[x+32+j*6,41+j*6,x+34+j*6,54+j*6],2.4);
      }
      return '相机夹克蓝绿锯齿纹织线';
    case 113:
      for(const s of sides){
        line('#facf85',[400+s*42,133,400+s*64,182,400+s*100,202,400+s*153,176],3.65);
        for(const [u,y] of [[59,151],[92,190],[126,173],[147,151]])for(const d of sides)
          petal(d===1?'#87cacc':'#f3d79d',400+s*u,y,s*d*12,-15,3.8,2.8);
      }
      return '石榴花帽红裙缠枝双色叶芽';
    case 114:
      for(const s of sides){
        line('#eff3c8',[399+s*5,83,399+s*39,93,399+s*55,120,399+s*54,204,399+s*8,204,399+s*5,83],3.4);
        for(const y of [119,176])for(let j=0;j<4;j++){
          const a=tau*j/4;
          petal('#e0ba68',399+s*30,y,13*cos(a),14*sin(a),3.9,2.8);
        }
        for(const y of [148,169,194])line('#90522e',[399+s*86,y,399+s*139,y+1,399+s*172,y+2],3.1);
      }
      return '古城门扇铜花与城墙砖线';
    case 115:
      for(const s of sides){
        curve('#dbb16e',t=>[400+s*(33+48*t**3),87+149*t],3.3,7,23);
        line('#edcf91',[400+s*10,68,400+s*71,44,400+s*141,19],3.45);
        lace('#a69281',t=>[400+s*(46+42*t**3),84+142*t],25,2.4);
      }
      return '头巾琴装金色滚绳与弯襟细缝';
    case 116:
      for(let i=0;i<8;i++){
        const a=tau*i/8;
        curve('#fb8164',t=>[516+(9+18*t)*cos(a),168+(9+18*t)*sin(a),101-8*t**2],3.1,4,9);
      }
      lace(cream,t=>[457+116*t,141+7*t,74+7*sin(PI*t)],20,2.2);
      for(const j of [0,1])line('#f6c954',[225,121+j*35,239,144+j*35,262,110+j*35,296,139+j*35,323,116+j*35],3.3);
      return '围巾挎包红花蕊与彩锦折线';
    case 117:{
      const cream=floss('#fff1c8'),green=floss('#b3c08b');
      for(let j=0;j<5;j++){
        const u=.016+.027*j,v=.57-.0735*j;
        cord(g,cream,t=>cut.pos(u+.008*cos(tau*t),v+.096*sin(tau*t),.016),.0034,18,true);
        for(const s of sides)cord(g,green,t=>cut.pos(u+.008*t,v-.092*t+s*.035*sin(PI*t),.008),.003,10);
      }
      cord(g,green,t=>cut.pos(.009+.125*t,.588-.343*t,.007),.0034,33);
      return '蒸笼披肩白菊轮廓与绿萼连枝';
    }
    case 118:
      curl('#ffce58',252,143,22,18,6,4.2);
      for(const [x,y,w] of [[524,132,127],[409,159,89]])for(const v of [.31,.79])
        curve('#fcdb9c',t=>[x+(.89*t-.445)*w,y+(v-.5)*w*.627,59+16*sin(PI*(.055+.89*t))+4*sin(PI*v)],2.7,4,22);
      return '双相机套嵌线和水手卷纹';
    case 119:
      for(const y of [191,207,222])line(y===207?'#a1e8ff':ivory,[410,y,427,y+8,447,y,460,y-19,476,y-18,478,y-7,503,y+4,535,y-16,548,y-9,558,y],3.5);
      line('#ffffff',[443,121,467,105,490,106,506,120,521,99,547,93,565,93],3.75);
      return '观鸟服海鸥掠翼与白浪';
    case 120:
      for(const x of [279,519]){
        line('#ffcf5c',[x,176,x,229],4);
        line('#fbd572',[x-22,197,x+22,197],3.6);
        line(cream,[x-22,212,x,230,x+22,212],4.1);
        for(const s of sides)line(cream,[x+13*s,211,x+24*s,209,x+24*s,219],3.4);
        oval(cream,x,172,6,6,3.6);
      }
      return '羽翼水手服双金锚与锚环';
    case 121:
      line('#da6423',[216,105,234,108,274,104,286,100],4);
      line('#e97627',[217,129,236,135,287,131,303,125],4.4);
      for(const x of [233,245,268,281])line(cream,[x,139,x+8,161],3.4);
      line('#bee3f0',[300,140,343,128,366,136,393,118,415,131,439,117],3.6);
      for(const [x,y] of [[337,161],[370,167],[417,169],[313,183],[386,178],[354,189]])line(ivory,[x,y,x+22,y-1],2.6);
      return '滇池亭檐、山影与水光';
    case 122:
      for(let i=0;i<12;i++){
        const u=(i+.495)/12;
        curve('#fed397',v=>[526+158*(u-.5)*(1-.21*v**3),159+77*v+9*sin(PI*u),78+39*sin(u*PI)+11*sin(v*PI)+8*cos(5*v*PI+PI*i)],2.75,4,19);
      }
      return '山茶花竹篮挑压编织经线';
    case 123:
      for(const y of [130,181,233])for(let i=0;i<5;i++){
        const a=tau*i/5-PI/2;
        petal('#642f28',378,y,19*cos(a),20*sin(a),5.2,3.4);
      }
      for(const x of [332,424])lace('#ecc684',t=>[x,105+140*t],20,2.55);
      return '藏裙条纹围腰三枚五瓣花';
    case 124:
      for(let i=1;i<7;i++){
        const t=i/7;
        curve(i%2?ivory:'#d7962d',u=>[401+(u-.5)*(249+50*t),123+112*t+10*cos((u-.5)*PI)-4*t*cos(2*PI*u),24+2.2*cos(32*u*PI)+5*cos(5*PI*u)*sin(PI*t)],2.8,4,56);
      }
      return '转经筒彩腰布六道夹线';
    case 125:
      for(const [x,y,w,a] of [[335,57,35,.35],[274,119,38,.252],[256,181,36,.195]])for(const s of sides)
        curve('#f6c78d',t=>[x+s*w*.94*t,y+s*a*w*t+4*sin(PI*t),40],2.9,4,12);
      for(const s of sides)line(cream,[400+s*27,75,400+s*51,56,400+s*76,55,400+s*60,67,400+s*46,64],3);
      return '戏曲靠旗白布扣金芯与领下云纹';
    case 126:
      oval('#b96623',501,140,35,30,3.15,13);
      for(let i=0;i<12;i++){
        const a=tau*i/12;
        line('#b87833',[501+45*cos(a-.08),140+39*sin(a-.08),501+52*cos(a),140+45*sin(a),501+52*cos(a+.12),140+45*sin(a+.12)],3.4,14);
      }
      oval(cream,501,140,8,7,4,16);
      return '水车桨片、内轮和轮毂';
    case 127:
      for(let j=-2;j<=2;j++)petal('#e6b762',458,239,17*j,-32+8*abs(j),6.8,3.35);
      curve(cream,t=>[399+78*cos(PI*t),84+84*sin(PI*t)],3.55,7,36);
      for(let i=0;i<12;i++)oval('#af9478',399+49*cos(PI*i/11),77-46*sin(PI*i/11),5,5,2.3);
      return '大佛莲瓣、螺髻与弧形金边';
    case 128:
      stamens('#ffb1a9',290,45,61,9);
      for(const [x,y] of [[234,186],[283,200],[400,205],[523,198],[570,185]])oval(cream,x,y,5,5,3.5);
      line('#9f5939',[466,42,483,51,565,53,575,45],3.9);
      curve(ivory,t=>[522+39*cos(PI*t),105-25*sin(PI*t)],3.4,5,18);
      return '丽江粉色冠花、裙边小蕊与石拱';
    case 129:
      stamens('#ff8995',255,65,59,8);
      stamens('#fc7c85',516,64,68,8);
      for(const x of [251,395,535])oval('#f9cc4f',x,157,6,6,3.1,6);
      return '丽江彩穗裙对襟粉花及腰带花芯';
    case 130:
      stamens('#ffa5b6',531,62,59,7);
      stamens('#fb9c98',266,151,66,8);
      line('#bfa65f',[234,39,255,53,269,76,295,57,319,52],3.5);
      for(const [x,y] of [[236,39],[274,47],[312,75]])petal('#ffdc68',x,y+6,-11,-12,4.8,2.9);
      return '丽江花辫开衫与绣包桃花';
    case 131:
      for(const x of [278,515]){
        line('#85b66b',[x,101,x-3,59,x,20],3.5,7);
        for(const s of sides)for(let j=0;j<3;j++)petal(j%2?'#53d2ce':'#ffd051',x,44+24*j,28*s,-21+3*j,5.6,3.25,7);
      }
      return '百花彩辫袄胸前对称枝花';
    case 132:
      stamens('#ffc0a4',263,156,67,7);
      stamens('#ffe3b4',316,203,52,7);
      line('#976042',[462,114,478,116,501,102,519,117,558,117],3.3);
      line('#a15c48',[450,137,464,142,513,142,546,128,578,149],3.4);
      curve('#ffdfb7',t=>[409+126*t,189-22*sin(PI*t)],3.6,6,24);
      return '粉裙双朵山茶与古桥重檐';
    case 133:
      for(const s of sides){
        line(ivory,[400+s*78,225,400+s*179,219],3.75);
        line('#eab361',[400+s*80,179,400+s*137,176,400+s*174,175],3.6);
        wave(ivory,400+s*89,198,s*90,11,1.7,5,3.55);
        curl('#f5d694',400+s*98,200,11*s,9,6,3.3);
      }
      return '尧文化袍摆连云回线';
    case 134:
      for(let j=0;j<4;j++)curve('#ffe196',t=>[401+(45-j*7)*cos(PI*t),114-(27-j*5)*sin(PI*t)],3.1,6,16);
      line('#fff5d7',[313,122,343,144,401,150,455,144,491,124],4.2);
      line('#f7bc9d',[321,135,354,168,401,179,450,167,483,133],3.7);
      for(const s of sides)petal('#a8bd5e',400+s*107,189,22*s,-35,7.4,3.4);
      return '螺蛳粉米线绣弧和瓷碗口沿';
    case 135:
      for(const s of sides)for(const v of [.34,.62,.79])
        curve(v===.62?'#c0946d':'#ecc297',u=>[400+s*132+u*80-40,156+v*72+s*9*(u-.5),27+14*sin(u*PI)*sin(v*PI)],3.15,4,18);
      for(const s of sides)lace('#ac7548',u=>[400+s*132+u*80-40,158+s*9*(u-.5),53],14,2.7);
      return '格纹风衣袋盖压线与双袋斜纹';
    case 136:
      for(const s of sides)for(const u of [.094,.21,.33]){
        curve(u===.21?'#f49db3':'#f8cfaf',t=>[400+s*(37+136*t-9*cos(PI*u)**2*t),45+u*(55+67*t)+18*sin(t*PI)-15*t,
          40+38*sin(PI*u)+18*sin(PI*t)+10*sin(3*PI*u)],3.45,4,26);
      }
      return '牡丹花神粉披帛金粉并绣';
    case 137:
      for(const v of [.16,.82,.87])curve(v<.8?'#b26d2a':'#f9d396',u=>[400+(u-.5)*(268+23*v),106+113*v+13*sin(PI*u)+4*cos(4*u)*v,
        50+15*sin(PI*u)+12*sin(3*PI*u+3*v)*sin(PI*v)+12*sin(18*u+5*v)*sin(PI*v)],3.4,4,42);
      for(const u of [.31,.69])lace('#fff0ce',v=>[400+(u-.5)*(268+23*v),106+113*v+13*sin(PI*u)+4*cos(4*u)*v,
        50+15*sin(PI*u)+12*sin(3*PI*u+3*v)*sin(PI*v)+12*sin(18*u+5*v)*sin(PI*v)],17,2.45);
      return '水席金缎围裙斜裁分袋与包口';
    case 138:
      for(const s of sides){
        line('#cb9445',[400+s*72,58,400+s*92,85,400+s*84,105,400+s*73,135],3.35,32);
        for(let k=0;k<3;k++){
          const x=400+s*(76+28*(k%2)),y=57+31*k;
          line('#955725',[x,y,x-s*12,y+10,x-s*21,y+22],2.95,44);
          line('#fbd279',[x,y,x+s*3,y+18],3.4,44);
        }
      }
      return '三彩绿襟金叶勾脉和橙釉连枝';
    case 139:
      for(const [x,w,y] of [[233,8,65+61],[257,8,141],[286,13,101],[319,10,127],[353,12,81]]){
        line('#e4ebf8',[x-w,172,x-w,y,x+w,y,x+w,172],3.1);
        line(ivory,[x-w,y,x,y-17,x+w,y],3.25);
        line('#bdd8f8',[x,y+10,x,162],2.85);
      }
      line('#f4f8fa',[217,174,284,174,376,172],3.4);
      return '牛仔背带白线楼群与尖顶';
    case 141:
      for(const [x,y,r] of [[288,102,21],[290,179,14],[508,103,27],[525,172,15]]){
        for(let i=0;i<5;i++){
          const a=tau*i/5;
          line(i%2?'#a2a3cd':'#fff7df',[x,y,x+r*sin(a),y-r*cos(a)],3.45,8);
        }
      }
      return '漠河羽绒服星光双色放射绣';
    case 142:
      stamens('#ffb88c',339,97,67,9);
      stamens('#ffc899',541,83,49,8);
      for(const w of [19,32])curve('#fca169',t=>{
        const a=tau*t,r=w*(.91+.11*cos(6*a));return [451+r*cos(a),135+.92*r*sin(a)];
      },3.25,5,38,true);
      oval('#f9cf60',451,135,6,6,3.35);
      return '雪乡花袄牡丹双卷瓣与花蕊';
    case 143:
      stamens('#9488ab',396,219,42,10);
      stamens('#ada1b1',253,202,35,10);
      for(let i=0;i<7;i++){
        const a=tau*i/7;petal(i%2?'#faf0db':'#ada8bd',555,195,28*sin(a),23*cos(a),5.9,3.1,5);
      }
      return '铁锅炖裙摆蓝白印花瓣绣';
    case 144:
      for(const [y,l,r,h] of [[93,272,427,32],[126,261,445,18],[160,250,464,16]]){
        line(gold,[l,y-7,l+11,y-2,353,y-1,r-14,y-3,r,y-9],3.5);
        for(let i=0;i<8;i++){
          const x=l+22+(r-l-44)*i/7;
          line('#f7d88a',[x,y-4,x+(349-x)*.19,y-h+5],2.65);
        }
      }
      for(const x of [274,287,314,331,369,383,404,422,442])line('#ffda84',[x,166,x+1,184],3.05);
      line(cream,[250,190,343,187,460,186],3.2);
      return '滕王阁三重檐脊、金瓦与立柱';
    case 145:
      oval('#2e517e',312,159,47,47,3.7,11);
      for(let i=0;i<5;i++){
        const a=tau*i/5;
        line('#45638d',[502+21*sin(a-.5),155-21*cos(a-.5),502+43*sin(a),155-43*cos(a),502+21*sin(a+.5),155-21*cos(a+.5)],3.5,12);
      }
      for(const x of [255,402,533])for(const w of [23,36])curve('#fff1d2',t=>[x+w*cos(PI*t),242-w*.74*sin(PI*t)],2.85,5,16);
      return '蓝印花布圆章、星章与海浪';
    case 146:
      for(const [x,y,w,c] of [[401,142,46,gold],[334,189,37,'#70adbd']]){
        for(const s of sides)line(c,[x,y-23,x+s*21,y-10,x+s*w,y,x+19*s,y+14,x,y+23],3.5);
        curl(c,x,y,16,10,6,3.45);
      }
      return '马头琴衣襟蓝金如意云头';
    case 147:
      for(const j of [0,1])for(let i=-3;i<=3;i++){
        const x=400+i*26,y=188-j*10;
        line(j?'#e9af3d':'#fadd80',[x-13,y,x,y+8,x+13,y],3.1,8);
      }
      for(const y of [214,230])line('#ffd56b',[307,y,402,y+1,499,y],3.3);
      return '蓝袍腰下金色连菱和下摆滚绳';
    case 148:
      for(let j=0;j<8;j++){
        const x=302+j*33;
        line(gold,[x-15,221,x-9,214,x,221,x+8,228,x+16,221],3.2,10);
        oval('#f7d886',x,221,5,5,2.5,12);
      }
      return '茶碗蓝袍绲边卷草嵌珠线';
    case 149:
      for(const s of sides){
        curl('#ecf0dd',400+s*118,139,22*s,16,8,3.55);
        line('#adcfea',[400+s*76,166,400+s*92,147,400+s*125,149,400+s*144,157],3.5,8);
        for(const r of [21,32])curve('#aae0ee',t=>[400+s*111+r*cos(PI*t),207-r*sin(PI*t)],2.85,12,20);
      }
      return '青花茶盏浪尖回旋与水纹暗线';
    case 150:
      for(const [x,y] of [[481,166],[492,149],[507,134],[531,107],[550,134],[562,154]])line('#f6d171',[x,174,x,y,x+6,y,x+6,174],3.3);
      line('#98e9a5',[251,183,255,151,242,124,236,87],3.8);
      for(let i=-2;i<=2;i++)line('#a4da95',[257,101,257+10*i,84+6*abs(i)],3.1);
      for(const x of [271,326,483,531,576])oval(cream,x,203,6,6,3.1);
      return '纽约天际线、冠芒和五线谱音符';
    case 151:{
      const light=floss('#b6e7ca'),dark=floss('#5fb799');
      for(let i=0;i<4;i++)for(const t of [.09,.22])cord(g,t<.2?light:dark,u=>{
        const a=(u-.5)*1.91;
        const v=.091+.139*i+.147*t+.254*Math.sign(a)*abs(sin(a))**1.23+.062*cos(3*a-.65)+.15*sin(a)**2;
        return cut.basis(a,Math.min(.994,max(.015,v)),.029+.011*i+.024*sin(PI*t));
      },.00335,41);
      return '自由女神单肩垂褶双绳绲边';
    }
    case 152:{
      const mat=floss('#f3d498');
      for(const k of [0,1,2,3,19,20,21,22])for(let j=0;j<4;j++)cord(g,mat,u=>{
        const x=(k+.5+(u-.5)*.977)/23+.005*(j%2),t=.176;
        return cut.pos(x,.057+j*.197+.259*t+.084*cos(PI*u)**2*(1-t),.027+.003*j+.009*sin(PI*u)+.018*(1-t));
      },.00295,9);
      return '龙鳞披肩四层鳞片内缘金线';
    }
    case 153:
      for(const x of [302,402,500]){
        line('#5f7425',[x,205,x,168,x-2,143],3.95);
        for(let j=0;j<3;j++)for(const s of sides)petal(j===1?'#8caa36':'#668225',x,171+j*18,s*(23+j*7),-25+j*7,6.2,3.3);
      }
      return '采茶围腰三枝舒展新叶';
    case 154:
      leaf('#789132',396,220,0,-67,13);
      for(const s of sides)leaf('#779134',396,219,s*55,-42,13);
      lace('#cf904c',t=>[313+173*t,226+1.5*sin(PI*t)],23,2.45);
      return '茶山前袋三叶明脉与兜底缝';
    case 155:
      line('#b7c369',[404,184,406,156,408,131],3.4);
      for(const [x,y] of [[406,164],[410,187]])petal('#b6ce6d',x,y,x===406?-39:41,x===406?-34:-43,8,3.5);
      line('#a9b170',[347,204,410,184,483,161,531,158,571,171],3.9);
      line('#f4d2a4',[508,135,525,126,541,117,561,120,578,121],3.6);
      line('#f6d099',[510,138,543,139,581,143],3.8);
      for(const [x,y] of [[518,165],[535,153],[551,166],[568,154],[582,168]])line('#e4b07b',[x,141,x-7,y],3.2);
      return '茶树新梢与坡上小亭';
    case 156:
      stamens('#ffc295',305,64,72,10);
      stamens('#ffbf96',527,103,54,9);
      for(const [x,y] of [[269,156],[293,160],[312,162]])petal('#d7b94a',x,y,9,-15,5,3.1);
      return '红袄橘粉牡丹花丝与金叶';
    case 157:
      for(const [x,y] of [[256,146],[282,183]]){
        line('#f4c270',[x,y,x+28,y-30,x+60,y-46],3.7);
        for(const s of sides)for(let i=0;i<4;i++)line('#ffe296',[x+8+i*10,y-10-i*9,x+17+i*10+s*10,y-17-i*9+s*12],2.85);
      }
      line('#f6eddf',[479,79,492,91,473,117,481,138,514,160],3.85);
      for(let i=0;i<4;i++)line(ivory,[489+i*12,126,502+i*13,147,532+i*11,172],3.4);
      line('#34292a',[444,58,479,63,490,62],3.75);
      return '仙鹤翎羽、长喙与双穗麦芒';
    case 158:
      for(const s of sides)for(const u of [.1,.54])
        curve(u<.2?'#54608a':'#263c6a',t=>[400+s*(34+23*t+(1-.671*t)*(u*88+24*sin(t*PI))),-4+125*t+21*sin(PI*u),39+13*sin(PI*u)+11*cos(PI*t)],3.35,4,19);
      for(const u of [.18,.82])lace('#e44339',t=>[400+(u-.5)*(32+61*t),45+t*137+26*t**6*(1-abs(2*u-1)),40+16*sin(u*PI)],22);
      return '西装驳领嵌线与红领带针脚';
    case 159:
      for(const s of sides){
        const x=s<0?282:519;
        for(const d of sides)curve('#a19254',t=>[x+s*(10-21*t)+10*d,84+90*t,25],3.5,4,16);
        for(const y of [62,190])lace('#8b854a',t=>[400+s*(30+138*t),y+4*sin(PI*t)],22,2.45,7);
      }
      return '绿衣绗缝横线与斜袋袢';
    case 160:
      for(const s of sides){
        const x=400+s*13;
        line('#f7a24c',[x,72,x+s*56,72,x+s*56,101,x+s*22,101,x+s*22,91,x+s*42,91],3.95);
        line('#e2964c',[x,76,x,123,x+s*51,123,x+s*51,111,x+s*20,111],3.45);
        line(cream,[400,55,400+s*90,56,400+s*93,132,400,132],3.55);
        for(const y of [46,98,143])line('#875331',[400+s*108,y,400+s*174,y],3.25);
      }
      return '秦俑方绣片双回纹与格线';
    case 161:
      for(const s of sides)line('#ff9874',[512+s*10,103,512+s*12,136,512+s*16,174],3.25,15);
      for(const y of [114,148])oval('#ffcf60',512,y+6,6,9,2.85,18);
      for(let j=0;j<3;j++)curve('#99d1ee',t=>[512+(t-.5)*89,179+17*j-5*cos(tau*3.5*t+.42),16],2.6,4,49);
      for(const [x,y,w] of [[465,91,12],[483,66,8],[541,65,11],[550,107,8]])for(const s of sides)
        curve('#6394cd',t=>[x+s*w*t,y-21*t+14*t*t,9+2*sin(PI*t)],2.3,4,7);
      return '青岛水手装红灯塔、飞鸥和蓝浪';
    case 162:
      line(ivory,[305,168,306,138,329,138,336,168],3.45);
      line(ivory,[301,124,317,111,333,123,302,124],3.35);
      line(ivory,[299,134,337,133],3.2);
      for(const x of [307,316,327])line(ivory,[x,125,x,133],3);
      oval(ivory,319,150,4,4,2.85);
      curve('#f7f5df',t=>[279+230*t,171-5*sin(PI*t)+1.85*cos(tau*11*t)],2.75,5,76);
      return '青岛背带裤白灯塔与波线';
    case 163:
      line('#e83228',[267,151,292,143,306,129,327,140,361,148],4.35);
      line('#ed3926',[264,173,298,165,343,165,372,171],4.9);
      line('#e42121',[283,202,355,196],4.3);
      for(const x of [283,296,336,354])line('#ce211c',[x,175,x+2,198],3.45);
      for(const x of [288,299,315,333,346])line('#e72a23',[x,151,x+1,165],3.45);
      return '青岛红亭顶脊与双层列柱';
    case 164:
      for(const s of sides)for(let i=0;i<7;i++){
        const u=(i+.5)/7,phi=(u-.5)*2;
        curve(i%2?'#f2d8d7':'#efe3cc',t=>[400+s*89+62*phi*(1-t*.63),39+46*t+23*phi*phi*(1-t),31+18*sin(PI*u)+7*cos(14*PI*u)],2.95,4,10);
      }
      return '双贝壳内七道扇骨与珠光线';
    case 165:{
      // The original wave image covers 71.4 percent of this shirt chart.
      const sea=(c,p,r)=>line(c,p.map((v,i)=>i%2?v/.714:v),r,5);
      sea('#77bddc',[218,132,245,123,275,105,300,100,285,119,287,135],3.6);
      sea('#78cadd',[320,114,317,126,326,135,359,141,397,145,435,144,467,134,489,131],3.45);
      sea('#f2ffff',[221,148,246,138,269,135,311,152,368,155,424,171,463,163,495,153,521,154,561,165,577,157],4.2);
      sea('#cceafa',[225,171,255,181,273,181,327,167,368,180,397,187,457,177,484,165,532,171,562,182],3.6);
      return '赶海短衫浪脊与浪沫';
    }
    case 166:
      stamens('#ffa65e',400,53,61,8);
      line(cream,[349,130,340,100,323,65],3.25);
      for(let i=0;i<3;i++){
        const x=337+5*i,y=95+16*i;
        line(cream,[x-19,y-12,x,y,x+13,y-18],2.9);
      }
      line('#edc449',[400,129,422,95,465,77,505,61,512,27],3.25);
      petal('#ffe290',459,131,23,-37,9,3.1);
      petal('#ffe290',489,89,42,-9,7,3.1);
      return '泉州红花石榴叶金丝细脉';
    case 167:
      stamens('#e6b87b',273,176,42,6);
      stamens('#e6b87b',536,176,38,6);
      stamens('#fcf1cc',400,90,36,7);
      for(const s of sides){
        const x=400+s*128;
        line(cream,[x,161,x-6*s,133,x-8*s,106],3.3);
        for(const d of sides)for(let i=0;i<2;i++)line('#eac88e',[x-4*s,132+i*18,x+d*13,121+i*18],3);
      }
      return '雾蓝云肩双侧花穗与叶梗';
    case 168:
      for(const s of sides){
        curve('#b7af9e',t=>[275+125*(1-t)**2.3+s*6,-26+165*t,26],2.9,4,27);
        lace('#f3e0c9',t=>[275+125*(1-t)**2.3+s*14,-26+165*t,9],24,2.3);
      }
      return '银链蓝衫斜襟银线双绲条';
    case 169:
      for(const t of [.287,.513,.767]){
        const x=275+125*(1-t)**2.3,y=-26+156*t;
        for(const s of sides)oval('#b5c5db',x+16*s,y+4*s*t,10.6,10.6,3.1,40);
      }
      for(const s of sides)curve('#aac0e9',t=>[275+125*(1-t)**2.3+s*20,-26+156*t,7],2.8,4,27);
      return '蓝衫斗笠款双排银扣嵌圈';
    case 170:
      for(const s of sides)for(const v of [.103,.27,.5,.71,.89])curve(v===.5?'#ae6326':'#ffe5a4',u=>
        [400+s*(8+114*u-9*cos(PI*v)**4),84+(v-.5)*(27+72*u)+8*sin(PI*u),68+32*sin(PI*u)+9*sin(5*v*PI)+14*u],3.35,4,20);
      return '织金折扇结五道折光缎线';
    case 171:
      line('#544525',[280,146,276,115,272,95],4.2);
      for(let i=0;i<9;i++){
        const a=tau*i/9;
        curve(i%2?'#405428':'#86ac51',t=>[272+49*t*cos(a),96+26*t*sin(a)-10*sin(PI*t)],3.35,4,14);
      }
      for(const x of [410,453])for(let i=0;i<5;i++)line('#e55c2b',[x,223,x+18*sin(i*tau/5),223-19*cos(i*tau/5)],3.45);
      return '棕榈叶冠与滩头红海星';
    case 172:
      for(const i of [0,1,2,3,4,5,6,7,8,9]){
        const t=(i+.5)/10;
        curve('#f8d59b',u=>[239+178*t,174-84*t*t+32*u,46],3.2,4,9);
      }
      for(const i of [0,1,2,3,4]){
        const a=tau*i/5;
        petal('#ff9b58',442,228,21*sin(a),-22*cos(a),4,3.4,7);
      }
      wave(ivory,254,220,137,4,2.25,9,3.25);
      return '橘色穗带金芯与五臂海星';
    case 173:
      for(const s of sides)for(let j=0;j<3;j++){
        const x=400+s*(50+50*j);
        for(const sign of sides)line('#ffdc75',[x-17,94,x,94+17*sign,x+17,94],3.25,25);
      }
      oval('#f4cc8c',396,170,65,29,3.45,8);
      line('#d9983b',[379,170,394,151,405,168,416,172],3.45);
      return '厦门塔景圆章与菱格内金线';
    case 174:
      line('#b0c968',[258,114,287,92,311,89,342,76,376,82,428,67,480,96,512,104],3.6);
      line(cream,[294,116,342,91,372,102,418,84,451,90,497,111],3.5);
      line('#ffe2bf',[414,169,427,182,378,199,429,219,469,244],4.4);
      for(const s of sides)line('#98c793',[510+s*28,218,510,193,510,218],3.4,8);
      return '春山双线峰岭和蜿蜒河道';
    case 175:
      line('#92644a',[353,162,353,216,346,232,337,241],3.4);
      for(const y of [186,215])oval('#835335',352,y,7,5,3.05);
      line('#784f3d',[375,240,375,224,386,205,386,173],3.3);
      line('#967052',[401,241,401,197,437,178,466,197,466,241],3.1);
      line('#775443',[419,241,420,215,437,207,454,215,454,241],3.25);
      for(let j=-2;j<=2;j++)petal(ivory,541,213,j*16,-39+13*abs(j),6.8,3.4);
      return '摩登风衣楼影、拱门和白花';
    case 176:
      for(const s of sides){
        for(const u of [.23,.71])curve('#60574d',t=>[400+s*(49+64*(1-t)**4+9*t)+(u-.5)*22,-17+261*t,21+7*sin(u*PI)],2.95,4,31);
      }
      lace('#bd9a7a',t=>[529-172*t,3+146*t+6*sin(PI*t),59],30,2.4);
      lace('#e5c8ae',t=>[519-165*t,1+139*t+4*sin(PI*t),59],29,2.2);
      return '外滩黑马甲斜挎带双缉线与门襟';
    case 177:
      line('#273156',[238,167,247,170,259,161,292,161,304,173,318,168],3.8);
      for(const x of [249,265,281,300])line('#273156',[x,182,x-1,198],3.45);
      line('#252f56',[386,115,388,163,388,184,377,198],3.65);
      for(const [y,w] of [[142,9],[178,11]])oval('#273056',387,y,w,7,3.25);
      line('#232c55',[428,200,428,181,452,170,478,182,478,196],3.6);
      line('#263057',[534,195,536,151,546,128,553,154,551,193],3.4);
      line('#293256',[231,196,339,201,412,202,479,199,570,190],3.65);
      return '白旗袍上海外滩楼群与塔球勾绣';
    case 179:
      line('#f7e2b2',[254,186,258,180,288,180,306,186],3.25);
      for(const x of [259,272,288,300])line('#fcf2d9',[x,190,x,204],3.35);
      line('#886750',[381,119,382,185,372,200],3.5);
      oval('#907968',381,142,8,7,3.2);
      oval('#927663',381,179,9,8,3.3);
      line('#e5bf7f',[419,182,446,172,468,183],3.65);
      for(const x of [423,433,442,453,464])line('#ffe6a7',[x,186,x,200],3.15);
      line('#f6e9bc',[530,198,532,152,541,134,542,198],3.7);
      line('#786860',[249,206,345,205,468,203,564,201],3.75);
      return '水蓝旗袍金窗、塔球与江岸绣线';
    case 180:
      line('#ffe4be',[379,128,422,106,470,87,517,78,556,81],3.55);
      line('#f7d3b1',[378,143,429,118,474,100,517,94,557,98],3.35);
      for(const [x,y] of [[382,115],[426,99],[457,83],[490,73],[523,70],[556,68]])line(ivory,[x,y,x+2,y+20],3.8);
      line('#cb772d',[495,136,532,130,578,136],3.95);
      for(const x of [507,532,557,575])line('#e49241',[x,142,x,157],3.05);
      line('#d99456',[482,155,503,167,550,169,582,158],3.8);
      return '石桥栏杆与乌篷船木舷';
  }
  return null;
}
