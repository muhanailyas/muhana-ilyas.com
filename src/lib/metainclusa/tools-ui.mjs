// MetaInclusa tools: network meta-analysis (two-arm studies), risk-of-bias plots, PRISMA 2020.
import * as E from './engine.mjs';
import * as P from './plots.mjs';
import { netmeta } from './nma.mjs';
import { parseTable } from './generator-ui.mjs';

const LANG_SEL = `<label class="mn-field">Bahasa label gambar<select data-k="lang"><option value="en">English (untuk jurnal)</option><option value="id">Indonesia (skripsi, presentasi)</option></select></label>`;
const h = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fig = (svg, name) => `<div class="mn-fig">${svg}</div><p class="mn-dl"><button type="button" class="textbtn" data-svg="${name}">Unduh SVG</button> <button type="button" class="textbtn" data-png="${name}">Unduh PNG</button></p>`;
function bind(root, svgs) {
  root.querySelectorAll('[data-svg]').forEach((b) => (b.onclick = () => P.downloadSVG(svgs[b.dataset.svg], b.dataset.svg + '.svg')));
  root.querySelectorAll('[data-png]').forEach((b) => (b.onclick = () => P.downloadPNG(svgs[b.dataset.png], b.dataset.png + '.png', 4)));
}

/* =====================================================================================
 * Network meta-analysis
 * =================================================================================== */
