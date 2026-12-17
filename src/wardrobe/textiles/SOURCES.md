# 阿噗衣橱织物来源

这 7 组面料扫描来自 [Poly Haven](https://polyhaven.com/license)，各素材页均标为 CC0。这个许可仅对应下表的面料素材。Denim Fabric 02 的作者为 Rob Tuytel，其余六组由 colormass 摄影，Rico Cilliers 处理。

| 来源 | 在阿噗衣橱中的用途 |
| --- | --- |
| [Denim Fabric 02](https://polyhaven.com/a/denmin_fabric_02) | 牛仔背带裤、背带、裤脚翻边、棒球帽及蓝莓球鞋的斜纹 |
| [Gingham Check](https://polyhaven.com/a/gingham_check) | 格裙和蝴蝶结。用实拍的格纹覆盖率调配草莓红与奶白两色 |
| [Caban](https://polyhaven.com/a/caban) | 向日葵的花瓣、叶子、茎，以及贝雷帽等短绒部件 |
| [Terry Cloth](https://polyhaven.com/a/terry_cloth) | 花心毛圈、毛球帽的绒球等蓬松部件 |
| [Cotton Jersey](https://polyhaven.com/a/cotton_jersey) | 格裙内侧花边、滚边以及绣线 |
| [Knitted Fleece](https://polyhaven.com/a/knitted_fleece) | 开衫麻花、围巾流苏的线股。开衫、围巾和毛球帽的大针目另用线圈模型计算表面起伏 |
| [Wool Boucle](https://polyhaven.com/a/wool_boucle) | 草帽编织线的表面细节，以模型帽檐和帽冠的弧长控制编织方向 |

每组保留 1K JPG 的原始像素，移除了 EXIF 和 IPTC 元数据。文件名为素材标识加上 `.jpg`、`_nor_gl.jpg`、`_rough.jpg` 或 `_ao.jpg`，依次对应漫反射、OpenGL 法线、粗糙度和环境遮蔽。原始下载地址的格式为 `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{id}/{id}_{map}_1k.jpg`，其中 map 依次为 `diff`、`nor_gl`、`rough` 和 `ao`。牛仔布的资源标识使用原站拼法 `denmin_fabric_02`。

## 离线衣橱中的处理

- `scans.mjs` 读入面料的颜色、法线、粗糙度和环境遮蔽。格纹的红白两组纱线、波点的两种染色由 `../tailor.js` 配色。
- `loops.mjs` 按针脚的弧度和线股的捻度生成平针、罗纹和编织草辫三组连续纹理，叠加面料扫描的细纤维。草帽只嵌入编织后的纹理。
- `../sewing.js` 沿裁片生成正面、反面和圆弧翻边，按折边方向延续布纹。格裙花边的孔沿单独封边。衣料厚度采用阿噗模型的坐标单位。
- `../contact.mjs` 在打包时按每个版型的实际网格，从 80 个方向计算接触处的遮蔽。缓存以几何和计算脚本的摘要区分，放在项目的 `.cache/contact/` 下。
- `../dressing.js` 按所选衣服和配饰切换版型，着色并合并裁片，只在外层抽样制作短绒。服饰跟随阿噗的骨骼运动，单文件版不需要联网下载素材。

从仓库根目录运行 `npm ci` 和 `npm run build:offline` 即可得到自包含的离线网页。
