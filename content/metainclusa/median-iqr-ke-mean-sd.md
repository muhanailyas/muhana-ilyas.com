---
title: "Median, IQR, dan rentang ke rerata dan SD"
short_title: Median/IQR ke rerata dan SD
description: Banyak studi klinis melaporkan median (IQR). Konversi ke rerata dan SD dengan rumus Luo dan Wan, secara manual atau otomatis di dalam metacont, beserta batasannya.
level: lanjutan
order: 6
minutes: 15
packages: [meta, estmeansd]
keywords: [median IQR to mean SD, konversi median ke mean, Wan 2014, Luo 2018, meta-analisis median]
script: 17-median-iqr-ke-mean-sd.R
updated: 2026-12-03
---

Data klinis seperti lama rawat, kadar biomarker, atau skor nyeri sering miring (skewed), sehingga artikel melaporkan **median (IQR)** atau **median (rentang)**. Meta-analisis MD/SMD membutuhkan rerata dan SD, sehingga perlu konversi.

## Tiga skenario

| Skenario | Yang dilaporkan | Rumus rerata | Rumus SD |
|---|---|---|---|
| S1 | median, minimum, maksimum | Luo dkk. 2018 | Wan dkk. 2014 |
| S2 | median, Q1, Q3 (IQR) | Luo dkk. 2018 | Wan dkk. 2014 |
| S3 | kelimanya | Luo dkk. 2018 | Wan dkk. 2014 |

Untuk skenario S2 (yang paling sering):

$$
\bar{x} \approx w\,\frac{q_1+q_3}{2} + (1-w)\,m,\quad w = 0{,}7 + \frac{0{,}39}{n};\qquad
\mathrm{SD} \approx \frac{q_3-q_1}{\eta(n)},\quad \eta(n) = 2\,\Phi^{-1}\!\left(\frac{0{,}75n-0{,}125}{n+0{,}25}\right)
$$

Intuisinya: untuk distribusi normal, IQR kira-kira 1,35 SD. Rumus Wan menyempurnakan angka 1,35 sesuai ukuran sampel.

## Cara 1: kalkulator

Gunakan [kalkulator median ke rerata](/teaching/meta-analisis/kalkulator/#median-ke-mean). Contoh: n = 60, median 30, IQR 22–41 menghasilkan rerata 31,06 dan SD 14,42.

## Cara 2: otomatis di dalam meta-analisis

Paket `meta` dapat mencampur studi yang melaporkan rerata (SD) dengan studi yang melaporkan median (IQR). Isi kolom yang tersedia; kolom yang kosong dibiarkan `NA`.

```r
library(meta)
# CONTOH ILUSTRASI (angka rekaan untuk latihan)
dat <- data.frame(studi = c("Studi A", "Studi B", "Studi C"),
                  n.e = c(40, 55, 60), mean.e = c(28, 31, NA), sd.e = c(9, 11, NA),
                  median.e = c(NA, NA, 30), q1.e = c(NA, NA, 22), q3.e = c(NA, NA, 41),
                  n.c = c(42, 50, 58), mean.c = c(33, 35, NA), sd.c = c(10, 12, NA),
                  median.c = c(NA, NA, 36), q1.c = c(NA, NA, 27), q3.c = c(NA, NA, 47))
m <- metacont(n.e, mean.e, sd.e, n.c, mean.c, sd.c, studlab = studi, data = dat,
              median.e = median.e, q1.e = q1.e, q3.e = q3.e,
              median.c = median.c, q1.c = q1.c, q3.c = q3.c,
              method.mean = "Luo", method.sd = "Wan", sm = "MD", common = FALSE)
summary(m)
data.frame(studi = m$studlab, mean.e = round(m$mean.e, 2), sd.e = round(m$sd.e, 2))
```

```text
    studi mean.e  sd.e
1 Studi A  28.00  9.00
2 Studi B  31.00 11.00
3 Studi C  31.06 14.42
```

Untuk n kecil, `meta` memakai nilai tabel eksak dari Wan dkk. (2014), sehingga hasilnya bisa berbeda sedikit dari rumus pendekatan di desimal kedua. Kalkulator MetaInclusa memakai tabel yang sama.

## Metode lain

Untuk data yang sangat miring, metode berbasis distribusi dari McGrath dkk. (`method.mean = "QE-McGrath"` atau `"BC-McGrath"`, membutuhkan paket `estmeansd`) atau Cai dkk. (`"Cai"`) dapat lebih akurat. Pilih satu metode di protokol dan pakai konsisten.

## Kapan konversi tidak dianjurkan?

- Data **sangat miring** (median jauh dari tengah IQR, mis. median 3, IQR 1–15). Rerata hasil konversi bisa bias.
- **Sampel sangat kecil.**
- Bila **banyak** studi memerlukan konversi, pertimbangkan meta-analisis median secara langsung (paket `metamedian`) sebagai analisis sensitivitas.

Selalu lakukan **analisis sensitivitas** tanpa studi yang angkanya hasil konversi, dan sebutkan metodenya: *"Means and SDs were estimated from medians and interquartile ranges using the methods of Luo et al. (2018) and Wan et al. (2014)."*

## Rujukan

- Wan X, Wang W, Liu J, Tong T. Estimating the sample mean and standard deviation from the sample size, median, range and/or interquartile range. *BMC Med Res Methodol*. 2014;14:135. doi:10.1186/1471-2288-14-135
- Luo D, Wan X, Liu J, Tong T. Optimally estimating the sample mean from the sample size, median, mid-range, and/or mid-quartile range. *Stat Methods Med Res*. 2018;27:1785-805. doi:10.1177/0962280216669183
- McGrath S, Zhao X, Steele R, dkk. Estimating the sample mean and standard deviation from commonly reported quantiles in meta-analysis. *Stat Methods Med Res*. 2020;29:2520-37.
