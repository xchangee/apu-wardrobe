// The chest appliqués have their own local rectangle (204..596) in the
// original chart. Follow their front, including the rounded outside corners.
// Keep the photographed embroidery as the underlay between raised stitches.
import {cord,stitch,floss,push,tau} from './city-seams.js';
import {textile} from './city-drape.js';
import {ball} from './tailor.js';
const {PI,sin,cos}=Math;
export function embroiderBadge(g,n,patch){
  const pt=(x,y,h=.005)=>patch((x-204)/392,1-y/256,h);
  const thread=(color,r,p,h=.005)=>cord(g,floss(color),p.map(([x,y,z=h])=>pt(x,y,z)),r,Math.max(8,p.length*3));
  const arc=(color,r,fn,steps=22,closed=false)=>cord(g,floss(color),u=>pt(...fn(u)),r,steps,closed);
  const satin=(color,x,y,w,h,angle,z,role)=>{
    const turn=(x-400)*.0029;
    ball(g,textile(color,'satin',role),pt(x,y,z),[w*.002,h*.0015,.008],[0,turn,angle]);
  };
  if(n===21){
    // Sichuan panda. Raised eyelids and pupils are sewn separately. The
    // bamboo changes from under to over each paw, with two joint rings.
    const black='#251f1f',gold='#e5a338';
    for(const s of [-1,1]){
      const x=403+39*s;
      satin(black,x,93,18,19,-s*.69,.008,'熊猫眼圈');
      satin('#110e0e',x-8*s,87,8,9,0,.015,'瞳仁');
      satin('#fffaf1',x-8*s,86,4,4,0,.021,'眼神光');
      arc('#483832',.0039,t=>[403+s*(3+12*t),111+4*sin(t*PI),.008],10);
      arc('#191416',.0056,t=>[403+s*(38+43*t),147+10*sin(t*PI)+15*t,.008],17);
      arc('#f0cc92',.0028,t=>[403+s*(87*cos(t*PI*.55)),94-71*sin(t*PI*.55),.004],28);
      const X=a=>402+s*a;
      const clouds=[[92,82],[86,64],[93,51],[108,51],[116,67],[108,76],[101,73],[101,65]];
      thread(gold,.004,clouds.map(([a,b])=>[X(a),b]));
      thread('#f7bd58',.0042,[[X(51),212],[X(72),225],[X(93),216],[X(99),199],[X(113),198],[X(117),213],[X(110),216]]);
      thread('#fff0b8',.0032,[[X(107),159],[X(119),144],[X(136),149],[X(139),133],[X(156),124]]);
    }
    satin(black,403,103,7,4,0,.009,'熊猫鼻尖');
    const bamboo=t=>[363+58*t,222-87*t,.013+.003*sin(t*PI)];
    arc('#779730',.009,bamboo,20);
    arc('#b4cb5d',.0029,t=>{const [x,y,z]=bamboo(t);return [x-1.3,y-1,z+.009]},22);
    for(const t of [.285,.66]){
      const [x,y,z]=bamboo(t);
      thread('#354527',.0038,[[x-6,y-4,z],[x,y,z+.01],[x+5,y+4,z]]);
    }
    return '熊猫眼圈、竹节与双色如意云头';
  }
  if(n===55){
    // The lettering stays in its original hand. Only the palace is corded.
    const ice='#d5f7ff',blue='#408ebb',steel='#6ab6de';
    for(const [x,y,w,h] of [[279,14,29,98],[336,83,19,62],[222,116,13,64],[361,155,9,52]]){
      for(const s of [-1,1]){
        arc(blue,.0033,t=>[x+s*(w*sin(t*1.84)**1.26*(.47+.55*t)),y+h*t,.006],17);
        arc(ice,.0027,t=>[x+s*w*.50*sin(t*PI*.78),y+6+(h-9)*t,.008],12);
        thread(blue,.003,[[x+s*w*.9,y+h+9],[x+s*w*.85,x===279?175:223]]);
      }
      arc(steel,.0044,t=>[x+(2*t-1)*w,y+h+4-3*sin(PI*t),.007],14);
      for(let j=-1;j<=1;j++)thread(blue,.0031,[[x+j*w*.45,y+h+20],[x+j*w*.45,y+h+39]]);
    }
    for(const [w,h,c] of [[40,66,blue],[34,58,ice],[24,46,steel],[9,15,blue]])
      arc(c,.0039,t=>[276-w*cos(PI*t),237-h*sin(PI*t),.007],26);
    thread('#4e99bf',.0046,[[227,245],[284,242],[329,236],[372,232]]);
    return '冰蓝穹顶、冰柱与拱门双线绣';
  }
  // Wuhan. The roof tips and cables use the coordinates of each storey,
  // leaving the three padded cherry blossoms in front of the lower floor.
  const amber='#c66113',apricot='#ffb633',cream='#fff0ce';
  for(const [j,[y,w]] of [[34,62],[66,71],[95,76],[123,81],[155,87]].entries()){
    const x=302-j*1.16;
    const roof=(t,h)=>[x+w*(t*2-1),y+1.8*cos(6*PI*t)-10*Math.pow(cos(PI*t),14),h];
    arc(amber,.0045,t=>roof(t,.0056),32);
    arc(apricot,.0031,t=>{const [a,b]=roof(t);return [a,b-4,.008]},32);
    for(const s of [-1,1])thread('#bd5516',.0036,[[x+s*w*.4,y+3],[x+s*w*.4,y+18]]);
    for(let i=0;i<3;i++)thread('#813614',.003,[[x+12*(i-1),y+8],[x+12*(i-1),y+15]]);
  }
  for(const s of [-1,1]){
    const x=448+s*19;
    thread(cream,.0053,[[x,72],[x,194]]);
    for(let j=1;j<=4;j++)thread('#f4d5b3',.00275,[[x+s*3,73+14*j],[x+s*(73-12*j),153]]);
  }
  thread(cream,.0058,[[370,160],[447,158],[528,163]]);
  thread('#ffeed4',.005,[[537,8],[539,53]]);
  for(const s of [-1,1])thread('#efd0a7',.0046,[[544+s*7,124],[544+s*14,207]]);
  thread('#f49423',.0066,[[516,97],[539,97],[568,99]]);
  return '黄鹤楼五层飞檐、斜拉索与江岸塔身';
}

