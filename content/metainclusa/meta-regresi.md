---
title: "Meta-regresi: apakah karakteristik studi menjelaskan perbedaan hasil?"
short_title: Meta-regresi
description: Menghubungkan ukuran efek dengan kovariat tingkat studi (tahun, usia, LVEF) dengan metareg, membaca koefisien dan R², membuat bubble plot, plus pengantar meta-analisis dosis-respons.
level: lanjutan
order: 5
minutes: 25
packages: [meta, metafor]
keywords: [meta-regresi R, metareg, bubble plot, meta-regression tutorial, dose-response meta-analysis]
script: 14-meta-regresi.R
datasets:
  - { label: prevalensi RVD + kovariat, file: prevalensi_rvd_ppcm.csv }
generator: prevalensi_rvd_ppcm
source: "Wijayanto MA, Tristan CD, Lukas GA, Rahma AA, Ilyas MF, Myrtha R, Muliawan HS, Siswanto BB. Prevalence and associated outcomes of right ventricular dysfunction in peripartum cardiomyopathy: a systematic review, meta-analysis and meta-regression. *Open Heart*. 2025;12(2):e003253 (Tabel 2, Gambar 2B)."
source_doi: 10.1136/openhrt-2025-003253
updated: 2026-12-03
---

Analisis subgrup membandingkan kelompok; **meta-regresi** melangkah lebih jauh dengan kovariat **kontinu**: apakah prevalensi berubah seiring tahun publikasi, rerata usia, atau LVEF awal? Prinsipnya regresi linear biasa, tetapi setiap studi diberi bobot dan ada τ² residual.

$$
y_i = \beta_0 + \beta_1 x_i + u_i + \varepsilon_i, \qquad u_i \sim N(0, \tau^2_{\text{res}}),\; \varepsilon_i \sim N(0, v_i)
$$

$\beta_1$ adalah perubahan ukuran efek untuk setiap kenaikan satu unit kovariat $x$.

## Kode

```r
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
m <- metaprop(kejadian, total, studlab = studi, data = dat, sm = "PRAW",
              method.tau = "PM", common = FALSE)

mr_tahun <- metareg(m, ~ tahun)
mr_tahun
bubble(mr_tahun, xlab = "Publication year", ylab = "Prevalence of RVD",   # Indonesia: "Tahun publikasi", "Prevalensi RVD"
       col.line = "#ca3737", studlab = FALSE)
```

## Membaca output

```text
Mixed-Effects Model (k = 14; tau^2 estimator: PM)
tau^2 (estimated amount of residual heterogeneity):     0.0344
R^2 (amount of heterogeneity accounted for):            21.52%
Test of Moderators (coefficient 2):
QM(df = 1) = 4.2663, p-val = 0.0389

         estimate       se     zval    pval    ci.lb    ci.ub
intrcpt   45.0420  21.5764   2.0876  0.0368   2.7530  87.3310
tahun     -0.0221   0.0107  -2.0655  0.0389  -0.0430  -0.0011
```

- **Koefisien tahun −0,022 (95% CI −0,043 sampai −0,001; p = 0,04)**: setiap tahun, prevalensi RVD yang dilaporkan turun sekitar **2,2 poin persentase**. Paper melaporkan −0,02 (−0,04 sampai −0,001), sesuai.
- **Intersep 45,04** tidak bermakna secara klinis (prevalensi pada "tahun 0"); abaikan. Bila ingin intersep yang bermakna, pusatkan kovariat: `~ I(tahun - 2015)`.
- **R² = 21,5%**: tahun publikasi menjelaskan sekitar seperlima heterogenitas antarstudi. τ² residual 0,034 (turun dari 0,044).
- **QM** adalah uji untuk semua kovariat sekaligus; dengan satu kovariat, p-nya sama dengan p koefisien.

<figure><img src="/uploads/images/metainclusa/gambar-14-bubble-tahun.webp" alt="Bubble plot meta-regresi prevalensi RVD terhadap tahun" width="1400" height="1179" loading="lazy" decoding="async" /><figcaption>Bubble plot: setiap lingkaran adalah satu studi, ukurannya sesuai bobot; garis merah adalah garis meta-regresi.</figcaption></figure>

