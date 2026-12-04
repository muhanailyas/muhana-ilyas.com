// MetaInclusa calculators: definitions shared by the page (labels, LaTeX, explanations) and the
// browser (compute). Formulas follow the Cochrane Handbook v6.5 (2024), chapter 6, unless stated.
import { qnorm, qt, pnorm } from './stats.mjs';

const ln = Math.log;
const lgam = (x) => { const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgam(1 - x); x -= 1; let a = c[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += c[i] / (x + i); return 0.9189385332046728 + (x + 0.5) * Math.log(t) - t + Math.log(a); };
// Wan et al. (2014) Tables 1 and 2, as used by R meta (gs("Wan2014.Table1"), gs("Wan2014.Table2"))
const WAN_T1 = [0, 1.128, 1.693, 2.059, 2.326, 2.534, 2.704, 2.847, 2.97, 3.078, 3.173, 3.259, 3.336, 3.407, 3.472, 3.532, 3.588, 3.64, 3.689, 3.735, 3.778, 3.819, 3.858, 3.895, 3.931, 3.964, 3.997, 4.027, 4.057, 4.086, 4.113, 4.139, 4.165, 4.189, 4.213, 4.236, 4.259, 4.28, 4.301, 4.322, 4.341, 4.361, 4.379, 4.398, 4.415, 4.433, 4.45, 4.466, 4.482, 4.498];
const WAN_T2 = [0.99, 1.144, 1.206, 1.239, 1.26, 1.274, 1.284, 1.292, 1.298, 1.303, 1.307, 1.311, 1.313, 1.316, 1.318, 1.32, 1.322, 1.323, 1.324, 1.326, 1.327, 1.328, 1.329, 1.33, 1.33, 1.331, 1.332, 1.332, 1.333, 1.333, 1.334, 1.334, 1.335, 1.335, 1.336, 1.336, 1.336, 1.337, 1.337, 1.337, 1.338, 1.338, 1.338, 1.338, 1.339, 1.339, 1.339, 1.339, 1.339, 1.34];
export const xiWan = (n) => (n > 50 ? 2 * qnorm((n - 0.375) / (n + 0.25)) : WAN_T1[n - 1]);
export const etaWan = (n) => (n > 201 ? 2 * qnorm((0.75 * n - 0.125) / (n + 0.25)) : WAN_T2[Math.ceil(0.25 * (n - 1)) - 1]);
const need = (...xs) => xs.every((x) => Number.isFinite(x));
const pos = (...xs) => xs.every((x) => Number.isFinite(x) && x > 0);

export const CALCS = [
  {
    id: 'se-ke-sd', group: 'Rerata dan SD', title: 'SE ke SD (satu kelompok)',
    inputs: [['se', 'SE (standard error of the mean)', 1.2], ['n', 'Jumlah sampel (n)', 40]],
    latex: ['\\mathrm{SD} = \\mathrm{SE} \\times \\sqrt{n}'],
    explain: 'SE mengukur ketepatan <em>rerata</em>, sedangkan SD mengukur sebaran <em>data individu</em>. Semakin besar sampel, semakin kecil SE, padahal sebaran pasiennya sama. Karena itu SE harus "dikembalikan" ke SD dengan mengalikan akar n. Meta-analisis rerata selalu memerlukan SD, bukan SE. Kesalahan klasik: memasukkan SE ke kolom SD sehingga studi tampak sangat presisi dan bobotnya membengkak.',
    r: 'sd <- se * sqrt(n)',
    ref: 'Cochrane Handbook v6.5, bagian 6.5.2.2',
    compute: ({ se, n }) => (pos(se, n) ? [['SD', se * Math.sqrt(n), 3]] : null),
  },
  {
    id: 'ci-ke-sd', group: 'Rerata dan SD', title: '95% CI rerata ke SD (satu kelompok)',
    inputs: [['lo', 'Batas bawah 95% CI', 24.7], ['hi', 'Batas atas 95% CI', 29.7], ['n', 'Jumlah sampel (n)', 55]],
    latex: ['\\mathrm{SE} = \\dfrac{\\text{atas} - \\text{bawah}}{2 \\times t_{0{,}975;\\,n-1}}', '\\mathrm{SD} = \\mathrm{SE} \\times \\sqrt{n}'],
    explain: 'Lebar 95% CI kira-kira 2 × 1,96 SE (= 3,92 SE) untuk sampel besar. Untuk sampel kecil (n &lt; 60) dipakai nilai <em>t</em> yang sedikit lebih besar dari 1,96, sehingga hasilnya lebih tepat. Kalkulator ini otomatis memakai distribusi <em>t</em>.',
    r: 'se <- (atas - bawah) / (2 * qt(0.975, df = n - 1))\nsd <- se * sqrt(n)',
    ref: 'Cochrane Handbook v6.5, bagian 6.5.2.2',
    compute: ({ lo, hi, n }) => {
      if (!need(lo, hi) || !pos(n) || hi <= lo) return null;
      const t = qt(0.975, n - 1), se = (hi - lo) / (2 * t);
      return [['t (df = n − 1)', t, 4], ['SE', se, 4], ['SD', se * Math.sqrt(n), 3], ['SD bila memakai 3,92 (sampel besar)', (Math.sqrt(n) * (hi - lo)) / 3.92, 3]];
    },
  },
  {
    id: 'ci-md-ke-sd', group: 'Rerata dan SD', title: '95% CI selisih rerata (dua kelompok) ke SD',
    inputs: [['lo', 'Batas bawah 95% CI selisih', -6.2], ['hi', 'Batas atas 95% CI selisih', -1.4], ['n1', 'n kelompok 1', 30], ['n2', 'n kelompok 2', 32]],
    latex: ['\\mathrm{SE}_{\\text{MD}} = \\dfrac{\\text{atas}-\\text{bawah}}{2\\, t_{0{,}975;\\,n_1+n_2-2}}', '\\mathrm{SD} = \\dfrac{\\mathrm{SE}_{\\text{MD}}}{\\sqrt{\\tfrac{1}{n_1}+\\tfrac{1}{n_2}}}'],
    explain: 'Bila artikel hanya melaporkan selisih rerata antarkelompok beserta 95% CI, SD tiap kelompok dapat ditaksir dengan asumsi SD kedua kelompok sama. Nilai SD ini dimasukkan ke <em>kedua</em> kelompok.',
    r: 'se <- (atas - bawah) / (2 * qt(0.975, df = n1 + n2 - 2))\nsd <- se / sqrt(1/n1 + 1/n2)',
    ref: 'Cochrane Handbook v6.5, bagian 6.5.2.3',
    compute: ({ lo, hi, n1, n2 }) => {
      if (!need(lo, hi) || !pos(n1, n2) || hi <= lo) return null;
      const se = (hi - lo) / (2 * qt(0.975, n1 + n2 - 2));
      return [['SE selisih rerata', se, 4], ['SD (tiap kelompok)', se / Math.sqrt(1 / n1 + 1 / n2), 3]];
    },
  },
  {
    id: 'p-ke-sd', group: 'Rerata dan SD', title: 'Nilai p (uji t) ke SD',
    inputs: [['md', 'Selisih rerata (MD)', -3.8], ['p', 'Nilai p dua sisi', 0.003], ['n1', 'n kelompok 1', 30], ['n2', 'n kelompok 2', 32]],
    latex: ['t = t^{-1}_{1-p/2;\\;n_1+n_2-2}', '\\mathrm{SE}_{\\text{MD}} = \\dfrac{|\\mathrm{MD}|}{t}, \\qquad \\mathrm{SD} = \\dfrac{\\mathrm{SE}_{\\text{MD}}}{\\sqrt{\\tfrac{1}{n_1}+\\tfrac{1}{n_2}}}'],
    explain: 'Nilai p dari uji t berpasangan dengan nilai t tertentu. Dari nilai t dan selisih rerata, SE dan SD dapat dihitung mundur. Gunakan nilai p yang <em>tepat</em> (mis. p = 0,003), bukan "p &lt; 0,05".',
    r: 't  <- qt(1 - p/2, df = n1 + n2 - 2)\nse <- abs(md) / t\nsd <- se / sqrt(1/n1 + 1/n2)',
    ref: 'Cochrane Handbook v6.5, bagian 6.5.2.3',
    compute: ({ md, p, n1, n2 }) => {
      if (!need(md) || !(p > 0 && p < 1) || !pos(n1, n2)) return null;
      const t = qt(1 - p / 2, n1 + n2 - 2), se = Math.abs(md) / t;
      return [['t', t, 4], ['SE selisih rerata', se, 4], ['SD (tiap kelompok)', se / Math.sqrt(1 / n1 + 1 / n2), 3]];
    },
  },
  {
    id: 'median-ke-mean', group: 'Rerata dan SD', title: 'Median, IQR, rentang ke rerata dan SD',
    inputs: [['n', 'Jumlah sampel (n)', 60], ['m', 'Median', 30], ['q1', 'Kuartil 1 (Q1) – kosongkan bila tidak ada', 22], ['q3', 'Kuartil 3 (Q3)', 41], ['a', 'Minimum – kosongkan bila tidak ada', ''], ['b', 'Maksimum', '']],
    latex: ['\\text{S2 (median, IQR): } \\bar{x} \\approx w\\,\\frac{q_1+q_3}{2}+(1-w)\\,m,\\quad w = 0{,}7+\\frac{0{,}39}{n}', '\\mathrm{SD} \\approx \\frac{q_3-q_1}{2\\,\\Phi^{-1}\\!\\left(\\frac{0{,}75n-0{,}125}{n+0{,}25}\\right)}', '\\text{S1 (median, rentang): } \\bar{x} \\approx w\\,\\frac{a+b}{2}+(1-w)\\,m,\\; w=\\frac{4}{4+n^{0{,}75}};\\quad \\mathrm{SD} \\approx \\frac{b-a}{2\\,\\Phi^{-1}\\!\\left(\\frac{n-0{,}375}{n+0{,}25}\\right)}'],
    explain: 'Studi klinis sering melaporkan median karena data miring (skewed). Rumus Luo dkk. (2018) untuk rerata dan Wan dkk. (2014) untuk SD (untuk n kecil memakai nilai tabel eksak Wan, persis seperti paket <code>meta</code>) memberi taksiran yang baik bila data kira-kira simetris. Bila data sangat miring (mis. lama rawat, kadar CRP), hasil konversi bisa bias: laporkan sebagai keterbatasan dan lakukan analisis sensitivitas tanpa studi hasil konversi. Paket <code>meta</code> dapat melakukan konversi ini otomatis (argumen <code>median.e</code>, <code>q1.e</code>, <code>q3.e</code>).',
    r: '# otomatis di dalam meta-analisis\nmetacont(..., median.e = median, q1.e = q1, q3.e = q3,\n         method.mean = "Luo", method.sd = "Wan")\n# atau satu per satu: lihat skrip 17-median-iqr-ke-mean-sd.R',
    ref: 'Luo D, dkk. Stat Methods Med Res. 2018;27:1785-805. Wan X, dkk. BMC Med Res Methodol. 2014;14:135',
    compute: ({ n, m, q1, q3, a, b }) => {
      if (!pos(n) || !need(m)) return null;
      const hasQ = need(q1, q3), hasR = need(a, b);
      const xi = xiWan(Math.round(n)), eta = etaWan(Math.round(n));
      if (hasQ && hasR) { const w2 = 2.2 / (2.2 + n ** 0.75), w3 = 0.7 - 0.72 / n ** 0.55; return [['Skenario', 'S3: min, Q1, median, Q3, maks'], ['Rerata (Luo)', w2 * (a + b) / 2 + w3 * (q1 + q3) / 2 + (1 - w2 - w3) * m, 3], ['SD (Wan)', (b - a) / (2 * xi) + (q3 - q1) / (2 * eta), 3]]; }
      if (hasQ) { const w = 0.7 + 0.39 / n; return [['Skenario', 'S2: median dan IQR'], ['Rerata (Luo)', w * (q1 + q3) / 2 + (1 - w) * m, 3], ['SD (Wan)', (q3 - q1) / eta, 3]]; }
      if (hasR) { const w = 4 / (4 + n ** 0.75); return [['Skenario', 'S1: median dan rentang'], ['Rerata (Luo)', w * (a + b) / 2 + (1 - w) * m, 3], ['SD (Wan)', (b - a) / xi, 3]]; }
      return null;
    },
  },
  {
    id: 'gabung-kelompok', group: 'Rerata dan SD', title: 'Menggabungkan dua kelompok menjadi satu',
    inputs: [['n1', 'n kelompok A', 25], ['m1', 'Rerata A', 12.4], ['s1', 'SD A', 3.1], ['n2', 'n kelompok B', 27], ['m2', 'Rerata B', 14.0], ['s2', 'SD B', 3.6]],
    latex: ['N = n_1+n_2, \\qquad \\bar{x} = \\frac{n_1\\bar{x}_1+n_2\\bar{x}_2}{N}', '\\mathrm{SD} = \\sqrt{\\dfrac{(n_1-1)\\mathrm{SD}_1^2+(n_2-1)\\mathrm{SD}_2^2+\\frac{n_1 n_2}{N}(\\bar{x}_1-\\bar{x}_2)^2}{N-1}}'],
    explain: 'Dipakai bila satu studi punya dua lengan intervensi (mis. dosis 50 mg dan 100 mg) tetapi Anda ingin satu kelompok intervensi saja, agar kelompok kontrol tidak dihitung dua kali (<em>unit-of-analysis error</em>). Suku terakhir di pembilang menambahkan variasi akibat perbedaan rerata kedua kelompok.',
    r: 'N  <- n1 + n2\nm  <- (n1*m1 + n2*m2) / N\nsd <- sqrt(((n1-1)*s1^2 + (n2-1)*s2^2 + n1*n2/N*(m1-m2)^2) / (N-1))',
    ref: 'Cochrane Handbook v6.5, Tabel 6.5.a',
    compute: ({ n1, m1, s1, n2, m2, s2 }) => {
      if (!pos(n1, n2, s1, s2) || !need(m1, m2)) return null;
      const N = n1 + n2;
      return [['n gabungan', N, 0], ['Rerata gabungan', (n1 * m1 + n2 * m2) / N, 3], ['SD gabungan', Math.sqrt(((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2 + ((n1 * n2) / N) * (m1 - m2) ** 2) / (N - 1)), 3]];
    },
  },
  {
    id: 'sd-perubahan', group: 'Rerata dan SD', title: 'SD perubahan dari baseline (change score)',
    inputs: [['sb', 'SD baseline', 9.0], ['sf', 'SD akhir (follow-up)', 9.5], ['r', 'Korelasi baseline–akhir (r)', 0.7]],
    latex: ['\\mathrm{SD}_{\\Delta} = \\sqrt{\\mathrm{SD}_{b}^2 + \\mathrm{SD}_{f}^2 - 2\\,r\\,\\mathrm{SD}_{b}\\,\\mathrm{SD}_{f}}', 'r = \\dfrac{\\mathrm{SD}_{b}^2+\\mathrm{SD}_{f}^2-\\mathrm{SD}_{\\Delta}^2}{2\\,\\mathrm{SD}_{b}\\,\\mathrm{SD}_{f}}'],
    explain: 'Banyak RCT hanya melaporkan rerata ± SD sebelum dan sesudah. Untuk memakai skor perubahan, SD perubahan perlu korelasi <em>r</em> antara pengukuran awal dan akhir. Ambil <em>r</em> dari studi lain yang melaporkan ketiga SD (rumus kedua), atau pakai beberapa nilai (0,3; 0,5; 0,7) sebagai analisis sensitivitas.',
    r: 'sd_change <- sqrt(sd_b^2 + sd_f^2 - 2 * r * sd_b * sd_f)',
    ref: 'Cochrane Handbook v6.5, bagian 6.5.2.8',
    compute: ({ sb, sf, r }) => (pos(sb, sf) && r >= -1 && r <= 1 ? [['SD perubahan', Math.sqrt(sb * sb + sf * sf - 2 * r * sb * sf), 3]] : null),
  },
  {
    id: 'smd', group: 'Ukuran efek', title: "Standardized mean difference (Hedges' g)",
    inputs: [['m1', 'Rerata kelompok 1', 25.4], ['s1', 'SD kelompok 1', 6.1], ['n1', 'n kelompok 1', 40], ['m2', 'Rerata kelompok 2', 22.0], ['s2', 'SD kelompok 2', 5.8], ['n2', 'n kelompok 2', 42]],
    latex: ['d = \\frac{\\bar{x}_1-\\bar{x}_2}{S_{\\text{pooled}}},\\quad S_{\\text{pooled}}=\\sqrt{\\frac{(n_1-1)s_1^2+(n_2-1)s_2^2}{n_1+n_2-2}}', 'g = J \\cdot d,\\quad J \\approx 1-\\frac{3}{4(n_1+n_2)-9}', '\\mathrm{SE}_g = \\sqrt{\\frac{1}{n_1}+\\frac{1}{n_2}+g^2 K},\\quad K \\approx \\frac{1}{2(n_1+n_2-3{,}94)}'],
    explain: 'SMD menyatakan selisih dalam "satuan SD", sehingga skala berbeda (mis. skor nyeri VAS 0–10 dan 0–100) dapat digabung. Koreksi Hedges (J) mengurangi bias pada sampel kecil. Aturan kasar Cohen: 0,2 kecil; 0,5 sedang; 0,8 besar, tetapi selalu tafsirkan secara klinis. Kalkulator ini memakai J dan K eksak seperti <code>meta</code> 9.',
    r: 'library(meta)\nm <- metacont(n1, m1, s1, n2, m2, s2, sm = "SMD")   # Hedges g\n# atau: metafor::escalc(measure = "SMD", ...)',
    ref: 'Hedges LV, Olkin I. 1985; Cochrane Handbook v6.5, bagian 6.5.1.2',
    compute: ({ m1, s1, n1, m2, s2, n2 }) => {
      if (!pos(s1, s2, n1, n2) || !need(m1, m2) || n1 + n2 < 4) return null;
      const N = n1 + n2, df = N - 2, sp = Math.sqrt(((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / df), d = (m1 - m2) / sp;
      const J = Math.exp(lgam(df / 2) - Math.log(Math.sqrt(df / 2)) - lgam((df - 1) / 2)), K = 1 - (df - 2) / (df * J * J);
      const g = J * d, se = Math.sqrt(1 / n1 + 1 / n2 + g * g * K), z = 1.959964;
      return [['SD gabungan', sp, 3], ["Cohen's d", d, 3], ["Hedges' g", g, 3], ['SE g', se, 4], ['95% CI', `${(g - z * se).toFixed(3)} sampai ${(g + z * se).toFixed(3)}`]];
    },
  },
  {
    id: 'smd-ke-or', group: 'Ukuran efek', title: 'SMD ke log odds ratio (dan sebaliknya)',
    inputs: [['smd', 'SMD', 0.5], ['se', 'SE SMD (opsional)', 0.2]],
    latex: ['\\ln(\\mathrm{OR}) = \\frac{\\pi}{\\sqrt{3}}\\,\\mathrm{SMD} \\approx 1{,}814 \\times \\mathrm{SMD}', '\\mathrm{SE}_{\\ln \\mathrm{OR}} = \\frac{\\pi}{\\sqrt{3}}\\,\\mathrm{SE}_{\\mathrm{SMD}}'],
    explain: 'Berguna bila sebagian studi melaporkan luaran biner dan sebagian kontinu untuk konsep yang sama. Asumsinya: luaran biner berasal dari variabel kontinu dengan distribusi logistik. Lakukan analisis sensitivitas.',
    r: 'lnOR <- smd * pi / sqrt(3)\nse_lnOR <- se_smd * pi / sqrt(3)\nOR <- exp(lnOR)',
    ref: 'Chinn S. Stat Med. 2000;19:3127-31; Cochrane Handbook v6.5, bagian 10.6',
    compute: ({ smd, se }) => {
      if (!need(smd)) return null;
      const k = Math.PI / Math.sqrt(3), out = [['ln(OR)', smd * k, 4], ['OR', Math.exp(smd * k), 3]];
      if (pos(se)) out.push(['SE ln(OR)', se * k, 4], ['95% CI OR', `${Math.exp(smd * k - 1.959964 * se * k).toFixed(3)} sampai ${Math.exp(smd * k + 1.959964 * se * k).toFixed(3)}`]);
      return out;
    },
  },
  {
    id: 'rasio-ke-se', group: 'Ukuran efek', title: 'OR / RR / HR dengan 95% CI (atau p) ke log dan SE',
    inputs: [['est', 'Rasio (OR, RR, atau HR)', 2.38], ['lo', 'Batas bawah 95% CI', 0.87], ['hi', 'Batas atas 95% CI', 6.53], ['p', 'atau: nilai p tepat (kosongkan bila ada CI)', '']],
    latex: ['\\mathrm{SE}_{\\ln} = \\frac{\\ln(\\text{atas})-\\ln(\\text{bawah})}{2 \\times 1{,}96}', '\\text{dari nilai } p:\\; z = \\Phi^{-1}(1-p/2),\\quad \\mathrm{SE}_{\\ln} = \\frac{|\\ln(\\text{rasio})|}{z}'],
    explain: 'Rasio bersifat multiplikatif dan CI-nya tidak simetris; pada skala logaritma CI menjadi simetris. Itulah sebabnya meta-analisis rasio dilakukan pada log(rasio). Nilai TE dan SE ini dimasukkan ke <code>metagen()</code> (generic inverse variance). Periksa: ln(rasio) seharusnya berada di tengah ln(bawah) dan ln(atas); bila jauh berbeda, CI di artikel mungkin dibulatkan atau tidak simetris.',
    r: 'TE   <- log(est)\nseTE <- (log(atas) - log(bawah)) / (2 * qnorm(0.975))\nmetagen(TE, seTE, sm = "HR")   # atau langsung: metagen(TE = log(est), lower = log(bawah), upper = log(atas), sm = "HR")',
    ref: 'Cochrane Handbook v6.5, bagian 6.3.2',
    compute: ({ est, lo, hi, p }) => {
      if (!pos(est)) return null;
      const out = [['ln(rasio) = TE', ln(est), 4]];
      if (pos(lo, hi) && hi > lo) { const se = (ln(hi) - ln(lo)) / (2 * 1.959964); out.push(['SE ln(rasio)', se, 4], ['Titik tengah ln CI (cek)', (ln(lo) + ln(hi)) / 2, 4]); }
      else if (p > 0 && p < 1) { const z = qnorm(1 - p / 2); out.push(['z', z, 4], ['SE ln(rasio)', Math.abs(ln(est)) / z, 4]); }
      else return null;
      return out;
    },
  },
  {
    id: 'tabel-2x2', group: 'Ukuran efek', title: 'Tabel 2×2: OR, RR, RD, NNT',
    inputs: [['a', 'Kejadian pada intervensi (a)', 23], ['n1', 'Total intervensi (n₁)', 250], ['c', 'Kejadian pada kontrol (c)', 8], ['n2', 'Total kontrol (n₂)', 250]],
    latex: ['\\mathrm{RR} = \\frac{a/n_1}{c/n_2},\\quad \\mathrm{SE}_{\\ln \\mathrm{RR}} = \\sqrt{\\tfrac{1}{a}-\\tfrac{1}{n_1}+\\tfrac{1}{c}-\\tfrac{1}{n_2}}', '\\mathrm{OR} = \\frac{a\\,d}{b\\,c},\\quad \\mathrm{SE}_{\\ln \\mathrm{OR}} = \\sqrt{\\tfrac{1}{a}+\\tfrac{1}{b}+\\tfrac{1}{c}+\\tfrac{1}{d}}', '\\mathrm{RD} = \\frac{a}{n_1}-\\frac{c}{n_2},\\qquad \\mathrm{NNT} = \\frac{1}{|\\mathrm{RD}|}'],
    explain: 'b = n₁ − a dan d = n₂ − c. RR mudah dipahami pasien ("risiko 2 kali lipat"); OR mendekati RR bila kejadian jarang (&lt; 10%). NNT/NNH menyatakan berapa pasien perlu diobati agar satu kejadian tercegah (atau timbul). Bila ada sel bernilai 0, kalkulator menambahkan 0,5 ke keempat sel (koreksi kontinuitas).',
    r: 'library(meta)\nmetabin(a, n1, c, n2, sm = "OR")   # ganti "RR" atau "RD"',
    ref: 'Cochrane Handbook v6.5, bagian 6.4',
    compute: ({ a, n1, c, n2 }) => {
      if (!pos(n1, n2) || !(a >= 0 && c >= 0 && a <= n1 && c <= n2)) return null;
      let A = a, B = n1 - a, C = c, D = n2 - c; const zc = [A, B, C, D].some((x) => x === 0);
      if (zc) { A += 0.5; B += 0.5; C += 0.5; D += 0.5; }
      const z = 1.959964, or = (A * D) / (B * C), seor = Math.sqrt(1 / A + 1 / B + 1 / C + 1 / D);
      const rr = (A / (A + B)) / (C / (C + D)), serr = Math.sqrt(1 / A - 1 / (A + B) + 1 / C - 1 / (C + D));
      const p1 = a / n1, p2 = c / n2, rd = p1 - p2, serd = Math.sqrt((p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2);
      const ci = (e, s) => `${Math.exp(ln(e) - z * s).toFixed(3)} sampai ${Math.exp(ln(e) + z * s).toFixed(3)}`;
      return [['Risiko intervensi', p1, 4], ['Risiko kontrol', p2, 4], ['RR', rr, 3], ['95% CI RR', ci(rr, serr)], ['OR', or, 3], ['95% CI OR', ci(or, seor)], ['RD', rd, 4], ['95% CI RD', `${(rd - z * serd).toFixed(4)} sampai ${(rd + z * serd).toFixed(4)}`], [rd < 0 ? 'NNT (mencegah 1 kejadian)' : 'NNH (menimbulkan 1 kejadian)', rd === 0 ? Infinity : 1 / Math.abs(rd), 1], ...(zc ? [['Catatan', 'koreksi 0,5 dipakai karena ada sel 0']] : [])];
    },
  },
  {
    id: 'or-ke-rr', group: 'Ukuran efek', title: 'OR ke RR (dengan risiko dasar)',
    inputs: [['or', 'Odds ratio', 2.5], ['p0', 'Risiko dasar kelompok kontrol (0–1)', 0.2]],
    latex: ['\\mathrm{RR} = \\frac{\\mathrm{OR}}{1 - p_0 + p_0 \\times \\mathrm{OR}}', '\\mathrm{OR} = \\frac{\\mathrm{RR}\\,(1-p_0)}{1-\\mathrm{RR}\\,p_0}'],
    explain: 'OR "melebih-lebihkan" RR bila kejadian sering. Untuk menyampaikan hasil ke klinisi atau pasien, konversikan OR gabungan ke RR memakai risiko dasar (p₀) populasi Anda. Gunakan p₀ yang realistis; hasil berubah sesuai p₀.',
    r: 'rr <- or / (1 - p0 + p0 * or)',
    ref: 'Zhang J, Yu KF. JAMA. 1998;280:1690-1; Cochrane Handbook v6.5, bagian 15.4.4',
    compute: ({ or, p0 }) => (pos(or) && p0 > 0 && p0 < 1 ? [['RR', or / (1 - p0 + p0 * or), 3], ['Risiko pada kelompok intervensi', (or * p0) / (1 - p0 + p0 * or), 4]] : null),
  },
  {
    id: 'korelasi', group: 'Ukuran efek', title: 'Korelasi r ke Fisher z (dan CI)',
    inputs: [['r', 'Koefisien korelasi r', 0.45], ['n', 'Jumlah sampel (n)', 80]],
    latex: ['z = \\tfrac{1}{2}\\ln\\!\\left(\\frac{1+r}{1-r}\\right) = \\operatorname{artanh}(r),\\qquad \\mathrm{SE}_z = \\frac{1}{\\sqrt{n-3}}', 'r = \\tanh(z)'],
    explain: 'Distribusi r tidak normal (terbatas −1 sampai 1). Transformasi Fisher z membuatnya mendekati normal sehingga dapat digabung; hasil akhir dikembalikan ke r dengan tanh.',
    r: 'library(meta)\nmetacor(cor = r, n = n)   # Fisher z otomatis',
    ref: 'Borenstein M, dkk. Introduction to Meta-Analysis. 2009, bab 6',
    compute: ({ r, n }) => {
      if (!(r > -1 && r < 1) || !(n > 3)) return null;
      const z = Math.atanh(r), se = 1 / Math.sqrt(n - 3);
      return [['Fisher z', z, 4], ['SE z', se, 4], ['95% CI r', `${Math.tanh(z - 1.959964 * se).toFixed(3)} sampai ${Math.tanh(z + 1.959964 * se).toFixed(3)}`]];
    },
  },
  {
    id: 'proporsi', group: 'Ukuran efek', title: 'Proporsi dengan 95% CI (Wilson dan eksak)',
    inputs: [['x', 'Jumlah kejadian', 32], ['n', 'Total', 55]],
    latex: ['\\hat{p} = \\frac{x}{n},\\qquad \\text{Wilson: } \\frac{\\hat{p}+\\frac{z^2}{2n} \\pm z\\sqrt{\\frac{\\hat{p}(1-\\hat{p})}{n}+\\frac{z^2}{4n^2}}}{1+\\frac{z^2}{n}}', '\\operatorname{logit}(\\hat{p}) = \\ln\\frac{x}{n-x},\\qquad \\mathrm{SE} = \\sqrt{\\frac{1}{x}+\\frac{1}{n-x}}'],
    explain: 'CI "Wald" (p ± 1,96 SE) bisa keluar dari 0–1 bila proporsi ekstrem atau sampel kecil. CI Wilson dan Clopper-Pearson (eksak) lebih tepat; paket <code>meta</code> memakai Clopper-Pearson untuk tiap studi pada forest plot proporsi.',
    r: 'binom.test(x, n)$conf.int          # Clopper-Pearson\nmetaprop(x, n, sm = "PLOGIT")      # meta-analisis proporsi',
    ref: 'Newcombe RG. Stat Med. 1998;17:857-72',
    compute: ({ x, n }) => {
      if (!pos(n) || !(x >= 0 && x <= n)) return null;
      const p = x / n, z = 1.959964, den = 1 + (z * z) / n, cen = (p + (z * z) / (2 * n)) / den, half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / den;
      const out = [['Proporsi', p, 4], ['95% CI Wilson', `${(cen - half).toFixed(4)} sampai ${(cen + half).toFixed(4)}`]];
      if (x > 0 && x < n) out.push(['logit', Math.log(x / (n - x)), 4], ['SE logit', Math.sqrt(1 / x + 1 / (n - x)), 4]);
      return out;
    },
  },
  {
    id: 'hr-logrank', group: 'Ukuran efek', title: 'HR dari statistik log-rank (O − E dan V)',
    inputs: [['oe', 'O − E (observed minus expected)', -5.2], ['v', 'Varians V', 11.4]],
    latex: ['\\ln(\\mathrm{HR}) = \\frac{O-E}{V},\\qquad \\mathrm{SE}_{\\ln \\mathrm{HR}} = \\frac{1}{\\sqrt{V}}'],
    explain: 'Bila artikel tidak melaporkan HR tetapi menyajikan statistik log-rank, HR dapat ditaksir dengan metode Peto. Untuk ekstraksi dari kurva Kaplan-Meier, lihat Tierney dkk. (2007) dan perangkat digitizer (mis. WebPlotDigitizer).',
    r: 'lnHR <- oe / v\nseHR <- 1 / sqrt(v)\nexp(lnHR)',
    ref: 'Tierney JF, dkk. Trials. 2007;8:16',
    compute: ({ oe, v }) => (need(oe) && pos(v) ? [['ln(HR)', oe / v, 4], ['SE ln(HR)', 1 / Math.sqrt(v), 4], ['HR', Math.exp(oe / v), 3], ['95% CI HR', `${Math.exp(oe / v - 1.959964 / Math.sqrt(v)).toFixed(3)} sampai ${Math.exp(oe / v + 1.959964 / Math.sqrt(v)).toFixed(3)}`]] : null),
  },
];

// Laboratory unit conversions (SI <-> conventional)
export const UNITS = [
  ['Glukosa', 'mg/dL', 'mmol/L', 1 / 18.016],
  ['Kolesterol total, LDL, HDL', 'mg/dL', 'mmol/L', 1 / 38.67],
  ['Trigliserida', 'mg/dL', 'mmol/L', 1 / 88.57],
  ['Kreatinin', 'mg/dL', 'µmol/L', 88.42],
  ['Ureum (BUN, nitrogen urea)', 'mg/dL', 'mmol/L', 1 / 2.801],
  ['Asam urat', 'mg/dL', 'µmol/L', 59.48],
  ['Bilirubin', 'mg/dL', 'µmol/L', 17.1],
  ['Kalsium', 'mg/dL', 'mmol/L', 1 / 4.008],
  ['Hemoglobin', 'g/dL', 'g/L', 10],
  ['Albumin', 'g/dL', 'g/L', 10],
];
export function hba1c(v, toIFCC = true) { return toIFCC ? (v - 2.15) * 10.929 : v / 10.929 + 2.15; }
export { pnorm };
