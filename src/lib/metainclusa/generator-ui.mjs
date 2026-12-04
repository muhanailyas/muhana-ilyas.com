// MetaInclusa Forest Plot Generator: user interface.
// mountGenerator(root, { dataset, type, compact }) builds the whole tool inside `root`.
import * as E from './engine.mjs';
import * as P from './plots.mjs';
import { DATASETS, DATA_BASE, HEADERS, OPTIONAL } from './datasets.mjs';

const h = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SYN = {
  studi: ['studi', 'study', 'studlab', 'author', 'penulis'],
  subgrup: ['subgrup', 'subgroup', 'kelompok', 'grup', 'group'],
  tahun: ['tahun', 'year'],
  moderator: ['moderator', 'kovariat', 'covariate', 'x'],
};

/* ---------------- parsing pasted / uploaded tables ---------------- */
export function parseTable(text, type) {
  const lines = String(text).replace(/\r/g, '').split('\n').filter((l) => l.trim() !== '');
  if (!lines.length) return { rows: [], errors: ['Belum ada data.'] };
  const delim = lines[0].includes('\t') ? '\t' : (lines[0].split(';').length > lines[0].split(',').length ? ';' : ',');
  const commaDecimal = delim !== ',' && /\d,\d/.test(text);
  const cells = lines.map((l) => l.split(delim).map((c) => c.trim().replace(/^"|"$/g, '')));
  const toNum = (v) => {
    if (v == null) return NaN;
    let s = String(v).trim();
    if (s === '' || /^(na|n\/a|-|–)$/i.test(s)) return NaN;
    if (commaDecimal) s = s.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
    return Number(s);
  };
  const need = HEADERS[type].length;
  const first = cells[0];
  const hasHeader = first.slice(1, need).some((c) => Number.isNaN(toNum(c)));
  let header = hasHeader ? first.map((c) => c.toLowerCase()) : null;
  const body = hasHeader ? cells.slice(1) : cells;
  const find = (key) => (header ? header.findIndex((c) => SYN[key].includes(c)) : -1);
  const iStudi = header ? Math.max(0, find('studi')) : 0;
  // required numeric columns: positional after the study column (or by exact header names)
  let req = HEADERS[type].slice(1).map((name, k) => (header ? header.indexOf(name) : -1));
  if (req.some((i) => i < 0)) req = HEADERS[type].slice(1).map((_, k) => iStudi + 1 + k);
  const opt = Object.fromEntries(OPTIONAL.map((k) => [k, find(k)]));
  if (!header) { OPTIONAL.forEach((k) => (opt[k] = -1)); }
  const rows = [], errors = [];
  body.forEach((r, j) => {
    if (r.every((c) => c === '')) return;
    const values = req.map((i) => toNum(r[i]));
    const row = { studi: r[iStudi] || `Studi ${j + 1}`, values };
    if (opt.subgrup >= 0 && r[opt.subgrup]) row.subgrup = r[opt.subgrup];
    if (opt.tahun >= 0) { const t = toNum(r[opt.tahun]); if (!Number.isNaN(t)) row.tahun = t; }
    if (opt.moderator >= 0) { const m = toNum(r[opt.moderator]); if (!Number.isNaN(m)) row.moderator = m; }
    if (row.tahun == null) { const m = /(19|20)\d{2}/.exec(row.studi); if (m) row.tahun = +m[0]; }
    const bad = values.map((v, k) => (Number.isNaN(v) ? HEADERS[type][k + 1] : null)).filter(Boolean);
    if (bad.length) errors.push(`Baris ${j + 1} (${row.studi}): kolom ${bad.join(', ')} kosong atau bukan angka.`);
    rows.push(row);
  });
  return { rows, errors, hasHeader, delim, commaDecimal };
}

/* R code that switches meta's figure labels to Indonesian (tested with meta 9.0-0) */
export const MI_VERSION = '1.0';
export const R_LABEL_ID = 'settings.meta(text.common = "Model efek tetap", text.random = "Model efek acak",\n              text.predict = "Interval prediksi", text.w.common = "tetap", text.w.random = "acak",\n              hetlab = "Heterogenitas: ", label.events = "Kejadian", label.mean = "Rerata",\n              test.subgroup = "Uji perbedaan subgrup")';

/* ---------------- default settings ---------------- */
const DEFAULTS = { type: 'bin', measure: 'OR', method: 'REML', model: 'random', hk: false, pi: true, piMethod: 'V', mh: false, mhExact: true, sort: 'input', digits: 2, dec: '.', percent: false, fontSize: 12, title: '', labelE: '', labelC: '', lang: 'en', labelLeft: '', labelRight: '', xlab: '', xmin: '', xmax: '', colSquare: '#032f3c', colDiamond: '#032f3c', colPI: '#ca3737', subgroups: true };

