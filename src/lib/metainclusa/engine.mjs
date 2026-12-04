// MetaInclusa meta-analysis engine (beta).
// Re-implements the core of R's `meta` (version 9.0-0) / `metafor` for the browser:
// effect sizes, common and random effects models (DL, REML, PM), Hartung-Knapp, prediction
// intervals, heterogeneity statistics with confidence intervals, Mantel-Haenszel pooling,
// subgroups, leave-one-out, cumulative analysis, Baujat, Egger, Begg, trim-and-fill and
// single-moderator meta-regression. Results are checked against R in scripts/metainclusa-test.mjs.
import { pnorm, qnorm, qt, p2norm, p2t, pchisq, qchisq, pbeta, sum } from './stats.mjs';

/* --------------------------------------------------------------------------------------
 * Data types and effect measures
 * ------------------------------------------------------------------------------------ */
export const TYPES = {
  prop: { label: 'Proporsi satu kelompok (single-arm)', cols: ['kejadian', 'total'], measures: ['PLOGIT', 'PRAW', 'PAS'] },
  mean: { label: 'Rerata satu kelompok (single-arm)', cols: ['mean', 'sd', 'n'], measures: ['MRAW'] },
  bin: { label: 'Dua kelompok, luaran biner', cols: ['kejadian_1', 'n_1', 'kejadian_2', 'n_2'], measures: ['OR', 'RR', 'RD'] },
  cont: { label: 'Dua kelompok, luaran kontinu', cols: ['mean_1', 'sd_1', 'n_1', 'mean_2', 'sd_2', 'n_2'], measures: ['MD', 'SMD'] },
  gen: { label: 'Estimasi + 95% CI (HR, OR/RR terkoreksi, MD)', cols: ['estimasi', 'batas_bawah', 'batas_atas'], measures: ['HR', 'OR', 'RR', 'MD', 'SMD', 'RD'] },
  cor: { label: 'Korelasi (r) dan n', cols: ['r', 'n'], measures: ['ZCOR'] },
};

export const MEASURES = {
  PLOGIT: { label: 'Proporsi (transformasi logit)', ratio: false, back: (x) => 1 / (1 + Math.exp(-x)), name: 'Proporsi', null: null },
  PRAW: { label: 'Proporsi mentah (tanpa transformasi)', ratio: false, back: (x) => Math.min(1, Math.max(0, x)), name: 'Proporsi', null: null },
  PAS: { label: 'Proporsi (transformasi arcsine)', ratio: false, back: (x) => Math.pow(Math.sin(Math.min(Math.max(x, 0), Math.PI / 2)), 2), name: 'Proporsi', null: null },
  MRAW: { label: 'Rerata (mean)', ratio: false, back: (x) => x, name: 'Rerata', null: null },
  OR: { label: 'Odds ratio (OR)', ratio: true, back: Math.exp, name: 'OR', null: 1 },
  RR: { label: 'Risk ratio (RR)', ratio: true, back: Math.exp, name: 'RR', null: 1 },
  HR: { label: 'Hazard ratio (HR)', ratio: true, back: Math.exp, name: 'HR', null: 1 },
  RD: { label: 'Risk difference (RD)', ratio: false, back: (x) => x, name: 'RD', null: 0 },
  MD: { label: 'Mean difference (MD)', ratio: false, back: (x) => x, name: 'MD', null: 0 },
  SMD: { label: "Standardized mean difference (Hedges' g)", ratio: false, back: (x) => x, name: 'SMD', null: 0 },
  ZCOR: { label: 'Korelasi (transformasi Fisher z)', ratio: false, back: Math.tanh, name: 'r', null: 0 },
};