## Kovariat lain dan meta-regresi ganda

```r
metareg(m, ~ usia)          # rerata usia (13 studi; satu tanpa data)
metareg(m, ~ lvef)          # LVEF awal
metareg(m, ~ tahun + usia)  # dua kovariat sekaligus
metareg(m, ~ tahun, method.random.ci = "HK")   # inferensi lebih konservatif
```

| Model | Koefisien (95% CI) | p | R² |
|---|---|---|---|
| Tahun | −0,022 (−0,043 sampai −0,001) | 0,04 | 21,5% |
| Usia | −0,035 (−0,078 sampai 0,009) | 0,12 | 11,4% |
| LVEF awal | −0,004 (−0,028 sampai 0,021) | 0,78 | 0% |
| Tahun + usia (k = 13) | tahun −0,019 (p = 0,12); usia −0,022 (p = 0,34) | QM p = 0,07 | 22,9% |
| Tahun, Hartung-Knapp | −0,022 (−0,045 sampai 0,001) | 0,06 | – |

Perhatikan dua pelajaran:

1. Dengan **Hartung-Knapp**, efek tahun tidak lagi bermakna (p = 0,06). Temuan meta-regresi dengan 14 studi itu rapuh; laporkan sebagai eksploratif.
2. Hasil untuk usia dan LVEF sedikit berbeda dari paper (yang memakai 12–13 studi), karena jumlah studi yang masuk analisis bergantung pada kelengkapan data kovariat. **Selalu laporkan k untuk setiap model.**

## Aturan main meta-regresi

- **Minimal sekitar 10 studi per kovariat** (Cochrane Handbook). Dengan 14 studi, satu kovariat saja sudah batas atas yang wajar.
- Rencanakan kovariat di protokol, dengan alasan klinis.
- **Bias ekologis**: hubungan di tingkat studi (rerata usia studi) belum tentu berlaku di tingkat pasien. Rerata usia yang lebih tua tidak berarti pasien yang lebih tua lebih jarang mengalami RVD.
- Kovariat kategorik (mis. `~ modalitas`) setara dengan analisis subgrup dengan τ² bersama.

## Pengantar meta-analisis dosis-respons

Bila kovariatnya **dosis**, meta-regresi dapat menggambarkan kurva dosis-respons. Tristan dkk. (2025) memakai pendekatan ini untuk olezarsen pada dislipidemia: perubahan Apo-C3 dan trigliserida diregresikan terhadap dosis dengan model linear lalu *restricted cubic spline*, dan model spline lebih sesuai daripada linear. Di R, pendekatan sederhananya:

```r
library(metafor)
# yi = selisih rerata vs plasebo per kelompok dosis; vi = variansnya; dosis dalam mg
# res_lin <- rma(yi, vi, mods = ~ dosis, data = d)
# res_spl <- rma(yi, vi, mods = ~ rms::rcs(dosis, 3), data = d)   # spline 3 knot
```

Untuk data dosis-respons yang melibatkan beberapa kelompok dosis dalam satu studi (efek berkorelasi karena berbagi plasebo), gunakan paket `dosresmeta`.

## Menulis di naskah

*"In univariable meta-regression, publication year was inversely associated with RVD prevalence (β = −0.022 per year, 95% CI −0.043 to −0.001; p = 0.04; R² = 21.5%), whereas mean age and baseline LVEF were not. The association with publication year was attenuated with the Hartung-Knapp adjustment (p = 0.06) and should be considered exploratory."*

## Rujukan

- Thompson SG, Higgins JPT. How should meta-regression analyses be undertaken and interpreted? *Stat Med*. 2002;21:1559-73.
- Viechtbauer W. Conducting meta-analyses in R with the metafor package. *J Stat Softw*. 2010;36(3):1-48.
- Tristan CD, Myrtha R, Wijayanto MA, dkk. Efficacy and safety of olezarsen in dyslipidemia: a systematic review and dose-response meta-analysis of randomized controlled trials. *J Saudi Heart Assoc*. 2025;37(3):3. doi:10.37616/2212-5043.1439
- Crippa A, Orsini N. Multivariate dose-response meta-analysis: the dosresmeta R package. *J Stat Softw*. 2016;72(Code Snippet 1):1-15.
