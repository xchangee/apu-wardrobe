import {assertCurrentProfile} from './identity.js';

const $=id=>document.getElementById(id);
const font='-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
function number(ids){
  // A design keeps its number when the pieces are tried in a different order.
  let hash=2166136261;
  for(const ch of ids.slice().sort().join('/'))hash=Math.imul(hash^ch.charCodeAt(0),16777619);
  return (hash>>>0).toString(36).toUpperCase().padStart(7,'0');
}
function drawCard(canvas,picture,look,profile,date,serial,title,scene){
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.fillStyle='#fffaf1';ctx.fillRect(0,0,1536,2048);
  ctx.save();
  ctx.beginPath();ctx.roundRect(54,54,1428,1428,60);ctx.clip();
  ctx.drawImage(picture,54,54,1428,1428);ctx.restore();
  function text(value,x,y,size,weight,ink,limit,align='left'){
    ctx.fillStyle=ink;ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.font=weight+' '+size+'px '+font;
    const width=ctx.measureText(value).width;
    if(width>limit)ctx.font=weight+' '+Math.floor(size*limit/width)+'px '+font;
    ctx.fillText(value,x,y,limit);
  }
  const dark='#4d3024',muted='#84624e';
  // Print the twin bud and wordmark on the paper, away from the portrait.
  const bud=ctx.createLinearGradient(80,1540,140,1622);
  bud.addColorStop(0,'#ffb358');bud.addColorStop(1,'#f17822');
  ctx.fillStyle=bud;
  for(const [x,y,s] of [[106,1580,-.78],[139,1571,.52]]){
    ctx.beginPath();ctx.ellipse(x,y,21,32,s,0,Math.PI*2);ctx.fill();
  }
  text('卷毛小羊阿噗',192,1576,42,650,muted,522);
  text('No. '+serial,1450,1576,40,570,muted,580,'right');
  text(title,82,1712,110,730,dark,1368);
  const subtitle=[...new Set([look.city,look.theme,scene].filter(x=>x&&x!==title))].join('   /   ');
  text(subtitle,86,1826,48,510,muted,1360);
  if(profile){
    ctx.save();ctx.beginPath();ctx.arc(128,1940,48,0,Math.PI*2);ctx.clip();
    ctx.fillStyle='#ffe7d2';ctx.fillRect(80,1892,96,96);
    if(profile.photo)ctx.drawImage(profile.photo,80,1892,96,96);
    else text(Array.from(profile.name)[0],128,1940,46,640,dark,85,'center');
    ctx.restore();
    text(profile.name,204,1940,45,610,dark,804);
  }else text('阿噗的衣橱',86,1940,41,550,muted,680);
  text(date,1450,1940,40,510,muted,400,'right');
}

export function previewCard(picture,look,profile,scene,save){
  const dialog=$('card-editor'),field=$('card-name'),canvas=$('card-preview');
  const download=$('card-save'),warning=$('card-error');
  const serial=number(look.ids);
  const now=new Date();
  const date=[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('.');
  const initial=look.city&&look.name===look.city+' · '+look.theme
    ?look.theme:look.name||look.theme||'卷毛小羊阿噗';
  canvas.width=1536;canvas.height=2048;
  field.value=initial;download.disabled=false;warning.textContent='';
  const paint=()=>drawCard(canvas,picture,look,profile,date,serial,field.value.trim()||initial,scene);
  field.oninput=paint;
  paint();
  const identity=$('identity');
  const close=()=>dialog.close();
  identity.addEventListener('signaturechange',close);
  $('card-close').onclick=close;
  dialog.onkeydown=e=>e.stopPropagation();
  dialog.onclose=()=>{
    identity.removeEventListener('signaturechange',close);
    field.oninput=download.onclick=null;
    field.value='';canvas.width=canvas.height=0;
    picture.width=picture.height=0;
    $('export-open').focus({preventScroll:true});
  };
  download.onclick=()=>{
    download.disabled=true;
    canvas.toBlob(file=>{
      if(!dialog.open||field.oninput!==paint)return;
      try{
        assertCurrentProfile(profile);
        save(file,false,'收藏卡-'+serial);
        close();
      }catch(err){warning.textContent=err.message;download.disabled=false}
    },'image/png');
  };
  dialog.showModal();
}
