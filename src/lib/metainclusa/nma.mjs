// MetaInclusa: frequentist network meta-analysis for two-arm studies (beta).
// Graph-theoretical / weighted least squares model as in R's netmeta for networks without
// multi-arm studies: common effect, random effects with the generalised DerSimonian-Laird tau^2,
// league table and P-scores (Rücker & Schwarzer 2015). Checked against netmeta in scripts/metainclusa-test-nma.mjs.
import { pnorm, qnorm, pchisq } from './stats.mjs';

function inv(A) {
  const n = A.length, M = A.map((r, i) => [...r, ...A.map((_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-14) throw new Error('Jaringan tidak terhubung: setiap intervensi harus terhubung ke pembanding.');
    [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c]; for (let j = 0; j < 2 * n; j++) M[c][j] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; }
  }
  return M.map((r) => r.slice(n));
}

/**
 * comps: [{ studi, t1, t2, yi, vi, n }]  (yi = effect of t1 versus t2 on the analysis scale)
 * opts: { reference, level, smallValues: 'good' | 'bad' }
 */
export function netmeta(comps, opts = {}) {
  const level = opts.level ?? 0.95, z = qnorm(1 - (1 - level) / 2);
  const trts = [...new Set(comps.flatMap((c) => [c.t1, c.t2]))].sort((a, b) => a.localeCompare(b));
  const ref = opts.reference && trts.includes(opts.reference) ? opts.reference : trts[0];
  const par = trts.filter((t) => t !== ref);
  const idx = Object.fromEntries(par.map((t, i) => [t, i]));
  const m = comps.length, p = par.length;
  const X = comps.map((c) => { const r = new Array(p).fill(0); if (c.t1 !== ref) r[idx[c.t1]] += 1; if (c.t2 !== ref) r[idx[c.t2]] -= 1; return r; });
  const y = comps.map((c) => c.yi);
  const fit = (w) => {
    const A = Array.from({ length: p }, (_, a) => Array.from({ length: p }, (_, b) => X.reduce((s, r, i) => s + r[a] * w[i] * r[b], 0)));
    const V = inv(A);
    const bvec = Array.from({ length: p }, (_, a) => X.reduce((s, r, i) => s + r[a] * w[i] * y[i], 0));
    const theta = V.map((r) => r.reduce((s, x, j) => s + x * bvec[j], 0));
    const res = y.map((yy, i) => yy - X[i].reduce((s, x, j) => s + x * theta[j], 0));
    const Q = res.reduce((s, r, i) => s + w[i] * r * r, 0);
    return { V, theta, Q };
  };
  const w0 = comps.map((c) => 1 / c.vi);
  const fc = fit(w0);
  const df = m - p;
  // tr(P) = sum(w) - tr(V X' W^2 X)
  const XtW2X = Array.from({ length: p }, (_, a) => Array.from({ length: p }, (_, b) => X.reduce((s, r, i) => s + r[a] * w0[i] * w0[i] * r[b], 0)));
  const trVX = fc.V.reduce((s, r, a) => s + r.reduce((s2, x, b) => s2 + x * XtW2X[b][a], 0), 0);
  const trP = w0.reduce((s, x) => s + x, 0) - trVX;
  const tau2 = df > 0 ? Math.max(0, (fc.Q - df) / trP) : 0;
  const fr = fit(comps.map((c) => 1 / (c.vi + tau2)));
  const pack = (f) => {
    const th = (t) => (t === ref ? 0 : f.theta[idx[t]]);
    const cv = (a, b) => (a === ref || b === ref ? 0 : f.V[idx[a]][idx[b]]);
    const pair = (a, b) => { const est = th(a) - th(b); const se = Math.sqrt(Math.max(0, cv(a, a) + cv(b, b) - 2 * cv(a, b))); return { est, se, lo: est - z * se, hi: est + z * se, p: 2 * (1 - pnorm(Math.abs(est / se))) }; };
    const league = trts.map((a) => trts.map((b) => (a === b ? null : pair(a, b))));
    const sign = opts.smallValues === 'bad' ? 1 : -1; // 'good': smaller effect is better
    const pscore = trts.map((a) => trts.filter((b) => b !== a).reduce((s, b) => { const pr = pair(a, b); return s + pnorm((sign * pr.est) / pr.se); }, 0) / (trts.length - 1));
    return { vsRef: trts.map((t) => ({ trt: t, ...(t === ref ? { est: 0, se: 0, lo: 0, hi: 0 } : pair(t, ref)) })), league, pscore, pair };
  };
  // network geometry
  const edges = {};
  comps.forEach((c) => { const k = [c.t1, c.t2].sort().join('|'); edges[k] = edges[k] || { a: [c.t1, c.t2].sort()[0], b: [c.t1, c.t2].sort()[1], k: 0, n: 0 }; edges[k].k += 1; edges[k].n += c.n || 0; });
  const nodeN = Object.fromEntries(trts.map((t) => [t, 0]));
  comps.forEach((c) => { nodeN[c.t1] += c.n1 || (c.n ? c.n / 2 : 0); nodeN[c.t2] += c.n2 || (c.n ? c.n / 2 : 0); });
  return {
    trts, ref, k: new Set(comps.map((c) => c.studi)).size, m, df, Q: fc.Q, pQ: df > 0 ? 1 - pchisq(fc.Q, df) : NaN,
    I2: df > 0 && fc.Q > df ? (fc.Q - df) / fc.Q : 0, tau2, tau: Math.sqrt(tau2),
    common: pack(fc), random: pack(fr), edges: Object.values(edges), nodeN,
  };
}
