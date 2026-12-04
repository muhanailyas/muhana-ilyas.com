---
title: "Analisis sensitivitas: leave-one-out, Baujat, influence, dan GOSH"
short_title: Leave-one-out, Baujat, GOSH
description: Menemukan studi yang terlalu berpengaruh atau penyebab heterogenitas pada meta-analisis dua kelompok. Contoh durasi prosedur ablasi dengan I² 94%, mereproduksi analisis leave-one-out paper.
level: lanjutan
order: 2
minutes: 25
packages: [meta, metafor]
keywords: [Baujat plot R, GOSH plot, influence analysis meta-analysis, leave one out]
script: 11-sensitivitas-influence.R
datasets:
  - { label: durasi prosedur ZF, file: zf_durasi_md.csv }
generator: zf_durasi_md
source: "Irnizarifka, Tristan CD, Wijayanto MA, dkk. Zero-fluoroscopy versus fluoroscopy-guided catheter ablation in ventricular arrhythmia: a systematic review and meta-analysis. *Narra J*. 2025;5(2):e2094 (Gambar 5B)."
source_doi: 10.52225/narraj.v5i2.2094
updated: 2026-12-03
---

Meta-analisis durasi prosedur ([tutorial MD](/teaching/meta-analisis/dua-kelompok-kontinu/)) memiliki I² = 94%. Empat alat di halaman ini membantu menjawab: studi mana yang paling berpengaruh, dan apakah kesimpulan bergantung padanya?

```r
library(meta)
library(metafor)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/zf_durasi_md.csv")
m <- metacont(n_zf, mean_zf, sd_zf, n_nzf, mean_nzf, sd_nzf, studlab = studi,
              data = dat, sm = "MD", method.tau = "REML", common = FALSE, prediction = TRUE)
```

## 1. Leave-one-out

```r
loo <- metainf(update(m, prediction = FALSE), pooled = "random")
forest(loo, filename = "leave-one-out.png", width = 10)
```

<figure><img src="/uploads/images/metainclusa/gambar-11-leave-one-out.webp" alt="Leave-one-out durasi prosedur" width="1400" height="648" loading="lazy" decoding="async" /><figcaption>Setiap baris: hasil tanpa satu studi. Mengeluarkan Sanchez-Millan 2021 membuat hasil menjadi bermakna (p = 0,02).</figcaption></figure>

Temuan penting: tanpa **Sanchez-Millan 2021** (satu-satunya studi dengan ZF jauh lebih lama, +40 menit), MD menjadi −24,50 menit (95% CI −45,55 sampai −3,45; p = 0,02). Artinya kesimpulan **tidak kokoh**: kemaknaan bergantung pada satu studi kecil (n = 21). Tanpa **Troisi 2022**, I² turun dari 94% ke 85%. Angka-angka ini identik dengan Gambar 5B paper.

## 2. Baujat plot

```r
baujat(m, xlab = "Contribution to overall heterogeneity",
       ylab = "Influence on overall result")
# label Indonesia: "Kontribusi terhadap heterogenitas (Q)", "Pengaruh terhadap estimasi gabungan"
```

<figure><img src="/uploads/images/metainclusa/gambar-11-baujat.webp" alt="Baujat plot durasi prosedur" width="1400" height="1167" loading="lazy" decoding="async" /><figcaption>Sumbu X: sumbangan setiap studi terhadap Q. Sumbu Y: seberapa besar estimasi gabungan berubah bila studi itu dikeluarkan.</figcaption></figure>

Troisi 2022 berada jauh di kanan atas: penyumbang heterogenitas terbesar sekaligus paling memengaruhi hasil. Periksa ulang karakteristiknya: apakah populasinya berbeda, apakah datanya diekstraksi dengan benar?

## 3. Diagnostik influence (metafor)

```r
res <- rma(measure = "MD", m1i = mean_zf, sd1i = sd_zf, n1i = n_zf,
           m2i = mean_nzf, sd2i = sd_nzf, n2i = n_nzf, data = dat,
           method = "REML", slab = studi)
inf <- influence(res)
inf          # kolom inf berisi * bila studi memenuhi kriteria 'influential'
plot(inf)
```

<figure><img src="/uploads/images/metainclusa/gambar-11-influence.webp" alt="Panel diagnostik influence metafor" width="1400" height="1145" loading="lazy" decoding="async" /><figcaption>Delapan diagnostik: residual terstandardisasi, DFFITS, Cook's distance, rasio kovarians, τ² dan Q bila studi dihapus, hat value, dan bobot.</figcaption></figure>

Studi ke-6 (Troisi 2022) menonjol: Cook's distance tertinggi (0,41), dan bila dihapus τ² turun dari 858 ke 479 serta Q dari 108,7 ke 40,4. Meski begitu, tidak ada studi yang memenuhi kriteria formal *influential* metafor (kolom `inf` kosong). Diagnostik ini adalah alat bantu menilai, bukan aturan untuk membuang studi.

## 4. GOSH plot

GOSH (*Graphical Display of Study Heterogeneity*) menjalankan meta-analisis untuk **semua kombinasi** studi (untuk 8 studi: 2⁸ − 1 = 255 kombinasi) dan memetakan estimasi vs I².

```r
sav <- gosh(res)
plot(sav, alpha = 0.3)
```

<figure><img src="/uploads/images/metainclusa/gambar-11-gosh.webp" alt="GOSH plot durasi prosedur" width="1400" height="1244" loading="lazy" decoding="async" /><figcaption>Setiap titik adalah satu kombinasi studi. Kelompok titik yang terpisah menandakan adanya studi atau kelompok studi yang menghasilkan pola berbeda.</figcaption></figure>

Untuk lebih dari ~20 studi, jumlah kombinasi sangat besar; gunakan `gosh(res, subsets = 10000)`.

## Lalu apa?

Studi berpengaruh **tidak otomatis dibuang**. Langkah yang benar:

1. Cek ulang ekstraksi data studi tersebut.
2. Cari penjelasan klinis atau metodologis (populasi, teknik, definisi luaran).
3. Laporkan analisis utama **dan** analisis sensitivitas tanpa studi tersebut.
4. Turunkan kepastian bukti (GRADE) pada domain *inconsistency* bila hasil tidak kokoh.

## Menulis di naskah

*"In leave-one-out analysis, omitting Sanchez-Millan et al. (2021) resulted in a statistically significant reduction in procedural duration (MD −24.50 min, 95% CI −45.55 to −3.45), whereas heterogeneity remained high irrespective of the study omitted (I² 85–94%). Baujat and influence diagnostics identified Troisi et al. (2022) as the main contributor to heterogeneity."*

## Rujukan

- Baujat B, Mahé C, Pignon JP, Hill C. A graphical method for exploring heterogeneity in meta-analyses: application to a meta-analysis of 65 trials. *Stat Med*. 2002;21:2641-52.
- Olkin I, Dahabreh IJ, Trikalinos TA. GOSH: a graphical display of study heterogeneity. *Res Synth Methods*. 2012;3:214-23.
- Viechtbauer W, Cheung MWL. Outlier and influence diagnostics for meta-analysis. *Res Synth Methods*. 2010;1:112-25.
