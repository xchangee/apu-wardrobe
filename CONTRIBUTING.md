# 一起改进小阿噗游乐场

可以从复现一个穿插问题、补一条测试，或者试做一套[新搭配](docs/development.md)开始。界面文案以简体中文为主，欢迎用中文或英文讨论。

## 报告问题

请在 [Issues](https://github.com/xchangee/apu-wardrobe/issues) 里说明浏览器和设备、在线或离线版本、具体操作、预期和实际结果。如果是服装穿插，请附上单品编号、动作和观察角度。比如「`#look/dino`，转到背面，选转圈，观察尾巴与衣摆」。节拍秀请写明曲名、难度、输入方式和出现问题的时间点。邮局请写明邮路、关卡和能否在新档复现。请勿附上完整个人存档。截图前请遮掉个人署名、头像和设备上的其他隐私信息。

## 提交改动

1. Fork 仓库，在自己的分支里工作。先用 `npm ci` 安装依赖，再运行 `npm run dev` 查看当前版本。
2. 一次集中解决一个问题。修改搭配、存储或素材格式时，给对应规则加测试。改动城市款时保留已有编号，便于旧收藏继续使用。
3. 运行 `npm test` 和 `npm run build`，按[测试指南](docs/testing.md)选择对应的浏览器、服装或导出检查。涉及界面时附上桌面和窄屏画面，确认鼠标、触控和键盘仍然可用。
4. Pull Request 里写清改动理由、复现步骤、跑过的测试和仍需验证的设备。请保留依赖锁文件，避免提交无关的格式化改动。

请只提交可公开分享且有权贡献的内容。源码与文字文档遵循 [MIT](LICENSE)，新增音乐、图像、模型和字体应说明来源、作者和授权范围，参见[素材说明](ASSETS.md)。不要提交个人照片、账号信息、密钥、内部链接、生成目录或浏览器测试下载文件。

## Where to start

A minimal report should include the exact look or item ID, browser, steps and expected result. Small, focused pull requests are welcome. Include the checks you ran, relevant screenshots and the origin and license of any new assets.

[返回首页](README.md) · [English](README.en.md)
