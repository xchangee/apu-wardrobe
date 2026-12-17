// Both maps read the exact crossing graph used by the physics simulation.
// The inset rotates with the camera. The pause chart shows the whole route from left to right.
function segment(c,ax,ay,bx,by,width,color,pattern=[]){
  c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.setLineDash(pattern);
  c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();
}
function mark(c,x,y,r,color){
  c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function mail(c,x,y,r){
  c.lineJoin='round';c.lineCap='round';
  c.fillStyle='#b45316';c.beginPath();c.roundRect(x-r*1.26,y-r*.96,r*2.52,r*2,3);c.fill();
  c.fillStyle='#fff0c4';c.beginPath();c.roundRect(x-r*1.14,y-r*.86,r*2.28,r*1.72,2);c.fill();
  c.setLineDash([]);c.strokeStyle='#dc7e35';c.lineWidth=.21*r;
  c.beginPath();c.moveTo(x-r*.99,y-r*.64);c.lineTo(x,y+r*.22);c.lineTo(x+r*.99,y-r*.64);c.stroke();
  mark(c,x,y+r*.28,r*.26,'#ec5f36');
}
function postal(c,x,y,r){
  mark(c,x,y,r*1.16,'#f9eed1');mark(c,x,y,r,'#ec452d');
  segment(c,x-.5*r,y-.15*r,x+.5*r,y-.15*r,r*.22,'#fff8cc');
  segment(c,x,y,x,y+r*.49,.21*r,'#fff8cc');
}
function badge(c,x,y,r){
  c.save();c.translate(x,y);c.rotate(-.22);
  c.fillStyle='#fffcf1';c.fillRect(-.96*r,-r,1.92*r,2*r);
  c.fillStyle='#c349b8';c.fillRect(-.79*r,-.82*r,1.58*r,1.64*r);
  mark(c,0,0,r*.46,'#ffed94');c.restore();
}
function outline(c,x,y,r,col){
  c.beginPath();c.lineWidth=1.6;c.strokeStyle=col;c.arc(x,y,r,0,Math.PI*2);c.stroke();
}
function triangle(c,x,y,angle,r){
  c.save();c.translate(x,y);c.rotate(angle);
  c.setLineDash([]);c.lineJoin='round';c.fillStyle='#124b62';c.strokeStyle='#fffde8';c.lineWidth=r*.33;
  c.beginPath();c.moveTo(0,-r*1.26);c.lineTo(r*.829,r*.846);c.lineTo(0,r*.499);c.lineTo(-r*.829,r*.846);
  c.closePath();c.stroke();c.fill();c.restore();
}
const greens=[['#488054','#a9e78e'],['#f3a342','#ffe7a3'],['#ce7136','#ffc566'],['#5899c2','#f5faff']];
export function courseChart(canvas,run,angle=0,wide=false){
  const w=canvas.width,h=canvas.height,c=canvas.getContext('2d');
  const {hero,world}=run;
  const small=!wide;
  const x=hero.x,y=hero.z,co=Math.cos(angle),si=Math.sin(angle);
  const [rim,turf]=greens[world.level.region];
  c.clearRect(0,0,w,h);c.save();
  c.lineCap='round';
  let scale,screen;
  if(small){
    const R=w*.5;
    const tint=c.createRadialGradient(R,R*.82,0,R,R,R*1.23);
    tint.addColorStop(0,'#337b81df');tint.addColorStop(1,'#215c71ee');
    mark(c,R,R,R,tint);
    scale=w/44;
    // Player at 62% to show an extra section of the road ahead.
    screen=p=>[R+scale*((p.x-x)*co-(p.z-y)*si),h*.617+scale*((p.x-x)*si+(p.z-y)*co)];
    for(let i=0;i<24;i++){
      const t=i*Math.PI/12,k=R-(i%6?7:13);
      segment(c,R+Math.cos(t)*(R-3),R+Math.sin(t)*(R-3),R+Math.cos(t)*k,R+Math.sin(t)*k,i%6?2:4,'#e1fff874');
    }
    outline(c,R,h*.617,57,'#bff4e844');
    c.beginPath();c.arc(R,R,R-7,0,Math.PI*2);c.clip();
  }else{
    const xs=world.islands.map(p=>p.x);
    const min=Math.min(...xs),max=Math.max(...xs);
    scale=Math.min((w-76)/(world.start.z-world.end.z),(h-62)/Math.max(1,max-min));
    const mid=(world.start.z+world.end.z)*.5;
    screen=p=>[w*.5+(mid-p.z)*scale,h*.5+(p.x-(min+max)*.5)*scale];
    c.fillStyle='#d9ede0';
    const tint=c.createLinearGradient(0,0,0,h);
    tint.addColorStop(0,'#96d8df');tint.addColorStop(1,'#e5f4d9');
    c.fillStyle=tint;c.fillRect(0,0,w,h);
    for(let j=0;j<9;j++){
      const X=(j*237)%w,Y=(j%2?h:0)-Math.sin(j*2.6)*19;
      for(let i=-2;i<=2;i++)mark(c,X+i*30,Y,17+(2-Math.abs(i))*13,'#fffdf853');
    }
  }
  const bridgeWidth=small?10:14;
  for(const b of world.bridges){
    const [ax,ay]=screen(b.a),[bx,by]=screen(b.b);
    const wood=b.style!=='cloud';
    const halves=b.style==='gap'?[[0,.402],[.598,1]]:[[0,1]];
    for(const [from,to] of halves){
      const points=[ax+(bx-ax)*from,ay+(by-ay)*from,ax+(bx-ax)*to,ay+(by-ay)*to];
      segment(c,...points,bridgeWidth+3,wood?'#85512e88':'#3c7d8151');
      segment(c,...points,bridgeWidth,wood?b.style==='gap'?'#ff9761':'#ecaf63':'#fffef2');
      if(wood)segment(c,...points,2,'#fff7cb',[4,6]);
    }
    if(b.style==='spring')mark(c,(ax+bx)*.5,(ay+by)*.5,small?4:7,'#ff5e56');
  }
  c.setLineDash([]);
  for(const p of world.islands){
    const [a,b]=screen(p),radius=Math.min((small?3.68:4.74)*p.r,small?20:26);
    mark(c,a,b+3,radius+1,'#2b5d5b6a');
    mark(c,a,b,radius+1,rim);mark(c,a,b-2,radius,turf);
    mark(c,a,b-2,radius*.5,'#fff6d9bb');
    if(p===world.start)mark(c,a,b,small?5:8,'#1ca37e');
  }
  postal(c,...screen(world.end),small?12:16);
  for(const o of world.pickups){
    const [a,b]=screen(o);
    if(o.taken)continue;
    if(o.type==='mail')mail(c,a,b,small?10:14);
    if(o.type==='stamp')badge(c,a,b,small?11:15);
  }
  for(const storm of world.hazards){
    if(storm.cleared)continue;
    const [a,b]=screen(storm);
    mark(c,a,b,small?6:9,'#5d447b');mark(c,a,b,small?2:3,'#ffda60');
  }
  const [a,b]=screen(hero);
  mark(c,a,b,small?23:25,'#009dce4a');
  triangle(c,a,b,Math.PI-hero.yaw+angle+(wide?Math.PI/2:0),small?13:17);
  c.restore();
}
