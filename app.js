/* TableForge demo — behaviour. Vanilla JS, no dependencies.
   Modes (query string):
     ?autoplay=1&video=1&d=6,16,16,16,16,16,12,6   guided film with eight scenes
     ?scene=k                                     jump statically to scene k (0–7)
     ?frame=1&step=n[&resolved=1][&cell=ID]       render only the product frame, full viewport
     ?static=1                                    all reveal animations settled (screenshots)
   Hash: #step-1 … #step-4. Keyboard: ← → switch steps. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const params = new URLSearchParams(location.search);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MODE = {
    autoplay: params.get('autoplay') === '1',
    video: params.get('video') === '1',
    frame: params.get('frame') === '1',
    scene: params.has('scene') ? parseInt(params.get('scene'), 10) : null,
    step: params.get('step'),
    static: params.get('static') === '1'
  };
  const INSTANT = MODE.frame || MODE.scene !== null || MODE.static || reduced;
  const timers = [];
  const later = (fn, ms) => { if (INSTANT) { fn(); return 0; } const id = setTimeout(fn, ms); timers.push(id); return id; };

  /* ---------- helpers ---------- */
  const CHIP = {
    S: '<span class="chip s">Specified</span>', C: '<span class="chip c">Convention</span>', O: '<span class="chip o">Open</span>',
    tS: '<span class="chip s">S</span>', tC: '<span class="chip c">C</span>', tO: '<span class="chip o">O</span>', tG: '<span class="chip gap">gap</span>'
  };
  const ICON = n => '<svg><use href="#i-' + n + '"/></svg>';
  function highlightR(code) {
    return code.replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/(cards::ard_[a-z_]+)/g, '<span class="fn">$1</span>')
      .replace(/\b(by|variables|statistic)\s=/g, '<span class="arg">$1</span> =');
  }

  /* ---------- Screen 1: study model ---------- */
  function renderDefinitions() {
    const tb = $('#def-table tbody');
    tb.innerHTML = TF.definitions.map((d, i) =>
      '<tr class="anim-row' + (d.status === 'O' ? ' hl' : '') + '" style="--i:' + i + '">' +
      '<td class="ttl">' + d.name + '</td><td>' + d.value + '</td><td class="q">' + d.sap + '</td>' +
      '<td><span class="chk ' + (d.ok ? 'ok' : 'bad') + '">' + ICON(d.ok ? 'check' : 'x') + d.check + '</span></td>' +
      '<td class="nowrap">' + CHIP[d.status] + (d.status === 'O' ? ' <span style="color:var(--ter)">→ step 2</span>' : '') + '</td></tr>').join('');
  }
  function revealDefinitions() {
    $$('#def-table .anim-row').forEach((r, i) => { r.classList.remove('in'); later(() => r.classList.add('in'), 80 + i * 55); });
  }

  /* ---------- Screen 2: specification ---------- */
  let resolved = false;
  function renderTables() {
    const tb = $('#tables-table tbody');
    tb.innerHTML = TF.tables.map(t => {
      const tags = t.tags.map(k => CHIP['t' + k]).join(' ');
      let status = t.status === 'ready' ? '<span class="chip ok">ready</span>' : t.status === 'gap' ? '<span class="chip gap">derivation gap</span>' : '<span class="chip o">decision needed</span>';
      if (t.extra) status += ' <span class="chip l">' + t.extra + '</span>';
      return '<tr' + (t.open ? ' class="hl" data-open="1"' : '') + ' data-table="' + t.id + '"><td class="mono">' + t.id + '</td><td>' + t.title + '</td><td class="num">' + (t.n == null ? '—' : t.n) + '</td><td class="tags">' + tags + '</td><td class="status">' + status + '</td></tr>';
    }).join('') + '<tr class="more"><td colspan="5">… ' + TF.tablesMore + ' more tables, all ready</td></tr>';
    const op = TF.openPoint;
    $('#op-sap').innerHTML = op.sap;
    $('#op-a').innerHTML = op.readingA;
    $('#op-b').innerHTML = op.readingB;
    $('#op-probe').innerHTML = op.probe;
    $('#op-why').innerHTML = op.why;
  }
  function resolveOpenPoint() {
    if (resolved) return; resolved = true;
    $('#op-card').classList.add('res');
    $('#op-card h2 .chip.o').outerHTML = '<span class="chip ok">' + ICON('check') + 'Decided</span>';
    $$('#tables-table tr[data-open]').forEach((tr, i) => {
      later(() => {
        tr.classList.add('res');
        tr.querySelector('.status').innerHTML = '<span class="chip ok">ready</span>';
        tr.querySelector('.tags').innerHTML = CHIP.tS + ' <span class="chip ok">A</span>';
        later(() => tr.classList.remove('hl', 'res'), 1600);
      }, 120 + i * 140);
    });
    $('#op-count').textContent = 'no decisions pending';
    $('#signoff-sum').innerHTML = 'Decided: reading A · 1 gap logged';
  }

  /* ---------- Screen 3: table and lineage ---------- */
  const cells = TF.demogCells();
  const cellById = {}; cells.forEach(c => { cellById[c.id] = c; });
  let currentCell = null;
  function renderDemog() {
    const head = '<tr><th style="width:34%"></th>' + TF.arms.map(a => '<th class="num">' + (a.key === 'tot' ? 'Total' : a.label.replace(' Dose', '<br>Dose')) + '<br>(N=' + a.n + ')</th>').join('') + '</tr>';
    $('#demog-table thead').innerHTML = head;
    let body = '', rows = 0;
    TF.demog.groups.forEach(g => {
      body += '<tr class="gh"><td colspan="5">' + g.label + '</td></tr>';
      g.rows.forEach(r => {
        rows++;
        const id0 = g.variable + '.' + (g.type === 'cont' ? r.stat : r.level) + '.';
        body += '<tr><td style="padding-left:22px">' + r.label + '</td>' + TF.arms.map((a, i) => {
          const c = cellById[id0 + i];
          return '<td class="num"><button class="cell" type="button" data-cell="' + c.id + '" aria-label="' + r.label + ', ' + a.label + '">' + c.value + '</button></td>';
        }).join('') + '</tr>';
      });
    });
    $('#demog-table tbody').innerHTML = body;
    const ncells = rows * 4;
    $('#demog-badges').innerHTML = [
      'structure = shell (' + rows + ' rows × 4 columns)', 'lineage ' + ncells + ' / ' + ncells + ' cells',
      'N 86 / 84 / 84 consistent with 14-1.01', 'percentages add to 100', 'stable over 3 runs'
    ].map(t => '<span class="badge">' + ICON('check') + t + '</span>').join('');
    $('#demog-footnote').innerHTML = 'Footnote (drafted by the LLM from the spec, approved): ' + TF.demog.footnote;
    $('#demog-table').addEventListener('click', e => {
      const b = e.target.closest('.cell'); if (b) selectCell(b.dataset.cell);
    });
  }
  function selectCell(id, immediate) {
    const c = cellById[id]; if (!c) return;
    currentCell = id;
    $$('#demog-table .cell.sel').forEach(b => b.classList.remove('sel'));
    const btn = $('#demog-table .cell[data-cell="' + CSS.escape(id) + '"]');
    if (btn) btn.classList.add('sel');
    const L = TF.lineage(c);
    const body = $('#lin-body');
    const fill = () => {
      $('#lin-id').textContent = 'ARD row ' + L.hash;
      $('#lin-value').textContent = L.value;
      $('#lin-where').innerHTML = '<b>' + L.rowLabel + '</b><br>' + L.armLabel + ' · N = ' + c.arm.n;
      body.innerHTML = '<div class="kv">' +
        '<b class="k">Data subset</b><span class="v">' + L.subset + '</span>' +
        '<b class="k">n</b><span class="v">' + L.n + '</span>' +
        '<b class="k">Spec node</b><span class="v"><code>' + L.node + '</code> · analysis set <code>AS_ITT</code> · method <code>' + L.method + '</code> · grouping <code>' + L.grouping + '</code></span>' +
        '<b class="k">Precision</b><span class="v">' + L.precision + ' <span class="chip c" style="margin-left:4px">Convention</span> <span style="color:var(--sec)">taken from the shell</span></span>' +
        '<b class="k">Code</b><span class="v"><pre class="pre">' + highlightR(L.code) + '</pre></span>' +
        '<b class="k">SAP</b><span class="v"><span class="q" style="color:var(--sec);font-style:italic">' + L.sap + '</span> <span class="chip g" style="margin-left:4px">illustrative</span></span>' +
        '<b class="k">Run</b><span class="v">' + L.run + ' · ARD row hash <code>' + L.hash + '</code> · identical in 3 of 3 runs</span>' +
        '</div>';
    };
    if (immediate || INSTANT) { fill(); return; }
    body.classList.add('swap');
    setTimeout(() => { fill(); body.classList.remove('swap'); }, 160);
  }

  /* ---------- Screen 4: change request ---------- */
  let chgTimers = [];
  const clearChg = () => { chgTimers.forEach(clearTimeout); chgTimers = []; };
  const chgLater = (fn, ms) => { if (INSTANT) { fn(); return; } chgTimers.push(setTimeout(fn, ms)); };
  function countUp(el, from, to, ms, fmt) {
    fmt = fmt || (v => String(v));
    if (INSTANT || ms <= 0) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    (function tick(now) {
      const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(from + (to - from) * e));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  function renderChange() {
    const C = TF.change;
    $('#impact-table tbody').innerHTML = C.impact.map((r, i) => {
      let pre = r.prespec;
      if (r.kind === 'posthoc') pre = '<span class="stamp">POST HOC</span> &nbsp;' + r.prespec;
      if (r.kind === 'sens') pre = '<span class="chip c" style="margin-right:4px">sensitivity</span> ' + r.prespec;
      return '<tr class="anim-row" style="--i:' + i + '"><td class="ttl">' + r.change + '</td><td>' + r.diff + '</td><td>' + pre + '</td><td>' + r.tables + '</td></tr>';
    }).join('');
    $('#ledger').innerHTML = C.ledger.map(l => '<div class="li"><div class="big' + (l.key === 'post' ? ' red' : '') + '" data-key="' + l.key + '">' + l.display + '</div><div class="lbl">' + l.label + '</div></div>').join('');
    $('#report').innerHTML = C.report.map((t, i) => '<li class="anim-row" style="--i:' + i + '">' + t + '</li>').join('');
  }
  function runChangeSequence() {
    clearChg();
    const C = TF.change, req = $('#req-text');
    const rows = $$('#impact-table .anim-row'), items = $$('#report .anim-row'), tail = $$('.row3 .anim-row');
    const big = k => $('#ledger .big[data-key="' + k + '"]');
    rows.forEach(r => r.classList.remove('in')); items.forEach(r => r.classList.remove('in')); tail.forEach(r => r.classList.remove('in'));
    $('#chg-subgroups').innerHTML = ''; $('#chg-computed').innerHTML = '';
    big('pre').textContent = '0'; big('post').textContent = '0 → 0'; big('hyp').textContent = '3 + 0'; big('sens').textContent = '0';
    if (INSTANT) {
      req.innerHTML = C.request;
      rows.forEach(r => r.classList.add('in')); items.forEach(r => r.classList.add('in')); tail.forEach(r => r.classList.add('in'));
      $('#chg-subgroups').innerHTML = C.subgroups; $('#chg-computed').innerHTML = C.computed;
      C.ledger.forEach(l => { big(l.key).textContent = l.display; });
      return;
    }
    req.innerHTML = '<span class="caret"></span>';
    const text = C.request; let i = 0; const cps = 34; /* characters per second */
    const typeTimer = setInterval(() => {
      i += 1;
      req.innerHTML = text.slice(0, i) + (i < text.length ? '<span class="caret"></span>' : '');
      if (i >= text.length) clearInterval(typeTimer);
    }, 1000 / cps);
    chgTimers.push(typeTimer);
    const tType = text.length * 1000 / cps + 300;
    rows.forEach((r, k) => chgLater(() => r.classList.add('in'), tType + k * 320));
    chgLater(() => { $('#chg-subgroups').innerHTML = C.subgroups; }, tType + 1000);
    chgLater(() => { $('#chg-computed').innerHTML = C.computed; }, tType + 1150);
    chgLater(() => {
      countUp(big('pre'), 0, 31, 900);
      countUp(big('post'), 0, 2, 900, v => '0 → ' + v);
      countUp(big('hyp'), 0, 2, 900, v => '3 + ' + v);
      countUp(big('sens'), 0, 1, 600);
    }, tType + 1150);
    items.forEach((r, k) => chgLater(() => r.classList.add('in'), tType + 1700 + k * 260));
    /* regeneration plan and draft release note follow the report */
    tail.forEach((r, k) => chgLater(() => r.classList.add('in'), tType + 2600 + k * 220));
  }
  let toastTimer = null;
  function toast(msg) {
    const t = $('#toast'); $('#toast-text').textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 4200);
  }
  function approveChange() {
    const b = $('#btn-approve-chg'); if (b.classList.contains('done')) return;
    b.classList.remove('human'); b.classList.add('done'); b.innerHTML = ICON('check') + 'Approved · 3 tables regenerated';
    $('#url-ver').textContent = '1.4';
    markDone(4);
    toast(TF.change.toast);
  }

  /* ---------- Steps ---------- */
  let current = 0;
  function markDone(n) { const s = $('.rail .step[data-step="' + n + '"]'); if (s) s.classList.add('done'); }
  function showStep(n, opts) {
    opts = opts || {};
    n = Math.max(1, Math.min(4, parseInt(n, 10) || 1));
    if (n === current && !opts.force) return;
    current = n;
    $$('.screen').forEach(s => s.classList.toggle('active', +s.dataset.step === n));
    $$('.rail .step').forEach(s => s.classList.toggle('active', +s.dataset.step === n));
    $('#stage').scrollTop = 0;
    if (!MODE.autoplay && !MODE.frame && MODE.scene === null) {
      const h = '#step-' + n;
      if (location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h);
    }
    if (n === 1) revealDefinitions();
    if (n === 3 && !currentCell) selectCell('AGE.mean_sd.0', true);
    if (n === 4) runChangeSequence();
  }
  function confirmStudy() { const b = $('#btn-confirm'); b.classList.remove('human'); b.classList.add('done'); b.innerHTML = ICON('check') + 'Study model confirmed'; markDone(1); later(() => showStep(2), 650); }
  function signOff() { markDone(2); later(() => showStep(3), 500); }
  function approvePackage() { markDone(3); later(() => showStep(4), 500); }

  /* ---------- Marketing sections generated from data ---------- */
  function renderHow() {
    $('#steps5').innerHTML = TF.steps.map((s, i) =>
      '<div class="scard reveal" style="--i:' + i + '"><div class="n">' + s.n + '</div><h3>' + s.title + '</h3>' +
      '<div class="row llm"><span class="who">LLM</span>' + s.llm + '</div>' +
      '<div class="row eng"><span class="who">Engine</span>' + s.eng + '</div>' +
      '<div class="cp' + (s.cp ? '' : ' none') + '"><span class="dia"></span>' + (s.cp || 'no checkpoint') + '</div></div>').join('');
  }
  function renderBench() {
    const B = TF.benchmark;
    $('#bench-sets').innerHTML = B.sets.map((s, i) =>
      '<div class="bcard reveal" style="--i:' + i + '"><div class="k">' + s.k + '</div><h3>' + s.name + '</h3><div class="size">' + s.size + '</div>' +
      '<p><b>Source.</b> ' + s.source + '</p><p><b>Ground truth.</b> ' + s.truth + '</p><p><b>Tests.</b> ' + s.tests + '</p></div>').join('');
    $('#bench-arms').innerHTML = '<div class="head"><span>Arm</span><span>Configuration</span><span>Model</span><span>Harness · what it isolates</span></div>' +
      B.arms.map(a => '<div class="arm' + (a.hero ? ' hero' : '') + '"><span class="k">' + a.k + '</span><span class="nm">' + a.name + '</span><span class="md">' + a.model + '</span><span class="how">' + a.how + '</span></div>').join('');
    $('#bench-primary').innerHTML = B.primary.replace('Table pass rate', '<b>Table pass rate</b>');
    $('#bench-analysis').textContent = B.analysis;
    $('#bench-secondary').innerHTML = B.secondary.map(m => '<span>' + m + '</span>').join('');
  }

  /* ---------- Reveal on scroll and count-up ---------- */
  function setupReveal() {
    /* In the guided tour the problem cards are revealed by the scene clock, not by scrolling */
    const els = $$('.reveal').filter(e => !(MODE.autoplay && e.hasAttribute('data-film-reveal')));
    if (INSTANT || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('in'); io.unobserve(en.target);
        const num = en.target.querySelector('[data-count]');
        if (num) countUp(num, 0, +num.dataset.count, 1100);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    els.forEach(e => io.observe(e));
  }

  /* ---------- Film modal ---------- */
  function setupFilm() {
    const dlg = $('#film'), vid = $('#film-video'), fb = $('#film-fallback');
    const open = e => {
      e.preventDefault();
      if (!vid.getAttribute('src')) {
        vid.setAttribute('poster', '../video/poster.png');
        vid.setAttribute('src', '../video/TableForge_demo_1080p.mp4');
        vid.addEventListener('error', () => { vid.hidden = true; fb.hidden = false; }, { once: true });
      }
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      vid.play && vid.play().catch(() => {});
    };
    $$('[data-film]').forEach(a => a.addEventListener('click', open));
    const close = () => { vid.pause && vid.pause(); dlg.close ? dlg.close() : dlg.removeAttribute('open'); };
    $('[data-film-close]').addEventListener('click', close);
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  }

  /* ---------- Ghost cursor for the film ---------- */
  const ghost = $('#ghost');
  function ghostTo(el) {
    const r = el.getBoundingClientRect();
    if (!ghost.classList.contains('on')) { ghost.style.left = (window.innerWidth / 2) + 'px'; ghost.style.top = (window.innerHeight / 2) + 'px'; }
    ghost.classList.add('on');
    requestAnimationFrame(() => { ghost.style.left = (r.left + r.width / 2) + 'px'; ghost.style.top = (r.top + r.height / 2) + 'px'; });
  }
  function ghostClick(el, fn) {
    if (!el) { fn && fn(); return; }
    el.scrollIntoView({ block: 'nearest' });
    ghostTo(el);
    setTimeout(() => { ghost.classList.add('click'); fn && fn(); setTimeout(() => ghost.classList.remove('click'), 420); }, 700);
  }
  const ghostOff = () => ghost.classList.remove('on');

  /* ---------- Frame fitting: 1600 x 1000 design canvas scaled to the viewport ---------- */
  const frame = $('#frame'), appEl = $('.app', frame);
  const CW = 1600, CH = 1000;
  function fitFrame() {
    const vw = window.innerWidth, vh = window.innerHeight;
    if (MODE.frame) {
      const k = Math.min(vw / CW, vh / CH);
      appEl.style.transform = 'translate(' + ((vw - CW * k) / 2) + 'px,' + ((vh - CH * k) / 2) + 'px) scale(' + k + ')';
      return;
    }
    const availW = Math.min(MODE.video ? 1600 : 1360, vw - 64);
    const availH = MODE.video ? vh - 44 - 40 : Math.max(420, vh - 56 - 44 - 40);
    const k = Math.max(0.45, Math.min(availW / CW, availH / CH));
    frame.style.setProperty('--k', k.toFixed(4));
  }
  window.addEventListener('resize', fitFrame);

  /* ---------- Scrolling ---------- */
  function scrollToEl(el, offset) { window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - (offset || 0)), behavior: INSTANT ? 'auto' : 'smooth' }); }
  function layoutTop(el) { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
  function scrollToFrame() {
    const top = layoutTop(frame); /* layout position, unaffected by the reveal transform */
    const target = top - Math.max(MODE.video ? 20 : 68, (window.innerHeight - frame.offsetHeight) / 2);
    window.scrollTo({ top: Math.max(0, target), behavior: INSTANT ? 'auto' : 'smooth' });
  }
  function glide(el, ms) {
    /* slow programmatic scroll from the top of a section to its bottom (film scene 6) */
    const start = window.pageYOffset;
    const top = el.getBoundingClientRect().top + start;
    const end = Math.max(top, top + el.offsetHeight - window.innerHeight + 40);
    const t0 = performance.now();
    (function tick(now) {
      const p = Math.min(1, (now - t0) / ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      window.scrollTo(0, start + (end - start) * e);
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  function showOverlay(id, noTransition) {
    const o = $('#' + id);
    if (noTransition) o.style.transition = 'none';
    o.classList.add('show'); o.setAttribute('aria-hidden', 'false');
    if (noTransition) requestAnimationFrame(() => { o.style.transition = ''; });
  }
  function hideOverlay(id) { const o = $('#' + id); o.classList.remove('show'); o.setAttribute('aria-hidden', 'true'); }

  /* ---------- Scenes ---------- */
  const cellBtn = id => $('#demog-table .cell[data-cell="' + CSS.escape(id) + '"]');
  const SCENES = [
    { start() { showOverlay('ov-title', true); }, end() { hideOverlay('ov-title'); } },
    { start(T) { scrollToEl($('#problem'), 0); const fr = $$('#problem [data-film-reveal]'); [0.2, 0.4, 0.6, 0.75].forEach((p, i) => { if (fr[i]) later(() => fr[i].classList.add('in'), T * p); }); } },
    { start(T) { scrollToFrame(); showStep(1, { force: true }); later(() => ghostClick($('#btn-confirm'), confirmStudy), T - 1200); } },
    { start(T) { scrollToFrame(); if (current !== 2) later(() => showStep(2), 300); later(() => ghostClick($('#btn-reading-a'), resolveOpenPoint), T * 0.72); }, end() { ghostOff(); } },
    { start(T) { scrollToFrame(); markDone(2); showStep(3); later(() => ghostClick(cellBtn('AGEGR1.>80.2'), () => selectCell('AGEGR1.>80.2')), T * 0.35); later(() => ghostClick(cellBtn('SEX.F.3'), () => selectCell('SEX.F.3')), T * 0.68); }, end() { ghostOff(); } },
    { start(T) { scrollToFrame(); markDone(3); showStep(4, { force: true }); later(() => ghostClick($('#btn-approve-chg'), approveChange), T - 1400); }, end() { ghostOff(); } },
    { start(T) { scrollToEl($('#benchmark'), 0); later(() => glide($('#benchmark'), Math.max(2000, T - 3500)), 1800); } },
    { start() { showOverlay('ov-end'); } }
  ];
  function runAutoplay() {
    const def = [6, 16, 16, 16, 16, 16, 12, 6];
    const d = (params.get('d') || '').split(',').map(Number);
    const durs = def.map((v, i) => (isFinite(d[i]) && d[i] > 0 ? d[i] : v));
    let t = 0;
    durs.forEach((sec, k) => {
      const ms = sec * 1000;
      const go = () => { if (k > 0 && SCENES[k - 1].end) SCENES[k - 1].end(); SCENES[k].start(ms); };
      if (k === 0) go(); else setTimeout(go, t);
      t += ms;
    });
  }
  function jumpScene(k) {
    document.documentElement.style.scrollBehavior = 'auto';
    if (k === 0) { showOverlay('ov-title', true); return; }
    if (k === 7) { showOverlay('ov-end', true); return; }
    if (k === 1) { scrollToEl($('#problem'), 0); return; }
    if (k === 6) { scrollToEl($('#benchmark'), 0); return; }
    scrollToFrame();
    showStep(k - 1, { force: true });
    if (k === 3 && params.get('resolved') === '1') resolveOpenPoint();
    if (k === 4 && params.get('cell')) selectCell(params.get('cell'), true);
  }

  /* ---------- Boot ---------- */
  renderDefinitions(); renderTables(); renderDemog(); renderChange(); renderHow(); renderBench();
  if (MODE.frame) document.body.classList.add('frame-mode');
  if (MODE.autoplay) document.documentElement.classList.add('autoplay');
  if (MODE.video) document.documentElement.classList.add('video');
  fitFrame();
  setupReveal(); setupFilm();
  $$('.rail .step').forEach(b => b.addEventListener('click', () => showStep(b.dataset.step)));
  $('#btn-confirm').addEventListener('click', confirmStudy);
  $('#btn-reading-a').addEventListener('click', resolveOpenPoint);
  $('#btn-signoff').addEventListener('click', signOff);
  $('#btn-approve-pkg').addEventListener('click', approvePackage);
  $('#btn-approve-chg').addEventListener('click', approveChange);
  window.addEventListener('hashchange', () => { const m = location.hash.match(/step-(\d)/); if (m) showStep(m[1]); });
  document.addEventListener('keydown', e => {
    if (MODE.autoplay || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      showStep(current + (e.key === 'ArrowRight' ? 1 : -1));
      const r = frame.getBoundingClientRect();
      if (r.bottom < 200 || r.top > window.innerHeight - 200) scrollToFrame();
    }
  });

  const hashStep = (location.hash.match(/step-(\d)/) || [])[1];
  if (MODE.frame) {
    showStep(MODE.step || hashStep || 1, { force: true });
    if (params.get('resolved') === '1') resolveOpenPoint();
    if (params.get('cell')) selectCell(params.get('cell'), true);
    if (params.get('approved') === '1') approveChange();
  } else if (MODE.autoplay) {
    showStep(1, { force: true });
    runAutoplay();
  } else if (MODE.scene !== null) {
    showStep(1, { force: true });
    jumpScene(MODE.scene);
  } else {
    showStep(hashStep || 1, { force: true });
    if (hashStep) setTimeout(() => scrollToFrame(), 50);
  }
})();
