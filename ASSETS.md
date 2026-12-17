# 代码、素材和个人数据

## 代码与素材怎样区分

[MIT 许可](LICENSE)覆盖本项目编写的代码和文字文档，包括衣物生成、蒙皮、动态模拟、摄影棚、文件导出、构建脚本与测试。使用这些代码时请保留版权和许可声明。项目采用的第三方软件各有自己的[许可](THIRD_PARTY_NOTICES.md)。

小阿噗的角色形象、名称与标识，以及随项目提供的模型、视觉设计和美术作品，权利归各自的权利人。这里附带素材是为了让读者能按原样运行游戏、研究实现。项目的 MIT 许可不授予这些素材和品牌的独立使用、再分发、商品化或商标许可。下载、导出或转换文件格式不会改变它们的权利归属。

| 内容 | 在仓库中的位置 |
| --- | --- |
| 绑定好的小阿噗、原始材质和动作 | `assets/lamb.glb` |
| 城市系列的具体作品、设计参数、印花、试穿图、浮雕和接触阴影 | `assets/cities/` |
| 基础服装与精选搭配的美术图、配饰图及预览 | `src/wardrobe/` 下的图像文件 |
| 表情、动作、摄影棚背景、照明环境和封面 | `src/expression-art/`、`src/motion-art/`、`src/studio-art/` 与 `assets/` 中的图像和环境文件 |
| 介绍页、图标、实机截图和演示动图 | `src/intro/`、`assets/favicon.png`、`docs/images/` |

城市系列凝聚了许多创作者对当地生活的观察。感谢所有参与设计的伙伴。七组布料扫描来自 Poly Haven，按其 [CC0 说明](https://polyhaven.com/license)使用，具体文件、作者和加工方法见[织物来源](src/wardrobe/textiles/SOURCES.md)。

如果准备对外发布自己的换装项目，建议用自己创作或已获得相应授权的角色、品牌和服装素材。要复用本项目中的具体形象或作品，请先向相应权利人确认使用范围。替换角色还需对齐骨骼、裁片和模型编码，详见[渲染架构](docs/architecture.md)。

## 游戏如何处理数据

| 数据 | 保存在哪里 | 如何清除 |
| --- | --- | --- |
| 收藏单品、最近穿过的 50 件及命名搭配 | 当前浏览器的 `localStorage`，键为 `cloud-lamb:wardrobe-v1` | 在「我的」中管理对应条目。清除该站点的浏览器数据可以全部移除 |
| 可选的署名和头像 | 本页内存。头像由浏览器读取并裁成方形 | 在「设置署名」中清除，或刷新页面 |
| 倾斜方向 | 启用重力感应后在本页处理 | 退出感应或关闭页面 |
| 导出的照片、卡片、视频与 GLB | 浏览器下载到本机的文件 | 从设备中删除已下载的文件 |

网页只读取同源游戏文件。静态托管服务会收到常规资源请求，包括按需读取的城市款文件。游戏没有账号、后台同步、分析脚本或作品上传接口。离线版运行时无需联网。浏览器禁用存储、使用隐私窗口或直接打开本地 HTML 时，保存的搭配可能无法跨会话保留。不同浏览器和不同站点之间也不会自动同步。

填写的署名和头像可能出现在图片、卡片和视频里，搭配名称也可能显示在收藏卡上。清除页面署名不会修改已下载的作品，分享前请检查文件。

## In brief

The MIT license covers project code and written documentation. The Apu character, names and marks, model, garment designs, artwork, images and exported representations remain with their respective rights holders. Their inclusion lets you run and study this game. No separate redistribution, merchandise or trademark rights to those assets are granted by the code license. Use your own or appropriately licensed assets for independent projects. The listed Poly Haven scans and third-party libraries retain their respective terms.

The game stores your wardrobe library locally. Your optional name and picture are held in memory and can appear in saved media. Exported files stay on your device.

[返回首页](README.md) · [English](README.en.md)
