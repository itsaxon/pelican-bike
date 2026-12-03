# 鹈鹕骑车 · SVG 对比评分

不同**智能体 + 模型**组合，用同一个提示词「鹈鹕骑车」各生成一张 SVG，集中在这里横向对比、看图、打分。

https://itsaxon.github.io/pelican-bike/ ← 仓库是 public，本地双击 `index.html` 也能用

纯静态站点：没有构建步骤，没有后端。评分存在浏览器 `localStorage`，可以导出／导入 JSON。

## 目录

```
index.html          页面结构
assets/app.css      样式
assets/app.js       画廊、大图、对比、评分
data/entries.js     数据：提示词、评分维度、全部条目   ← 主要改这里
data/stats.js       SVG 技术指标，由 tools/stats.js 生成，勿手改
samples/            生成的 SVG 文件
tools/add.js        一条命令登记新条目
tools/stats.js      扫描 SVG 生成技术指标
```

## 加一条对比

最快：把 SVG 文件丢进去，一条命令登记。

```bash
node tools/add.js 下载路径/claude.svg --agent "Claude Code" --model "opus-4.5"
# 可选：--title --date --note --url --id --dry（只看将写入什么，不改文件）
```

它会：把文件按 id 复制到 `samples/`、在 `data/entries.js` 插入条目、重算 `data/stats.js`。
然后 `git add -A && git commit -m "新增条目: ..." && git push`。

手工也行，编辑 `data/entries.js` 的 `window.ENTRIES`：

```js
{
  id: 'claude-code--opus-4.5',    // 唯一
  title: 'Claude Code / Opus 4.5', // 可省，默认 "agent / model"
  agent: 'Claude Code',
  model: 'opus-4.5',
  date: '2026-12-03',
  note: '一次生成，未手改',
  url: 'https://...',              // 可空
  file: 'samples/claude-code--opus-4.5.svg'
  // 或者 svg: '<svg ...>...</svg>'（直接贴源码）、img: 'https://...'
}
```

图像统一以 `<img>` 加载，SVG 里的 `<script>` 不会执行。

## 评分

五个维度，0–10，步长 0.5，只统计打过的维度：

| 维度 | key | 看什么 |
|---|---|---|
| 题面还原 | `fidelity` | 两个要素都在吗：鹈鹕（大嘴、喉袋）**和**骑车（坐在车上、脚踩踏板），而不是站在旁边 |
| 结构与解剖 | `anatomy` | 喙与喉袋、腿和翅膀长在哪、鸟身与车架的比例是否离谱 |
| 构图观感 | `composition` | 画面平衡、留白、视线方向，整张好不好看（不论技法） |
| 技法细节 | `craft` | 路径质量、描边统一、渐变光影、层次与背景，不是堆元素 |
| SVG 素养 | `purity` | 纯手写矢量、自包含、有 `viewBox`、体积合理——卡片上那排指标就是依据 |

维度与口径写在 `data/entries.js` 的 `window.CRITERIA` 和上方注释里，改那里即可。

## 技术指标（自动）

`node tools/stats.js` 会读每条的 SVG，算出并写进 `data/stats.js`：

- 体积、元素总数、`<path>` 数量、是否带 `viewBox`、渐变/滤镜/`style` 属性数量
- 是否含位图（`data:image/png`… 或 `<image>`）、`<foreignObject>`、`<script>`、外链资源
- SVG 结构是否合法（标签配对、闭合）

卡片与对比表都会显示，非「纯矢量」的条目会标红——这类通常不算手写 SVG 能力。

## 评分数据

- 「导出评分」拿到 JSON 备份；「导入评分」恢复，或换机器继续
- 存在 `localStorage`，换浏览器/清缓存就没了，重要结果记得导出后提交到仓库

## 本地预览

直接双击 `index.html`；想更贴近线上：

```bash
cd D:\Projects\pelican-bike
python -m http.server 8080     # 或 npx serve .
```

## 基准测试（2026-12-03）

`benchmarks/2026-12-03/` 记录一次「两个 agent 用同一提示词各自生成 HTML + SVG 鹈鹕骑车动画」的对照测试：claude（`qwen4-max[1m]`，xhigh）与 codex（`deepseek-v4.1-flash-1017`，max）。目录内是两份产物的逐字节副本，以及执行耗时、体积结构、六维评分与中文报告。

- 报告：`benchmarks/2026-12-03/REPORT.md`
- 数据：`data/benchmarks.js`（`window.PB_BENCHMARKS`）
- 浏览：直接打开 `benchmarks/index.html`，或 `python -m http.server 8080` 后访问 `/benchmarks/`；两份产物也可单独打开 `benchmarks/2026-12-03/*.html`

这些是完整 HTML 测试产物，不进入 `samples/` 与主页画廊，也不混入 `data/entries.js` 的条目。

## 部署

GitHub Pages：仓库 Settings → Pages → Source 选 `main` / `/`（root）。纯静态，无需构建。