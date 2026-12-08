# 阶段 0 基线

记录日期：2026-10-15。仓库为 `lizouzt/opensheetmusicdisplay`，提交 `a308225e74e8c760142ef9bfe8d3abe090ee1860`，与 `upstream/develop` 相同。`package.json` 版本 `2.2.1-dev`。

`upstream` remote 已指向 `https://github.com/opensheetmusicdisplay/opensheetmusicdisplay.git`。`release` 从该提交创建。把 `release` 设为 GitHub 默认分支需要仓库所有者在仓库设置里操作，Agent 不能代办。

## 环境

- Node `v22.14.0`（满足 ESLint 10 对 Node ≥ 22.13 的要求；上游 CI 使用 Node 24）。
- 没有 Firefox。单元测试使用 Karma 配置里的 `ChromeHeadlessNoSandbox`：`CHROME_BIN=$(which google-chrome) npx karma start --single-run --no-auto-watch --browsers ChromeHeadlessNoSandbox`。本次浏览器为 Chrome Headless 154.0.0.0。
- `npm run generate:blessed` 使用本机 `canvas` 与已构建的 `build/opensheetmusicdisplay.min.js`。

## 命令与结果

在干净的 `develop`（当时与 `upstream/develop` 相同，尚未加入本目录的文档）上执行。上游失败项不修。

| 命令 | 结果 |
|---|---|
| `npm install` | 退出码 0。809 个包，约 47 秒。`prepare` 依次跑 husky、`eslint .`（通过）和 webpack。webpack 5.111.1 约 20 秒，带 3 条性能建议，构建成功。 |
| `npm run lint` | 由上面的 `prepare` 执行 `eslint .`，通过。安装若 lint 失败会以非 0 退出。 |
| 单元测试（ChromeHeadlessNoSandbox） | 退出码 0。753 个测试全部通过，0 失败。Karma `Finished in 11.011 secs / 8.467 secs`。墙钟 03:37:41–03:38:05 UTC，含 webpack 打包约 9.7 秒。 |
| `npm run generate:blessed` | 退出码 0。墙钟 03:37:41–03:38:10 UTC。`visual_regression/blessed/` 有 446 张 PNG，外加 `source_commit.txt`（内容为 `develop a308225e`）。该目录被 `.gitignore` 忽略，不进入本提交。 |

## 预期中的报错输出

这些输出来自负向测试或上游样例，对应用例仍然通过，不作为基线失败：

- `Corrupted zip`：测试 “Corrupted file”。
- `can't find end of central directory`：测试 “load invalid MXL from string”。
- 请求 `does_not_exist.musicxml` 得到 404。
- `Could not parse MusicXML, no valid partwise element found`：加载非法 XML 的测试。
- `Not enough lines for SkyBottomLine calculation`：一次增量渲染测试中的警告，该测试通过。
- `generate:blessed` 对 Actor Prelude 样例警告：画布高度 37540.1 超过 CanvasBackend 上限 32767，乐谱被截断。日志中没有 `couldn't load` 或 `renderError`。

## 验收

本提交只增加 `fork-docs/` 下的文档。`release` 相对 `upstream/develop` 没有源码、测试数据或构建配置差异。

## 2026-12-07 同步到上游 3.0.0

`develop` 已快进到 `upstream/develop` `3bfed9f0`（上游时间 2026-12-02 14:26:50 +0100，台北时间同日 21:26）。`release` 把该提交合并进来。测试改用 Vitest 5 的浏览器模式。这台机器没有 Firefox，完整套件用 `TEST_BROWSERS=chrome`。合并冲突解开并修好选择器和踏板接口后，1233 个测试通过。

`test/data` 与 `demo/` 相对 `upstream/develop` 只多出本 fork 的 `test_mxl4_*`。`staff-divide` 从无效的 `<print>` 子元素改到规范要求的 `<direction><direction-type>`，读取端两处都认。40 个 `test_mxl4_*` 已用 `tools/schema/` 里的 W3C schema 校验（4.0 标签 `v4.0` `799e2def`，4.1 草案 `gh-pages` `51243ac4`）。

阶段 4.3：2026-12-07 17:54–17:56（Asia/Taipei），Chrome 157.0.8103.50，`test/performance/chromeAB.mjs`，样例 `ActorPreludeSample.xml`（不进入发布清单）。基线包是 `upstream/develop` `3bfed9f0` 的生产构建，对照包是合并后的 `release`。3 个会话、每会话 8 轮、2 轮预热。`load()` 基线中位数 136.8 ms，release 为 −1.7%（会话中位数 −2.2% 到 −1.3%）。`render()` 加浏览器排版的中位数基线 295.7 ms，release 为 +2.0%（会话中位数 −2.5% 到 +3.3%；排版阶段 +1.0%，天际线 +2.5%，绘制 +2.8%）。回退不超过 5%。

阶段 4.1 已按 `3bfed9f0` 重跑，文字结论在 `fork-docs/visual-regression.md` 的 2026-12-07 一节。共同图片 556 张里 521 张相同；差异来自本 fork 已有的小节号、`<staff-size>` 和 `test_mxl4_*` 绘制。图片不入库。

阶段 4.2：2026-12-08，本机 MuseScore Studio 4.7.8 导出 `test/data/test_mxl4_musescore_export.musicxml`。`version="4.0"`，XSD 通过。OSMD 加载成功并画出 17 个符头。Dorico、Sibelius、Finale 由所有者决定不再纳入。下载乐谱不能代替这一步。

公开 demo 已在 <https://lizouzt.github.io/opensheetmusicdisplay/>（GitHub Pages，`build_type` 为 workflow）。这次查看时页面是 2026-11-03 10:23（Asia/Taipei）的构建，标题为 “Fork demo (not the official OSMD demo)”。把本次 `release` 推上去之后，`release-samples` 工作流会再部署一次。

阶段 6.3 的 npm 包名是 `osmdplusv4`（H4，2026-12-07 确定）。脚本标签的全局变量和 `build/opensheetmusicdisplay.min.js` 文件名保持不变。阶段 6.4 的 GitHub Pages 工作流已在仓库里，站点要所有者在 Settings → Pages 把 Source 设为 GitHub Actions 之后才会出现。阶段 5 和 H5 已取消，不向上游提拉取请求；2026-12-08 已写入 `DEVELOPMENT_PLAN.md` 正文。H2 / H3 于 2026-12-08 确定：不重写 Mini-OSMD 历史。中英文 README 顶部已指向本仓库（`main` `ecef57f`）。GitHub 的归档标记尚未设置：这台机器没有可用的 API 凭据。阶段 4.2 不能改成下载乐谱到本机再忽略这些文件。
