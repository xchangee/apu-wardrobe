// Construction details for patterned skirts and accessories stitched to coats.
import * as T from 'three';
import {sew,panel} from './sewing.js';
import {shade,ball,solid} from './tailor.js';
import {stitch,cord,facing,floss,sides,tau,sp,blend,push,ease,mix} from './city-seams.js';
import {milk,ivory,gold} from './city-needle.js';
const {PI,abs,sin,cos,pow,max,min,round,floor}=Math;
const angle=a=>a>PI?a-tau:a;

function woven(B,tile,rise,thread){
  const {g,cut:{basis},mat,row:{n}}=B;
  const cloth=mat('#eac892',tile,'织花下裙');
  const brim=(u,v,h=0)=>{
    const a=tau*(u-.5);
    const d=.022+.006*cos(18*a)*(.83-.5*v)+.004*sin(PI*v)+h;
    const p=basis(a,.021+(rise+.014*sin(a*4+.8))*v,d);
    p[1]-=.024*(1-v)**3+.006*cos(18*a)*(.9-v);
    return p;
  };
  facing(g,cloth,brim,.021,.22,{cols:186,rows:11});
  cord(g,floss(thread),t=>brim(t,.01,.001),.0066,187,true);
  stitch(g,floss(thread),t=>brim(t,.09,.004),145,.00224);
  if(n!==101)return;
  const honey=mat('#e59820','velvet','金色云瓣片');
  for(let i=0;i<12;i++){
    const petal=(u,v,h=0)=>{
      const a=angle((i+1.003*(u-.5))*tau/12);
      const fold=.080*(1-(sin(PI*u))**.59)*(1-v);
      return basis(a,.246+.199*v+fold,.039+.014*sin(u*PI)+.008*sin(PI*v)+h);
    };
    sew(panel(g,honey,16,6,(u,v)=>petal(u,v)),.022,{radial:true,steps:4});
    cord(g,floss('#ffbe48'),u=>petal(u,.036,.003),.006,22);
    stitch(g,floss('#fcda80'),u=>petal(u,.115,.006),12,.002);
    for(let k=0;k<3;k++){
      const a=tau*k/3;
      cord(g,floss('#ffd378'),t=>{
        const r=.163*(1-cos(t*tau)),q=.071*sin(t*tau);
        return petal(.5+(r*sin(a)+q*cos(a))*.67,.498+r*cos(a)-q*sin(a),.008);
      },.003,16);
    }
  }
}
function band(B,tile,y,height,c){
  const {g,mat,cut:{pos}}=B;
  const form=(u,v,h=0)=>pos(u,y+v*height+.017*cos(tau*u),.038+.007*sin(PI*v)+h);
  facing(g,mat('#f9c957',tile,'绕身织带'),form,.029,.141,{cols:111,rows:8});
  for(const v of [.014,.982]){
    const edge=floss(c);
    cord(g,edge,u=>form(u,v,.001),.0058,112,true);
    stitch(g,edge,u=>form(u,.09+.82*v,.003),108,.0022);
  }
}
function rose(B){
  const {g,at,tilt,mat,bead}=B;
  const c=mat('#ebaf54','satin','绣章圆瓣');
  for(let i=0;i<14;i++){
    const a=tau*i/14,x=398+39*cos(a),y=63+39*sin(a);
    const p=at(x,y,.041);
    ball(g,c,p,[.032,.018,.016],[0,tilt(x,y),-a]);
  }
  bead('#f5bf5c',398,63,.063,.075,.34);
  bead('#9e1428',398,63,.091,.055,.36);
}
export function camera(B,x,y,w,hex,detail,mirror=false){
  const {g,at,mat,ribbon,tack,line,tilt,bead}=B;
  const outline=(u,v,h=0)=>{
    const edge=.032*(abs(2*v-1)**7);
    const X=x+(u-.5)*w*(1-edge*2);
    const Y=y+(v-.5)*w*.627*(1-.119*cos(PI*u)**8);
    return [X,Y,.055+.016*sin(PI*u)+.004*sin(PI*v)+h];
  };
  const leather=mat(hex,'twill','相机套');
  B.patch(leather,(u,v)=>outline(u,v),.041,23,12);
  const thread=floss(blend(hex,ivory,.39));
  for(const v of [.056,.925])tack(thread,u=>outline(u,v,.004),19,.00224);
  for(const u of [.04,.96])tack(thread,v=>outline(u,v,.004),10,.00224);
  line(detail,u=>outline(u,.217,.003),.0056,23);
  bead(detail,x-w*.383,y-w*.17,.061,.013,.36);
  const frame=new T.Group();
  frame.position.set(...at(x+w*.091,y+.041*w,.075));
  frame.rotation.y=tilt(x,y);g.add(frame);
  const r=w*.000461;
  const dark=solid('#302636',.39,.22),silver=solid(detail,.39,.31);
  if(B.row.n===277){
    for(let i=0;i<6;i++){
      const a=tau*i/6,pt=(t,d=0)=>[r*(t*cos(a)-d*sin(a)),r*(t*sin(a)+d*cos(a)),.046];
      cord(frame,floss('#f6eadd'),t=>pt(.581*t),.0031,6);
      for(const s of sides)cord(frame,floss('#f8ecdf'),t=>pt(.248+t*.174,t*.118*s),.0025,5);
    }
  }
  const glass=solid('#232231',.28,.52);
  ball(frame,dark,[0,0,.004],[r*1.14,r*1.14,.027]);
  for(const [rad,depth,m] of [[1,.020,silver],[.711,.034,dark]]){
    const ring=new T.Mesh(new T.TorusGeometry(r*rad,.009,9,31),m);ring.position.z=depth;frame.add(ring);
  }
  ball(frame,glass,[0,0,.031],[.68*r,.68*r,.013]);
  ball(frame,solid('#ffeede',.49,.22),[-.235*r,.232*r,.044],[.124*r,.127*r,.0044]);
}
function waistBag(B){
  const {at,patch,mat,ribbon,tack,line,bead}=B;
  const cut=(u,v,h=0)=>[465+164*(u-.5)*(1-.105*cos(PI*v)**6),117+95*(v-.5)*(1-.214*cos(PI*u)**4)-36*(u-.5),
    .047+.026*sin(PI*u)*sin(PI*v)+h];
  patch('#c3d913',(u,v)=>cut(u,v),.033,23,14,'shell','斜挎小袋');
  const dark=floss('#28322d');
  line(dark,t=>cut(.086+t*.82,.44,.004),.009,22);
  tack('#eeeeda',t=>cut(.087+t*.815,.44,.013),33,.0043);
  line('#c9c1ae',t=>cut(.192,.424+t*.26,.021),.0069,9);
  for(const v of [.13,.886])tack('#edf487',t=>cut(.068+t*.874,v,.004),21);
}
function steamed(B){
  const {g,mat,cut:{pos}}=B;
  const edge=mat('#85907b','knit','披肩双针折边');
  const lip=(u,v,h=0)=>pos(u,.815+.18*v,.021+.014*sin(PI*v)+h);
  facing(g,edge,lip,.028,.049,{cols:118,rows:5,loop:false});
  for(const u of [0,1])cord(g,edge,t=>pos(u,t,.006),.024,28);
  for(let i=0;i<5;i++){
    const q=i/4;
    const centre=.016+.108*q,v=.57-.294*q;
    for(let j=0;j<6;j++){
      const a=tau*j/6;
      ball(g,mat(milk,'satin','绣白菊'),pos(centre+.0063*cos(a),v+.084*sin(a),.021),[.018,.011,.012],[0,centre*tau,a]);
    }
    ball(g,mat('#e6b256','velvet','绣花心'),pos(centre,v,.028),[.011,.011,.009]);
  }
}
export function regions(B){
  const {row:{n}}=B;
  switch(n){
    case 119:binoculars(B);break;
    case 129:case 130:case 131:rainbow(B);break;
    case 135:trench(B);break;
    case 136:peonyPetals(B);break;
    case 147:if(!B.row.tucked)blueScarf(B);break;
    case 151:robeWrap(B);break;
    case 158:blazer(B);break;
    case 183:
      B.ribbon('#bc1621',[[237,17],[398,52],[563,7]],32,.008,gold,'brocade');
      B.ribbon('#bc1522',[[543,4],[388,56],[244,131]],21,.021,gold,'brocade');
      B.bead('#ecb452',394,46,.046,.018,.4);
      for(const s of sides)B.flower(400+s*90,71,32,'#e2a53a','#f9ce64',.017,6);
      break;
    case 195:
      for(const x of [266,555])B.flower(x,95,21,'#f4aca8','#ebbd50',.018,6);
      B.line('#dfa347',t=>[526+48*t,223-5*t,.014],.0056,11);
      break;
    case 196:
      for(let j=0;j<3;j++)B.rope('#efbe54',.004,[[447,217+j*14],[476,203+j*14],[519,218+j*14],[552,199+j*14],[573,209+j*14]],.019);
      break;
    case 205:
      for(const r of [55,63])B.line('#fff5e7',t=>[267+r*cos(t*tau),124+r*sin(t*tau),.012],.0048,46,true);
      for(let i=0;i<12;i++){
        const a=tau*i/12;
        B.line('#fff3e0',t=>[267+61*t*cos(a),124+61*t*sin(a),.011],.0029,8);
      }
      break;
    case 210:waves(B);break;
    case 216:break;
    case 220:
      B.ribbon('#145b55',[[205,89],[326,86],[456,86],[596,89]],31,.016,'#258272','satin');
      for(const s of sides)B.ribbon('#207d70',[[400+s*106,0],[400+s*126,114],[400+s*153,169],[400+s*176,208]],34,.042,'#eabd54','satin');
      break;
    case 164:shells(B);break;

    case 168:case 169:coins(B,n===168);break;
    case 171:case 172:sunset(B);break;
    case 152:scales(B);break;
    case 101:woven(B,'roseikat',.256,'#d72241');break;
    case 102:band(B,'roseikat',.341,.292,'#ebbc65');break;
    case 103:rose(B);break;
    case 105:woven(B,'laguna',.319,'#ffe3b7');break;
    case 107:woven(B,'pomegranate',.361,'#f4daab');break;
    case 109:woven(B,'laguna',.344,'#eac385');break;
    case 111:woven(B,'indigo',.302,'#151529');waistBag(B);break;
    case 112:camera(B,520,189,142,'#183595','#ddd5c9');break;
    case 117:steamed(B);break;
    case 118:camera(B,524,132,127,'#944918','#f9d9a7');camera(B,409,159,89,'#144590','#eeeadb');break;
    case 120:camera(B,398,148,171,'#322d35','#ded3bb');break;
  }
}

