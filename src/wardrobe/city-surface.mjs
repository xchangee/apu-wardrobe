// This module is common to the offline page (Canvas + DataTexture) and the
// standalone exporter (decoded JPEGs). Inputs and outputs are top-down RGBA.
import {registeredDye} from './city-registration.mjs';
import {isLabel} from './city-labels.mjs';
import {fibres,dyeSize,printScale} from './city-fabric.mjs';
const {PI,sin,cos,abs,pow,sign,hypot,floor,round,min,max,sqrt}=Math;
const tau=2*PI;
const sp=x=>sign(x)*abs(x)**.85;
const N=2048,arc=new Float32Array(N+1),inverse=new Float32Array(N+1);
let px=0,pz=.422;
for(let i=1;i<=N;i++){
  const a=PI*i/N,x=.54*sp(sin(a)),z=.422*sp(cos(a));
  arc[i]=arc[i-1]+hypot(x-px,z-pz);
  px=x;pz=z;
}
const girth=2*arc[N];
for(let i=1;i<=N;i++)arc[i]/=girth*.5;
for(let i=1,j=0;i<=N;i++){
  while(j<N-1&&arc[j+1]<i/N)j++;
  inverse[i]=(j+(i/N-arc[j])/(arc[j+1]-arc[j]))*PI/N;
}
function read(table,x){
  const k=min(N-1,floor(x));
  return table[k]+(table[k+1]-table[k])*(x-k);
}
export const dressU=a=>.5+.5*sign(a)*read(arc,min(N,abs(a)*N/PI));
const digit=x=>min(255,max(0,round(x)));
const unit=x=>min(1,max(0,x));
const smooth=x=>{x=unit(x);return x*x*(3-2*x)};
const root3=1/Math.sqrt(3);
const rgb=color=>[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
const offsets=new Map();
function grainOffsets(d,len,cycles,phase){
  const key=[d,len,cycles,phase].join();
  if(!offsets.has(key)){
    const a=new Float32Array(len);
    for(let i=0;i<len;i++)a[i]=(d*((i+.5)/len*cycles+phase)+4*d-.5)%d;
    if(offsets.size>180)offsets.delete(offsets.keys().next().value);
    offsets.set(key,a);
  }
  return offsets.get(key);
}
// On these garments the inscription or motif is part of the scarf itself.
// The upper half of the atlas contains a clean underjacket, the lower half
// preserves the registered embroidery of the detachable flap.
export const hasFlaps=row=>isLabel(row.n)||([56,77,149].includes(row.n)&&!row.tucked);
export function clothSurface(row,print,tiles){
  print=registeredDye(row,print);
  if(!hasFlaps(row))return chart(row,print,tiles);
  const reverse=chart({...row,tucked:true},print,tiles),face=chart(row,print,tiles,isLabel(row.n));
  const stack={width:face.width,height:face.height*2};
  for(const key of ['weave','normal','surface']){
    const a=reverse[key],b=face[key],combined=new Uint8ClampedArray(a.length+b.length);
    combined.set(a);combined.set(b,a.length);stack[key]=combined;
  }
  return stack;
}
function chart(row,print,tiles,label=false){
  const {weave,normal,surface}=tiles;
  const style=row.finish,kind=style.fabric;
  const raw=row.type==='badge'||row.type==='scarf';
  // The labels use pixel coordinates on the same normalised chart as the
  // facing. The 3x sampling keeps a one-pixel border under oblique light.
  const W=raw?1440:2304,H=480,L=W*H;
  const stamp=3;
  const b=new Uint8ClampedArray(L*4),n=new Uint8ClampedArray(L*4),o=new Uint8ClampedArray(L*4);
  const height=new Float32Array(L),thread=new Float32Array(L);
  const tile=fibres[kind][1],padded=row.features.includes('shorts')||row.type==='bib';
  const scale=printScale(row),[R,G,B]=rgb(row.dye);
  const width=raw?1.54:girth+(style.flare*.0028);
  const heightRange=raw?.49:padded?.477:min(.743,max(.26,.595+(row.span-209)*.0014));
  const nx=max(1,round(width/tile)),ny=nx*heightRange/width;
  const U=grainOffsets(dyeSize,W,nx,.25),V=grainOffsets(dyeSize,H,ny,.32);
  const front=new Float32Array(W);
  const tall=!raw&&!['apron','bib'].includes(row.type),taper=tall?1.126:1;
  for(let i=0;i<W;i++){
    const t=(i+.5)/W*2-1,a=read(inverse,abs(t)*N);
    const dx=sign(t)*sp(sin(a))*scale;
    front[i]=raw?(i+.5)/W*800-.5:abs(dx)<1.021&&a<1.44?399.5+dx*208:-1;
  }
  const intensity=(style.emboss??100)/100;
  for(let j=0,k=0;j<H;j++){
    const yf=label?(j+.5)/stamp-.5:(1-(1-(j+.5)/H)*taper)*256-.5;
    const chartY=label?yf:row.n===240?yf*.711:row.n===346?yf*.85:row.n===281?yf*.8:row.n===255?yf*.67:row.n===241?yf*.872:row.n===243?yf*.884:row.n===265?yf*.77:row.n===165?yf*.714:row.n===185?yf*.654:row.n===186?yf*.649:row.n===191?yf*.742:row.n===156?yf*.684:row.n===142?yf*.72:yf;
    const Y=max(0,min(254,floor(chartY))),v=unit(chartY-Y),opacity=smooth(1+yf*.105);
    const y0=V[j]|0,yt=V[j]-y0;
    const rowBase=4*dyeSize*y0,rowNext=4*dyeSize*((y0+1)%dyeSize);
    for(let i=0;i<W;i++,k++){
      if(label&&i>=161*stamp){
        const pixel=4*k;
        b[pixel+3]=n[pixel+3]=o[pixel+3]=255;n[pixel]=n[pixel+1]=128;n[pixel+2]=255;o[pixel]=255;o[pixel+1]=198;
        continue;
      }
      let x=front[i];
      if(row.n===318&&(yf<96||yf>226||x<249-22*(yf-96)/118||x>442+17*(yf-96)/116))x=-1;
      if(row.n===198&&(x>560||x>544&&yf>190||(yf<115&&x>233&&x<317)))x=-1;
      if(row.n===217&&yf>43&&yf<208&&Math.abs(x-389)<45+7*(yf/214)**3)x=-1;
      if(row.n===198&&((yf<29&&x<419)||(x<372&&yf>164)||(yf>135&&x<324)||(yf<102&&x<319)||(x>256&&x<487&&Math.abs(yf-205+.46*x)<19)))x=-1;
      if(row.n===138&&yf<166)x=-1;
      if(row.n===6&&yf<113&&((x-400)**2/1674+(yf-69)**2/923>1.06))x=-1;

      if(row.n===121&&(yf>188||yf<23||x>302&&x<506&&yf<94))x=-1;
      if(row.n===266&&x>438&&yf>45&&yf<193)x=-1;
      if(row.n===268&&x>0&&x<320&&yf<204)x=-1;
      if(row.n===296&&x>453&&yf>106)x=800-x;
      if(row.n===317&&x>416&&yf>60)x=800-x;
      if(row.n===221&&x>372&&yf>50&&yf<207)x=752-x;
      if(row.n===229&&x>454&&yf>14&&yf<216)x=-1;
      if(row.n===232&&x>395&&yf>36&&yf<214)x=790-x;
      if(row.n===240&&x>445)x=810-x;
      if(row.n===257&&x>422&&yf>79)x=yf>196?800-x:-1;
      if(row.n===219&&x>473&&yf>121&&yf<232)x=800-x;
      if(row.n===224&&x>485&&yf>125&&yf<218)x=800-x;
      if(row.n===226&&x>480&&yf>147&&yf<237)x=795-x;
      if(row.n===153&&yf<128)x=-1;
      if(row.n===171||row.n===172){if(x>483&&yf>96&&yf<211)x=-1;}
      if(row.n===175&&x<330&&yf>102&&yf<223)x=-1;
      if(row.n===190&&x>460&&yf>105)x=-1;
      if(row.n===201&&x>534&&yf>156)x=-1;
      if(row.n===202&&x>477&&yf>46)x=-1;
      if(row.n===208&&x>430&&yf>85)x=-1;
      if(row.n===180&&x<350&&yf>48)x=-1;
      if(row.n===189&&yf>132&&x>428)x=-1;
      if(row.n===138&&yf>144&&yf<176)x=-1;
      if(row.n===148&&((x>476&&yf<194)||yf>93&&yf<146))x=-1;
      if(row.n===155&&x<320&&yf>54&&yf<207)x=-1;
      if(row.n===159&&(yf<45||abs(x-403)>57&&yf>52&&yf<206))x=-1;
      if(row.n===121&&(x>482&&yf>93||x>434&&yf>104&&yf<152))x=-1;
      if(row.n===122&&x>448&&yf>119)x=-1;
      // Only the tiny chest inscription is photographic. All coloured
      // borders, the frogs and the gourd are stitched to the actual panels.
      if(row.n===125&&(x<395||x>463||yf<23||yf>66))x=-1;
      if(row.n===140&&yf>172)x=-1;
      if(row.n===85&&x<330&&yf>68)x=-1;
      if(row.n===81&&x>340&&x<459&&yf<89)x=-1;

      if(row.n===95&&abs(x-403)<(yf<94?140-yf*.94:59))x=-1;
      if(row.n===106&&yf>61&&abs(x-399)<49+.111*yf)x=-1;
      if(row.n===116&&(yf<91||x>444&&yf>130||x>298&&x<450&&yf>62&&yf<175&&abs(yf-110-(x-350)*.94)<27))x=-1;
      if(row.n===119&&x<382&&yf<231)x=-1;
      if(row.n===65&&yf<57)x=-1;
      if(row.n===70&&yf>106&&yf<148)x=-1;
      if(row.n===72&&yf>89&&yf<125)x=-1;
      if(row.n===74&&yf>130&&yf<164)x=-1;
      if(row.n===42&&((abs(x-402)<52&&yf<196)||(x>436&&yf<147)||yf<55))x=-1;
      if(row.n===44&&x>371&&x<444&&yf<168)x=-1;
      if(row.n===45)x=-1; // Both gold domes, pearl rows and chain borders are sewn.
      if(row.n===46&&yf<146&&x>311&&x<539)x=-1;
      if(row.n===47||row.n===48||row.n===50||row.n===51){
        const base=row.n===51?393:408;
        if(x>base+43&&yf>49)x=2*base-x;
        if(abs(x-base)<46||yf<(row.n===48?55:47))x=-1;
        if(yf>216)x=-1;
      }
      if(row.n===49&&(yf<60||abs(x-414)<61))x=-1;
      if(row.n===49&&x>472&&yf>61)x=800-x;
      if(row.n===52&&(yf<150||x>566||x<220))x=-1;
      if(row.n===53&&(yf<50||yf<123&&x>252&&x<422||yf<177&&abs(x-385)<35))x=-1;
      if(row.n===56&&row.tucked&&x>385)x=255+32*sin(x*.051+.004*yf);
      if(row.n===56&&row.tucked&&yf<76)x=-1;
      if(row.n===57&&yf<79)x=-1;
      if(row.n===57&&x<386&&yf>57)x=-1;
      if(row.n===57&&abs(x-393)<20)x=-1;
      if(row.n===77&&row.tucked&&((x>431&&yf<162)||yf<93))x=-1;
      if(row.n===83&&x>493&&yf<205)x=-1;
      if(row.n===87&&x>484&&yf<215)x=800-x;
      if(row.n===87&&yf<78)x=-1;
      if(row.n===146&&yf>38&&x>480&&x<558&&yf<191)x=914-x;
      if(row.n===147&&(x<294||x>493))x=-1;
      if(row.n===146&&yf<57)x=-1;
      if(row.n===182&&yf>53&&x>450)x=800-x;
      if(row.n===182&&yf<75)x=-1;
      if(row.n===18&&x>449&&yf>105)x=800-x;
      if(row.n===23&&x>340&&x<447&&yf<178)x=-1;
      // Carry the visible mountain slope behind the tassel and out to
      // the facing continuously. Avoid a cut through the middle of a peak.
      if(row.n===24&&x>453&&yf>99)x=453-1.68*(x-453);
      if(row.n===28&&yf<68&&x>437&&x<560)x=785-x;
      if(row.n===30&&yf<115)x=-1;
      if(row.n===31&&((x>313&&x<481&&yf<218)||yf<45))x=-1;
      if(row.n===32&&yf>62&&yf<131&&abs(x-400)<96)x=273;
      if(row.n===36&&((abs(x-400)<78&&yf<186)||(abs(x-400)<24)||yf<52))x=-1;
      if(row.n===37&&yf<88)x=-1;
      if(row.n===3&&((yf<153)||(x>493&&yf>131)))x=yf<153?-1:800-x;
      if(row.n===5&&yf<144)x=-1;
      if(row.n===7&&(yf<58||yf<94&&x>319&&x<492))x=-1;
      if(row.n===7&&yf>196)x=-1;
      if(row.n===9&&yf<60)x=-1;

      if(row.n===11&&yf>127&&yf<166)x=-1;
      if(row.n===12&&(yf<42||x<288&&yf<202))x=-1;
      if(row.n===12&&x<252&&yf<198)x=-1;
      if(row.n===18&&yf>92&&yf<117)x=-1;
      if(row.n===18&&yf<95&&abs(x-399)<77)x=-1;
      if(row.n===332&&((yf<79)||(abs(x-400)<116&&yf<157-37*max(0,(abs(x-400)-54)/61))))x=-1;
      if(row.n===297&&(yf<146||x<303||x>537||(x>436&&yf<181)))x=-1;
      if(row.n===298&&x<321&&yf>151)x=358+31*sin(.05*x);
      if(row.n===298&&yf<41)x=-1;
      if(row.n===281&&x<358&&x>202&&chartY>76&&chartY<186)x=799-x;
      if(row.n===282&&yf<189&&yf>89&&x>=331&&x<473)x=317+6*sin(x*.052);
      if(row.n===284&&(x>354||yf<57))x=-1;
      if(row.n===162&&(yf<98||abs(x-400)>115))x=-1;
      if(row.n===241&&yf<170)x=-1;
      if(row.n===285&&yf<179&&x>525)x=803-x;
      if(row.n===288&&x>515&&yf<134)x=490+(x-515)*.214;
      if(row.n===288&&x<294&&x>160&&yf<134)x=309-(294-x)*.19;
      if(row.n===292&&yf<115&&abs(x-400)>max(0,yf-98))x=-1;
      if(row.n===292&&x>493&&yf>124&&yf<222)x=800-x;
      if(row.n===299&&(x<225||x>570)&&yf<200)x=-1;
      if(row.n===280&&yf<156&&((x-392)/119)**2+((yf-112)/77)**2>1)x=-1;
      if(row.n===280&&yf>32&&yf<91&&x>464&&x<599)x=779-x;
      if(row.n===262&&yf<28&&x>327&&x<457)x=-1;
      if(row.n===262&&yf>211&&x>380&&x<420)x=356;
      if(row.n===264&&yf>221)x=-1;
      if(row.n===275&&x>340&&x<460)x=-1;
      if(row.n===277&&x>407&&yf>89)x=-1;
      if((row.n===278||row.n===279)&&yf<91)x=-1;
      if((row.n===278||row.n===279)&&x>429&&yf>84)x=-1;
      if(row.n===243&&x>217&&x<580&&chartY>124&&chartY<166)x=344+4*sin(x*.17);

      if(row.n===247&&yf<132)x=-1;
      if(row.n===248&&x>375&&yf>89)x=750-x;
      if(row.n===249&&((x-253)/61)**2+((yf-93)/47)**2<1)x=-1;
      if(row.n===251&&x<279)x=-1;
      if(row.n===253&&yf>129&&yf<194&&x>477&&x<549)x=-1;
      if(row.n===255&&chartY<47)x=-1;
      if(row.n===254&&yf>92&&x>=385&&x<586)x=770-x;
      if(row.n===258&&((x>205&&x<596&&yf>23&&yf<145)||(x>337&&x<453&&yf<235)))x=-1;
      if(row.n===259&&yf>82&&x>376)x=761-x;
      if(row.n===259&&yf<84&&x>410)x=791-x;
      if(row.n===205&&yf<155&&x>551)x=-1;
      if(row.n===205&&yf<62&&x>544+.16*yf)x=-1;
      if(row.n===211&&yf>13&&yf<86&&x>329&&x<466&&abs(x-399)>max(0,(yf-57)*1.63))x=-1;
      if(row.n===220&&yf>52&&yf<187&&((yf<129&&x>230&&x<551)||(x>262&&x<357)||(x>433&&x<531)))x=-1;
      if(row.n===231&&x>=390&&yf<204)x=780-x;
      if(row.n===231&&yf>95&&yf<190&&x>315&&x<390&&x<390-max(0,(yf-132)*.67))x=yf<138?267:-1;
      if(row.n===239&&((x>407&&yf>89)||(x>320&&yf>65&&x<442&&x>232+yf&&yf<167)))x=yf<90?330:-1;
      if(row.n===55&&x>467+.516*yf)x=-1;
      if(row.n===55&&yf<39&&x>300&&x<510)x=-1;
      if(row.n===144&&x>497&&yf<169)x=-1;
      if(row.n===148&&x>206&&x<302&&yf>105&&yf<148)x=386;
      if(!label&&(row.n===161||row.n===126))x=-1;
      if(row.n===84&&yf<41)x=-1;
      if(row.n===164&&yf<105)x=-1;
      if(row.n===173&&yf<128)x=-1;
      if(row.n===181&&yf<104)x=-1;
      if(row.n===183&&yf<60)x=-1;
      if(row.n===181&&x>453&&yf<189)x=-1;
      if(row.n===203&&yf<55&&x<246)x=-1;
      if(row.n===191&&x>343&&x<403&&chartY>75)x=806-x;
      if(row.n===195&&x>504&&yf>64){
        x=yf<133?474+18*cos((x-504)*.044):yf<169?461+23*sin((x-509)*.039):yf<222?441+15*sin((x-509)*.047):472;
      }
      if(row.n===196&&x>479&&yf>158)x=471-19*cos((x-471)*.07);
      if(row.n===198&&x>546&&yf<155)x=-1;
      if(row.n===148&&x>471&&yf>139)x=455-(x-470)*.32;
      if(row.n===158&&x>345&&x<461&&yf>20)x=-1;
      if(row.n===173&&x>245&&x<537&&yf>33&&yf<133)x=-1;
      if(label)x=max(0,(i+.5)/stamp-.5);
      const x0=U[i]|0,xt=U[i]-x0,xi=4*x0,xj=4*((x0+1)%dyeSize);
      const s=rowBase+xi,s1=rowBase+xj,s2=rowNext+xi,s3=rowNext+xj,p=k*4;
      const wt0=(1-xt)*(1-yt),wt1=xt*(1-yt),wt2=yt*(1-xt),wt3=xt*yt;
      let r=R,g=G,blue=B,m=0;

      if(row.n===126){
        // The dip-dye follows the entire skirt. The narrow stitched bridge
        // and the waterwheel sit on top of the dye, without a second shadow.
        const bath=smooth((yf-103+4*sin(tau*3*i/W))/86);
        const ochre=smooth((yf-162+3*cos(tau*6*i/W))/83);
        r=R+bath*(247-R)-ochre*7;
        g=G+bath*(213-G)-ochre*47;
        blue=B+bath*(155-B)-ochre*74;
      }
      if(row.n===217&&yf>43&&yf<208&&Math.abs(front[i]-389)<45+7*(yf/214)**3){
        r=235;g=211;blue=177;
      }
      if(row.n===173&&yf<133){
        r=33;g=116;blue=125;
      }
      if(row.n===95&&x<0&&front[i]>214&&front[i]<599){
        const edge=32+max(0,(102-yf)*.94)+max(0,(yf-205)*.19);
        const f=smooth((edge+3-abs(front[i]-403))/5);
        r=R+f*(199-R);g=G+f*(196-G);blue=B+f*(187-B);
      }
      if(!label&&row.n===257&&x<0&&yf>=79&&front[i]>421){
        r=228;g=205;blue=175;
      }
      if(row.n===297&&x<0&&yf>=139&&front[i]>213&&front[i]<594){
        r=213;g=133;blue=77;
      }
      if(x>=0&&opacity>0){
        const X=min(798,floor(x)),idx=4*(Y*800+X),u=x-X,d=idx+3200;
        const t0=(1-u)*(1-v),t1=u*(1-v),t2=(1-u)*v,t3=u*v;
        r+=opacity*(print[idx]*t0+print[idx+4]*t1+print[d]*t2+print[d+4]*t3-R);
        g+=opacity*(print[idx+1]*t0+print[idx+5]*t1+print[d+1]*t2+print[d+5]*t3-G);
        blue+=opacity*(print[idx+2]*t0+print[idx+6]*t1+print[d+2]*t2+print[d+6]*t3-B);
        if(row.n===255&&chartY<89&&x>0&&x<508){
          const f=smooth((chartY-76)/10)*(x<388?1:smooth((g-67)/81))+smooth((chartY-82)/7);
          const a=min(1,f);
          r=R+a*(r-R);g=G+a*(g-G);blue=B+a*(blue-B);
        }
        if(row.n===297){
          const a=smooth((x-303)/28)*smooth((540-x)/21)*smooth((yf-146)/9)*(x>436?smooth((yf-181)/8):1);
          r=213+(r-213)*a;g=133+(g-133)*a;blue=77+(blue-77)*a;
        }
        if(row.n===183&&yf<149){
          const alpha=smooth((yf-60)/88);r=R+(r-R)*alpha;g=G+(g-G)*alpha;blue=B+(blue-B)*alpha;
        }
        if(row.n===55){
          // The embroidered blue tower and dark lettering are stitched into
          // a clean pile backing, leaving out the cord beside the building.
          const alpha=x<391?smooth((blue-r+9)/38):smooth((169-g)/69);
          r=R+(r-R)*alpha;g=G+(g-G)*alpha;blue=B+(blue-B)*alpha;
        }
        if(row.n===9||row.n===12){
          // Retain the embroidered flower heads and architecture but feather
          // the boundaries into the new bodice under the projecting ribbons.
          let alpha=
            row.n===9?smooth((yf-66)/63)*smooth((abs(x-394)-62)/29)*smooth((225-yf)/15):
            smooth((yf-42)/29)*smooth((x-286)/27);
          if(row.n===9)alpha*=smooth((yf-91)/32)*smooth((x-204)/48)*smooth((589-x)/52);
          if(row.n===12)alpha*=max(smooth((yf-161)/26),smooth((x-402)/45));
          r=R+alpha*(r-R);g=G+alpha*(g-G);blue=B+alpha*(blue-B);
        }
        if(row.n===23||row.n===24){
          const f=row.n===23&&yf<45?smooth((yf-17)/27):
             row.n===24?smooth((x-197)/43)*smooth((605-x)/39)*smooth((yf-3)/25)*smooth((abs(yf-79)-13)/14):1;
          r=R+f*(r-R);g=G+f*(g-G);blue=B+f*(blue-B);
        }
        if(row.n===140||row.n===178){
          // Fade away the photographed harness and knotted collar under
          // their sewn counterparts. Retain the badge and skyline.
          const f=row.n===140?
            smooth((yf-36)/10)*smooth((139-yf)/9)*smooth((x-320)/11)*smooth((469-x)/12):
            smooth((yf-112)/16)*smooth((x-226)/26)*smooth((600-x)/19)*smooth((213-6*smooth((x-365)/220)-yf)/6);
          r=R+f*(r-R);g=G+f*(g-G);blue=B+f*(blue-B);
        }
        if(row.n===83||row.n===146||row.n===147){
          const a=row.n===83?smooth((493-x)/22)+smooth((yf-205)/22):
            row.n===146?smooth((yf-165)/30)+smooth((516-x)/23):smooth((x-294)/22)*smooth((493-x)/24);
          const f=Math.min(1,a);
          r=R+f*(r-R);g=G+f*(g-G);blue=B+f*(blue-B);
        }
        if(row.n===121||row.n===125||row.n===122||row.n===148||row.n===155){
          const f=row.n===121?1-smooth((x-445)/37)*smooth((yf-90)/21):
            row.n===125?smooth((blue-57)/96)*smooth((x-395)/6)*smooth((463-x)/6)*smooth((yf-23)/5)*smooth((66-yf)/6):
            row.n===122?1-smooth((x-425)/23)*smooth((yf-101)/18):
            row.n===148?smooth((x-222)/30)*smooth((501-x)/57)*smooth((abs(yf-119)-26)/26):
            1-smooth((368-x)/48)*smooth((yf-27)/31)*smooth((227-yf)/17);
          r=R+(r-R)*f;g=G+(g-G)*f;blue=B+(blue-B)*f;
        }
        if(!label&&(row.n===221||row.n===229||row.n===232||row.n===257)){
          const a=front[i],f=row.n===221?1-smooth((a-353)/36)*smooth((yf-32)/20)*smooth((107-yf)/17):
            row.n===232?1-smooth((a-355)/97)*smooth((yf-21)/35)*smooth((225-yf)/24)*smooth((558-a)/26):
            row.n===229?max(smooth((yf-173)/39),smooth((454-a)/32)):
            1-smooth((a-384)/40)*smooth((yf-57)/27)*smooth((178-yf)/16);
          const base=row.n===257?[226,205,174]:[R,G,B];
          const mixF=min(1,f);
          r=base[0]+mixF*(r-base[0]);g=base[1]+mixF*(g-base[1]);blue=base[2]+mixF*(blue-base[2]);
        }
        if(row.n===284){
          const f=smooth((354-x)/26)*smooth((yf-53)/38)*smooth((231-yf)/19);
          r=R+f*(r-R);g=G+f*(g-G);blue=B+f*(blue-B);
        }
        if(label&&row.n===161&&yf>77&&yf<92){
          // The original lettering follows a slanted edge of the shorts.
          const f=smooth((yf-89+(x-11)*.13)/2.1);
          r=18+f*(r-18);g=36+f*(g-36);blue=78+f*(blue-78);
        }
        if(row.n===18&&yf<99){
          const f=smooth((abs(x-399)-77)/19)*smooth((168-abs(x-399))/25)*smooth((110-yf)/19);
          r=R+(r-R)*f;g=G+(g-G)*f;blue=B+(blue-B)*f;
        }
        if(row.n===84){
          const f=smooth((yf-41)/23);
          r=R+(r-R)*f;g=G+(g-G)*f;blue=B+(blue-B)*f;
        }

        // Chromatic contrast discriminates a coloured appliqué from a mere
        // variation in the brightness of the same yarn.
        const dr=r-R,dg=g-G,db=blue-B;
        const tone=(dr+dg+db)/3;
        const hue=max(dr,dg,db)-min(dr,dg,db);
        const dcol=sqrt(dr*dr+dg*dg+db*db)*root3;
        m=smooth((dcol+.34*hue-17)/68)*intensity;
        const silk=(r*.29+g*.59+blue*.12)/255;
        const ply=cos(tau*(.172*i+.083*j+(.032*dr+.017*db)*.149+.127*sin(.104*j+.057*i)));
        height[k]=m*(.81+.59*silk+.107*ply)+.0021*tone;
        thread[k]=m;
      }
      const fibre=weave[s]*wt0+weave[s1]*wt1+weave[s2]*wt2+weave[s3]*wt3;
      const pigment=(fibre/255-.925)*(1.103-.73*m)+.975;
      b[p]=digit(r*pigment);b[p+1]=digit(g*pigment);b[p+2]=digit(blue*pigment);b[p+3]=255;
      for(let c=0;c<3;c++)n[p+c]=normal[s+c]*wt0+normal[s1+c]*wt1+normal[s2+c]*wt2+normal[s3+c]*wt3;
      for(let c=0;c<2;c++)o[p+c]=surface[s+c]*wt0+surface[s1+c]*wt1+surface[s2+c]*wt2+surface[s3+c]*wt3;
      n[p+3]=o[p+3]=255;
    }
  }
  // Satin-thread ridges, a round shoulder on the appliqué, and a narrow
  // darker foot where it meets the ground fabric. Never bake directional light.
  for(let j=2,k=2*W;j<H-2;j++){
    k++;
    for(let i=1;i<W-1;i++,k++){
      const m=thread[k],h=height[k];
      if(!m&&h===0)continue;
      const a=height[k-1],b1=height[k+1],c=height[k-W],d=height[k+W];
      const l=(a+b1+c+d)*.25;
      const pit=max(0,l-h),p=k*4;
      const weight=1.09-.735*m;
      // Broader derivatives round off the edge of a padded motif. Keep a
      // fine directional ply over the satin fill, including on light thread.
      const x=weight*(n[p]-128)/127+.806*(a-b1)+.213*(height[k-1-W]+height[k-1+W]-height[k+1-W]-height[k+1+W]);
      const y=weight*(n[p+1]-128)/127+.745*(c-d)+.232*(height[k-2*W]-height[k+2*W]);
      const length=127/sqrt(1+x*x+y*y);
      n[p]=digit(128+x*length);n[p+1]=digit(128+y*length);n[p+2]=digit(128+length);
      const shade=1-min(.192,pit*.48)+.026*m*cos(tau*(.172*i+.083*j+.127*sin(.104*j+.057*i)));
      b[p]*=shade;b[p+1]*=shade;b[p+2]*=shade;
      o[p]=digit(o[p]*(1-.52*pit));
      o[p+1]=digit(o[p+1]*(1-.78*m)+m*117);
    }
    k++;
  }
  return {width:W,height:H,weave:b,normal:n,surface:o};
}
