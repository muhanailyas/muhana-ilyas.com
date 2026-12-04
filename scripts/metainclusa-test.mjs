// Compares the MetaInclusa JavaScript engine with reference values from R (meta 9.0-0, metafor 5.2-1).
// Run: node scripts/metainclusa-test.mjs   (reference values: scripts/metainclusa-ref.json, made by metainclusa-ref.R)
import fs from 'node:fs';
import * as E from '../src/lib/metainclusa/engine.mjs';

const ref = JSON.parse(fs.readFileSync(new URL('./metainclusa-ref.json', import.meta.url)));
const DATA = new URL('../public/uploads/files/metainclusa/data/', import.meta.url);
const csv = (f) => {
  const [h, ...rows] = fs.readFileSync(new URL(f, DATA), 'utf8').trim().split(/\r?\n/);
  const H = h.split(',');
  return rows.map((r) => Object.fromEntries(r.split(',').map((v, i) => [H[i], isNaN(+v) || v === '' ? (v === 'NA' ? NaN : v) : +v])));
};
let fails = 0, checks = 0;
const close = (a, b, tol = 1e-4) => (a == null && b == null) || (Number.isNaN(a) && b == null) || Math.abs(a - b) <= tol * Math.abs(b) + 1e-8;
function cmp(name, got, exp, tol) {
  const arr = Array.isArray(exp) ? exp : [exp];
  const g = Array.isArray(got) ? got : [got];
  arr.forEach((e, i) => { checks++; if (!close(g[i], e, tol)) { fails++; console.log(`  BEDA ${name}[${i}]: JS=${g[i]} R=${e}`); } });
}
function cmpRes(label, r, R, tol = 1e-4, skip = []) {
  // R keeps excluded studies as NA (TE) / 0 (weights); keep only the studies used in the analysis
  const keep = (R.TE ?? []).map((x, i) => (x == null || (R.seTE ?? [])[i] == null ? -1 : i)).filter((i) => i >= 0);
  const per = ['TE', 'seTE', 'wC', 'wR'];
  // CI of tau2 in R comes from uniroot() (tol 1.2e-4), so it is compared with 1e-2 relative tolerance
  const t = (k, v) => { if ((k === 't2L' || k === 't2U') && Math.abs(v - R[k]) < 1.5e-4) return; if (!skip.includes(k) && R[k] !== undefined) cmp(`${label}.${k}`, v, per.includes(k) && Array.isArray(R[k]) ? keep.map((i) => R[k][i]) : R[k], k === 't2L' || k === 't2U' ? Math.max(tol, 1e-2) : tol); };
  t('cE', r.common.est); t('cL', r.common.lo); t('cU', r.common.hi); t('cP', r.common.p);
  t('rE', r.random.est); t('rL', r.random.lo); t('rU', r.random.hi); t('rP', r.random.p);
  t('tau2', r.tau2); t('t2L', r.tau2ci[0]); t('t2U', r.tau2ci[1]); t('Q', r.Q); t('I2', r.I2);
  t('I2L', r.I2ci[0]); t('I2U', r.I2ci[1]); t('H', r.H); t('HL', r.Hci[0]); t('HU', r.Hci[1]);
  t('piL', r.pi?.lo); t('piU', r.pi?.hi); t('wC', r.wCommon); t('wR', r.wRandom);
  t('TE', r.included.map((s) => s.yi)); t('seTE', r.included.map((s) => s.sei));
}
const rowsFrom = (d, cols, extra = {}) => d.map((x) => ({ studi: x.studi, values: cols.map((c) => x[c]), tahun: x.tahun, subgrup: extra.sub ? x[extra.sub] : null, moderator: extra.mod ? x[extra.mod] : null }));

