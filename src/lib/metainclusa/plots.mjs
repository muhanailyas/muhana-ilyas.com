// MetaInclusa: SVG plots (forest, funnel, leave-one-out, cumulative, Baujat, bubble, network,
// risk-of-bias traffic light and summary, PRISMA 2020 flow diagram). Every plot is a self-contained
// SVG string with a white background, so it can be downloaded as SVG or converted to PNG.
import { MEASURES, fmt, fmtP } from './engine.mjs';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let ctx = null;
function textWidth(s, size, bold = false, family = 'Helvetica, Arial, sans-serif') {
  try {
    if (!ctx && typeof document !== 'undefined') ctx = document.createElement('canvas').getContext('2d');
    if (ctx) { ctx.font = `${bold ? 'bold ' : ''}${size}px ${family}`; return ctx.measureText(String(s)).width; }
  } catch {}
  return String(s).length * size * (bold ? 0.6 : 0.54);
}
const FONT = 'Helvetica, Arial, sans-serif';
const svgOpen = (w, h, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w)}" height="${Math.ceil(h)}" viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}" font-family="${FONT}" ${extra}><rect width="100%" height="100%" fill="#ffffff"/>`;
const T = (x, y, s, o = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${o.size ?? 12}"${o.bold ? ' font-weight="bold"' : ''}${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.fill ? ` fill="${o.fill}"` : ' fill="#111"'}${o.italic ? ' font-style="italic"' : ''}>${esc(s)}</text>`;
const L = (x1, y1, x2, y2, c = '#111', w = 1, dash = '') => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

/* ---------- axis helpers ---------- */
function niceTicks(lo, hi, n = 5) {
  const span = hi - lo || 1, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n + 0.5) || mag * 10;
  const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-12; v += step) out.push(+v.toFixed(10));
  return out;
}
function logTicks(lo, hi) {
  const cand = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 4, 5, 10, 20, 50, 100, 200, 500, 1000];
  let t = cand.filter((v) => v >= lo * 0.999 && v <= hi * 1.001);
  if (t.length > 7) t = t.filter((v) => [0.001, 0.01, 0.1, 0.5, 1, 2, 10, 100, 1000].includes(v) || [0.2, 5].includes(v));
  if (t.length > 7) t = t.filter((v) => [0.001, 0.01, 0.1, 1, 10, 100, 1000].includes(v));
  if (!t.includes(1) && lo < 1 && hi > 1) t.push(1);
  return t.sort((a, b) => a - b);
}
/* ---------- figure language: 'en' (default; journals) or 'id' (theses, teaching) ---------- */
export const FIG_LANGS = { en: 'English', id: 'Indonesia' };
export const FIG_TEXT = {
  en: { study: 'Study', events: 'Events', total: 'Total', mean: 'Mean', intervention: 'Intervention', control: 'Control', weight: 'Weight', wCommon: 'Weight (common)', wRandom: 'Weight (random)',
    common: 'Common effect model', random: 'Random effects model', randomHK: 'Random effects model (HK)', subCommon: 'Subtotal (common effect)', subRandom: 'Subtotal (random effects)', subtotal: 'Subtotal',
    pi: 'Prediction interval', het: 'Heterogeneity', overall: 'Test for overall effect', subgroup: 'Test for subgroup differences', log: ' (log scale)',
    baujatX: 'Contribution to overall heterogeneity', baujatY: 'Influence on overall result', robOverall: 'Overall', judgement: 'Judgement', robOverallRow: 'Overall risk of bias',
    proportion: 'Proportion', meanName: 'Mean', comparison: 'Comparison', network: 'Network graph', allVs: 'All treatments vs', random2: 'random effects', common2: 'common effect',
    filled: '○ studies added by trim-and-fill', contour: 'Contours: p < 0.10 · 0.05 · 0.01', netNote: 'Line width and numbers = number of studies; circle size = number of participants', without: 'Omitting', allStudies: 'All studies', added: 'Added', byYear: 'by year', byInput: 'input order', year: 'Year', moderator: 'Moderator' },
  id: { study: 'Studi', events: 'Kejadian', total: 'Total', mean: 'Rerata', intervention: 'Intervensi', control: 'Kontrol', weight: 'Bobot', wCommon: 'Bobot (tetap)', wRandom: 'Bobot (acak)',
    common: 'Model efek tetap (common effect)', random: 'Model efek acak', randomHK: 'Model efek acak (HK)', subCommon: 'Subtotal (efek tetap)', subRandom: 'Subtotal (efek acak)', subtotal: 'Subtotal',
    pi: 'Interval prediksi', het: 'Heterogenitas', overall: 'Uji efek keseluruhan', subgroup: 'Uji perbedaan subgrup', log: ' (skala log)',
    baujatX: 'Kontribusi terhadap heterogenitas (Q)', baujatY: 'Pengaruh terhadap estimasi gabungan', robOverall: 'Keseluruhan', judgement: 'Penilaian', robOverallRow: 'Risiko bias keseluruhan',
    proportion: 'Proporsi', meanName: 'Rerata', comparison: 'Perbandingan', network: 'Grafik jaringan', allVs: 'Semua intervensi vs', random2: 'efek acak', common2: 'efek tetap',
    filled: '○ studi hasil trim-and-fill', contour: 'Kontur: p < 0,10 · 0,05 · 0,01', netNote: 'Ketebalan garis dan angka = jumlah studi; ukuran lingkaran = jumlah partisipan', without: 'Tanpa', allStudies: 'Semua studi', added: 'Ditambahkan', byYear: 'urut tahun', byInput: 'urut input', year: 'Tahun', moderator: 'Moderator' },
};
export const figText = (o) => FIG_TEXT[o && o.lang === 'id' ? 'id' : 'en'];
/** Measure name in the figure language (Proporsi/Rerata are translated; OR, RR, MD, SMD... are universal). */
export const measureName = (M, o) => { const t = figText(o); return M.name === 'Proporsi' ? t.proportion : M.name === 'Rerata' ? t.meanName : M.name; };
const tickLabel = (v) => (Math.abs(v) >= 100 || Number.isInteger(v) ? String(v) : String(+v.toPrecision(3)));

/* ======================================================================================
 * Forest plot
 * opts: { digits, dec, showCommon, showRandom, showPI, title, labelLeft, labelRight, xlab,
 *         colSquare, colDiamond, colPI, fontSize, xmin, xmax, sort, labelE, labelC, showWeights }
 * ==================================================================================== */
