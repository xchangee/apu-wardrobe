import * as T from 'three';

// Scene materials reuse the swatches from the lamb's actual wardrobe.
// A stable 3-axis projection avoids seams at the edges of the floating isles.
const print={weave:{value:null},wool:{value:null},knit:{value:null}};
export async function unroll(){
  const art=document.getElementById('closet-art').content;
  await Promise.all([['weave','caban'],['wool','terry_cloth'],['knit','knitted_fleece']].map(async ([key,id])=>{
    const img=new Image();
    img.src=art.querySelector('[data-fabric="'+id+'"][data-pass="weave"]').src;
    await img.decode();
    const t=new T.Texture(img);
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;
    print[key].value=t;
  }));
}
const vertex=`varying vec3 toyPoint;
varying vec3 toyNormal;
varying vec3 toyLocal;
`;
const surface=`
  vec3 N=abs(toyNormal);
  N=N*N*N*N;
  N/=max(.00001,N.x+N.y+N.z);
  vec3 P=toyPoint;
  float rib=0.;
  #ifdef PAPER_TIMBER
    vec3 lp=toyLocal;
    float ring=lp.z*4.6+lp.y*5.+.29*sin(lp.x*5.3+lp.z);
    float whorl=dot(vec2(5.3,1.9)*vec2(lp.x+.37,lp.z-.46),vec2(lp.x+.37,lp.z-.46));
    ring+=.78*exp(-8.*whorl);
    float lumber=sin(ring*5.3)*.75+.21*cos(ring*9.67);
    float grain=texture2D(weave,vec2(lp.x*.15,lp.y+.38*lp.z)).r;
    rib=.051*lumber+(grain-.765)*.93-.128*exp(-32.*whorl);
  #else
    #ifdef PAPER_MOSS
      float fine=texture2D(wool,P.xz*.235).r;
      float raw=texture2D(knit,P.xz*.475).r;
      float tuff=texture2D(wool,P.xz*.024).r;
      rib=(fine-.636)*1.32+(raw-.76)*.81+(tuff-.63)*.48;
      diffuseColor.rgb+=vec3(.024,.035,.008)*sin(.38*P.z-1.4*P.x);
    #else
      vec3 S=vec3(P.x,P.y,P.z)*.298;
      float felt=dot(vec3(texture2D(weave,S.yz).r,texture2D(weave,S.xz).r,texture2D(weave,S.xy).r),N);
      float flock=texture2D(wool,vec2(P.x+.36*P.z,P.y+.73*P.z)*.33).r;
      rib=(felt-.764)*1.25+.66*(flock-.636);
    #endif
  #endif
  diffuseColor.rgb*=clamp(1.+rib,.49,1.53);
`;
export function fabricSurface(shader,kind){
  Object.assign(shader.uniforms,print);
  shader.vertexShader=vertex+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    toyLocal=position;
    #ifdef USE_INSTANCING
      toyPoint=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    #else
      toyPoint=(modelMatrix*vec4(position,1.)).xyz;
    #endif
    toyNormal=normalize(transformedNormal*mat3(viewMatrix));
  `);
  shader.fragmentShader=(kind==='wood'?'#define PAPER_TIMBER\n':kind==='moss'?'#define PAPER_MOSS\n':'')+
    vertex+'uniform sampler2D weave;uniform sampler2D wool;uniform sampler2D knit;\n'+shader.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\n'+surface)
    .replace('#include <opaque_fragment>',`
      vec3 viewdir=normalize(vViewPosition);
      float grazing=pow(max(0.,1.-max(0.,dot(normal,viewdir))),3.);
      float velvet=max(.0,dot(normal,normalize(vec3(-.28,.87,-.31))));
      vec3 tint=mix(vec3(.98,.74,.47),sqrt(max(diffuseColor.rgb,vec3(0.))),.55);
      outgoingLight+=tint*grazing*(.065+.43*velvet);
      // Warm key on the top, blue-green bounce under overhangs.
      outgoingLight+=vec3(.011,.016,.023)*max(0.,-toyNormal.y);
      float shine=pow(max(0.,dot(normal,normalize(vec3(-.44,.65,.65)))),18.);
      outgoingLight+=vec3(1.,.92,.7)*shine*.082;
      #include <opaque_fragment>
    `);
}
