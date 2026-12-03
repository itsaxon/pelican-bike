# 鹈鹕骑车 · 基准测试展示台

同一个提示词「创建一个HTML，内容是SVG绘制一个鹈鹕骑自行车的2D动画，不要进行任何测试」下，两个 agent 各自生成一份 HTML + SVG 动画。首页直接实时放映两份产物，并列出耗时、体积与六维评分的逐项对照。

https://itsaxon.github.io/pelican-bike/ ← 仓库是 public，本地双击 `index.html` 也能离线打开

纯静态站点：没有构建步骤、没有后端、没有 CDN 与外部字体。页面只读引用 `benchmarks/` 下的产物，不修改它们。

## 页面结构

```
index.html                        首页：标题、评分口径、两份产物的 iframe 与评分卡
assets/app.css                    排版与视觉
assets/app.js                     读取 data/benchmarks.js 渲染页面
data/benchmarks.js                数据：提示词、权重、维度、两条记录   ← 主要改这里
benchmarks/2026-12-03/*.html      两份产物（只读，自包含 HTML + SVG + SMIL）
benchmarks/2026-12-03/REPORT.md   中文对比报告（源文件）
benchmarks/2026-12-03/REPORT.html 同一份报告的 HTML 版，首页「完整报告」指向这里
benchmarks/2026-12-03/screenshots/ 首页与报告页验收截图
.nojekyll                         GitHub Pages 跳过 Jekyll 处理（空文件）
```

首页用同源 `<iframe>` 直接加载产物，SMIL 动画实时播放；iframe 的展示比例取自记录里的 `viewport`，加载底色取自 `backdrop`，避免白闪。数据删掉后页面不留占位项。

## 新增一次测试

1. 把产物 HTML 放进新的日期目录，例如 `benchmarks/2026-12-04/`。
2. 在 `data/benchmarks.js` 的 `window.PB_BENCHMARKS` 数组里追加一条记录，刷新页面即可，无需构建。
3. 如果改了权重，记得按 `scoreTotal = Σ（维度分 × 权重）` 重算每条记录的 `scoreTotal`，保留两位小数。

记录字段：

| 字段 | 说明 |
|---|---|
| `id` | 唯一标识，建议 `bench-日期-agent` |
| `title` | 展示标题，可省，默认「agent / model」 |
| `date` | 测试日期 `YYYY-MM-DD` |
| `prompt` | 当次提示词 |
| `agent` / `model` / `effort` | 智能体、模型、思考强度 |
| `submittedAt` / `finishedAt` | 提交与完成时间，ISO 8601 带时区 |
| `durationMs` | 执行耗时（毫秒），首页会换算成「X 分 XX 秒」 |
| `artifact` | 产物相对仓库根目录的路径 |
| `viewport` | 产物画布尺寸 `{ width, height }`，仅用于 iframe 按比例留位 |
| `backdrop` | 产物页面底色，仅用于 iframe 加载前的底色 |
| `bytes` / `lines` | 字节数、行数 |
| `smilAnimations` / `scriptTags` | SMIL 动画数量、`<script>` 标签数量 |
| `scores` | 六个维度的分数，1–10，步长 0.5 |
| `scoreTotal` | 加权总分，保留两位小数 |
| `notes` | 一句话评语：亮点与短板 |

评分维度、权重与提示词分别写在 `data/benchmarks.js` 的 `window.BENCHMARK_CRITERIA`、`window.BENCHMARK_WEIGHTS`、`window.BENCHMARK_PROMPT`。首页的「评分口径与权重」直接读取这些值，不在 HTML 里重复。

## 本地预览

直接双击 `index.html`，或起一个静态服务（更贴近线上）：

```bash
cd D:\Projects\pelican-bike
python -m http.server 8080     # 然后访问 http://127.0.0.1:8080/
```

## 说明

- `benchmarks/2026-12-03/` 下的两份产物与 `REPORT.md` 是原始记录，首页只读引用，不做改写。
- 早期的 SVG 画廊、占位示例、五维评分与导入导出，以及 `tools/add.js`、`tools/stats.js`、`samples/` 都已移除；这个仓库现在只维护基准展示台。
- 视觉采用暖纸底色、近黑正文与单一赭色强调；动效随 `prefers-reduced-motion` 关闭，键盘焦点始终可见。

## 部署

GitHub Pages：仓库 Settings → Pages → Source 选 `main` / `/`（root）。纯静态，无需构建。