export function winterStitch(g,n,shape){
  const ink=floss('#412e20'),ice=floss('#d2efff');
  if(n===207){
    // Reverse stitches branch off the six principal arms on the rib knit.
    for(let k=0;k<6;k++){
      const a=k*PI/3+.53;
      const pos=(r,d=0)=>push(shape(.473+.020*(r*cos(a)-d*sin(a)),.5+.422*(r*sin(a)+d*cos(a))),.010);
      for(const s of [-1,1])cord(g,ice,u=>pos(.286+u*.18,s*.146*u),.0033,7);
      cord(g,floss('#fefffe'),t=>pos(.14+.78*t,.028),.00275,14);
    }
    cord(g,ice,t=>push(shape(.473+.003*cos(t*tau),.5+.061*sin(t*tau)),.013),.0036,16,true);
  }
  if(n===68)for(const [x,scale] of [[.549,.91],[.586,.73]]){
    const bird=(dx,dy)=>push(shape(x+.016*dx*scale,.5+.34*dy*scale),.010);
    for(const d of [-1,1])for(let i=0;i<3;i++)
      cord(g,ink,t=>bird(-.27+t*(.87-i*.11),d*(.188+i*.088+sin(t*1.26)*(.53-i*.06))),.0034,8);
    ball(g,floss('#fcdeb0'),bird(-.52,.13),[.0032,.0032,.0032]);
  }
  if(n===76){
    // A small rapeseed blossom worked into the scarf on the same side
    // as the bouquet in the lamb reference. Leave the hand slot free.
    const pos=(x,y,d=.012)=>push(shape(.580+x*.013,.5+y*.237),d);
    for(const i of [-1,1])cord(g,floss('#71814d'),t=>pos(i*.77*t,-1.25+t*1.11),.0046,11);
    for(const [x,y,size] of [[-.79,.19,.79],[.87,.15,.83],[.03,-.6,.66]]){
      for(let j=0;j<4;j++){
        const a=j*PI/2+.46;
        const mat=textile(j%2?'#ffc638':'#ffd953','satin','油菜花瓣');
        ball(g,mat,pos(x+size*.39*cos(a),y+size*.51*sin(a),.014),[.021*size,.014*size,.009],[0,.43,a]);
      }
      ball(g,floss('#ec9a17'),pos(x,y,.021),[.006,.006,.005]);
    }
  }
}

export function scarfEnds(g,n,face,side){
  const pt=(u,v,d=.004)=>{const p=face(u,v);p[2]+=d;return p};
  if(n===60){
    // Join the striped knit to the existing fringe with white chain loops.
    const ecru=floss('#fff3d2');
    for(let i=0;i<9;i++){
      const mid=(i+.5)/9;
      cord(g,ecru,t=>pt(mid+.044*sin(t*tau),.061-.049*cos(t*tau)),.0038,11,true);
    }
    for(let j=0;j<2;j++)stitch(g,floss('#ed7960'),t=>pt(j?.965:.035,.095+t*.81),14,.0031);
  }
  if(n===68){
    for(const [u,v] of [[.424,.319],[.328,.699],[.724,.647]]){
      const c=floss('#ffe0b5');
      for(let j=0;j<5;j++){
        const a=tau*j/5;
        cord(g,c,t=>pt(u+(.01+.06*t)*cos(a),v+(.01+.06*t)*sin(a),.024-.004*t),.002,6);
      }
    }
  }
  if(n===218){
    const warm=floss('#fff0c8');
    for(const s of [-1,1]){
      // Copy the curve of the original twin quills, then work back along
      // each vane in alternating long and short stitches.
      const x=j=>.5+s*.128+.033*sin(j*.95);
      for(let i=1;i<=6;i++){
        const a=i-.94;
        cord(g,warm,t=>pt(x(a)+s*.074*t,.175+.046*(a+.89*t),.006),.0034,7);
      }
      cord(g,floss(side<0?'#eabb72':'#f5d09b'),t=>pt(x(7*t),.175+t*.322,.007),.00265,20);
    }
  }
}
