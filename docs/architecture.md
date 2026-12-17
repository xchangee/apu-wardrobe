# 从一件衣服到一帧画面

以「常州 · 谁留下了脚印」为例，在网页后加 `#city/308`，就能顺着下面的路径跟到每一帧。

```mermaid
flowchart LR
  A[目录与缩略图] --> B[当前穿搭]
  B --> C[选择版型和印花]
  C --> D[裁片、绣线与绒毛]
  D --> E[蒙皮与穿戴挂点]
  F[骨骼动作] --> E
  E --> G[惯性与碰撞]
  G --> H[Three.js 场景]
  I[表情] --> H
  J[摄影棚] --> H
  H --> K[照片、收藏卡、视频]
  E --> L[带骨骼的 GLB]
```

## 三款游戏共用什么

[构建入口](../scripts/build.mjs)只读一次原始 GLB 和衣橱材料。[pack.mjs](../src/wardrobe/pack.mjs) 把裁片、接触阴影、面料和[城市作品](../src/wardrobe/city-pack.mjs)整理为可复用的素材。三款游戏从相同的单品 ID 找到相应的衣服，使用同一套穿戴、表情和物理实现。存档、解锁条件与场景分别维护。

| 入口 | 模型与服装 | 什么时候加载 |
| --- | --- | --- |
| [合集](../games/portal/) | 封面插画、图标和实机缩略图 | 选中游戏后才进入对应页面并获取游戏脚本 |
| [3D 衣橱](../src/stage.js) | 原始模型，109 件基础款与 568 件城市款 | 基础材料随舞台加载，城市印花和阴影按款获取 |
| [节拍秀](../games/beat-show/build.mjs) | 18 套造型用到的 62 件单品，含 15 款城市服装 | 首次只取开场所需面料，演出前备好当场音乐和换装资源 |
| [云朵邮局](../games/cloud-post/build.mjs) | 沿用邮局原有的 105 件常规款和 568 件城市款 | 与衣橱共享静态站的城市缩略图、印花和阴影文件 |

比如成都熊猫背带对应 `city022`。在衣橱可用 `#look/panda` 直接试穿。节拍秀用[造型表](../games/beat-show/src/collection.mjs)把它编进「竹林电台」。邮局用自己的[关卡规则](../games/cloud-post/src/journey.mjs)和[存档](../games/cloud-post/src/save.mjs)决定能否带它出发。邮局使用当前衣橱的裁片、预览与接触阴影，和早期独立版本的细节可能略有差异。

两款衍生游戏用[模型处理脚本](../games/shared/model.mjs)按绒毛束抽样。每束连同索引、法线和蒙皮权重一起保留，重新计算顶点边界并缩小贴图。两份模型都保留 159 个关节和 8 段动作。原始 GLB 单独保留，衣橱的角色导出仍使用完整模型。

[打包器](../games/shared/package.mjs)给二进制分块、脚本和图像加上内容摘要文件名。在线版通过[资源读取器](../games/shared/files.js)校验分块大小与 SHA-256，最多四个并发请求。离线版将每款游戏需要的所有内容分别嵌在它自己的 HTML 中。这样打开节拍秀不用解析邮局的衣料，单独复制任何一个游戏文件也能运行。

## 衣橱的启动与资源

[构建入口](../scripts/build.mjs) 用 Rolldown 打包应用。React 和 Phosphor 只在构建时把用到的图标渲染为 SVG。运行时使用原生 DOM、Three.js 和浏览器提供的图形接口。没有应用服务器或数据库。

**静态站点**的入口内嵌加载界面、资源清单和样式。[boot.js](../src/boot.js) 最多同时读取四个资源分块，[transfer.js](../src/transfer.js) 校验文件长度和摘要，并在失败时有限次重试。公共素材包含骨骼模型、材质、图标和摄影棚等资源。城市的印花和阴影按款加载，最近使用的六组印花保留在内存中。单件详情不加载整只阿噗的模型。

**离线文件**把公共素材、全部城市印花和阴影、缩略图、脚本都写入同一个 HTML。离线和静态版共用 [stage.js](../src/stage.js) 与渲染代码。两种构建都要等角色或单件模型、初始穿搭及首屏可见项目准备好，才会关闭开场对话框。

