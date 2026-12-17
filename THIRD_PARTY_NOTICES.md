# Third-party notices · 第三方许可

The web and offline builds include license notices in the HTML. The release archive also contains the license texts in `licenses/`. Retain the applicable notices when distributing a build.

| Component | Use | License and source |
| --- | --- | --- |
| Three.js 0.180.0 | WebGL renderer, glTF import and export, environment lighting and animation | [MIT](licenses/three.txt) · [r180 source](https://github.com/mrdoob/three.js/tree/r180) |
| fflate | Decompression via `three/addons/libs/fflate.module.js` as distributed in Three.js r180 | [MIT](licenses/fflate.txt) · [bundled source](https://github.com/mrdoob/three.js/blob/r180/examples/jsm/libs/fflate.module.js) |
| Mediabunny 1.66.7 | Encoding and muxing video in the browser | [MPL 2.0](licenses/mediabunny.txt) · [exact source package](https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.7.tgz) |
| Phosphor Icons via `@phosphor-icons/react` 2.1.10 | Selected icons converted to inline SVG at build time | [MIT](licenses/phosphor-icons.txt) · [source](https://github.com/phosphor-icons/react) |

Mediabunny is included in executable form. The source form of its covered files is available under the Mozilla Public License 2.0 in the linked npm tarball, in `package/src/`. This project bundles the published module without editing its source files. The MPL terms for those files continue to apply independently of this project's MIT license.

React and React DOM render icons at build time. Rolldown bundles modules and sharp processes images. Playwright Core drives browser checks and the Khronos glTF Validator checks exported models. These tools run during development or packaging. See [package.json](package.json) and [package-lock.json](package-lock.json) for pinned versions and dependency integrity values.

Seven sets of [Poly Haven](https://polyhaven.com/license) textile scans are provided under CC0. The [textile inventory](src/wardrobe/textiles/SOURCES.md) gives the source URL, credits, processing and in-game use of each set. The project's character, artwork and design materials are described in [ASSETS.md](ASSETS.md).

[中文说明](README.md) · [English](README.en.md)