function trench(B){
  const {g,at,mat,tack,patch,line,rope,ribbon,bead}=B;
  const light='#ecc8a4',camel='#d9ac80',shadow='#b78459';
  for(const s of sides){
    const x=400+s*132;
    const pocket=(u,v,h=0)=>[x+u*80-40,156+v*72+s*9*(u-.5),.024+.014*sin(u*PI)*sin(v*PI)+h];
    patch(camel,(u,v)=>pocket(u,v),.018,13,9,'twill','风衣口袋');
    for(const k of [.09,.91])tack(shadow,t=>pocket(k,t,.004),11);
    tack(light,t=>pocket(t,.923,.003),12);
    const flap=(u,v)=>[x+90*(u-.5),153+21*v+s*9*(u-.5),.047+.006*sin(v*PI)];
    patch('#dca477',flap,.018,12,5);
    tack(light,t=>flap(t,.773),11);
    const shoulder=ribbon(light,[[400+s*50,9],[400+s*78,42],[400+s*21,129]],47,.009,shadow,'twill');
    tack(camel,t=>shoulder(.16,t,.002),22);
    const seam=ribbon(camel,[[400+s*14,1],[400+s*13,115],[400+s*20,245]],15,.011,shadow,'twill');
  }
  const belt=ribbon('#d6a575',[[219,128],[395,136],[586,129]],36,.032,shadow,'twill');
  tack(light,t=>belt(.16,t,.004),35);
  tack(light,t=>belt(.84,t,.004),35);
  rope('#865328',.009,[[386,112],[424,112],[426,153],[385,153]],.057,true,19);
  line('#734021',t=>[424-25*t,133,.064],.0055,8);
  const navy=mat('#15255c','flannel','圆形旗帜徽章');
  const x=531,y=103;
  ball(g,navy,at(x,y,.046),[.084,.078,.015],[0,B.tilt(x,y),0]);
  for(const [dx,dy,k] of [[28,18,.004],[28,-18,.004],[35,0,.008],[0,34,.008]]){
    for(const [w,c,h] of [[k+.004,'#fff7ec',.06],[k,'#ae1222',.067]])
      line(c,t=>[x+dx*(2*t-1),y+dy*(2*t-1),h-.011*cos(PI*t)**2],w,13);
  }
}
function peonyPetals(B){
  const {g,patch,mat,tack,line,rope,bead,at}=B;
  for(const s of sides){
    const cuff=(u,t,h=0)=>{
      const d=37+136*t;
      return [400+s*(d-9*cos(PI*u)**2*t),45+u*(55+67*t)+18*sin(t*PI)-15*t,
        .036+.038*sin(PI*u)+.018*sin(PI*t)+.01*sin(3*PI*u)+h];
    };
    patch('#f89da9',(u,t)=>cuff(u,s>0?1-t:t),.031,16,16,'satin','粉色披帛');
    patch('#d74269',(u,t)=>cuff(u,.762+.159*(s>0?1-t:t),.008),.009,22,6,'brocade','刺绣袖带');
    for(const v of [.785,.903])line('#ffd7b6',t=>cuff(t,v,.012),.0043,31);
    line('#ffac9a',t=>cuff(t,.84+.034*sin(tau*t*9),.011),.0032,89);
    for(const v of [.18,.52,.866])B.fasten('#fe91a3',...cuff(.54,v,-.009),.012);
    const ribbon=B.ribbon('#ee718e',[[400+s*45,32],[400+s*38,112],[400+s*62,201]],25,.036,'#ffe1aa');
    const leaf=(u,t,h=0)=>[400+s*(28+133*t),16+t*t*63+49*(u-.5)*(.07+.98*sin(PI*t)),
      .041+.015*sin(u*PI)+.006*cos(PI*3*t)+h];
    patch('#94ad50',(u,t)=>leaf(u,s>0?1-t:t),.013,9,14);
    line('#577636',t=>leaf(.5,t,.005),.004,17);
  }

}
function rainbow(B){
  const {row:{n,finish},g,mat,cut:{basis}}=B;
  const [tag,x,y,rise,w,count,size,...palette]=finish.detail.find(d=>d.startsWith('poms,')).split(',');
  const N={129:28,130:31,131:41}[n];
  for(let i=0;i<N;i++){
    const a=angle(.788+(tau-1.576)*(i+.5)/N),r=(n===131?.031:n===129?.044:.041);
    const m=mat('#'+palette[i%palette.length],'boucle','裙缘绒球');
    const p=basis(a,n===131?.047:n===129?.125:.169,.023);
    ball(g,m,p,[r,r*.994,r]);
  }
}
function robeWrap(B){
  const {g,mat,cut:{basis},row}=B;
  const material=mat(row.dye,'plush','斜披垂褶');
  // Each fold runs from the left hip to the right shoulder. At the back
  // the same fold line returns gently towards the hip.
  for(let i=0;i<4;i++){
    const shape=(u,t,h=0)=>{
      const a=tau*(u-.5);
      const wave=sp(sin(a),1.23);
      const v=.091+.139*i+.147*t+.254*wave+.062*cos(3*a-.65)+.15*sin(a)**2;
      return basis(a,min(.994,max(.015,v)),.026+.011*i+.024*sin(PI*t)+h);
    };
    facing(g,material,shape,.038,.103,{cols:135,rows:7});
    stitch(g,floss('#77ceb1'),t=>shape(t,.118,.003),112,.0021);
  }
}
function scales(B){
  const {row:{n},cut:{pos},g,mat}=B;
  const red=false;
  const thread=floss(red?'#f5ad40':'#cdb072');
  const colors=red?['#d62b0d','#e43e13','#f6621d','#f77630']:['#657266','#859286','#768c8a','#739490'];
  const m=colors.map(c=>mat(c,red?'velvet':'satin','层叠鱼鳞'));
  if(!red){
    const collar=mat('#b40d19','velvet','鳞片领口');
    const neck=(u,t,h=0)=>pos(u,.807+.171*t,.051+.015*sin(t*PI)+h);
    facing(g,collar,neck,.039,.084,{loop:false,cols:111});
    for(const v of [.03,.94])cord(g,collar,t=>neck(t,v,.004),.012,111);
    for(const u of [0,1])cord(g,collar,t=>pos(u,t,.039),.017,36);
    B.bead('#c62423',400,3,.057,.029);
  }
  const rows=red?3:4;
  for(let j=0;j<rows;j++){
    const count=red?22:23;
    for(let k=0;k<count;k++){
      const mid=(k+.5)/count;
      if(!red&&(mid<.016||mid>.984))continue;
      if(red&&j>0&&(abs(mid-.25)<.093||abs(mid-.75)<.093))continue;
      const piece=(u,t,h=0)=>{
        const x=mid+(u-.5)*.977/count+.005*(j%2);
        const v=(red?.084:.057)+j*(red?.151:.197)+(red?.228:.259)*t+.084*cos(PI*u)**2*(1-t);
        return pos(x,v,.023+.003*j+.009*sin(PI*u)+.018*(1-t)+h);
      };
      const cap=panel(g,m[(k+3*j)%m.length],8,4,(u,t)=>piece(u,t));
      sew(cap,.016,{radial:true,steps:3});
      cord(g,thread,t=>piece(t,.017,.003),red?.0037:.0045,9);
    }
  }
}
function blueScarf(B){
  const {row,mat,patch,line,tack,rope}=B;
  const blue=mat('#0970c6','flannel','蓝色垂巾');
  for(const s of sides){
    const cut=(u,t,h=0)=>[400+s*(148+10*t)+(u-.5)*83,5+t*231+7*s*(u-.5),.037+.015*sin(PI*u)+.038*(1-t)**3+h];
    patch(blue,(u,t)=>cut(u,t),.024,14,21);
    for(const u of [.059,.94])tack('#85bbe8',t=>cut(u,t,.003),22);
    line('#f4be58',u=>cut(u,.974,.005),.005,15);
    const plait=t=>cut(.5+.29*sin(t*tau*2),.786+.144*sin(3*tau*t),.006);
    line('#f2bf5a',plait,.0045,53,true);
    for(let k=0;k<12;k++)line('#fce4cd',t=>cut((k+.5)/12,t*.065+.994,.006),.005,6);
  }
}
function blazer(B){
  const {patch,line,rope,bead,ribbon,tack}=B;
  patch('#f9ede5',(u,t)=>[400+(u-.5)*(145-55*sin(PI*t)),242*t,.013],.013,14,24,'jersey','白衬衫');
  for(const s of sides){
    const flap=(u,t,h=0)=>[400+s*(34+23*t+(1-.671*t)*(u*88+24*sin(t*PI))),-4+125*t+21*sin(PI*u),.036+.013*sin(PI*u)+.011*cos(PI*t)+h];
    patch('#132044',(u,t)=>flap(s<0?1-u:u,t),.016,12,12,'twill','西装驳头');
    tack('#3c4763',t=>flap(.931,t,.003),17);
    const collar=(u,t)=>[401+s*(9+12*t+(59-42*t)*u),-9+70*t-25*t**2*u,.059+.009*sin(PI*u)];
    patch('#fff4e7',(u,t)=>collar(s<0?1-u:u,t),.018,9,10);
  }
  const tie=(u,t,h=0)=>[400+(u-.5)*(32+61*t),45+t*137+26*t**6*(1-abs(2*u-1)),.037+.016*sin(u*PI)+h];
  patch('#c10012',(u,t)=>tie(u,t),.018,13,18,'satin','真丝领带');
  for(const u of [.024,.967])line('#b60612',t=>tie(u,t,.003),.0036,19);
  patch('#c00311',(u,t)=>[400+(u-.5)*(65-t*32),11+43*t,.064+.012*sin(PI*u)],.021,9,7,'satin','领带结');
}
function shells(B){
  const {g,cut:{pos},at,mat,patch,line,bead}=B;
  const silk=mat('#cfddf0','satin','珠光裙摆');
  const skirt=(u,t,h=0)=>{
    const a=u*tau;
    const p=pos(u,t*.524,.024+.012*cos(20*a+.12)*(.98-.59*t)+.009*sin(t*PI)+h);
    p[1]-=.018*(1-t)+.009*cos(20*a)*(1-t);
    return p;
  };
  const silkPanel=facing(g,silk,skirt,.021,.221,{cols:188,rows:13});
  const color=silkPanel.geometry.attributes.color;
  for(let i=0;i<color.count;i++){
    const phase=(i%189)*tau*25/188+floor(i/189)*.104;
    color.setXYZ(i,color.getX(i)*(.809+.148*sin(phase)),color.getY(i)*(.914+.084*sin(phase+2)),color.getZ(i)*(.903+.095*sin(phase+4.17)));
  }
  cord(g,floss('#f6ebea'),u=>skirt(u,.001,.003),.0058,183,true);
  for(const s of sides){
    const x=400+s*89;
    const cut=(u,t,h=0)=>{
      const phi=(u-.5)*2;
      return [x+62*phi*(1-t*.63),39+46*t+23*phi*phi*(1-t),.027+.018*sin(PI*u)+.007*cos(14*PI*u)+h];
    };
    patch(silk,(u,t)=>cut(u,t),.022,32,12);
    for(let j=1;j<7;j++)line('#ffeada',t=>cut(j/7,t,.004),.0041,10);
    for(let j=0;j<9;j++){
      const a=j/8*PI;
      bead('#fbeaCE',x+59*cos(a),73+23*sin(a),.047,.014,.16);
    }
  }
}
function coins(B,first){
  const {g,mat,at,tilt,cut:{pos},bead,line}=B;
  const black=mat('#1a191f','twill','黑色褶摆');
  const drop=first?.423:.453;
  const skirt=(u,t,h=0)=>{
    const a=tau*(u-.5);
    const r=.027+.018*cos(18*a)+.007*sin(36*a);
    const p=pos(u,t*drop,r*(1-.7*t)+.011+h);
    p[1]-=.017*(1-t);
    return p;
  };
  facing(g,black,skirt,.022,.242,{cols:193,rows:12});
  stitch(g,floss('#3c3540'),u=>skirt(u,.069,.003),166,.0022);
  const top=first?148:142;
  const satin=mat('#1f1c26','satin','盘扣包绳');
  const under=mat('#17151b','twill','裙腰包条');
  const band=(u,t,h=0)=>pos(u,drop-.028+.066*t,.027+.004*sin(t*PI)+h);
  facing(g,under,band,.029,.048,{cols:152,rows:4});
  stitch(g,floss('#58515f'),u=>band(u,.84,.002),109,.0019);
  const end=first?139:130;
  const across=t=>[275+125*(1-t)**2.3,-26+(end+26)*t,.014];
  const rim=(u,h=0)=>pos(u,.996,.006+h);
  cord(g,satin,u=>rim(u),.012,128,true);
  if(first)cord(g,floss('#bbb6ae'),u=>pos(u,.973,.006),.0035,128,true);
  for(const s of sides){
    B.line(satin,t=>{const [x,y,h]=across(t);return [x+s*3.45,y,h]},.012,46);

  }
  B.tack('#534f59',t=>{const [x,y,h]=across(t);return [x+8,y,h+.001]},14,.0021);
  for(const u of [.081,.545,.934])B.fasten(satin,...across(u),.0059);
  const silver=solid('#ded2bf',.43,.43),dark=solid('#9f9283',.56,.34);
  for(const t of first?[.066,.256,.486,.786]:[.287,.513,.767]){
    const [x,y]=across(t);
    for(const s of sides){
      const w=first?20:16;
      B.line(satin,u=>[x+s*(2+w*(1-cos(tau*u))*.5),y+5.2*sin(tau*u)+s*4*t,.027],.0067,16,true);
      if(!first){
        const a=x+s*16,b=y+4*s*t;
        B.fasten(satin,a,b,.031,.005);
        bead(satin,a,b,.028,.025);
        bead(silver,a,b,.042,.0201);
      }
    }
    if(first){
      B.fasten(satin,x,y,.028,.006);
      bead(silver,x,y,.038,.0224);
    }
  }
  for(let i=0;i<(first?3:2);i++){
    const path=t=>[400+(t-.5)*316,top+i*18-(16+i*14)*(t*2-1)**2,.044+.005*i];
    for(const t of [.012,.251,.5,.749,.988])B.fasten('#aca293',...path(t),.0038);
    for(let k=0;k<43;k++){
      const tilt=k%2?.012:.0038;
      line(silver,u=>{
        const [x,y,h]=path((k+.5+.676*cos(u*tau))/43);
        return [x,y+(k%2?1.94:3.6)*sin(u*tau),h+tilt*sin(u*tau)];
      },.0035,12,true);
    }
  }
  // Taper the two knotted jet tassels and the centre silver fringe.
  for(const j of first?[-1,1]:[0]){
    const x=400+j*139,y=first?152:190;
    const tone=first?'#1b181e':'#d1c6ac',base=.074;
    B.fasten(tone,x,y,base,.0054);
    line(silver,t=>[x,y-(1-t)*(first?22:14)+24*t,base+.004*t],.0053,14);
    for(let i=0;i<3;i++)bead(i===1?dark:silver,x,y+8+9*i,base+.007,.012+i*.0034);
    for(let k=0;k<15;k++){
      const a=k*tau/15,c=k%3===0?(first?'#312c31':'#fff2d4'):tone;
      line(c,u=>{
        const r=(first?6:3)+(first?14:9)*u;
        return [x+r*cos(a),y+30+u*(first?44:25)+1.37*sin(3*a),base+.01+r*.002*sin(a)];
      },first?.007:.0053,9);
    }
    bead(first?'#211e24':dark,x,y+29,.081,.023);
  }
  for(let j=first?-2:-4;j<=(first?2:4);j++){
    const x=400+j*(first?49:36),y=top+(first?53:39)-(first?41:30)*((x-400)/158)**2;
    const r=first&&j%2?.016:.029;
    const high=top+(first?36:18)-(first?44:30)*((x-400)/158)**2;
    const ground=first?.054:.049,lift=.063+.006*cos(j*PI*.61);
    line(silver,t=>[x,mix(high,y,t),mix(ground,lift,t)],.003,10);
    B.fasten('#998a79',x,y,lift-.003,.0037);
    ball(g,silver,at(x,y,lift),[r,r,.008],[0,tilt(x,y),0]);
    if(r>.02){
      ball(g,dark,at(x,y,lift+.007),[r*.72,r*.73,.005],[0,tilt(x,y),0]);
      const face=new T.Group();
      face.position.set(...at(x,y,lift));face.rotation.y=tilt(x,y);g.add(face);
      cord(face,silver,t=>[r*.799*cos(tau*t),r*.799*sin(tau*t),.008],.0023,19,true);
      for(let i=0;i<6;i++){
        const a=tau*i/6;
        ball(face,silver,[r*.415*cos(a),r*.415*sin(a),.013],[r*.218,r*.107,.0032],[0,0,a]);
      }
      ball(face,silver,[0,0,.014],[.004,.004,.0033]);
    }
  }
}
function sunset(B){
  const {row:{n},g,mat,at,line,ribbon,rope,bead}=B;
  const x=n===171?439:417;
  for(let k=0;k<2;k++){
    const a=k?286:251;
    for(let i=0;i<(k?11:14);i++){
      const f=i/(k?10:13),X=400+(f-.5)*(k?145:174);
      bead('#ffedcd',X,(k?66:25)-(k?49:29)*Math.abs(2*f-1)**1.74,.044,.014);
    }
  }
  const path=t=>[239+(x-239)*t,174-84*t*t,.033];
  line('#e88c4b',path,.008,27);
  for(let i=0;i<10;i++){
    const t=(i+.5)/10,[a,y]=path(t);
    for(let j=-2;j<=2;j++)line('#eca15d',v=>[a+j*(.8+1.938*v),y+32*v+1.5*cos(j),.042],.00374,7);
  }
  for(const [i,h] of [[0,0],[1,7]])line('#fff7df',t=>[262+130*t,230-8*t+4*sin(t*PI*4)+h,.014],.0043,24);
}
function waves(B){
  const {g,mat,cut:{pos}}=B;
  const tones=['#852f1c','#b24623','#e97723','#f2993b','#d85a23','#b34320','#9e2e22','#952720','#d75c2b','#ee762e','#de5d26'];
  for(let j=0;j<tones.length;j++){
    const patch=(u,t,h=0)=>{
      const a=tau*u;
      const q=(j+.78+.966*t)/13;
      const wave=.084*sin(a*3+2.4*q+.42)+.045*cos(6*a+5.16*q)+.024*cos(2*a+1.12);
      return pos(u,q+.127*(1-q)+wave*sin(PI*q)-.482*q**2.31*sin(a)**4,.023+.012*sin(PI*t)+.0035*sin(23*a)+h);
    };
    facing(g,mat(tones[j],'knit','层叠波浪毛线'),patch,.021,.054,{cols:122,rows:4});
  }
}