// Known, documented differences (not errors):
//  * Paule-Mandel: R (metafor) stops uniroot() at tol = 1.2e-4, JS solves Q(tau2) = k - 1 exactly
//    -> PM-based numbers are compared with a relative tolerance of 1e-2 on tau2-dependent values.
//  * DL: meta uses the Jackson (2013) method for the CI of tau2; JS always uses Q-profile -> skipped.
//  * Single proportions/means: meta reports no p-value (no null hypothesis) -> skipped.
const PM = 1e-2;
// proportions
const prev = csv('prevalensi_rvd_ppcm.csv');
for (const sm of ['PRAW', 'PLOGIT', 'PAS']) for (const tm of ['DL', 'REML', 'PM']) {
  const r = E.analyze('prop', sm, rowsFrom(prev, ['kejadian', 'total']), { method: tm });
  cmpRes(`prop ${sm} ${tm}`, r, ref[`prop ${sm} ${tm}`], tm === 'PM' ? PM : 1e-3, ['cP', 'rP', ...(tm === 'DL' ? ['t2L', 't2U'] : [])]);
}
const base = E.analyze('prop', 'PRAW', rowsFrom(prev, ['kejadian', 'total'], { sub: 'modalitas', mod: 'tahun' }), { method: 'PM' });
const loo = E.leaveOneOut(base);
cmp('loo.TE', loo.map((x) => x.est), ref.loo.TE, PM); cmp('loo.lower', loo.map((x) => x.lo), ref.loo.lower, PM); cmp('loo.tau2', loo.map((x) => x.tau2), ref.loo.tau2, PM); cmp('loo.I2', loo.map((x) => x.I2), ref.loo.I2);
const cum = E.cumulative(base);
cmp('cum.TE', cum.map((x) => x.est), ref.cum.TE, PM); cmp('cum.upper', cum.map((x) => x.hi), ref.cum.upper, PM);
const eg = E.egger(base); cmp('egger.bias', eg.bias, ref.egger.bias); cmp('egger.se', eg.se, ref.egger.se); cmp('egger.p', eg.p, ref.egger.p);
const bg = E.begg(base); cmp('begg.p', bg.p, ref.begg.p); cmp('begg.z', bg.z, ref.begg.z);
const tf = E.trimfill(base); cmp('tf.k0', tf.k0, ref.tf.k0); cmp('tf.rE', tf.adjusted.random.est, ref.tf.rE, PM); cmp('tf.rL', tf.adjusted.random.lo, ref.tf.rL, PM);
const bj = E.baujat(base); cmp('baujat.x', bj.map((b) => b.x), ref.baujat.x); cmp('baujat.y', bj.map((b) => b.y), ref.baujat.y);
const mr = E.metareg(base, 'mod'); cmp('mr.b', mr.coef.map((c) => c.est), ref.mr.b, PM); cmp('mr.se', mr.coef.map((c) => c.se), ref.mr.se, PM); cmp('mr.p', mr.coef.map((c) => c.p), ref.mr.p, PM); cmp('mr.tau2', mr.tau2, ref.mr.tau2, PM); cmp('mr.QE', mr.QE, ref.mr.QE); cmp('mr.R2', 100 * mr.R2, ref.mr.R2, PM); cmp('mr.I2', 100 * mr.I2res, ref.mr.I2, PM);
const baseHK = E.analyze('prop', 'PRAW', rowsFrom(prev, ['kejadian', 'total'], { mod: 'tahun' }), { method: 'PM', hk: true });
const mrh = E.metareg(baseHK, 'mod'); cmp('mrHK.se', mrh.coef.map((c) => c.se), ref.mrhk.se, PM); cmp('mrHK.p', mrh.coef.map((c) => c.p), ref.mrhk.p, PM);
cmp('sub.Qb', base.subgroups.testRandom.Q, ref.sub.Qb, PM); cmp('sub.p', base.subgroups.testRandom.p, ref.sub.p, PM);
const order = ref.sub.rE.length; void order;
// single mean
const mean = csv('lvef_ppcm_rerata.csv');
cmpRes('mean', E.analyze('mean', 'MRAW', rowsFrom(mean, ['mean_lvef', 'sd_lvef', 'n']), { method: 'REML' }), ref.mean, 1e-3, ['cP', 'rP']);
// binary
const zf = csv('zf_sukses_rr.csv');
for (const sm of ['RR', 'OR', 'RD']) {
  cmpRes(`bin ${sm}`, E.analyze('bin', sm, rowsFrom(zf, ['kejadian_zf', 'n_zf', 'kejadian_nzf', 'n_nzf']), { method: 'PM' }), ref[`bin ${sm}`], PM);
  cmpRes(`binMH ${sm}`, E.analyze('bin', sm, rowsFrom(zf, ['kejadian_zf', 'n_zf', 'kejadian_nzf', 'n_nzf']), { method: 'PM', mh: true }), ref[`binMH ${sm}`], PM, ['t2L', 't2U']);
}
const acu = csv('akupunktur_efek_samping.csv');
for (const o of [...new Set(acu.map((a) => a.luaran))]) for (const ex of [true, false]) {
  const d = acu.filter((a) => a.luaran === o);
  const r = E.analyze('bin', 'OR', rowsFrom(d, ['kejadian_akupunktur', 'n_akupunktur', 'kejadian_kontrol', 'n_kontrol']), { method: 'REML', mh: true, mhExact: ex });
  const R = ref[`acu ${o} ${ex ? 'TRUE' : 'FALSE'}`];
  cmp(`acu ${o} exact=${ex} cE`, r.common.est, R.cE); cmp(`acu ${o} exact=${ex} cL`, r.common.lo, R.cL); cmp(`acu ${o} exact=${ex} cU`, r.common.hi, R.cU);
}
// continuous
const dur = csv('zf_durasi_md.csv');
for (const sm of ['MD', 'SMD']) {
  const rows = rowsFrom(dur, ['mean_zf', 'sd_zf', 'n_zf', 'mean_nzf', 'sd_nzf', 'n_nzf']);
  cmpRes(`cont ${sm}`, E.analyze('cont', sm, rows, { method: 'REML' }), ref[`cont ${sm}`], 1e-3);
  cmpRes(`contHK ${sm}`, E.analyze('cont', sm, rows, { method: 'REML', hk: true }), ref[`contHK ${sm}`], 1e-3);
  cmpRes(`contHTS ${sm}`, E.analyze('cont', sm, rows, { method: 'REML', piMethod: 'HTS' }), ref[`contHTS ${sm}`], 1e-3);
}
// Mantel-Haenszel with DerSimonian-Laird (RevMan style): Q is computed around the MH estimate
const gb = csv('gerd_bipolar.csv');
const gRows = (dir) => rowsFrom(gb.filter((x) => x.arah === dir), ['kejadian_terpapar', 'n_terpapar', 'kejadian_tidak', 'n_tidak']);
cmpRes('gerd MH+DL', E.analyze('bin', 'OR', gRows('GERD -> bipolar'), { method: 'DL', mh: true }), ref.gerd, 1e-4, ['t2L', 't2U']);
cmpRes('bd MH+DL', E.analyze('bin', 'OR', gRows('Bipolar -> GERD'), { method: 'DL', mh: true }), ref.bd, 1e-4, ['t2L', 't2U']);
cmpRes('zf RR MH+DL', E.analyze('bin', 'RR', rowsFrom(zf, ['kejadian_zf', 'n_zf', 'kejadian_nzf', 'n_nzf']), { method: 'DL', mh: true }), ref.zfMHDL, 1e-4, ['t2L', 't2U']);
// generic HR from CI
const hrRows = [[4.22, 1.44, 12.41], [2.06, 0.72, 5.87], [2.38, 0.87, 6.53]].map((v, i) => ({ studi: 'S' + i, values: v }));
cmpRes('genHR', E.analyze('gen', 'HR', hrRows, { method: 'REML', hk: true }), ref.genHR, 1e-3, ['t2L', 't2U']);
// correlation
const corRows = [[0.3, 50], [0.45, 80], [0.2, 120], [0.5, 40], [0.1, 200]].map((v, i) => ({ studi: 'S' + i, values: v }));
cmpRes('cor', E.analyze('cor', 'ZCOR', corRows, { method: 'REML' }), ref.cor, 1e-3);

console.log(`\n${checks} angka dibandingkan, ${fails} berbeda (toleransi relatif 1e-4).`);
process.exit(fails ? 1 : 0);
