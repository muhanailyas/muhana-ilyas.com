---
title: "Dari RevMan ke R: mereplikasi hasil RevMan dengan paket meta"
short_title: Dari RevMan ke R
description: Pernah membuat meta-analisis di RevMan? Pelajari pengaturan R yang menghasilkan angka identik (Mantel-Haenszel, DerSimonian-Laird), sehingga transisi ke R tidak mengubah hasil yang sudah ada.
level: inti
order: 8
minutes: 15
packages: [meta]
keywords: [RevMan vs R, RevMan ke R, settings.meta RevMan5, meta-analisis RevMan]
script: 09-revman-ke-r.R
datasets:
  - { label: GERD dan bipolar, file: gerd_bipolar.csv }
generator: gerd_bipolar
source: "Nurita R, Faturohman A, Santoso FM, Magdalena B, Ilyas MF. Bidirectional association between gastroesophageal reflux disease and bipolar disorder: a systematic review and meta-analysis of longitudinal studies. *Middle East J Dig Dis*. 2025;17(1):68-75."
source_doi: 10.34172/mejdd.2025.411
updated: 2026-12-03
---

Banyak peneliti Indonesia memulai dengan **Review Manager (RevMan)**. Kabar baiknya, paket `meta` dapat menghasilkan angka yang sama persis dengan RevMan 5, sehingga Anda dapat pindah ke R tanpa mengubah hasil, lalu menambahkan analisis yang tidak tersedia di RevMan (meta-regresi, leave-one-out, interval prediksi, GOSH).

## Pengaturan RevMan 5 yang perlu ditiru

| Unsur | RevMan 5 | Argumen di `meta` |
|---|---|---|
| Pooling biner | Mantel-Haenszel | `method = "MH"` |
| Penaksir τ² | DerSimonian-Laird | `method.tau = "DL"` |
| CI efek acak | Wald (z) | bawaan (`method.random.ci = "classic"`) |
| Sel nol | Koreksi 0,5 | `MH.exact = FALSE` (bila ada sel nol) |
| Tampilan | Kolom data kiri, estimasi kanan | `layout = "RevMan5"` |

> Catatan: RevMan versi web terbaru (2024 ke atas) memakai **REML** sebagai penaksir τ² bawaan. Pastikan Anda tahu versi RevMan yang dipakai ketika membandingkan hasil.

## Contoh: GERD dan gangguan bipolar

Nurita dkk. (2025) menggabungkan studi kohort tentang hubungan dua arah GERD dan gangguan bipolar dengan RevMan.

```r
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/gerd_bipolar.csv")

# GERD -> gangguan bipolar (paper: efek tetap M-H)
g1 <- metabin(kejadian_terpapar, n_terpapar, kejadian_tidak, n_tidak,
              studlab = studi, data = subset(dat, arah == "GERD -> bipolar"),
              sm = "OR", method = "MH", method.tau = "DL", random = FALSE,
              label.e = "GERD", label.c = "Non-GERD")
summary(g1)
forest(g1, layout = "RevMan5", filename = "revman-gerd.png", width = 11)
```

<figure><img src="/uploads/images/metainclusa/gambar-09-revman-gerd.webp" alt="Forest plot gaya RevMan untuk GERD dan bipolar" width="1400" height="305" loading="lazy" decoding="async" /><figcaption>Output R dengan layout RevMan 5: OR 2,29 (95% CI 1,64–3,21), I² = 17%, Z = 4,82, identik dengan Gambar 2 paper yang dibuat di RevMan.</figcaption></figure>

```r
# Gangguan bipolar -> GERD (paper: efek acak M-H)
g2 <- metabin(kejadian_terpapar, n_terpapar, kejadian_tidak, n_tidak,
              studlab = studi, data = subset(dat, arah == "Bipolar -> GERD"),
              sm = "OR", method = "MH", method.tau = "DL", common = FALSE,
              label.e = "Bipolar", label.c = "Non-bipolar")
summary(g2)
```

Hasil: OR 2,80 (95% CI 1,36–5,76), τ² = 0,19, I² = 59%, sama dengan Gambar 3 paper.

## Satu baris untuk seluruh sesi

```r
settings.meta("RevMan5")   # semua analisis berikutnya memakai gaya RevMan 5
# ... analisis Anda ...
settings.meta("reset")     # kembali ke bawaan paket
```

## Apa yang bisa ditambahkan setelah pindah ke R?

- Interval prediksi: `prediction = TRUE`.
- Penaksir τ² yang lebih baik dan Hartung-Knapp: `method.tau = "REML"`, `method.random.ci = "HK"`.
- [Leave-one-out, Baujat, GOSH](/teaching/meta-analisis/sensitivitas-influence/), [meta-regresi](/teaching/meta-analisis/meta-regresi/), [meta-analisis kumulatif](/teaching/meta-analisis/meta-analisis-kumulatif/).
- Membaca file RevMan langsung: `read.rm5()` (RevMan 5) atau `read.cdir()` (RevMan Web).

## Rujukan

- The Cochrane Collaboration. *Review Manager (RevMan)*. <https://revman.cochrane.org>
- Schwarzer G. meta: General Package for Meta-Analysis. R package version 9.0-0; 2026. <https://CRAN.R-project.org/package=meta>
