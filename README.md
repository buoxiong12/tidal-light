# 潮灯回路　Tidal Light

三关镜面引光解谜 · 原生 JavaScript 与 Canvas 2D · 中等难度 · 1.0.0

让灯塔发出的光穿过礁石间的圆镜，从指定出口照亮浮标。在第一关找到两次转向，在第二关试试绕开暗礁，最后从浮标所在的位置反推归港路线。

## 直接试玩

完整解压后，用 Microsoft Edge 打开 [reference/index.html](reference/index.html)。点击圆镜切换斜面方向。方向键循环选镜，空格或回车旋转，R 重置。提示不计步。三盏浮标亮起后点击「再玩一轮」。

- 两个 HTML 均为独立单文件，支持断网和本地文件协议，不用构建、账号或服务器。游戏使用系统字体，静音。
- 参考环境为 Windows、Edge 159.0.4402.78。测试视口为 1280×810 和 390×844。窄屏使用 Edge 的触摸模拟。
- 如果直接用文档预览器打开，脚本可能不运行。请在完整浏览器里打开解压后的 HTML。

## 作为一道开发题使用

| 接收者 | 所需材料 | 用途 |
| --- | --- | --- |
| 被测开发者或代码 Agent | [brief.md](brief.md) 和 [starter/index.html](starter/index.html) | 独立完成光路追踪 |
| 独立试玩 Agent | [evaluation/play.md](evaluation/play.md) 与待测网页 | 只看操作和画面，记录体验与证据 |
| 评测方 | [评分表](evaluation/rubric.csv)、[参考路径](evaluation/answers.md)、[脚本](tests/replay.cjs)、[复测记录](records/screens/report.json) | 按需求编号对照复测 |
| 材料管理员 | [来源清单](SOURCES.md)、[改版记录](records/changes.md)、`SHA256SUMS.txt` | 核对版本、用途、文件与来源 |

给开发者发题时只复制首行的两个文件，保留其相对路径。参考答案、评测脚本、复测日志和截图由评测方单独保存。起始工程故意只画入口光段，镜片、计数及操作界面可用。完成代码后可直接在副本上评测。

## 复现自动化测试

仅测试工具需要 Node.js 24.20.0、npm 11.19.0、playwright-core 1.66.1 和本机 Edge。浏览器测试接口依赖题面指定的控件标识与 `trace` 函数。只对可信的本地测试页执行。安装步骤需要 npm 网络或已有缓存。打开终端，切换到本 README 所在目录。

```powershell
npm ci --ignore-scripts --no-audit --no-fund
node tests/replay.cjs
```

已有对应的 npm 缓存时，第一行可加 `--offline`。脚本使用本机 Edge，未包含 Chromium 下载程序。若浏览器装在自定义位置，可加 `--browser "D:\Apps\Edge\msedge.exe"` 或设置 `EDGE_PATH`。要跑自己的完成版，请将它放在 `answer/index.html`，再执行以下命令。

```powershell
node tests/replay.cjs --entry answer/index.html --out results/answer
```

默认测 `reference/index.html`，并单独打开未修改的 `starter/index.html` 作为对照。保留起始页原件。运行时浏览器上下文断网，不调用服务器。日志打印视口、用例编号和判定，截图与 JSON 默认写在 `results/`。成功输出 `PASS ALL` 且退出码为 0。失败输出 `FAIL`、用例及原因，退出码非零。缺少工具或找不到浏览器时先核对环境。

独立查表算法可单独运行，无需浏览器依赖。

```powershell
node tests/oracle.cjs
```

前者实际操作网页，并在桌面模式逐一对照 416 种镜片方向组合。后者独立计算每关的出界、撞礁、点亮数量和最短步数。`records/` 留有本版输出与 12 张原始截图，复跑不会覆盖它们。界面观感用人工量表复核。

## 交付检查

评分按 [rubric.csv](evaluation/rubric.csv) 进行，满分 100，达标线 90。三关可解及无误判是硬条件。测试通过与买方的最终验收分开记录。文件一致性可用 `node tests/verify.cjs` 在根目录核对，无需 npm 依赖。

## 参考成品预览

![潮灯回路第一关初始画面](records/screens/1280-start.png)
