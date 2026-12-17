# 验证与静态发布

## 先跑一遍

在仓库根目录用 Node.js 24 运行以下命令。构建与数据测试不依赖浏览器。浏览器检查默认使用已安装的桌面 Chrome，要求支持 WebGL 2。

```sh
npm ci
npm test
npm run build
npm run test:assets
npm run test:collection
npm run test:browser
```

预览可以用 `npm run preview`。预览服务只监听 `127.0.0.1`，默认端口是 4173。端口占用时会选择空闲端口，用终端打印的 Playground 地址进入合集，Apu Wardrobe 地址进入衣橱。可通过环境变量 `PORT` 指定端口。

测试脚本会自动启动独立的本地预览，挂在 `/apu-wardrobe/` 子目录下。浏览器截图、样例导出和失败画面在 `test-results/`。避免把这些文件和自己保存的作品一起提交。

| 运行命令 | 适合验证什么 |
| --- | --- |
| `npm test` | 单品和缩略图、版型与接触阴影、骨骼和 8 个动作、模型编码还原、锁定规则、坏存储兼容、倾斜校准、重复导出命名 |
| `npm run test:browser` | 试穿和卸下、搜索、收藏与搭配恢复、动作与表情组合、摄影棚构图、PNG 尺寸和重复保存、署名、窄屏操作、单件对照与静态 GLB |
| `npm run test:browser -- --media` | 另导出带骨骼的 GLB、转台视频和动作视频。使用 Khronos glTF Validator 检查两种 GLB，视频需要本机浏览器具备可用的编码器 |
| `npm run test:catalog` | 按分类逐件解码缩略图、穿上、等待渲染、再取下。核对 677 个不同的单品及选择状态。需要几分钟 |
| `npm run build:offline` 后运行 `npm run test:browser -- --offline` | 拦截全部 HTTP 请求，通过本地文件打开 HTML，验证核心流程且没有 HTTP 请求 |

脚本可以组合使用。例如 `npm run test:browser -- --offline --media`。用 `BROWSER_PATH` 指向本机兼容的 Chrome 或 Chromium 可执行文件。需要额外测试 WebKit 时可执行以下命令，第一次会下载 Playwright 匹配的浏览器。

```sh
node node_modules/playwright-core/cli.js install webkit
BROWSER=webkit npm run test:browser
```

本文中的环境变量写法适用于 macOS 和 Linux 的 shell。在 PowerShell 中可以先执行 `$env:BROWSER = "webkit"`，完成后用 `Remove-Item Env:BROWSER` 清除变量。

## 验证合集和两款衍生游戏

请先构建相应版本。`test:collection` 从菜单逐个点击进入游戏，会检查 320、390、844 和 1440 像素宽的菜单、键盘切换说明、音乐试听、切换造型、跨游戏试穿成都款和第一次投递。`test:assets` 核对构建出的脚本、图像、音乐、分块与清单，并用 glTF Validator 检查两份轻量模型。

```sh
npm run build:offline
npm run test:collection -- --offline
BROWSER=webkit npm run test:collection
BROWSER=webkit npm run test:collection -- --offline
```

离线测试会禁止所有 HTTP 和 HTTPS 请求，并检查请求总数为零。Chrome 还会在浏览器上下文关闭网络。WebKit 的断网开关也可能拦截本地文件，因此用请求拦截保留 `file://` 访问。要测试从 Release 解压的包，可把 `OFFLINE_DIR` 指向包含四个 HTML 的目录。

下面的场景使用隔离浏览器。`beat-show/live` 按正常播放速度运行约八分钟，参数 `1` 指「律动」。第一次执行 `cloud-post/transfer`、`badges` 或 `postcards` 时，需按上面的说明安装 WebKit。已有兼容版本时，用 `CLOUDPOST_WEBKIT` 或 `BEAT_WEBKIT` 指向对应引擎。

