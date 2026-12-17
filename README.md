# 小阿噗游乐场 · Apu Wardrobe

**[在线玩三款游戏](https://xchangee.github.io/apu-wardrobe/games/)　·　[下载离线合集](https://github.com/xchangee/apu-wardrobe/releases/latest)　·　[English](README.en.md)**

在衣橱里，成都的熊猫背带裤可以配一双竹叶鞋。到了节拍秀，它变成《锦鲤摇摆》里的「竹林电台」。穿它去云朵邮局，还能在浮岛上跑一趟邮路。

三个游戏共用一只卷毛小羊、同一套裁片和骨骼。选一个入口开始玩，或者从一件衣服出发，看看它是怎么跟着阿噗转身、跳舞、跑过木桥的。

[![小阿噗游乐场插画。樱桃主唱、熊猫背带和云岛邮差](games/portal/cover.png)](https://xchangee.github.io/apu-wardrobe/games/)

| 直接玩 | 第一次可以试试 | 玩法和源码 |
| --- | --- | --- |
| [节拍秀](https://xchangee.github.io/apu-wardrobe/games/beat-show/) | 从《樱桃开麦》开始，按 D、F、J、K 或点四条音轨。打中金色衣服音符，阿噗就会当场换装。 | [7 首曲目、21 张谱面、18 套造型](games/beat-show/README.md) |
| [3D 衣橱](https://xchangee.github.io/apu-wardrobe/) | 给[常州小恐龙](https://xchangee.github.io/apu-wardrobe/#look/dino)选「转圈」，看背后的尾巴。再带[成都熊猫](https://xchangee.github.io/apu-wardrobe/?studio=1&scene=window#look/panda)去窗边拍照。 | [677 件单品、8 个动作、6 套布景](docs/wardrobe.md) |
| [云朵邮局](https://xchangee.github.io/apu-wardrobe/games/cloud-post/) | 用方向键或摇杆沿着星星过桥，找回 3 封飞信。跟小鸟去岔路收一枚邮票，再到红邮筒送信。 | [12 条主线邮路、每日特快、云端接力](games/cloud-post/README.md) |

## 三款游戏中的阿噗

### [节拍秀](https://xchangee.github.io/apu-wardrobe/games/beat-show/)

点一下、按住长条，或者双手一起打拍子。每首歌都有自己的开场造型和舞步。六首常规曲各拿到 60 万分，就能登上有六次换装的返场舞台。仓库附带[合成器和乐谱](games/beat-show/tools/band.py)，可以从一个音符改起。

[![演出实拍。金色换装拍正在落向判定线，阿噗站在樱桃舞台上](docs/images/beat-play.jpg)](https://xchangee.github.io/apu-wardrobe/games/beat-show/)

### [3D 衣橱](https://xchangee.github.io/apu-wardrobe/)

从 109 件基础单品和 568 件城市作品里挑一套穿搭。表情和动作可以自由组合，布料、帽子与挂件会跟着身体摆动。摄影棚能导出照片、搭配收藏卡、动作视频和带骨骼的 GLB。[看看实拍和导出规格](docs/wardrobe.md)

[![衣橱实拍。阿噗换上雪花红袄，右侧可以逐件挑选服装](docs/images/wardrobe.png)](https://xchangee.github.io/apu-wardrobe/#look/christmas)

### [云朵邮局](https://xchangee.github.io/apu-wardrobe/games/cloud-post/)

装扮会影响邮差的能力。试试在空中多跳一次，或让路边的星星飞进邮包。每条主线邮路都能收到回信，也能把沿途风景做成明信片。已有进度可以[备份并导入另一台设备](games/cloud-post/README.md#从另一个版本接着玩)。

[![邮路实拍。阿噗跑过木桥，远处是风车草坡和第一封飞信](docs/images/mail-run.jpg)](https://xchangee.github.io/apu-wardrobe/games/cloud-post/)

## 离线玩

从 [Releases](https://github.com/xchangee/apu-wardrobe/releases/latest) 下载 `apu-wardrobe-offline.zip`。完整解压，用桌面浏览器打开 **`index.html`**。也能单独打开 `beat-show.html`、`apu-wardrobe.html` 或 `cloud-post.html`。三个游戏文件分别包含所需的脚本、模型、衣料和声音，运行时无须安装开发工具或联网。

推荐启用硬件加速、支持 WebGL 2 的浏览器。首次在线打开衣橱会读取约 66 MiB 的公共二进制资源，城市印花按需加载。合集菜单只显示封面和预览，选好游戏才加载相应内容。设备负担较重时，节拍秀可切换到「轻量舞台」，云朵邮局可关闭「精细光影」。

三款游戏都免登录，**各自保存进度**。从本机地址切换到在线版、移动离线文件或更换浏览器时，存档不会自动跟过去。邮局提供 JSON 备份与导入。请在清除浏览器数据前检查[存档和个人数据说明](ASSETS.md)。

## 从源码运行

建议使用 Node.js 24。仓库包含构建所需的模型、服装、纹理和音乐，安装 npm 依赖后即可运行。默认分支保存源码，静态站点单独发布到 `codex/pages` 分支。

```sh
git clone --depth 1 --single-branch https://github.com/xchangee/apu-wardrobe.git
cd apu-wardrobe
npm ci
npm run dev
```

打开终端打印的 **Playground** 地址。默认是 [http://127.0.0.1:4173/games/](http://127.0.0.1:4173/games/)。原衣橱入口保留在根目录。第一次构建会计算接触阴影和面料，之后复用 `.cache/`。`dev` 会构建一次并启动预览，修改源码后再执行 `npm run build` 并刷新。

| 命令 | 用途 |
| --- | --- |
| `npm run build` | 构建 `dist/` 中的四个入口，可部署到同一静态站点的任意子目录 |
| `npm run preview` | 在本机预览已构建的站点 |
| `npm run build:offline` | 生成离线菜单和三个可独立运行的 HTML |
| `npm test` | 验证服装、骨骼、模型编码、谱面判定、邮路与存档 |
| `npm run test:assets` | 检查两款衍生游戏的资源引用、摘要、乐曲和轻量 GLB |
| `npm run test:collection` | 用本机 Chrome 从菜单进入三款游戏。加 `-- --offline` 检查离线版 |
| `npm run test:catalog` | 逐件试穿并取下 677 件单品 |

## 一起开发

- 想改第一套衣服，可以跟着[「春游日」示例](docs/development.md)组合单品、拍缩略图、创建直达链接。
- 想了解衣服如何跟随动作，读[共享衣橱、蒙皮和物理模拟](docs/architecture.md)。要写歌或设计邮路，从[演出工程](games/beat-show/README.md)和[邮局工程](games/cloud-post/README.md)开始。
- 准备提交改动，请看[贡献指南](CONTRIBUTING.md)、[浏览器测试与发布](docs/testing.md)和[版本记录](CHANGELOG.md)。

## 许可与致谢

项目代码和文字文档采用 [MIT 许可](LICENSE)。角色形象、品牌标识、模型、服装设计、插画、截图、乐曲和录音的使用范围见[素材说明](ASSETS.md)。代码许可不授予这些内容的独立使用、再分发或商业授权。

感谢参与城市系列创作的设计者，以及 [Three.js](https://threejs.org/)、[Mediabunny](https://mediabunny.dev/)、[Phosphor Icons](https://phosphoricons.com/) 和 [Poly Haven](https://polyhaven.com/) 的贡献者。[织物来源](src/wardrobe/textiles/SOURCES.md) · [第三方许可](THIRD_PARTY_NOTICES.md)
