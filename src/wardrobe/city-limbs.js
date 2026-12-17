import {emblem} from './city-applique.js';
import {operaCuff} from './city-embroidery.js';
import {openingLoop,setIn} from './wrist.js';
import {corolla} from './city-ruffles.js';
import {castOn,pileEdge} from './city-yarn.js';
import * as T from 'three';
import {panel,sew} from './sewing.js';
import {shade,ball,loft} from './tailor.js';
import {textile} from './city-drape.js';
import {cord,stitch,floss,facing,tau,sp,blend,mix,sides,ease,push,darken} from './city-seams.js';
const {PI,sin,cos,atan2,hypot,abs,pow,floor,round,max,min}=Math;

// The in-sleeve follows the actual side opening in the bodice. Its first
// course meets every vertex of the armhole, including the back and underarm.
// The outward and downward bend clears the original plush mitten.
export function setSleeve(g,row,opening,s,options={}){
  const {n,dye,trim,finish}=row;
  const {fabric,neck,sleeve,depth,detail}=finish;
  const sport=neck==='sport',active=sleeve!=='none'&&(row.sleeve||detail.some(d=>d.startsWith('sleeve,')));
  const cuffFur=['fur'].includes(sleeve)||([4,7,24,31,49,53,113,184,258,306,318].includes(n));
  const tone=(n===320&&s>0?'#f8e1c8':row.sleeve)||dye;
  const local=detail.find(d=>d.startsWith('sleeve,'))?.split(',');
  const main=n===559&&s>0?'#888365':local?.[1]?'#'+local[1]:tone;
  const {point,cols}=openingLoop(opening);
  const r0=n===494?.029:sport?.021:.0125;
  const bindColor=n===173?'#d5a452':n===559?main:n===494?trim:n===484?'#794325':n===490?'#f8ddbf':n===399?'#c795ae':n===400?'#e9760e':n===363?trim:n===312?'#dfb0aa':n===320&&s>0?'#f8e4cf':sport?trim:neck==='tank'?trim:neck==='knot'?trim:dye;
  const binding=textile(bindColor,sport?'rib':fabric,'袖窿包边');
  if(!active){
    cord(g,binding,t=>push(point(t),.002),r0,cols,true,8);
    stitch(g,floss(sport?'#f6ead8':blend(bindColor,'#ffefd3',.37)),t=>push(point(t),r0+.0015),37,sport?.0031:.00235);
    return false;
  }
  const ornate=['wide','petal','bell','print'].includes(sleeve);
  const edgeTone=n===559?main:local?.[2]?'#'+local[2]:cuffFur?'#ffecd1':sport||[308,309,312,319,320].includes(n)?main:
    ['petal','print'].includes(sleeve)?blend(main,trim,.21):trim;
  const cuff=textile(edgeTone,n===356?'rib':cuffFur?'boucle':ornate?'brocade':sport?'jersey':fabric,'袖口翻边');
  const tropical=({503:'jersey',480:'russet',442:'fisherman',415:'cornplaid',38:'hibiscus',39:'palm',40:'orchid',115:'laguna',305:'melon'})[n];
  const mat=textile(main,tropical|| (sport?'plush':fabric),'袖片');
  const line=floss(cuffFur?blend('#ffe8cf',main,.28):blend(edgeTone,'#fff0d8',n===356?.048:.49));
  const {shape,C,section,turn,arm,rows}=setIn(g,opening,s,sleeve,depth/1000,mat,cuff,{id:n,fur:cuffFur,returnDepth:options.returnDepth??depth/1000});
  // Set the small cord into the outer seam, clear of the turned lining.
  cord(g,binding,u=>shape(u,.019,.001),sport?.009:.004,cols,true,8);
  if(sport)stitch(g,floss('#f6ead8'),t=>shape(t,.052,.0032),39,.0025);
  if([224,229,232,240,257,266,267,268].includes(n)){
    const thread=floss([257,266,268].includes(n)?'#fff0d5':'#e5a938');
    const secondary=floss([232,229,240,266,257].includes(n)?'#c43e2f':'#ffefc8');
    for(const a of [.311,.72])cord(g,thread,u=>shape(u,a,.009),.0059,cols,true);
    if([224,229,266,267,268].includes(n)){
      const waves=[224,229].includes(n);
      for(let i=0;i<2;i++){
        const path=t=>shape(t,.519+.137*(waves?sin(10*tau*t+i*.479):(2/PI)*Math.asin(sin(12*tau*t+PI*i))),.007);
        cord(g,i?thread:secondary,path,.0051,185,true);
      }
    }else{
      for(let j=0;j<8;j++){
        const u=j/8;
        for(let i=0;i<5;i++)cord(g,secondary,t=>shape(u+.024*t*cos(i*tau/5),.53+.146*t*sin(i*tau/5),.008),.0074,6);
        ball(g,thread,shape(u,.527,.015),[.0086,.009,.009]);
      }
    }
  }
  if(n===497){
    facing(g,textile('#ffe7c6','knit','水手袖嵌条'),(u,t,d=0)=>shape(u,.542+.164*t,d+.008),.013,.053,{cols,rows:4});
    castOn(g,'#ffe7c6',(u,v,d)=>shape(u,.557+.154*v,d+.014),18,1,.011,u=>abs(u-.5)<.117);
  }
  if(n===125)operaCuff(g,shape,turn);
  if(n===315||n===308){
    const edge=floss(n===308?'#f3d4a9':'#768850');
    if(n===315)cord(g,edge,t=>shape(t,.478,.006),.0084,cols,true);
    if(n===308)stitch(g,edge,t=>shape(t,.752,.009),46,.0021);
  }
  if(n===317){
    const gold=floss('#dd9236'),tangerine=floss('#e17326');
    for(let i=0;i<7;i++){
      if(abs(i/7-.5)<.082)continue;
      for(let j=0;j<8;j++){
        const a=tau*j/8;
        cord(g,tangerine,t=>shape((i+.263*cos(a)*t)/7,.47+.191*sin(a)*t,.009),.0086,7);
      }
      ball(g,gold,shape(i/7,.47,.017),[.012,.013,.012]);
    }
  }
  if(n===545){
    for(const t of [.379,.852])cord(g,textile('#ffedcf','flannel','水手袖条'),v=>shape(v,t,.009),.019,cols,true);
  }
  if(n===520){
    const band=(u,t,h=0)=>shape(u,.225+.638*t,.011+.005*sin(PI*t)+h);
    const red=textile('#b11a18','twill','瑶绣袖带'),pale=floss('#fcf4d5'),dark=floss('#17172b');
    facing(g,red,band,.017,.178,{cols:126,rows:7,radial:false});
    for(const v of [.068,.931]){
      cord(g,dark,t=>band(t,v,.005),.0093,94,true);
      stitch(g,pale,t=>band(t,v,.013),78,.0038);
    }
    for(let j=0;j<13;j++){
      if(j>=5&&j<=7)continue; // Plain gusset below the arm.
      const shape=(u,v,d=0)=>band((j+.435+v*.45*(1-2*abs(u-.5)))/13,.166+u*.668,.007+d);
      for(const s of sides){
        cord(g,dark,u=>shape(u,s,.003),.0113,15);
        cord(g,pale,u=>shape(u,s,.012),.0053,15);
        cord(g,dark,u=>shape(.322+u*.36,s*.541,.004),.0058,8);
      }
      ball(g,pale,shape(.5,0,.012),[.0111,.011,.011]);
    }
  }
  if(n===175){
    const edge=floss('#63371e');
    for(const a of [.548,.725])cord(g,edge,u=>shape(u,a,.007),.0082,cols,true);
    const v=s===1?.18:.82;
    for(const d of [-1,1]){
      cord(g,edge,t=>shape(v+d*.028,.535+.204*t,.011),.008,7);
      cord(g,edge,t=>shape(v-.028+.056*t,.638+d*.103,.011),.008,7);
    }
  }
  if(n===166||n===208){
    const amber=floss(n===166?'#f5ad29':'#f1f0dc');
    for(const a of [.305,.711])cord(g,amber,u=>shape(u,a,.007),.0051,cols,true);
    if(n===208)for(let k=0;k<12;k++){
      for(let j=0;j<3;j++)cord(g,amber,t=>shape((k+t)/12,.714-(.123+j*.112)*sin(t*PI),.006),.0047,12);
    }
  }
  if(n===121){
    const daisy=floss('#f5eee6');
    for(const v of [.26,.74]){
      for(const d of [-1,1])cord(g,daisy,t=>shape(v+.064*t*d,.56-.116*sin(t*PI*.93),.009),.01,12);
    }
  }
  if(n===108){
    const braid=floss('#f9d5aa');
    for(const d of [-1,1])cord(g,braid,t=>C(t,.5+d*.356*sin(t*tau*16),.006),.0041,158,true);
  }
  if(n===147){
    for(const a of [.43,.612])cord(g,floss('#e7ab45'),t=>shape(t,a,.006),.0062,cols,true);
    cord(g,floss('#ffcb58'),t=>shape(t,.522+.065*sin(18*tau*t),.006),.0046,154,true);
  }
  if(n===471&&s>0){
    const at=(x,y,d)=>shape(.193-x*.002,.49+.004*y,d);
    const shell=(c,k,r)=>textile(c,k,r);
    const base={g,at,mat:shell,tilt:()=>.345,fasten:(c,x,y,z,r)=>cord(g,floss(c),[at(x,y,-.01),at(x,y,z)],r,7)};
    corolla(base,0,0,.042,.114,[['#f7c4b1',8,1.05,.41,.24,.119],['#e17d79',8,.767,.386,.41,.127],['#b32f43',8,.516,.219,.63,.15],['#981929',6,.291,.217,.624,.082]],'#8a1725','satin',-.24,-.16);
    for(const h of [-1,1])ball(g,textile('#787336','flannel','月季叶'),at(h*18,38,.034),[.029,.068,.013],[.06,.279,h*.543]);
  }
  if(n===451){
    const start=g.children.length;
    // The water sleeves are sewn to the forward arc of each cuff. They
    // drop outside the mitten, then flare ahead of the side seam.
    const silk=(u,t,h=0)=>{
      const q=C((.362-.198*u)*s,.52,.002),w=t*t*(3-2*t);
      const X=s*(.774+.037*t*t+(.234+.017*cos(3*t))*(u-.5));
      const z=.319+.033*cos(6*PI*u+t*.766)+.015*sin(PI*t);
      return [mix(q[0],X,t)+s*.022*sin(PI*u)*t,mix(q[1],.283-.033*u+.018*cos(4*PI*u),t),mix(q[2],z,w)+.028*sin(t*PI)+h];
    };
    facing(g,textile('#f8ede5','satin','垂落水袖'),(u,t)=>silk(s<0?u:1-u,t),.021,.566,{loop:false,cols:28,rows:22,radial:false});
    for(const u of [.014,.983])cord(g,floss('#ecceb9'),t=>silk(u,t,.002),.006,26);
    stitch(g,floss('#b69076'),u=>silk(u,.944,.001),21,.0024);
    cord(g,floss('#e4be89'),t=>silk(.172+.209*sin(PI*t),.213+.649*t,.006),.004,27);
    for(let k=0;k<5;k++)for(const d of sides)cord(g,floss('#edd1a2'),t=>silk(.172+.209*sin(PI*(.23+.14*k))+.137*d*t,.383+.084*k-.065*t,.005),.0026,7);
    for(const part of g.children.slice(start))part.userData.drapedWrist=true;
  }
  if(n===566){
    for(const u of [.261,.729])cord(g,floss('#677baf'),v=>C(v,u,.004),.0033,cols,true);
    const vine=floss('#516aa5');
    for(let i=0;i<18;i++){
      cord(g,vine,t=>C((i+.98*t)/18,.492+.193*sin(t*tau),.003),.00332,11);
    }
  }
  if(n===564){
    const rainbow=['#ed2540','#e96412','#ffc01a','#198047','#158bbb','#2943a0','#802287'];
    for(let j=0;j<7;j++){
      const swatch=(u,t,h=0)=>{
        const {P,N}=section(u,.019+.819*(j+t)/7);
        return P.addScaledVector(N,.008+.004*sin(PI*t)+h).toArray();
      };
      facing(g,textile(rainbow[j],'twill','七色花袖织带'),swatch,.013,.045,{cols,rows:4,radial:false});
      stitch(g,floss(blend(rainbow[j],'#ffe6c2',.246)),u=>swatch(u,.817,.003),48,.00184);
    }
  }
  if(n===561){
    const pitch=s>0?.196:.804;
    const raised=(u,t,h)=>{
      const {P,N}=section(u,t);
      return P.addScaledVector(N,h).toArray();
    };
    for(let i=0;i<2;i++){
      const tone=textile(i===0?'#f04f55':'#f68472','satin','牡丹袖绣'),m=i===0?8:5;
      for(let j=0;j<m;j++){
        const a=tau*(j+i*.39)/m;
        const f=(t,d,w)=>{
          const r=(.068-.028*i)*(.21+t*.74),q=.016*w*(.044+.95*sin(t*PI)**.554);
          return raised(pitch+r*cos(a)-q*sin(a),.414+3.3*(r*sin(a)+q*cos(a)),.012+.013*i+d+.007*sin(PI*t));
        };
        facing(g,tone,(u,t)=>f(t,0,1-2*u),.008,.045,{cols:4,rows:8,loop:false,radial:false});
        cord(g,floss('#ffc883'),t=>f(.27+.7*t,.004,.79),.0025,7);
      }
    }
    ball(g,floss('#f6b945'),raised(pitch,.414,.036),[.014,.014,.014]);
  }
  if(n===563)stitch(g,floss('#fff0cf'),u=>shape(u,.773,.006),31,.00336);
  if(n===559&&s>0){
    const join=(u,t,h=0)=>shape(u,.38*(.62+.38*cos(tau*u))*t,.008+.004*sin(t*PI)+h);
    facing(g,textile('#f5b456','plush','杏黄肩头'),join,.014,.09,{cols,rows:7,radial:false});
    stitch(g,floss('#e19942'),u=>join(u,.946,.004),38,.00236);
  }
  if(n===318){
    const white=floss('#fff7e6'),shade=floss('#bccbd7');
    const f=(u,v,h=0)=>{
      const {P,N}=section(s>0?.227+.154*u:.773-.154*u,.171+.483*v);
      return P.addScaledVector(N,.009+h).toArray();
    };
    for(let j=0;j<3;j++)cord(g,shade,t=>f(1.04*t-.527,.84+.071*j+.031*sin(t*PI*5+j),.004),.0034,26);
    if(s>0){
      const indigo=floss('#182536');
      for(const direction of sides)for(let k=0;k<6;k++){
        const ink=k%3?white:shade;
        cord(g,ink,t=>f(-.04+direction*(.118+.355*t-.016*k),.477+.041*k-.316*t-.072*sin(PI*t),.004),.0076,12);
      }
      for(let k=-1;k<=1;k++)cord(g,indigo,t=>f(.102+.184*t,.537+.163*t+.065*k,.004),.006,7);
      for(let k=-2;k<=2;k++)cord(g,white,t=>f((t-.5)*.496,.598+.033*k*sin(PI*t)+.064*t,.004),.0096,12);
      cord(g,white,t=>f(-.139-.053*sin(PI*t),.61-.312*t,.009),.009,12);
      const crown=f(-.139,.308,.014);
      ball(g,floss('#b63026'),crown,[.012,.011,.009]);
      cord(g,indigo,t=>f(-.139-t*.087,.327+.03*t,.016),.0048,7);
    }
  }
  if(n===217){
    const colour=s<0?'#a49c13':'#232331',border=s<0?'#ffdf46':'#9a8582';
    const mark=(u,v,h=0)=>{
      const q=(s>0?.203:.797)+(u-.5)*.104*(1-.134*cos(PI*v)**6);
      const {P,N}=section(q,.233+.406*v);
      return P.addScaledVector(N,.019+h+.004*sin(PI*v)).toArray();
    };
    facing(g,textile(colour,'canvas','户外袖章'),mark,.022,.11,{cols:11,rows:10,radial:false,loop:false});
    const thread=floss(border);
    for(const v of [.083,.929])cord(g,thread,t=>mark(t,v,.003),.0049,17);
    for(const u of [.071,.926])stitch(g,thread,t=>mark(u,t,.004),8,.0026);
    if(s>0)for(const v of [.24,.397,.561,.728])cord(g,thread,t=>mark(.197+.609*t,v,.004),.0039,11);
    else cord(g,thread,t=>mark(.5+.239*cos(t*tau),.5+.261*sin(t*tau),.004),.0049,27,true);
  }
  if(n===170){
    const bronze=floss('#f2b83f'),vermillion=floss('#cf281a'),cream=floss('#ffdc87');
    for(const v of [.127,.641,.751])cord(g,v===.751?vermillion:bronze,t=>shape(t,v,.006),.0062,cols,true);
    for(let k=0;k<12;k++){
      const q=(k+.44)/12;
      for(let j=0;j<6;j++){
        const a=tau*j/6;
        cord(g,j%2?bronze:cream,t=>shape(q+.021*t*cos(a),.381+.136*t*sin(a),.006+.002*sin(t*PI)),.0059,7);
      }
      ball(g,bronze,shape(q,.389,.014),[.009,.009,.011]);
    }
    cord(g,cream,t=>C(t,.496+.244*cos(tau*15*t),.006),.0039,175,true);
  }
  if(n===168||n===169){
    const trim=floss('#ecdcc7');
    for(const y of n===168?[.731,.805]:[.349,.789])cord(g,trim,u=>shape(u,y,.005),.0044,cols,true);
    if(n===169){
      const pink=floss('#ef6792'),candy=floss('#ffb1c2'),gold=floss('#ffd05c'),leaf=floss('#90b477');
      for(let k=0;k<13;k++){
        const a=(k+.44)/13;
        for(const s of sides)cord(g,leaf,t=>shape(a+.034+t*.007,.543+s*.124*t,.0038),.0058,7);
        for(let i=0;i<8;i++){
          const alpha=i*PI/4;
          cord(g,i%2?pink:candy,t=>shape(a+.024*t*cos(alpha),.562+.128*t*sin(alpha),.0045+.0026*sin(t*PI)),.0074,6);
        }
        ball(g,gold,shape(a,.562,.009),[.011,.011,.010]);
      }
    }
  }
  if(n===457)cord(g,floss('#14203e'),t=>C(t,.48,.006),.0095,cols,true);
  if(n===408||n===416||n===497)castOn(g,main,(u,v,d)=>shape(u,.049+.751*v,d+.002),17,4,.0095,u=>abs(u-.5)<.112);
  if(n===426){
    const border=(u,t,h=0)=>shape(u,.42+t*.436-.188*cos(5*tau*u)*(1-t),.012+h);
    facing(g,textile('#43497f','satin','江水袖缘'),border,.014,.12,{cols:94,rows:6,radial:false});
    for(const j of [.084,.268,.44])cord(g,floss('#d8d4de'),u=>border(u,j,.002),.0036,116,true);
  }
  if(n===400){
    // The waterproof blue insert replaces the last courses of the orange
    // shell. Keep a common stitch line when the elbow bends.
    const blue=textile('#153e95','shell','滑雪服袖片');
    const primary=arm.geometry,insert=primary.clone(),indices=primary.index.array;
    const split=round(rows*(turn-1.04*(1-turn))/turn);
    insert.userData={...primary.userData};
    primary.setIndex(Array.from(indices.subarray(0,6*cols*split)));
    insert.setIndex(Array.from(indices.subarray(6*cols*split)));
    primary.userData.pileCount=primary.index.count;
    insert.userData.pileCount=insert.index.count;
    const strip=new T.Mesh(insert,blue);
    strip.userData.sleevePart='insert';
    g.add(strip);
    stitch(g,floss('#5790c9'),t=>shape(t,(split+.45)*turn/rows,.003),46,.0021);
  }
  if(n===350){
    const red=textile('#cd112a','satin','袖口红线');
    for(const t of [.04,.94])cord(g,red,u=>C(u,t,.005),.0066,cols,true);
  }
  if(ornate){
    const second=textile(n===9?'#eda556':n===291?'#639bad':trim,'satin','袖口嵌绳');
    for(const t of [.08,.925])cord(g,second,u=>C(u,t,.004),.0046,cols,true);
  }
  if(!cuffFur)stitch(g,line,u=>C(u,sport?.41:.52,.0035),37,.00245,.63);
  if(cuffFur)cord(g,textile('#efd7b4','plush','袖口绒衬'),u=>C(u,.96,0),.008,cols,true);
  const petals=detail.find(d=>d.startsWith('flowers,'));
  if(petals||sleeve==='petal'&&![422,433].includes(n)){
    const thread=textile(n===273?'#ffebc7':n===166?'#e54621':sleeve==='petal'?'#f294a4':[25,26].includes(n)?'#1f529f':trim,'floss','袖口花绣');
    const seeds=textile('#edb151','floss','花蕊');
    const count=petals?+petals.split(',')[1]:6;
    for(let k=0;k<count;k++){
      const a=(k+.72)/count;
      if(abs(a-.50)<.082)continue;
      for(let j=0;j<5;j++){
        const theta=tau*j/5;
        const petal=(u)=>shape(a+.022*cos(theta)*u,.535+.129*sin(theta)*u,.006+.004*sin(u*PI));
        cord(g,thread,petal,.0079,6);
      }
      ball(g,seeds,shape(a,.535,.012),[.008,.008,.008]);
    }
  }
  if([139,161,162,163].includes(n)){
    const white=textile('#fdf0df','jersey','水手袖条');
    for(const height of (n===162||n===163?[.246,.535,.836]:[.654])){
      const stripe=(u,t,h=0)=>shape(u,height-.073+t*.123,.006+.003*sin(t*PI)+h);
      facing(g,white,stripe,.012,.045,{cols,rows:3,radial:false});
    }
  }
  if(n===288||n===290||n===291){
    const lip=textile(n===288?'#f9e5c7':main,fabric,'叠袖边');
    for(let j=0;j<(n===288?3:1);j++){
      const rim=(u,t,h=0)=>shape(u,.413+j*.16+.164*t,.008+.016*sin(t*PI)+h);
      facing(g,lip,rim,.016,.047,{cols,rows:5,radial:false});
      stitch(g,line,u=>rim(u,.873,.004),34,.0025);
    }
  }
  if(n===321||n===322){
    const color=textile('#fff0d7',n===322?'knit':'flannel','袖上间条');
    const fn=(u,t,h=0)=>shape(u,.339+(n===321?.17:.265)*t,.006+h);
    facing(g,color,fn,.011,.058,{cols,rows:4,radial:false});
    if(n===321)stitch(g,color,u=>fn(u,.913,.003),33,.0025);
  }
  if(n===25||n===89){
    const color=floss(n===25?'#2c5ba2':'#f3e7d1');
    for(let i=0;i<(n===25?2:3);i++){
      cord(g,color,u=>shape(u,(n===25?.681:.449)+i*(n===25?.081:.117)+(n===25?0:.033*sin(10*tau*u)),.004),.0041,87,true);
    }
  }
  if(n===46)for(let k=0;k<6;k++){
    const a=(k+.45)/6;
    for(let j=0;j<7;j++)cord(g,floss('#fff6df'),t=>shape(a+t*.023*cos(j*tau/7),.468+t*.13*sin(j*tau/7),.004),.0049,6);
    ball(g,floss('#ffbd3c'),shape(a,.468,.006),[.011,.011,.009]);
  }
  if(n===280){
    const frames=textile('#efdfc7','satin','袖口胶片');
    const ink=textile('#12183a','twill','胶片分格');
    const strip=(u,v,h=0)=>shape(u,.192+.51*v,.012+h);
    facing(g,frames,strip,.012,.123,{cols,rows:5,radial:false});
    for(const v of [.13,.87])stitch(g,ink,u=>strip(u,v,.004),43,.00486,.57);
    for(let i=0;i<14;i++)if(abs(i-7)>1)cord(g,ink,t=>strip(i/14,t,.003),.0066,8);
  }
  const lower=.5;
  cord(g,textile(darken(main,.88),fabric,'袖底缝'),t=>shape(lower+.009*sin(t*PI),t*turn,.0006),.0027,16);
  // Include every row of cuff piping, embroidery and binding in the
  // sleeve assembly even on the shirts underneath a pair of overalls.
  for(let i=g.children.indexOf(arm);i<g.children.length;i++)
    g.children[i].userData.sleeveAssembly=arm.id;
  return true;
}

