// Project both moving shoes onto a hemisphere below the pelvis. The high
// point of a toe or rolled cuff lifts the hem outwards and up. A single
// continuous field carries the lining, piping, stitches and brushed yarn.
// Above the hem, follow the chin and the wrists under loose capes. Keep
// these displacements in sync in the shader, pressure samples and export.
import * as T from 'three';
// The fitted gusset uses this same point in hip space. Keep a little
// separation along each ray, even when several layers touch one shoe.
export const shoeOrigin=new T.Vector3(.00792,-.183,.012);
// Deep hems also clear the tips of long-pile slippers on a high step.
const liftRatio=.958,maxLift=.194;
const size=80,focal=53,half=(size-1)*.5;
const {floor,ceil,min,max,sqrt}=Math;
const {toHalfFloat,fromHalfFloat}=T.DataUtils;
const neckline=`
  uniform mat4 chinFrame;
  uniform vec4 armRoom[4];
  uniform vec3 seamAxis[2];
  vec3 shoulderEase(vec3 point){
    vec3 shift=vec3(0.);
    for(int i=0;i<4;i++){
      if(armRoom[i].w<=0.)continue;
      vec3 axis=seamAxis[i%2],rel=point+shift-armRoom[i].xyz;
      float h=dot(axis,rel);
      float d=max(0.,dot(rel,rel)-h*h);
      float rise=(i<2?0.098:0.102)-h-d/0.208;
      float t=clamp((rise+.031)/.062,0.,1.);
      float pad=rise>=.031?rise:.031*t*t;
      shift+=axis*(armRoom[i].w*min(.65,pad)*0.933*(1.-smoothstep(.54,.725,-h)));
    }
    return shift;
  }
  vec3 facingEase(vec3 point) {
    vec3 p=(point-chinFrame[3].xyz)*mat3(chinFrame);
    float r=length(p.xy/vec2(.575,.366));
    float w=1.-smoothstep(.108,.191,abs(p.z));
    float s=clamp((1.04-r)/.08,0.,1.);
    return mat3(chinFrame)*vec3(p.xy,0.)*(w*(r<=.96?1.-r:.04*s*s)/max(.49,r));
  }
`;
export const collarShader=neckline+`
  vec3 hemLift(vec3 point,float y){
    vec3 shift=shoulderEase(point);
    return y>=.56?shift+facingEase(point+shift):shift;
  }
`;
export const hemShader=neckline+`
  uniform mat4 shoeFrame;
  uniform sampler2D shoeSurface;
  vec3 hemLift(vec3 point,float y){
    vec3 shift=shoulderEase(point);
    if(y>=.56)return shift+facingEase(point+shift);
    vec3 p=point+shift-shoeFrame[3].xyz;
    float r=max(.001,length(p));
    vec3 q=p*mat3(shoeFrame);
    vec2 uv=.5+q.xz*(${focal}./${size}.)/max(.001,r+q.y);
    float d=texture2D(shoeSurface,uv).r-r;
    float t=clamp((d+.009)/.018,0.,1.);
    return shift+p*((1.-smoothstep(.405,.56,y))*${liftRatio}*min(${maxLift},d>=.009?d:.009*t*t)/r);
  }
`;
// Neckwear shares the upper seam logic but needs no shoe texture.
export function collarClearance(){
  const face=new T.Matrix4().setPosition(.018,1.341,.593),inverse=face.clone().invert();
  const room=Array.from({length:4},()=>new T.Vector4(0,0,0,0));
  const axes=[new T.Vector3(),new T.Vector3()];
  // Match the underside of the inset face, including the down on the chin.
  // A sleeve brushes past it when the palm reaches forward to wipe a tear.
  const local=new T.Vector3(),away=new T.Vector3();
  function ease(p){
    local.copy(p).applyMatrix4(inverse);
    const x=local.x/.575,y=local.y/.366,r=sqrt(x*x+y*y);
    if(r<1.04&&Math.abs(local.z)<.191){
      const w=1-T.MathUtils.smoothstep(Math.abs(local.z),.108,.191);
      const k=w*(r<=.96?1-r:(1.04-r)**2/.16)/max(.49,r);
      local.x*=1+k;local.y*=1+k;p.copy(local).applyMatrix4(face);
    }
  }
  // Round the cloth over the emerging wrist, along a single seam direction.
  // A spherical push would split the panel as a hand passes its centre.
  function shoulders(p){
    for(let i=0;i<4;i++){
      const c=room[i],axis=axes[i%2];
      if(!c.w)continue;
      away.subVectors(p,c);
      const h=away.dot(axis),m=max(0,away.lengthSq()-h*h);
      const gap=(i<2?0.098:0.102)-h-m/0.208;
      if(gap<=-.031||h<=-.725)continue;
      const pad=gap>=.031?gap:(gap+.031)**2/.124;
      p.addScaledVector(axis,c.w*min(.65,pad)*0.933*(1-T.MathUtils.smoothstep(-h,.54,.725)));
    }
  }
  return {
    uniforms:{chinFrame:{value:face},armRoom:{value:room},seamAxis:{value:axes}},
    prepare(charts,cape){
      const head=charts[0];
      face.copy(head.matrix).setPosition(local.set(.01008,-.199,.599).applyMatrix4(head.matrix));
      inverse.copy(face).invert();
      if(!cape){
        for(const c of room)c.w=0;
        return;
      }
      for(let j=0;j<2;j++){
        const hand=charts[j+4].center;
        const v=charts[j+2].center;
        const a=axes[j];
        a.set((j?1:-1)*0.515,0.258,-0.005).applyMatrix4(charts[1].matrix);
        a.sub(away.copy(v).lerp(hand,0.84)).normalize();
        room[j].set(v.x,v.y,v.z,1);
        room[j+2].set(hand.x,hand.y,hand.z,1);
      }
    },
    // Only run this on a private copy being saved. Never change the live
    // cut, even if export starts halfway through an animation.
    bake(geo){
      const p=geo.attributes.position,point=new T.Vector3();
      let changed=false;
      for(let i=0;i<p.count;i++){
        const y=p.getY(i);
        point.fromBufferAttribute(p,i);
        this.lift(point,y);
        if(point.y!==y||point.x!==p.getX(i)||point.z!==p.getZ(i)){
          p.setXYZ(i,point.x,point.y,point.z);
          changed=true;
        }
      }
      if(changed&&geo.attributes.normal)geo.computeVertexNormals();
      return changed;
    },
    lift(p,y){
      shoulders(p);
      if(y>=.56)ease(p);
    }
  };
}
export function hemClearance(skeleton){
  const joint=skeleton?.bones.findIndex(b=>b.name==='Apu_Hips');
  const frame=new T.Matrix4(),center=new T.Vector3();
  const field=new Float32Array(size*size),data=new Uint16Array(field.length);
  const texture=new T.DataTexture(data,size,size,T.RedFormat,T.HalfFloatType);
  texture.minFilter=texture.magFilter=T.LinearFilter;
  let u,v,r;
  const delta=new T.Vector3();
  function locate(p){
    const e=frame.elements;
    const {x,y,z}=delta.subVectors(p,center);
    r=max(.001,sqrt(x*x+y*y+z*z));
    const k=focal/max(.001,r+x*e[4]+y*e[5]+z*e[6]);
    u=half+(x*e[0]+y*e[1]+z*e[2])*k;
    v=half+(x*e[8]+y*e[9]+z*e[10])*k;
  }
  const upper=collarClearance();
  return {
    ...upper,texture,uniforms:{...upper.uniforms,shoeFrame:{value:frame},shoeSurface:{value:texture}},
    start(){
      field.fill(0);
      if(skeleton)frame.multiplyMatrices(skeleton.bones[joint].matrixWorld,skeleton.boneInverses[joint]);
      center.copy(shoeOrigin).applyMatrix4(frame);
      frame.setPosition(center);
    },
    add(p,nap=0){
      locate(p);
      // Include the reach of brushed tips, also exported as fine ribbons.
      const top=r+.016+nap*1.14;
      const x0=max(0,ceil(u-6)),x1=min(size-1,floor(u+6)),y1=min(size-1,floor(v+6));
      for(let y=max(0,ceil(v-6));y<=y1;y++){
        const row=y*size,q=top-.0025*(y-v)*(y-v);
        for(let x=x0;x<=x1;x++){
          const a=q-.0025*(x-u)*(x-u);
          if(a>field[row+x])field[row+x]=a;
        }
      }
    },
    finish(){
      for(let i=0;i<data.length;i++){
        data[i]=toHalfFloat(field[i]);
        field[i]=fromHalfFloat(data[i]);
      }
      texture.needsUpdate=true;
    },
    // Match the vertex shader when this fabric is itself supporting wool.
    lift(p,y){
      upper.lift(p,y);
      if(y>=.56)return;
      locate(p);
      u=max(0,min(size-1.001,u));v=max(0,min(size-1.001,v));
      const a=floor(u),b=floor(v),k=a+size*b,s=u-a,t=v-b;
      const d=(1-t)*((1-s)*field[k]+s*field[k+1])+t*((1-s)*field[k+size]+s*field[k+size+1])-r;
      if(d<=-.009)return;
      p.addScaledVector(delta,liftRatio*min(maxLift,d>=.009?d:(d+.009)**2/.036)*(1-T.MathUtils.smoothstep(y,.405,.56))/r);
    }
  };
}