function binoculars(B){
  const {g,at,tilt,ribbon,tack,mat}=B;
  for(const path of [[[241,-8],[246,66],[234,135]],[[464,-7],[399,62],[329,145]]]){
    const strap=ribbon('#6c3c26',path,16,.021,'#9e613b','twill');
    for(const u of [.21,.79])tack('#ba8758',t=>strap(u,t,.006),16);
  }
  const frame=new T.Group();
  frame.position.set(...at(286,148,.092));frame.rotation.order='YXZ';
  frame.rotation.y=tilt(286,148)*.88;frame.rotation.z=-.081;frame.rotation.x=-.334;
  g.add(frame);
  const barrel=mat('#83522c','velvet','镜筒包布'),rim=solid('#da973c',.38,.55),lens=solid('#222532',.26,.45);
  function part(m,x,y,r,h,d=1){
    const piece=new T.Mesh(new T.CylinderGeometry(r*d,r,h,27),m);
    frame.add(piece);piece.position.set(x,y,0);
  }
  for(const s of sides){
    const x=.084*s;
    part(barrel,x,0,.071,.233,.67);
    for(const [y,r,h] of [[-.114,.077,.022],[-.074,.072,.009],[.05,.062,.013],[.082,.058,.014],[.117,.051,.023]])part(rim,x,y,r,h);
    part(lens,x,-.126,.057,.006);
    ball(frame,solid('#feeecc',.32,.24),[x-.013,-.13,.021],[.012,.0024,.01]);
    ball(frame,rim,[x*.56,.026,0],[.047,.035,.037]);
  }
  part(rim,0,0,.032,.114);
  for(const h of [-.056,.039])part(solid('#e9b047',.38,.44),0,h,.039,.019);
}
