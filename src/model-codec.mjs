// Reversible byte transform for the cloud lamb GLB, before gzip. Keep the GLB
// header, images and padding intact. Arithmetic is on integer bit patterns,
// including for floats. Every reconstructed byte is checked before shipping.
export function packGeometry(glbBuffer) {
  const glb = Buffer.isBuffer(glbBuffer) ? glbBuffer : Buffer.from(glbBuffer);
  if (glb.toString('ascii',0,4) !== 'glTF' || glb.readUInt32LE(4) !== 2 ||
      glb.readUInt32LE(8) !== glb.length || glb.toString('ascii',16,20) !== 'JSON') {
    throw Error('Expected a GLB 2.0 file');
  }
  const header = 28 + glb.readUInt32LE(12);
  const doc = JSON.parse(glb.subarray(20,header-8));
  const plan = {length:glb.length, blocks:[]};
  const parts = [], handled = new Set();
  const source = glb.byteOffset % 4 === 0 ? glb : Buffer.from(glb);

  const directions=new Set(), colors=new Set();
  for (const mesh of doc.meshes) for (const {attributes} of mesh.primitives) {
    if ('COLOR_0' in attributes) colors.add(attributes.COLOR_0);
    for (const key of ['NORMAL','TANGENT']) if (key in attributes) directions.add(attributes[key]);
  }

  // The Blender exporter rounds these directions before normalizing normals
  // in Z-up space, then swaps the Y/Z axes. Recover the actual integer source
  // values, accepting only an exact float32 replay. If an exporter changes,
  // keep the original bit-pattern predictor for the entire attribute instead.
  function recoverDirections(data,width) {
    if (width!==3 && width!==4) return null;
    const f=Math.fround;
    const result=new Int16Array(data.length);
    for (let i=0;i<data.length;i+=width) {
      const a=data[i], b=data[i+1], c=data[i+2];
      if (Object.is(a,-0) || Object.is(b,-0) || Object.is(c,-0)) return null;
      let x=Math.round(a*10000), y=Math.round(b*10000), z=Math.round(c*10000);
      if (width===3) {
        let found=false;
        // Rounding a normalized direction can move one or two coordinates
        // by one unit. Try the central candidate first.
        for (let k=0;k<27;k++) {
          const u=x+(k+1)%3-1, v=y+(Math.floor(k/3)+1)%3-1, w=z+(Math.floor(k/9)+1)%3-1;
          const X=f(u/10000), Y=f(v/10000), Z=f(w/10000);
          const squared=f(f(f(X*X)+f(Z*Z))+f(Y*Y));
          const mean=(1+squared)*.5;
          const len=f((mean+squared/mean)*.5);
          if (f(X/len)===a && f(Y/len)===b && f(Z/len)===c) {
            x=u; y=v; z=w; found=true; break;
          }
        }
        if (!found) return null;
      } else {
        const sign=data[i+3];
        if (Math.abs(sign)!==1 || f(x/10000)!==a || f(y/10000)!==b || f(z/10000)!==c) return null;
        result[i+3]=sign;
      }
      result[i]=x;
      result[i+1]=y;
      // Predict the third component from the unit sphere. Store its exact
      // deviation and original sign even at the equator.
      const pred=Math.round(Math.sqrt(Math.max(0,100000000-x*x-y*y)));
      result[i+2]=(Math.abs(z)-pred)*2+(z<0?1:0);
    }
    return result;
  }

  function span(id) {
    const a = doc.accessors[id], v = doc.bufferViews[a.bufferView];
    const bytes = ({5126:4,5125:4,5123:2,5121:1})[a.componentType];
    const width = ({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16})[a.type];
    const offset = header + (v.byteOffset || 0);
    if (!bytes || !width || a.byteOffset || v.byteStride || v.buffer !== 0 ||
        v.byteLength !== a.count*width*bytes) throw Error('Unsupported accessor '+id);
    const View = bytes === 4 ? Uint32Array : bytes === 2 ? Uint16Array : Uint8Array;
    return {offset,width,bytes,count:a.count,
      data:new View(source.buffer,source.byteOffset+offset,width*a.count)};
  }

  // Each slot addresses one pair of ribbon edges shared between material
  // bands. The second edge is predicted from the first. Store planes of
  // differences so runs of small deltas share their high bytes under gzip.
  function attribute(ids,rows=null) {
    const views = ids.map(span);
    let angular=false;
    if (ids.every(id=>directions.has(id) && doc.accessors[id].componentType===5126)) {
      const encoded=views.map(v=>recoverDirections(new Float32Array(source.buffer,source.byteOffset+v.offset,v.data.length),v.width));
      if (encoded.every(Boolean)) {
        angular=true;
        views.forEach((v,i)=>{v.bytes=2; v.data=encoded[i];});
      }
    }
    // Baked fibre occlusion tints use a small subset of RGBA8 colours.
    // Keep exact palette bytes, and delta-code colour indices in shade order.
    let paletteSize;
    if (ids.every(id=>colors.has(id)) && views.every(v=>v.width===4 && v.bytes===1 && v.offset%4===0)) {
      const palette=new Set();
      const inputs=views.map(v=>new Uint32Array(source.buffer,source.byteOffset+v.offset,v.count));
      for (const data of inputs) for (const value of data) palette.add(value);
      if (palette.size<65536 && palette.size*4<views[0].count) {
        const shade=v=>((v&255)<<16)+(v&65280)+((v>>>16)&255);
        const sorted=Uint32Array.from(palette).sort((a,b)=>shade(a)-shade(b));
        const index=new Map();
        sorted.forEach((v,i)=>index.set(v,i));
        paletteSize=sorted.length;
        parts.push(Buffer.from(sorted.buffer));
        for (let j=0;j<views.length;j++) {
          const data=inputs[j], codes=new Uint16Array(data.length);
          for (let i=0;i<data.length;i++) codes[i]=index.get(data[i]);
          Object.assign(views[j],{data:codes,width:1,bytes:2});
        }
      }
    }
    const {width,bytes,count} = views[0];
    const rings = rows ? Math.max(...rows.flat())+1 : 1;
    const strands = rows ? count/(rows[0].length*2) : count;
    const stride = width*bytes, n = strands*rings;
    const out = Buffer.alloc(n*stride*(rows ? 2 : 1));
    const slots = [];
    for (let v=0; v<views.length; v++) {
      const order = rows ? rows[v] : [0], pitch = width*(rows ? 2 : 1);
      if (views[v].bytes !== bytes || views[v].width !== width ||
          views[v].data.length !== strands*order.length*pitch) {
        throw Error('Incompatible fibre attributes');
      }
      for (let i=0; i<order.length; i++) {
        slots[order[i]] ??= {data:views[v].data,base:i*pitch,pitch:order.length*pitch};
      }
    }
    // Fold small negative and positive deltas together. In multi-byte
    // streams, group corresponding positions of each lock of wool.
    const shift=32-8*bytes;
    function write(offset,value) {
      const delta=(value<<shift)>>shift;
      value=(delta<<1)^(delta>>31);
      out[offset] = value;
      if (bytes>1) out[offset+n] = value>>>8;
      if (bytes>2) { out[offset+2*n] = value>>>16; out[offset+3*n] = value>>>24; }
    }
    for (let c=0; c<width; c++) {
      const plane = c*bytes*n;
      let prev = 0, j = 0;
      for (let r=0; r<strands; r++) {
        if (rows) prev=0;
        for (let k=0; k<rings; k++,j++) {
          const {data,base,pitch} = slots[k], i = base+r*pitch+c;
          const value = data[i];
          const dest=plane+(rows && bytes>1 ? k*strands+r : j);
          write(dest,value-prev);
          prev = value;
          if (rows) write(dest+n*stride,data[i+width]-value);
        }
      }
    }
    for (const id of ids) handled.add(id);
    parts.push(out);
    plan.blocks.push({paletteSize,angular:angular||undefined,target:views.map(v=>v.offset),rows,bytes,width,rings,strands});
  }

  // The original groom
  // splits the middle of each ribbon at exact shared pairs. Only fold these
  // known layouts. Verify the reconstruction below before returning a plan.
  const shortPile = new Set(['Honey velour','Inner ear velvet','Mandarin nap','Milk plush']);
  for (const mesh of doc.meshes) {
    const ps = mesh.primitives;
    const rows = mesh.name === 'Lambswool curls' ? [[0,1],[1,2,3,6,7],[3,4,5,6]]
      : shortPile.has(mesh.name) ? [[0,1],[1,2]] : null;
    if (!rows || rows.length !== ps.length) continue;
    for (const key of Object.keys(ps[0].attributes)) {
      attribute(ps.map(p=>p.attributes[key]),rows);
    }
  }
  for (let i=0; i<doc.accessors.length; i++) if (!handled.has(i)) attribute([i]);

  // Copy every range outside the transformed views, including original PNGs.
  const ranges = doc.accessors.map(a=>doc.bufferViews[a.bufferView])
    .map(v=>[header+(v.byteOffset||0),v.byteLength]).sort((a,b)=>a[0]-b[0]);
  let cursor=0;
  for (const [start,length] of [...ranges,[glb.length,0]]) {
    if (cursor<start) {
      parts.push(glb.subarray(cursor,start));
      plan.blocks.push({offset:cursor,bytes:start-cursor});
    }
    cursor=Math.max(cursor,start+length);
  }
  const packed = Buffer.concat(parts);
  if (!glb.equals(unpackGeometry(packed,plan))) throw Error('GLB transform is not reversible');
  return {packed,plan};
}

