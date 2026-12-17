import * as T from 'three';
import {Art,envelope} from './craft.js';
const cache={};
// Draw a single transparent game logotype at backing-store scale. Keeping
// the lettering together makes its kerning independent of the viewport.
export function titleArt(){
  if(cache.title)return cache.title;
  const cv=document.createElement('canvas');cv.width=1560;cv.height=604;
  const c=cv.getContext('2d');c.scale(2,2);c.translate(390,0);
  c.lineJoin=c.lineCap='round';
  function grad(top,btm,h1,h2){
    const g=c.createLinearGradient(0,h1,0,h2);g.addColorStop(0,top);g.addColorStop(1,btm);return g;
  }
  const text='云朵邮局';
  c.font='143px "DFPYuanW9-GB","HYRunYuan-75J","PingFang SC","Microsoft Yahei",sans-serif';
  const mainFont=c.font;
  function layer(width,color,y){
    c.save();c.translate(0,y);
    c.font=mainFont;c.textAlign='center';c.textBaseline='middle';
    [...text].forEach((ch,i)=>{
      c.save();c.translate((i-1.5)*145,163+[5,-6,-4,7][i]);c.rotate([-.106,-.041,.039,.119][i]);
      c.strokeStyle=c.fillStyle=color;
      if(width){c.lineWidth=width;c.strokeText(ch,0,0);}else c.fillText(ch,0,0);
      c.restore();
    });
    c.restore();
  }
  function blob(x,y,rx,ry,r,color,w=0){
    c.beginPath();c.ellipse(x,y,rx,ry,r,0,Math.PI*2);c.fillStyle=color;c.fill();
    if(w){c.strokeStyle='#fff9d8';c.lineWidth=w;c.stroke();}
  }
  for(const sign of [-1,1]){
    for(let j=0;j<3;j++){
      blob(sign*(318-j*6),144+j*34,55-j*8,19,-sign*(.41-.081*j),'#b26334',9);
      blob(sign*(318-j*6),136+j*34,54-j*8,19,-sign*(.41-.081*j),'#fffdf3');
    }
  }
  const orange='#9e4723';
  layer(39,'#fffbe6',17);layer(32,orange,15);layer(29,orange,0);layer(30,'#fff9e9',-4);
  for(let y=10;y>=-1;y-=2)layer(20,'#cd5b1c',y);
  layer(16,'#ff901a',0);layer(7,'#f8ac1d',0);layer(4,'#fff5c0',-2);layer(0,'#fffcf1',-4);
  c.save();c.rotate(-.043);
  for(const s of [-1,1]){
    blob(95*s,52,13,8,.37*s,'#fff2ae',7);
    blob(102*s,70,11,7,.83*s,'#fff2ae',6);
  }
  function pill(y,h,col){
    c.fillStyle=col;c.beginPath();c.roundRect(-93,y,186,h,31);c.fill();
  }
  pill(23,70,'#fffbea');pill(28,59,'#146881');pill(25,54,grad('#45d4c7','#049d9c',25,75));
  c.font='37px "DFPYuanW9-GB","HYRunYuan-75J","PingFang SC",sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fffde8';
  [...'小阿噗'].forEach((k,i)=>c.fillText(k,(i-1)*42,55));
  for(const s of [-1,1])blob(71*s,54,4,4,0,'#fff9d0');
  c.restore();
  for(const [x,y,r] of [[-259,71,19],[263,57,23],[311,88,9],[-212,270,9],[213,266,14],[-316,87,8]]){
    c.beginPath();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,t=i%2?r*.355:r;
      c.lineTo(x+Math.sin(a)*t,y+Math.cos(a)*t*1.19);
    }
    c.closePath();c.strokeStyle='#fffef1';c.lineWidth=5.4;c.stroke();c.fillStyle='#ffc42b';c.fill();
  }
  cache.title=cv.toDataURL();return cache.title;
}
function badges(kind){
  const a=new Art();
  const red='#ff4a2c',blue='#2c9deb',cream='#fff4cc',gold='#ffae0a',wood='#ba5624';
  if(kind==='map'){
    for(let i=-1;i<=1;i++){
      a.at(i*.51,0,0,i===0?.41:-.41,1,()=>{
        a.add('block',cream,0,0,0,.289,.646,.055,0,0,0);
        a.add('block','#6ed3c3',0,0,.06,.246,.577,.028);
        a.add('loaf','#90ca44',0,.18*i,.092,.194,.299,.031);
        for(let j=-1;j<=1;j++)a.add('ball','#fff7bf',j*.15,Math.sin((i*3+j)*.76)*.17-.17,.125,.042);
      });
    }
    a.add('ball',red,.161,.41,.27,.337,.329,.196);
    a.add('peak',red,.161,.136,.268,.269,.293,.142,Math.PI);
    a.add('ball',cream,.161,.424,.438,.154,.151,.036);
  }else if(kind==='book'){
    a.add('block','#89472d',0,-.04,0,.604,.686,.208);
    a.add('block',cream,.05,-.01,.06,.549,.612,.177);
    a.add('block','#eb8840',-.01,.036,.216,.618,.694,.095);
    a.add('block','#b04a27',-.51,.036,.245,.116,.698,.103);
    a.add('block','#39a497',.218,-.61,.21,.105,.183,.026);
    a.add('block','#ffe8aa',.12,.081,.306,.338,.419,.044,0,0,.12);
    a.add('block','#43bab3',.12,.081,.358,.292,.372,.027,0,0,.12);
    a.add('star','#ffcf18',.126,.094,.431,.24,.24,.24,0,0,.06);
    for(let i=-2;i<=2;i++)a.add('cylinder','#ffdc86',-.571,i*.246,.15,.062,.177,.062,0,0,Math.PI/2);
  }else if(kind==='daily'){
    a.add('block','#c84523',0,0,0,.712,.592,.171);
    a.add('block','#ffe4b0',0,-.012,.079,.715,.569,.149);
    a.add('block','#fff9d9',0,0,.178,.696,.566,.113);
    a.add('block',red,0,.409,.192,.714,.2,.134);
    for(let i of [-1,1]){
      a.add('loaf',wood,i*.385,.571,.294,.074,.213,.076);
      a.add('loaf',gold,i*.385,.59,.335,.074,.182,.06);
    }
    a.add('star',gold,0,-.165,.347,.322,.322,.37);
    a.add('star','#ffe051',0,-.165,.388,.263,.263,.34);
  }else if(kind==='wardrobe'){
    a.add('block','#93412c',0,-.019,-.042,.644,.682,.278);
    a.add('block','#ee9650',0,.017,.023,.667,.682,.248);
    for(const i of [-1,1]){
      a.add('block','#ffd88c',i*.303,.045,.266,.286,.565,.051);
      a.add('ball',gold,i*.097,-.06,.354,.057);
      a.add('block',wood,i*.48,-.679,.04,.104,.129,.103);
    }
    a.add('loaf','#f8a64a',0,.676,0,.748,.085,.35);
    a.add('ball',gold,0,.691,.258,.151,.144,.124);
    a.at(.36,-.235,.444,-.1,.572,()=>{
      a.add('block',blue,0,0,0,.46,.47,.046);
      for(let i of [-1,1])a.add('block',blue,i*.461,.28,0,.215,.18,.05,0,0,-i*.64);
      a.add('ball',cream,0,.448,.031,.179,.137,.046);
      a.add('star','#ffe639',0,.001,.099,.219,.219,.173);
    });
  }else if(kind==='coin'){
    a.add('cylinder','#f48808',0,0,0,.79,.15,.79,Math.PI/2);
    a.add('ring','#ffdc46',0,0,.143,.773,.773,.79);
    a.add('star','#fff09a',0,0,.198,.522,.522,.441);
  }else if(kind==='letter')envelope(a,0,0,0,1.42);
  else if(kind==='star'){
    a.add('star','#ff8700',0,0,0,.85,.85,.83);
    a.add('star','#ffdb28',0,0,.094,.763,.763,.83);
    a.add('ball','#ffffd7',-.075,.295,.281,.066,.136,.052,0,0,-.34);
  }
  return a.done(false);
}
export function paintBadges(renderer){
  const output={};
  const s=new T.Scene();
  const cam=new T.OrthographicCamera(-1.04,1.04,1.04,-1.04,.01,10);cam.position.z=4;
  const key=new T.DirectionalLight('#fff2d2',2.34);key.position.set(-2,4,5);
  s.add(key,new T.HemisphereLight('#ffffff','#ffdfc2',2.14));
  const tex=new T.WebGLRenderTarget(224,224,{samples:4});tex.texture.colorSpace=T.SRGBColorSpace;
  renderer.setRenderTarget(tex);renderer.setClearColor(0,0);
  for(const [i,name] of ['map','book','daily','wardrobe','star','coin','letter'].entries()){
    const g=badges(name);s.add(g);g.rotation.set(i<=3?.12:.055,i%2?-.31:.234,[-.16,.13,-.14,.12,.02,-.22,.17][i]);
    renderer.setRenderTarget(tex);renderer.render(s,cam);renderer.setRenderTarget(null);
    const arr=new Uint8Array(224*224*4);
    renderer.readRenderTargetPixels(tex,0,0,224,224,arr);
    const canvas=document.createElement('canvas');canvas.width=canvas.height=224;
    const ctx=canvas.getContext('2d'),image=ctx.createImageData(224,224);
    for(let j=0;j<224;j++)image.data.set(arr.subarray(896*j,896*(j+1)),(223-j)*896);
    ctx.putImageData(image,0,0);
    output[name]=canvas.toDataURL();
    s.remove(g);g.traverse(m=>m.isInstancedMesh&&m.dispose());
  }
  renderer.setRenderTarget(null);renderer.setClearColor(0,1);tex.dispose();
  return output;
}
