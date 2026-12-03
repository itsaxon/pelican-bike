/* 鹈鹕骑车 · 2026-12-03 基准测试展示台
 * 数据来自 data/benchmarks.js（window.PB_BENCHMARKS / BENCHMARK_CRITERIA / BENCHMARK_WEIGHTS）
 * 页面只做展示：产物以同源 iframe 实时渲染，不修改 benchmarks/ 下的任何文件。
 */
(() => {
  'use strict';

  const records = Array.isArray(window.PB_BENCHMARKS) ? window.PB_BENCHMARKS.slice() : [];
  const criteria = Array.isArray(window.BENCHMARK_CRITERIA) ? window.BENCHMARK_CRITERIA : [];
  const weights = window.BENCHMARK_WEIGHTS || {};
  const prompt = window.BENCHMARK_PROMPT || '';

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  const isNum = (v) => Number.isFinite(Number(v));
  const num = (v, fallback = 0) => (isNum(v) ? Number(v) : fallback);
  const pad2 = (n) => String(n).padStart(2, '0');

  /** 371000 →「6 分 11 秒」；304000 →「5 分 04 秒」 */
  function humanDuration(ms) {
    const total = Math.max(0, Math.round(num(ms) / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m ? `${m} 分 ${pad2(s)} 秒` : `${s} 秒`;
  }

  /** 从 ISO 时间取当地时间 23:05:26（保留记录本身的时区） */
  function clock(iso) {
    const m = /T(\d{2}:\d{2}:\d{2})/.exec(String(iso || ''));
    return m ? m[1] : String(iso || '—');
  }

  const kb = (bytes) => (num(bytes) / 1024).toFixed(1);
  const shortModel = (model) => String(model || '').split('/').pop();
  const safeColor = (value, fallback) => (
    /^#[0-9a-f]{3,8}$/i.test(String(value || '')) ? value : fallback
  );

  /** 十格细刻度：整格为实心，半格用 50% 填充，空格外为发丝线 */
  function ticks(score) {
    const value = Math.max(0, Math.min(10, num(score)));
    return Array.from({ length: 10 }, (_, i) => {
      const filled = i + 1 <= Math.floor(value);
      const half = !filled && i < value;
      return `<i${filled ? ' class="is-on"' : half ? ' class="is-half"' : ''}></i>`;
    }).join('');
  }

  function renderFacts() {
    const list = $('#heroFacts');
    if (!list) return;
    const viewports = records
      .filter((r) => r.viewport && r.viewport.width && r.viewport.height)
      .map((r) => `${num(r.viewport.width)}×${num(r.viewport.height)}`)
      .join(' / ');
    const items = [
      `${records.length} 份产物`,
      '同源 iframe 实时渲染',
      viewports,
    ].filter(Boolean);
    list.innerHTML = items.map((t) => `<li>${esc(t)}</li>`).join('');
  }

  function renderWeights() {
    const promptEl = $('#promptText');
    if (promptEl && prompt) promptEl.textContent = `「${prompt}」`;

    const list = $('#weightsList');
    if (!list) return;
    list.innerHTML = criteria.map((c) => {
      const pct = Math.round(num(weights[c.key]) * 100);
      return `<li><span>${esc(c.label)}</span><b>${pct}%</b></li>`;
    }).join('');
  }

  function plateHtml(record, index, topScore) {
    const viewport = record.viewport || {};
    const width = num(viewport.width, 0);
    const height = num(viewport.height, 0);
    const ratio = width && height ? `${width} / ${height}` : '16 / 10';
    const frameBg = safeColor(record.backdrop, '#e6e0d5');
    const scoreTotal = num(record.scoreTotal);
    const duration = humanDuration(record.durationMs);
    const model = record.model || '';
    const title = record.title || `${record.agent || '未知 agent'} / ${shortModel(model)}`;
    const isTop = scoreTotal > 0 && scoreTotal === topScore;

    const rows = [
      ['模型', model || '—'],
      ['思考强度', record.effort || '—'],
      ['提交 → 完成', `${clock(record.submittedAt)} → ${clock(record.finishedAt)}`],
      ['耗时', duration],
      ['体积 · 行数', `${kb(record.bytes)} KB · ${num(record.lines)} 行`],
      ['SMIL · 脚本', `${num(record.smilAnimations)} · ${num(record.scriptTags)}`],
    ];

    const criteriaRows = criteria.map((c) => {
      const value = num(record.scores && record.scores[c.key]);
      const pct = Math.round(num(weights[c.key]) * 100);
      return `<li>
        <span class="crit__label">${esc(c.label)}<em>${pct}%</em></span>
        <span class="ticks" aria-hidden="true">${ticks(value)}</span>
        <span class="crit__value">${value.toFixed(1).replace(/\.0$/, '')}</span>
      </li>`;
    }).join('');

    return `<article class="plate" aria-labelledby="plate-${index}-title">
      <header class="plate__head">
        <span class="plate__index" aria-hidden="true">${pad2(index)}</span>
        <div class="plate__heading">
          <h2 id="plate-${index}-title">
            <span class="plate__agent">${esc(record.agent || '未知')}</span>
            <span class="slash" aria-hidden="true">/</span>
            <span class="plate__model">${esc(shortModel(model) || '未记录')}</span>
          </h2>
          <p class="plate__sub">${esc(record.date || '')} · ${esc(title)}</p>
        </div>
        ${isTop ? '<span class="plate__rank">最高加权</span>' : ''}
      </header>

      <figure class="plate__figure">
        <div class="frame" style="--ratio:${ratio};--frame-bg:${esc(frameBg)}">
          <iframe
            src="${esc(record.artifact)}"
            title="${esc(record.agent || '未知 agent')} 的鹈鹕骑车动画（${esc(model)}）· 实时渲染"
            scrolling="no"
            tabindex="-1"
            loading="eager"></iframe>
        </div>
        <figcaption>
          <span>图 ${pad2(index)} · 实时渲染</span>
          <a href="${esc(record.artifact)}" target="_blank" rel="noopener">打开原页面<span class="arrow" aria-hidden="true">↗</span></a>
        </figcaption>
      </figure>

      <div class="plate__data">
        <dl class="specs">
          ${rows.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}
        </dl>

        <div class="scores">
          <div class="scores__head">
            <span class="scores__label">六维评分</span>
            <span class="scores__total"><strong>${scoreTotal.toFixed(2)}</strong><small>加权总分 / 10</small></span>
          </div>
          <ul class="criteria">${criteriaRows}</ul>
        </div>

        ${record.notes ? `<p class="note"><span class="note__label">评语</span>${esc(record.notes)}</p>` : ''}
      </div>
    </article>`;
  }

  function renderPlates() {
    const root = $('#plates');
    if (!root) return;
    if (!records.length) {
      root.innerHTML = '<p class="empty">还没有基准记录。在 <code>data/benchmarks.js</code> 的 <code>window.PB_BENCHMARKS</code> 里添加一条即可。</p>';
      return;
    }
    const topScore = Math.max(...records.map((r) => num(r.scoreTotal)));

    /* 所有图版统一外框比例，取最高的那张画布；iframe 内部仍按各自 viewport 居中留边 */
    const tallest = records.reduce((best, r) => {
      const v = r.viewport;
      if (!v || !num(v.width) || !num(v.height)) return best;
      const relativeHeight = num(v.height) / num(v.width);
      return relativeHeight > best.relativeHeight ? { relativeHeight, width: num(v.width), height: num(v.height) } : best;
    }, { relativeHeight: 0, width: 0, height: 0 });
    if (tallest.width) {
      root.style.setProperty('--plate-ratio', `${tallest.width} / ${tallest.height}`);
    }

    root.innerHTML = records.map((r, i) => plateHtml(r, i + 1, topScore)).join('');
  }

  function init() {
    const date = records[0] && records[0].date;
    if (date) {
      document.title = `鹈鹕骑车 · ${date} 基准测试`;
      const dateEl = $('#heroDate');
      if (dateEl) dateEl.textContent = date;
    }
    renderFacts();
    renderWeights();
    renderPlates();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();