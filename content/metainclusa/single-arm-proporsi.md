---
title: "Meta-analisis single-arm: proporsi dan prevalensi"
short_title: Single-arm proporsi
description: Menggabungkan prevalensi dari beberapa studi satu kelompok dengan metaprop. Contoh nyata 14 studi disfungsi ventrikel kanan pada kardiomiopati peripartum, dari forest plot sampai kalimat naskah.
level: inti
order: 1
minutes: 25
packages: [meta]
keywords: [meta-analisis prevalensi, single arm meta-analysis, metaprop, pooled prevalence R]
script: 02-single-arm-proporsi.R
datasets:
  - { label: prevalensi RVD, file: prevalensi_rvd_ppcm.csv }
generator: prevalensi_rvd_ppcm
source: "Wijayanto MA, Tristan CD, Lukas GA, Rahma AA, Ilyas MF, Myrtha R, Muliawan HS, Siswanto BB. Prevalence and associated outcomes of right ventricular dysfunction in peripartum cardiomyopathy: a systematic review, meta-analysis and meta-regression. *Open Heart*. 2025;12(2):e003253."
source_doi: 10.1136/openhrt-2025-003253
updated: 2026-12-03
---

**Single-arm** berarti setiap studi hanya menyumbang satu kelompok, tanpa pembanding. Pertanyaan yang dijawab: *berapa prevalensi (atau insidensi, angka keberhasilan, angka komplikasi) rata-rata dari semua studi?* Desain ini sangat sering dipakai untuk prevalensi penyakit, temuan klinis, atau luaran setelah suatu tindakan.

## Data contoh

Wijayanto dkk. (2025) mengumpulkan 14 studi yang melaporkan jumlah pasien kardiomiopati peripartum (PPCM) dengan disfungsi ventrikel kanan (RVD).

| studi | kejadian | total |
|---|---|---|
| Amos 2006 | 32 | 55 |
| Karaye 2011 | 30 | 55 |
| … | … | … |
| Prameswari 2024 | 36 | 138 |

Hanya dua kolom angka yang dibutuhkan: **kejadian** (jumlah pasien dengan RVD) dan **total** (jumlah pasien). Dataset lengkap memiliki kolom tambahan (tahun, negara, desain, modalitas, usia, LVEF) yang dipakai di tutorial subgrup dan meta-regresi.

## Langkah 1. Baca data

```r
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
dat[, c("studi", "kejadian", "total")]
```

## Langkah 2. Jalankan meta-analisis

```r
m <- metaprop(event = kejadian, n = total, studlab = studi, data = dat,
              sm = "PRAW",          # proporsi mentah (seperti di paper)
              method.tau = "PM",    # penaksir tau^2 Paule-Mandel
              common = FALSE,       # tampilkan model efek acak saja
              prediction = TRUE)    # tampilkan interval prediksi
summary(m)
```

Arti setiap argumen:

- `event`, `n`: kolom jumlah kejadian dan jumlah total.
- `studlab`: label studi pada forest plot.
- `sm` (*summary measure*): `"PRAW"` proporsi mentah; `"PLOGIT"` transformasi logit (bawaan paket); `"PFT"` Freeman-Tukey.
- `method.tau`: cara menaksir heterogenitas antarstudi (REML, PM, atau DL).
- `common = FALSE`: model efek tetap tidak ditampilkan, karena untuk prevalensi dari populasi yang berbeda-beda, model efek acak lebih masuk akal.

## Langkah 3. Baca hasilnya

```text
                     Proportion           95% CI
Random effects model     0.4772 [0.3632; 0.5912]
Prediction interval             [0.0081; 0.9464]

Quantifying heterogeneity (with 95% CIs):
 tau^2 = 0.0438 [0.0215; 0.1189]; tau = 0.2092 [0.1467; 0.3449]
 I^2 = 95.3% [93.5%; 96.6%]; H = 4.62 [3.93; 5.43]

Test of heterogeneity:
      Q d.f.  p-value
 277.53   13 < 0.0001
```

- **Prevalensi gabungan 0,48 (95% CI 0,36–0,59)**: hampir separuh pasien PPCM mengalami RVD. Angka ini identik dengan paper (0,48; 0,36–0,59; τ² = 0,0438; I² = 95,3%).
- **I² = 95,3%**: hampir seluruh variasi antarstudi berasal dari perbedaan nyata, bukan kebetulan. Ini wajar untuk prevalensi lintas negara dan definisi RVD yang berbeda, dan menjadi alasan untuk [analisis subgrup](/teaching/meta-analisis/analisis-subgrup/) dan [meta-regresi](/teaching/meta-analisis/meta-regresi/).
- **Interval prediksi 0,01–0,95**: prevalensi di satu populasi baru bisa sangat rendah atau sangat tinggi. Laporkan ini agar pembaca tidak salah menafsirkan rerata sebagai angka "pasti".
- Paket `meta` tidak memberikan nilai p untuk proporsi tunggal, karena memang tidak ada hipotesis nol yang diuji.

## Langkah 4. Forest plot

```r
forest(m)                                                      # tampil di panel Plots
forest(m, filename = "forest-prevalensi.png", width = 10)      # simpan resolusi tinggi
```

