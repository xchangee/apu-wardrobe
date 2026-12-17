# Apu Playground · Apu Wardrobe

**[Play all three games](https://xchangee.github.io/apu-wardrobe/games/) · [Offline collection](https://github.com/xchangee/apu-wardrobe/releases/latest) · [中文说明](README.md)**

Dress Apu for a photo, catch a costume change on the beat or carry a letter across floating islands. These three games share a Three.js character, a library of clothing patterns and a rig with 159 joints. The interface is in Simplified Chinese. Each game has its own local progress.

[![Apu as a singer, a visitor in panda overalls and a mail carrier](games/portal/cover.png)](https://xchangee.github.io/apu-wardrobe/games/)

| Game | Start here | Guide and code |
| --- | --- | --- |
| [Beat Show](https://xchangee.github.io/apu-wardrobe/games/beat-show/) | Try **新手练习**. Press D, F, J and K, or tap the four lanes. Hold long notes and hit gold shirts to switch outfits on stage. Score at least 600,000 on each of the first six tracks to unlock the encore. | [Seven tracks, three difficulties and 18 outfits](games/beat-show/README.md) |
| [3D Wardrobe](https://xchangee.github.io/apu-wardrobe/) | Style a curly plush lamb, choose an expression and an animation, then photograph the result or take the dressed character into Blender. | [Wardrobe and photo studio](docs/wardrobe.md) |
| [Cloud Post](https://xchangee.github.io/apu-wardrobe/games/cloud-post/) | Follow the stars with the arrow keys, WASD or the touch stick. Jump with Space and dash with Shift. Take three letters to the red mailbox. Follow the guide bird for stamps. | [Twelve routes, daily express and weekly relay](games/cloud-post/README.md) |

[<img src="docs/images/beat-play.jpg" width="49%" alt="Beat Show with a gold costume note">](https://xchangee.github.io/apu-wardrobe/games/beat-show/) [<img src="docs/images/mail-run.jpg" width="49%" alt="First delivery route on the spring islands">](https://xchangee.github.io/apu-wardrobe/games/cloud-post/)

## Try the wardrobe

1. Open the [Changzhou dinosaur outfit](https://xchangee.github.io/apu-wardrobe/#look/dino) and drag to see its tail. [Inspect the garment alone](https://xchangee.github.io/apu-wardrobe/?cloth=1#city/308) to see the lining or save a standalone GLB.
2. Try the [Chengdu panda outfit](https://xchangee.github.io/apu-wardrobe/#look/panda). Pick a face in **表情** and a clip in **动作**. The selections are independent. Toggle **物理模拟** to compare secondary motion.
3. Open the [window studio](https://xchangee.github.io/apu-wardrobe/?studio=1&scene=window#look/panda). Choose a light and a framing preset. **拍照保存** saves a PNG. **导出** opens the other exporters.

The 677 pieces include 109 core items across five slots and 568 place-inspired pieces. Open **城市** to search by number, material or theme. Try `022`, `308` or `330`. Lock pieces in **搭配清单** before using **随机搭配** to shuffle the others. Saved combinations live in **我的** in your current browser.

Drag or use the arrow keys to orbit, pinch or scroll to zoom, double-click or press Home to reset. Space pauses playback. Optional motion input depends on browser support and permission. A manual control is also available.

![Apu in the window studio](docs/images/studio.png)

## Run locally

Unzip `apu-wardrobe-offline.zip` from [Releases](https://github.com/xchangee/apu-wardrobe/releases/latest) and open `index.html` in a desktop browser with WebGL 2. Each of `beat-show.html`, `apu-wardrobe.html` and `cloud-post.html` also works on its own. The online launcher only loads artwork and previews. The wardrobe initially loads about 66 MiB of shared binary assets and fetches city prints on demand.

To build from source, use Node.js 24 and npm.

```sh
git clone --depth 1 --single-branch https://github.com/xchangee/apu-wardrobe.git
cd apu-wardrobe
npm ci
npm run dev
```

Open the Playground URL printed by the local server. The menu lives at `/games/`. The root URL still opens the original wardrobe. The first build computes contact shadows and fabric textures. Run `npm run build` again after edits, then reload. Deploy the contents of `dist/` on a static server. `npm run build:offline` creates the launcher and all three single-file games under `offline/`.

Run `npm test` for data, geometry and state checks. After building, run `npm run test:assets` for file integrity and glTF checks, then `npm run test:collection` for a Chrome walkthrough of all three games. Use `npm run test:collection -- --offline` to check the offline edition. Run `npm run test:browser` to exercise wardrobe features and photo exports. Add `-- --media` to validate the rigged GLB and produce sample videos. `npm run test:catalog` tries every wearable in the browser. See [development](docs/development.md), [architecture](docs/architecture.md) and [verification](docs/testing.md) for details in Chinese.

## Exports and privacy

The studio supports square, 3∶4 and 9∶16 PNG photos, a collectible card and video. Video encoding depends on the browser. The dressed GLB preserves the original smile, rig and eight clips. The face overlays and simulated cloth motion stay in the browser.

No account or upload endpoint is required. Beat Show keeps scores, settings and unlocked outfits locally. Cloud Post can export profiles through **个人档案 → 切换存档 → 备份当前** and import them with **导入存档**. Different origins, browsers and local files do not automatically share saves. Back up before clearing site data or moving files. Favorites, recent items and named looks use local storage. An optional name and portrait stay in memory until reload and can appear in exported photos, cards and videos.

## License

The code and documentation are [MIT licensed](LICENSE). Character artwork, branding, models, designs, images, scores and recordings are separate from the code license. See [asset scope](ASSETS.md), [third-party notices](THIRD_PARTY_NOTICES.md) and the [contributing guide](CONTRIBUTING.md).