| 用 `npm run test:play --` 加上以下参数 | 验证范围 |
| --- | --- |
| `beat-show/lesson chrome` | 四步教学、单击、长按、双键和换装 |
| `beat-show/live chrome 1` | 用实际音频时钟完成六场演出和返场，检查造型解锁、连击与结算 |
| `beat-show/controls` | 试听、跟拍校准、造型间、轻量模式、暂停和重试 |
| `beat-show/touch` | 在手机尺寸下模拟多点触控，完整演奏第一首并穿上新造型 |
| `beat-show/layout` | 检查 20 种尺寸下的按钮、遮挡、裁切及部分自动化可访问性规则 |
| `cloud-post/ui` | 桌面、窄屏、竖屏与横屏下的试穿、地图和中途存档 |
| `cloud-post/flights` | 沿实际邮路投递、收集邮票并参与接力 |
| `cloud-post/badges` 或 `cloud-post/rollover` | 徽章、独立档案、日期和每周路线切换 |
| `cloud-post/postcards` | 明信片构图、文字、导出和相册 |
| `cloud-post/transfer` | 从 Chrome 备份到 WebKit，校验昵称、造型、明信片和继续投递 |

`npm test` 也包含无需浏览器的 `npm run test:games`。其中会检查 21 张谱面、12 条主线、365 条每日样例、计分、存档和恢复。

## 手工看这几处

- **衣物贴合**　分别穿上熊猫背带、常州小恐龙和福州鱼尾，转到背面、低角度和侧光下看一圈。切换「转圈」和「趴着」，检查肩带、袖口、后摆和佩饰。逐件试穿测试无法判断视觉穿插。
- **快速切换**　刚点一个城市款就换另一个，再切去基础款。慢到的贴图不应该把之前的衣服换回来。用 `?cloth=1#city/022` 单独打开服装时，浏览器无需下载 `model/` 下的角色文件。
- **手机**　自动检查包含 390 × 844 的窄屏视口。触摸手感、旋转屏幕、重力权限和视频存储仍需真机确认。检查拒绝传感器权限后能否继续拖动控制点。
- **带到其他软件**　用 Blender 导入穿搭 GLB，检查骨架、材质和动作列表。单件 GLB 没有角色骨骼。用播放器打开两个视频，检查开头、结尾和动作周期。

## 部署静态站点

以下示例让分享卡片使用实际部署目录的绝对地址。如果自行托管，请改成自己的 HTTPS 目录并保留末尾的斜杠。普通本地构建可以省略 `SITE_URL`。

```sh
SITE_URL=https://xchangee.github.io/apu-wardrobe/ npm run build
```

1. 只发布 `dist/` 里的内容，保留 `.nojekyll`、目录层级和文件名。当前项目的 GitHub Pages 从 `codex/pages` 分支根目录提供文件。默认分支 `main` 保存可编辑的源码和素材。
2. 页面、脚本、缩略图和二进制分块必须同源。让服务器按通常的 JavaScript 类型返回 `.js`，按二进制原样返回 `.bin`。部分分块是压缩数据的一段，不要把它们单独标成 `Content-Encoding: gzip`。缺失文件应返回 404。
3. 部署时先就绪新资源，再替换入口。若可设置缓存，带摘要的文件适合长缓存，`index.html` 和 `share.jpg` 应允许重新验证。旧页面仍可能请求旧的按需资源。
4. 打开公开地址，检查首次进入、城市试穿和文件导出。也可以让同一个测试脚本访问部署后的目录。

```sh
GAME_URL=https://xchangee.github.io/apu-wardrobe/ npm run test:collection
GAME_URL=https://xchangee.github.io/apu-wardrobe/ npm run test:browser
```

## 校验离线下载

维护者可在构建和断网检查通过后运行 `python3 scripts/package-offline.py`。它只打包四个 HTML、双语说明和许可文件，在 `offline/` 生成 ZIP 和 `SHA256SUMS`。

在同一个目录下载 [Releases](https://github.com/xchangee/apu-wardrobe/releases/latest) 中的 `apu-wardrobe-offline.zip` 和 `SHA256SUMS`。macOS 可执行 `shasum -a 256 -c SHA256SUMS`。Windows 可执行 `Get-FileHash .\apu-wardrobe-offline.zip -Algorithm SHA256` 并对比摘要。

解压后打开 `index.html`，确认菜单中的三个入口分别指向 `beat-show.html`、`apu-wardrobe.html`、`cloud-post.html`。生成离线包时请一起附上 `LICENSE`、`ASSETS.md`、`THIRD_PARTY_NOTICES.md` 和 `licenses/`。每款游戏运行时只需要对应的 HTML。

[返回首页](../README.md) · [开发示例](development.md) · [渲染架构](architecture.md)
