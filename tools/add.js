#!/usr/bin/env node
/* 把一张新 SVG 登记成条目：复制进 samples/、在 data/entries.js 里插入一条、刷新技术指标。
 *
 * 用法：
 *   node tools/add.js <svg 文件> --agent "Claude Code" --model "opus-4.5" [选项]
 *
 * 选项：
 *   --agent <名>     必填，智能体
 *   --model <名>     必填，模型
 *   --title <名>     默认 "智能体 / 模型"
 *   --date <Y-M-D>   默认今天
 *   --note <文字>    备注
 *   --url <链接>     出处
 *   --id <slug>      默认从 agent+model 生成
 *   --dry            只打印将要写入的条目，不改文件
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const ENTRIES_FILE = path.join(ROOT, 'data/entries.js');
const SAMPLES_DIR = path.join(ROOT, 'samples');
const MARKER = '// >>> entries-end';

function die(msg) {
  console.error(`错误：${msg}`);
  process.exit(1);
}

const argv = process.argv.slice(2);
if (!argv.length || argv[0] === '-h' || argv[0] === '--help') {
  console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^#!.*\n/, ''));
  process.exit(0);
}

const srcFile = argv[0];
if (!fs.existsSync(srcFile)) die(`找不到文件 ${srcFile}`);
if (!/\.svg$/i.test(srcFile)) die('只接受 .svg 文件');

const opts = { dry: false };
for (let i = 1; i < argv.length; i += 1) {
  const key = argv[i];
  if (key === '--dry') { opts.dry = true; continue; }
  const val = argv[i + 1];
  if (!val || val.startsWith('--')) die(`${key} 缺少值`);
  opts[key.replace(/^--/, '')] = val;
  i += 1;
}

if (!opts.agent) die('缺少 --agent');
if (!opts.model) die('缺少 --model');

const slug = (s) => String(s)
  .toLowerCase()
  .replace(/[^\w\u4e00-\u9fa5.]+/g, '-')
  .replace(/^-+|-+$/g, '') || 'entry';

const today = new Date().toISOString().slice(0, 10);
const baseId = opts.id || slug(`${opts.agent}-${opts.model}`);
const id = baseId;
const title = opts.title || `${opts.agent} / ${opts.model}`;
const date = opts.date || today;
const rel = `samples/${id}.svg`;

global.window = {};
require(ENTRIES_FILE);
const entries = global.window.ENTRIES || [];
if (entries.some((e) => e.id === id)) die(`条目 id 已存在：${id}（换一个 --id）`);

const svgText = fs.readFileSync(srcFile, 'utf8');
if (!/<svg[\s>]/i.test(svgText)) die('文件里没有 <svg> 根元素');

const entry = {
  id,
  title,
  agent: opts.agent,
  model: opts.model,
  date,
  note: opts.note || '',
  url: opts.url || '',
  file: rel,
};

const lines = Object.entries(entry)
  .filter(([, v]) => v !== '')
  .map(([k, v]) => `    ${k}: ${JSON.stringify(v)},`)
  .join('\n');
const snippet = `  {\n${lines}\n  },\n`;

if (opts.dry) {
  console.log(snippet);
  process.exit(0);
}

const target = path.join(SAMPLES_DIR, `${id}.svg`);
if (fs.existsSync(target) && path.resolve(srcFile) !== path.resolve(target)) {
  die(`目标文件已存在：${rel}`);
}
if (path.resolve(srcFile) !== path.resolve(target)) fs.copyFileSync(srcFile, target);

const source = fs.readFileSync(ENTRIES_FILE, 'utf8');
const idx = source.indexOf(MARKER);
if (idx === -1) die(`data/entries.js 里找不到标记行 "${MARKER}"`);
const lineStart = source.lastIndexOf('\n', idx) + 1;
const updated = source.slice(0, lineStart) + snippet + source.slice(lineStart);
fs.writeFileSync(ENTRIES_FILE, updated, 'utf8');

console.log(`已登记 ${id} → ${rel}`);

try {
  execFileSync(process.execPath, [path.join(__dirname, 'stats.js')], { stdio: 'inherit' });
} catch {
  console.warn('提示：stats.js 执行失败，条目已写入，可稍后手动跑 node tools/stats.js');
}

console.log('\n下一步：git add -A && git commit -m "新增条目: <agent> / <model>" && git push');