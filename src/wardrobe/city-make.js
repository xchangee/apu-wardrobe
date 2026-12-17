// Measurements below are in the common source chart, never in screen space.
import * as T from 'three';
import {knotted} from './city-fastening.js';
import {needle,tassel,frog,pocket,clothBow,milk,ivory,gold} from './city-needle.js';
import {sash,neckWrap,shoulderCape} from './city-layers.js';
import {ball,solid,shade,put} from './tailor.js';
import {cord,floss,stitch,mix,tau,sides,sp,blend} from './city-seams.js';
import {textile} from './city-drape.js';
const {PI,max,min,sin,cos,abs,round}=Math;
const col=(hex,d)=>!hex||hex==='-'?d:'#'+hex;
const knit='#ecdac3';
function waistMedal(B,x,y,r,c,h=.026,ring=true){
  const {g,at,tilt,line}=B;
  const p=at(x,y,h),yaw=tilt(x,y);
  const brass=solid(c,.49,.27),dark=solid(blend(c,'#813915',.52),.43,.36);
  const frame=new T.Group();frame.position.set(...p);frame.rotation.y=yaw;g.add(frame);
  if(ring){
    const clasp=floss(blend(c,'#8a542d',.36));
    cord(g,clasp,[at(x-2,y,.001),[p[0],p[1]+.69*r,p[2]+.008],at(x+2,y,.001)],.0046,10);
  }else{
    // Short brass shank, sunk into the bodice instead of a floating disk.
    ball(g,dark,at(x,y,.44*h),[r*.346,r*.346,h*.68]);
  }
  if(!ring)ball(frame,brass,[0,0,0],[r,r,.012]);
  const rim=new T.TorusGeometry(r*.84,r*.125,7,26);
  put(frame,rim,brass,[0,0,.012]);
  if(!ring){
    ball(frame,dark,[0,0,.008],[r*.47,r*.47,.0076]);
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      const bead=ball(frame,brass,[r*.275*cos(a),r*.275*sin(a),.015],[r*.199,r*.108,.005],[0,0,a]);
    }
  }else ball(frame,brass,[0,r*.68,0],[r*.52,r*.28,r*.3]);
}
function zip(B,data){
  const {line,tack,row}=B;
  const [x,start,end,hex,thread]=data,c=col(hex,row.trim),d=col(thread,ivory);
  for(const side of sides){
    const track=t=>[x*1+side*(6.7+3*(1-t)**9),mix(+start,+end,t),.017];
    line(c,track,.012,30);
    tack(d,track,18,.003);
  }
  line(d,t=>[+x,mix(+start,+end,t),.019],.0043,22);
  waistMedal(B,+x,+start+9,.019,c,.027,true);
}
function coveredButton(B,x,y,r,color,h=.027,style='cross'){
  const {g,at,tilt,mat}=B;
  B.fasten(blend(color,'#714022',.24),x,y,h,min(.007,r*.29));
  const group=new T.Group();g.add(group);
  group.position.set(...at(x,y,h));group.rotation.y=tilt(x,y);
  const rim=mat(color,'velvet','包布纽扣'),thread=floss(blend(color,ivory,.47));
  ball(group,rim,[0,0,0],[r,r,r*.48]);
  cord(group,rim,t=>[r*.779*cos(t*tau),r*.779*sin(t*tau),r*.321],r*.093,22,true);
  for(const s of sides){
    const d=style==='bar'?.11:0;
    cord(group,thread,[[-r*.27,r*(.236*s+d),r*.379],[0,0,r*.576],[r*.27,r*(-.236*s+d),r*.379]],.0025,6);
  }
}
function badge(B,x,y,w,c){
  const {patch,line,bead}=B;
  const path=(u,v,d=0)=>[x+w*(u-.5),y+w*.48*(v-.5),.018+d];
  patch(c,(u,v)=>path(u,v),.016,9,5,'canvas','刺绣章');
  for(const v of [.08,.92])line(ivory,u=>path(u,v,.002),.0028,7);
}
function chain(B,x,y,rise,width,count,c,r){
  const lace=blend(c,'#8a4c16',.35);
  B.line(lace,t=>[x+(t-.5)*width,y-rise*(t*2-1)**2,.025],.0043,Math.max(count*3,16));
  for(const s of sides)B.fasten(lace,x+s*width*.5,y-rise,.025,.004);
  for(let i=0;i<count;i++){
    const t=i/(count-1),a=t*2-1,v=y-rise*a*a;
    B.bead(c,x+a*width*.5,v,.025,r*(i%2?.84:1),.23);
  }
}
function trimLine(B,data){
  const [hex,w,...nums]=data,p=[];
  for(let i=0;i<nums.length;i+=2)p.push([+nums[i],+nums[i+1]]);
  B.rope(col(hex,B.row.trim),+w/1000,p,min(.01,+w*.77/1000));
}
function flap(B,data){
  const [x,y,w,h,tone,thread]=data,color=col(tone,B.row.dye),c=col(thread,blend(color,ivory,.38));
  pocket(B,color,+x,+y,+w,+h,.019,c,.134);
  const outline=(u,v,z=0)=>[+x+w*(u-.5),+y+h*v*.39+3*sin(u*PI)*v,.037+.007*sin(v*PI)+z];
  B.patch(color,(u,v)=>outline(u,v),.019,14,6);
  B.tack(c,t=>outline(t,.721,.004),10);
}
function snow(B,x,y,r,c){
  const {line,bead}=B;
  const frost=floss(c),white=floss(blend(c,'#fff9ec',.56));
  const size=min(1.18,.73+r/93);
  for(let i=0;i<6;i++){
    const a=tau*i/6+.014;
    const p=(t,d=0,z=0)=>[x+cos(a)*r*t-sin(a)*d,y+sin(a)*r*t+cos(a)*d,.009+z];
    line(frost,t=>p(t),.00436*size,8);
    for(const s of sides)for(const v of (r>26?[.362,.674]:[.51])){
      line(white,t=>p(v+t*.172,s*t*r*.189,.002*sin(PI*t)),.00336*size,5);
    }
    bead(frost,...p(.984),.0047*size);
  }
  bead(c,x,y,.013,.0083*size);
}
function mark(B,op,data){
  const {row,g,at,tilt,mat,rope,patch,line,tack,ribbon,flower,bead}=B;
  const {dye,trim}=row;
  const [x,y,r,h]=data.map(Number);
  switch(op){
  case 'sash':case 'braid':return sash(B,data);
  case 'star':{
    const q=col(data[3],gold),level=.032;
    B.fasten(q,x,y,level+.01,.005);
    for(let i=0;i<5;i++){
      const a=tau*i/5-PI/2;
      const petal=(u,t)=>{
        const d=(u-.5)*r*(.487-.456*t);
        return [x+r*.50*t*cos(a)-d*sin(a),y+r*.50*t*sin(a)+d*cos(a),level+.008*sin(PI*u)+.01*(1-t)];
      };
      patch(q,petal,.011,4,6,'satin','星形绣');
    }
    break;
  }
  case 'knot':case 'link1':case 'link2':case 'link3':case 'link4':case 'link5':{
    const count=Number(op.at(-1))||1;
    const style=({42:'cotton',54:'cotton',81:'coil',107:'cotton',108:'cotton',110:'cotton',
      154:'brass',156:'coil',184:'brass',193:'cotton',194:'brass',195:'coil',199:'coil',200:'brass',
      201:'brass',203:'coil',204:'coil',205:'coil',251:'brass',256:'coil',263:'flower',265:'round'})[row.n];
    for(let i=0;i<count;i++){
      const yy=y+i*(h||0);
      if(style==='flower'){
        line('#c17c36',t=>[x+52*t,yy+2*sin(t*PI),.022],.0082,14);
        flower(x,yy,53,col(data[4],trim),'#763c20',.029,6);
      }else if(style==='round'){
        const dye=col(data[4],trim);
        line(dye,t=>[x+58*t-7,yy,.023],.0079,15);
        line(dye,t=>[x+18*cos(t*tau),yy+13*sin(t*tau),.026],.0085,25,true);
        bead(dye,x,yy,.031,.014);
      }else if(style)knotted(B,x,yy,r,col(data[4],trim),.028,style);
      else frog(B,x,yy,r,col(data[4],trim),.024);
    }
    break;
  }
  case 'buttons':{
    for(let i=0;i<r;i++)coveredButton(B,x,y+i*h,(+data[5]||17)/1000,col(data[4],trim));
    break;
  }
  case 'medal':case 'ring':return waistMedal(B,x,y,r/1000,col(data[3],gold),.026,op==='ring');
  case 'bow':return clothBow(B,x,y,r,col(data[3],trim),.027,'satin',data[4]===undefined?.42:+data[4]);
  case 'tuft':return tassel(B,x,y,r,col(data[3],trim),.034);
  case 'bead':{
    const color=col(data[3],trim);
    B.fasten(color,x,y,.023,min(.005,r*.00029));
    return bead(color,x,y,.023,r/1000,.16);
  }
  case 'blossom':return flower(x,y,r,col(data[3],ivory),col(data[4],gold),.024,+data[5]||5);
  case 'snow':return snow(B,x,y,r,col(data[3],milk));
  case 'purse':return pocket(B,col(data[4],dye),x,y,r,h,.021,col(data[5],ivory),.173);
  case 'pocket':return flap(B,data);
  case 'stripe':return trimLine(B,data);
  case 'zip':return zip(B,data);
  case 'badge':return badge(B,x,y,r,col(data[3],dye));
  case 'balls':for(const sign of sides){
    const c=mat(col(data[3],ivory),'boucle','绒球');
    const X=x+sign*r;
    rope(col(data[4],trim),.006,[[x,y-48],[X,y-18],[X,y]],.021);
    ball(g,c,at(X,y,.037),[.061,.059,.044]);
  }break;
  case 'poms':{
    const count=+data[4],colors=data.slice(6);
    for(let i=0;i<count;i++){
      const u=i/(count-1)-.5,X=x+u*h,Y=y-r*4*u*u;
      const m=mat(col(colors[i%colors.length],trim),'boucle','毛线绒球');
      const R=(+data[5]||25)*.001;
      B.fasten(m,X,Y,row.n===131?.059:.042,.007);
      ball(g,m,at(X,Y,row.n===131?.059:.042),[R,R*.973,R*.86],[0,tilt(X,Y),0]);
    }
    break;
  }
  case 'pearls':return chain(B,x,y,r,h,+data[4],col(data[5],ivory),Number(data[6]||13)/1000);
  case 'tie':{
    const [x,y,w,hex,lip]=data,c=col(hex,trim);
    const face=(u,t)=>[+x+w*(u-.5)*(.65+.35*sin(PI*t)),+y+99*t+23*(1-abs(u-.5)*2)*t**8,.029+.007*sin(PI*u)];
    patch(c,face,.015,12,13,'satin','领带');
    for(const u of [0,1])line(col(lip,blend(c,ivory,.38)),t=>face(u,t),.0045,16);
    coveredButton(B,+x,+y,.023,c,.042);
    break;
  }
  case 'quilt':case 'wrap':case 'wing':case 'sleeve':case 'trousers':case 'edge':case 'neck':
  case 'flowers':case 'goldband':case 'hawaii':case 'pinstripe':case 'check':case 'knittrim':break;
  default:throw Error(row.id+' unknown instruction '+op);
  }
}
export function makeDetails(g,row,cut,tuck){
  const B=needle(g,row,cut);
  const ops=row.finish.detail.map(d=>d.split(','));
  const has=key=>row.features.includes(key);
  const data=key=>ops.find(v=>v[0]===key)?.slice(1);
  if(data('quilt')){
    const count=+data('quilt')[0],thread=floss(blend(row.dye,'#51433f',.12));
    for(let i=1;i<count;i++){
      const path=t=>{
        const a=(t-.5)*tau,v=.036+i/count-.014*cos(4*a);
        return cut.basis(a,v,.002);
      };
      if(i/count<.49)stitch(g,thread,path,111,.0022);
      else stitch(g,thread,u=>path(.35+.3*u),39,.0022);
    }
  }
  if(has('cape')||data('wing'))shoulderCape(B,data('wing')||[]);
  if((has('scarf')||data('wrap'))&&!tuck&&![7,89,91,94].includes(row.n))neckWrap(B,data('wrap')||[]);
  if(![3,11,18,69,70,72,74,75,126,138,148,227,232,318,336].includes(row.n)&&has('belt')&&!data('sash')&&!data('braid'))sash(B,[137,24]);
  for(const [name,...numbers] of ops)mark(B,name,numbers);
  return B;
}