const isNum = (x) => typeof x === 'number' && isFinite(x);
const qbeta = (p, a, b) => {
  let lo = 0, hi = 1;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (pbeta(m, a, b) < p) lo = m; else hi = m; if (hi - lo < 1e-14) break; }
  return (lo + hi) / 2;
};
/** Clopper-Pearson exact CI for x/n (used by meta for single proportions) */
export function cpCI(x, n, level = 0.95) {
  const a = (1 - level) / 2;
  return [x === 0 ? 0 : qbeta(a, x, n - x + 1), x === n ? 1 : qbeta(1 - a, x + 1, n - x)];
}
const lgammaLocal = (x) => {
  // small local copy to keep exact Hedges J independent of import order
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgammaLocal(1 - x);
  x -= 1; let a = c[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += c[i] / (x + i);
  return 0.9189385332046728 + (x + 0.5) * Math.log(t) - t + Math.log(a);
};

/**
 * Compute study-level effect sizes.
 * rows: [{ studi, values: [numbers in TYPES[type].cols order], subgrup, tahun, moderator }]
 * Returns studies with yi, vi (analysis scale) and display information.
 */
export function computeEffects(type, measure, rows, opts = {}) {
  const incr = opts.incr ?? 0.5;
  const z = qnorm(1 - (1 - (opts.level ?? 0.95)) / 2);
  const out = [];
  for (const r of rows) {
    const v = r.values;
    const s = { label: r.studi, subgroup: r.subgrup ?? null, year: r.tahun ?? null, mod: r.moderator ?? null, raw: v, n: null, note: '' };
    let yi = NaN, vi = NaN, ci = null;
    try {
      if (type === 'prop') {
        let [x, n] = v; s.n = n; s.events = x;
        if (!(n > 0) || x < 0 || x > n) throw new Error('kejadian harus 0 sampai total');
        const zero = x === 0 || x === n;
        const xc = zero ? x + incr : x, nc = zero ? n + 2 * incr : n;
        if (measure === 'PLOGIT') { yi = Math.log(xc / (nc - xc)); vi = 1 / xc + 1 / (nc - xc); }
        else if (measure === 'PRAW') { const p = zero ? xc / nc : x / n; yi = x / n; vi = (p * (1 - p)) / (zero ? nc : n); }
        else if (measure === 'PAS') { yi = Math.asin(Math.sqrt(x / n)); vi = 1 / (4 * n); }
        if (zero && measure !== 'PAS') s.note = 'koreksi kontinuitas 0,5';
        ci = cpCI(x, n, opts.level ?? 0.95);
        s.disp = { est: x / n, lo: ci[0], hi: ci[1] };
      } else if (type === 'mean') {
        const [m, sd, n] = v; s.n = n;
        if (!(n > 0) || !(sd > 0)) throw new Error('SD dan n harus > 0');
        yi = m; vi = (sd * sd) / n;
      } else if (type === 'bin') {
        let [a, n1, c, n2] = v; s.n = n1 + n2; s.n1 = n1; s.n2 = n2; s.e1 = a; s.e2 = c;
        if (!(n1 > 0 && n2 > 0) || a < 0 || c < 0 || a > n1 || c > n2) throw new Error('periksa kejadian dan n');
        let b = n1 - a, d = n2 - c;
        if (measure !== 'RD' && ((a === 0 && c === 0) || (measure === 'OR' && b === 0 && d === 0))) {
          s.excluded = true; s.note = 'tidak ada kejadian di kedua kelompok (dikeluarkan)';
        }
        const zero = a === 0 || b === 0 || c === 0 || d === 0;
        if (measure === 'OR') {
          if (zero) { a += incr; b += incr; c += incr; d += incr; s.note ||= 'koreksi kontinuitas 0,5'; }
          yi = Math.log((a * d) / (b * c)); vi = 1 / a + 1 / b + 1 / c + 1 / d;
        } else if (measure === 'RR') {
          // meta 9.0: 0.5 is added to the events and to n of both groups; if every participant in
          // both groups had the event, log RR = 0 and the variance uses 0.5 non-events instead.
          if (b === 0 && d === 0) {
            yi = 0; vi = incr / (a * (n1 + incr)) + incr / (c * (n2 + incr)); s.note ||= 'semua mengalami kejadian (koreksi 0,5)';
          } else {
            let N1 = n1, N2 = n2;
            if (zero) { a += incr; c += incr; N1 += incr; N2 += incr; s.note ||= 'koreksi kontinuitas 0,5'; }
            yi = Math.log((a / N1) / (c / N2)); vi = 1 / a - 1 / N1 + 1 / c - 1 / N2;
          }
        } else if (measure === 'RD') {
          const p1 = a / n1, p2 = c / n2;
          yi = p1 - p2;
          if (zero) { const a2 = a + incr, c2 = c + incr, N1 = n1 + 2 * incr, N2 = n2 + 2 * incr; vi = (a2 / N1) * (1 - a2 / N1) / N1 + (c2 / N2) * (1 - c2 / N2) / N2; }
          else vi = (p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2;
        }
      } else if (type === 'cont') {
        const [m1, sd1, n1, m2, sd2, n2] = v; s.n = n1 + n2; s.n1 = n1; s.n2 = n2;
        if (!(n1 > 0 && n2 > 0 && sd1 > 0 && sd2 > 0)) throw new Error('SD dan n harus > 0');
        if (measure === 'MD') { yi = m1 - m2; vi = (sd1 * sd1) / n1 + (sd2 * sd2) / n2; }
        else {
          const N = n1 + n2, df = N - 2;
          const sw = Math.sqrt(((n1 - 1) * sd1 * sd1 + (n2 - 1) * sd2 * sd2) / df);
          const d = (m1 - m2) / sw;
          const J = Math.exp(lgammaLocal(df / 2) - Math.log(Math.sqrt(df / 2)) - lgammaLocal((df - 1) / 2));
          const K = 1 - (df - 2) / (df * J * J);
          yi = J * d; vi = 1 / n1 + 1 / n2 + yi * yi * K;
        }
      } else if (type === 'gen') {
        const [est, lo, hi] = v;
        const ratio = MEASURES[measure].ratio;
        if (ratio && !(est > 0 && lo > 0 && hi > 0)) throw new Error('rasio harus > 0');
        if (!(hi > lo)) throw new Error('batas atas harus > batas bawah');
        if (ratio) { yi = Math.log(est); const se = (Math.log(hi) - Math.log(lo)) / (2 * z); vi = se * se; }
        else { yi = est; const se = (hi - lo) / (2 * z); vi = se * se; }
        if (r.n != null) s.n = r.n;
      } else if (type === 'cor') {
        const [rr, n] = v; s.n = n;
        if (!(rr > -1 && rr < 1) || !(n > 3)) throw new Error('r antara -1 dan 1, n > 3');
        yi = Math.atanh(rr); vi = 1 / (n - 3);
      }
    } catch (e) {
      s.excluded = true; s.note = e.message;
    }
    if (!isNum(yi) || !isNum(vi) || vi <= 0) { s.excluded = true; s.note ||= 'data tidak lengkap'; }
    s.yi = yi; s.vi = vi; s.sei = Math.sqrt(vi);
    if (!s.disp && isNum(yi) && isNum(vi)) {
      const back = MEASURES[measure].back;
      s.disp = { est: back(yi), lo: back(yi - z * s.sei), hi: back(yi + z * s.sei) };
    }
    out.push(s);
  }
  return out;
}

/* --------------------------------------------------------------------------------------
 * Small matrix helpers (p is tiny: at most a few moderators)
 * ------------------------------------------------------------------------------------ */
function inv(A) {
  const n = A.length, M = A.map((r, i) => [...r, ...A.map((_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-300) throw new Error('matriks singular');
    [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c]; for (let j = 0; j < 2 * n; j++) M[c][j] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; }
  }
  return M.map((r) => r.slice(n));
}

const tr = (A) => A.reduce((s, r, i) => s + r[i], 0);

/** Weighted least squares with weights w: returns beta, vb = (X'WX)^-1 and the P matrix */
function wls(X, y, w) {
  const k = y.length, p = X[0].length;
  const XtWX = Array.from({ length: p }, (_, a) => Array.from({ length: p }, (_, b) => { let s = 0; for (let i = 0; i < k; i++) s += X[i][a] * w[i] * X[i][b]; return s; }));
  const vb = inv(XtWX);
  const XtWy = Array.from({ length: p }, (_, a) => { let s = 0; for (let i = 0; i < k; i++) s += X[i][a] * w[i] * y[i]; return s; });
  const beta = vb.map((r) => r.reduce((s, x, j) => s + x * XtWy[j], 0));
  const fit = X.map((r) => r.reduce((s, x, j) => s + x * beta[j], 0));
  const res = y.map((v, i) => v - fit[i]);
  const Q = res.reduce((s, r, i) => s + w[i] * r * r, 0);
  return { beta, vb, res, Q };
}
/** P = W - W X (X'WX)^-1 X' W */
function Pmat(X, w, vb) {
  const k = w.length;
  const WX = X.map((r, i) => r.map((x) => x * w[i]));
  return Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => {
    let s = 0; for (let a = 0; a < vb.length; a++) for (let b = 0; b < vb.length; b++) s += WX[i][a] * vb[a][b] * WX[j][b];
    return (i === j ? w[i] : 0) - s;
  }));
}

/* --------------------------------------------------------------------------------------
 * tau^2 estimators (general, with moderators X; intercept-only when X is a column of 1s)
 * ------------------------------------------------------------------------------------ */
export function tau2Estimate(y, v, X, method = 'REML') {
  const k = y.length, p = X[0].length;
  if (k - p < 1) return 0;
  const w0 = v.map((x) => 1 / x);
  const fe = wls(X, y, w0);
  const P0 = Pmat(X, w0, fe.vb);
  const dl = Math.max(0, (fe.Q - (k - p)) / tr(P0));
  if (method === 'DL') return dl;
  if (method === 'PM') {
    const Qgen = (t2) => wls(X, y, v.map((x) => 1 / (x + t2))).Q;
    if (Qgen(0) <= k - p) return 0;
    let lo = 0, hi = Math.max(dl, 1e-4) * 4 + 1e-8;
    while (Qgen(hi) > k - p) hi *= 2;
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (Qgen(m) > k - p) lo = m; else hi = m; if (hi - lo < 1e-12 * Math.max(1, m)) break; }
    return (lo + hi) / 2;
  }
  // REML via Fisher scoring with step halving (as in metafor::rma.uni)
  let t2 = dl;
  for (let it = 0; it < 1000; it++) {
    const w = v.map((x) => 1 / (x + t2));
    const f = wls(X, y, w);
    const P = Pmat(X, w, f.vb);
    const Py = P.map((r) => r.reduce((s, x, j) => s + x * y[j], 0));
    const yPPy = Py.reduce((s, x) => s + x * x, 0);
    const trP = tr(P);
    const trPP = P.reduce((s, r, i) => s + r.reduce((s2, x, j) => s2 + x * P[j][i], 0), 0);
    let adj = (yPPy - trP) / trPP;
    let next = t2 + adj;
    let guard = 0;
    while (next < 0 && guard++ < 60) { adj /= 2; next = t2 + adj; }
    if (next < 0) next = 0;
    if (Math.abs(next - t2) < 1e-10) { t2 = next; break; }
    t2 = next;
  }
  return Math.max(0, t2);
}

