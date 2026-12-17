const guide = document.querySelector('dialog');
const tabs = [...guide.querySelectorAll('[data-pick]')];
const entries = [...guide.querySelectorAll('.guide')];
function select(index) {
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-pressed', String(i === index));
    entries[i].hidden = i !== index;
  });
}
for (const [i, tab] of tabs.entries()) {
  tab.onclick = () => select(i);
  tab.onkeydown = event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const next = (i + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    tabs[next].focus();
    select(next);
    event.preventDefault();
  };
}
document.getElementById('how').onclick = () => {
  guide.showModal();
  tabs.find(tab => tab.getAttribute('aria-pressed') === 'true').focus();
};
document.getElementById('close').onclick = () => guide.close();
guide.addEventListener('click', e => {
  if (e.target !== guide) return;
  const rect = guide.getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
    guide.close();
  }
});
