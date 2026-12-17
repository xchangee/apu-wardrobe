// Rasterize a single immutable mark per export, including for the live recorder.
export function signatureArtwork(profile, side, height=side) {
  if (!profile) return null;
  const {name, photo} = profile;
  const portrait = Math.round(side * .062);
  const gap = Math.round(side * .015);
  const pad = Math.round(side * .009);
  const margin = Math.round(side * .036) - pad;
  const mark = document.createElement("canvas");
  const ctx = mark.getContext("2d");
  const family = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
  const font = size => '600 ' + size + 'px ' + family;
  let size = Math.round(side * .029);
  ctx.font = font(size);
  const maxText = side * .43;
  if (ctx.measureText(name).width > maxText) {
    size = Math.max(Math.round(side * .021), Math.floor(size * maxText / ctx.measureText(name).width));
    ctx.font = font(size);
  }
  const textWidth = Math.min(maxText, Math.ceil(ctx.measureText(name).width));
  mark.width = pad + portrait + gap + textWidth + 2 * gap;
  mark.height = portrait + 2 * pad;
  const center = mark.height / 2;
  ctx.fillStyle = "rgba(255,253,250,.93)";
  ctx.beginPath();
  ctx.roundRect(0, 0, mark.width, mark.height, center);
  ctx.fill();
  ctx.textBaseline = "middle";
  ctx.save();
  ctx.beginPath();
  ctx.arc(center, center, portrait / 2, 0, 2 * Math.PI);
  ctx.clip();
  ctx.fillStyle = "#ffebd8";
  ctx.fillRect(pad, pad, portrait, portrait);
  if (photo) ctx.drawImage(photo, pad, pad, portrait, portrait);
  else {
    ctx.fillStyle = "#994316";
    ctx.font = font(Math.round(portrait * .48));
    ctx.textAlign = "center";
    ctx.fillText(Array.from(name)[0], center, center);
  }
  ctx.restore();
  ctx.fillStyle = "#54372d";
  ctx.font = font(size);
  ctx.fillText(name, pad + portrait + gap, center, textWidth);
  return {mark, x:margin, y:height - margin - mark.height};
}

export function signatureMark(profile, side, height=side) {
  const artwork = signatureArtwork(profile, side, height);
  if (!artwork) return null;
  const {mark,x,y} = artwork;
  return target => target.drawImage(mark,x,y);
}
