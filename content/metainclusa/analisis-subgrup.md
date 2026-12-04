---
title: "Analisis subgrup: mencari sumber heterogenitas"
short_title: Analisis subgrup
description: Membandingkan estimasi gabungan antar kelompok studi (modalitas, desain, negara) dan menguji perbedaannya. Mereproduksi Tabel 2 paper prevalensi RVD pada PPCM.
level: lanjutan
order: 1
minutes: 20
packages: [meta]
keywords: [analisis subgrup meta-analisis, subgroup analysis R, test for subgroup differences]
script: 10-subgrup.R
datasets:
  - { label: prevalensi RVD, file: prevalensi_rvd_ppcm.csv }
generator: prevalensi_rvd_ppcm
source: "Wijayanto MA, Tristan CD, Lukas GA, dkk. Prevalence and associated outcomes of right ventricular dysfunction in peripartum cardiomyopathy: a systematic review, meta-analysis and meta-regression. *Open Heart*. 2025;12(2):e003253 (Tabel 2)."
source_doi: 10.1136/openhrt-2025-003253
updated: 2026-12-03
---

Ketika I² tinggi, pertanyaan berikutnya: *mengapa hasil studi berbeda?* Analisis subgrup membagi studi berdasarkan karakteristik (desain, negara, alat ukur, dosis) lalu membandingkan estimasi gabungan setiap kelompok.

## Kode

```r
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
m <- metaprop(kejadian, total, studlab = studi, data = dat, sm = "PRAW",
              method.tau = "PM", common = FALSE)

m_mod <- update(m, subgroup = modalitas)   # menurut alat ukur RVD
summary(m_mod)
forest(m_mod, filename = "subgrup-modalitas.png", width = 10)

m_des <- update(m, subgroup = desain)      # menurut desain studi
m_neg <- update(m, subgroup = negara)      # menurut negara
```

Cukup satu argumen: `subgroup = nama_kolom`.

<figure><img src="/uploads/images/metainclusa/gambar-10-subgrup-modalitas.webp" alt="Forest plot subgrup menurut modalitas pengukuran RVD" width="1400" height="1302" loading="lazy" decoding="async" /><figcaption>Prevalensi RVD menurut modalitas pengukuran. Setiap subgrup memiliki diamond dan heterogenitasnya sendiri.</figcaption></figure>

## Membaca hasil

```text
Results for subgroups (random effects model):
                            k Proportion           95% CI   I^2
modalitas = Multimodal      3     0.4126 [0.2338; 0.5914] 85.0%
modalitas = TAPSE           4     0.3897 [0.2128; 0.5665] 96.2%
modalitas = RVEF            2     0.4779 [0.2358; 0.7200] 79.2%
modalitas = TAPSE atau S'   2     0.4609 [0.0000; 0.9437] 97.8%
modalitas = RV FAC          3     0.6802 [0.3709; 0.9894] 96.3%

Test for subgroup differences (random effects model):
                  Q d.f. p-value
Between groups 2.80    4  0.5927
```

Ada dua hal yang dibaca:

1. **Estimasi tiap subgrup.** Prevalensi dengan RV FAC (0,68) tampak lebih tinggi daripada TAPSE (0,39).
2. **Uji perbedaan antarsubgrup** (*test for subgroup differences*). Inilah yang menjawab "apakah subgrup benar-benar berbeda?". Untuk modalitas, Q = 2,80; df = 4; **p = 0,59**: perbedaan yang terlihat bisa saja kebetulan.

Hasil ketiga variabel:

| Variabel | Q antar-subgrup | df | p |
|---|---|---|---|
| Modalitas pengukuran | 2,80 | 4 | 0,59 |
| Desain studi | 9,62 | 4 | 0,047 |
| Negara | 56,82 | 5 | < 0,001 |

Negara menjelaskan banyak variasi: Nigeria 0,67 (0,51–0,83) vs Indonesia 0,24 (0,18–0,29; I² = 0%). Semua estimasi subgrup ini identik dengan Tabel 2 paper.

> **Jangan membandingkan nilai p tiap subgrup.** "Bermakna di subgrup A tetapi tidak di subgrup B" **bukan** bukti bahwa A dan B berbeda. Yang menjadi bukti adalah uji perbedaan antarsubgrup.

## Aturan main analisis subgrup

- **Rencanakan di protokol** (PROSPERO), dengan alasan klinis untuk setiap variabel. Subgrup yang dicari setelah melihat data berisiko menghasilkan temuan palsu.
- **Sedikit variabel saja.** Semakin banyak subgrup diuji, semakin besar peluang satu bermakna karena kebetulan.
- Subgrup dengan **1–2 studi** (Senegal, Kanada) hampir tidak informatif; laporkan apa adanya tanpa menarik kesimpulan.
- Subgrup adalah perbandingan **observasional antarstudi**, bukan hasil randomisasi. Perbedaan negara bisa juga dijelaskan oleh tahun publikasi atau definisi RVD (lihat [meta-regresi](/teaching/meta-analisis/meta-regresi/)).
- Bawaan `meta`: τ² ditaksir **terpisah** di setiap subgrup. Untuk τ² bersama, tambahkan `tau.common = TRUE` dan sebutkan pilihan ini di Metode.

## Menulis di naskah

*"Pooled prevalence differed significantly by country (test for subgroup differences: Q = 56.82, df = 5, p < 0.001), ranging from 0.24 (95% CI 0.18–0.29) in Indonesia to 0.67 (0.51–0.83) in Nigeria, but not by imaging modality (Q = 2.80, df = 4, p = 0.59)."*

## Rujukan

- Deeks JJ, dkk. Chapter 10, bagian 10.11 (Investigating heterogeneity). *Cochrane Handbook* versi 6.5; 2024.
- Richardson M, Garner P, Donegan S. Interpretation of subgroup analyses in systematic reviews: a tutorial. *Clin Epidemiol Glob Health*. 2019;7:192-8. doi:10.1016/j.cegh.2018.05.005
