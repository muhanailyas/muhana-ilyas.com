---
title: "Meta-analisis akurasi uji diagnostik (DTA): model bivariat"
short_title: Uji diagnostik (DTA)
description: Menggabungkan sensitivitas dan spesifisitas dengan model bivariat Reitsma, membuat forest plot berpasangan dan kurva SROC menggunakan paket mada.
level: khusus
order: 2
minutes: 25
packages: [mada]
keywords: [diagnostic test accuracy meta-analysis R, mada reitsma, SROC curve, meta-analisis sensitivitas spesifisitas]
script: 18-uji-diagnostik-dta.R
updated: 2026-12-03
---

Untuk uji diagnostik, setiap studi menghasilkan **tabel 2×2**: positif benar (TP), positif palsu (FP), negatif palsu (FN), negatif benar (TN). Sensitivitas dan spesifisitas **saling berkorelasi** (ambang positif yang lebih rendah menaikkan sensitivitas tetapi menurunkan spesifisitas), sehingga keduanya harus digabung bersama dengan **model bivariat**, bukan dua meta-analisis terpisah.

## Data contoh

Dataset bawaan paket `mada`: akurasi kuesioner **AUDIT-C** untuk skrining gangguan penggunaan alkohol (14 studi; Kriston dkk. 2008).

```r
install.packages("mada")   # sekali
library(mada)
data(AuditC)
AuditC   # kolom wajib: TP, FN, FP, TN
```

Untuk data Anda sendiri, cukup buat tabel dengan empat kolom bernama persis `TP`, `FN`, `FP`, `TN`.

## Langkah 1. Sensitivitas dan spesifisitas per studi

```r
d <- madad(AuditC)
d
forest(d, type = "sens", main = "Sensitivity")   # Indonesia: "Sensitivitas"
forest(d, type = "spec", main = "Specificity")   # Indonesia: "Spesifisitas"
```

<figure><img src="/uploads/images/metainclusa/gambar-18-forest-sens-spes.webp" alt="Forest plot berpasangan sensitivitas dan spesifisitas" width="1400" height="758" loading="lazy" decoding="async" /><figcaption>Forest plot berpasangan: sensitivitas (kiri) dan spesifisitas (kanan) setiap studi.</figcaption></figure>

## Langkah 2. Model bivariat Reitsma

```r
fit <- reitsma(AuditC)
summary(fit)
```

```text
sensitivity          0.891    [0.808; 0.941]
false pos. rate      0.220    [0.167; 0.285]
AUC:  0.887
```

- **Sensitivitas gabungan 0,89 (95% CI 0,81–0,94)**.
- **Spesifisitas gabungan** = 1 − FPR = **0,78 (0,72–0,83)**.
- **AUC 0,89**: kemampuan diskriminasi baik.

## Langkah 3. Kurva SROC

```r
plot(fit, sroclwd = 2, main = "SROC: AUDIT-C")
points(fpr(AuditC), sens(AuditC), pch = 19)
```

<figure><img src="/uploads/images/metainclusa/gambar-18-sroc.webp" alt="Kurva SROC AUDIT-C" width="1400" height="1400" loading="lazy" decoding="async" /><figcaption>Kurva SROC (summary receiver operating characteristic) dengan estimasi gabungan dan area kepercayaan 95%.</figcaption></figure>

## Hal penting dalam DTA

- Heterogenitas pada DTA hampir selalu besar; sebagian disebabkan **perbedaan ambang** (*threshold effect*). Jangan memakai I² univariat sebagai dasar keputusan.
- Kualitas studi dinilai dengan **QUADAS-2**.
- Pelaporan mengikuti **PRISMA-DTA**.
- Rasio kemungkinan (LR+ dan LR−) dari parameter bivariat lebih berguna di klinik daripada AUC. Untuk interpretasi klinis, sajikan contoh: dari 1.000 pasien dengan prevalensi tertentu, berapa positif palsu dan negatif palsu.

## Rujukan

- Reitsma JB, Glas AS, Rutjes AWS, dkk. Bivariate analysis of sensitivity and specificity produces informative summary measures in diagnostic reviews. *J Clin Epidemiol*. 2005;58:982-90.
- Doebler P. mada: Meta-Analysis of Diagnostic Accuracy. R package. <https://CRAN.R-project.org/package=mada>
- Kriston L, Hölzel L, Weiser AK, Berner MM, Härter M. Meta-analysis: are 3 questions enough to detect unhealthy alcohol use? *Ann Intern Med*. 2008;149:879-88.
- Deeks JJ, Bossuyt PM, Leeflang MM, Takwoingi Y (editor). *Cochrane Handbook for Systematic Reviews of Diagnostic Test Accuracy*. Versi 2.0. Wiley; 2023.
