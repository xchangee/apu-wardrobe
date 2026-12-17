// Combing lives in bind coordinates, shared by the WebGL line pile and
// the tapered GLB tufts. Using XYZ keeps direction continuous over UV seams.
const {sin,cos}=Math;
export function comb(out,root,n,x,y,z,kind){
  const velvet=kind==='velvet'||kind==='suede'||kind==='flannel';
  const wool=kind==='boucle'||kind==='curls';
  const long=kind==='cloudPile'||kind==='plush';
  const soft=velvet||wool||long;
  const wave=sin(root.x*102+root.y*57+root.z*73)+.53*cos(root.x*69-root.y*113+root.z*32);
  const part=cos(root.z*118+root.x*54+root.y*24);
  const stray=wool?.926:soft?.618:.85;
  const down=velvet?.547:wool?.158:long?.413:.317;
  const curl=wool?.354:long?.278:velvet?.148:.109;
  out.set(x*stray+wave*curl,y*stray-down+.105*part,z*stray+(.57*wave+.52*part)*curl);
  out.addScaledVector(n,-out.dot(n));
  return out;
}