export function forestSVG(res, o = {}) {
  const M = MEASURES[res.measure], back = M.back, ratio = M.ratio;
  const fs = o.fontSize ?? 12, rowH = Math.round(fs * 1.65), d = o.digits ?? 2, dec = o.dec ?? '.';
  const showC = o.showCommon ?? false, showR = o.showRandom ?? true, showPI = (o.showPI ?? true) && res.pi && showR;
  const colSq = o.colSquare ?? '#032f3c', colDi = o.colDiamond ?? '#032f3c', colPI = o.colPI ?? '#ca3737';
  const tx = figText(o), mName = measureName(M, o);
  const single = res.type === 'prop' || res.type === 'mean';
  const nullV = M.null;
  const scale = res.type === 'prop' && o.percent ? 100 : 1;
  const f = (x) => fmt(x * scale, d, dec);
  // ---- columns
  const cols = [{ key: 'label', head: o.studyLabel ?? tx.study, align: 'start' }];
  const two = res.type === 'bin' || res.type === 'cont';
  const lE = o.labelE || tx.intervention, lC = o.labelC || tx.control;
  if (res.type === 'prop') cols.push({ key: 'ev', head: tx.events, align: 'end' }, { key: 'tot', head: tx.total, align: 'end' });
  if (res.type === 'mean') cols.push({ key: 'm', head: tx.mean, align: 'end' }, { key: 'sd', head: 'SD', align: 'end' }, { key: 'tot', head: 'n', align: 'end' });
  if (res.type === 'bin') cols.push({ key: 'e1', head: tx.events, g: 1, align: 'end' }, { key: 'n1', head: tx.total, g: 1, align: 'end' }, { key: 'e2', head: tx.events, g: 2, align: 'end' }, { key: 'n2', head: tx.total, g: 2, align: 'end' });
  if (res.type === 'cont') cols.push({ key: 'm1', head: tx.mean, g: 1, align: 'end' }, { key: 's1', head: 'SD', g: 1, align: 'end' }, { key: 'n1', head: 'n', g: 1, align: 'end' }, { key: 'm2', head: tx.mean, g: 2, align: 'end' }, { key: 's2', head: 'SD', g: 2, align: 'end' }, { key: 'n2', head: 'n', g: 2, align: 'end' });
  if (res.type === 'gen' && o.showSE) cols.push({ key: 'te', head: 'log/TE', align: 'end' }, { key: 'se', head: 'SE', align: 'end' });
  const rcols = [{ key: 'est', head: o.effectLabel ?? `${mName}${scale === 100 ? ' (%)' : ''}`, align: 'end' }, { key: 'ci', head: '95% CI', align: 'start' }];
  const wC = o.showWeights !== false && showC, wR = o.showWeights !== false && showR;
  if (wC) rcols.push({ key: 'wc', head: showR ? tx.wCommon : tx.weight, align: 'end' });
  if (wR) rcols.push({ key: 'wr', head: showC ? tx.wRandom : tx.weight, align: 'end' });
  const num = (x, dd = 2) => (x == null || Number.isNaN(x) ? '' : Number.isInteger(x) ? String(x) : fmt(x, dd, dec));
  const studyCells = (s) => {
    const v = s.raw || [];
    const c = { label: s.label };
    if (res.type === 'prop') { c.ev = num(v[0]); c.tot = num(v[1]); }
    if (res.type === 'mean') { c.m = num(v[0]); c.sd = num(v[1]); c.tot = num(v[2]); }
    if (res.type === 'bin') { c.e1 = num(v[0]); c.n1 = num(v[1]); c.e2 = num(v[2]); c.n2 = num(v[3]); }
    if (res.type === 'cont') { c.m1 = num(v[0]); c.s1 = num(v[1]); c.n1 = num(v[2]); c.m2 = num(v[3]); c.s2 = num(v[4]); c.n2 = num(v[5]); }
    if (res.type === 'gen' && o.showSE) { c.te = fmt(s.yi, 4, dec); c.se = fmt(s.sei, 4, dec); }
    if (s.excluded) { c.est = ''; c.ci = s.note ? `(${s.note})` : ''; }
    else { c.est = f(s.disp.est); c.ci = `[${f(s.disp.lo)}; ${f(s.disp.hi)}]`; if (wC) c.wc = fmt(s.wCommon, 1, dec) + '%'; if (wR) c.wr = fmt(s.wRandom, 1, dec) + '%'; }
    return c;
  };
  // ---- rows
  const rows = [];
  const wsum = (r, key) => { const S = r.studies; if (!S) return '100%'; return fmt(S.reduce((a, x) => a + (x[key] || 0), 0), 1, dec) + '%'; };
  const pooledRow = (label, r, which, bold = true) => ({ kind: 'diamond', which, cells: { label, est: f(back(r[which].est)), ci: `[${f(back(r[which].lo))}; ${f(back(r[which].hi))}]`, wc: which === 'common' && wC ? wsum(r, 'wCommon') : '', wr: which === 'random' && wR ? wsum(r, 'wRandom') : '', ...(totalsCells(r)) }, r: r[which], bold });
  function totalsCells(r) {
    const c = {};
    if (res.type === 'prop') { c.ev = String(r.studies ? r.studies.reduce((s, x) => s + x.events, 0) : res.E); c.tot = String(r.N ?? res.N); }
    if (res.type === 'mean') c.tot = String(r.N ?? res.N);
    if (res.type === 'bin') { const S = r.studies || res.included; c.e1 = String(S.reduce((s, x) => s + x.e1, 0)); c.n1 = String(S.reduce((s, x) => s + x.n1, 0)); c.e2 = String(S.reduce((s, x) => s + x.e2, 0)); c.n2 = String(S.reduce((s, x) => s + x.n2, 0)); }
    if (res.type === 'cont') { const S = r.studies || res.included; c.n1 = String(S.reduce((s, x) => s + x.n1, 0)); c.n2 = String(S.reduce((s, x) => s + x.n2, 0)); }
    return c;
  }
  const het = (r) => `${tx.het}: I² = ${fmt(100 * r.I2, 0, dec)}%, τ² = ${fmt(r.tau2, 4, dec)}, χ² = ${fmt(r.Q, 2, dec)}, df = ${r.df} (p ${r.pQ < 0.0001 ? `< 0${dec}0001` : '= ' + fmtP(r.pQ, dec)})`;
  const sortStudies = (arr) => {
    const a = [...arr];
    if (o.sort === 'year') a.sort((x, y) => (x.year ?? 0) - (y.year ?? 0));
    if (o.sort === 'effect') a.sort((x, y) => (x.yi ?? 0) - (y.yi ?? 0));
    if (o.sort === 'weight') a.sort((x, y) => (y.wRandom ?? 0) - (x.wRandom ?? 0));
    return a;
  };
  if (res.subgroups && o.subgroups !== false) {
    for (const g of res.subgroups.groups) {
      rows.push({ kind: 'head', cells: { label: g.name } });
      sortStudies(g.studies).forEach((s) => rows.push({ kind: 'study', s, cells: studyCells(s) }));
      const gr = { ...g, studies: g.studies };
      if (showC) rows.push(pooledRow(tx.subCommon, gr, 'common'));
      if (showR) rows.push(pooledRow(showC ? tx.subRandom : tx.subtotal, gr, 'random'));
      if (g.k > 1) rows.push({ kind: 'text', text: het(g), small: true });
      rows.push({ kind: 'gap' });
    }
  } else {
    sortStudies(res.studies).forEach((s) => rows.push({ kind: 'study', s, cells: studyCells(s) }));
    rows.push({ kind: 'gap' });
  }
  const mainLabelC = o.textCommon ?? tx.common;
  const mainLabelR = o.textRandom ?? (res.random.hk ? tx.randomHK : tx.random);
  if (showC) rows.push(pooledRow(mainLabelC, res, 'common'));
  if (showR) rows.push(pooledRow(mainLabelR, res, 'random'));
  if (showPI) rows.push({ kind: 'pi', cells: { label: o.textPI ?? tx.pi, ci: `[${f(back(res.pi.lo))}; ${f(back(res.pi.hi))}]` } });
  if (res.k > 1) rows.push({ kind: 'text', text: het(res) });
  if (!single || nullV != null) {
    const r = showR ? res.random : res.common;
    if (!single) rows.push({ kind: 'text', text: `${tx.overall}: ${r.hk ? `t(${r.df})` : 'Z'} = ${fmt(r.stat, 2, dec)} (p ${r.p < 0.0001 ? `< 0${dec}0001` : '= ' + fmtP(r.p, dec)})` });
  }
  if (res.subgroups && o.subgroups !== false) {
    const t = showR ? res.subgroups.testRandom : res.subgroups.testCommon;
    if (t) rows.push({ kind: 'text', text: `${tx.subgroup}: χ² = ${fmt(t.Q, 2, dec)}, df = ${t.df} (p ${t.p < 0.0001 ? `< 0${dec}0001` : '= ' + fmtP(t.p, dec)})` });
  }
  // ---- widths
  const pad = fs * 0.9;
  const measureCol = (c) => Math.max(textWidth(c.head, fs, true), ...rows.filter((r) => r.cells).map((r) => textWidth(r.cells[c.key] ?? '', fs, r.bold || r.kind === 'head')));
  const labelMax = Math.max(textWidth(cols[0].head, fs, true), ...rows.filter((r) => r.cells && r.kind !== 'head' && r.kind !== 'text').map((r) => textWidth(r.cells.label, fs, r.bold)), ...rows.filter((r) => r.kind === 'head').map((r) => textWidth(r.cells.label, fs, true)));
  const lw = [labelMax, ...cols.slice(1).map(measureCol)];
  // A long group name (e.g. "Non-zero fluoroscopy") must not overlap its neighbour: widen that group's columns
  if (two) [[1, lE], [2, lC]].forEach(([g, lab]) => {
    const idx = cols.map((c, i) => (c.g === g ? i : -1)).filter((i) => i >= 0);
    const have = idx.reduce((s, i) => s + lw[i], 0) + pad * (idx.length - 1), need = textWidth(lab, fs, true) + pad * 0.6;
    if (need > have) idx.forEach((i) => (lw[i] += (need - have) / idx.length));
  });
  const rw = rcols.map(measureCol);
  const plotW = o.plotWidth ?? Math.max(220, fs * 20);
  const leftW = lw.reduce((s, x) => s + x + pad, 0);
  const rightW = rw.reduce((s, x) => s + x + pad, 0);
  const margin = 16;
  const W = margin + leftW + plotW + pad + rightW + margin;
  const headH = (two ? 2 : 1) * rowH + rowH * 0.4 + (o.title ? rowH * 1.3 : 0);
  const textRows = rows.filter((r) => r.kind === 'text').length;
  const bodyH = rows.reduce((s, r) => s + (r.kind === 'gap' ? rowH * 0.5 : r.kind === 'text' ? rowH * 0.95 : rowH), 0);
  const axisH = rowH * 3.2;
  const H = margin + headH + bodyH + axisH + margin;
  void textRows;
  // ---- x scale
  const vals = [];
  res.included.forEach((s) => { vals.push(s.yi - 1.96 * s.sei, s.yi + 1.96 * s.sei); });
  if (showR) vals.push(res.random.lo, res.random.hi);
  if (showC) vals.push(res.common.lo, res.common.hi);
  if (showPI) vals.push(res.pi.lo, res.pi.hi);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (nullV != null) { const nl = ratio ? 0 : nullV; lo = Math.min(lo, nl); hi = Math.max(hi, nl); }
  let toX, ticks;
  if (ratio) {
    let a = Math.exp(lo), b = Math.exp(hi);
    if (o.xmin > 0) a = o.xmin; if (o.xmax > 0) b = o.xmax;
    a = Math.max(a, 0.001); b = Math.min(b, 1000);
    ticks = logTicks(a, b);
    if (!ticks.length) ticks = [a, b];
    a = Math.min(a, ticks[0]); b = Math.max(b, ticks[ticks.length - 1]);
    const la = Math.log(a), lb = Math.log(b);
    toX = (v) => (Math.log(v) - la) / (lb - la);
    lo = la; hi = lb;
  } else {
    let a = back(lo), b = back(hi);
    if (res.type === 'prop') { a = Math.max(0, a); b = Math.min(1, b); }
    if (o.xmin != null && o.xmin !== '') a = +o.xmin / scale; if (o.xmax != null && o.xmax !== '') b = +o.xmax / scale;
    ticks = niceTicks(a * scale, b * scale, 5).map((t) => t / scale);
    a = Math.min(a, ticks[0]); b = Math.max(b, ticks[ticks.length - 1]);
    toX = (v) => (v - a) / (b - a);
  }
  const x0 = margin + leftW, X = (v) => x0 + Math.min(1, Math.max(0, toX(v))) * plotW, inRange = (v) => toX(v) >= -1e-9 && toX(v) <= 1 + 1e-9;
  // ---- draw
  let svg = svgOpen(W, H);
  let y = margin;
  if (o.title) { svg += T(margin, y + fs * 1.1, o.title, { size: fs * 1.15, bold: true }); y += rowH * 1.3; }
  // header
  const colX = []; let cx = margin;
  lw.forEach((w, i) => { colX.push(i === 0 ? cx : cx + w); cx += w + pad; });
  const rcolX = []; let rx = x0 + plotW + pad;
  rw.forEach((w, i) => { rcolX.push(rcols[i].align === 'end' ? rx + w : rx); rx += w + pad; });
  if (two) {
    const g1 = cols.map((c, i) => (c.g === 1 ? i : -1)).filter((i) => i >= 0), g2 = cols.map((c, i) => (c.g === 2 ? i : -1)).filter((i) => i >= 0);
    const span = (g) => { const s = colX[g[0]] - lw[g[0]], e = colX[g[g.length - 1]]; return [s, e]; };
    [[g1, lE], [g2, lC]].forEach(([g, lab]) => { const [s, e] = span(g); svg += T((s + e) / 2, y + fs, lab, { size: fs, bold: true, anchor: 'middle' }); svg += L(s, y + fs * 1.35, e, y + fs * 1.35, '#111', 0.8); });
    y += rowH;
  }
  cols.forEach((c, i) => { svg += T(colX[i], y + fs, c.head, { size: fs, bold: true, anchor: i === 0 ? 'start' : 'end' }); });
  rcols.forEach((c, i) => { svg += T(rcolX[i], y + fs, c.head, { size: fs, bold: true, anchor: c.align }); });
  svg += T(x0 + plotW / 2, y + fs, o.plotHeader ?? `${mName}${M.ratio ? tx.log : ''}`, { size: fs, bold: true, anchor: 'middle' });
  y += rowH * 1.1;
  svg += L(margin, y, W - margin, y, '#111', 1);
  y += rowH * 0.3;
  const bodyTop = y;
  const maxW = Math.max(...res.included.map((s) => (showR ? s.wRandom : s.wCommon) || 0), 1);
  for (const r of rows) {
    if (r.kind === 'gap') { y += rowH * 0.5; continue; }
    if (r.kind === 'text') { svg += T(margin, y + fs * 0.9, r.text, { size: fs * 0.88, fill: '#333' }); y += rowH * 0.95; continue; }
    const cy = y + rowH / 2, base = y + rowH / 2 + fs * 0.35;
    if (r.cells) {
      cols.forEach((c, i) => { const v = r.cells[c.key]; if (v != null && v !== '') svg += T(colX[i], base, v, { size: fs, bold: r.bold || r.kind === 'head', anchor: i === 0 ? 'start' : 'end', italic: r.kind === 'head' && false }); });
      rcols.forEach((c, i) => { const v = r.cells[c.key]; if (v != null && v !== '') svg += T(rcolX[i], base, v, { size: fs, bold: r.bold, anchor: c.align, fill: r.s?.excluded ? '#888' : '#111' }); });
    }
    if (r.kind === 'study' && !r.s.excluded) {
      const s = r.s, lo95 = back(s.yi - 1.96 * s.sei), hi95 = back(s.yi + 1.96 * s.sei), est = back(s.yi);
      const plo = res.type === 'prop' ? s.disp.lo : lo95, phi = res.type === 'prop' ? s.disp.hi : hi95;
      const xa = X(plo), xb = X(phi);
      svg += L(xa, cy, xb, cy, '#111', 1);
      if (!inRange(plo)) svg += `<path d="M${(xa + 6).toFixed(1)},${(cy - 3.5).toFixed(1)} L${xa.toFixed(1)},${cy.toFixed(1)} L${(xa + 6).toFixed(1)},${(cy + 3.5).toFixed(1)}" fill="none" stroke="#111"/>`;
      if (!inRange(phi)) svg += `<path d="M${(xb - 6).toFixed(1)},${(cy - 3.5).toFixed(1)} L${xb.toFixed(1)},${cy.toFixed(1)} L${(xb - 6).toFixed(1)},${(cy + 3.5).toFixed(1)}" fill="none" stroke="#111"/>`;
      if (inRange(est)) {
        const wt = (showR ? s.wRandom : s.wCommon) || 0;
        const sz = Math.max(3, Math.sqrt(wt / maxW) * rowH * 0.78);
        svg += `<rect x="${(X(est) - sz / 2).toFixed(1)}" y="${(cy - sz / 2).toFixed(1)}" width="${sz.toFixed(1)}" height="${sz.toFixed(1)}" fill="${colSq}"/>`;
      }
    }
    if (r.kind === 'diamond') {
      const e = back(r.r.est), a = back(r.r.lo), b = back(r.r.hi), h = rowH * 0.36;
      const col = r.which === 'common' ? (o.colDiamondCommon ?? '#7a7a7a') : colDi;
      svg += `<polygon points="${X(a).toFixed(1)},${cy} ${X(e).toFixed(1)},${(cy - h).toFixed(1)} ${X(b).toFixed(1)},${cy} ${X(e).toFixed(1)},${(cy + h).toFixed(1)}" fill="${col}" stroke="${col}"/>`;
    }
    if (r.kind === 'pi') {
      const a = back(res.pi.lo), b = back(res.pi.hi), h = rowH * 0.14;
      svg += `<rect x="${X(a).toFixed(1)}" y="${(cy - h).toFixed(1)}" width="${(X(b) - X(a)).toFixed(1)}" height="${(2 * h).toFixed(1)}" fill="${colPI}"/>`;
      svg += T(margin, base, r.cells.label, { size: fs });
    }
    y += rowH;
  }
  const bodyBottom = y;
  // reference lines
  if (nullV != null && inRange(nullV)) svg += L(X(nullV), bodyTop - rowH * 0.2, X(nullV), bodyBottom, '#111', 1);
  if (o.refLine !== false && (showR || showC)) { const e = back(showR ? res.random.est : res.common.est); if (inRange(e)) svg += L(X(e), bodyTop - rowH * 0.2, X(e), bodyBottom, '#777', 0.9, '4 3'); }
  // axis
  const ay = bodyBottom + rowH * 0.3;
  svg += L(x0, ay, x0 + plotW, ay, '#111', 1);
  ticks.forEach((t) => { svg += L(X(t), ay, X(t), ay + 5, '#111', 1); svg += T(X(t), ay + 5 + fs, tickLabel(t * scale).replace('.', dec), { size: fs * 0.9, anchor: 'middle' }); });
  if (o.labelLeft) svg += T(nullV != null ? X(nullV) - 6 : x0, ay + rowH * 2.1, o.labelLeft, { size: fs * 0.9, anchor: 'end' });
  if (o.labelRight) svg += T(nullV != null ? X(nullV) + 6 : x0 + plotW, ay + rowH * 2.1, o.labelRight, { size: fs * 0.9, anchor: 'start' });
  if (o.xlab) svg += T(x0 + plotW / 2, ay + rowH * (o.labelLeft || o.labelRight ? 2.9 : 2.1), o.xlab, { size: fs * 0.95, anchor: 'middle' });
  return svg + '</svg>';
}

