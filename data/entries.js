/* 数据文件：所有对比条目在这里维护。
 * 加一条 = 在数组里加一个对象，刷新页面即可。
 *
 * 字段：
 *   id      唯一标识，必填，建议 "agent-model"
 *   title   显示名，默认取 model
 *   agent   智能体（Claude Code / Codex / Cursor / ...）
 *   model   模型（claude-opus-4.5 / gpt-5.4 / gemini-3-pro / ...）
 *   date    出图日期 YYYY-MM-DD
 *   note    备注（生成方式、轮次、是否手改）
 *   url     原文 / 出处链接，可空
 *
 * 图形三选一：
 *   file    "samples/xxx.svg"   推荐：把 SVG 放进 samples/ 目录
 *   svg     "<svg ...>...</svg>" 直接把 SVG 源码贴进来
 *   img     "https://..."        外链图片
 *
 * 注意：SVG 以 <img> 方式加载（不注入页面），所以 SVG 里的 <script> 不会执行。
 */

window.PROMPT = '不同的智能体搭载不同的模型，使用同一个提示词「鹈鹕骑车」各生成一张 SVG，用于横向对比与评分。';

window.SITE_TITLE = '鹈鹕骑车 · SVG 对比评分';

/* 评分维度，改这里即可增删。key 同时是存储字段，改名会导致旧评分不显示。
 *
 * 打分口径（每题 0–10，挑一个分就算。）
 *   fidelity      题面还原：是两个要素都在？鹈鹕（大嘴、喉袋）和“骑车”（坐在车上、脚在踏板上），还是只站旁边。
 *   anatomy       结构与解剖：喙与喉袋对不对、腿和翅膀长在哪、鸟身与车架的比例是否合理。
 *   composition   构图观感：画面平衡、留白、视线方向、整张好不好看（不论技法）。
 *   craft         技法细节：路径质量、描边统一、渐变/光影、层次与背景，不是堆元素。
 *   purity        SVG 素养：纯手写矢量、自包含（无位图/foreignObject/外链/脚本）、有 viewBox、体积合理（几十 KB 以内）。
 *                 页面上的 “12.3 KB · 84 元素 · 62 path · 纯矢量” 是 tools/stats.js 算的客观指标，打分时参考它，不要重复扣分。
 */
window.CRITERIA = [
  { key: 'fidelity', label: '题面还原' },
  { key: 'anatomy', label: '结构与解剖' },
  { key: 'composition', label: '构图观感' },
  { key: 'craft', label: '技法细节' },
  { key: 'purity', label: 'SVG 素养' },
];

window.ENTRIES = [
  {
    id: 'sample-a',
    title: '示例 A（占位，请替换）',
    agent: '示例智能体',
    model: 'sample-model',
    date: '2026-01-01',
    note: '这是脚手架自带的占位图，用来验证渲染与评分流程。',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#eaf4ff"/>
  <path d="M0 340 H400" stroke="#cfe0f5" stroke-width="2"/>
  <circle cx="120" cy="300" r="46" fill="none" stroke="#333" stroke-width="6"/>
  <circle cx="282" cy="300" r="46" fill="none" stroke="#333" stroke-width="6"/>
  <path d="M120 300 L196 300 L238 208 L282 300" fill="none" stroke="#333" stroke-width="6" stroke-linecap="round"/>
  <path d="M196 300 L238 208" stroke="#333" stroke-width="6"/>
  <path d="M150 300 L120 300" stroke="#333" stroke-width="6"/>
  <ellipse cx="210" cy="168" rx="54" ry="40" fill="#fff" stroke="#222" stroke-width="4"/>
  <circle cx="256" cy="132" r="21" fill="#fff" stroke="#222" stroke-width="4"/>
  <path d="M275 128 L322 118 L275 146 Z" fill="#f6a623" stroke="#d98c0a" stroke-width="2"/>
  <circle cx="261" cy="126" r="3.4" fill="#222"/>
  <path d="M172 160 L150 196" stroke="#222" stroke-width="5" stroke-linecap="round"/>
  <text x="200" y="386" font-size="13" fill="#6b7b8c" text-anchor="middle" font-family="sans-serif">placeholder sample</text>
</svg>`,
  },
  {
    id: 'sample-b',
    title: '示例 B（占位，请替换）',
    agent: '示例智能体',
    model: 'sample-model-2',
    date: '2026-01-01',
    note: '同样只是占位图，深色底，用来看对比视图。',
    file: 'samples/sample-b.svg',
  },
  // >>> entries-end（tools/add.js 在这里插入新条目，别删这行）
];