// Example: Senn et al. (2013) diabetes network from R netmeta (data(Senn2013)), two-arm studies only,
// exported by scripts/metainclusa-ref-nma.R to public/uploads/files/metainclusa/data/nma_senn2013_dua_lengan.csv
const NMA_EXAMPLE_URL = '/uploads/files/metainclusa/data/nma_senn2013_dua_lengan.csv';
async function nmaExample() {
  const t = await fetch(NMA_EXAMPLE_URL).then((r) => r.text());
  const [hd, ...rows] = t.trim().split(/\r?\n/);
  return ['studi\tintervensi_1\tintervensi_2\tTE\tSE', ...rows.map((r) => r.replace(/"/g, '').split(',').join('\t'))].join('\n');
}

export function mountNMA(root) {
  root.innerHTML = `<div class="mn-gen">
    <div class="mn-gen-grid">
      <section class="mn-panel"><h3 class="mn-h">1. Data perbandingan</h3>
        <label class="mn-field">Format data<select data-k="fmt"><option value="te">Efek + SE per perbandingan (TE, SE)</option><option value="bin">Biner: kejadian & n tiap lengan</option><option value="cont">Kontinu: rerata, SD, n tiap lengan</option></select></label>
        <label class="mn-field">Ukuran efek<select data-k="sm"></select></label>
        <label class="mn-field">Tempel tabel (satu baris = satu studi dua lengan)<textarea data-k="data" rows="10" spellcheck="false"></textarea></label>
        <p class="mn-hint" data-out="hint"></p>
        <p><button type="button" class="textbtn" data-act="ex">Muat contoh (Senn 2013, diabetes)</button></p>
      </section>
      <section class="mn-panel"><h3 class="mn-h">2. Pengaturan</h3>
        <label class="mn-field">Intervensi pembanding (referensi)<select data-k="ref"></select></label>
        <label class="mn-field">Model<select data-k="model"><option value="random">Efek acak</option><option value="common">Efek tetap</option></select></label>
        ${LANG_SEL}
        <label class="mn-field">Nilai yang lebih kecil berarti<select data-k="small"><option value="good">lebih baik (mis. HbA1c, mortalitas)</option><option value="bad">lebih buruk (mis. angka kesembuhan)</option></select></label>
        <p class="mn-note">Versi beta: hanya studi dua lengan. Untuk studi multi-lengan, konsistensi lokal (node-splitting) dan uji inkonsistensi global, gunakan R <code>netmeta</code> (lihat tutorial NMA).</p>
      </section>
    </div><div class="mn-out" data-out="res"></div></div>`;
  const q = (s) => root.querySelector(s), st = { fmt: 'te', sm: 'MD', ref: '', model: 'random', small: 'good', lang: 'en' };
  const SMS = { te: ['MD', 'SMD', 'OR', 'RR', 'HR'], bin: ['OR', 'RR', 'RD'], cont: ['MD', 'SMD'] };
  const COLS = { te: 'studi, intervensi_1, intervensi_2, TE, SE (TE = efek intervensi_1 dibanding intervensi_2; untuk OR/RR/HR isi log-nya)', bin: 'studi, intervensi_1, intervensi_2, kejadian_1, n_1, kejadian_2, n_2', cont: 'studi, intervensi_1, intervensi_2, mean_1, sd_1, n_1, mean_2, sd_2, n_2' };
  function sync() {
    q('[data-k="sm"]').innerHTML = SMS[st.fmt].map((m) => `<option>${m}</option>`).join('');
    if (!SMS[st.fmt].includes(st.sm)) st.sm = SMS[st.fmt][0];
    q('[data-k="sm"]').value = st.sm; q('[data-out="hint"]').innerHTML = `Kolom: <code>${COLS[st.fmt]}</code>`;
  }
  function comps() {
    const lines = q('[data-k="data"]').value.replace(/\r/g, '').split('\n').filter((l) => l.trim());
    const d = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : ',';
    const num = (x) => +String(x).replace(',', d === ',' ? ',' : '.');
    const body = lines.slice(isNaN(num(lines[0].split(d)[3])) ? 1 : 0).map((l) => l.split(d).map((c) => c.trim()));
    return body.map((c) => {
      const [studi, t1, t2, ...v] = c; const x = v.map(num);
      let yi, vi, n1 = null, n2 = null;
      if (st.fmt === 'te') { yi = x[0]; vi = x[1] * x[1]; }
      else {
        const type = st.fmt === 'bin' ? 'bin' : 'cont';
        const s = E.computeEffects(type, st.sm, [{ studi, values: x }])[0];
        yi = s.yi; vi = s.vi; n1 = type === 'bin' ? x[1] : x[2]; n2 = type === 'bin' ? x[3] : x[5];
      }
      return { studi, t1, t2, yi, vi, n1, n2, n: (n1 || 0) + (n2 || 0) };
    }).filter((c) => c.t1 && c.t2 && Number.isFinite(c.yi) && c.vi > 0);
  }
  function run() {
    const out = q('[data-out="res"]');
    let C; try { C = comps(); } catch { C = []; }
    if (C.length < 2) { out.innerHTML = '<p class="meta">Masukkan minimal dua perbandingan.</p>'; return; }
    const trts = [...new Set(C.flatMap((c) => [c.t1, c.t2]))].sort();
    const sel = q('[data-k="ref"]'); const prev = st.ref;
    sel.innerHTML = trts.map((t) => `<option>${h(t)}</option>`).join('');
    st.ref = trts.includes(prev) ? prev : trts.includes('plac') ? 'plac' : trts[0]; sel.value = st.ref;
    let r; try { r = netmeta(C, { reference: st.ref, smallValues: st.small }); } catch (e) { out.innerHTML = `<p class="mn-err">${h(e.message)}</p>`; return; }
    const M = r[st.model], ratio = ['OR', 'RR', 'HR'].includes(st.sm), back = ratio ? Math.exp : (x) => x;
    const fmt = (x) => E.fmt(back(x), 2);
    const tx = P.figText({ lang: st.lang });
    const svgs = { jaringan: P.networkSVG(r, { title: tx.network, lang: st.lang }) };
    const fake = { measure: ratio ? (st.sm === 'HR' ? 'HR' : st.sm) : st.sm };
    const items = M.vsRef.filter((v) => v.trt !== r.ref).sort((a, b) => a.est - b.est).map((v) => ({ label: `${v.trt} vs ${r.ref}`, est: v.est, lo: v.lo, hi: v.hi, extra: [E.fmt(M.pscore[r.trts.indexOf(v.trt)], 2)] }));
    svgs['forest-nma'] = P.miniForestSVG(items, fake, { lang: st.lang, heads: ['P-score'], labelHead: tx.comparison, title: `${tx.allVs} ${r.ref} (${st.model === 'random' ? tx.random2 : tx.common2})` });
    const order = r.trts.map((t, i) => [t, M.pscore[i]]).sort((a, b) => b[1] - a[1]);
    const league = `<div class="mn-scroll"><table class="mn-table mn-league"><tbody>${order.map(([a], i) => `<tr>${order.map(([b], j) => i === j ? `<th>${h(a)}</th>` : `<td>${j > i ? '' : (() => { const p = M.league[r.trts.indexOf(a)][r.trts.indexOf(b)]; return `${fmt(p.est)}<br><small>(${fmt(p.lo)} – ${fmt(p.hi)})</small>`; })()}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    out.innerHTML = `<h3 class="mn-h">3. Hasil</h3>
      <div class="mn-cards"><div class="mn-card"><span>Studi / perbandingan</span><strong>${r.k} / ${r.m}</strong><em>${r.trts.length} intervensi</em></div>
      <div class="mn-card"><span>Heterogenitas (Q)</span><strong>${E.fmt(r.Q, 2)}</strong><em>df = ${r.df}, p = ${E.fmtP(r.pQ)}</em></div>
      <div class="mn-card"><span>I² / τ²</span><strong>${E.fmt(100 * r.I2, 1)}%</strong><em>τ² = ${E.fmt(r.tau2, 4)}</em></div></div>
      ${fig(svgs.jaringan, 'jaringan')}${fig(svgs['forest-nma'], 'forest-nma')}
      <h4>Peringkat (P-score)</h4><table class="mn-table"><thead><tr><th>Peringkat</th><th>Intervensi</th><th>P-score</th></tr></thead><tbody>${order.map(([t, p], i) => `<tr><td>${i + 1}</td><td>${h(t)}</td><td>${E.fmt(p, 3)}</td></tr>`).join('')}</tbody></table>
      <p class="mn-hint">P-score (0–1) setara SUCRA: peluang rata-rata suatu intervensi lebih baik daripada intervensi lain. Peringkat bukan bukti klinis yang berdiri sendiri; selalu baca bersama besar efek dan kepastian bukti (CINeMA/GRADE).</p>
      <h4>Tabel liga (league table)</h4>${league}
      <p class="mn-hint">Sel = efek intervensi di <strong>baris</strong> dibanding intervensi di <strong>kolom</strong> (${ratio ? st.sm : 'selisih'}; 95% CI).</p>`;
    bind(out, svgs);
  }
  root.addEventListener('change', (e) => { const k = e.target.dataset.k; if (k) { st[k] = e.target.value; if (k === 'fmt') sync(); run(); } });
  root.addEventListener('input', (e) => { if (e.target.dataset.k === 'data') run(); });
  const loadEx = async () => { st.fmt = 'te'; st.sm = 'MD'; q('[data-k="fmt"]').value = 'te'; sync(); q('[data-k="data"]').value = await nmaExample(); run(); };
  root.addEventListener('click', (e) => { if (e.target.dataset.act === 'ex') loadEx(); });
  sync(); loadEx();
}

/* =====================================================================================
 * Risk of bias plots
 * =================================================================================== */
const ROB_TOOLS = {
  rob2: { label: 'RoB 2 (uji acak)', domains: ['Proses randomisasi', 'Deviasi dari intervensi', 'Data luaran yang hilang', 'Pengukuran luaran', 'Seleksi hasil yang dilaporkan'], domainsEn: ['Randomization process', 'Deviations from intended interventions', 'Missing outcome data', 'Measurement of the outcome', 'Selection of the reported result'], example: 'studi\tD1\tD2\tD3\tD4\tD5\tKeseluruhan\nStudi A 2019\tLow\tLow\tSome concerns\tLow\tLow\tSome concerns\nStudi B 2020\tLow\tSome concerns\tLow\tLow\tLow\tSome concerns\nStudi C 2021\tLow\tLow\tHigh\tLow\tLow\tHigh\nStudi D 2023\tLow\tLow\tLow\tLow\tLow\tLow' },
  robins: { label: 'ROBINS-I (non-acak)', domains: ['Perancu', 'Seleksi partisipan', 'Klasifikasi intervensi', 'Deviasi intervensi', 'Data hilang', 'Pengukuran luaran', 'Seleksi hasil'], domainsEn: ['Confounding', 'Selection of participants', 'Classification of interventions', 'Deviations from intended interventions', 'Missing data', 'Measurement of outcomes', 'Selection of the reported result'], example: 'studi\tD1\tD2\tD3\tD4\tD5\tD6\tD7\tKeseluruhan\nStudi A 2020\tModerate\tLow\tLow\tLow\tLow\tModerate\tLow\tModerate\nStudi B 2021\tSerious\tModerate\tLow\tLow\tModerate\tLow\tLow\tSerious\nStudi C 2023\tLow\tLow\tLow\tLow\tLow\tLow\tLow\tLow' },
  ephpp: { label: 'EPHPP', domains: ['Bias seleksi', 'Desain studi', 'Perancu', 'Blinding', 'Metode pengumpulan data', 'Withdrawal/dropout'], domainsEn: ['Selection bias', 'Study design', 'Confounders', 'Blinding', 'Data collection methods', 'Withdrawals and dropouts'], example: 'studi\tD1\tD2\tD3\tD4\tD5\tD6\tKeseluruhan\nDejgaard 2018\tModerate\tWeak\tWeak\tWeak\tModerate\tN/A\tWeak\nPelliccia 2020\tModerate\tModerate\tWeak\tWeak\tModerate\tN/A\tWeak\nMacNamara 2023\tModerate\tStrong\tWeak\tModerate\tStrong\tModerate\tModerate\nLampert 2023\tModerate\tModerate\tWeak\tModerate\tModerate\tWeak\tWeak' },
  nos: { label: 'Newcastle-Ottawa (kategori)', domains: ['Seleksi', 'Komparabilitas', 'Luaran/paparan'], domainsEn: ['Selection', 'Comparability', 'Outcome/exposure'], example: 'studi\tD1\tD2\tD3\tKeseluruhan\nStudi A 2019\tGood\tFair\tGood\tGood\nStudi B 2021\tFair\tPoor\tGood\tFair' },
};
const ALIAS = { rendah: 'Low', low: 'Low', 'beberapa kekhawatiran': 'Some concerns', 'some concerns': 'Some concerns', sedang: 'Moderate', moderate: 'Moderate', tinggi: 'High', high: 'High', serius: 'Serious', serious: 'Serious', kritis: 'Critical', critical: 'Critical', 'no information': 'No information', 'tidak ada informasi': 'No information', ni: 'No information', strong: 'Strong', kuat: 'Strong', weak: 'Weak', lemah: 'Weak', 'n/a': 'N/A', na: 'N/A', good: 'Good', baik: 'Good', fair: 'Fair', cukup: 'Fair', poor: 'Poor', buruk: 'Poor' };
export function mountRoB(root) {
  root.innerHTML = `<div class="mn-gen"><div class="mn-gen-grid">
    <section class="mn-panel"><h3 class="mn-h">1. Penilaian</h3>
      <label class="mn-field">Alat penilaian<select data-k="tool">${Object.entries(ROB_TOOLS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select></label>
      <label class="mn-field">Tempel tabel (studi, D1…Dn, Keseluruhan)<textarea data-k="data" rows="8" spellcheck="false"></textarea></label>
      <p class="mn-hint" data-out="hint"></p><p class="mn-hint">Contoh EPHPP berasal dari Tabel 2 Cantika dkk. (2025) <em>Egypt Heart J</em> 77:45. Contoh lain memakai studi rekaan (Studi A, B, …) sebagai ilustrasi format.</p></section>
    <section class="mn-panel"><h3 class="mn-h">2. Nama domain</h3><label class="mn-field">Satu domain per baris (boleh diubah)<textarea data-k="domains" rows="8"></textarea></label>
      <label class="mn-field">Judul gambar<input type="text" data-k="title"></label>${LANG_SEL}</section>
  </div><div class="mn-out" data-out="res"></div></div>`;
  const q = (s) => root.querySelector(s);
  const lang = () => q('[data-k="lang"]').value;
  const domainsOf = (t, l) => (l === 'id' ? t.domains : t.domainsEn).join('\n');
  const load = () => { const t = ROB_TOOLS[q('[data-k="tool"]').value]; q('[data-k="data"]').value = t.example; q('[data-k="domains"]').value = domainsOf(t, lang()); };
  const switchLang = () => { const t = ROB_TOOLS[q('[data-k="tool"]').value], box = q('[data-k="domains"]'); if (box.value.trim() === domainsOf(t, lang() === 'id' ? 'en' : 'id')) box.value = domainsOf(t, lang()); };
  function run() {
    const tool = q('[data-k="tool"]').value, lv = P.ROB_LEVELS[tool];
    q('[data-out="hint"]').innerHTML = `Nilai yang dikenali: ${Object.keys(lv).map((k) => `<code>${k}</code>`).join(', ')} (bahasa Indonesia juga: rendah, sedang, tinggi, kuat, lemah, …).`;
    const lines = q('[data-k="data"]').value.replace(/\r/g, '').split('\n').filter((l) => l.trim());
    const d = lines[0]?.includes('\t') ? '\t' : lines[0]?.includes(';') ? ';' : ',';
    const rows = lines.slice(1).map((l) => l.split(d).map((c) => c.trim()));
    const domains = q('[data-k="domains"]').value.split('\n').map((x) => x.trim()).filter(Boolean);
    const norm = (x) => ALIAS[String(x).toLowerCase()] ?? x;
    const rob = { domains, studies: rows.map((r) => ({ name: r[0], judgements: r.slice(1, 1 + domains.length).map(norm), overall: norm(r[1 + domains.length] ?? '') })) };
    const out = q('[data-out="res"]');
    if (!rob.studies.length) { out.innerHTML = ''; return; }
    const svgs = { 'traffic-light': P.robTrafficSVG(rob, tool, { title: q('[data-k="title"]').value, lang: lang() }), 'ringkasan-risiko-bias': P.robSummarySVG(rob, tool, { lang: lang() }) };
    out.innerHTML = `<h3 class="mn-h">3. Gambar</h3>${fig(svgs['traffic-light'], 'traffic-light')}${fig(svgs['ringkasan-risiko-bias'], 'ringkasan-risiko-bias')}`;
    bind(out, svgs);
  }
  root.addEventListener('change', (e) => { if (e.target.dataset.k === 'tool') load(); if (e.target.dataset.k === 'lang') switchLang(); run(); });
  root.addEventListener('input', run);
  load(); run();
}

/* =====================================================================================
 * PRISMA 2020
 * =================================================================================== */
const PRISMA_FIELDS = [
  ['databases', 'Rekaman dari database', 1481], ['registers', 'Rekaman dari register', 0], ['duplicates', 'Duplikat dihapus', 629], ['automation', 'Ditandai tidak layak oleh alat otomasi', 0], ['removed_other', 'Dihapus karena alasan lain', 0],
  ['screened', 'Rekaman diskrining (judul/abstrak)', 852], ['excluded_screen', 'Rekaman dieksklusi', 843], ['sought', 'Laporan dicari (full text)', 9], ['not_retrieved', 'Laporan tidak dapat diambil', 0],
  ['assessed', 'Laporan dinilai kelayakan', 9], ['studies', 'Studi diinklusi', 10], ['reports', 'Laporan dari studi yang diinklusi', 10], ['meta', 'Studi dalam meta-analisis (kosongkan bila tidak ada)', 10],
  ['other_websites', 'Metode lain: website', ''], ['other_orgs', 'Metode lain: organisasi', ''], ['other_identified', 'Metode lain: penelusuran sitasi', 2], ['other_sought', 'Metode lain: laporan dicari', 2], ['other_not_retrieved', 'Metode lain: tidak dapat diambil', 0], ['other_assessed', 'Metode lain: dinilai kelayakan', 2], ['other_excluded', 'Metode lain: dieksklusi', 0],
];
const REASON = { en: 'Outcome of interest not reported (n = 1)', id: 'Tidak melaporkan luaran yang dicari (n = 1)' };
export function mountPRISMA(root) {
  root.innerHTML = `<div class="mn-gen"><div class="mn-gen-grid">
    <section class="mn-panel"><h3 class="mn-h">Angka tiap tahap</h3><div class="mn-two">${PRISMA_FIELDS.map(([k, l, v]) => `<label class="mn-field">${l}<input type="number" min="0" data-k="${k}" value="${v}"></label>`).join('')}</div></section>
    <section class="mn-panel"><h3 class="mn-h">Alasan eksklusi full text</h3><label class="mn-field">Satu alasan per baris, beserta n<textarea data-k="excluded_reasons" rows="6">${REASON.en}</textarea></label>
      ${LANG_SEL}<p class="mn-hint">Contoh angka diambil dari Tristan dkk. (2025) <em>Egypt J Forensic Sci</em> 15:28. Ganti dengan angka penelitian Anda. Periksa: diskrining = database + register − semua yang dihapus.</p><p data-out="check" class="mn-note"></p></section>
  </div><div class="mn-out" data-out="res"></div></div>`;
  const q = (s) => root.querySelector(s);
  function run() {
    const p = {}; root.querySelectorAll('[data-k]').forEach((i) => (p[i.dataset.k] = i.value));
    const num = (k) => +p[k] || 0;
    const exp = num('databases') + num('registers') - num('duplicates') - num('automation') - num('removed_other');
    const msgs = [];
    if (p.screened !== '' && exp !== num('screened')) msgs.push(`Rekaman diskrining seharusnya ${exp} (database + register − rekaman yang dihapus).`);
    if (num('screened') - num('excluded_screen') !== num('sought')) msgs.push(`Laporan dicari seharusnya ${num('screened') - num('excluded_screen')} (diskrining − dieksklusi).`);
    if (num('sought') - num('not_retrieved') !== num('assessed')) msgs.push(`Laporan dinilai seharusnya ${num('sought') - num('not_retrieved')}.`);
    q('[data-out="check"]').textContent = msgs.length ? 'Periksa: ' + msgs.join(' ') : 'Angka konsisten.';
    const svgs = { 'prisma-2020': P.prismaSVG(p, { lang: p.lang, other: p.other_identified !== '' || p.other_websites !== '' || p.other_orgs !== '' }) };
    const out = q('[data-out="res"]'); out.innerHTML = fig(svgs['prisma-2020'], 'prisma-2020'); bind(out, svgs);
  }
  root.addEventListener('input', run);
  root.addEventListener('change', (e) => { if (e.target.dataset.k !== 'lang') return; const l = e.target.value, box = q('[data-k="excluded_reasons"]'); if (box.value.trim() === REASON[l === 'id' ? 'en' : 'id']) box.value = REASON[l]; run(); });
  run();
}
export { parseTable };