/* ======================================================================================
 * Simple forest for leave-one-out / cumulative tables
 * items: [{ label, est, lo, hi, extra: [strings] }] on the analysis scale
 * ==================================================================================== */
export function miniForestSVG(items, res, o = {}) {
  const M = MEASURES[res.measure], back = M.back, fs = o.fontSize ?? 12, rowH = Math.round(fs * 1.65), d = o.digits ?? 2, dec = o.dec ?? '.';
  const heads = o.heads ?? [];
  const pooled = o.pooled;
  const all = pooled ? [...items, { ...pooled, bold: true, gapBefore: true }] : items;
  const cellsOf = (it) => [it.label, `${fmt(back(it.est), d, dec)} [${fmt(back(it.lo), d, dec)}; ${fmt(back(it.hi), d, dec)}]`, ...(it.extra ?? [])];
  const header = [o.labelHead ?? figText(o).study, `${measureName(M, o)} [95% CI]`, ...heads];
  const widths = header.map((h, i) => Math.max(textWidth(h, fs, true), ...all.map((it) => textWidth(cellsOf(it)[i] ?? '', fs, it.bold))));
  const pad = fs, margin = 16, plotW = o.plotWidth ?? Math.max(200, fs * 16);
  const W = margin + widths[0] + pad + plotW + pad + widths.slice(1).reduce((s, w) => s + w + pad, 0) + margin;
  const H = margin + rowH * 1.4 + all.length * rowH + rowH * 0.6 + rowH * 2.6 + margin + (o.title ? rowH * 1.3 : 0);
  const vals = all.flatMap((it) => [it.lo, it.hi]);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const nullV = M.null;
  if (nullV != null) { const nl = M.ratio ? 0 : nullV; lo = Math.min(lo, nl); hi = Math.max(hi, nl); }
  let toX, ticks;
  if (M.ratio) { let a = Math.exp(lo), b = Math.exp(hi); ticks = logTicks(a, b); if (!ticks.length) ticks = [a, b]; a = Math.min(a, ticks[0]); b = Math.max(b, ticks[ticks.length - 1]); toX = (v) => (Math.log(v) - Math.log(a)) / (Math.log(b) - Math.log(a)); }
  else { let a = back(lo), b = back(hi); ticks = niceTicks(a, b, 5); a = Math.min(a, ticks[0]); b = Math.max(b, ticks[ticks.length - 1]); toX = (v) => (v - a) / (b - a); }
  const x0 = margin + widths[0] + pad, X = (v) => x0 + Math.min(1, Math.max(0, toX(v))) * plotW;
  let svg = svgOpen(W, H), y = margin;
  if (o.title) { svg += T(margin, y + fs * 1.1, o.title, { size: fs * 1.15, bold: true }); y += rowH * 1.3; }
  const xs = [margin, x0 + plotW + pad]; for (let i = 2; i < header.length; i++) xs.push(xs[i - 1] + widths[i - 1] + pad);
  header.forEach((h, i) => { svg += T(xs[i], y + fs, h, { size: fs, bold: true }); });
  y += rowH * 1.1; svg += L(margin, y, W - margin, y); y += rowH * 0.3;
  const top = y;
  all.forEach((it) => {
    if (it.gapBefore) y += rowH * 0.6;
    const cy = y + rowH / 2, base = cy + fs * 0.35;
    cellsOf(it).forEach((c, i) => { svg += T(xs[i], base, c, { size: fs, bold: it.bold }); });
    if (it.bold) { const h = rowH * 0.34; svg += `<polygon points="${X(back(it.lo)).toFixed(1)},${cy} ${X(back(it.est)).toFixed(1)},${(cy - h).toFixed(1)} ${X(back(it.hi)).toFixed(1)},${cy} ${X(back(it.est)).toFixed(1)},${(cy + h).toFixed(1)}" fill="#032f3c"/>`; }
    else { svg += L(X(back(it.lo)), cy, X(back(it.hi)), cy); svg += `<rect x="${(X(back(it.est)) - 4).toFixed(1)}" y="${(cy - 4).toFixed(1)}" width="8" height="8" fill="#032f3c"/>`; }
    y += rowH;
  });
  if (nullV != null) svg += L(X(nullV), top, X(nullV), y);
  if (pooled) svg += L(X(back(pooled.est)), top, X(back(pooled.est)), y, '#777', 0.9, '4 3');
  const ay = y + rowH * 0.3; svg += L(x0, ay, x0 + plotW, ay);
  ticks.forEach((t) => { svg += L(X(t), ay, X(t), ay + 5); svg += T(X(t), ay + 5 + fs, tickLabel(t).replace('.', dec), { size: fs * 0.9, anchor: 'middle' }); });
  return svg + '</svg>';
}