/* --------------------------------------------------------------------------------------
 * Univariate meta-analysis on yi, vi
 * ------------------------------------------------------------------------------------ */
export function rma(y, v, opts = {}) {
  const level = opts.level ?? 0.95, method = opts.method ?? 'REML';
  const z = qnorm(1 - (1 - level) / 2);
  const k = y.length;
  const X = y.map(() => [1]);
  const w = v.map((x) => 1 / x);
  const W = sum(w);
  const mu = sum(y.map((yi, i) => w[i] * yi)) / W;
  const seC = Math.sqrt(1 / W);
  // With Mantel-Haenszel pooling and the DerSimonian-Laird estimator, meta (argument Q.Cochrane = TRUE)
  // and RevMan 5 compute Q around the MH estimate (opts.qCenter); otherwise around the IV estimate.
  const center = opts.qCenter != null && method === 'DL' ? opts.qCenter : mu;
  const Q = sum(y.map((yi, i) => w[i] * (yi - center) ** 2));
  const df = k - 1;
  let t2 = k > 1 ? tau2Estimate(y, v, X, method) : 0;
  if (k > 1 && method === 'DL' && opts.qCenter != null) t2 = Math.max(0, (Q - df) / (W - sum(w.map((x) => x * x)) / W));
  const ws = v.map((x) => 1 / (x + t2));
  const Ws = sum(ws);
  const muR = sum(y.map((yi, i) => ws[i] * yi)) / Ws;
  const seR = Math.sqrt(1 / Ws);
  const common = { est: mu, se: seC, lo: mu - z * seC, hi: mu + z * seC, stat: mu / seC, p: p2norm(mu / seC) };
  let random;
  if (opts.hk && k > 1) {
    const q = sum(y.map((yi, i) => ws[i] * (yi - muR) ** 2)) / (k - 1);
    const seHK = Math.sqrt(q / Ws);
    const tq = qt(1 - (1 - level) / 2, k - 1);
    random = { est: muR, se: seHK, lo: muR - tq * seHK, hi: muR + tq * seHK, stat: muR / seHK, df: k - 1, p: p2t(muR / seHK, k - 1), hk: true, seClassic: seR };
  } else {
    random = { est: muR, se: seR, lo: muR - z * seR, hi: muR + z * seR, stat: muR / seR, p: p2norm(muR / seR), hk: false, seClassic: seR };
  }
  // prediction interval: 'V' = t(k-1) (Veroniki et al. 2019; default in meta >= 8); 'HTS' = t(k-2) (Higgins et al. 2009; meta < 8)
  let pi = null;
  const piDf = opts.piMethod === 'HTS' ? k - 2 : k - 1;
  if (k >= 2 && piDf >= 1) {
    const tp = qt(1 - (1 - level) / 2, piDf);
    const half = tp * Math.sqrt(t2 + seR * seR);
    pi = { lo: muR - half, hi: muR + half, df: piDf };
  }
  // heterogeneity
  const I2 = Q > df && df > 0 ? (Q - df) / Q : 0;
  const H = df > 0 ? Math.max(1, Math.sqrt(Q / df)) : NaN;
  let I2ci = [NaN, NaN], Hci = [NaN, NaN];
  if (k >= 3 || (k === 2 && Q > k)) {
    const seLnH = Q > k ? (0.5 * (Math.log(Q) - Math.log(k - 1))) / (Math.sqrt(2 * Q) - Math.sqrt(2 * k - 3)) : Math.sqrt((1 / (2 * (k - 2))) * (1 - 1 / (3 * (k - 2) ** 2)));
    const lnH = Math.log(Math.max(H, 1));
    const hl = Math.max(1, Math.exp(lnH - z * seLnH)), hh = Math.max(1, Math.exp(lnH + z * seLnH));
    Hci = [hl, hh];
    I2ci = [(hl * hl - 1) / (hl * hl), (hh * hh - 1) / (hh * hh)];
  }
  // Q-profile CI for tau^2
  let t2ci = [NaN, NaN];
  if (k >= 2) {
    const Qgen = (t) => { const ww = v.map((x) => 1 / (x + t)); const m = sum(y.map((yi, i) => ww[i] * yi)) / sum(ww); return sum(y.map((yi, i) => ww[i] * (yi - m) ** 2)); };
    const solve = (target) => {
      if (Qgen(0) < target) return 0;
      let lo = 0, hi = Math.max(t2, 1e-4) * 10 + 1e-6;
      let g = 0; while (Qgen(hi) > target && g++ < 200) hi *= 2;
      for (let i = 0; i < 300; i++) { const m = (lo + hi) / 2; if (Qgen(m) > target) lo = m; else hi = m; if (hi - lo < 1e-12 * Math.max(1e-8, m)) break; }
      return (lo + hi) / 2;
    };
    t2ci = [solve(qchisq(1 - (1 - level) / 2, df)), solve(qchisq((1 - level) / 2, df))];
  }
  return {
    k, method, level, common, random, pi,
    tau2: t2, tau: Math.sqrt(t2), tau2ci: t2ci, tauci: t2ci.map(Math.sqrt),
    Q, df, pQ: df > 0 ? 1 - pchisq(Q, df) : NaN, I2, I2ci, H, Hci,
    wCommon: w.map((x) => (100 * x) / W), wRandom: ws.map((x) => (100 * x) / Ws),
  };
}

