# 鹈鹕骑车 · SVG 对比评分

不同**智能体 + 模型**组合，用同一个提示词「鹈鹕骑车」各生成一张 SVG，集中在这里横向对比、看图、打分。

纯静态站点：没有构建步骤，没有后端，`index.html` 直接打开就能用。评分存在浏览器 `localStorage`，可以导出／导入 JSON。

## 目录

```
index.html          页面结构
assets/app.css      样式
assets/app.js       画廊、大图、对比、评分逻辑
data/entries.js     数据：提示词、评分维度、全部对比条目
samples/            生成的 SVG 文件放这里
```

## 加一条对比

编辑 `data/entries.js`，在 `window.ENTRIES` 数组里加一项：

```js
{
  id: 'claude-code--opus-4.5',   // 唯一，建议 agent--model
  title: 'Claude Code / Opus 4.5',
  agent: 'Claude Code',
  model: 'opus-4.5',
  date: '2026-01-01',
  note: '一次生成，未手改',
  url: 'https://...',            // 可空
  file: 'samples/claude-opus.svg' // 或 svg: '<svg ...>...</svg>' 或 img: 'https://...'
}
```

保存文件、刷新页面即可。图像统一以 `<img>` 加载，SVG 里的脚本不会执行。

## 评分

- 四个维度：题面还原 / 画面构图 / 风格气质 / 细节完成度，0–10，步长 0.5
- 维度在 `data/entries.js` 的 `window.CRITERIA` 里改
- 均分只统计已打分的维度，右侧 `3/4` 是已填维度数
- 勾选「对比」可把多条并排看，并排位置下方是完整评分表
- 「导出评分」拿到 JSON 备份；「导入评分」恢复，或换台机器继续

## 本地预览

直接双击 `index.html` 也行；想更贴近线上，起个静态服务器：

```bash
cd D:\Projects\pelican-bike
python -m http.server 8080      # 或 npx serve .
```

## 部署

纯静态，任意静态托管都行。GitHub Pages：Settings → Pages → Source 选 `main` / root。

> 仓库当前是 **private**。GitHub Pages 对私有仓库需要 Pro／公开仓库，要用 Pages 就把仓库改成 public：
> `gh repo edit itsaxon/pelican-bike --visibility public --accept-visibility-change-consequences`