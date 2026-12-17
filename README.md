# 小阿噗的 3D 衣橱 · Apu Wardrobe

**[打开衣橱](https://xchangee.github.io/apu-wardrobe/) · [下载离线版](https://github.com/xchangee/apu-wardrobe/releases/latest) · [开发指南](docs/development.md) · [English](README.en.md)**

给卷毛小羊阿噗挑一身衣服，戴上帽子，选一个表情，再让它动起来。喜欢这身搭配的话，去摄影棚选一束光，拍一张照片，或者把穿好衣服的阿噗带进 Blender。

[![游戏实拍。阿噗穿着雪花红袄、戴着绒帽，右侧是可以逐件更换的衣橱](docs/images/wardrobe.png)](https://xchangee.github.io/apu-wardrobe/#look/christmas)

## 先试一套

| 想看什么 | 打开就能玩 |
| --- | --- |
| 口袋里探出一只熊猫 | [成都 · 熊猫背带](https://xchangee.github.io/apu-wardrobe/#look/panda)配了一双熊猫竹叶鞋。放大看看口袋边的绣线。 |
| 衣服背后藏了什么 | [常州 · 谁留下了脚印](https://xchangee.github.io/apu-wardrobe/#look/dino)有一条小尾巴。拖着阿噗转半圈，或者[单独查看衣服](https://xchangee.github.io/apu-wardrobe/?cloth=1#city/308)。 |
| 让衣摆跟着动作走 | 给[福州 · 鱼影相随](https://xchangee.github.io/apu-wardrobe/#look/fish)选「转圈」，开关「物理模拟」，观察鱼尾和发夹。 |
| 拍张节日照片 | 穿上[圣诞套装](https://xchangee.github.io/apu-wardrobe/#look/christmas)，在摄影棚选「玩具收藏柜」，把画幅切到 3∶4。 |

游戏里有 **677 件单品**。头饰、服装、配饰、手持、鞋子共 109 件，另外有 568 件城市系列作品。城市系列沿用原来的三位编号，覆盖 332 个地点名称，同一地点可以有多款。精选套装是已有单品的组合，计数时只算单品。

<img src="docs/images/mobile.png" alt="手机里的城市衣橱和常州小恐龙" width="29%"> <img src="docs/images/wave.gif" alt="从游戏实际导出的穿搭动画。穿熊猫背带裤的小阿噗挥手" width="63%">

## 玩法

- **找衣服**　「城市」支持地点、主题、面料和编号组合搜索。试试 `成都 022`、`小恐龙`、`灯芯绒`。点一下穿上，再点一次取下。进入「查看细节」可以看内里、底部、侧光和正反面对照。
- **留住喜欢的搭配**　在「搭配清单」锁定想保留的单品，再点「随机搭配」。给整套造型起个名字，在「我的」里可以重新穿上，也能找到收藏和最近穿过的单品。
- **让阿噗动起来**　默认微笑之外还有 11 个表情，可以和呼吸、挥手、鞠躬、踏步、跳舞、蹦起来、转圈、趴着 8 个动作自由组合。换动作会保留表情，点「暂不选择」恢复微笑。
- **试试重力**　打开「重力感应」，在支持的手机上允许传感器访问，握稳再轻轻倾斜。也可以拖动控制点或使用方向键。动作面板里的「物理模拟」可以单独开关。
- **观察细节**　拖动或方向键旋转，滚轮、双指、`+` / `-` 缩放。双击或按 `Home` 复位，空格暂停或继续动作。

## 摄影棚与导出

摄影棚初始保留衣橱的背景和光线。可以选奶油摄影棚、阳光窗边、森林草地、玩具收藏柜、城市旅行、月光云海，再切换柔光、暖阳或冷调，调整背景虚化和构图。

[![摄影棚实拍。成都熊猫背带搭配阳光窗边，选择竖版画幅](docs/images/studio.png)](https://xchangee.github.io/apu-wardrobe/?studio=1&scene=window#look/panda)

| 导出项 | 得到的文件 |
| --- | --- |
| 图片 | 当前视角的 PNG，支持 2048 × 2048、1536 × 2048、1152 × 2048 |
| 搭配收藏卡 | 1536 × 2048 PNG，带造型名称和搭配编号 |
| 旋转一圈 / 导出动作 | 6 秒转台视频或所选动作的一个周期。优先 30 帧/秒，浏览器决定可用的 MP4 或 WebM 编码 |
| 导出角色 | 自包含 GLB，含穿搭、骨骼和 8 个动作。保留默认微笑。实时表情、重力和布料模拟只在网页中运行 |
| 城市单件 | 从「查看细节」下载当前服装的独立 GLB，含贴图和绒毛，不带角色骨架 |

无需注册。收藏、最近穿过和搭配名称保存在当前浏览器。可选的署名和头像仅留在当前页面，刷新后清除。导出的图片、收藏卡和视频会带上你设置的署名，分享前请检查。详细说明见[数据与素材](ASSETS.md)。

## 在自己的电脑上运行

**只想玩**　从 [Releases](https://github.com/xchangee/apu-wardrobe/releases/latest) 下载 `apu-wardrobe-offline.zip`，解压后用桌面浏览器打开 `apu-wardrobe.html`。单文件约 152 MiB，包含全部可玩内容。无需安装 Node.js。

**想改代码**　建议使用 Node.js 24 和启用 WebGL 2 的桌面 Chrome。仓库内包含原始 GLB 和构建素材，无需另配素材服务器、账号或密钥。

```sh
git clone --depth 1 --single-branch https://github.com/xchangee/apu-wardrobe.git
cd apu-wardrobe
npm ci
npm run dev
```

打开终端打印的本机地址。第一次构建会为基础款计算接触阴影并生成面料，之后复用 `.cache/`。`dev` 是一次构建加静态预览，改动后再执行 `npm run build` 并刷新即可。

| 命令 | 用途 |
| --- | --- |
| `npm run build` | 生成可部署到任意子目录的静态站点 `dist/` |
| `npm run preview` | 在本机预览已有的 `dist/` |
| `npm run build:offline` | 生成可单独复制的 `offline/apu-wardrobe.html` |
| `npm test` | 检查目录、骨骼、模型无损还原、搭配规则和本地存储 |
| `npm run test:browser` | 用本机 Chrome 验证试穿、收藏、表情、摄影棚和文件导出 |
| `npm run test:catalog` | 逐件试穿并取下全部 677 件单品 |

在线版首次进入会读取约 66 MiB 的公共二进制资源，城市印花和对应阴影按款加载。网络慢时可先下载离线版。若一直停在加载页，请检查浏览器硬件加速、WebGL 2 支持和可用内存。视频导出和传感器支持会随设备与浏览器变化。

## 从源码开始

| 想做的事 | 从这里读起 |
| --- | --- |
| 用 4 件现成单品做一套「春游日」 | [跟着示例加一套搭配](docs/development.md) |
| 理解从选衣服到渲染一帧的过程 | [渲染、蒙皮、物理和资源加载](docs/architecture.md) |
| 看版型与材料如何组织 | [基础版型](src/wardrobe/patterns.js) · [城市版型](src/wardrobe/city-model.js) · [面料来源](src/wardrobe/textiles/SOURCES.md) |
| 验证改动，提交补丁 | [贡献指南](CONTRIBUTING.md) · [测试与发布](docs/testing.md) |

## 许可与致谢

项目代码和文档采用 [MIT](LICENSE)。小阿噗形象、品牌标识、模型、服装设计、插画和截图等视觉素材单独说明，MIT 不授予这些素材的独立使用或商业授权。感谢参与城市系列创作的设计者们。

基于 [Three.js](https://threejs.org/)、[Mediabunny](https://mediabunny.dev/)、[Phosphor Icons](https://phosphoricons.com/) 和 [Poly Haven](https://polyhaven.com/) 构建。请一并阅读[素材说明](ASSETS.md)与[第三方许可](THIRD_PARTY_NOTICES.md)。
