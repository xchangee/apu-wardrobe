# Apu Wardrobe

**[Play in the browser](https://xchangee.github.io/apu-wardrobe/) · [Offline download](https://github.com/xchangee/apu-wardrobe/releases/latest) · [中文说明](README.md)**

Dress a curly plush lamb, choose a face and an animation, then photograph the result or take the dressed character into Blender. The game UI is in Simplified Chinese. The renderer, garment construction, cloth motion, photo studio and exporters run in the browser.

[![Apu wearing the holiday outfit in the 3D wardrobe](docs/images/wardrobe.png)](https://xchangee.github.io/apu-wardrobe/#look/christmas)

## Three things to try

1. Open the [Changzhou dinosaur outfit](https://xchangee.github.io/apu-wardrobe/#look/dino) and drag to see its tail. [Inspect the garment alone](https://xchangee.github.io/apu-wardrobe/?cloth=1#city/308) to see the lining or save a standalone GLB.
2. Try the [Chengdu panda outfit](https://xchangee.github.io/apu-wardrobe/#look/panda). Pick a face in **表情** and a clip in **动作**. The selections are independent. Toggle **物理模拟** to compare secondary motion.
3. Open the [window studio](https://xchangee.github.io/apu-wardrobe/?studio=1&scene=window#look/panda). Choose a light and a framing preset. **拍照保存** saves a PNG. **导出** opens the other exporters.

The 677 pieces include 109 core items across five slots and 568 place-inspired pieces. Open **城市** to search by number, material or theme. Try `022`, `308` or `330`. Lock pieces in **搭配清单** before using **随机搭配** to shuffle the others. Saved combinations live in **我的** in your current browser.

Drag or use the arrow keys to orbit, pinch or scroll to zoom, double-click or press Home to reset. Space pauses playback. Optional motion input depends on browser support and permission. A manual control is also available.

![Apu in the window studio](docs/images/studio.png)

## Run locally

For a single file, unzip `apu-wardrobe-offline.zip` from [Releases](https://github.com/xchangee/apu-wardrobe/releases/latest) and open `apu-wardrobe.html` in a desktop browser with WebGL 2. The offline file is about 152 MiB. The web build initially loads about 66 MiB of shared binary assets and fetches city prints on demand.

To build from source, use Node.js 24 and npm.

```sh
git clone --depth 1 --single-branch https://github.com/xchangee/apu-wardrobe.git
cd apu-wardrobe
npm ci
npm run dev
```

Open the URL printed by the local server. The first build computes contact shadows and fabric textures. Run `npm run build` again after edits, then reload. Deploy the contents of `dist/` on a static server. `npm run build:offline` creates `offline/apu-wardrobe.html`.

Run `npm test` for data, geometry and state checks. Run `npm run test:browser` after building for a local Chrome walkthrough. Add `-- --media` to validate the rigged GLB and produce sample videos. `npm run test:catalog` tries every wearable in the browser. See [development](docs/development.md), [architecture](docs/architecture.md) and [verification](docs/testing.md) for details in Chinese.

## Exports and privacy

The studio supports square, 3∶4 and 9∶16 PNG photos, a collectible card and video. Video encoding depends on the browser. The dressed GLB preserves the original smile, rig and eight clips. The face overlays and simulated cloth motion stay in the browser.

No account or upload endpoint is required. Favorites, recent items and named looks use local storage. An optional name and portrait stay in memory until reload and can appear in exported photos, cards and videos.

## License

The code and documentation are [MIT licensed](LICENSE). Character artwork, branding, models, designs and images are separate from the code license. See [asset scope](ASSETS.md), [third-party notices](THIRD_PARTY_NOTICES.md) and the [contributing guide](CONTRIBUTING.md).
