// Each tab or reload has its own short code. No account data or storage needed.
export function createDownloadName() {
  const page = crypto.getRandomValues(new Uint32Array(1))[0].toString(36).padStart(7, "0");
  const two = value => String(value).padStart(2, "0");
  let serial = 0;
  return (ext, motion) => {
    const now = new Date();
    const day = now.getFullYear() + two(now.getMonth()+1) + two(now.getDate());
    const time = two(now.getHours()) + two(now.getMinutes()) + two(now.getSeconds());
    const kind = ext === "glb" ? "角色" : ext === "png" ? "搭配" : motion || "旋转一圈";
    const number = String(++serial).padStart(3, "0");
    return ["卷毛小羊阿噗", kind, day, time, page, number].join("-") + "." + ext;
  };
}
