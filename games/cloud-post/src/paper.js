import {levels,biomes,two,random} from './journey.mjs';
import {pinFor} from './save.mjs';

const roundFace='"DFPYuanW9-GB","HYRunYuan-75J","PingFang SC","Microsoft YaHei",sans-serif';
const pen='"HanziPen SC","STKaiti","KaiTi","PingFang SC",sans-serif';
const inks=['#267e76','#137998','#af4b23','#574286'];
const wash=['#a7ded0','#a1d9ee','#ffd07f','#cbc1ee'];
export const messages=[
  '风把春天的第一封信送到了。','今天，和雏菊看了同一片天空。','留一半秋千，等你来。',
  '这张明信片里有柠檬味的海风。','寄给你，一枚会唱歌的贝壳。','回家的船，还亮着一盏灯。',
  '想和你分一勺秋天。','趁汤还热，快来坐坐。','寄一片枫叶给远方的你。',
  '今年的第一场雪，落在这里。','给你留一小片月光。','走过四季，还是想给你写信。'
];
function circle(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill();
}
function label(c,txt,x,y,size,color,align='left',max=1750,font=roundFace,weight=700){
  c.font=weight+' '+size+'px '+font;c.textBaseline='middle';c.fillStyle=color;
  c.textAlign=align;c.fillText(txt,x,y,max);
}
function line(c,x,y,u,v){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}
function plane(c,x,y,r,ink){
  c.save();c.translate(x,y);c.rotate(-.22);c.scale(r,r);
  c.fillStyle=ink;c.beginPath();c.moveTo(-37,-6);c.lineTo(34,-24);c.lineTo(14,26);c.lineTo(-6,10);c.lineTo(-16,18);c.lineTo(-16,2);c.fill();
  c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#fff8de';line(c,-20,6,23,-18);
  c.restore();
}
function cancel(c,card,x,y,r){
  const ink=card.gold?'#b4721c':inks[levels[card.place].region];
  c.save();c.translate(x,y);c.scale(r/100,r/100);c.rotate(-.158);
  c.lineCap='round';c.lineWidth=4;c.strokeStyle=ink;c.globalAlpha=.82;
  for(let i=-1;i<=1;i++){
    c.beginPath();
    c.moveTo(-285,i*24-12);c.bezierCurveTo(-210,i*24+16,-203,i*24-52,-112,i*24-13);
    c.stroke();
  }
  for(const a of [96,84]){c.beginPath();c.arc(0,0,a,0,Math.PI*2);c.stroke();c.lineWidth=2.8;}
  c.save();
  c.rotate(-Math.PI*.5);
  const chars=card.gold?'四季巡邮':'云朵邮局';
  for(const ch of chars){
    c.rotate(Math.PI*.2);label(c,ch,0,-61,28,ink,'center');
  }
  c.restore();
  line(c,-84,-19,84,-19);line(c,-84,21,84,21);
  label(c,card.day.replaceAll('-','.'),0,3,25,ink,'center',155,'ui-rounded,"Arial Rounded MT Bold",sans-serif');
  plane(c,0,52,.69,ink);
  for(const s of [-1,1])circle(c,s*45,44,3.8,ink);
  c.restore();
}
// Hand-printed seasonal vignette of the bird on the red mailbox.
function postage(c,card){
  const id=card.place,region=levels[id].region,ink=inks[region];
  c.save();c.translate(1596,201);c.rotate(.112);
  c.fillStyle='#fffaf0';c.shadowColor='#4e2a1940';c.shadowBlur=12;c.shadowOffsetY=5;
  c.beginPath();c.rect(-92,-102,184,204);
  for(const s of [-1,1]){
    for(let x=-80;x<=80;x+=20){c.moveTo(x+5.2,s*102);c.arc(x,s*102,5.2,0,Math.PI*2,true);}
    for(let y=-90;y<=90;y+=20){c.moveTo(s*92+5.2,y);c.arc(s*92,y,5.2,0,Math.PI*2,true);}
  }
  c.fill();c.shadowColor='transparent';
  c.fillStyle=wash[region];c.fillRect(-76,-86,152,172);
  for(let i=0;i<4;i++)circle(c,[48,26,12,53][i],[-44,-41,-32,-36][i],[23,16,9,12][i],'#fffbd9');
  c.fillStyle=ink;c.fillRect(-76,53,152,33);
  label(c,two(id+1),-61,-60,30,ink,'left',59,'ui-rounded,"Arial Rounded MT Bold",sans-serif');
  label(c,biomes[region].name,0,71,22,'#fffdf1','center',137);
  for(const s of [-1,1]){
    c.save();c.translate(s*43,19);c.rotate(-s*.86);c.beginPath();c.ellipse(0,0,38,15,0,0,Math.PI*2);
    c.fillStyle='#df881d';c.fill();c.restore();
  }
  circle(c,0,9,45,'#ffa932');circle(c,0,17,36,'#fff6d2');
  c.fillStyle=ink;c.beginPath();c.ellipse(0,-39,45,17,0,0,Math.PI*2);c.fill();
  c.fillRect(-37,-41,74,25);c.fillStyle='#ffbd27';c.fillRect(-37,-28,74,6);
  for(const s of [-1,1]){circle(c,s*17,1,5,'#522e25');circle(c,s*26,13,5,'#ff9476');}
  c.fillStyle='#fa721e';c.beginPath();c.ellipse(0,9,11,7,0,0,Math.PI*2);c.fill();
  c.fillStyle='#fff6ce';c.fillRect(-14,-49,28,19);c.strokeStyle=ink;c.lineWidth=2;
  line(c,-14,-49,0,-38);line(c,0,-38,14,-49);
  c.fillStyle='#ee5237';c.fillRect(-49,30,98,23);c.fillStyle='#803b22';c.fillRect(-32,38,64,8);
  c.restore();
}
function tape(c,x,y,t,ink){
  c.save();c.translate(x,y);c.rotate(t);
  c.fillStyle=ink;c.globalAlpha=.86;c.beginPath();c.moveTo(-129,-34);
  for(const s of [-1,1]){
    for(let i=0;i<=17;i++)c.lineTo(s*(i%2?121:129),s*(34-i*4));
  }
  c.fill();c.fillStyle='#fff5d5';
  for(let i=-2;i<=2;i++)for(const s of [1,-1])circle(c,i*46+s*9,s*16,6.7,'#fff5dd');
  c.restore();
}
let grain;
function paper(c){
  if(!grain){
    grain=document.createElement('canvas');grain.width=grain.height=187;
    const ctx=grain.getContext('2d'),r=random(891);
    for(let i=0;i<8401;i++){
      ctx.fillStyle=i%2?'#7e47140e':'#ffffff4a';ctx.fillRect(r()*187,r()*187,1+r(),.7+r());
    }
  }
  c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,1800,1200);
}
export function compose(canvas,shot,card){
  const c=canvas.getContext('2d',{alpha:false});
  c.save();c.scale(canvas.width/1800,canvas.height/1200);
  const level=levels[card.place],ink=inks[level.region],craft=card.frame===1;
  if(card.frame===2){
    c.drawImage(shot,0,0,1800,1200);c.restore();return;
  }
  const wash=c.createLinearGradient(12,0,680,1216);
  wash.addColorStop(0,craft?'#fce8c7':'#fffef3');wash.addColorStop(1,craft?'#ecc895':'#fff8e9');
  c.fillStyle=wash;c.fillRect(0,0,1800,1200);
  if(!craft){
    c.save();c.beginPath();c.rect(14,14,1772,1172);c.rect(35,35,1730,1130);c.clip('evenodd');
    c.lineWidth=47;
    for(let i=-14;i<22;i++){c.strokeStyle=i%2?'#e75342':'#21969a';line(c,i*96,1230,i*96+1290,-60);}
    c.restore();
  }
  paper(c);
  c.save();
  if(craft){
    c.shadowColor='#5e381935';c.shadowBlur=16;c.shadowOffsetY=6;
    c.fillStyle='#fff9e8';c.fillRect(54,48,1692,946);c.shadowColor='transparent';
  }
  c.beginPath();c.roundRect(craft?74:60,craft?68:60,craft?1652:1680,craft?906:844,craft?2:7);c.clip();c.drawImage(shot,0,0,1800,1200);c.restore();
  if(craft){
    tape(c,134,85,-.502,'#db6043');tape(c,1660,949,-.52,'#319f98');
    tape(c,106,934,.64,'#edac2c');
    label(c,card.text,70,1083,54,'#5f3827','left',1080,pen,600);
    label(c,level.name+'  ·  '+card.name,1725,1059,41,'#6c3926','right',490);
    label(c,card.day.replaceAll('-',' / '),1725,1125,34,'#91643a','right',440,'ui-rounded,"Arial Rounded MT Bold",sans-serif');
    plane(c,1195,1091,1.19,ink);
  }else{
    postage(c,card);
    label(c,level.name,87,991,72,ink);
    const at=87+level.name.length*72;
    const badge=pinFor(card.badge);
    const signed='/   '+card.name+'  寄';
    label(c,signed,at+35,995,41,'#98613c','left',565);
    if(badge){
      const x=at+70+Math.min(565,c.measureText(signed).width);
      c.save();c.translate(x,994);c.rotate(-.052);
      const tint=card.gold?'#b27320':ink;
      c.fillStyle=tint;c.beginPath();c.roundRect(0,-30,245,60,12);c.fill();
      plane(c,32,0,.49,'#fff9e7');
      label(c,badge.name,148,0,35,'#fffbeb','center',177);
      c.restore();
    }
    label(c,card.text,89,1094,52,'#673b25','left',1240,pen,600);
    cancel(c,card,1573,1028,110);
  }
  c.restore();
}
