#!/usr/bin/env node
/* 扫描 data/entries.js 里所有 SVG，生成 data/stats.js（技术指标，供页面展示用）
 * 用法：node tools/stats.js
 * 加了新条目之后跑一次，然后把 data/stats.js 一起提交。
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const ENTRIES_FILE = path.join(ROOT, 'data/entries.js');
const OUT_FILE = path.join(ROOT, 'data/stats.js');

global.window = {};
require(ENTRIES_FILE);
const entries = global.window.ENTRIES || [];

const RASTER_RE = /data:image\/(png|jpeg|jpg|gif|webp|avif)/i;
const EXTREF_RE = /(?:xlink:href|href)\s*=\s*["'](?!\s*#|\s*data:)([^"']+)["']/gi;

function analyze(src) {
  const text = String(src);
  const cleaned = text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\?[\s\S]*?\?>/g, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '');

  const tagRe = /<\s*(\/?)\s*([a-zA-Z][\w:.-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)\s*>/g;
  const counts = Object.create(null);
  const stack = [];
  const problems = [];
  let m;

  while ((m = tagRe.exec(cleaned))) {
    const [, closing, name, , selfClose] = m;
    if (closing) {
      const top = stack.pop();
      if (top !== name && problems.length < 6) problems.push(`</${name}> 与 <${top}> 不配对`);
      continue;
    }
    counts[name] = (counts[name] || 0) + 1;
    if (!selfClose) stack.push(name);
  }
  if (stack.length && problems.length < 6) problems.push(`未闭合标签 <${stack[stack.length - 1]}>`);

  const externalRefs = [...text.matchAll(EXTREF_RE)].map((x) => x[1]).filter((u) => !u.startsWith('#'));

  const tags = {};
  for (const [k, v] of Object.entries(counts)) tags[k] = v;

  const elements = Object.values(counts).reduce((a, b) => a + b, 0);
  const bytes = Buffer.byteLength(text, 'utf8');

  return {
    bytes,
    elements,
    paths: counts.path || 0,
    tags,
    viewBox: /viewBox\s*=/.test(text),
    width: (text.match(/\swidth\s*=\s*["']([^"']+)["']/) || [])[1] || null,
    height: (text.match(/\sheight\s*=\s*["']([^"']+)["']/) || [])[1] || null,
    gradients: (counts.linearGradient || 0) + (counts.radialGradient || 0),
    filters: (counts.filter || 0) + (counts.feGaussianBlur || 0),
    styleAttrs: (text.match(/\sstyle\s*=/g) || []).length,
    raster: RASTER_RE.test(text) || (counts.image || 0) > 0,
    foreignObject: (counts.foreignObject || 0) > 0,
    script: (counts.script || 0) > 0,
    externalRefs,
    problems,
    selfContained: !(counts.image || 0) && !(counts.foreignObject || 0) && !(counts.script || 0) && externalRefs.length === 0 && !RASTER_RE.test(text),
  };
}

function sourceOf(entry) {
  if (entry.file) {
    const abs = path.resolve(ROOT, entry.file);
    if (!fs.existsSync(abs)) return { error: `文件不存在: ${entry.file}` };
    return { text: fs.readFileSync(abs, 'utf8'), from: entry.file };
  }
  if (entry.svg) return { text: entry.svg, from: 'inline' };
  if (entry.img) return { error: '外链图片，无法分析' };
  return { error: '缺少 svg / file / img' };
}

const stats = {};
let ok = 0;
const failures = [];

for (const entry of entries) {
  const id = entry.id || entry.title;
  const src = sourceOf(entry);
  if (src.error) {
    stats[id] = { error: src.error };
    failures.push(`${id}: ${src.error}`);
    continue;
  }
  const info = analyze(src.text);
  info.from = src.from;
  stats[id] = info;
  ok += 1;
  if (!info.selfContained) failures.push(`${id}: 非纯矢量（${[
    info.raster && 'raster',
    info.foreignObject && 'foreignObject',
    info.script && 'script',
    info.externalRefs.length && '外链',
  ].filter(Boolean).join(' / ')}）`);
}

const banner = '// 由 tools/stats.js 自动生成，请勿手改。改动后跑一次：node tools/stats.js\n';
fs.writeFileSync(
  OUT_FILE,
  `${banner}window.STATS = ${JSON.stringify(stats, null, 2)};\n`,
  'utf8',
);

console.log(`已分析 ${entries.length} 条，成功 ${ok} 条 → ${path.relative(ROOT, OUT_FILE)}`);
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
for (const [id, s] of Object.entries(stats)) {
  if (s.error) {
    console.log(`  ✗ ${id}  ${s.error}`);
    continue;
  }
  console.log(`  ✓ ${id}  ${kb(s.bytes)} · ${s.elements} 元素 · ${s.paths} path · ${s.selfContained ? '纯矢量' : '需注意'}`);
}
if (failures.length) {
  console.log('\n需要处理：');
  failures.forEach((f) => console.log(`  - ${f}`));
}