[model-codec.mjs](../src/model-codec.mjs) 对当前 GLB 的几何数据做可逆变换。它利用绒毛带共用顶点、颜色取值重复、相邻顶点变化较小等特点重排字节，再进行 gzip 压缩。每次构建都会检查能否还原原文件。这个编码器依赖当前模型的顶点布局，替换成其他角色时需要同步检查。

## 从点击到裁片

1. [wardrobe.js](../src/wardrobe/wardrobe.js) 维护选中项和锁定项。五个位置各自只保留一个 ID。保存搭配仅记录 ID 和名称。表情、动作和摄影棚各有自己的状态。
2. [cities.js](../src/wardrobe/cities.js) 将城市目录变成可搜索的条目。`city308` 请求印花时，舞台记录正在穿戴的款式。快速切换时，只有当前请求能更新穿搭。
3. [patterns.js](../src/wardrobe/patterns.js) 选择基础版型。裙子外的挎包和背带裤外的挎包使用不同的裁剪参数，围巾会影响领口。城市版型通过 [cutCity](../src/wardrobe/city-model.js) 创建，按编号补入绣饰、贴布和尾巴。
4. [sewing.js](../src/wardrobe/sewing.js) 生成内外两面及翻边，按曲面弧长安排纹理。[dressing.js](../src/wardrobe/dressing.js) 读取逐顶点阴影，调整衣袖和身体的间隙，合并相同材质的网格，并在外露表面生成短绒。

## 动作、表情与碰撞

原始 [lamb.glb](../assets/lamb.glb) 使用 Y 轴向上、朝向正 Z 的绑定姿势，包含一套 159 个关节的骨架。部分关节用来驱动卷毛。衣物在这个坐标系中裁剪，再由 [rig.js](../src/wardrobe/rig.js) 为裁片写入骨骼权重。后续动画沿用同一套绑定。更换角色时，需要重新核对尺寸、姿势、骨名、面部网格、袖口和鞋底位置。

| 代码 | 处理的问题 |
| --- | --- |
| [motions.js](../src/motions.js) | 用 AnimationMixer 播放八段动作，在动作间混合。界面「趴着」对应源文件的 `Cry` |
| [expressions.js](../src/expressions.js) | 在头部的绑定坐标中绘制表情，恢复默认时还原原有刺绣和眼睑 |
| [dynamics.js](../src/wardrobe/dynamics.js) | 从骨骼位姿估计移动与加速度，驱动衣摆、头饰和装饰件 |
| [cloth-grid.js](../src/wardrobe/cloth-grid.js) 与 [cloth-solver.js](../src/wardrobe/cloth-solver.js) | 用较少的节点求解布料形变，把结果传回高密度裁片 |
| [cloth-contact.js](../src/wardrobe/cloth-contact.js) 与 [contact-field.js](../src/wardrobe/contact-field.js) | 检查布料层之间的接触，并为下巴、手腕和鞋子等部位留出空间 |
| [tilt-input.mjs](../src/tilt-input.mjs) | 将传感器输入转到屏幕坐标，校准初始角度，限制倾斜幅度 |

固定缝合点和可摆动的自由端分开处理。暂停动作后，在「重力感应」中拖动控制点，可以更容易观察配饰的响应。实时模拟用于视觉表现，少数极端搭配仍需人工检查穿插。

## 摄影棚和文件

[摄影棚](../src/photo-studio.js) 协调灯光、背景、画幅与取景。六套布景分别有方形和竖向底图。拖动会改变角色观察角度，背景本身是静态画面。网格只辅助构图。

- [export.js](../src/export.js) 逐帧采样并调用 Mediabunny 编码。编码不可用时尝试 MediaRecorder。转台固定角色姿势，动作视频按所选片段的时长播放。
- [outfit-glb.js](../src/outfit-glb.js) 复用原始 GLB 的角色、骨骼和动作数据，附加服装网格、权重与贴图。短绒从线段变成细三角面，以便其他软件读取。角色 GLB 保留默认微笑。
- [cloth-view.js](../src/wardrobe/cloth-view.js) 使用同一套裁片逻辑查看单件服装。正反面由独立相机现场渲染，下载时才生成静态 GLB。这样仓库不需要附带数百份预导出的模型。

[返回首页](../README.md) · [开发示例](development.md) · [测试与发布](testing.md)
