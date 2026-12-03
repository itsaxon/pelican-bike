/* 鹈鹕骑车 · SVG 对比评分
 * 数据来自 data/entries.js（window.ENTRIES）
 * 评分只保存在 localStorage，可导出 / 导入 JSON
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'pelican-bike:ratings:v1';
  const MAX_COMPARE = 6;

  const DEFAULT_CRITERIA = [
    { key: 'fidelity', label: '题面还原' },
    { key: 'anatomy', label: '结构与解剖' },
    { key: 'composition', label: '构图观感' },
    { key: 'craft', label: '技法细节' },
    { key: 'purity', label: 'SVG 素养' },
  ];

  const CRITERIA = Array.isArray(window.CRITERIA) && window.CRITERIA.length
    ? window.CRITERIA
    : DEFAULT_CRITERIA;

  const entries = (window.ENTRIES || []).map((e, i) => ({
    id: e.id || `e${i}`,
    title: e.title || e.model || `条目 ${i + 1}`,
    agent: e.agent || '未知智能体',
    model: e.model || '',
    date: e.date || '',
    url: e.url || '',
    note: e.note || '',
    svg: e.svg || '',
    file: e.file || '',
    img: e.img || '',
  }));

  let ratings = loadRatings();
  const selected = new Set();
  let lightboxEntry = null;

  // ---------- 工具 ----------
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  function loadRatings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const data = JSON.parse(raw);
      return data && typeof data === 'object' ? data : {};
    } catch { return {}; }
  }

  function saveRatings() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ratings)); }
    catch (err) { console.warn('保存评分失败', err); }
  }

  function ratingOf(id) {
    if (!ratings[id]) ratings[id] = { scores: {}, note: '' };
    if (!ratings[id].scores) ratings[id].scores = {};
    return ratings[id];
  }

  /** 均分：只统计已经打过的维度 */
  function averageOf(id) {
    const r = ratings[id];
    if (!r) return null;
    const vals = CRITERIA.map((c) => r.scores?.[c.key]).filter((v) => Number.isFinite(v));
    if (!vals.length) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }

  function filledCount(id) {
    const r = ratings[id];
    if (!r) return 0;
    return CRITERIA.filter((c) => Number.isFinite(r.scores?.[c.key])).length;
  }

  /** 转成可安全放进 <img> 的地址；不使用 innerHTML 注入 SVG */
  function sourceOf(entry) {
    if (entry.file) return entry.file;
    if (entry.img) return entry.img;
    if (entry.svg) {
      const clean = entry.svg.trim().startsWith('<')
        ? entry.svg
        : `<svg xmlns="http://www.w3.org/2000/svg">${entry.svg}</svg>`;
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(clean);
    }
    return '';
  }

  function mediaTag(entry) {
    const src = sourceOf(entry);
    if (!src) return '<div class="muted" style="padding:24px">缺少 svg / file / img</div>';
    return `<img src="${esc(src)}" alt="${esc(entry.title)}" loading="lazy" />`;
  }

  /** tools/stats.js 生成的静态技术指标 */
  function statsOf(id) {
    return (window.STATS || {})[id] || null;
  }

  function flagsOf(s) {
    const flags = [];
    if (s.raster) flags.push('含位图');
    if (s.foreignObject) flags.push('foreignObject');
    if (s.script) flags.push('含脚本');
    if (s.externalRefs && s.externalRefs.length) flags.push('外链资源');
    if (!s.viewBox) flags.push('无 viewBox');
    if (s.problems && s.problems.length) flags.push('结构不合法');
    return flags;
  }

  function techChips(id) {
    const s = statsOf(id);
    if (!s) return '<span class="tag">未统计</span>';
    if (s.error) return `<span class="tag bad" title="${esc(s.error)}">技术指标不可用</span>`;
    const flags = flagsOf(s);
    const chip = flags.length
      ? `<span class="tag bad">${esc(flags.join(' · '))}</span>`
      : '<span class="tag ok">纯矢量</span>';
    return [
      `<span class="tag">${(s.bytes / 1024).toFixed(1)} KB</span>`,
      `<span class="tag">${s.elements} 元素</span>`,
      `<span class="tag">${s.paths} path</span>`,
      chip,
    ].join('');
  }

  // ---------- 画廊 ----------
  function render() {
    const q = $('#q').value.trim().toLowerCase();
    const fAgent = $('#filterAgent').value;
    const fModel = $('#filterModel').value;
    const sortBy = $('#sortBy').value;

    let list = entries.filter((e) => {
      if (fAgent && e.agent !== fAgent) return false;
      if (fModel && e.model !== fModel) return false;
      if (!q) return true;
      return [e.title, e.agent, e.model, e.note].join(' ').toLowerCase().includes(q);
    });

    const sorters = {
      score: (a, b) => (averageOf(b.id) ?? -1) - (averageOf(a.id) ?? -1) || a.title.localeCompare(b.title, 'zh'),
      date: (a, b) => String(b.date).localeCompare(String(a.date)),
      agent: (a, b) => a.agent.localeCompare(b.agent, 'zh') || a.title.localeCompare(b.title, 'zh'),
      title: (a, b) => a.title.localeCompare(b.title, 'zh'),
    };
    list = list.sort(sorters[sortBy] || sorters.score);

    $('#counts').textContent = `${list.length} / ${entries.length} 条`;
    $('#btnCompare').disabled = selected.size < 2;
    $('#btnCompare').textContent = `对比（${selected.size}）`;

    $('#view-gallery').innerHTML = list.map((e) => cardHtml(e)).join('') ||
      '<p class="muted">没有符合条件的条目。把上架好的 SVG 写进 <code>data/entries.js</code> 就能出现在这里。</p>';

    list.forEach((e) => bindCard(e));
  }

  function cardHtml(e) {
    const avg = averageOf(e.id);
    const filled = filledCount(e.id);
    const pct = avg == null ? 0 : (avg / 10) * 100;
    const r = ratings[e.id] || { scores: {}, note: '' };
    return `
      <article class="card${selected.has(e.id) ? ' selected' : ''}" data-id="${esc(e.id)}">
        <div class="card-stage" data-act="zoom">${mediaTag(e)}</div>
        <div class="card-body">
          <div class="card-title">
            <span>${esc(e.title)}</span>
          </div>
          <div class="score-line">
            <span class="tag agent">${esc(e.agent)}</span>
            ${e.model ? `<span class="tag">${esc(e.model)}</span>` : ''}
            ${e.date ? `<span class="tag">${esc(e.date)}</span>` : ''}
          </div>
          <div class="score-line">
            <span>${avg == null ? '未评分' : avg.toFixed(2)}</span>
            <span class="bar"><i style="width:${pct.toFixed(1)}%"></i></span>
            <span>${filled}/${CRITERIA.length}</span>
          </div>
          <div class="tech">${techChips(e.id)}</div>
          <div class="card-foot">
            <button class="btn" data-act="toggle-score">${filled ? '改评分' : '评分'}</button>
            <label class="muted" style="display:flex;gap:6px;align-items:center;font-size:12px">
              <input type="checkbox" data-act="select" ${selected.has(e.id) ? 'checked' : ''} /> 对比
            </label>
          </div>
        </div>
        <div class="scores hidden">
          ${CRITERIA.map((c) => `
            <label class="crit">
              <span>${esc(c.label)}</span>
              <input type="range" min="0" max="10" step="0.5"
                     data-crit="${esc(c.key)}" value="${Number.isFinite(r.scores?.[c.key]) ? r.scores[c.key] : 0}" />
              <output>${Number.isFinite(r.scores?.[c.key]) ? r.scores[c.key] : '-'}</output>
            </label>`).join('')}
          <textarea data-act="note" placeholder="评语：哪里好 / 哪里不对">${esc(r.note || '')}</textarea>
          <div class="row"><button class="btn" data-act="clear">重置本条</button></div>
        </div>
      </article>`;
  }

  function bindCard(e) {
    const card = document.querySelector(`.card[data-id="${CSS.escape(e.id)}"]`);
    if (!card) return;
    const scoresBox = card.querySelector('.scores');

    card.querySelector('[data-act="zoom"]').addEventListener('click', () => openLightbox(e));

    card.querySelector('[data-act="toggle-score"]').addEventListener('click', () => {
      scoresBox.classList.toggle('hidden');
    });

    card.querySelector('[data-act="select"]').addEventListener('change', (ev) => {
      if (ev.target.checked) {
        if (selected.size >= MAX_COMPARE) { ev.target.checked = false; return; }
        selected.add(e.id);
      } else {
        selected.delete(e.id);
      }
      card.classList.toggle('selected', selected.has(e.id));
      const btn = $('#btnCompare');
      btn.disabled = selected.size < 2;
      btn.textContent = `对比（${selected.size}）`;
    });

    card.querySelectorAll('input[type="range"][data-crit]').forEach((input) => {
      input.addEventListener('input', () => {
        const r = ratingOf(e.id);
        const key = input.dataset.crit;
        const val = Number(input.value);
        if (val === 0) delete r.scores[key];
        else r.scores[key] = val;
        input.nextElementSibling.textContent = val === 0 ? '-' : String(val);
        saveRatings();
        refreshCardMeta(e.id);
      });
    });

    card.querySelector('[data-act="note"]').addEventListener('input', (ev) => {
      ratingOf(e.id).note = ev.target.value;
      saveRatings();
    });

    card.querySelector('[data-act="clear"]').addEventListener('click', () => {
      delete ratings[e.id];
      saveRatings();
      render();
    });
  }

  /** 只更新均分与进度，避免输入时整页重绘打断拖拽 */
  function refreshCardMeta(id) {
    const card = document.querySelector(`.card[data-id="${CSS.escape(id)}"]`);
    if (!card) return;
    const avg = averageOf(id);
    const filled = filledCount(id);
    const line = card.querySelectorAll('.score-line')[1];
    if (!line) return;
    line.children[0].textContent = avg == null ? '未评分' : avg.toFixed(2);
    line.children[1].firstElementChild.style.width = `${avg == null ? 0 : (avg / 10) * 100}%`;
    line.children[2].textContent = `${filled}/${CRITERIA.length}`;
    const toggle = card.querySelector('[data-act="toggle-score"]');
    if (toggle) toggle.textContent = filled ? '改评分' : '评分';
  }

  // ---------- 大图 ----------
  function openLightbox(entry) {
    lightboxEntry = entry;
    $('#lightboxTitle').textContent = `${entry.title} · ${entry.agent}${entry.model ? ' / ' + entry.model : ''}`;
    $('#lightboxStage').innerHTML = mediaTag(entry);
    $('#lightbox').classList.remove('hidden');
  }

  function closeLightbox() {
    lightboxEntry = null;
    $('#lightbox').classList.add('hidden');
    $('#lightboxStage').innerHTML = '';
  }

  // ---------- 对比 ----------
  function renderCompare() {
    const list = entries.filter((e) => selected.has(e.id));
    $('#compareGrid').innerHTML = list.map((e) => `
      <div class="compare-cell">
        <h3>${esc(e.title)} · ${esc(e.agent)}${e.model ? ' / ' + esc(e.model) : ''}</h3>
        <div class="stage">${mediaTag(e)}</div>
      </div>`).join('');

    const head = ['条目', '智能体', '模型', ...CRITERIA.map((c) => c.label), '均分', '技术', '评语'];
    const rows = list.map((e) => {
      const r = ratings[e.id] || { scores: {}, note: '' };
      const cells = CRITERIA.map((c) => {
        const v = r.scores?.[c.key];
        return `<td class="num">${Number.isFinite(v) ? v : '-'}</td>`;
      }).join('');
      const avg = averageOf(e.id);
      const s = statsOf(e.id);
      const tech = !s ? '-'
        : s.error ? esc(s.error)
        : `${(s.bytes / 1024).toFixed(1)} KB / ${s.elements} 元素 / ${s.paths} path${flagsOf(s).length ? ' · ' + esc(flagsOf(s).join(' · ')) : ' · 纯矢量'}`;
      return `<tr>
        <td>${esc(e.title)}</td>
        <td>${esc(e.agent)}</td>
        <td>${esc(e.model || '-')}</td>
        ${cells}
        <td class="num"><strong>${avg == null ? '-' : avg.toFixed(2)}</strong></td>
        <td>${tech}</td>
        <td>${esc(r.note || '')}</td>
      </tr>`;
    }).join('');

    $('#scoreTable').innerHTML = `<thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody>`;
    $('#view-gallery').classList.add('hidden');
    $('#view-compare').classList.remove('hidden');
  }

  function backToGallery() {
    $('#view-compare').classList.add('hidden');
    $('#view-gallery').classList.remove('hidden');
  }

  // ---------- 导入 / 导出 ----------
  function exportRatings() {
    const payload = { version: 1, exportedAt: new Date().toISOString(), criteria: CRITERIA, ratings };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pelican-bike-ratings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function importRatings(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || typeof data !== 'object' || typeof data.ratings !== 'object') {
          throw new Error('不是本工具导出的评分文件');
        }
        ratings = data.ratings;
        saveRatings();
        render();
      } catch (err) {
        alert(`导入失败：${err.message}`);
      }
    };
    reader.readAsText(file);
  }

  // ---------- 初始化 ----------
  function init() {
    const prompt = window.PROMPT || '不同的智能体搭载不同的模型，用「鹈鹕骑车」这个提示词各画一张 SVG。';
    $('#promptLine').textContent = prompt;
    document.title = `${window.SITE_TITLE || '鹈鹕骑车'} · SVG 对比评分`;
    document.querySelector('.brand h1').textContent = window.SITE_TITLE || '鹈鹕骑车 · SVG 对比评分';

    $('#criteriaList').innerHTML = CRITERIA.map((c) => `<option>${esc(c.label)}</option>`).join('');

    [...new Set(entries.map((e) => e.agent))].sort()
      .forEach((a) => $('#filterAgent').insertAdjacentHTML('beforeend', `<option>${esc(a)}</option>`));
    [...new Set(entries.map((e) => e.model).filter(Boolean))].sort()
      .forEach((m) => $('#filterModel').insertAdjacentHTML('beforeend', `<option>${esc(m)}</option>`));

    $('#q').addEventListener('input', render);
    $('#filterAgent').addEventListener('change', render);
    $('#filterModel').addEventListener('change', render);
    $('#sortBy').addEventListener('change', render);
    $('#btnCompare').addEventListener('click', renderCompare);
    $('#btnBack').addEventListener('click', backToGallery);
    $('#btnExport').addEventListener('click', exportRatings);
    $('#btnReset').addEventListener('click', () => {
      if (!confirm('清空本机所有评分？建议先导出备份。')) return;
      ratings = {};
      saveRatings();
      render();
    });
    $('#fileImport').addEventListener('change', (ev) => {
      const f = ev.target.files?.[0];
      if (f) importRatings(f);
      ev.target.value = '';
    });
    $('#lightboxClose').addEventListener('click', closeLightbox);
    $('#lightbox').addEventListener('click', (ev) => {
      if (ev.target.id === 'lightbox' || ev.target.id === 'lightboxStage') closeLightbox();
    });
    $('#bgToggle').addEventListener('change', (ev) => {
      $('#lightboxStage').classList.toggle('dark', ev.target.checked);
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && lightboxEntry) closeLightbox();
    });

    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();