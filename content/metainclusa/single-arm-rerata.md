---
title: "Meta-analisis single-arm: rerata satu kelompok"
short_title: Single-arm rerata
description: Menggabungkan rerata (mean ± SD) dari studi satu kelompok dengan metamean, termasuk apa yang terjadi bila satu studi tidak melaporkan SD.
level: inti
order: 3
minutes: 15
packages: [meta]
keywords: [meta-analisis rerata, single mean meta-analysis, metamean, pooled mean R]
script: 04-single-arm-rerata.R
datasets:
  - { label: LVEF awal PPCM, file: lvef_ppcm_rerata.csv }
generator: lvef_ppcm_rerata
source: "Data latihan dari Tabel 1 Wijayanto MA, Tristan CD, Lukas GA, dkk. *Open Heart*. 2025;12(2):e003253. Analisis ini bukan bagian dari hasil yang dipublikasikan."
source_doi: 10.1136/openhrt-2025-003253
updated: 2026-12-03
---

Kadang yang ingin diketahui bukan proporsi, melainkan **nilai rata-rata** suatu parameter pada satu populasi: rerata LVEF pasien PPCM saat diagnosis, rerata skor nyeri setelah operasi, atau rerata lama rawat. Paket `meta` menyediakan `metamean()` untuk ini.

## Data

Tabel 1 paper Wijayanto dkk. (2025) melaporkan LVEF awal (rerata ± SD) dari 14 studi. Satu studi (Amos 2006) hanya melaporkan rerata **tanpa SD**. Ini contoh nyata yang sering ditemui.

```r
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/lvef_ppcm_rerata.csv")
head(dat)
```

## Kode

```r
m <- metamean(n = n, mean = mean_lvef, sd = sd_lvef, studlab = studi, data = dat,
              sm = "MRAW", method.tau = "REML", common = FALSE, prediction = TRUE)
summary(m)
forest(m, xlab = "Baseline LVEF (%)", filename = "forest-rerata.png", width = 10)
forest_id(m, xlab = "LVEF awal (%)")   # versi label bahasa Indonesia
```

`sm = "MRAW"` berarti rerata mentah (*raw mean*). Bila data sangat miring ke kanan (mis. kadar biomarker), pertimbangkan `sm = "MLN"` (rerata yang ditransformasi log).

## Hasil

```text
Number of studies: k = 13
Random effects model 29.7440 [27.3219; 32.1661]
Prediction interval          [20.1188; 39.3692]
 tau^2 = 17.9883 [8.4134; 56.1354]; tau = 4.2413 [2.9006; 7.4924]
 I^2 = 90.4% [85.4%; 93.7%]
```

<figure><img src="/uploads/images/metainclusa/gambar-04-forest-rerata.webp" alt="Forest plot rerata LVEF awal" width="1400" height="826" loading="lazy" decoding="async" /><figcaption>Amos 2006 tetap tampil dengan bobot 0% karena tidak ada SD: R tidak dapat menghitung presisinya, sehingga studi ini otomatis dikeluarkan dari pooling.</figcaption></figure>

- Rerata LVEF awal pasien PPCM **29,7% (95% CI 27,3–32,2%)**, sesuai definisi PPCM (LVEF < 45%).
- Interval prediksi 20,1–39,4%: di populasi baru, rerata LVEF awal kemungkinan berada di rentang ini.
- **k = 13**, bukan 14: studi tanpa SD tidak ikut dihitung. R memberi tahu Anda lewat bobot 0% dan pesan di konsol.

## Bila SD tidak dilaporkan

Jangan langsung membuang studi. Cari SD dari informasi lain:

1. Dari **SE**: SD = SE × √n.
2. Dari **95% CI** rerata.
3. Dari **median dan IQR atau rentang** (Wan 2014, Luo 2018).

Semua tersedia di [kalkulator konversi](/teaching/meta-analisis/kalkulator/). Bila tetap tidak ada, studi dikeluarkan dari meta-analisis tetapi tetap dilaporkan secara naratif, dan alasannya dicatat.

## Menulis di naskah

*Rerata gabungan LVEF saat diagnosis adalah 29,7% (IK 95% 27,3–32,2%; 13 studi; interval prediksi 95% 20,1–39,4%), dengan heterogenitas tinggi (I² = 90,4%). Satu studi tidak melaporkan simpangan baku sehingga tidak diikutsertakan dalam meta-analisis.*

## Rujukan

- Higgins JPT, Li T, Deeks JJ (editor). Chapter 6: Choosing effect measures and computing estimates of effect, bagian 6.5.2. *Cochrane Handbook* versi 6.5; 2024.