// Two shaped leg openings meeting a separate gusset. Both upper contours
// sink just under the body panel, instead of cutting across its hem.
export function trousers(g,row,bottom,hem){
  const {finish,n,dye}=row;
  const romper=row.type==='bib'||[308,316].includes(n),turn=romper||finish.edge==='welt';
  const tint=finish.detail.find(d=>d.startsWith('trousers,'))?.split(',')[1];
  const tone=tint?'#'+tint:romper?dye:row.cuff;
  const weave=n===513?'flannel':n===506?'linen':n===509?'slub':n===508?'knit':n===485?'flannel':n===489?'curls':n===464?'flannel':romper?finish.fabric:finish.fabric==='brocade'?'velvet':finish.fabric;
  const mat=textile(tone,weave,'裤片'),cuff=textile([142,156].includes(n)?'#ffefd9':n===140?'#b9b8ac':blend(tone,'#ffe1b7',turn?.022:.014),[142,156].includes(n)?'boucle':n===140?'satin':weave,'裤脚翻边');
  const thread=floss(blend(tone,'#ffeac4',turn?.46:.29));
  const length=n===161?.205:n===318?.165:n===570?.229:n===506?.293:n===509?.262:n===508?.173:romper?.097:.131;
  const crotch=loft(g,mat,[[bottom-length+.022,.035,.197],[bottom-length+.045,.087,.323],
    [bottom-length+.073,.102,.383],[bottom+.009,.161,.407],[bottom+.055,.16,.414]],.73,36);
  sew(crotch,.018,{radial:true,steps:3,lining:.54});
  crotch.userData.gusset=true;
  shade(crotch,(x,y)=>.57+.18*ease(y,bottom-length,bottom));
  for(const sign of sides){
    const leg=new T.Group();leg.scale.x=sign;g.add(leg);
    const shape=(u,v,h=0)=>{
      const a=tau*(u-.095),b=min(1.9999/3,u)*1.5*PI;
      const z=sp(cos(a),.86),sx=sin(a);
      const inner=sx<0?-(max(0,1-abs(z)**5.2)**(1/5.2)):sp(sx,.82);
      const elastic=n===570?.076*max(0,sin(PI*v))**.761+.01*cos(13*a+.42*v)-.045*(1-v)**5:n===509?.045*sin(PI*v)+.037*cos(11*a+.32*sin(PI*v))-.019*cos(a*22)*sin(PI*v)-.046*(1-v)**6:n===508?.028*sin(v*PI)-.018*cos(a*15)*(1-v)-.024*(1-v)**5:n===464?(.016*sin(a*18+2*tau*u)-.012)*(1-ease(v,.06,.413)):0;
      const x=n===570?.272+(.261+h+(inner<0?-.006:elastic))*inner:.271+(.269+h+elastic)*inner;
      const flare=.004*sin(a*5+.5+sign*.69);
      const p=hem(sign*b),rise=ease(v,.14,.95);
      const dest=u<2/3?[max(.001,abs(p[0])-.024),p[2]*.944]:[.003,-.398*cos(PI*3*(u-2/3))];
      const waft=.008*sin(3*a+.9*sign)*sin(v*PI);
      const X=mix(x,dest[0],rise);
      const Y=bottom-length+(length+.051)*v+(1-rise)*(.013*inner*-1+.005*cos(4*a)+.008*(1-abs(inner)))+.003*sign*(1-v);
      const gathering=n===570?(.036*cos(16*a+.68*sin(PI*v))-.048*sin(32*a+1.12*sin(PI*v))*.342)*max(0,sin(PI*v))**.633:0;
      const Z=mix((.411+h+flare+waft+elastic+gathering-.047*(n===570&&inner<0?inner**6:0))*z,dest[1],rise);
      return [X,Y,Z];
    };
    const piece=panel(leg,mat,n===509||n===570?108:64,n===509||n===570?16:9,shape,1,.16,true);
    shade(piece,(x,y,z)=>.77-.19*(1-ease(x,0,.13))-.21*ease(y,bottom-.056,bottom));
    sew(piece,.026,{radial:true,cx:.272,steps:4,lining:.52});
    const path=(u,t,l=0)=>{
      const v=t*(n===6?.509:n===217?.437:n===161?.181:n===318?.179:n===506?.247:n===570?.123:n===509?.146:n===508?.232:turn?.53:.29)-.016;
      const [x,y,z]=shape(u,v,.013+.005*sin(PI*t)+l);
      return [max(.001,x),y-.005+.004*cos(tau*3*u),z];
    };
    facing(leg,cuff,path,turn?.032:.023,.086,{cols:n===509||n===570?108:64,cx:.269,rows:5});
    stitch(leg,thread,u=>path(u,turn?.693:.48,.0037),52,.0025);
    if(n===161&&sign===1){
      // Register the lettering on the right leg. The waistband and
      // turned cuff remain free, including when the hips are animated.
      // The cut gathers at the side. Lay out the type at uniform spacing
      // on the front, then project each sample onto the trouser surface.
      const label=(u,v,d=0)=>{
        const x=.158+.205*u,y=bottom-.024-.109*v+.004*u;
        let t=.67-.421*v,s=.1;
        for(let j=0;j<3;j++){
          let lo=.014,hi=.246;
          for(let k=0;k<16;k++){
            s=(lo+hi)*.5;
            if(shape(s,t)[0]<x)lo=s;else hi=s;
          }
          t+=(y-shape(s,t)[1])/(length+.051);
        }
        const z=shape(s,t)[2]+.009+.004*sin(PI*u)*sin(PI*v);
        return [x,y,z+d];
      };
      emblem({g:leg,row,mat:textile},label,'#112655','青岛原绣',1,.016,true);
      for(const t of [.018,.981])stitch(leg,floss('#48618b'),u=>label(u,t,.0026),18,.0018);
    }
    if(n===318){
      const cloud=floss('#f7edde');
      for(const side of sides){
        cord(leg,cloud,t=>{
          const a=PI*t*2.46,r=.028*t;
          return shape(.104+side*(.029+r*sin(a)),.351+.091*t*cos(a),.021);
        },.0059,28);
        cord(leg,cloud,t=>shape(.104+side*(.051+t*.021),.376-.059*sin(PI*t),.021),.0056,13);
      }
      cord(leg,cloud,t=>shape(.073+.062*t,.336+.104*sin(PI*t),.021),.0061,17);
    }
    if(n===6||n===217){
      const line=floss(n===6?'#e4a62e':'#eec075');
      // Space the ornament along the actual hem, including the in-leg seam.
      const lengths=[0],p=t=>new T.Vector3(...path(t,.51));
      for(let i=1;i<=384;i++)lengths[i]=lengths[i-1]+p(i/384).distanceTo(p((i-1)/384));
      const grid=(t,v,d=.0042)=>{
        const length=t*lengths[384];
        let j=0;
        while(j<383&&lengths[j+1]<length)j++;
        const u=(j+(length-lengths[j])/max(.00001,lengths[j+1]-lengths[j]))/384;
        return path(u,.068+.89*v,d);
      };
      for(const v of [0,1])cord(leg,line,t=>grid(t,v),.0036,132,true);
      if(n===6){
        for(let i=0;i<29;i++){
          const loop=[[0,.87],[.08,.87],[.08,.15],[.9,.15],[.9,.71],[.393,.71],[.393,.42],[.663,.42]];
          const pts=[];
          for(let j=1;j<loop.length;j++){
            const [u,v]=loop[j-1],[w,r]=loop[j];
            for(let k=0;k<5;k++)pts.push(grid((i+mix(u,w,k/5))/29,mix(v,r,k/5)));
          }
          cord(leg,line,pts,.00367,37);
        }
      }else for(const v of [.389,.689])cord(leg,line,t=>grid(t,v+.142*sin(21*tau*t)),.00257,224,true);
    }
    if(finish.edge==='gold'||finish.detail.includes('goldband')){
      const gold=textile(row.trim,'brocade','裤口金线');
      cord(leg,gold,u=>path(u,.25,.003),.007,54,true);
    }
  }
}