// This function is embedded directly in the viewer. No outside dependencies.
export function unpackGeometry(packed,plan) {
  const glb = new Uint8Array(plan.length);
  let ptr=0;
  for (const {offset,target,rows,bytes,width,rings,strands,angular,paletteSize} of plan.blocks) {
    if (!target) {
      glb.set(packed.subarray(ptr,ptr+bytes),offset);
      ptr+=bytes;
      continue;
    }
    let palette;
    if (paletteSize) {
      palette=new Uint32Array(paletteSize);
      new Uint8Array(palette.buffer).set(packed.subarray(ptr,ptr+4*paletteSize));
      ptr+=4*paletteSize;
    }
    const n=strands*rings, step=width*bytes;
    const View=bytes===4 ? Uint32Array : bytes===2 ? Uint16Array : Uint8Array;
    function read(i) {
      const v=bytes===4 ? packed[i]|(packed[i+n]<<8)|(packed[i+n*2]<<16)|(packed[i+n*3]<<24)
        : bytes===2 ? packed[i]|(packed[i+n]<<8) : packed[i];
      return (v>>>1)^-(v&1);
    }
    if (!rows) {
      const out=new View(glb.buffer,target[0],strands*width);
      for (let c=0; c<width; c++) {
        let prev=0, i=ptr+c*bytes*n;
        for (let j=c; j<out.length; j+=width) {
          prev=(prev+read(i++))|0;
          out[j]=prev;
        }
      }
    } else {
      // Reconstruct each edge pair once. Copy it into every band that uses it.
      const pair=width*2, edges=new View(n*pair);
      for (let c=0; c<width; c++) {
        let i=ptr+n*bytes*c, j=c;
        for (let r=0; r<strands; r++) {
          let prev=0;
          for (let k=0; k<rings; k++,i++,j+=pair) {
            const source=bytes>1 ? ptr+n*bytes*c+k*strands+r : i;
            prev=(prev+read(source))|0;
            edges[j]=prev;
            edges[j+width]=prev+read(source+n*step);
          }
        }
      }
      for (let t=0; t<target.length; t++) {
        const row=rows[t], out=new View(glb.buffer,target[t],strands*row.length*pair);
        let index=0;
        for (let s=0; s<strands; s++) {
          for (let k=0; k<row.length; k++) {
            const base=(s*rings+row[k])*pair;
            for (let j=0; j<pair; j++) out[index++]=edges[base+j];
          }
        }
      }
    }
    if (palette) {
      for (let t=0;t<target.length;t++) {
        const size=strands*(rows?rows[t].length*2:1);
        const input=new Uint16Array(glb.buffer,target[t],size);
        const output=new Uint32Array(glb.buffer,target[t],size);
        for (let i=size-1;i>=0;i--) output[i]=palette[input[i]];
      }
    }
    if (angular) {
      const f=Math.fround;
      for (let t=0;t<target.length;t++) {
        const size=strands*width*(rows?rows[t].length*2:1);
        // Expand the temporary integers in place, from the end backward.
        const input=new Int16Array(glb.buffer,target[t],size);
        const output=new Float32Array(glb.buffer,target[t],size);
        for (let i=size-width;i>=0;i-=width) {
          const x=input[i], y=input[i+1], r=input[i+2];
          const z=((r>>1)+Math.round(Math.sqrt(Math.max(0,100000000-x*x-y*y))))*((r&1)?-1:1);
          const X=f(x/10000), Y=f(y/10000), Z=f(z/10000);
          // The length is very close to one. Two Newton steps from
          // one reproduce the exporter's float32 result using only
          // deterministic arithmetic, also on mobile browsers.
          const squared=f(f(f(X*X)+f(Z*Z))+f(Y*Y));
          const mean=(1+squared)*.5;
          const len=width===3 ? f((mean+squared/mean)*.5) : 1;
          if (width===4) output[i+3]=input[i+3];
          output[i]=X/len; output[i+1]=Y/len; output[i+2]=Z/len;
        }
      }
    }
    ptr+=n*step*(rows ? 2 : 1);
  }
  if (packed.length!==ptr) throw Error('Unexpected GLB payload length');
  return glb;
}