/* --------------------------------------------------------------------------------------
 * Mantel-Haenszel common effect (binary data)
 * exact = true (meta >= 9 default): no continuity correction in pooling;
 * exact = false: 0.5 added to all cells of studies with a zero cell (meta < 9, RevMan).
 * ------------------------------------------------------------------------------------ */
export function mantelHaenszel(studies, measure, opts = {}) {
  const level = opts.level ?? 0.95, z = qnorm(1 - (1 - level) / 2), incr = opts.incr ?? 0.5;
  const S = studies.filter((s) => !s.excluded);
  let R = 0, Ssum = 0, PR = 0, PSQR = 0, QS = 0, num = 0, den = 0, varNum = 0;
  const wMH = [];
  for (const s of S) {
    let a = s.e1, b = s.n1 - s.e1, c = s.e2, d = s.n2 - s.e2;
    if (opts.exact === false && (a === 0 || b === 0 || c === 0 || d === 0)) { a += incr; b += incr; c += incr; d += incr; }
    const n1 = a + b, n2 = c + d, N = n1 + n2;
    if (measure === 'OR') {
      const Ri = (a * d) / N, Si = (b * c) / N, Pi = (a + d) / N, Qi = (b + c) / N;
      R += Ri; Ssum += Si; PR += Pi * Ri; PSQR += Pi * Si + Qi * Ri; QS += Qi * Si; wMH.push(Si);
    } else if (measure === 'RR') {
      num += (a * n2) / N; den += (c * n1) / N; varNum += (n1 * n2 * (a + c) - a * c * N) / (N * N); wMH.push((c * n1) / N);
    } else if (measure === 'RD') {
      num += (a * n2 - c * n1) / N; den += (n1 * n2) / N; varNum += (a * b * n2 ** 3 + c * d * n1 ** 3) / (n1 * n2 * N * N); wMH.push((n1 * n2) / N);
    }
  }
  let est, se;
  if (measure === 'OR') { est = Math.log(R / Ssum); se = Math.sqrt(PR / (2 * R * R) + PSQR / (2 * R * Ssum) + QS / (2 * Ssum * Ssum)); }
  else if (measure === 'RR') { est = Math.log(num / den); se = Math.sqrt(varNum / (num * den)); }
  else { est = num / den; se = Math.sqrt(varNum / (den * den)); }
  const W = sum(wMH);
  return { est, se, lo: est - z * se, hi: est + z * se, stat: est / se, p: p2norm(est / se), weights: wMH.map((x) => (100 * x) / W), mh: true, exact: opts.exact !== false };
}

