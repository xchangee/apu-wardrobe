# 验证与静态发布

## 先跑一遍

在仓库根目录用 Node.js 24 运行以下命令。构建与数据测试不依赖浏览器。浏览器检查默认使用已安装的桌面 Chrome，要求支持 WebGL 2。

```sh
npm ci
npm test
npm run build
npm run test:browser
```

预览可以用 `npm run preview`。预览服务只监听 `127.0.0.1`，默认端口是 4173。端口占用时会选择空闲端口，打开终端实际打印的地址。可通过环境变量 `PORT` 指定端口。

测试脚本会自动启动独立的本地预览，挂在 `/apu-wardrobe/` 子目录下。浏览器截图、样例导出和失败画面在 `test-results/`。避免把这些文件和自己保存的作品一起提交。

| 运行命令 | 适合验证什么 |
| --- | --- |
| `npm test` | 单品和缩略图、版型与接触阴影、骨骼和 8 个动作、模型编码还原、锁定规则、坏存储兼容、倾斜校准、重复导出命名 |
| `npm run test:browser` | 试穿和卸下、搜索、收藏与搭配恢复、动作与表情组合、摄影棚构图、PNG 尺寸和重复保存、署名、窄屏操作、单件对照与静态 GLB |
| `npm run test:browser -- --media` | 另导出带骨骼的 GLB、转台视频和动作视频。使用 Khronos glTF Validator 检查两种 GLB，视频需要本机浏览器具备可用的编码器 |
| `npm run test:catalog` | 按分类逐件解码缩略图、穿上、等待渲染、再取下。核对 677 个不同的单品及选择状态。需要几分钟 |
| `npm run build:offline` 后运行 `npm run test:browser -- --offline` | 断开浏览器测试上下文的网络，通过本地文件打开 HTML，验证核心流程且没有 HTTP 请求 |

脚本可以组合使用。例如 `npm run test:browser -- --offline --media`。用 `BROWSER_PATH` 指向本机兼容的 Chrome 或 Chromium 可执行文件。需要额外测试 WebKit 时可执行以下命令，第一次会下载 Playwright 匹配的浏览器。

```sh
node node_modules/playwright-core/cli.js install webkit
BROWSER=webkit npm run test:browser
```

本文中的环境变量写法适用于 macOS 和 Linux 的 shell。在 PowerShell 中可以先执行 `$env:BROWSER = "webkit"`，完成后用 `Remove-Item Env:BROWSER` 清除变量。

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
GAME_URL=https://xchangee.github.io/apu-wardrobe/ npm run test:browser
```

## 校验离线下载

在同一个目录下载 [Releases](https://github.com/xchangee/apu-wardrobe/releases/latest) 中的 `apu-wardrobe-offline.zip` 和 `SHA256SUMS`。macOS 可执行 `shasum -a 256 -c SHA256SUMS`。Windows 可执行 `Get-FileHash .\apu-wardrobe-offline.zip -Algorithm SHA256` 并对比摘要。

解压后打开 `apu-wardrobe.html`。生成离线包时请一起附上 `LICENSE`、`ASSETS.md`、`THIRD_PARTY_NOTICES.md` 和 `licenses/`。运行本身只需要 HTML。

[返回首页](../README.md) · [开发示例](development.md) · [渲染架构](architecture.md)
