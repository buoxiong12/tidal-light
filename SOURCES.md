# 来源与使用范围

## 材料清单

| 路径 | 来源与制作方式 |
| --- | --- |
| `brief.md`、`README.md`、`evaluation/` | 按本题的目标、输入规则和实测路径编写。关卡、中文题面、评分表和操作说明均为本项目制作 |
| `starter/index.html`、`reference/index.html` | 本项目早期离线原型衍生的同版起始页与完成页。HTML、CSS、JavaScript、三关数据、提示与镜面反射逻辑为项目自制 |
| 游戏中的灯塔、圆镜、浮标、暗礁、星空、水面与背景 | 由 Canvas 路径、颜色、渐变和确定性伪随机数绘制，不依赖外部图片、声音或模型。字体由浏览器从本机系统选择，未打包字体 |
| `tests/*.cjs` | 项目内编写的可执行测试、独立方向表与文件完整性检查。浏览器测试调用已安装的 Playwright Core |
| `records/` | 离线执行生成的日志、参考图、对照结果与项目改版记录。浏览器截图只保留游戏内容 |
| `package.json`、`package-lock.json` | 本题测试环境配置及 npm 解析信息。外部依赖使用其原许可，不作为本题自有代码转让 |
| `SHA256SUMS.txt` | 按包内文件逐项计算的 SHA-256 清单，不包含清单自身 |

上述文字、程序和关卡设计在本项目中使用 OpenAI Codex 辅助完成。设计与修改过程概要见 [改版记录](records/changes.md)。不含购买素材、抓取图片、第三方游戏资源、音频、真实业务数据或用户存档。未将浏览器、运行时、测试依赖源码或安装目录放进提交包。

## 外部工具与许可证

| 工具 | 用途 | 官方来源及许可 |
| --- | --- | --- |
| Node.js 24.20.0 | 运行测试脚本和清单校验 | [官方发行页](https://nodejs.org/en/download) 及 [Node.js 许可文件](https://github.com/nodejs/node/blob/main/LICENSE)，包含 MIT 与随附组件的独立条款 |
| npm 11.19.0 | 安装锁定的测试依赖 | [npm CLI](https://github.com/npm/cli) 及 [许可证](https://github.com/npm/cli/blob/latest/LICENSE) |
| playwright-core 1.66.1 | 调用本机浏览器 | [官方项目](https://github.com/microsoft/playwright) 及 [Apache License 2.0](https://github.com/microsoft/playwright/blob/main/LICENSE) |
| Microsoft Edge 159.0.4402.78 | Windows 离线运行与复测 | [官方下载](https://www.microsoft.com/edge/download) 及 [Microsoft Edge 条款](https://www.microsoft.com/en-us/edge/terms) |

## 题包授权范围

本项目授权方确认，在有权许可的范围内，授权本订单买方复制、运行、修改、改写、加工本题自制代码、关卡、题面、图形、测试、参考成品及其复测材料，制作衍生版本并用于 AI 模型训练与评测。此项授权面向本订单买方。公开发布供下载、复现和验收。外部工具、系统字体和第三方权利按各自许可处理。

使用范围受实际适用的生成工具条款约束，包括其关于使用输出开发竞争性模型的限制及适用例外。参见 [OpenAI 使用条款](https://openai.com/policies/terms-of-use/) 和 [OpenAI 服务协议](https://openai.com/policies/services-agreement/)。本说明不作不受限制的转授权或独占权承诺。
