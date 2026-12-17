import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

const choices = [
  {
    id: 'beat-show', label: '节拍秀', summary: '7 首乐曲 · 18 套造型', verb: '开始演出',
    shot: 'beat-play.jpg', alt: '阿噗在唱片舞台上表演，金色换装拍正在落下。',
    tip: '用 D、F、J、K 或点按屏幕上的四条音轨打拍子。长条要按住，遇到金色衣服音符，踩准这一拍就能在台上换装。'
  },
  {
    id: 'apu-wardrobe', label: '3D 衣橱', summary: '677 件单品 · 6 套布景', verb: '打开衣橱',
    shot: 'wardrobe.png', alt: '阿噗换上雪花红袄，右侧可以挑选单品。',
    tip: '点一件衣服试穿，拖动小羊看背面。试试在「城市」里搜 022，穿上熊猫背带裤，再去摄影棚选一束光拍照。'
  },
  {
    id: 'cloud-post', label: '云朵邮局', summary: '四季浮岛 · 12 条邮路', verb: '开始投递',
    shot: 'mail-run.jpg', alt: '小邮差在风车草坡过桥，前方有一封飞信。',
    tip: '用方向键或屏幕摇杆跟着星星走，空格跳跃，Shift 冲刺。第一关要找齐 3 封飞信，送到红邮筒。岔路口的小鸟会带你找到邮票。'
  }
];

async function icon(name, weight = 'bold') {
  const mod = await import('@phosphor-icons/react/dist/ssr/' + name);
  return renderToStaticMarkup(createElement(mod[name], {size: 20, weight, 'aria-hidden': 'true'}));
}

export async function buildPortal({offline, text, read, emit, write, notices}) {
  const file = (name, ext, data) => {
    if (offline) return 'data:image/' + (ext === 'jpg' ? 'jpeg' : ext) + ';base64,' + data.toString('base64');
    return '../' + emit('games/art/' + name, ext, data).url;
  };
  const jpg = await sharp(read('games/portal/cover.png')).jpeg({quality: 90, mozjpeg: true}).toBuffer();
  const cover = file('playground', 'jpg', jpg);
  const brand = file('bud', 'png', read('assets/favicon.png'));
  const meta = [];
  if (!offline && process.env.SITE_URL) {
    const url = new URL('games/', process.env.SITE_URL);
    const escape = u => u.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
    meta.push('<meta property="og:url" content="' + escape(url) + '">');
    meta.push('<meta property="og:image" content="' + escape(new URL(cover, url)) + '">');
  }
  const play = await icon('Play', 'fill');
  const options = [], tabs = [], previews = [];
  for (const [n, entry] of choices.entries()) {
    const {id, label, summary, verb, shot, alt, tip} = entry;
    const url = offline ? id + '.html' : id === 'apu-wardrobe' ? '../' : id + '/';
    const screen = file(id, 'webp', await sharp(read('docs/images/' + shot))
      .resize({width: 1300, withoutEnlargement: true}).webp({quality: 91}).toBuffer());
    options.push(`<a class="game ${id}" href="${url}" aria-label="${verb}，${label}">
      <img class="mini" src="${screen}" alt="">
      <span class="title"><span class="play">${play}</span>${label}</span>
      <span class="summary">${summary}</span>
    </a>`);
    tabs.push('<button type="button" data-pick="' + n + '" aria-pressed="' + (n === 0) + '">' + label + '</button>');
    previews.push('<section class="guide ' + id + '"' + (n ? ' hidden' : '') + '>' +
      '<img src="' + screen + '" loading="lazy" alt="' + alt + '">' +
      '<div class="tip"><p>' + tip + '</p><a href="' + url + '">' + play + verb + '</a></div></section>');
  }
  const js = text('games/portal/portal.js');
  const hash = createHash('sha256').update(js).digest('base64');
  const substitutions = {
    policy: "default-src 'none'; img-src data: " + (offline ? '' : "'self'") +
      "; style-src 'unsafe-inline'; script-src 'sha256-" + hash + "'; base-uri 'none'",
    brand, cover, style: text('games/portal/portal.css'), js,
    how: await icon('BookOpenText'), code: await icon('GithubLogo', 'fill'), close: await icon('X'),
    download: offline ? '' : '<a aria-label="下载离线版" href="https://github.com/xchangee/apu-wardrobe/releases/latest">' +
      await icon('DownloadSimple') + '<span>离线版</span></a>',
    meta: meta.join('\n'), games: options.join('\n'), tabs: tabs.join(''), previews: previews.join('\n'), notices
  };
  const html = text('games/portal/index.html').replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in substitutions)) throw Error('Unknown portal field ' + key);
    return substitutions[key];
  });
  write(offline ? 'index.html' : 'games/index.html', html);
}