/* --------------------------------------------------------------------------------------
 * Full analysis from data rows
 * ------------------------------------------------------------------------------------ */
export function analyze(type, measure, rows, opts = {}) {
  const studies = computeEffects(type, measure, rows, opts);
  const inc = studies.filter((s) => !s.excluded);
  if (inc.length < 1) throw new Error('Tidak ada studi yang dapat dianalisis.');
  const y = inc.map((s) => s.yi), v = inc.map((s) => s.vi);
  const mh = type === 'bin' && opts.mh ? mantelHaenszel(inc, measure, { level: opts.level, exact: opts.mhExact !== false, incr: opts.incr }) : null;
  const res = rma(y, v, mh ? { ...opts, qCenter: mh.est } : opts);
  if (mh) {
    res.commonIV = res.common;
    res.common = mh;
    res.wCommon = mh.weights;
  }
  inc.forEach((s, i) => { s.wCommon = res.wCommon[i]; s.wRandom = res.wRandom[i]; });
  res.studies = studies;
  res.included = inc;
  res.type = type; res.measure = measure; res.opts = opts;
  res.N = sum(inc.map((s) => s.n || 0));
  if (type === 'bin') { res.E1 = sum(inc.map((s) => s.e1)); res.E2 = sum(inc.map((s) => s.e2)); res.N1 = sum(inc.map((s) => s.n1)); res.N2 = sum(inc.map((s) => s.n2)); }
  if (type === 'cont') { res.N1 = sum(inc.map((s) => s.n1)); res.N2 = sum(inc.map((s) => s.n2)); }
  if (type === 'prop') res.E = sum(inc.map((s) => s.events));
  // subgroups
  const groups = [...new Set(inc.map((s) => s.subgroup).filter((g) => g != null && g !== ''))];
  if (groups.length >= 2) res.subgroups = subgroupAnalysis(inc, groups, type, measure, opts);
  return res;
}