<figure><img src="/uploads/images/metainclusa/gambar-02-forest-prevalensi.webp" alt="Forest plot prevalensi RVD dari 14 studi" width="1400" height="798" loading="lazy" decoding="async" /><figcaption>Forest plot hasil kode di atas (meta 9.0-0). Kotak = prevalensi tiap studi dengan 95% CI eksak Clopper-Pearson; diamond = prevalensi gabungan; batang merah = interval prediksi.</figcaption></figure>

Gambar di atas berlabel bahasa Inggris, bawaan paket `meta`, dan siap untuk naskah jurnal. Untuk skripsi, tesis, atau presentasi berbahasa Indonesia, pakai `forest_id()` dari berkas [`label-indonesia.R`](/uploads/files/metainclusa/r/label-indonesia.R) (penjelasan di tutorial [Dasar R](/teaching/meta-analisis/dasar-r/#label-gambar-bahasa-indonesia)). Argumen `forest()` lain tetap bisa dipakai, misalnya persen:

```r
source("https://muhana-ilyas.com/uploads/files/metainclusa/r/label-indonesia.R")
forest_id(m, pscale = 100, smlab = "Prevalensi (%)", xlab = "Prevalensi RVD (%)",
          leftlabs = c("Studi", "Kejadian", "Total", "Bobot", "Prevalensi (%)", "95% CI"),
          filename = "forest-prevalensi-id.png", width = 10)
```

<figure><img src="/uploads/images/metainclusa/gambar-02-forest-prevalensi-id.webp" alt="Forest plot prevalensi berbahasa Indonesia dalam persen" width="1400" height="644" loading="lazy" decoding="async" /><figcaption>Versi berbahasa Indonesia dalam persen: inilah keunggulan R dibanding perangkat lunak berbasis menu, hampir setiap elemen gambar dapat disesuaikan.</figcaption></figure>

## Langkah 5. Transformasi mana yang dipakai?

Proporsi mentah (`PRAW`) mudah dipahami, tetapi bermasalah bila proporsi mendekati 0 atau 1: interval kepercayaan bisa terpotong di 0 atau 1, dan variansnya tidak stabil. Sebagai analisis sensitivitas, ulangi dengan transformasi logit dan model GLMM (bawaan paket `meta`):

```r
m_glmm <- metaprop(event = kejadian, n = total, studlab = studi, data = dat,
                   sm = "PLOGIT", method = "GLMM", common = FALSE, prediction = TRUE)
summary(m_glmm)
```

| Metode | Prevalensi | 95% CI | I² |
|---|---|---|---|
| Proporsi mentah + Paule-Mandel | 0,477 | 0,363–0,591 | 95,3% |
| Logit + GLMM | 0,474 | 0,355–0,597 | 92,0% |

Hasilnya hampir sama karena prevalensi di sini berada di tengah (0,2–0,9). Bedanya akan jauh lebih besar pada proporsi ekstrem, misalnya temuan otopsi dengan prevalensi 99% pada Tristan dkk. (2025), di mana batas CI dengan proporsi mentah mentok di 1,00.

> **Rekomendasi praktis.** Gunakan `PLOGIT` dengan `method = "GLMM"` sebagai analisis utama bila banyak proporsi mendekati 0 atau 1, dan laporkan transformasi yang dipakai. Freeman-Tukey (`PFT`) masih banyak dipakai, tetapi transformasi baliknya dapat menyesatkan (Schwarzer dkk. 2019).

## Menulis di naskah

**Metode.** *"Pooled prevalence was estimated using a random-effects model with the Paule-Mandel estimator of between-study variance on untransformed proportions; a generalized linear mixed model with logit transformation was used as a sensitivity analysis. Heterogeneity was assessed with I², τ² and 95% prediction intervals. Analyses were performed in R (version 4.6.2) using the meta package (version 9.0-0)."*

**Hasil (Indonesia).** *Prevalensi gabungan disfungsi ventrikel kanan pada PPCM adalah 48% (IK 95% 36–59%; 14 studi; 1.385 pasien), dengan heterogenitas yang sangat tinggi (I² = 95,3%; τ² = 0,044; interval prediksi 95% 1–95%).*

## Kesalahan umum

- Memasukkan **persen** ke kolom kejadian. Kolom kejadian harus jumlah orang.
- Menafsirkan I² tinggi sebagai "meta-analisis tidak valid". I² tinggi adalah informasi; tugas Anda menjelaskannya (subgrup, meta-regresi) dan menampilkan interval prediksi.
- Memakai model efek tetap untuk prevalensi dari populasi yang jelas berbeda.
- Tidak menyebut transformasi (PRAW, PLOGIT, PFT) di bagian Metode.

## Rujukan

- Schwarzer G, Chemaitelly H, Abu-Raddad LJ, Rücker G. Seriously misleading results using inverse of Freeman-Tukey double arcsine transformation in meta-analysis of single proportions. *Res Synth Methods*. 2019;10:476-83. doi:10.1002/jrsm.1348
- Barker TH, Migliavaca CB, Stein C, dkk. Conducting proportional meta-analysis in different types of systematic reviews: a guide for synthesisers of evidence. *BMC Med Res Methodol*. 2021;21:189. doi:10.1186/s12874-021-01381-z
- Balduzzi S, Rücker G, Schwarzer G. How to perform a meta-analysis with R: a practical tutorial. *Evid Based Ment Health*. 2019;22:153-60.