export function mountGenerator(root, cfg = {}) {
  const st = { ...DEFAULTS, ...(cfg.settings || {}) };
  if (cfg.type) st.type = cfg.type;
  if (cfg.measure) st.measure = cfg.measure;
  let res = null;
  const uid = 'mn' + Math.random().toString(36).slice(2, 7);
  const typeOpts = Object.entries(E.TYPES).map(([k, v]) => `<option value="${k}">${h(v.label)}</option>`).join('');
  const dsOpts = Object.entries(DATASETS).map(([k, v]) => `<option value="${k}">${h(v.label)}</option>`).join('');
  root.innerHTML = `
  <div class="mn-gen${cfg.compact ? ' mn-compact' : ''}">
    <div class="mn-gen-grid">
      <section class="mn-panel" aria-label="Data">
        <h3 class="mn-h">1. Data</h3>
        <label class="mn-field">Jenis data<select data-k="type">${typeOpts}</select></label>
        <label class="mn-field">Ukuran efek<select data-k="measure"></select></label>
        <div class="mn-toolbar">
          <label class="mn-field mn-grow">Muat contoh dari paper<select data-act="example"><option value="">Pilih contoh…</option>${dsOpts}</select></label>
        </div>
        <label class="mn-field">Tempel tabel dari Excel / Google Sheets (baris pertama = judul kolom)
          <textarea data-k="data" rows="9" spellcheck="false"></textarea></label>
        <p class="mn-hint" data-out="colhint"></p>
        <div class="mn-toolbar">
          <label class="textbtn mn-file">Unggah CSV<input type="file" accept=".csv,.txt,.tsv" data-act="upload" hidden></label>
          <button type="button" class="textbtn" data-act="template">Unduh template</button>
          <button type="button" class="textbtn" data-act="clear">Kosongkan</button>
        </div>
        <div data-out="parse" class="mn-parse"></div>
      </section>
      <section class="mn-panel" aria-label="Pengaturan">
        <h3 class="mn-h">2. Pengaturan</h3>
        <div class="mn-two">
          <label class="mn-field">Model<select data-k="model"><option value="random">Efek acak (random)</option><option value="common">Efek tetap (common)</option><option value="both">Keduanya</option></select></label>
          <label class="mn-field">Penaksir τ²<select data-k="method"><option value="REML">REML (disarankan)</option><option value="DL">DerSimonian-Laird</option><option value="PM">Paule-Mandel</option></select></label>
          <label class="mn-field">CI efek acak<select data-k="hk"><option value="false">Wald (z)</option><option value="true">Hartung-Knapp (t)</option></select></label>
          <label class="mn-field">Interval prediksi<select data-k="piMethod"><option value="V">t, df = k−1 (Veroniki 2019; bawaan meta ≥ 8)</option><option value="HTS">t, df = k−2 (Higgins 2009; meta &lt; 8)</option><option value="none">Tidak ditampilkan</option></select></label>
          <label class="mn-field mn-bin">Efek tetap biner<select data-k="mh"><option value="false">Inverse variance</option><option value="true">Mantel-Haenszel</option></select></label>
          <label class="mn-field mn-bin">Sel nol pada MH<select data-k="mhExact"><option value="true">Tanpa koreksi (meta ≥ 9)</option><option value="false">Koreksi 0,5 (RevMan, meta &lt; 9)</option></select></label>
          <label class="mn-field">Urutan studi<select data-k="sort"><option value="input">Sesuai input</option><option value="year">Tahun</option><option value="effect">Besar efek</option><option value="weight">Bobot</option></select></label>
          <label class="mn-field">Bahasa label gambar<select data-k="lang"><option value="en">English (untuk jurnal)</option><option value="id">Indonesia (skripsi, presentasi)</option></select></label>
          <label class="mn-field">Desimal<select data-k="dec"><option value=".">Titik (jurnal internasional)</option><option value=",">Koma (Bahasa Indonesia)</option></select></label>
          <label class="mn-field">Angka di belakang koma<input type="number" min="1" max="4" data-k="digits"></label>
          <label class="mn-field">Ukuran huruf<input type="number" min="9" max="18" data-k="fontSize"></label>
        </div>
        <details class="mn-more"><summary>Label, sumbu dan warna</summary>
          <div class="mn-two">
            <label class="mn-field">Judul gambar<input type="text" data-k="title"></label>
            <label class="mn-field">Label sumbu X<input type="text" data-k="xlab"></label>
            <label class="mn-field mn-two-arm">Nama kelompok 1<input type="text" data-k="labelE"></label>
            <label class="mn-field mn-two-arm">Nama kelompok 2<input type="text" data-k="labelC"></label>
            <label class="mn-field">Label kiri (mis. Mendukung intervensi)<input type="text" data-k="labelLeft"></label>
            <label class="mn-field">Label kanan<input type="text" data-k="labelRight"></label>
            <label class="mn-field">Batas X minimum<input type="text" data-k="xmin" placeholder="otomatis"></label>
            <label class="mn-field">Batas X maksimum<input type="text" data-k="xmax" placeholder="otomatis"></label>
            <label class="mn-field">Warna kotak studi<input type="color" data-k="colSquare"></label>
            <label class="mn-field">Warna diamond<input type="color" data-k="colDiamond"></label>
            <label class="mn-field">Warna interval prediksi<input type="color" data-k="colPI"></label>
            <label class="mn-field mn-prop">Proporsi sebagai persen<select data-k="percent"><option value="false">Tidak (0–1)</option><option value="true">Ya (0–100)</option></select></label>
            <label class="mn-field">Tampilkan subgrup<select data-k="subgroups"><option value="true">Ya, bila ada kolom subgrup</option><option value="false">Tidak</option></select></label>
          </div>
        </details>
      </section>
    </div>
    <div class="mn-out" data-out="results" aria-live="polite"></div>
  </div>`;
  const $ = (sel) => root.querySelector(sel);
  const $$ = (sel) => [...root.querySelectorAll(sel)];
  const field = (k) => root.querySelector(`[data-k="${k}"]`);

  function syncControls() {
    const T = E.TYPES[st.type];
    field('type').value = st.type;
    field('measure').innerHTML = T.measures.map((m) => `<option value="${m}">${h(E.MEASURES[m].label)}</option>`).join('');
    if (!T.measures.includes(st.measure)) st.measure = T.measures[0];
    field('measure').value = st.measure;
    for (const k of ['lang', 'model', 'method', 'sort', 'dec', 'digits', 'fontSize', 'title', 'xlab', 'labelE', 'labelC', 'labelLeft', 'labelRight', 'xmin', 'xmax', 'colSquare', 'colDiamond', 'colPI']) if (field(k)) field(k).value = st[k];
    field('hk').value = String(st.hk); field('mh').value = String(st.mh); field('mhExact').value = String(st.mhExact);
    field('piMethod').value = st.pi ? st.piMethod : 'none'; field('percent').value = String(st.percent); field('subgroups').value = String(st.subgroups);
    $$('.mn-bin').forEach((e) => (e.hidden = st.type !== 'bin'));
    $$('.mn-two-arm').forEach((e) => (e.hidden = !(st.type === 'bin' || st.type === 'cont')));
    $$('.mn-prop').forEach((e) => (e.hidden = st.type !== 'prop'));
    $('[data-out="colhint"]').innerHTML = `Kolom wajib: <code>${HEADERS[st.type].join('</code>, <code>')}</code>. Opsional: <code>subgrup</code>, <code>tahun</code>, <code>moderator</code> (angka, untuk meta-regresi). Desimal koma dari Excel Indonesia otomatis dikenali.`;
  }
  function readControls(e) {
    const k = e.target.dataset.k; if (!k) return;
    let v = e.target.value;
    if (['digits', 'fontSize'].includes(k)) v = +v;
    if (['hk', 'mh', 'mhExact', 'percent', 'subgroups'].includes(k)) v = v === 'true';
    if (k === 'piMethod') { st.pi = v !== 'none'; if (v !== 'none') st.piMethod = v; }
    else st[k] = v;
    if (k === 'lang') switchLang(v);
    if (k === 'type') { st.measure = E.TYPES[v].measures[0]; field('data').value = templateText(v); syncControls(); }
    if (k === 'mh' && v && st.model === 'random') { st.model = 'both'; field('model').value = 'both'; }
  }
  // Figure language: swap example labels (and the decimal mark) that the user has not edited
  let curDs = null;
  const TEXT_KEYS = ['labelE', 'labelC', 'labelLeft', 'labelRight', 'xlab', 'title'];
  function switchLang(lang) {
    const other = lang === 'id' ? 'en' : 'id';
    const ds = curDs && DATASETS[curDs] ? DATASETS[curDs].settings || {} : {};
    for (const k of TEXT_KEYS) { const v = ds[k]; if (v && typeof v === 'object' && st[k] === v[other]) st[k] = v[lang]; }
    st.dec = lang === 'id' ? ',' : '.';
    syncControls();
  }
  const localize = (settings, lang) => Object.fromEntries(Object.entries(settings || {}).map(([k, v]) => [k, v && typeof v === 'object' ? v[lang] : v]));
  const TX = () => P.figText({ lang: st.lang });
  const templateText = (type) => {
    const ex = {
      prop: [['Studi A 2019', 12, 40], ['Studi B 2020', 30, 110], ['Studi C 2022', 8, 25]],
      mean: [['Studi A 2019', 32.1, 8.4, 40], ['Studi B 2020', 29.5, 9.1, 110], ['Studi C 2022', 35.0, 7.7, 25]],
      bin: [['Studi A 2019', 10, 50, 18, 50], ['Studi B 2020', 7, 40, 9, 42], ['Studi C 2022', 15, 120, 25, 118]],
      cont: [['Studi A 2019', 12.5, 3.1, 30, 14.2, 3.4, 31], ['Studi B 2020', 11.8, 2.9, 45, 13.9, 3.0, 44], ['Studi C 2022', 13.0, 4.2, 60, 13.6, 4.0, 58]],
      gen: [['Studi A 2019', 1.45, 1.10, 1.91], ['Studi B 2020', 1.20, 0.85, 1.69], ['Studi C 2022', 1.80, 1.20, 2.70]],
      cor: [['Studi A 2019', 0.32, 80], ['Studi B 2020', 0.45, 120], ['Studi C 2022', 0.21, 60]],
    }[type];
    return [HEADERS[type].join('\t'), ...ex.map((r) => r.join('\t'))].join('\n');
  };

  async function loadExample(key) {
    const d = DATASETS[key]; if (!d) return;
    const txt = await fetch(DATA_BASE + d.file).then((r) => r.text());
    const [hd, ...lines] = txt.trim().split(/\r?\n/);
    const H = hd.split(',');
    let recs = lines.map((l) => Object.fromEntries(l.split(',').map((v, i) => [H[i], v])));
    if (d.filter) recs = recs.filter((r) => r[d.filter[0]] === d.filter[1]);
    const head = [...HEADERS[d.type]];
    const opt = [];
    if (d.map.subgrup) opt.push(['subgrup', d.map.subgrup]);
    if (d.map.tahun) opt.push(['tahun', d.map.tahun]);
    if (d.map.moderator && d.map.moderator !== d.map.tahun) opt.push(['moderator', d.map.moderator]);
    const out = [[...head, ...opt.map((o) => o[0])].join('\t')];
    recs.forEach((r) => {
      let vals;
      if (d.map.fromLog) { const [l, s] = d.map.fromLog.map((c) => +r[c]); vals = [Math.exp(l), Math.exp(l - 1.959964 * s), Math.exp(l + 1.959964 * s)].map((x) => +x.toFixed(4)); }
      else vals = d.map.values.map((c) => r[c]);
      out.push([r[d.map.studi], ...vals, ...opt.map((o) => r[o[1]])].join('\t'));
    });
    curDs = key;
    Object.assign(st, DEFAULTS, { lang: st.lang, dec: st.dec, type: d.type, measure: d.measure, method: d.method }, localize(d.settings, st.lang));
    field('data').value = out.join('\n');
    syncControls();
    if (d.map.moderator) st.modKey = 'mod';
    run();
    const src = $('[data-out="parse"]');
    if (src) src.insertAdjacentHTML('afterbegin', `<p class="mn-src">Sumber data: ${h(d.source)}</p>`);
  }

  function run() {
    const parsed = parseTable(field('data').value, st.type);
    const box = $('[data-out="parse"]');
    box.innerHTML = parsed.errors.length ? `<ul class="mn-err">${parsed.errors.slice(0, 6).map((e) => `<li>${h(e)}</li>`).join('')}</ul>` : `<p class="mn-ok">${parsed.rows.length} studi terbaca${parsed.commaDecimal ? ' (desimal koma)' : ''}.</p>`;
    const out = $('[data-out="results"]');
    if (parsed.rows.length < 2) { out.innerHTML = '<p class="meta">Masukkan minimal dua studi untuk melihat hasil.</p>'; return; }
    const opts = { method: st.method, hk: st.hk, piMethod: st.piMethod, mh: st.mh && st.type === 'bin', mhExact: st.mhExact, level: 0.95 };
    try { res = E.analyze(st.type, st.measure, parsed.rows, opts); }
    catch (e) { out.innerHTML = `<p class="mn-err">${h(e.message)}</p>`; return; }
    if (!st.pi) res.pi = null;
    renderResults();
  }

  const plotOpts = () => ({
    digits: st.digits, dec: st.dec, fontSize: st.fontSize, title: st.title, xlab: st.xlab, labelLeft: st.labelLeft, labelRight: st.labelRight,
    labelE: st.labelE, labelC: st.labelC, xmin: st.xmin === '' ? undefined : +String(st.xmin).replace(',', '.'), xmax: st.xmax === '' ? undefined : +String(st.xmax).replace(',', '.'),
    colSquare: st.colSquare, colDiamond: st.colDiamond, colPI: st.colPI, sort: st.sort, percent: st.percent, subgroups: st.subgroups,
    lang: st.lang, showCommon: st.model !== 'random', showRandom: st.model !== 'common', showPI: st.pi,
  });

  const single = () => st.type === 'prop' || st.type === 'mean';
  const B = (x) => E.MEASURES[st.measure].back(x);
  const scl = () => (st.type === 'prop' && st.percent ? 100 : 1);
  const f = (x, d = st.digits) => E.fmt(x * scl(), d, st.dec);
  const ci = (r) => `${f(B(r.est))} [${f(B(r.lo))}; ${f(B(r.hi))}]`;
  const pv = (p) => (p < 0.0001 ? '< 0.0001' : E.fmtP(p, st.dec));

  function renderResults() {
    const out = $('[data-out="results"]');
    const main = st.model === 'common' ? 'common' : 'random';
    const r = res[main];
    const M = E.MEASURES[st.measure];
    const tabs = [['forest', 'Forest plot'], ['tabel', 'Hasil lengkap'], ['bias', 'Funnel & bias publikasi'], ['loo', 'Leave-one-out'], ['kum', 'Kumulatif'], ['baujat', 'Baujat'], ['metareg', 'Meta-regresi'], ['laporan', 'Teks laporan'], ['kode', 'Kode R']];
    out.innerHTML = `
      <h3 class="mn-h">3. Hasil</h3>
      <div class="mn-cards">
        <div class="mn-card"><span>${main === 'random' ? 'Efek acak' : 'Efek tetap'} (${h(M.name)})</span><strong>${f(B(r.est))}</strong><em>95% CI ${f(B(r.lo))} sampai ${f(B(r.hi))}</em></div>
        ${single() ? '' : `<div class="mn-card"><span>Nilai p</span><strong>${pv(r.p)}</strong><em>${r.hk ? `t(${r.df})` : 'z'} = ${E.fmt(r.stat, 2, st.dec)}</em></div>`}
        <div class="mn-card"><span>Heterogenitas I²</span><strong>${E.fmt(100 * res.I2, 1, st.dec)}%</strong><em>${Number.isFinite(res.I2ci[0]) ? `95% CI ${E.fmt(100 * res.I2ci[0], 1, st.dec)}–${E.fmt(100 * res.I2ci[1], 1, st.dec)}%` : 'CI butuh ≥ 3 studi'}</em></div>
        <div class="mn-card"><span>τ² (τ)</span><strong>${E.fmt(res.tau2, 4, st.dec)}</strong><em>τ = ${E.fmt(res.tau, 4, st.dec)}</em></div>
        ${res.pi ? `<div class="mn-card"><span>Interval prediksi 95%</span><strong>${f(B(res.pi.lo))} – ${f(B(res.pi.hi))}</strong><em>df = ${res.pi.df}</em></div>` : ''}
        <div class="mn-card"><span>Studi (partisipan)</span><strong>k = ${res.k}</strong><em>N = ${res.N.toLocaleString('id-ID')}</em></div>
      </div>
      ${res.k < 5 && main === 'random' ? '<p class="mn-note">Catatan: dengan studi yang sedikit (&lt; 5), estimasi τ² tidak stabil. Pertimbangkan Hartung-Knapp dan laporkan interval prediksi dengan hati-hati.</p>' : ''}
      <div class="mn-tabs" role="tablist">${tabs.map(([k, l], i) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${i === 0}">${l}</button>`).join('')}</div>
      <div class="mn-tabpanel" data-panel></div>`;
    out.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { out.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === b))); showTab(b.dataset.tab); }));
    showTab('forest');
  }

  function figure(svg, name) {
    return `<div class="mn-fig">${svg}</div><p class="mn-dl"><button type="button" class="textbtn" data-svg="${name}">Unduh SVG</button> <button type="button" class="textbtn" data-png="${name}">Unduh PNG (resolusi tinggi)</button></p>`;
  }
  function bindDownloads(panel, svgs) {
    panel.querySelectorAll('[data-svg]').forEach((b) => b.addEventListener('click', () => P.downloadSVG(svgs[b.dataset.svg], `${b.dataset.svg}.svg`)));
    panel.querySelectorAll('[data-png]').forEach((b) => b.addEventListener('click', () => P.downloadPNG(svgs[b.dataset.png], `${b.dataset.png}.png`, 4)));
  }

  function showTab(tab) {
    const panel = $('[data-panel]');
    const svgs = {};
    const o = plotOpts();
    const pooled = st.model === 'common' ? 'common' : 'random';
    try {
      if (tab === 'forest') {
        svgs['forest-plot'] = P.forestSVG(res, o);
        panel.innerHTML = figure(svgs['forest-plot'], 'forest-plot') + `<p class="mn-hint">Kotak = estimasi tiap studi (ukuran sesuai bobot); garis = 95% CI; diamond = estimasi gabungan; batang merah = interval prediksi 95%. ${res.subgroups ? 'Studi dikelompokkan menurut kolom subgrup.' : ''}</p>`;
      }
      if (tab === 'tabel') panel.innerHTML = tableHTML();
      if (tab === 'bias') {
        const k = res.k;
        const eg = E.egger(res), bg = E.begg(res), tf = E.trimfill(res);
        const showTF = !!tf && tf.k0 > 0;
        svgs['funnel-plot'] = P.funnelSVG(res, { trimfill: showTF ? tf : null, contour: E.MEASURES[st.measure].null != null, xlab: st.xlab || undefined, lang: st.lang });
        panel.innerHTML = (k < 10 ? '<p class="mn-note">Hanya ' + k + ' studi. Uji asimetri funnel (Egger, Begg) direkomendasikan bila ≥ 10 studi (Cochrane Handbook bab 13); tafsirkan dengan sangat hati-hati.</p>' : '') +
          figure(svgs['funnel-plot'], 'funnel-plot') +
          `<table class="mn-table"><tbody>
            ${eg ? `<tr><th>Uji Egger (regresi)</th><td>intersep (bias) = ${E.fmt(eg.bias, 3, st.dec)} (SE ${E.fmt(eg.se, 3, st.dec)}); t(${eg.df}) = ${E.fmt(eg.t, 2, st.dec)}; p = ${pv(eg.p)}</td></tr>` : ''}
            ${bg ? `<tr><th>Uji Begg (korelasi rank)</th><td>Kendall τ = ${E.fmt(bg.tau, 3, st.dec)}; z = ${E.fmt(bg.z, 2, st.dec)}; p = ${pv(bg.p)}</td></tr>` : ''}
            ${tf ? `<tr><th>Trim-and-fill (L0)</th><td>${tf.k0} studi diperkirakan "hilang" di sisi ${tf.side}. Estimasi terkoreksi (${pooled === 'random' ? 'efek acak' : 'efek tetap'}): ${ci(tf.adjusted[pooled])}</td></tr>` : ''}
          </tbody></table>`;
      }
      if (tab === 'loo') {
        const loo = E.leaveOneOut(res, pooled);
        const items = loo.map((l) => ({ label: `${TX().without} ${l.omitted}`, est: l.est, lo: l.lo, hi: l.hi, extra: [E.fmt(res.measure && single() ? NaN : l.p, 3, st.dec).replace('–', ''), E.fmt(100 * l.I2, 1, st.dec) + '%', E.fmt(l.tau2, 4, st.dec)] }));
        svgs['leave-one-out'] = P.miniForestSVG(items, res, { heads: [single() ? '' : 'p', 'I²', 'τ²'], digits: st.digits, dec: st.dec, lang: st.lang, pooled: { label: TX().allStudies, est: res[pooled].est, lo: res[pooled].lo, hi: res[pooled].hi, extra: [single() ? '' : E.fmtP(res[pooled].p, st.dec), E.fmt(100 * res.I2, 1, st.dec) + '%', E.fmt(res.tau2, 4, st.dec)] } });
        const ests = loo.map((l) => B(l.est));
        panel.innerHTML = figure(svgs['leave-one-out'], 'leave-one-out') + `<p class="mn-hint">Saat satu studi dikeluarkan, estimasi gabungan berkisar ${f(Math.min(...ests))} sampai ${f(Math.max(...ests))}. Jika kesimpulan (arah dan kemaknaan) tidak berubah, hasil dinilai <em>robust</em>.</p>`;
      }
      if (tab === 'kum') {
        const hasYear = res.included.every((s) => s.year != null);
        const cum = E.cumulative(res, pooled, hasYear ? 'year' : 'input');
        svgs['kumulatif'] = P.miniForestSVG(cum.map((c) => ({ label: `+ ${c.added} (k=${c.k})`, est: c.est, lo: c.lo, hi: c.hi, extra: [E.fmt(100 * c.I2, 1, st.dec) + '%'] })), res, { heads: ['I²'], digits: st.digits, dec: st.dec, lang: st.lang, labelHead: `${TX().added} (${hasYear ? TX().byYear : TX().byInput})` });
        panel.innerHTML = figure(svgs['kumulatif'], 'kumulatif') + (hasYear ? '' : '<p class="mn-hint">Tambahkan kolom <code>tahun</code> (atau tulis tahun di nama studi) untuk mengurutkan menurut tahun terbit.</p>');
      }
      if (tab === 'baujat') {
        svgs['baujat'] = P.baujatSVG(E.baujat(res), { lang: st.lang });
        panel.innerHTML = figure(svgs['baujat'], 'baujat') + '<p class="mn-hint">Studi di kanan atas menyumbang heterogenitas besar sekaligus mengubah hasil gabungan: periksa ulang data dan karakteristiknya.</p>';
      }
      if (tab === 'metareg') {
        const has = res.included.filter((s) => Number.isFinite(s.mod)).length >= 3, hasY = res.included.filter((s) => Number.isFinite(s.year)).length >= 3;
        if (!has && !hasY) { panel.innerHTML = '<p class="mn-note">Tambahkan kolom <code>moderator</code> (angka, misalnya rerata usia) atau <code>tahun</code> untuk meta-regresi. Minimal 3 studi; idealnya ≥ 10 studi per kovariat.</p>'; return; }
        const key = has ? 'mod' : 'year';
        const mr = E.metareg(res, key);
        svgs['bubble-plot'] = P.bubbleSVG(mr, res, { xlab: key === 'year' ? TX().year : TX().moderator, ylab: P.measureName(E.MEASURES[st.measure], { lang: st.lang }), lang: st.lang });
        const c = mr.coef;
        panel.innerHTML = (mr.k < 10 ? `<p class="mn-note">Hanya ${mr.k} studi: meta-regresi berisiko menemukan hubungan palsu. Laporkan sebagai eksploratif.</p>` : '') + figure(svgs['bubble-plot'], 'bubble-plot') +
          `<table class="mn-table"><thead><tr><th></th><th>Koefisien</th><th>SE</th><th>${mr.df ? 't' : 'z'}</th><th>p</th><th>95% CI</th></tr></thead><tbody>
          ${['Intersep', key === 'year' ? 'Tahun' : 'Moderator'].map((n, i) => `<tr><th>${n}</th><td>${E.fmt(c[i].est, 4, st.dec)}</td><td>${E.fmt(c[i].se, 4, st.dec)}</td><td>${E.fmt(c[i].stat, 2, st.dec)}</td><td>${pv(c[i].p)}</td><td>${E.fmt(c[i].lo, 4, st.dec)} sampai ${E.fmt(c[i].hi, 4, st.dec)}</td></tr>`).join('')}
          </tbody></table>
          <p class="mn-hint">τ² residual = ${E.fmt(mr.tau2, 4, st.dec)}; I² residual = ${E.fmt(100 * mr.I2res, 1, st.dec)}%; R² (heterogenitas yang dijelaskan) = ${E.fmt(100 * mr.R2, 1, st.dec)}%; Q residual = ${E.fmt(mr.QE, 2, st.dec)} (df = ${mr.dfE}, p = ${pv(mr.pQE)}). Koefisien pada skala analisis${E.MEASURES[st.measure].ratio ? ' (log)' : st.measure === 'PLOGIT' ? ' (logit)' : ''}.</p>`;
      }
      if (tab === 'laporan') panel.innerHTML = reportHTML();
      if (tab === 'kode') panel.innerHTML = `<p class="mn-hint">Salin kode ini ke RStudio untuk mereproduksi analisis dengan paket <code>meta</code> (versi 9). Hasil generator diuji terhadap R; perbedaan kecil di desimal ke-4 mungkin terjadi pada Paule-Mandel.</p><pre class="mn-code"><code>${h(rCode())}</code></pre><p><button type="button" class="textbtn" data-copy>Salin kode</button></p>`;
    } catch (e) { panel.innerHTML = `<p class="mn-err">Tidak dapat dihitung: ${h(e.message)}</p>`; }
    bindDownloads(panel, svgs);
    panel.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => { navigator.clipboard?.writeText(panel.querySelector('code, .mn-report-text')?.innerText || ''); b.textContent = 'Tersalin ✓'; }));
  }

  function tableHTML() {
    const two = st.type === 'bin' || st.type === 'cont';
    const rows = res.studies.map((s) => `<tr${s.excluded ? ' class="mn-excl"' : ''}><td>${h(s.label)}</td><td>${s.n ?? ''}</td><td>${s.excluded ? '–' : f(s.disp.est)}</td><td>${s.excluded ? h(s.note) : `${f(s.disp.lo)}; ${f(s.disp.hi)}`}</td><td>${s.excluded ? '' : E.fmt(s.wCommon, 1, st.dec) + '%'}</td><td>${s.excluded ? '' : E.fmt(s.wRandom, 1, st.dec) + '%'}</td><td>${s.excluded ? '' : E.fmt(s.yi, 4, st.dec)}</td><td>${s.excluded ? '' : E.fmt(s.sei, 4, st.dec)}</td></tr>`).join('');
    const cm = res.common, rd = res.random;
    let sub = '';
    if (res.subgroups) {
      sub = `<h4>Analisis subgrup (${st.model === 'common' ? 'efek tetap' : 'efek acak'}, τ² terpisah per subgrup)</h4><table class="mn-table"><thead><tr><th>Subgrup</th><th>k</th><th>N</th><th>Estimasi [95% CI]</th><th>I²</th><th>τ²</th></tr></thead><tbody>${res.subgroups.groups.map((g) => `<tr><td>${h(g.name)}</td><td>${g.k}</td><td>${g.N}</td><td>${ci(g[st.model === 'common' ? 'common' : 'random'])}</td><td>${E.fmt(100 * g.I2, 1, st.dec)}%</td><td>${E.fmt(g.tau2, 4, st.dec)}</td></tr>`).join('')}</tbody></table>`;
      const t = st.model === 'common' ? res.subgroups.testCommon : res.subgroups.testRandom;
      if (t) sub += `<p>Uji perbedaan antarsubgrup: Q = ${E.fmt(t.Q, 2, st.dec)}, df = ${t.df}, p = ${pv(t.p)}.</p>`;
    }
    return `<div class="mn-scroll"><table class="mn-table"><thead><tr><th>Studi</th><th>N</th><th>${h(E.MEASURES[st.measure].name)}</th><th>95% CI</th><th>Bobot tetap</th><th>Bobot acak</th><th>TE*</th><th>SE*</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="mn-hint">*TE dan SE pada skala analisis${E.MEASURES[st.measure].ratio ? ' (logaritma natural)' : st.measure === 'PLOGIT' ? ' (logit)' : ''}. ${st.type === 'prop' ? 'CI tiap studi memakai metode eksak Clopper-Pearson (seperti paket meta).' : ''}</p>
      <h4>Estimasi gabungan</h4>
      <table class="mn-table"><thead><tr><th>Model</th><th>Estimasi [95% CI]</th><th>Statistik</th><th>p</th></tr></thead><tbody>
        <tr><td>Efek tetap (${cm.mh ? 'Mantel-Haenszel' : 'inverse variance'})</td><td>${ci(cm)}</td><td>z = ${E.fmt(cm.stat, 2, st.dec)}</td><td>${single() ? '–' : pv(cm.p)}</td></tr>
        <tr><td>Efek acak (${st.method}${rd.hk ? ', Hartung-Knapp' : ''})</td><td>${ci(rd)}</td><td>${rd.hk ? `t(${rd.df})` : 'z'} = ${E.fmt(rd.stat, 2, st.dec)}</td><td>${single() ? '–' : pv(rd.p)}</td></tr>
        ${res.pi ? `<tr><td>Interval prediksi 95%</td><td>${f(B(res.pi.lo))}; ${f(B(res.pi.hi))}</td><td>df = ${res.pi.df}</td><td></td></tr>` : ''}
      </tbody></table>
      <h4>Heterogenitas</h4>
      <table class="mn-table"><tbody>
        <tr><th>Q Cochran</th><td>${E.fmt(res.Q, 2, st.dec)} (df = ${res.df}, p = ${pv(res.pQ)})</td></tr>
        <tr><th>I²</th><td>${E.fmt(100 * res.I2, 1, st.dec)}% [${E.fmt(100 * res.I2ci[0], 1, st.dec)}%; ${E.fmt(100 * res.I2ci[1], 1, st.dec)}%]</td></tr>
        <tr><th>H</th><td>${E.fmt(res.H, 2, st.dec)} [${E.fmt(res.Hci[0], 2, st.dec)}; ${E.fmt(res.Hci[1], 2, st.dec)}]</td></tr>
        <tr><th>τ² (Q-profile CI)</th><td>${E.fmt(res.tau2, 4, st.dec)} [${E.fmt(res.tau2ci[0], 4, st.dec)}; ${E.fmt(res.tau2ci[1], 4, st.dec)}]</td></tr>
        <tr><th>τ</th><td>${E.fmt(res.tau, 4, st.dec)} [${E.fmt(res.tauci[0], 4, st.dec)}; ${E.fmt(res.tauci[1], 4, st.dec)}]</td></tr>
      </tbody></table>${sub}
      <p><button type="button" class="textbtn" data-csv>Unduh tabel (CSV)</button></p>`;
  }

  function reportHTML() {
    const main = st.model === 'common' ? 'common' : 'random';
    const r = res[main], M = E.MEASURES[st.measure];
    const idDec = (x, d = st.digits) => E.fmt(x * scl(), d, ',');
    const enDec = (x, d = st.digits) => E.fmt(x * scl(), d, '.');
    const p = (x, dec) => (x < 0.001 ? (dec === ',' ? '< 0,001' : '< 0.001') : '= ' + E.fmt(x, 3, dec));
    const model = { REML: 'restricted maximum likelihood (REML)', DL: 'DerSimonian-Laird', PM: 'Paule-Mandel' }[st.method];
    const heteroID = res.I2 >= 0.75 ? 'tinggi' : res.I2 >= 0.5 ? 'substansial' : res.I2 >= 0.25 ? 'sedang' : 'rendah';
    const heteroEN = res.I2 >= 0.75 ? 'considerable' : res.I2 >= 0.5 ? 'substantial' : res.I2 >= 0.25 ? 'moderate' : 'low';
    const nm = M.name, nmEN = P.measureName(M, { lang: 'en' });
    const nmEnText = ['Proportion', 'Mean'].includes(nmEN) ? nmEN.toLowerCase() : nmEN;
    const pooledID = main === 'random' ? `model efek acak (penaksir τ² ${model}${r.hk ? ', dengan penyesuaian Hartung-Knapp' : ''})` : `model efek tetap (${res.common.mh ? 'Mantel-Haenszel' : 'inverse variance'})`;
    const pooledEN = main === 'random' ? `a random-effects model (${model} estimator of τ²${r.hk ? ', with the Hartung-Knapp adjustment' : ''})` : `a common-effect model (${res.common.mh ? 'Mantel-Haenszel' : 'inverse variance'})`;
    const piID = res.pi && main === 'random' ? ` Interval prediksi 95% adalah ${idDec(B(res.pi.lo))} sampai ${idDec(B(res.pi.hi))}.` : '';
    const piEN = res.pi && main === 'random' ? ` The 95% prediction interval ranged from ${enDec(B(res.pi.lo))} to ${enDec(B(res.pi.hi))}.` : '';
    const pID = single() ? '' : `; p ${p(r.p, ',')}`, pEN = single() ? '' : `; p ${p(r.p, '.')}`;
    const id = `Meta-analisis terhadap ${res.k} studi (${res.N.toLocaleString('id-ID')} partisipan) menggunakan ${pooledID} menghasilkan ${nm} gabungan ${idDec(B(r.est))} (IK 95% ${idDec(B(r.lo))} sampai ${idDec(B(r.hi))}${pID}). Heterogenitas antarstudi ${heteroID} (I² = ${E.fmt(100 * res.I2, 0, ',')}%; τ² = ${E.fmt(res.tau2, 4, ',')}; Q = ${E.fmt(res.Q, 2, ',')}, df = ${res.df}, p ${p(res.pQ, ',')}).${piID}`;
    const en = `A meta-analysis of ${res.k} studies (${res.N.toLocaleString('en-US')} participants) using ${pooledEN} yielded a pooled ${nmEnText} of ${enDec(B(r.est))} (95% CI ${enDec(B(r.lo))} to ${enDec(B(r.hi))}${pEN}). Between-study heterogeneity was ${heteroEN} (I² = ${E.fmt(100 * res.I2, 0, '.')}%; τ² = ${E.fmt(res.tau2, 4, '.')}; Q = ${E.fmt(res.Q, 2, '.')}, df = ${res.df}, p ${p(res.pQ, '.')}).${piEN}`;
    return `<p class="mn-hint">Draf otomatis. Periksa kembali, sesuaikan dengan PICO Anda, dan jangan lupa menyebut perangkat lunak beserta versinya.</p>
      <h4>Bahasa Indonesia</h4><p class="mn-report-text">${h(id)}</p>
      <h4>English</h4><p class="mn-report-text">${h(en)}</p>
      <h4>Kalimat metode (contoh)</h4><p class="mn-report-text">${h(`Analyses were performed in R (meta package, version 9.0-0) and checked with the MetaInclusa Forest Plot Generator (version ${MI_VERSION}; https://muhana-ilyas.com/teaching/meta-analisis/forest-plot/). ${main === 'random' ? `A random-effects model with the ${model} estimator was used${r.hk ? ' together with the Hartung-Knapp method for the confidence interval' : ''}.` : 'A common-effect model was used.'} Heterogeneity was quantified with Cochran's Q, I² and τ²${res.pi ? ', and 95% prediction intervals were calculated' : ''}.`)}</p>`;
  }

  function rCode() {
    const parsed = parseTable(field('data').value, st.type);
    const q = (s) => `"${String(s).replace(/"/g, '\\"')}"`;
    const col = (name, arr) => `  ${name} = c(${arr.join(', ')})`;
    const R = parsed.rows;
    const v = (i) => R.map((r) => (Number.isFinite(r.values[i]) ? r.values[i] : 'NA'));
    const cols = [col('studi', R.map((r) => q(r.studi)))];
    let call = '';
    const common = st.model === 'random' ? ', common = FALSE' : st.model === 'common' ? ', random = FALSE' : '';
    const shared = `studlab = studi, data = dat${st.model !== 'common' ? `, method.tau = "${st.method}"` : ''}${st.hk ? ', method.random.ci = "HK"' : ''}${st.pi ? `, prediction = TRUE${st.piMethod === 'HTS' ? ', method.predict = "HTS"' : ''}` : ''}${common}`;
    if (st.type === 'prop') { cols.push(col('kejadian', v(0)), col('total', v(1))); call = `m <- metaprop(event = kejadian, n = total, ${shared},\n              sm = "${st.measure}"${st.measure !== 'PLOGIT' ? '' : ', method = "Inverse"'})`; }
    if (st.type === 'mean') { cols.push(col('mean', v(0)), col('sd', v(1)), col('n', v(2))); call = `m <- metamean(n = n, mean = mean, sd = sd, ${shared}, sm = "MRAW")`; }
    if (st.type === 'bin') { cols.push(col('e1', v(0)), col('n1', v(1)), col('e2', v(2)), col('n2', v(3))); call = `m <- metabin(event.e = e1, n.e = n1, event.c = e2, n.c = n2, ${shared},\n             sm = "${st.measure}", method = "${st.mh ? 'MH' : 'Inverse'}"${st.mh && !st.mhExact ? ', MH.exact = FALSE' : ''},\n             label.e = ${q(st.labelE || TX().intervention)}, label.c = ${q(st.labelC || TX().control)})`; }
    if (st.type === 'cont') { cols.push(col('m1', v(0)), col('sd1', v(1)), col('n1', v(2)), col('m2', v(3)), col('sd2', v(4)), col('n2', v(5))); call = `m <- metacont(n.e = n1, mean.e = m1, sd.e = sd1, n.c = n2, mean.c = m2, sd.c = sd2,\n              ${shared}, sm = "${st.measure}",\n              label.e = ${q(st.labelE || TX().intervention)}, label.c = ${q(st.labelC || TX().control)})`; }
    if (st.type === 'gen') { cols.push(col('est', v(0)), col('low', v(1)), col('upp', v(2))); const r = E.MEASURES[st.measure].ratio; call = `m <- metagen(TE = ${r ? 'log(est)' : 'est'}, lower = ${r ? 'log(low)' : 'low'}, upper = ${r ? 'log(upp)' : 'upp'},\n             ${shared}, sm = "${st.measure}")`; }
    if (st.type === 'cor') { cols.push(col('r', v(0)), col('n', v(1))); call = `m <- metacor(cor = r, n = n, ${shared})`; }
    const sub = R.some((r) => r.subgrup) ? (cols.push(col('subgrup', R.map((r) => q(r.subgrup ?? '')))), true) : false;
    const yr = R.some((r) => Number.isFinite(r.tahun)) ? (cols.push(col('tahun', R.map((r) => (Number.isFinite(r.tahun) ? r.tahun : 'NA')))), true) : false;
    const mod = R.some((r) => Number.isFinite(r.moderator)) ? (cols.push(col('moderator', R.map((r) => (Number.isFinite(r.moderator) ? r.moderator : 'NA')))), true) : false;
    const lines = [
      '# Dibuat otomatis oleh MetaInclusa Forest Plot Generator',
      '# https://muhana-ilyas.com/teaching/meta-analisis/forest-plot/',
      '# install.packages("meta")   # cukup sekali',
      'library(meta)', '',
      'dat <- data.frame(', cols.join(',\n'), ')', '',
      call, 'summary(m)', '',
      ...(st.lang === 'id' ? ['# Label gambar bahasa Indonesia (hapus baris ini untuk label bawaan bahasa Inggris, yang lazim di jurnal)', R_LABEL_ID, ''] : []),
      `forest(m${st.labelLeft ? `, label.left = ${q(st.labelLeft)}` : ''}${st.labelRight ? `, label.right = ${q(st.labelRight)}` : ''}${st.xlab ? `, xlab = ${q(st.xlab)}` : ''})`,
      `forest(m, filename = "forest-plot.png", width = 10)   # simpan gambar resolusi tinggi`, '',
      '# Analisis sensitivitas dan bias publikasi',
      `forest(metainf(m, pooled = "${st.model === 'common' ? 'common' : 'random'}"))     # leave-one-out`,
      'funnel(m)', 'metabias(m, method.bias = "Egger", k.min = 3)', 'summary(trimfill(m))',
    ];
    if (sub) lines.push('', 'm_sub <- update(m, subgroup = subgrup)', 'forest(m_sub)');
    if (yr) lines.push('', `forest(metacum(m, pooled = "${st.model === 'common' ? 'common' : 'random'}", sortvar = tahun))   # kumulatif`);
    if (mod || yr) lines.push('', `mr <- metareg(m, ~ ${mod ? 'moderator' : 'tahun'})`, 'mr', 'bubble(mr)');
    return lines.join('\n');
  }

  // ---- events
  root.addEventListener('change', (e) => {
    if (e.target.dataset.act === 'example') { if (e.target.value) loadExample(e.target.value); return; }
    if (e.target.dataset.act === 'upload') { const fl = e.target.files[0]; if (fl) fl.text().then((t) => { field('data').value = t; run(); }); return; }
    if (e.target.dataset.k) { readControls(e); run(); }
  });
  let timer;
  root.addEventListener('input', (e) => { if (e.target.dataset.k === 'data' || e.target.type === 'text' || e.target.type === 'number') { if (e.target.dataset.k !== 'data') readControls(e); clearTimeout(timer); timer = setTimeout(run, 350); } });
  root.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'template') { const blob = new Blob([templateText(st.type).replace(/\t/g, ',') + '\n'], { type: 'text/csv' }); const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = `template_${st.type}.csv`; l.click(); }
    if (a === 'clear') { field('data').value = HEADERS[st.type].join('\t') + '\n'; run(); }
    if (e.target.matches('[data-csv]')) {
      const head = ['studi', 'n', 'estimasi', 'bawah', 'atas', 'bobot_tetap', 'bobot_acak', 'TE', 'SE'];
      const lines = res.studies.filter((s) => !s.excluded).map((s) => [s.label, s.n, B(s.yi), s.disp.lo, s.disp.hi, s.wCommon, s.wRandom, s.yi, s.sei].join(','));
      const blob = new Blob([[head.join(','), ...lines].join('\n')], { type: 'text/csv' }); const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = 'hasil-meta-analisis.csv'; l.click();
    }
  });

  // ---- start
  syncControls();
  if (cfg.dataset && DATASETS[cfg.dataset]) { field('data').value = ''; loadExample(cfg.dataset); root.querySelector('[data-act="example"]').value = cfg.dataset; }
  else { field('data').value = templateText(st.type); run(); }
  return { run };
}