export function subgroupAnalysis(inc, groups, type, measure, opts) {
  const out = groups.map((g) => {
    const ss = inc.filter((s) => s.subgroup === g);
    const mh = type === 'bin' && opts.mh ? mantelHaenszel(ss, measure, { level: opts.level, exact: opts.mhExact !== false, incr: opts.incr }) : null;
    const r = rma(ss.map((s) => s.yi), ss.map((s) => s.vi), mh ? { ...opts, qCenter: mh.est } : opts);
    if (mh) r.common = mh;
    r.name = g; r.studies = ss; r.N = sum(ss.map((s) => s.n || 0));
    return r;
  });
  const test = (key) => {
    const est = out.map((r) => r[key].est), se = out.map((r) => key === 'random' ? r.random.seClassic : r.common.se);
    const w = se.map((s) => 1 / (s * s));
    const m = sum(est.map((e, i) => w[i] * e)) / sum(w);
    const Qb = sum(est.map((e, i) => w[i] * (e - m) ** 2));
    const df = out.length - 1;
    return { Q: Qb, df, p: 1 - pchisq(Qb, df) };
  };
  const valid = out.every((r) => r.k >= 1);
  return { groups: out, testRandom: valid ? test('random') : null, testCommon: valid ? test('common') : null };
}

/* --------------------------------------------------------------------------------------
 * Sensitivity analyses
 * ------------------------------------------------------------------------------------ */
