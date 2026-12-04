// Compares the MetaInclusa NMA engine (two-arm studies) with R netmeta (Senn2013 without the 3-arm study).
import fs from 'node:fs';
import { netmeta } from '../src/lib/metainclusa/nma.mjs';
const ref = JSON.parse(fs.readFileSync(new URL('./metainclusa-ref-nma.json', import.meta.url)));
const [h, ...rows] = fs.readFileSync(new URL('../public/uploads/files/metainclusa/data/nma_senn2013_dua_lengan.csv', import.meta.url), 'utf8').trim().split(/\r?\n/);
const comps = rows.map((r) => { const v = r.split(',').map((x) => x.replace(/"/g, '')); return { studi: v[0], t1: v[1], t2: v[2], yi: +v[3], vi: (+v[4]) ** 2 }; });
const res = netmeta(comps, { reference: 'plac', smallValues: 'good' });
let bad = 0, n = 0;
const c = (name, a, b, tol = 1e-6) => { n++; if (Math.abs(a - b) > tol * Math.max(1, Math.abs(b))) { bad++; console.log('BEDA', name, a, b); } };
c('tau2', res.tau2, ref.tau2); c('Q', res.Q, ref.Q); c('df', res.df, ref.df);
ref.trts.forEach((t, i) => {
  const vc = res.common.vsRef.find((x) => x.trt === t), vr = res.random.vsRef.find((x) => x.trt === t);
  c('cE ' + t, vc.est, ref.cE[i]); c('cSE ' + t, vc.se, ref.cSE[i]); c('rE ' + t, vr.est, ref.rE[i]); c('rSE ' + t, vr.se, ref.rSE[i]);
  c('Pscore common ' + t, res.common.pscore[res.trts.indexOf(t)], ref.pC[i]); c('Pscore random ' + t, res.random.pscore[res.trts.indexOf(t)], ref.pR[i]);
});
console.log(`${n} angka NMA dibandingkan, ${bad} berbeda.`);
process.exit(bad ? 1 : 0);