/* ======================================================================================
 * Funnel plot (optionally with trim-and-fill studies and significance contours)
 * ==================================================================================== */
export function funnelSVG(res, o = {}) {
  const M = MEASURES[res.measure], fs = o.fontSize ?? 12, W = o.width ?? 560, H = o.height ?? 440, m = { l: 64, r: 20, t: o.title ? 40 : 18, b: 56 };
  const pts = res.included.map((s) => ({ x: s.yi, se: s.sei, label: s.label }));
  const filled = (o.trimfill?.filled ?? []).map((f) => ({ x: f.yi, se: f.sei, filled: true }));
  const center = o.trimfill ? o.trimfill.adjusted.common.est : res.common.est;
  const maxSE = Math.max(...pts.map((p) => p.se), ...filled.map((p) => p.se)) * 1.05;
  const xs = [...pts, ...filled].map((p) => p.x);
  let lo = Math.min(...xs, center - 1.96 * maxSE), hi = Math.max(...xs, center + 1.96 * maxSE);
  if (o.contour && M.null != null) { const n = M.ratio ? 0 : M.null; lo = Math.min(lo, n - 2.58 * maxSE); hi = Math.max(hi, n + 2.58 * maxSE); }
  const padX = (hi - lo) * 0.05; lo -= padX; hi += padX;
  const X = (v) => m.l + ((v - lo) / (hi - lo)) * (W - m.l - m.r), Y = (se) => m.t + (se / maxSE) * (H - m.t - m.b);
  let svg = svgOpen(W, H);
  if (o.title) svg += T(m.l, 24, o.title, { size: fs * 1.1, bold: true });
  if (o.contour && M.null != null) {
    const n = M.ratio ? 0 : M.null;
    [[2.576, '#e6e6e6'], [1.96, '#cfcfcf'], [1.645, '#b5b5b5']].reverse().forEach(() => {});
    [[1.645, 1.96, '#d9d9d9'], [1.96, 2.576, '#bdbdbd'], [2.576, 50, '#a3a3a3']].forEach(([z1, z2, c]) => {
      for (const sgn of [-1, 1]) {
        const p = `M${X(n + sgn * z1 * 0)},${Y(0)} L${X(n + sgn * z1 * maxSE)},${Y(maxSE)} L${X(n + sgn * Math.min(z2 * maxSE, sgn > 0 ? hi - n : n - lo))},${Y(maxSE)} Z`;
        svg += `<path d="${p}" fill="${c}"/>`;
      }
    });
  }
  // pseudo 95% CI
  svg += `<path d="M${X(center - 1.96 * maxSE).toFixed(1)},${Y(maxSE).toFixed(1)} L${X(center).toFixed(1)},${Y(0).toFixed(1)} L${X(center + 1.96 * maxSE).toFixed(1)},${Y(maxSE).toFixed(1)}" fill="none" stroke="#555" stroke-dasharray="4 3"/>`;
  svg += L(X(center), Y(0), X(center), Y(maxSE), '#555', 1);
  if (M.null != null && o.contour) svg += L(X(M.ratio ? 0 : M.null), Y(0), X(M.ratio ? 0 : M.null), Y(maxSE), '#111', 0.8, '2 2');
  pts.forEach((p) => { svg += `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.se).toFixed(1)}" r="4.5" fill="#032f3c" stroke="#fff" stroke-width="0.8"/>`; });
  filled.forEach((p) => { svg += `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.se).toFixed(1)}" r="4.5" fill="#fff" stroke="#ca3737" stroke-width="1.6"/>`; });
  // axes
  svg += L(m.l, H - m.b, W - m.r, H - m.b) + L(m.l, m.t, m.l, H - m.b);
  const back = M.ratio ? Math.exp : M.back;
  const ticks = M.ratio ? logTicks(Math.exp(lo), Math.exp(hi)).map(Math.log) : niceTicks(lo, hi, 6);
  ticks.filter((t) => t >= lo && t <= hi).forEach((t) => { svg += L(X(t), H - m.b, X(t), H - m.b + 5) + T(X(t), H - m.b + 7 + fs, tickLabel(+back(t).toPrecision(3)), { size: fs * 0.9, anchor: 'middle' }); });
  niceTicks(0, maxSE, 5).filter((t) => t <= maxSE).forEach((t) => { svg += L(m.l - 5, Y(t), m.l, Y(t)) + T(m.l - 8, Y(t) + 4, tickLabel(+t.toPrecision(3)), { size: fs * 0.9, anchor: 'end' }); });
  svg += T((m.l + W - m.r) / 2, H - 12, o.xlab ?? `${measureName(M, o)}${M.ratio ? figText(o).log : ''}`, { size: fs, anchor: 'middle' });
  svg += `<text transform="translate(16 ${(m.t + H - m.b) / 2}) rotate(-90)" font-size="${fs}" text-anchor="middle" fill="#111">Standard error</text>`;
  if (o.contour) svg += T(W - m.r - 4, m.t + 14, figText(o).contour, { size: fs * 0.8, anchor: 'end', fill: '#333' });
  if (filled.length) svg += T(W - m.r - 4, m.t + (o.contour ? 30 : 14), figText(o).filled, { size: fs * 0.8, anchor: 'end', fill: '#ca3737' });
  return svg + '</svg>';
}