export function leaveOneOut(res, pooled = 'random') {
  const inc = res.included;
  return inc.map((s, i) => {
    const others = inc.filter((_, j) => j !== i);
    const r = rma(others.map((o) => o.yi), others.map((o) => o.vi), res.opts);
    if (res.type === 'bin' && res.opts.mh && pooled === 'common') r.common = mantelHaenszel(others, res.measure, { level: res.opts.level, exact: res.opts.mhExact !== false });
    return { omitted: s.label, est: r[pooled].est, lo: r[pooled].lo, hi: r[pooled].hi, p: r[pooled].p, tau2: r.tau2, I2: r.I2, k: r.k };
  });
}

export function cumulative(res, pooled = 'random', order = 'year') {
  let inc = [...res.included];
  if (order === 'year') inc.sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
  return inc.map((s, i) => {
    const sub = inc.slice(0, i + 1);
    const r = rma(sub.map((o) => o.yi), sub.map((o) => o.vi), res.opts);
    return { added: s.label, est: r[pooled].est, lo: r[pooled].lo, hi: r[pooled].hi, p: r[pooled].p, tau2: r.tau2, I2: r.I2, k: r.k };
  });
}

export function baujat(res) {
  const inc = res.included;
  const all = rma(inc.map((s) => s.yi), inc.map((s) => s.vi), { ...res.opts, method: 'DL' });
  const mu = all.common.est;
  return inc.map((s, i) => {
    const o = inc.filter((_, j) => j !== i);
    const r = rma(o.map((x) => x.yi), o.map((x) => x.vi), { ...res.opts, method: 'DL' });
    return { label: s.label, x: (s.yi - mu) ** 2 / s.vi, y: (mu - r.common.est) ** 2 / (r.common.se ** 2) };
  });
}

/* --------------------------------------------------------------------------------------
 * Small-study effects
 * ------------------------------------------------------------------------------------ */
export function egger(res) {
  const inc = res.included, k = inc.length;
  if (k < 3) return null;
  const x = inc.map((s) => 1 / s.sei), y = inc.map((s) => s.yi / s.sei);
  const mx = sum(x) / k, my = sum(y) / k;
  const sxx = sum(x.map((a) => (a - mx) ** 2)), sxy = sum(x.map((a, i) => (a - mx) * (y[i] - my)));
  const b = sxy / sxx, a = my - b * mx;
  const rss = sum(y.map((yy, i) => (yy - a - b * x[i]) ** 2));
  const s2 = rss / (k - 2);
  const seA = Math.sqrt(s2 * (1 / k + (mx * mx) / sxx));
  const t = a / seA;
  return { bias: a, se: seA, t, df: k - 2, p: p2t(t, k - 2), slope: b };
}

export function begg(res) {
  const inc = res.included, k = inc.length;
  if (k < 3) return null;
  const w = inc.map((s) => 1 / s.vi), W = sum(w);
  const mu = sum(inc.map((s, i) => w[i] * s.yi)) / W, vFE = 1 / W;
  const a = inc.map((s) => (s.yi - mu) / Math.sqrt(s.vi - vFE));
  const b = inc.map((s) => s.vi);
  let S = 0;
  for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) S += Math.sign(a[i] - a[j]) * Math.sign(b[i] - b[j]);
  const ties = (arr) => { const m = new Map(); arr.forEach((x) => m.set(x, (m.get(x) || 0) + 1)); let t = 0; m.forEach((c) => { if (c > 1) t += c * (c - 1) * (2 * c + 5); }); return t; };
  const varS = (k * (k - 1) * (2 * k + 5) - ties(a) - ties(b)) / 18;
  const zS = S / Math.sqrt(varS);
  const n0 = (k * (k - 1)) / 2;
  return { tau: S / n0, z: zS, p: p2norm(zS), S };
}

