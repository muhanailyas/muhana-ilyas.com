---
title: "Luaran biner dengan kejadian langka dan angka nol"
short_title: Kejadian langka dan sel nol
description: Efek samping yang jarang dan studi dengan 0 kejadian membutuhkan penanganan khusus. Mantel-Haenszel, koreksi kontinuitas, metode Peto, dan mengapa hasilnya bisa berbeda antarversi paket meta.
level: inti
order: 5
minutes: 20
packages: [meta]
keywords: [zero events meta-analysis, Mantel-Haenszel R, Peto odds ratio, continuity correction, efek samping meta-analisis]
script: 06-kejadian-langka.R
datasets:
  - { label: efek samping akupunktur, file: akupunktur_efek_samping.csv }
generator: akupunktur_hematoma
source: "Nurwati I, Tristan CD, Modesty K, Kynaya EM, Hanif I, Sudiono NE, Ilyas MF. Safety of acupuncture in polycystic ovary syndrome: a systematic review and meta-analysis of randomized controlled trials. *Med Acupunct*. 2025;37(4):281-91."
source_doi: 10.1177/19336586251360119
updated: 2026-12-03
---

Meta-analisis **keamanan** (efek samping) hampir selalu berhadapan dengan kejadian yang jarang: 2 dari 22 pasien, 0 dari 22 pasien. Angka nol menimbulkan masalah matematis: log(0) tidak terdefinisi, sehingga OR dan RR studi tersebut tidak dapat dihitung tanpa trik khusus.

## Data

Nurwati dkk. (2025) meninjau keamanan akupunktur pada sindrom ovarium polikistik (PCOS). Lima efek samping dapat dimeta-analisis, masing-masing dari dua uji acak.

```r
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/akupunktur_efek_samping.csv")
dat
```

## Mantel-Haenszel, efek tetap

Untuk kejadian jarang dan studi sedikit, pedoman Cochrane menganjurkan **Mantel-Haenszel (MH)** yang lebih stabil daripada inverse variance.

```r
memar <- subset(dat, luaran == "Memar (bruising)")
m1 <- metabin(kejadian_akupunktur, n_akupunktur, kejadian_kontrol, n_kontrol,
              studlab = studi, data = memar, sm = "OR", method = "MH",
              random = FALSE, label.e = "Acupuncture", label.c = "Control")
summary(m1)
```

```text
Common effect model 3.3441 [1.7559; 6.3688] 3.67  0.0002
```

<figure><img src="/uploads/images/metainclusa/gambar-06-forest-memar.webp" alt="Forest plot memar akibat akupunktur" width="1400" height="462" loading="lazy" decoding="async" /><figcaption>Memar di lokasi tusukan lebih sering pada kelompok akupunktur: OR 3,34 (95% CI 1,76–6,37), identik dengan paper.</figcaption></figure>

Dengan hanya dua studi, τ² tidak dapat ditaksir dengan andal, sehingga paper memakai model efek tetap MH. Ini pilihan yang wajar dan perlu disebut alasannya di Metode.

## Studi dengan sel nol: hematoma

Pada Muharam 2022, hematoma terjadi pada 2/22 pasien akupunktur dan **0/22** pasien kontrol.

```r
hema <- subset(dat, luaran == "Hematoma")
m2 <- metabin(kejadian_akupunktur, n_akupunktur, kejadian_kontrol, n_kontrol,
              studlab = studi, data = hema, sm = "OR", method = "MH", random = FALSE)
summary(m2)
```

Tiga cara menangani angka nol, beserta hasilnya:

| Metode | Kode | OR (95% CI) |
|---|---|---|
| MH tanpa koreksi kontinuitas (bawaan `meta` 9.0) | `method = "MH"` | 1,48 (0,39–5,55) |
| MH dengan koreksi 0,5 pada studi bersel nol (RevMan; `meta` < 9) | `MH.exact = FALSE` | 1,43 (0,41–5,02) |
| Peto | `method = "Peto"` | 1,47 (0,40–5,44) |

Paper Nurwati dkk. melaporkan **1,43 (0,41–5,02)**, sama persis dengan baris kedua, karena dibuat dengan versi paket yang lebih lama. Ketiganya sah; perbedaannya kecil dan tidak mengubah kesimpulan. Yang penting: **sebutkan metode dan penanganan sel nol** di bagian Metode.

```r
m2_lama <- update(m2, MH.exact = FALSE)   # meniru hasil paper / RevMan
m2_peto <- update(m2, method = "Peto")
```

> **Pilih yang mana?** Mantel-Haenszel tanpa koreksi baik untuk sebagian besar data jarang. **Peto** bekerja baik bila kejadian sangat jarang (< 1%), kelompok berukuran seimbang, dan efek tidak terlalu besar. Hindari koreksi kontinuitas 0,5 pada kelompok yang sangat tidak seimbang. Studi dengan **nol kejadian di kedua kelompok** dikeluarkan secara bawaan pada OR/RR; untuk memasukkannya, pakai selisih risiko (RD) atau model GLMM (`method = "GLMM"`).

## Menampilkan semua efek samping sekaligus

```r
# Nama luaran dalam bahasa Inggris untuk gambar jurnal
dat$outcome <- c("Memar (bruising)" = "Bruising", "Hematoma" = "Haematoma",
                 "Perdarahan vagina abnormal" = "Abnormal vaginal bleeding",
                 "Pusing" = "Dizziness", "Diare" = "Diarrhoea")[dat$luaran]
m_all <- metabin(kejadian_akupunktur, n_akupunktur, kejadian_kontrol, n_kontrol,
                 studlab = studi, data = dat, sm = "OR", method = "MH",
                 random = FALSE, subgroup = outcome, test.subgroup = FALSE,
                 overall = FALSE, overall.hetstat = FALSE,   # JANGAN gabungkan luaran berbeda
                 label.e = "Acupuncture", label.c = "Control")
forest(m_all, filename = "forest-semua-luaran.png", width = 10)

# Versi label bahasa Indonesia (skripsi/presentasi)
forest_id(update(m_all, subgroup = luaran), label.e = "Akupunktur", label.c = "Kontrol")
```

<figure><img src="/uploads/images/metainclusa/gambar-06-forest-semua-luaran.webp" alt="Forest plot lima efek samping akupunktur" width="1400" height="1078" loading="lazy" decoding="async" /><figcaption>Satu gambar untuk lima luaran. Estimasi keseluruhan sengaja dimatikan: memar, hematoma, dan diare adalah luaran berbeda yang tidak boleh digabung menjadi satu angka.</figcaption></figure>

## Menulis di naskah

*"Owing to the small number of trials and rare events, odds ratios were pooled with the Mantel-Haenszel common-effect method without continuity correction (meta package version 9.0-0); the Peto method and a continuity correction of 0.5 were used as sensitivity analyses."*

## Rujukan

- Efthimiou O. Practical guide to the meta-analysis of rare events. *Evid Based Ment Health*. 2018;21:72-6. doi:10.1136/eb-2018-102911
- Sweeting MJ, Sutton AJ, Lambert PC. What to add to nothing? Use and avoidance of continuity corrections in meta-analysis of sparse data. *Stat Med*. 2004;23:1351-75.
- Deeks JJ, dkk. Chapter 10, bagian 10.4.4 (Meta-analysis of rare events). *Cochrane Handbook* versi 6.5; 2024.