/* ======================================================================================
 * Scatter-type plots: Baujat and bubble (meta-regression)
 * ==================================================================================== */
function scatterFrame(o, xs, ys) {
  const W = o.width ?? 560, H = o.height ?? 440, m = { l: 66, r: 24, t: o.title ? 40 : 18, b: 56 }, fs = o.fontSize ?? 12;
  let [x1, x2] = [Math.min(...xs), Math.max(...xs)], [y1, y2] = [Math.min(...ys), Math.max(...ys)];
  if (x1 === x2) { x1 -= 1; x2 += 1; } if (y1 === y2) { y1 -= 1; y2 += 1; }
  const px = (x2 - x1) * 0.08, py = (y2 - y1) * 0.08; x1 -= px; x2 += px; y1 -= py; y2 += py;
  if (o.zeroBase) { x1 = Math.min(x1, 0); y1 = Math.min(y1, 0); }
  const X = (v) => m.l + ((v - x1) / (x2 - x1)) * (W - m.l - m.r), Y = (v) => H - m.b - ((v - y1) / (y2 - y1)) * (H - m.t - m.b);
  let svg = svgOpen(W, H);
  if (o.title) svg += T(m.l, 24, o.title, { size: fs * 1.1, bold: true });
  svg += L(m.l, H - m.b, W - m.r, H - m.b) + L(m.l, m.t, m.l, H - m.b);
  niceTicks(x1, x2, 6).filter((t) => t >= x1 && t <= x2).forEach((t) => { svg += L(X(t), H - m.b, X(t), H - m.b + 5) + T(X(t), H - m.b + 7 + fs, tickLabel(+t.toPrecision(4)), { size: fs * 0.9, anchor: 'middle' }); });
  niceTicks(y1, y2, 6).filter((t) => t >= y1 && t <= y2).forEach((t) => { svg += L(m.l - 5, Y(t), m.l, Y(t)) + T(m.l - 8, Y(t) + 4, tickLabel(+(o.yBack ? o.yBack(t) : t).toPrecision(3)), { size: fs * 0.9, anchor: 'end' }); });
  svg += T((m.l + W - m.r) / 2, H - 12, o.xlab ?? '', { size: fs, anchor: 'middle' });
  svg += `<text transform="translate(16 ${(m.t + H - m.b) / 2}) rotate(-90)" font-size="${fs}" text-anchor="middle" fill="#111">${esc(o.ylab ?? '')}</text>`;
  return { svg, X, Y, x1, x2, y1, y2, fs };
}
export function baujatSVG(points, o = {}) {
  const f = scatterFrame({ ...o, zeroBase: true, xlab: o.xlab ?? figText(o).baujatX, ylab: o.ylab ?? figText(o).baujatY }, points.map((p) => p.x), points.map((p) => p.y));
  let svg = f.svg;
  points.forEach((p) => { svg += `<circle cx="${f.X(p.x).toFixed(1)}" cy="${f.Y(p.y).toFixed(1)}" r="4.5" fill="#032f3c"/>` + T(f.X(p.x) + 7, f.Y(p.y) - 6, p.label, { size: f.fs * 0.85 }); });
  return svg + '</svg>';
}
export function bubbleSVG(mr, res, o = {}) {
  const M = MEASURES[res.measure], back = M.back;
  const xs = mr.points.map((p) => p.x), grid = Array.from({ length: 41 }, (_, i) => Math.min(...xs) + (i / 40) * (Math.max(...xs) - Math.min(...xs)));
  const pred = grid.map((x) => ({ x, ...mr.predict(x) }));
  const ysB = [...mr.points.map((p) => back(p.y)), ...pred.map((p) => back(p.lo)), ...pred.map((p) => back(p.hi))];
  const f = scatterFrame({ ...o, ylab: o.ylab ?? measureName(M, o) }, xs, ysB);
  let svg = f.svg;
  const band = pred.map((p) => `${f.X(p.x).toFixed(1)},${f.Y(back(p.hi)).toFixed(1)}`).join(' ') + ' ' + [...pred].reverse().map((p) => `${f.X(p.x).toFixed(1)},${f.Y(back(p.lo)).toFixed(1)}`).join(' ');
  svg += `<polygon points="${band}" fill="#032f3c" fill-opacity="0.12"/>`;
  svg += `<polyline points="${pred.map((p) => `${f.X(p.x).toFixed(1)},${f.Y(back(p.est)).toFixed(1)}`).join(' ')}" fill="none" stroke="#ca3737" stroke-width="2"/>`;
  const wmax = Math.max(...mr.points.map((p) => p.w));
  mr.points.forEach((p) => { const r = 4 + 14 * Math.sqrt(p.w / wmax); svg += `<circle cx="${f.X(p.x).toFixed(1)}" cy="${f.Y(back(p.y)).toFixed(1)}" r="${r.toFixed(1)}" fill="#032f3c" fill-opacity="0.35" stroke="#032f3c"/>`; });
  if (o.labels) mr.points.forEach((p) => { svg += T(f.X(p.x) + 6, f.Y(back(p.y)) - 8, p.label, { size: f.fs * 0.8 }); });
  return svg + '</svg>';
}

