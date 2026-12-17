// The source charts include photographed hardware. Remove a photographed
// fastening only where a real one has been sewn. Sample the same column of
// uncovered fabric so a vertical placket continues straight under the knot.
// Coordinates here are source pixels (before the per-garment height fit).
const {min,max,hypot,abs}=Math;
const rows={
  // [left,right, half height, donor row of unoccluded cloth, centre rows]
  18: [343,452,11,157,136],
  84: [356,448,15,139,165],
  104:[338,464,19,74,49,99],
  108:[344,452,14,63,34,93],
  110:[363,433,18,83,44,133],
  180:[305,421,14,62,36,78],
  184:[342,462,20,119,22,87,153],
  193:[343,445,10,37,20,51,84],
  194:[336,458,10,52,36,64,89],
  199:[343,457,16,100,77,121],
  200:[336,459,17,100,69,132,188],
  201:[344,480,17,92,63,122,179],
  203:[318,428,15,82,54,110,182],
  204:[336,457,14,80,57,99],
  205:[330,465,17,71,40,102],
  208:[344,454,13,55,36],
  251:[319,466,20,101,70,135,194],
  256:[342,454,12,45,25,66],
};
// Round areas and diagonals have individual colour and feather widths.
// These affect only the working atlas. The original reference is immutable.
const paths={
  107:[[367,26,430,26,15,0xf5d8b6],[363,68,432,68,15,0xf5d8b6],[381,110,423,110,25,0x784521]],
  195:[[354,62,378,62,14,0x05503b],[413,62,441,62,14,0x074e39],[358,155,373,155,15,0x065845],[418,155,437,155,14,0x08513c]],
  13:[[343,34,456,34,21,0xc71913],[343,88,457,88,18,0xc71913],[400,8,400,121,13,0xb91611]],
  54:[[339,82,447,82,21,0xd01519],[339,148,447,148,21,0xd01519],[395,44,395,201,26,0xffe9d6]],
  56:[[294,118,366,118,15,0xc91a1b],[294,182,366,182,16,0xc91a1b],[324,79,324,214,22,0xffe9de]],
  77:[[381,119,416,119,14,0x598796]],
  81:[[360,42,428,42,17,0x8e1114],[357,82,436,82,17,0x921518]],
  104:[[342,50,366,50,16,0x7e0e19],[434,50,454,50,16,0x810d12],[342,98,361,98,17,0x840f13],[439,98,455,98,17,0x840f15]],
  110:[[375,51,418,52,12,0xffe3c6],[376,132,416,133,14,0xffe3c6]],
  134:[[372,34,432,34,16,0xa3223e]],
  144:[[365,32,429,32,12,0x9f101d]],
  154:[[316,55,463,56,19,0x738232],[316,103,463,103,19,0x738232]],
  155:[[301,57,381,38,16,0x465123]],
  156:[[351,5,451,4,12,0xb8171a],[350,58,451,58,14,0xba1b1b],[350,114,451,114,14,0xb8171a],[397,6,397,136,33,0xffe7cc]],
  157:[[325,53,417,53,16,0x4b6957]],
  263:[[389,58,389,118,32,0x6e4428]],
  265:[[354,56,444,56,12,0x251a1c],[356,98,444,98,16,0x261b1c],[396,60,396,145,26,0x24191d]],
  273:[[354,21,438,21,17,0xc81710],[357,54,441,55,17,0xba1715]],
  12:[[344,40,399,75,34,0x551040],[403,48,403,117,38,0x56113f]],
  42:[[293,100,293,100,54,0x96bce3],[341,69,443,69,22,0x94b9e0]],
  44:[[282,99,282,99,37,0x18213b],[317,169,317,169,43,0x16213d]],
  53:[[310,168,314,168,32,0x0e1f44],[394,133,394,179,27,0x0e1e43]],
  57:[[463,157,466,157,26,0x7ea6c9]],
  84:[[358,107,521,12,15,0x43767a],[361,39,437,38,13,0x43767a],[400,27,401,164,14,0xf3dfc4]],
  109:[[400,38,400,41,28,0xb03026],[400,92,400,94,28,0xb03026]],
  111:[[330,46,325,147,15,0x214693]],
  175:[[325,82,328,82,15,0xe3b78e],[460,81,460,81,16,0xe5bd93],[347,137,348,137,14,0xe5bb92],[458,134,458,135,16,0xe5bb92]]
};
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export function registeredDye(row,source){
  const {n}=row;
  if(!rows[n]&&!paths[n])return source;
  const cloth=Uint8ClampedArray.from(source);
  const apply=(i,alpha,r,g,b)=>{
    cloth[i]+=(r-cloth[i])*alpha;
    cloth[i+1]+=(g-cloth[i+1])*alpha;
    cloth[i+2]+=(b-cloth[i+2])*alpha;
  };
  if(rows[n]){
    const [left,right,h,donor,...centres]=rows[n];
    for(const y0 of centres)for(let y=max(0,y0-h-5);y<=min(255,y0+h+5);y++){
      for(let x=left-6;x<=right+6;x++){
        const fade=smooth((h+5-abs(y-y0))/8)*smooth((min(x-left,right-x)+6)/10);
        const i=(y*800+x)*4,k=(donor*800+x)*4;
        const channel=c=>(source[k+c-3200]+source[k+c]*2+source[k+c+3200])*.25;
        apply(i,fade,channel(0),channel(1),channel(2));
      }
    }
  }
  for(const [a,b,c,d,r,color] of paths[n]||[]){
    const dx=c-a,dy=d-b,len=max(1,dx*dx+dy*dy);
    const x0=max(0,min(a,c)-r-7),x1=min(799,max(a,c)+r+7);
    for(let y=max(0,min(b,d)-r-7);y<=min(255,max(b,d)+r+7);y++){
      for(let x=x0;x<=x1;x++){
        const t=max(0,min(1,((x-a)*dx+(y-b)*dy)/len));
        const dist=hypot(x-a-dx*t,y-b-dy*t);
        apply((y*800+x)*4,smooth((r+7-dist)/10),color>>16,(color>>8)&255,color&255);
      }
    }
  }
  return cloth;
}
