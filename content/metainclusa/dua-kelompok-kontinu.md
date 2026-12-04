---
title: "Dua kelompok, luaran kontinu: MD dan SMD"
short_title: Dua kelompok kontinu (MD, SMD)
description: Meta-analisis selisih rerata (mean difference) dan standardized mean difference (Hedges' g) dengan metacont. Contoh durasi prosedur ablasi dan LVEF pada disfungsi ventrikel kanan.
level: inti
order: 6
minutes: 25
packages: [meta]
keywords: [mean difference meta-analisis, SMD Hedges g R, metacont, meta-analisis data kontinu]
script: 07-dua-kelompok-kontinu.R
datasets:
  - { label: durasi prosedur ZF, file: zf_durasi_md.csv }
  - { label: LVEF RVD vs non-RVD, file: lvef_rvd_md.csv }
generator: zf_durasi_md
source: "Irnizarifka, Tristan CD, Wijayanto MA, dkk. Zero-fluoroscopy versus fluoroscopy-guided catheter ablation in ventricular arrhythmia: a systematic review and meta-analysis. *Narra J*. 2025;5(2):e2094 (Gambar 5A). Wijayanto MA, dkk. *Open Heart*. 2025;12(2):e003253 (Gambar 3B)."
source_doi: 10.52225/narraj.v5i2.2094
updated: 2026-12-03
---

Bila luaran berupa angka (durasi, tekanan darah, LVEF, skor), setiap studi melaporkan **rerata, SD, dan n** untuk kedua kelompok. Ada dua pilihan ukuran efek:

- **Mean difference (MD)**: selisih rerata dalam satuan asli (menit, mmHg, %). Dipakai bila semua studi memakai **skala yang sama**.
- **Standardized mean difference (SMD, Hedges' g)**: selisih dalam satuan SD. Dipakai bila studi mengukur konsep yang sama dengan **skala berbeda** (mis. nyeri dengan VAS 0–10 dan 0–100, depresi dengan PHQ-9 dan BDI).

## Data

Durasi prosedur (menit) pada ablasi tanpa fluoroskopi (ZF) dibanding dengan fluoroskopi (NZF), 8 studi (Irnizarifka dkk. 2025).

```r
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/zf_durasi_md.csv")
dat
```

## Mean difference

```r
m_md <- metacont(n.e = n_zf, mean.e = mean_zf, sd.e = sd_zf,
                 n.c = n_nzf, mean.c = mean_nzf, sd.c = sd_nzf,
                 studlab = studi, data = dat, sm = "MD",
                 method.tau = "REML", common = FALSE, prediction = TRUE,
                 label.e = "Zero-fluoroscopy", label.c = "Non-zero fluoroscopy")
summary(m_md)
forest(m_md, label.left = "Shorter with ZF", label.right = "Longer with ZF",
       filename = "forest-md.png", width = 12)

# Versi label bahasa Indonesia (skripsi/presentasi)
forest_id(m_md, label.left = "Lebih singkat dengan ZF", label.right = "Lebih lama dengan ZF")
```

Urutan argumen `metacont` adalah **n, mean, sd** untuk kelompok intervensi lalu kontrol. Tertukar urutan (mis. sd sebelum mean) adalah kesalahan yang sering.

<figure><img src="/uploads/images/metainclusa/gambar-07-forest-md.webp" alt="Forest plot selisih durasi prosedur" width="1400" height="572" loading="lazy" decoding="async" /><figcaption>Selisih durasi prosedur (menit). Kotak di kiri garis nol berarti prosedur ZF lebih singkat.</figcaption></figure>

```text
Random effects model -19.2169 [-41.1586;  2.7248] -1.72  0.0861
Prediction interval           [-93.3901; 54.9563]
 tau^2 = 858.6155; tau = 29.3021; I^2 = 93.6% [89.6%; 96.0%]
```

**Cara membaca:** rata-rata prosedur ZF 19,2 menit lebih singkat, tetapi 95% CI (−41,2 sampai 2,7) masih mencakup 0 dan p = 0,09, sehingga **belum dapat disimpulkan** ada perbedaan. τ = 29 menit berarti efek sebenarnya antarstudi sangat bervariasi; interval prediksi (−93 sampai 55 menit) menunjukkan di satu senter baru ZF bisa jauh lebih singkat atau justru lebih lama. Angka pooled ini identik dengan paper (MD −19,22; −41,16 sampai 2,72; τ² 858,6155).

> **Versi paket lagi.** Paper melaporkan interval prediksi −95,97 sampai 57,54 (versi lama, df = $k-2$). Dengan `meta` 9.0 hasilnya −93,39 sampai 54,96 (df = $k-1$). Ulangi gaya lama dengan `summary(update(m_md, method.predict = "HTS"))`.

## Standardized mean difference

```r
m_smd <- update(m_md, sm = "SMD", method.smd = "Hedges")
summary(m_smd)
```

Hasil: g = −0,46 (95% CI −0,91 sampai −0,003). Di sini SMD hanya ilustrasi, karena semua studi memakai satuan menit sehingga **MD lebih tepat**. Perhatikan juga bahwa kesimpulan bisa berbeda tipis antara MD dan SMD karena pembobotannya berbeda; inilah alasan memilih ukuran efek di protokol, bukan setelah melihat hasil.

Rumus Hedges' g (dengan koreksi bias sampel kecil $J$):

$$
g = J\,\frac{\bar{x}_1-\bar{x}_2}{S_{\text{pooled}}},\qquad
S_{\text{pooled}} = \sqrt{\frac{(n_1-1)s_1^2+(n_2-1)s_2^2}{n_1+n_2-2}},\qquad
J \approx 1-\frac{3}{4(n_1+n_2)-9}
$$

Tafsiran kasar Cohen: 0,2 kecil, 0,5 sedang, 0,8 besar. Untuk pembaca klinis, SMD dapat dikonversi kembali ke satuan skala yang dikenal dengan mengalikannya dengan SD tipikal.

## Latihan: LVEF pada disfungsi ventrikel kanan

```r
lv <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/lvef_rvd_md.csv")
m_lv <- metacont(n_rvd, mean_rvd, sd_rvd, n_nonrvd, mean_nonrvd, sd_nonrvd,
                 studlab = studi, data = lv, sm = "MD", method.tau = "REML",
                 common = FALSE, prediction = TRUE, label.e = "RVD", label.c = "Non-RVD")
summary(m_lv)
```

<figure><img src="/uploads/images/metainclusa/gambar-07-forest-lvef.webp" alt="Forest plot LVEF pada RVD vs non-RVD" width="1400" height="525" loading="lazy" decoding="async" /><figcaption>LVEF pasien PPCM dengan RVD 10,9 poin persentase lebih rendah: MD −10,94 (95% CI −14,80 sampai −7,08), identik dengan paper.</figcaption></figure>

## Menulis di naskah

*"Procedural duration did not differ significantly between zero-fluoroscopy and fluoroscopy-guided ablation (8 studies; MD −19.22 min, 95% CI −41.16 to 2.72; p = 0.09), with considerable heterogeneity (I² = 94%; τ² = 858.6; 95% prediction interval −93.4 to 55.0 min)."*

## Kesalahan umum

- Menggabungkan **skor perubahan** (change from baseline) dan **skor akhir** sebagai SMD. Untuk MD keduanya boleh digabung; untuk SMD jangan.
- Memasukkan SE sebagai SD. Bila n = 100 dan "SD" tampak 10 kali lebih kecil dari studi lain, curigai SE. Lihat [kalkulator SE ke SD](/teaching/meta-analisis/kalkulator/#se-ke-sd).
- Arah skala berlawanan (skor tinggi = baik di satu skala, buruk di skala lain). Kalikan rerata dengan −1 pada skala yang terbalik sebelum menghitung SMD.

## Rujukan

- Higgins JPT, Li T, Deeks JJ. Chapter 6, bagian 6.5. *Cochrane Handbook* versi 6.5; 2024.
- Hedges LV. Distribution theory for Glass's estimator of effect size and related estimators. *J Educ Stat*. 1981;6:107-28.