/* ======================================================================================
 * Network graph
 * ==================================================================================== */
export function networkSVG(nma, o = {}) {
  const W = o.width ?? 560, H = o.height ?? 520, fs = o.fontSize ?? 13, cx = W / 2, cy = H / 2 + (o.title ? 10 : 0), R = Math.min(W, H) / 2 - 90;
  const t = nma.trts, n = t.length;
  const pos = Object.fromEntries(t.map((tr, i) => [tr, { x: cx + R * Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / n), y: cy + R * Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / n) }]));
  const kmax = Math.max(...nma.edges.map((e) => e.k));
  const nmax = Math.max(...Object.values(nma.nodeN), 1);
  let svg = svgOpen(W, H);
  if (o.title) svg += T(20, 28, o.title, { size: fs * 1.1, bold: true });
  nma.edges.forEach((e) => {
    const a = pos[e.a], b = pos[e.b];
    svg += `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="#032f3c" stroke-opacity="0.75" stroke-width="${(1.5 + 9 * (e.k / kmax)).toFixed(1)}" stroke-linecap="round"/>`;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    svg += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="${fs * 0.85}" fill="#fff" stroke="#032f3c"/>` + T(mx, my + fs * 0.35, e.k, { size: fs * 0.85, anchor: 'middle', bold: true });
  });
  t.forEach((tr) => {
    const p = pos[tr], r = 8 + 18 * Math.sqrt((nma.nodeN[tr] || nmax / 4) / nmax);
    svg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r.toFixed(1)}" fill="#ca3737" stroke="#fff" stroke-width="2"/>`;
    const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1;
    const lx = p.x + (dx / d) * (r + 14), ly = p.y + (dy / d) * (r + 14) + fs * 0.35;
    svg += T(lx, ly, (o.labels && o.labels[tr]) || tr, { size: fs, bold: true, anchor: Math.abs(dx) < 10 ? 'middle' : dx > 0 ? 'start' : 'end' });
  });
  svg += T(20, H - 14, figText(o).netNote, { size: fs * 0.78, fill: '#444' });
  return svg + '</svg>';
}

/* ======================================================================================
 * Risk of bias: traffic light + summary bar chart
 * rob: { domains: [names], studies: [{ name, judgements: [..], overall }] }
 * ==================================================================================== */
