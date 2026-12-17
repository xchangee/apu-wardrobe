// Draw once per frame size / scene. Coordinates use the full height as
// 1,000 units to keep the horizon and the tabletop level across crops.
// A seeded sequence keeps the set still between the preview and the export.
export function drawScenery(ctx,width,height,id="none",city="",paperFloor=0){
  if(!(width>0&&height>0))return;
  const W=width*1000/height, M=W/2, S=Math.min(1,W/990);
  const TAU=2*Math.PI;
  const name=typeof city==="string"?city.trim():"";
  const key=Array.from(name).reduce((n,s)=>Math.imul(n,31)+s.codePointAt(0)>>>0,0);
  let seed=30277+(id==="travel"?key:0);
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const pick=values=>values[Math.floor(random()*values.length)];
  let c=ctx;
  function paint(stops,gradient){
    stops.forEach((color,i)=>gradient.addColorStop(i/(stops.length-1),color));
    return gradient;
  }
  const linear=(x0,y0,x1,y1,...colors)=>paint(colors,c.createLinearGradient(x0,y0,x1,y1));
  const vertical=(a,b,...colors)=>linear(0,a,0,b,...colors);
  const horizontal=(a,b,...colors)=>linear(a,0,b,0,...colors);
  function rect(x,y,w,h,fill,r=0){
    c.fillStyle=fill;
    if(r&&c.roundRect){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
    else c.fillRect(x,y,w,h);
  }
  function oval(x,y,rx,ry,fill,angle=0){
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fill();
  }
  function glow(x,y,rx,ry,...colors){
    c.save();c.translate(x,y);c.scale(rx,ry);
    rect(-1,-1,2,2,paint(colors,c.createRadialGradient(0,0,0,0,0,1)));
    c.restore();
  }
  function path(points,fill,stroke,weight=1){
    c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++){
      const a=points[i];
      if(a.length===2)c.lineTo(...a);
      else if(a.length===4)c.quadraticCurveTo(...a);
      else c.bezierCurveTo(...a);
    }
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()}
  }
  function at(x,y,scale,angle,draw){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore();
  }
  // Defocus only the back layers. Limit temporary surfaces even for large prints.
  function soft(radius,draw){
    if(!("filter" in c)||height<130){draw();return}
    const layer=document.createElement("canvas");
    const res=Math.min(height/1000,1,1600/W);
    const padding=Math.ceil(3*radius*res);
    layer.width=Math.ceil(W*res)+padding*2;
    layer.height=Math.ceil(1000*res)+padding*2;
    const old=c;
    c=layer.getContext("2d");
    c.translate(padding,padding);c.scale(res,res);draw();
    c=old;
    c.save();c.filter="blur("+(radius*height/1000)+"px)";
    c.drawImage(layer,-padding/res,-padding/res,layer.width/res,layer.height/res);c.restore();
    layer.width=layer.height=1;
  }
  function grain(cutout=false){
    if(height<300)return;
    const tile=document.createElement("canvas");tile.width=tile.height=128;
    const layer=tile.getContext("2d"),im=layer.createImageData(128,128);
    for(let i=0;i<im.data.length;i+=4){
      im.data[i]=im.data[i+1]=im.data[i+2]=random()<.5?0:255;
      im.data[i+3]=random()*(cutout?27:9);
    }
    layer.putImageData(im,0,0);
    c.save();c.globalCompositeOperation=cutout?"source-atop":"soft-light";
    rect(0,0,W,1000,c.createPattern(tile,"repeat"));c.restore();
  }
  function lens(x,y,r,alpha){
    c.save();c.globalAlpha*=alpha;
    const b=c.createRadialGradient(x,y,0,x,y,r);
    b.addColorStop(0,"#fffff7ac");b.addColorStop(.86,"#fffff7cb");
    b.addColorStop(.94,"#fffff7e6");b.addColorStop(1,"#fffff700");
    oval(x,y,r,r,b);c.restore();
  }
  function plain(){
    rect(0,0,W,1000,vertical(0,1000,"#fbf4f1","#fffaf6","#f6e9e5"));
    glow(M*.92,425,Math.max(M*1.18,550),615,"#fffdfb","#fffaf7ac","#fffaf700");
    glow(M,829,Math.max(M,450),144,"#fffcf9ee","#fffbf700");
  }
  function seamless(){
    // Warm rolled paper with a feathered key on the wall and a lit sweep
    // at floor level. Leave the centre clear for even the tallest hats.
    rect(0,0,W,1000,vertical(0,1000,"#efd4c4","#f7dfce","#f8e3d8","#fff3e9","#efd2c9"));
    glow(.08*W,40,W*.87,662,"#fff7df","#fff2dd70","#fff1de00");
    glow(.87*W,406,W*.42,630,"#db977e35","#e4968400");
    glow(.48*W,452,W*.55,572,"#fffdf6","#fff6e990","#fff9e900");
    glow(M,828,W*.7,132,"#fffdf7","#fffcf5df","#fff3df00");
  }
  function leaf(x,y,size,turn,color){
    at(x,y,size,turn,()=>{
      path([[0,0],[-.38,-.25,-.25,-.76,.03,-1],[.12,-.84,.37,-.38,0,0]],color);
    });
  }
  function sprig(x,y,s,angle,color){
    at(x,y,s,angle,()=>{
      path([[0,0],[22,-90,29,-130,2,-230]],null,color,3);
      for(let i=0;i<8;i++){
        const dx=i%2?1:-1;
        leaf(15+Math.sin(i*.52)*8,-20-25*i,85-4*i,dx*(.7+.7*random()),color);
      }
      leaf(5,-214,61,-.21,color);
    });
  }

  function windowSet(){
    const sill=.215*W;
    rect(0,0,W,1000,linear(0,150,W,630,"#fff3d3","#f9dbaa","#dfb599"));
    glow(W*.88,90,W*.72,523,"#ffedcfbd","#ffedcf00");
    // A window projected across a plaster corner then folded onto the counter.
    soft(10,()=>{
      for(let col=0;col<4;col++){
        const x=(col*.315-.35)*W;
        for(let row=0;row<3;row++){
          const y=row*300-185,dx=W*.296;
          const top=x+y*.35, bot=top+99;
          const slope=-.17;
          path([[top,y+slope*x],[top+dx,y+slope*(x+dx)],
            [bot+dx,y+274+slope*(x+dx)],[bot,y+274+slope*x]],"#fff5ccaa");
        }
      }
      for(let i=0;i<9;i++)sprig(W+28,600+i*42,1.1+random(),-.4-i*.125,"#906f6621");
    });
    soft(3,()=>{
      rect(-25,-25,sill+25,595,vertical(0,500,"#fffef5","#fff9c9","#cad690"));
      for(let i=0;i<68;i++)lens(random()*sill,260+330*random(),5+random()*34,random()*.73);
      rect(sill-43,-25,54,590,horizontal(sill-43,sill+11,"#fffef9","#fff3cf","#ecd1aa","#fff3de"));
      rect(-20,252,sill-12,20,vertical(252,272,"#ffffeb","#feeccc","#ebd1a6"));
      rect(-20,544,sill+64,58,vertical(544,602,"#fff8de","#fff4d7","#ead0a2","#fff0cf","#e6c499"),8);
      rect(-20,602,sill+50,40,vertical(602,642,"#be92677a","#be926700"));
    });
    glow(0,123,W*.65,552,"#fffdf8ba","#fff5df00");
    rect(0,692,W,308,vertical(692,1000,"#dfb089","#f7d6af","#f9e2c4","#f2d2b3"));
    soft(6,()=>{
      for(let col=0;col<6;col++){
        const x=(col*.32-.84)*W;
        path([[x,693],[x+.289*W,693],[x+.866*W,1020],[x+.569*W,1020]],"#fff7cfbf");
      }
      path([[-15,745],[W+15,862],[W+15,882],[-15,762]],"#c288593b");
    });
    glow(.4*W,782,W*.66,314,"#fff7e9ad","#fff0df00");
    // An ivory ceramic planter at the back left of the set.
    soft(2.8,()=>at(47*S,745,S,0,()=>{
      glow(80,0,207,23,"#93583087","#ad673400");
      for(let i=0;i<11;i++){
        const a=i*.22-1.1;
        sprig(-32+random()*64,-110,.48+random()*.54,a,pick(["#a6ab65","#7d8c56","#849652","#aab574"]));
      }
      const enamel=horizontal(-81,81,"#f1cda8","#fff8e5","#fff3d6","#e7b792","#d89d7d");
      path([[-81,-124],[-77,-17,-57,-5],[0,6,57,-5],[77,-17,81,-124]],enamel);
      rect(-86,-129,172,18,enamel,7);
      for(let i=-5;i<=5;i++)
        path([[i*13,-109],[i*12,-30,i*10,-5]],null,"#fff9e565",3);
    }));
    glow(M,468,.64*W,640,"#fff4dd9c","#fff4dd00");
    for(let i=0;i<48;i++)lens(random()*W,90+random()*687,1+random()*2.5,random()*.84);
  }


  function daisy(x,y,s,angle=0){
    at(x,y,s,angle,()=>{
      path([[0,0],[3,25,-8,52]],null,"#82974b",2);
      leaf(-2,38,17,.88,"#96a44e");
      at(0,0,1,0,()=>{
        c.scale(1,.79);
        for(let i=0;i<9;i++){
          const a=i*TAU/9;
          oval(10*Math.cos(a),10*Math.sin(a),9.5,4.8,
            i<5?"#fff9d6":"#fffef1",a);
        }
        oval(0,0,6.3,6,vertical(-6,6,"#ffe487","#f6b329","#c78115"));
      });
    });
  }
  function forest(){
    rect(0,0,W,1000,vertical(0,1000,"#bbcd9f","#dae3a5","#faf3bb","#a4bf72","#85a055"));
    // Canopy, distant trunks and shafts of sunlight.
    soft(13,()=>{
      for(let i=0;i<21;i++){
        const x=random()*W, dx=20+random()*35;
        path([[x,-60],[x+dx,-60],[x+dx+57,733],[x+22,738]],
          vertical(0,730,"#555d35aa","#97a05058"));
      }
      for(let i=0;i<366;i++){
        const x=random()*W, a=Math.abs(x-M)/M;
        const y=i%3 ? random()**2*(120+410*a)-36 : 737-random()*(106+140*a);
        const r=18+random()*52;
        oval(x,y,r,r,pick(["#77954fb7","#6485459f","#ccdc7491","#f7ed9eb8","#9fb65cb8"]));
      }
      for(let i=0;i<8;i++){
        const x=50+random()*W*.62;
        path([[x,-60],[x+15+random()*65,-60],[x+414,754],[x+236,754]],
          vertical(0,754,"#fffce875","#fffce800"));
      }
    });
    glow(M*.85,315,.64*W,610,"#fff9d7ed","#fffac9a3","#fff5b600");
    for(let i=0;i<98;i++){
      const x=random()*W, y=32+random()*656;
      lens(x,y,4+random()**2*41,(.05+random()*.58)*Math.min(1,Math.abs(x-M)*3/M));
    }
    soft(5,()=>{
      for(let i=0;i<25;i++){
        const x=i/24*W;
        sprig(x,745,(.25+.58*Math.abs(x-M)/M)*(.5+random()*.7),random()-.5,
          pick(["#7a964a86","#689461a5","#baca659e"]));
      }
      for(let j=0;j<2;j++)at(j?W:0,0,1,0,()=>{
        if(j)c.scale(-1,1);
        for(let i=0;i<6;i++)
          sprig(-35,215-i*36,S*(.73+random()*.75),1.2+i*.24,
            pick(["#436f49d1","#6a9542e3","#86a649c7"]));
      });
    });
    // Dense short moss, a soft central clearing and larger meadow daisies at the edges.
    rect(0,645,W,355,vertical(645,1000,"#d8e58600","#bad071","#c0d47b","#849d4c"));
    const moss=["#647a32","#eff093","#84973e","#d9e474","#95af45","#5f9840"];
    for(let i=0;i<2800;i++){
      const x=random()*W,y=677+330*random(),r=1+random()*9;
      c.globalAlpha=(y<713?(y-677)/36:1)*random()*.42;
      oval(x,y,r,.53*r,pick(moss),random()-.5);
    }
    c.globalAlpha=1;
    glow(M,789,.56*W,213,"#fff6cae8","#f0efa8aa","#e9efae00");
    for(let j=0;j<2;j++)at(j?W:0,0,1,0,()=>{
      if(j)c.scale(-1,1);
      for(let i=0;i<60;i++){
        const x=random()*W*.30, y=778+random()*250;
        leaf(x,y,random()*S*87+15,random()*1.74-.87,pick(["#789633b0","#69883790","#d7df6fca","#9bbc4da9"]));
      }
      for(let i=0;i<12;i++){
        const x=W*(.025+random()*.224),y=670+i*25+random()*36;
        daisy(x,y,(.25+i*.07+random()*.29)*Math.max(.75,S),random()-.5);
      }
      soft(4,()=>{
        sprig(3,1050,S*1.23,.58,"#65812eb3");
        daisy(W*.105,j?949:911,S*2.4,-.56);
      });
    });
    glow(.16*W,24,W*.63,258,"#f9ffdfcf","#fffad700");
    rect(0,0,W,182,vertical(0,182,"#fbffefd0","#fbffef00"));
  }

  function wood(y,h,colors){
    rect(0,y,W,h,vertical(y,y+h,...colors));
    for(let i=0;i<Math.ceil(h*.6);i++){
      const cy=y+random()*h, x=random()*W, span=W*(.05+random()*.55);
      path([[x-span,cy],[x,cy+random()*7-3,x+span,cy]],null,
        pick(["#a9602f12","#ac6f3811","#ffe7ad47"]),random()*1.65+.45);
    }
  }
  function cabinet(){
    wood(0,1000,["#995431","#af693e","#d99058","#e7aa71","#ae6840"]);
    const inset=38*S;
    rect(inset,42,W-2*inset,738,vertical(42,780,"#77432d","#a86741","#b6784f","#d59161","#ad6c3e"),32);
    rect(inset+8,58,W-2*inset-16,690,vertical(58,748,"#94522e","#e8ae76","#eabc8e","#edcaa8","#ca8757"),24);
    const beams=Math.max(2,Math.round(W/428));
    for(let i=0;i<beams;i++){
      const x=W*(i+.5)/beams;
      glow(x,225,245,376,"#ffdc99ba","#ffce7500");
      soft(12,()=>{
        path([[x-27,84],[x+27,84],[x+213,512],[x-213,512]],
          vertical(84,512,"#fff6b7e3","#fffadd00"));
      });
    }
    for(let j=0;j<2;j++)at(j?W:0,0,1,0,()=>{
      if(j)c.scale(-1,1);
      rect(inset+6,75,100,640,horizontal(inset+6,inset+106,"#7136154a","#783e1a00"));
      rect(0,0,inset,828,horizontal(0,inset,"#be7647","#d39868","#eca66b","#a76642"));
      rect(inset-9,0,2,760,"#fff0b739");
    });
    wood(0,80,["#f4c085","#ffd6a3","#eda661","#d6884f"]);
    rect(0,76,W,24,vertical(76,100,"#7d401bbc","#9b4c1b00"));
    for(let i=0;i<beams;i++){
      const x=W*(i+.5)/beams;
      oval(x,78,44*S,8,"#8e532c");
      oval(x,80,38*S,7,"#fffdeb");
      glow(x,89,139,77,"#fffcccfa","#ffdd81a1","#ffe69200");
    }
    glow(M,451,W*.62,467,"#fff2d7eb","#ffe7c3a6","#ffd7ad00");
    wood(716,218,["#d8955a","#ffe3ab","#fbd6a3","#e2a46a"]);
    glow(M,795,W*.65,134,"#ffeed6dc","#ffefdf00");
    rect(0,927,W,8,"#ffda97");
    rect(0,947,W,53,vertical(947,1000,"#8b4a29","#d78c54"));
    wood(934,44,["#efac69","#f9c58a","#eaa661","#c5814a"]);
    // Varnished stacking arches.
    at(64*S,784,S,0,()=>{
      glow(0,0,200,29,"#7c421997","#87462000");
      const rings=[["#fdac82","#b85841"],["#ffe59a","#e7a342"],["#a9d1bd","#589182"],["#a3bad4","#56708a"]];
      for(let n=0;n<rings.length;n++){
        const r=132-n*26;
        c.beginPath();c.arc(0,-3,r,Math.PI,TAU);c.arc(0,-3,r-25,0,Math.PI,true);c.closePath();
        c.fillStyle=linear(-r,-r,38,8,...rings[n]);c.fill();
        c.strokeStyle="#733f262b";c.lineWidth=3;c.stroke();
        c.beginPath();c.arc(0,-3,r-3,3.26,5.53);c.strokeStyle="#fff3b675";c.lineWidth=2;c.stroke();
      }
    });
    // Two books, a cloth spine and a satin wooden ball.
    at(W-73*S,776,S,0,()=>{
      glow(-27,0,212,22,"#8d4a269d","#8d4a2600");
      for(const [x,y,w,color] of [[-93,-49,210,"#68848d"],[-63,-94,195,"#bb6251"]]){
        rect(x,y,w,46,color,7);
        rect(x+10,y+6,w-10,34,vertical(y+6,y+40,"#e6c69d","#fff0cf","#e5be8a"),5);
        rect(x+19,y+24,w-21,1,"#ab714051");
      }
      glow(33,-94,78,8,"#602f1aa4","#74361f00");
      const ball=c.createRadialGradient(0,-187,3,20,-153,72);
      oval(20,-150,56,56,paint(["#fff3a7","#ffc54d","#eb8a26","#aa5c2c"],ball));
      oval(3,-181,11,6,"#fffbdc97",-.52);
    });
    rect(0,0,W,180,vertical(0,180,"#fff5e2c5","#fffed700"));
  }


  // A suspended crescent above a bank of softly lit clouds. Keep a clear
  // middle lane for the face and a level patch of mist below the shoes.
  function moon(){
    rect(0,0,W,1000,vertical(0,910,"#343d78","#6268a6","#a6abdf","#efc8cf","#c6c4ed"));
    glow(.06*W,500,.88*W,555,"#f6aab866","#c193dd22","#a7a9e300");
    glow(.97*W,380,.7*W,485,"#759cf9a8","#869ded66","#90b6ff00");
    glow(M,580,W*.57,492,"#ffe4dbe0","#ecd9fb55","#f6d6ff00");
    function star(x,y,r,angle,gold){
      glow(x,y,r*2.4,r*2.4,"#fff1ae66","#ffc87e00");
      at(x,y,r,angle,()=>{
        c.beginPath();
        if(gold){
          // Rounded points and the small lit ridge make a paper mobile.
          const p=[];
          for(let j=0;j<10;j++){
            const a=j*Math.PI/5,b=j%2?.53:1.14;
            p.push([b*Math.sin(a),-b*Math.cos(a)]);
          }
          for(let j=0;j<=10;j++){
            const [px,py]=p[j%10],[nx,ny]=p[(j+1)%10];
            const x=(px+nx)/2,y=(py+ny)/2;
            if(j===0)c.moveTo(x,y);else c.quadraticCurveTo(px,py,x,y);
          }
        }else{
          c.moveTo(0,-1.3);
          for(let j=0;j<4;j++){
            c.quadraticCurveTo(.09,-.1,1,0);
            c.rotate(Math.PI/2);
          }
        }
        c.closePath();
        c.fillStyle=gold?linear(-.25,-1,.45,.85,"#fffcea","#ffe49b","#f8ab61"):"#fff9dd";
        c.fill();
        if(gold){
          c.save();c.clip();
          glow(-.22,-.28,.56,.58,"#ffffdc","#fff1a800");c.restore();
        }
      });
    }
    for(let i=0;i<122;i++){
      const x=random()*W,y=random()*682,r=.6+random()*2.2;
      if(i%9===0)lens(x,y,r*4,.32);
      else oval(x,y,r,r,pick(["#fff4dea8","#fffced","#fdf3ff77","#c9ebfd99"]));
    }
    for(const [x,y,r] of [[.06,308,9],[.26,58,7],[.43,112,11],[.64,54,6],[.74,206,14],[.96,111,7],[.925,423,13],[.075,522,10],[.235,490,6]]){
      star(x*W,y,r*S,.09,false);
    }
    const mx=.153*W,my=119+Math.max(0,.7-S)*270,ms=85*S;
    glow(mx,my,ms*2.4,ms*2.4,"#fff0b47d","#ffc5733a","#ffa17900");
    at(mx,my,ms,-.25,()=>{
      const curve=[[.21,-.94],[-.4,-1.22,-1.13,-.56,-.98,.19],
        [-.82,1.1,.42,1.38,.91,.39],[.96,.28,.89,.22,.8,.28],
        [.12,.69,-.61,-.4,.19,-.84],[.24,-.87,.26,-.92,.21,-.94]];
      c.save();c.translate(.022,.04);path(curve,"#d68f6c");c.restore();
      path(curve,linear(-.78,-.55,.33,.87,"#fffcdc","#fff4b7","#ffe091","#ffc776"));
      c.save();c.clip();glow(-.45,-.25,.68,1.12,"#fffdeb","#ffefa500");c.restore();
    });
    star(mx+.36*ms,my-.3*ms,.26*ms,.18,true);
    for(const [x,y,r,angle] of [[.824,105,37,.22],[.906,245,23,-.28]]){
      path([[x*W,0],[x*W,y-r*S*.87]],null,"#ffefcd72",1.5*S);
      star(x*W,y,r*S,angle,true);
    }
    // Each layer has a different silhouette and a warm upper edge; the
    // closest puffs run down the sides instead of cutting across the feet.
    function cloud(x,y,s,top,mid,base,flip=false){
      at(x,y,s,0,()=>{
        if(flip)c.scale(-1,1);
        const outline=[[-283,67],[-310,17,-260,-61,-189,-37],
          [-163,-113,-101,-120,-61,-87],[-32,-204,121,-184,122,-68],
          [161,-100,216,-59,218,-17],[264,-22,291,16,276,61],
          [240,131,-200,157,-283,67]];
        path(outline,vertical(-172,115,top,mid,base));
        c.save();c.clip();
        glow(-118,-70,142,101,top,mid+"00");
        glow(175,-33,94,93,top,mid+"00");
        glow(19,-143,129,142,top,mid+"00");
        c.restore();
      });
    }
    soft(5,()=>{
      for(const [x,y,s] of [[.04,523,.79],[.95,468,.64],[.8,582,.54],[.24,606,.42]])
        cloud(x*W,y,s*S,"#ffe0d8","#ddc7e5","#b2b8e3");
    });
    glow(M,684,W*.75,208,"#fff3e8","#ffdddac0","#ffded100");
    soft(2.5,()=>{
      cloud(.02*W,673,1.05*S,"#fff0dc","#f1d6e4","#bcbce3",true);
      cloud(.975*W,655,1.26*S,"#fff2e6","#ebddec","#b1b9ec");
    });
    rect(0,650,W,350,vertical(650,1000,"#e7d6ee00","#e9e2f7","#e1e0f6","#abb7e7"));
    glow(M,832,.63*W,126,"#fff7ea","#fff4efb9","#f9defd00");
    for(const [x,y,s,f] of [[.047,855,.88,0],[.98,862,.94,1],[.085,973,.92,1],[.87,1012,1.12,0]]){
      cloud(x*W,y,s*S,"#fff8f1","#e3e2fa","#a6b7e7",f);
    }
    glow(M,1034,.62*W,95,"#ccd5fd","#bfcef300");
    star(.12*W,742,21*S,.32,true);star(W*.903,716,13*S,.12,false);
    star(.831*W,862,31*S,-.25,true);
  }

  // A miniature souvenir diorama. Only named sets get location-specific
  // details; all other places use a decorative, seeded postcard palette.
  function travel(){
    const bamboo=name==="成都",dino=name==="常州",bund=name==="上海",alleys=name==="福州";
    const palace=/^(北京|西安|故宫|洛阳|沈阳)$/.test(name);
    const snow=/^(哈尔滨|长春|齐齐哈尔|牡丹江|黑河|漠河|吉林市|阿勒泰|伊春|鸡西|七台河|大庆|白山|佳木斯|双鸭山|鹤岗|绥化)$/.test(name);
    const coast=/^(厦门|香港|青岛|宁波|三亚|海口|大连|珠海|汕头|威海|烟台|舟山|泉州|澳门|北海|深圳|三沙|钦州|湛江|防城港|连云港|日照|汕尾|秦皇岛|阳江|台州|温州|葫芦岛|海南|儋州|台湾)$/.test(name);
    const water=/^(苏州|嘉兴|绍兴|扬州|镇江|杭州|湖州|无锡|南京|南通|淮安|济南|武汉|南昌|宁德|长沙|天津|开封|岳阳)$/.test(name);
    const rock=/^(黄山|三明|桂林|张家界|阳朔|乐山|丽江|西藏|拉萨|云南|昆明|大理|山南|张掖|林芝|日喀则|西宁|昌都|那曲|重庆|武夷山|贵州|贵阳|安顺)$/.test(name);
    const dunes=/^(喀什|吐鲁番|哈密|中卫|敦煌|嘉峪关|武威|酒泉|巴彦淖尔|鄂尔多斯)$/.test(name);
    const palms=/^(西双版纳|普洱|三亚|海口|海南|新加坡|马来西亚|北海|湛江|儋州|三沙)$/.test(name);
    const palettes=[
      ["#82c8e3","#fff5d5","#efbd90","#ba8878"],
      ["#b9b5e4","#ffe4bf","#bf9fb1","#9e809c"],
      ["#a8d8d6","#fff9d0","#9cbf92","#608886"],
      ["#f5bfab","#fff3d7","#ceb095","#9b836f"]
    ];
    const [sky,mist,far,near]=snow?["#a4c2eb","#ecf9ff","#a1bbe4","#718bb3"]:
      bamboo||dino||alleys||water||palms||rock?palettes[2]:palace?palettes[3]:bund?palettes[1]:
      dunes?["#f7bea0","#ffe3b6","#edaa66","#b56840"]:
      coast?["#8ccfea","#ffecd4","#98bbc7","#6a98ab"]:palettes[key%palettes.length];
    function landscape(){
      rect(0,0,W,1000,vertical(0,690,sky,mist,mist));
      glow(.7*W,240,W*.6,511,"#fff2de9e","#fff2de00");
      const sunX=W*.83, sunY=231+(key%91);
      glow(sunX,sunY,186*S,186*S,"#fff6aaec","#ffee9600");
      oval(sunX,sunY,62*S,62*S,vertical(sunY-75,sunY+75,"#fffbcf","#ffc980"));
      for(let i=0;i<9;i++)at(random()*W,93+random()*318,S*(.6+random()),0,()=>{
        c.globalAlpha=.56;
        c.beginPath();c.arc(0,0,24,Math.PI,TAU);c.arc(51,0,42,Math.PI,TAU);
        c.arc(110,0,29,Math.PI,TAU);
        c.fillStyle=vertical(-40,0,"#ffffff","#ffffff78");c.fill();
      });
      // Continuous silhouettes, with a slightly different horizon on each trip.
      for(let row=0;row<3;row++){
        const baseline=470+row*97;
        const peak=rock?180:dunes?53:81;
        const pts=[[-10,800],[-10,baseline+random()*peak]];
        const steps=Math.max(3,Math.ceil(W/(dunes?322:rock?115:192)));
        for(let i=0;i<steps;i++){
          const x=i*W/steps, y=baseline+(random()-.6)*peak;
          const turn=(.26+random()*.46)*W/steps;
          const prev=pts[pts.length-1];
          pts.push([x+turn,prev[prev.length-1],x+turn,y,(i+1)*W/steps+3,y]);
        }
        pts.push([W+10,812]);
        path(pts,vertical(baseline-peak*.4,770,[far+"a3",far,near][row],mist));
      }
    }
    if(!paperFloor)landscape();
    if(bamboo){
      for(let side=0;side<2;side++)at(side?W:0,0,1,0,()=>{
        if(side)c.scale(-1,1);
        for(let i=0;i<3;i++)at((12+i*31)*S,paperFloor?724:764,S, (.125-i*.15)*S,()=>{
          for(let n=0;n<Math.min(20,Math.ceil(8/S));n++){
            const y=-n*114;
            rect(-9,y-110,18,109,horizontal(-9,9,"#54856a","#93b983","#6a9471"),5);
            rect(-10,y-8,20,8,"#b2c68f",4);
            if(paperFloor&&side&&n*S>4)continue;
            if(n%2!==side)continue;
            at(0,y-5,1,i*.24,()=>{
              path([[0,0],[54,-103,147,-80]],null,"#67976d",3);
              for(let j=0;j<6;j++)at(28+19*j,-38-Math.sin(j*.28)*43,1,1.09+j*.17,()=>{
                c.scale(.44,1);leaf(0,0,70+random()*38,j%2?.76:-.28,pick(["#659675","#81a96c","#598964"]));
              });
            });
          }
        });
      });
    }else if(dino){
      const portrait=W<810;
      at(W*(portrait?.10:.107),paperFloor?717:731,S*(portrait?.85:.91),0,()=>{
        const jade=vertical(-284,0,"#82bf9f","#4a8f83");
        // A rounded long-neck dinosaur, with the tail trailing out of frame.
        path([[-206,-18],[-133,-14,-123,-124,-66,-118],[-31,-113,-43,-266,17,-279],
          [44,-291,81,-266,72,-245],[70,-231,44,-233,32,-235],[2,-163,127,-74,22,-18],
          [21,0],[0,0],[-5,-19],[-74,-20],[-81,0],[-103,0],[-101,-23],[-170,-6,-206,-18]],jade);
        oval(31,-264,4,4,"#275f54");oval(63,-251,2.5,2.5,"#35796d");
        for(let i=0;i<5;i++)oval(-70+i*14,-80-i*4,5+i,4+i,"#acd790");
      });
      if(paperFloor){
        sprig(W-34*S,718,S*.83,-.28,"#327365");
        sprig(W-27*S,721,S*.68,-.94,"#549269");
        sprig(W-63*S,724,S*.54,-.64,"#91b466");
      }else for(let j=0;j<5;j++)sprig(W,726,S*1.1,-.32*j,"#589785b8");
    }else if(palms){
      for(let j=0;j<2;j++)at(j?W:0,743,S,0,()=>{
        if(j)c.scale(-1,1);
        path([[5,0],[72,-140,93,-291,59,-389]],null,"#8e8760",16);
        for(let n=0;n<8;n++)at(59,-386,1,n*TAU/8-.85,()=>{
          const tone=pick(["#589778","#679d73","#91b76f"]);
          path([[0,0],[15,-62,66,-151,155,-137],[78,-122,47,-62,0,0]],tone);
          for(let k=0;k<7;k++)leaf(14+k*14,-15-k*17,50,1.67-k*.08,tone);
        });
      });
    }else if(water){
      at(W*.115,696,S,0,()=>{
        path([[-183,0],[-133,-118,125,-150,275,0],[159,0],[107,-89,19,-89,-31,0]],"#819c93");
        path([[-183,-15],[-133,-133,125,-165,275,-15]],null,"#69877e",6);
        for(let i=0;i<8;i++){
          const x=i*58-141,y=(x-41)**2*.0018-120;
          rect(x,y,9,45,"#69877e",2);oval(x+4,y,7,6,"#829c93");
        }
      });
      for(let j=0;j<10;j++){
        const x=W-j*S*18,y=204+random()*227;
        path([[x,0],[x-44,94,x+26,y]],null,"#668655aa",2);
        for(let k=0;k<14;k++){
          const t=.3+k*.05;
          leaf(x-88*t+114*t*t,188*t*(1-t)+y*t*t,35*S,Math.PI+(k%2?-.42:.5),"#90ac62bf");
        }
      }
    }else if(bund){
      for(let i=0;i<26;i++){
        const x=random()*W,h=87+random()*218;
        rect(x,693-h,19+random()*62, h,vertical(693-h,693,"#9483a7","#cd95a1"));
      }
      at(W*.133,680,S,0,()=>{
        path([[-64,0],[0,-210],[64,0]],null,"#715e87",12);
        rect(-16,-331,32,330,"#847695");
        rect(-3,-444,6,130,"#a0688c");
        for(const [y,r] of [[-144,65],[-311,36],[-379,13]]){
          oval(0,y,r,r,linear(-r,y-r,r,y+r,"#ffcdab","#d77389","#9b567b"));
          path([[-r,y],[r,y]],null,"#f4c4b9",r*.1);
        }
      });
    }else if(alleys){
      for(let j=0;j<2;j++)at(j?W:0,700,S,0,()=>{
        if(j)c.scale(-1,1);
        for(let i=2;i>=0;i--)at(68+i*95,0,1-i*.15,0,()=>{
          const arch=[[-107,0],[-96,-246],[-126,-296,-60,-218,0,-224],[60,-218,126,-296,96,-246],[107,0]];
          path(arch,vertical(-264,0,"#fffbea","#e8dccc"));
          path(arch.slice(1,4),null,"#3d5c62",12);
          rect(-53,-149,103,149,"#966352",3);rect(-40,-139,79,139,"#684c45");
          for(let n=0;n<4;n++)rect(-34+n*20,-142,4,142,"#945844");
          oval(72,-133,13,21,"#e87a58");rect(71,-116,2,23,"#cb5e4a");
        });
      });
    }else if(palace){
      at(.125*W,712,S,0,()=>{
        rect(-220,-105,510,105,"#b86650");
        for(let j=0;j<2;j++)at(0,-85-j*101,1-j*.24,0,()=>{
          rect(-123,-108,246,110,"#b85342");
          rect(-141,-112,282,28,"#597570");
          for(let n=0;n<6;n++)rect(-110+41*n,-83,13,83,"#ffb878");
          path([[-171,-145],[-123,-114,-81,-163],[-29,-195],[29,-195],[81,-163],[123,-114,171,-145],[145,-111],[-145,-111]],
            vertical(-197,-111,"#ffcf70","#dc8742"));
          rect(-46,-199,92,12,"#cc7845",6);
        });
      });
      for(let j=0;j<3;j++){
        const x=W-(55+j*56)*S,y=437+j*40;
        path([[x,0],[x,y]],null,"#a3563b57",2);
        oval(x,y,24*S,31*S,"#ce6751");rect(x-1,y+28*S,3,32*S,"#c6674e");
      }
    }else if(!coast){
      const x=W*.15,y=259;
      at(x,y,S,0,()=>{
        for(const side of [-1,1])path([[42*side,39],[15*side,102]],null,near,3);
        rect(-20,96,40,29,"#a97055",6);
        for(const [r,color] of [[72,near],[51,mist],[25,snow?far:"#eb8a6a"]]){
          path([[0,77],[-r*.44,72,-r,9,-r,-22],[-r,-111,r,-111,r,-22],[r,9,r*.44,72,0,77]],color);
        }
      });
    }
    if(coast||bund||alleys||water){
      rect(0,680,W,paperFloor?42:105,vertical(680,785,near,far,mist));
      for(let i=0;i<130;i++)rect(random()*W,680+random()*(paperFloor?40:82),5+random()*40,random()*3,"#fffbe591");
      if(coast)at(W*.116,704,S,0,()=>{
        path([[-66,-9],[72,-9],[42,12],[-44,12]],"#c56852");
        path([[0,-164],[7,-18],[82,-18]],"#fff4ce");
        path([[-6,-121],[-6,-18],[-60,-18]],"#fffdfa");
      });
    }else if(paperFloor&&(dino||bamboo||palms)){
      for(const side of [0,1])at(side?W:0,723,S,0,()=>{
        if(side)c.scale(-1,1);
        for(let i=0;i<5;i++){
          const x=i*16;
          leaf(x,0,48-i*3,-.7+i*.48,pick(["#448567","#6f9c63","#90b96a"]));
        }
        path([[0,-20],[28,-9,55,-17,103,1],[0,1]],"#357455");
      });
    }else if(!paperFloor&&(dino||bamboo||palace||palms)){
      const ground=palace?"#b47651":"#5e9876";
      path([[-5,714], [M*.44,726,M*.79,751,M,758],[1.7*M,749,W-180,686,W+5,710],
        [W+5,797],[-5,797]],vertical(708,765,ground,mist));
      for(let j=0;j<2;j++){
        for(let n=0;n<34;n++){
          const x=random()*W*.21;
          leaf(j?W-x:x,744+random()*18,(12+random()*31)*S,random()*2.4-1.2,ground+"8c");
        }
      }
    }
    if(snow)for(let i=0;i<150;i++)lens(random()*W,random()*716,2+random()*6,.79);
    if(!paperFloor){
      rect(0,764,W,236,vertical(764,1000,mist,snow?"#eff4fc":"#fff3de","#fff2e8"));
      glow(M,498,W*.46,427,"#fffcebe6","#fff9eac4","#fff9ea00");
      rect(0,0,W,201,vertical(0,201,"#fffdf3a9","#fffdf300"));
    }
    for(let i=0;i<(bamboo||water||palms?0:3);i++){
      const x=W*.84+i*26*S, y=407-32*i;
      path([[x-13*S,y-6],[x-1,y-5,x,y],[x+4,y-7,x+13*S,y-10]],null,near,2.8);
    }
  }
  // The skyline, bridges and other local motifs are a separate cut-paper
  // layer in front of the mountains. Cast one shadow for the whole layer
  // instead of blurring every individual bamboo leaf or snowflake.
  function souvenir(){
    const layer=document.createElement("canvas");
    layer.width=width;layer.height=height;
    c=layer.getContext("2d");
    c.save();
    c.scale(height/1000,height/1000);
    c.translate(0,1000*paperFloor-709);
    travel();
    c.restore();
    c.globalCompositeOperation="source-atop";
    c.globalAlpha=.14;c.drawImage(ctx.canvas,0,0);
    c.globalAlpha=.95;c.scale(height/1000,height/1000);grain(true);
    c=ctx;
    c.save();
    c.shadowBlur=height*.006;
    c.shadowOffsetX=height*.003;
    c.shadowOffsetY=height*.005;
    c.shadowColor="#36241a99";
    c.drawImage(layer,0,0);c.restore();
    layer.width=1;
  }
  ctx.save();
  try{
    if(paperFloor&&id==="travel"){souvenir();return}
    ctx.scale(height/1000,height/1000);
    ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
    if("filter" in ctx)ctx.filter="none";
    if(id==="window")windowSet();
    else if(id==="cream")seamless();
    else if(id==="forest")forest();
    else if(id==="shelf")cabinet();
    else if(id==="moon")moon();
    else if(id==="travel")travel();
    else plain();
    if(id!=="none")grain();
  }finally{ctx.restore()}
}
