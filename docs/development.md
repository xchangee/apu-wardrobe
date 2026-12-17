# 加一套「春游日」

先做一个完整的小改动。给阿噗戴蝴蝶结草帽，穿草莓格裙和小红皮鞋，手里提一只野餐花篮。四件单品都在现有衣橱里，最后我们会得到一张透明缩略图和一条可以直达这套搭配的链接。

![示例完成后的实机画面，精选栏左上角增加春游日](images/picnic.png)

## 1. 找到单品的 ID

在仓库根目录运行 `npm ci`。下面这条命令按中文名称查找基础单品，输出包含 `id`、`name` 和 `slot` 的记录。

```sh
node --input-type=module -e "import {items} from './src/wardrobe/catalog.mjs'; console.table([...items.values()].filter(x => /草帽|格裙|野餐花篮|小红皮鞋/.test(x.name)))"
```

| 单品 | ID | 穿戴位置 |
| --- | --- | --- |
| 蝴蝶结草帽 | `straw` | `head` |
| 草莓格裙 | `gingham` | `body` |
| 野餐花篮 | `handbasket` | `hand` |
| 小红皮鞋 | `maryjane` | `feet` |

每个位置只能穿一件。这里特意空出 `accessory`，试玩的人还可以自己配一条围巾。城市系列的 ID 在 [catalog.json](../assets/cities/catalog.json) 里，`scarf` 与 `badge` 占用配饰位，其余占用服装位。

## 2. 添加整套试穿入口

在 [looks.js](../src/wardrobe/looks.js) 的 `suggestions` 数组开头插入这一项，保留数组中已有的搭配。

```js
{key: "picnic", name: "春游日", ids: ["straw", "gingham", "handbasket", "maryjane"]},
```

`key` 用小写英文字母、数字或连字符，和其他推荐保持唯一。它会出现在链接和缩略图文件名中。`name` 是展示给玩家的名字。换装时按单品 ID 找到所属位置，整套判断会先把 ID 排序，因此换一下数组次序不会改变搭配身份。

## 3. 拍摄真实缩略图

```sh
npm run build
npm run thumbnail -- picnic
npm test
npm run build
npm run preview
```

第一次打包时，新的推荐先借用首件单品的图片。[拍摄脚本](../scripts/thumbnail.mjs) 会启动本地 Chrome、打开 `#look/picnic`，核对四件单品，截取 WebGL 透明画布并写入 `src/wardrobe/look-art/picnic.webp`。第二次打包就能看到整套预览。

打开终端打印的 **Apu Wardrobe** 根地址，在最后加上 `#look/picnic`。确认推荐卡片已选中，「搭配清单」显示 4。试一下挥手和转圈，检查篮子与裙摆的关系。已有缩略图需要重拍时运行 `npm run thumbnail -- picnic --replace`。这条命令会覆盖对应预览。

## 4. 继续改一件衣服

### 改颜色或材料

打开 [christmas-coat.js](../src/wardrobe/christmas-coat.js)，找到 `christmasCoat` 里的 `textile("#b51f36","velvet","圣诞红袄")`。第一个参数是颜色，第二个参数对应 [city-fabric.mjs](../src/wardrobe/city-fabric.mjs) 中的织物，第三个参数标记部件。尝试把红色换成深绿色，再观察冷调灯光下的反光。

改动不会自动重绘所有历史缩略图。若改的是现有圣诞套装，可用 `npm run thumbnail -- christmas --replace` 更新整套图片，并单独准备新的 `noelCoat.webp` 单品图。基础款的裁片、表面和接触阴影在构建时生成。

### 改城市版型

以常州的 `city308` 为例。先在目录里读 `type`、`dye`、`trim`、`features` 和 `finish`，再看 [city-model.js](../src/wardrobe/city-model.js) 的 `cutCity` 与 `dragonTail`。前者做整件衣服，后者专门建后侧的小恐龙尾巴。

| 输入 | 含义 |
| --- | --- |
| `assets/cities/catalog.json` | 编号、名称、版型、材料、衣领、袖型、装饰指令与检索说明 |
| `assets/cities/relief.bin` | 每个编号的 120 × 48 单通道高度图。第 `n` 款从 `(n - 1) * 5760` 字节开始 |
| `assets/cities/prints/city308.jpg` | 用于布面上色的印花 |
| `assets/cities/thumbs/city308.webp` | 衣橱中显示的试穿缩略图 |
| `assets/cities/shadows/city308.gz` | 按几何顶点顺序排列的接触阴影。需要叠穿变体的款式另有 `-layered.gz` |

保留原始编号。086 和 289 没有可穿单品，对应高度图位置留空。不要把数组下标当作编号。修改几何或顶点顺序后运行下面的命令，检查背面、内里、侧光和实际穿搭。

```sh
npm run bake -- city308
npm test
npm run build
npm run preview
```

烘焙命令会更新对应的阴影文件。`npm run bake -- --all` 会重算全部城市款，通常只需传入改过的 ID。部分历史阴影来自更早的版型和采样结果；重算后应对比实际画面。[city-shadow.mjs](../src/wardrobe/city-shadow.mjs) 负责确定叠穿版型，[bake.mjs](../scripts/bake.mjs) 负责生成文件。

试穿地址为 `#city/308`，单件查看地址为 `?cloth=1#city/308`。如果新增一种版型，还要检查[绑定](../src/wardrobe/rig.js)、[搭配规则](../src/wardrobe/looks.js)、[缩略图打包](../src/wardrobe/pack.mjs)和[目录测试](../test/assets.test.mjs)。

[返回首页](../README.md) · [渲染原理](architecture.md) · [测试与发布](testing.md)