export const ROB_LEVELS = {
  rob2: { Low: ['Rendah', '#2e7d32', '+'], 'Some concerns': ['Beberapa kekhawatiran', '#f2b01e', '–'], High: ['Tinggi', '#c62828', '×'], 'No information': ['Tidak ada informasi', '#9e9e9e', '?'] },
  robins: { Low: ['Rendah', '#2e7d32', '+'], Moderate: ['Sedang', '#f2b01e', '–'], Serious: ['Serius', '#e65100', '!'], Critical: ['Kritis', '#7b1f1f', '×'], 'No information': ['Tidak ada informasi', '#9e9e9e', '?'] },
  ephpp: { Strong: ['Kuat', '#2e7d32', 'S'], Moderate: ['Sedang', '#f2b01e', 'M'], Weak: ['Lemah', '#c62828', 'W'], 'N/A': ['Tidak berlaku', '#9e9e9e', '–'] },
  nos: { Good: ['Baik', '#2e7d32', '+'], Fair: ['Cukup', '#f2b01e', '–'], Poor: ['Buruk', '#c62828', '×'] },
};
const levelLabel = (k, v, o) => (o && o.lang === 'id' ? v[0] : k === 'N/A' ? 'Not applicable' : k);
export function robTrafficSVG(rob, scheme = 'rob2', o = {}) {
  const lv = ROB_LEVELS[scheme], fs = o.fontSize ?? 12, cell = 38, labelW = Math.max(...rob.studies.map((s) => textWidth(s.name, fs))) + 24;
  const cols = [...rob.domains.map((_, i) => `D${i + 1}`), figText(o).robOverall];
  const legendW = Math.max(...Object.entries(lv).map(([k, v]) => textWidth(levelLabel(k, v, o), fs * 0.9))) + 60;
  const domW = Math.max(...rob.domains.map((d, i) => textWidth(`D${i + 1}: ${d}`, fs * 0.88))) + 30;
  const W = Math.max(labelW + cols.length * cell + 30 + legendW, domW), legendH = (rob.domains.length + 1) * fs * 1.45 + 20;
  const y0 = (o.title ? 40 : 10) + 70;
  const H = y0 + rob.studies.length * cell + legendH;
  let svg = svgOpen(W, H);
  if (o.title) svg += T(14, 24, o.title, { size: fs * 1.1, bold: true });
  cols.forEach((c, i) => { const x = labelW + i * cell + cell / 2; svg += `<text transform="translate(${x.toFixed(1)} ${y0 - 12}) rotate(-40)" font-size="${fs}" font-weight="bold" fill="#111">${esc(c)}</text>`; });
  rob.studies.forEach((s, r) => {
    const cy = y0 + r * cell + cell / 2;
    svg += T(labelW - 12, cy + fs * 0.35, s.name, { size: fs, anchor: 'end' });
    [...s.judgements, s.overall].forEach((j, i) => {
      const L0 = lv[j] || ['?', '#e0e0e0', ''];
      const cx = labelW + i * cell + cell / 2;
      svg += `<circle cx="${cx}" cy="${cy}" r="${cell * 0.38}" fill="${L0[1]}"/>` + T(cx, cy + fs * 0.4, L0[2], { size: fs * 1.05, bold: true, anchor: 'middle', fill: '#fff' });
    });
  });
  let ly = y0 + rob.studies.length * cell + 24;
  rob.domains.forEach((d, i) => { svg += T(14, ly, `D${i + 1}: ${d}`, { size: fs * 0.88, fill: '#333' }); ly += fs * 1.45; });
  let lx = labelW + cols.length * cell + 24, ly2 = y0;
  svg += T(lx, ly2 - 10, figText(o).judgement, { size: fs, bold: true });
  Object.entries(lv).forEach(([k, v]) => { svg += `<circle cx="${lx + 8}" cy="${ly2 + 8}" r="8" fill="${v[1]}"/>` + T(lx + 22, ly2 + 12, levelLabel(k, v, o), { size: fs * 0.9 }); ly2 += 24; });
  return svg + '</svg>';
}
export function robSummarySVG(rob, scheme = 'rob2', o = {}) {
  const lv = ROB_LEVELS[scheme], fs = o.fontSize ?? 12, keys = Object.keys(lv);
  const rowsD = [...rob.domains, figText(o).robOverallRow];
  const labelW = Math.max(...rowsD.map((d) => textWidth(d, fs))) + 20, barW = 420, rowH = 26;
  const H = 40 + rowsD.length * rowH + 60, W = labelW + barW + 40;
  let svg = svgOpen(W, H), y = 30;
  rowsD.forEach((d, i) => {
    const vals = rob.studies.map((s) => (i < rob.domains.length ? s.judgements[i] : s.overall));
    let x = labelW;
    svg += T(labelW - 10, y + rowH * 0.62, d, { size: fs, anchor: 'end', bold: i === rob.domains.length });
    keys.forEach((k) => { const c = vals.filter((v) => v === k).length; if (!c) return; const w = (c / vals.length) * barW; svg += `<rect x="${x.toFixed(1)}" y="${y + 3}" width="${w.toFixed(1)}" height="${rowH - 6}" fill="${lv[k][1]}"/>`; if (w > 28) svg += T(x + w / 2, y + rowH * 0.64, `${Math.round((100 * c) / vals.length)}%`, { size: fs * 0.82, anchor: 'middle', fill: '#fff', bold: true }); x += w; });
    y += rowH;
  });
  [0, 25, 50, 75, 100].forEach((p) => { svg += T(labelW + (p / 100) * barW, y + 16, p + '%', { size: fs * 0.85, anchor: 'middle' }); });
  let lx = labelW; y += 36;
  keys.forEach((k) => { svg += `<rect x="${lx}" y="${y - 11}" width="14" height="14" fill="${lv[k][1]}"/>` + T(lx + 19, y, levelLabel(k, lv[k], o), { size: fs * 0.9 }); lx += textWidth(levelLabel(k, lv[k], o), fs * 0.9) + 44; });
  return svg + '</svg>';
}

/* ======================================================================================
 * PRISMA 2020 flow diagram (new reviews, databases and registers + other methods)
 * ==================================================================================== */
