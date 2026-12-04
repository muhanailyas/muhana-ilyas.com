---
title: "Meta-analisis kumulatif: bagaimana bukti berkembang dari waktu ke waktu"
short_title: Meta-analisis kumulatif
description: Menambahkan studi satu per satu menurut tahun terbit untuk melihat kapan estimasi menjadi stabil, dan apakah studi baru menggeser kesimpulan.
level: lanjutan
order: 3
minutes: 10
packages: [meta]
keywords: [cumulative meta-analysis R, metacum, meta-analisis kumulatif]
script: 12-kumulatif.R
datasets:
  - { label: prevalensi RVD, file: prevalensi_rvd_ppcm.csv }
generator: prevalensi_rvd_ppcm
source: "Wijayanto MA, Tristan CD, Lukas GA, dkk. *Open Heart*. 2025;12(2):e003253 (Suplemen Gambar 2)."
source_doi: 10.1136/openhrt-2025-003253
updated: 2026-12-03
---

Meta-analisis kumulatif mengulang analisis setiap kali satu studi ditambahkan, biasanya **menurut tahun terbit**. Grafiknya menceritakan sejarah bukti: kapan estimasi mulai stabil, dan apakah studi yang lebih baru (seringkali lebih besar atau lebih baik metodologinya) menggeser hasil.

## Kode

```r
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
m <- metaprop(kejadian, total, studlab = studi, data = dat, sm = "PRAW",
              method.tau = "PM", common = FALSE)

kum <- metacum(m, pooled = "random", sortvar = tahun)
kum
forest(kum, filename = "kumulatif.png", width = 10)
```

Argumen kuncinya `sortvar = tahun`: studi diurutkan dari yang tertua.

<figure><img src="/uploads/images/metainclusa/gambar-12-kumulatif.webp" alt="Forest plot meta-analisis kumulatif prevalensi RVD" width="1400" height="816" loading="lazy" decoding="async" /><figcaption>Setiap baris: estimasi gabungan setelah studi tersebut ditambahkan.</figcaption></figure>

## Membaca hasil

```text
Adding Amos 2006 (k=1)            0.5818 [0.4515; 0.7122]
Adding Karaye 2017 (k=6)          0.5780 [0.4153; 0.7407]
Adding Aw 2017 (k=7)              0.6056 [0.4558; 0.7554]
Adding Karaye 2020 (k=10)         0.5779 [0.4681; 0.6877]
Adding Prameswari 2023 (k=12)     0.5192 [0.4012; 0.6372]
Adding Imran 2024 (k=13)          0.4947 [0.3768; 0.6126]
Adding Prameswari 2024 (k=14)     0.4772 [0.3632; 0.5912]
```

Sampai 2020, prevalensi gabungan berkisar 0,55–0,61. Studi-studi 2022–2024 (Pacheco, Prameswari, Imran) melaporkan prevalensi jauh lebih rendah (0,21–0,27), sehingga estimasi terus turun ke 0,48. Pola ini sejalan dengan [meta-regresi](/teaching/meta-analisis/meta-regresi/) yang menemukan penurunan prevalensi sekitar 2 poin persentase per tahun, dan dengan penjelasan paper: diagnosis yang lebih dini dan tata laksana gagal jantung yang lebih baik.

## Kegunaan lain

- **Uji klinis**: menunjukkan kapan efek suatu terapi sebenarnya sudah terbukti, sehingga uji baru mungkin tidak lagi etis atau perlu.
- **Urutan lain**: `sortvar` dapat berupa ukuran sampel, risiko bias, atau kualitas, untuk melihat apakah studi kecil atau berkualitas rendah mendorong hasil.

> Meta-analisis kumulatif yang diperbarui berulang kali meningkatkan risiko kesimpulan positif palsu. Untuk keputusan formal tentang "sudah cukup bukti", gunakan *trial sequential analysis* (TSA).

## Menulis di naskah

*"Cumulative meta-analysis ordered by publication year showed that the pooled prevalence declined from 0.58 (2006–2020) to 0.48 after inclusion of studies published in 2022–2024 (Supplementary Figure S2)."*

## Rujukan

- Lau J, Antman EM, Jimenez-Silva J, dkk. Cumulative meta-analysis of therapeutic trials for myocardial infarction. *N Engl J Med*. 1992;327:248-54.
- Wetterslev J, Jakobsen JC, Gluud C. Trial Sequential Analysis in systematic reviews with meta-analysis. *BMC Med Res Methodol*. 2017;17:39.