/** Duval & Tweedie trim-and-fill, L0 estimator, side from Egger's test (as meta::trimfill) */
export function trimfill(res) {
  const inc = res.included, k = inc.length;
  if (k < 3) return null;
  const eg = egger(res);
  const left = eg.bias > 0; // studies missing on the left
  let TE = inc.map((s) => (left ? s.yi : -s.yi)), se = inc.map((s) => s.sei);
  const ord = TE.map((t, i) => i).sort((i, j) => TE[i] - TE[j]);
  TE = ord.map((i) => TE[i]); se = ord.map((i) => se[i]);
  let k0 = 0, last = -1, mu = 0, it = 0;
  while (k0 !== last && it++ < 100) {
    last = k0;
    const sel = TE.slice(0, k - k0), sv = se.slice(0, k - k0);
    const w = sv.map((s) => 1 / (s * s));
    mu = sum(sel.map((t, i) => w[i] * t)) / sum(w);
    const dev = TE.map((t) => t - mu);
    const absr = dev.map((d) => Math.abs(d));
    const order = absr.map((x, i) => i).sort((i, j) => absr[i] - absr[j] || i - j);
    const rank = new Array(k); order.forEach((idx, r) => { rank[idx] = r + 1; });
    const Tn = sum(dev.map((d, i) => (d > 0 ? rank[i] : 0)));
    const L0 = (4 * Tn - k * (k + 1)) / (2 * k - 1);
    k0 = Math.max(0, Math.round(L0));
  }
  const filled = [];
  if (k0 > 0) {
    for (let i = k - k0; i < k; i++) filled.push({ yi: (2 * mu - TE[i]) * (left ? 1 : -1), vi: se[i] * se[i], sei: se[i], label: 'Studi terisi ' + (filled.length + 1), filled: true });
  }
  const allY = [...inc.map((s) => s.yi), ...filled.map((f) => f.yi)], allV = [...inc.map((s) => s.vi), ...filled.map((f) => f.vi)];
  const adj = rma(allY, allV, res.opts);
  return { k0, side: left ? 'kiri' : 'kanan', filled, adjusted: adj };
}

/* --------------------------------------------------------------------------------------
 * Meta-regression with one numeric moderator (mixed-effects model)
 * ------------------------------------------------------------------------------------ */
export function metareg(res, key = 'mod', opts = {}) {
  const level = res.opts.level ?? 0.95, z = qnorm(1 - (1 - level) / 2);
  const ss = res.included.filter((s) => isNum(s[key]));
  const k = ss.length;
  if (k < 3) return null;
  const y = ss.map((s) => s.yi), v = ss.map((s) => s.vi), X = ss.map((s) => [1, s[key]]);
  const method = opts.method ?? res.opts.method ?? 'REML';
  const t2 = tau2Estimate(y, v, X, method);
  const w = v.map((x) => 1 / (x + t2));
  const f = wls(X, y, w);
  let vb = f.vb, crit = z, df = null;
  if (res.opts.hk) {
    const s2 = f.Q / (k - 2);
    vb = vb.map((r) => r.map((x) => x * s2));
    df = k - 2; crit = qt(1 - (1 - level) / 2, df);
  }
  const coef = f.beta.map((b, i) => {
    const se = Math.sqrt(vb[i][i]), stat = b / se;
    return { est: b, se, stat, p: df ? p2t(stat, df) : p2norm(stat), lo: b - crit * se, hi: b + crit * se };
  });
  // residual heterogeneity
  const w0 = v.map((x) => 1 / x);
  const fe = wls(X, y, w0);
  const QE = fe.Q, dfE = k - 2;
  const P0 = Pmat(X, w0, fe.vb);
  const s2typ = (k - 2) / tr(P0);
  const I2res = t2 / (t2 + s2typ);
  const t2RE = tau2Estimate(y, v, y.map(() => [1]), method);
  const R2 = t2RE > 0 ? Math.max(0, (t2RE - t2) / t2RE) : 0;
  const QM = (coef[1].est / coef[1].se) ** 2;
  return {
    k, method, tau2: t2, I2res, R2, QE, dfE, pQE: 1 - pchisq(QE, dfE), QM, pQM: coef[1].p, coef, df,
    points: ss.map((s, i) => ({ label: s.label, x: s[key], y: s.yi, w: w[i] })),
    predict: (x0) => { const e = coef[0].est + coef[1].est * x0; const se = Math.sqrt(vb[0][0] + 2 * x0 * vb[0][1] + x0 * x0 * vb[1][1]); return { est: e, lo: e - crit * se, hi: e + crit * se }; },
  };
}

/* --------------------------------------------------------------------------------------
 * Formatting helpers shared by the UI
 * ------------------------------------------------------------------------------------ */
export function fmt(x, d = 2, dec = '.') {
  if (!isNum(x)) return '–';
  const s = Math.abs(x) < 0.5 * 10 ** -d && x !== 0 ? (0).toFixed(d) : x.toFixed(d);
  return dec === ',' ? s.replace('.', ',') : s;
}
export function fmtP(p, dec = '.') {
  if (!isNum(p)) return '–';
  const s = p < 0.0001 ? '< 0.0001' : p < 0.001 ? p.toFixed(4) : p.toFixed(3);
  return dec === ',' ? s.replace('.', ',') : s;
}
export { pnorm, qnorm };
