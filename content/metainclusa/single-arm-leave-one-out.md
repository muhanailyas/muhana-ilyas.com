---
title: "Single-arm dengan leave-one-out: apakah hasil saya kokoh?"
short_title: Single-arm + leave-one-out
description: Mengulang meta-analisis prevalensi sebanyak jumlah studi, setiap kali tanpa satu studi, untuk melihat apakah satu studi mendominasi hasil. Dengan forest plot leave-one-out dan cara melaporkannya.
level: inti
order: 2
minutes: 15
packages: [meta]
keywords: [leave one out analysis R, analisis sensitivitas meta-analisis, metainf]
script: 03-single-arm-leave-one-out.R
datasets:
  - { label: prevalensi RVD, file: prevalensi_rvd_ppcm.csv }
generator: prevalensi_rvd_ppcm
source: "Wijayanto MA, Tristan CD, Lukas GA, dkk. Prevalence and associated outcomes of right ventricular dysfunction in peripartum cardiomyopathy: a systematic review, meta-analysis and meta-regression. *Open Heart*. 2025;12(2):e003253 (Suplemen Gambar 1)."
source_doi: 10.1136/openhrt-2025-003253
updated: 2026-12-03
---

Reviewer hampir selalu bertanya: *"Apakah hasil Anda hanya ditentukan oleh satu studi besar atau satu studi yang aneh?"* Analisis **leave-one-out** menjawabnya dengan cara sederhana: ulangi meta-analisis $k$ kali, setiap kali tanpa satu studi, lalu lihat apakah estimasi gabungan berubah bermakna.

Tutorial ini melanjutkan [Single-arm proporsi](/teaching/meta-analisis/single-arm-proporsi/) dengan data yang sama (14 studi).

## Kode

```r
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
m <- metaprop(event = kejadian, n = total, studlab = studi, data = dat,
              sm = "PRAW", method.tau = "PM", common = FALSE, prediction = TRUE)

# Leave-one-out (interval prediksi dimatikan agar forest plot tetap ringkas)
loo <- metainf(update(m, prediction = FALSE), pooled = "random")
loo
forest(loo, filename = "leave-one-out.png", width = 10)
```

<figure><img src="/uploads/images/metainclusa/gambar-03-leave-one-out.webp" alt="Forest plot leave-one-out untuk 14 studi prevalensi" width="1400" height="816" loading="lazy" decoding="async" /><figcaption>Setiap baris adalah hasil meta-analisis tanpa studi yang disebut. Garis putus-putus = estimasi dengan semua studi.</figcaption></figure>

## Membaca hasil

```text
                         Proportion           95% CI  tau^2    I^2
Omitting Karaye 2017         0.4433 [0.3402; 0.5464] 0.0323  93.4%
Omitting Prameswari 2023     0.4984 [0.3833; 0.6135] 0.0411  95.1%
...
Random effects model         0.4772 [0.3632; 0.5912] 0.0438  95.3%
```

- Ketika satu studi dikeluarkan, prevalensi gabungan berkisar **0,44–0,50**, selalu di dalam CI analisis utama. Kesimpulan "sekitar separuh pasien PPCM mengalami RVD" tidak berubah: hasil **kokoh** (*robust*).
- Penurunan terbesar terjadi saat **Karaye 2017** (prevalensi 88%) dikeluarkan: estimasi turun ke 0,44 dan I² turun dari 95,3% ke 93,4%. Namun heterogenitas tetap sangat tinggi, sehingga tidak ada satu studi pun yang menjadi sumber tunggal heterogenitas.
- Kolom τ² dan I² membantu menemukan **studi penyebab heterogenitas**: bila mengeluarkan satu studi membuat I² turun drastis (mis. dari 90% ke 20%), periksa karakteristik studi itu (populasi, definisi, kualitas).

Cara ringkas mengambil angka untuk tabel suplemen:

```r
tab <- data.frame(studi_dikeluarkan = loo$studlab,
                  prevalensi = round(loo$TE, 3),
                  bawah = round(loo$lower, 3), atas = round(loo$upper, 3),
                  I2 = round(100 * loo$I2, 1))
range(tab$prevalensi)   # 0.443 0.498
```

## Menulis di naskah

*"Leave-one-out sensitivity analysis showed that the pooled prevalence ranged from 0.44 to 0.50 when each study was omitted in turn, so the overall estimate did not depend on any one study (Supplementary Figure S1)."*

*Analisis sensitivitas leave-one-out menunjukkan prevalensi gabungan berkisar 0,44–0,50 saat setiap studi dikeluarkan bergantian, sehingga tidak ada studi yang berpengaruh berlebihan terhadap hasil.*

## Tips

- Leave-one-out sama pentingnya untuk meta-analisis **dua kelompok**; lihat [Analisis sensitivitas: leave-one-out, Baujat, influence, GOSH](/teaching/meta-analisis/sensitivitas-influence/) untuk contoh dengan nilai p yang berubah.
- Untuk analisis yang hasilnya *hampir* bermakna, laporkan studi mana yang membuat hasil berubah kemaknaan.
- Leave-one-out bukan satu-satunya analisis sensitivitas. Contoh lain: hanya studi berisiko bias rendah, hanya studi dengan definisi luaran baku, atau transformasi berbeda.

## Rujukan

- Viechtbauer W, Cheung MWL. Outlier and influence diagnostics for meta-analysis. *Res Synth Methods*. 2010;1:112-25. doi:10.1002/jrsm.11
- Deeks JJ, dkk. Chapter 10, bagian 10.14 (Sensitivity analyses). *Cochrane Handbook* versi 6.5; 2024.