export function prismaSVG(p, o = {}) {
  const fs = o.fontSize ?? 12, W = 980, boxW = 330, gap = 46, lh = fs * 1.35;
  const wrap = (txt, w) => { const out = []; String(txt).split('\n').forEach((para) => { let line = ''; para.split(' ').forEach((wd) => { const t = line ? line + ' ' + wd : wd; if (textWidth(t, fs) > w - 20) { if (line) out.push(line); line = wd; } else line = t; }); out.push(line); }); return out; };
  const box = (x, y, w, lines, fill = '#fff', bold = false) => { const h = lines.length * lh + 16; let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#032f3c" stroke-width="1.2" rx="3"/>`; lines.forEach((l, i) => { s += T(x + 10, y + 8 + fs + i * lh, l, { size: fs, bold: bold && i === 0 }); }); return { s, h }; };
  const n = (v) => (v === '' || v == null ? 'n = …' : `n = ${v}`);
  const leftX = 140, rightX = leftX + boxW + gap;
  const otherX = rightX + boxW + gap;
  const other = o.other ?? (p.other_identified != null && p.other_identified !== '');
  const width = other ? otherX + 260 : rightX + boxW + 20;
  let svg = '', y = 64;
  // PRISMA 2020 wording (Page et al. 2021, BMJ 372:n71; template CC BY 4.0); Indonesian is a translation
  const id = o.lang === 'id';
  const tp = id
    ? { stages: ['Identifikasi', 'Skrining', 'Inklusi'], idL: 'Rekaman diidentifikasi dari:\nDatabase (#1)\nRegister (#2)', idR: 'Rekaman dihapus sebelum skrining:\nDuplikat (#1)\nDitandai tidak layak oleh alat otomasi (#2)\nDihapus karena alasan lain (#3)', sc: 'Rekaman diskrining\n(#1)', scx: 'Rekaman dieksklusi\n(#1)', rs: 'Laporan dicari untuk diambil\n(#1)', rnr: 'Laporan tidak dapat diambil\n(#1)', el: 'Laporan dinilai kelayakannya\n(#1)', ex: 'Laporan dieksklusi:', exDefault: 'Alasan 1 (n = …)\nAlasan 2 (n = …)', inc: 'Studi diinklusi dalam tinjauan\n(#1)\nLaporan dari studi yang diinklusi\n(#2)', incMeta: 'Studi dalam meta-analisis (#1)', o1: 'Rekaman dari metode lain:\nWebsite (#1)\nOrganisasi (#2)\nPenelusuran sitasi (#3)', o2: 'Laporan dicari (metode lain)\n(#1)\nTidak dapat diambil (#2)\nDinilai kelayakan (#3)\nDieksklusi (#4)', head: 'Identifikasi studi melalui database dan register', headOther: 'Identifikasi melalui metode lain' }
    : { stages: ['Identification', 'Screening', 'Included'], idL: 'Records identified from:\nDatabases (#1)\nRegisters (#2)', idR: 'Records removed before screening:\nDuplicate records removed (#1)\nRecords marked as ineligible by automation tools (#2)\nRecords removed for other reasons (#3)', sc: 'Records screened\n(#1)', scx: 'Records excluded\n(#1)', rs: 'Reports sought for retrieval\n(#1)', rnr: 'Reports not retrieved\n(#1)', el: 'Reports assessed for eligibility\n(#1)', ex: 'Reports excluded:', exDefault: 'Reason 1 (n = …)\nReason 2 (n = …)', inc: 'Studies included in review\n(#1)\nReports of included studies\n(#2)', incMeta: 'Studies included in meta-analysis (#1)', o1: 'Records identified from other methods:\nWebsites (#1)\nOrganisations (#2)\nCitation searching (#3)', o2: 'Reports sought for retrieval (other methods)\n(#1)\nReports not retrieved (#2)\nReports assessed for eligibility (#3)\nReports excluded (#4)', head: 'Identification of studies via databases and registers', headOther: 'Identification of studies via other methods' };
  const fill = (tpl, ...vals) => vals.reduce((t, v, i) => t.replace(`#${i + 1}`, n(v)), tpl);
  const stages = tp.stages.map((l) => [l, 0]);
  // identification
  const idL = box(leftX, y, boxW, wrap(fill(tp.idL, p.databases, p.registers), boxW));
  const idR = box(rightX, y, boxW, wrap(fill(tp.idR, p.duplicates, p.automation, p.removed_other), boxW));
  svg += idL.s + idR.s;
  const h1 = Math.max(idL.h, idR.h); stages[0][1] = [y, y + h1];
  svg += arrowH(leftX + boxW, y + idL.h / 2, rightX);
  y += h1 + 40;
  const sc = box(leftX, y, boxW, wrap(fill(tp.sc, p.screened), boxW));
  const scx = box(rightX, y, boxW, wrap(fill(tp.scx, p.excluded_screen), boxW));
  svg += arrowV(leftX + boxW / 2, y - 40, y) + sc.s + scx.s + arrowH(leftX + boxW, y + sc.h / 2, rightX);
  const ys = y; y += Math.max(sc.h, scx.h) + 30;
  const rs = box(leftX, y, boxW, wrap(fill(tp.rs, p.sought), boxW));
  const rnr = box(rightX, y, boxW, wrap(fill(tp.rnr, p.not_retrieved), boxW));
  svg += arrowV(leftX + boxW / 2, y - 30, y) + rs.s + rnr.s + arrowH(leftX + boxW, y + rs.h / 2, rightX);
  y += Math.max(rs.h, rnr.h) + 30;
  const el = box(leftX, y, boxW, wrap(fill(tp.el, p.assessed), boxW));
  const exReasons = String(p.excluded_reasons || '').split('\n').filter(Boolean);
  const ex = box(rightX, y, boxW, wrap(`${tp.ex}\n${exReasons.length ? exReasons.join('\n') : tp.exDefault}`, boxW));
  svg += arrowV(leftX + boxW / 2, y - 30, y) + el.s + ex.s + arrowH(leftX + boxW, y + el.h / 2, rightX);
  stages[1][1] = [ys, y + Math.max(el.h, ex.h)];
  y += Math.max(el.h, ex.h) + 40;
  const inc = box(leftX, y, boxW, wrap(fill(tp.inc, p.studies, p.reports) + (p.meta !== '' && p.meta != null ? '\n' + fill(tp.incMeta, p.meta) : ''), boxW), '#eef4f6', true);
  svg += arrowV(leftX + boxW / 2, y - 40, y) + inc.s;
  stages[2][1] = [y, y + inc.h];
  if (other) {
    const oy = 64;
    const o1 = box(otherX, oy, 240, wrap(fill(tp.o1, p.other_websites, p.other_orgs, p.other_identified), 240));
    const o2 = box(otherX, ys + (rs.h + 30) - 0, 240, wrap(fill(tp.o2, p.other_sought, p.other_not_retrieved, p.other_assessed, p.other_excluded), 240));
    svg += o1.s + o2.s + arrowV(otherX + 120, oy + o1.h, ys + rs.h + 30) + `<path d="M${otherX + 120},${ys + rs.h + 30 + o2.h} L${otherX + 120},${y + inc.h / 2} L${leftX + boxW + 4},${y + inc.h / 2}" fill="none" stroke="#032f3c" stroke-width="1.2" marker-end="url(#ah)"/>`;
  }
  const H = y + inc.h + 30;
  let side = '';
  stages.forEach(([lab, [a, b]]) => { side += `<rect x="20" y="${a}" width="34" height="${b - a}" fill="#032f3c" rx="3"/><text transform="translate(${42} ${(a + b) / 2}) rotate(-90)" font-size="${fs}" font-weight="bold" fill="#fff" text-anchor="middle">${lab}</text>`; });
  const head = T(leftX, 36, o.title ?? tp.head, { size: fs * 1.08, bold: true }) + (other ? T(otherX, 36, tp.headOther, { size: fs * 1.08, bold: true }) : '');
  return svgOpen(Math.max(W, width), H) + '<defs><marker id="ah" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 Z" fill="#032f3c"/></marker></defs>' + head + side + svg + '</svg>';
  function arrowV(x, y1, y2) { return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2 - 2}" stroke="#032f3c" stroke-width="1.2" marker-end="url(#ah)"/>`; }
  function arrowH(x1, yy, x2) { return `<line x1="${x1}" y1="${yy}" x2="${x2 - 2}" y2="${yy}" stroke="#032f3c" stroke-width="1.2" marker-end="url(#ah)"/>`; }
}

/* ======================================================================================
 * Export helpers (browser only)
 * ==================================================================================== */
export function downloadSVG(svg, name) {
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function downloadPNG(svg, name, scale = 3) {
  const img = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = img.width * scale; c.height = img.height * scale;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.scale(scale, scale); g.drawImage(img, 0, 0);
    c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); }, 'image/png');
    URL.revokeObjectURL(url);
  };
  img.src = url;
}
