import * as T from 'three';
import {cityItems, cityMap} from './cities.js';
import {fibres} from './city-fabric.mjs';

// Make the two pictures from the actual garment. The camera is independent
// of the user's angle. We reuse one WebGL context, even on a phone.
export function mountComparison(trigger, art, current, garment, renderer, scene, camera) {
  const dialog = document.createElement('dialog');
  dialog.id = 'compare';
  dialog.setAttribute('aria-labelledby', 'compare-title');
  dialog.innerHTML = [
    '<div class="compare-head"><h2 id="compare-title">逐件对照</h2>',
    '<button type="button" aria-label="关闭对照">返回细节</button></div>',
    '<div class="compare-pair">',
    '<figure><canvas aria-label="服装正面"></canvas><figcaption>正面</figcaption></figure>',
    '<figure><canvas aria-label="服装背面"></canvas><figcaption>背面</figcaption></figure></div>',
    '<p role="status"></p>',
    '<label><input type="search" placeholder="搜索城市、主题、面料或编号" aria-label="检索服装"><output></output></label>',
    '<div class="compare-items"></div>'
  ].join('');
  document.getElementById('cloth').append(dialog);
  const status = dialog.querySelector('p');
  const grid = dialog.querySelector('.compare-items');
  const search = dialog.querySelector('input');
  const output = dialog.querySelector('output');
  const pair = dialog.querySelector('.compare-pair');
  const buttons = new Map();
  const thumbs = new Map(Array.from(art.querySelectorAll('[data-photo]'), image => [image.dataset.photo, image]));
  dialog.querySelector('button').onclick = () => dialog.close();
  const filter = () => {
    const query = search.value.toLowerCase().trim().split(/[\s·，、]+/);
    let count = 0;
    for (const item of cityItems) {
      const visible = query.every(word => item.search.toLowerCase().includes(word));
      buttons.get(item.id).hidden = !visible;
      if (visible) count++;
    }
    output.textContent = count ? count + ' 款' : '未找到款式';
    grid.scrollTop = 0;
  };
  function fill() {
    const fragment = document.createDocumentFragment();
    for (const item of cityItems) {
      const button = document.createElement('button');
      const image = thumbs.get(item.id).cloneNode();
      button.dataset.id = item.id;
      button.append(image, item.id.slice(4) + ' · ' + item.city);
      button.title = item.name;
      button.setAttribute('aria-label', item.id.slice(4) + ' ' + item.name);
      button.onclick = () => { location.hash = 'city/' + item.id.slice(4); };
      buttons.set(item.id, button);
      fragment.append(button);
    }
    grid.append(fragment);
    search.oninput = filter;
    filter();
  }
  function refresh() {
    if (!dialog.open) return;
    const group = garment();
    if (!group || group.name !== current()) return;
    const row = cityMap.get(current());
    status.textContent = [row.city, row.title, fibres[row.finish.fabric][0]].join(' · ');
    grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
    buttons.get(current()).setAttribute('aria-pressed', 'true');
    const canvas = renderer.domElement;
    const side = Math.min(canvas.width, canvas.height);
    const size = new T.Box3().setFromObject(group).getSize(new T.Vector3());
    const half = .565 * Math.max(size.x, size.y, .1);
    const x = half * canvas.width / side, y = half * canvas.height / side;
    const lens = new T.OrthographicCamera(-x, x, y, -y, .02, 14);
    let direction = 1;
    for (const shot of pair.querySelectorAll('canvas')) {
      shot.width = shot.height = Math.min(960, side);
      lens.position.set(0, .14, 4 * direction);
      lens.lookAt(0, 0, 0);
      renderer.render(scene, lens);
      shot.getContext('2d').drawImage(canvas, (canvas.width - side) / 2,
        (canvas.height - side) / 2, side, side, 0, 0, shot.width, shot.height);
      direction = -1;
    }
    renderer.render(scene, camera);
    pair.style.visibility = '';
  }
  trigger.onclick = () => {
    if (!buttons.size) fill();
    dialog.showModal();
    refresh();
    buttons.get(current())?.scrollIntoView({block: 'nearest'});
  };
  return {
    refresh,
    loading() {
      status.textContent = '正在展开裁片…';
      pair.style.visibility = 'hidden';
    },
    fail() {
      status.textContent = '未能展开裁片，请检查网络后重试。';
    }
  };
}
