import {prepare} from './assets.js';

const loading = document.getElementById('loading');
const bar = loading.querySelector('b');
const label = loading.querySelector('span');

async function start() {
  await prepare(ratio => {
    bar.style.width = (ratio * 44) + '%';
    label.textContent = '阿噗正在整理邮包… ' + Math.floor(ratio * 100) + '%';
  });
  const {init} = await import('./main.js');
  await init();
}

start().catch(error => {
  console.error(error);
  document.body.dataset.error = 'startup';
  loading.hidden = false;
  label.textContent = '暂时无法启动。请检查资源是否完整，并使用支持 WebGL 2 的浏览器。';
  const button = document.createElement('button');
  button.textContent = '重新进入';
  button.onclick = () => location.reload();
  loading.append(button);
});
