const $ = id => document.getElementById(id);
const button = $("identity");
const label = $("identity-label");
const portrait = $("identity-photo");
const emptyIcon = portrait.firstElementChild;
let profile = null;
// This signature lives only in the page. Never store the photo or name.
export const previewProfile = () => profile;

function display(next, text, action) {
  const changed = profile !== next;
  profile = next;
  portrait.replaceChildren(next?.photo || (next ? Array.from(next.name)[0] : emptyIcon));
  label.textContent = next ? next.name : text;
  button.title = next ? next.name + " · 头像和姓名将随图片、视频一起导出" : text;
  button.disabled = !action;
  button.onclick = action || null;
  button.hidden = false;
  if (changed) button.dispatchEvent(new Event("signaturechange"));
}

// Freeze one centre-cropped frame even if the local image is animated.
async function loadPortrait(src) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.referrerPolicy = "no-referrer";
  const timer = setTimeout(() => image.removeAttribute("src"), 6500);
  try {
    image.src = src;
    await image.decode();
    const w = image.naturalWidth, h = image.naturalHeight, crop = Math.min(w, h);
    const square = document.createElement("canvas");
    square.width = square.height = 192;
    square.getContext("2d").drawImage(image, (w - crop) / 2, (h - crop) / 2, crop, crop, 0, 0, 192, 192);
    const photo = new Image();
    photo.alt = "";
    photo.draggable = false;
    photo.src = square.toDataURL("image/png");
    await photo.decode();
    return photo;
  } finally {
    clearTimeout(timer);
  }
}

export function initIdentity() {
  const dialog = $("signature-editor"), form = dialog.querySelector("form");
  const name = $("signature-name"), file = $("signature-file"), preview = $("signature-preview");
  const clear = $("signature-clear"), save = $("signature-save"), error = $("signature-error");
  let photo, request = 0;
  function previewPhoto() {
    preview.replaceChildren(photo?.cloneNode() || emptyIcon.cloneNode(true));
  }
  function edit() {
    name.value = profile?.name || "";
    photo = profile?.photo;
    previewPhoto();
    clear.hidden = !profile;
    save.disabled = false;
    error.textContent = "";
    dialog.showModal();
  }
  const update = next => display(next, "设置署名", edit);
  file.onchange = async () => {
    const input = file.files[0];
    if (!input) return;
    const id = ++request;
    const src = URL.createObjectURL(input);
    save.disabled = true;
    error.textContent = "";
    try {
      if (!/^image\/(jpeg|png|webp)$/.test(input.type)) throw Error();
      const next = await loadPortrait(src);
      if (id === request) { photo = next; previewPhoto(); }
    } catch {
      if (id === request) error.textContent = "请选择可打开的 JPG、PNG 或 WebP 图片。";
    } finally {
      URL.revokeObjectURL(src);
      if (id === request) save.disabled = false;
    }
  };
  clear.onclick = () => { update(null); dialog.close(); };
  $("signature-cancel").onclick = () => dialog.close();
  form.onsubmit = event => {
    event.preventDefault();
    const text = name.value.trim();
    update(text ? {name:text, photo} : null);
    dialog.close();
  };
  dialog.onclose = () => { request++; form.reset(); photo = null; preview.replaceChildren(); };
  dialog.addEventListener("keydown", event => event.stopPropagation());
  button.setAttribute("aria-haspopup", "dialog");
  update(null);
}

export function exportProfile(signal) {
  signal.throwIfAborted();
  return profile;
}

export function assertCurrentProfile(snapshot) {
  if (snapshot && snapshot !== profile) throw Error("署名已变更，请重新导出。");
}
