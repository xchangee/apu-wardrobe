// Registration from the 1080×1920 references, relative to the 720×440 torso
// crop at 180,1040. Keep the original lettering, including the train pictogram.
// These patches are stored in the unused left margin of the source charts.
export const swatches={
  161:[[153,300,118,57],[426,279,99,65]],
  180:[[186,248,106,89]],
  189:[[458,278,76,37]],
  200:[[509,275,43,81],[605,303,39,36]],
  201:[[531,282,82,47]],
  202:[[454,181,76,43]],
  208:[[401,231,127,75]],
  213:[[412,270,100,44]],
  229:[[410,262,104,43]],
  240:[[421,230,86,65],[410,141,53,69]],
  257:[[382,267,141,38]],
  317:[[420,204,82,92]]
};
export function labels(n){
  const out=[];
  let top=9;
  for(const [x,y,w,h] of swatches[n]||[]){
    out.push({x:x+180,y:y+1040,w,h,left:11,top});top+=h+15;
  }
  return out;
}
export const isLabel=n=>!!swatches[n];
