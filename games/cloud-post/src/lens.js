import * as T from 'three';

// One depth buffer for the entire miniature. The two sides of each sampling
// pair cancel on a sloping surface and darken the inside of a crease. Only
// near-focus highlights stay pin-sharp. UI and lettering never pass through it.
export function lens(renderer){
  const gl=renderer.getContext();
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  const supported=gl.getInternalformatParameter(gl.RENDERBUFFER,hdr?gl.RGBA16F:gl.RGBA8,gl.SAMPLES);
  const samples=supported?.length?Math.min(4,supported[0]):0;
  const target=new T.WebGLRenderTarget(2,2,{
    type:hdr?T.HalfFloatType:T.UnsignedByteType,samples,depthBuffer:true,
    depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)
  });
  const film=new T.Scene(),quad=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const controls={
    colorMap:{value:target.texture},depthMap:{value:target.depthTexture},
    size:{value:new T.Vector2()},nearFar:{value:new T.Vector2()},
    focus:{value:8.5},aperture:{value:1.},sun:{value:1.},game:{value:0.},
    region:{value:0.},projection:{value:1.},boost:{value:0.}
  };
  const material=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,toneMapped:false,uniforms:controls,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 coord;
    uniform sampler2D colorMap,depthMap;
    uniform vec2 nearFar,size;
    uniform float focus,aperture,sun,game,region,projection,boost;
    float linearZ(vec2 p){
      float z=texture2D(depthMap,p).x;
      return nearFar.x*nearFar.y/(nearFar.y-(nearFar.y-nearFar.x)*z);
    }
    float rnd(vec2 n){return fract(52.982*fract(dot(n,vec2(.06711056,.00583715))));}
    vec3 compress(vec3 c){
      // Preserve the hue of the embroidery even in a bright shaft of light.
      c=max(c,vec3(0.));
      float peak=max(c.r,max(c.g,c.b));
      if(peak<=.76)return c;
      float mapped=1.-.0576/(peak-.52);
      return mix(c*(mapped/peak),vec3(mapped),1.-1./(1.+.16*(peak-mapped)));
    }
    float term(float dz,float radius){
      return clamp(dz/radius*.95,-1.,1.)*(1.-smoothstep(.6,2.5,abs(dz)/radius));
    }
    void main(){
      vec2 uv=coord;
      float z=linearZ(uv);
      vec3 base=texture2D(colorMap,uv).rgb;
      vec3 c=base;
      float noise=rnd(gl_FragCoord.xy);
      vec2 dir=vec2(cos(noise*3.1416),sin(noise*3.1416));
      mat2 rotate=mat2(-.737,.676,-.676,-.737);
      float ao=0.;
      float radius=mix(.29,.55,game);
      float field=projection/max(1.,z);
      if(z<32.){
        for(int i=0;i<6;i++){
          float scale=.08+.145*float(i);
          float lengthInWorld=radius*scale;
          vec2 off=dir*clamp(lengthInWorld*field,1.,32.)/size;
          float a=term(z-linearZ(uv+off),lengthInWorld+.025);
          float b=term(z-linearZ(uv-off),lengthInWorld+.025);
          ao+=max(0.,a+b-.075);
          dir=rotate*dir;
        }
        ao=clamp(ao*.11,0.,.63)*(1.-smoothstep(14.,32.,z));
      }
      float delta=abs(z-focus);
      float blur=aperture*smoothstep(.8,4.7,delta)*(z<focus?1.25:1.)*min(1.5,size.y/820.);
      blur+=boost*pow(length((uv-.5)*1.56),3.)*2.;
      if(blur>.13){
        vec3 sum=base*1.7;
        float weight=1.7;
        for(int i=0;i<10;i++){
          vec2 v=uv+dir*sqrt((float(i)+.7)/10.)*blur/size;
          float other=linearZ(v);
          float w=smoothstep(.45,1.7,abs(other-focus));
          vec3 b=texture2D(colorMap,v).rgb;
          sum+=b*w;weight+=w;
          dir=rotate*dir;
        }
        c=sum/weight;
      }
      c*=vec3(1.)-ao*vec3(.90,1.02,1.07);
      // Soft directional bounce, a warm shoulder and a restrained lens falloff.
      vec2 q=uv-vec2(.5,.49);
      float edge=dot(q,q);
      float corner=1.-.17*smoothstep(.09,.49,edge);
      float glow=max(0.,1.-length((uv-vec2(.28,1.08))*vec2(1.2,1.6)));
      c+=pow(glow,3.)*vec3(.15,.093,.043)*sun;
      c=compress(c*corner*1.021);
      c=mix(c,vec3(.023,.054,.094),.036*(1.-smoothstep(0.,.27,max(c.r,max(c.g,c.b)))));
      if(region>2.5)c+=vec3(.003,.001,.015)*smoothstep(.1,.6,uv.y);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(noise-.5)/255.;
    }`
  });
  film.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
  return {draw(scene,camera,width,height,focal,mode,region,dash,output=null){
    if(target.width!==width||target.height!==height){
      target.setSize(width,height);
    }
    controls.size.value.set(width,height);
    controls.nearFar.value.set(camera.near,camera.far);
    controls.projection.value=height*.5/Math.tan(camera.fov*Math.PI/360);
    controls.focus.value=focal;
    controls.aperture.value=mode==='play'?.86:mode==='wardrobe'?4.9:mode==='result'?3.8:mode==='photo'?2.45:2.65;
    controls.sun.value=region===3?.1:region===2?1.4:1.;
    controls.region.value=region;
    controls.game.value=mode==='play'?1:0;
    controls.boost.value=dash;
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    renderer.setRenderTarget(output);
    renderer.render(film,quad);
  },release(){target.dispose();}};
}
