---
title: "Generic inverse variance: menggabungkan HR, OR, atau RR terkoreksi"
short_title: Generic inverse variance (HR)
description: Bila artikel hanya melaporkan HR, OR, atau RR yang sudah disesuaikan beserta 95% CI, gabungkan dengan metagen. Contoh hazard ratio luaran komposit pada disfungsi ventrikel kanan, dengan Hartung-Knapp.
level: inti
order: 7
minutes: 20
packages: [meta]
keywords: [meta-analisis hazard ratio, generic inverse variance R, metagen, adjusted odds ratio meta-analysis]
script: 08-generic-inverse-variance.R
datasets:
  - { label: HR luaran komposit, file: komposit_hr.csv }
generator: komposit_hr
source: "Wijayanto MA, Tristan CD, Lukas GA, dkk. Prevalence and associated outcomes of right ventricular dysfunction in peripartum cardiomyopathy: a systematic review, meta-analysis and meta-regression. *Open Heart*. 2025;12(2):e003253 (Gambar 3A)."
source_doi: 10.1136/openhrt-2025-003253
updated: 2026-12-03
---

Studi observasional dan analisis kesintasan biasanya tidak melaporkan tabel 2×2, melainkan **hazard ratio (HR)**, **adjusted OR**, atau **adjusted RR** dari model regresi beserta 95% CI. Angka seperti ini digabung dengan metode **generic inverse variance**: setiap studi cukup menyumbang satu estimasi (TE) dan standard error-nya (SE).

## Prinsip: bekerja di skala log

Rasio dikonversi ke logaritma natural, karena di skala log CI-nya simetris:

$$
\mathrm{TE} = \ln(\mathrm{HR}), \qquad
\mathrm{SE} = \frac{\ln(\text{batas atas}) - \ln(\text{batas bawah})}{2 \times 1{,}96}
$$

Anda tidak perlu menghitung manual: `metagen()` menerima batas CI langsung.

## Data

Tiga studi melaporkan HR luaran komposit (kematian, transplantasi, LVAD, rawat inap gagal jantung) pada PPCM dengan vs tanpa RVD.

```r
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/komposit_hr.csv")
dat   # kolom loghr dan se_loghr
```

## Cara 1: data berupa log(HR) dan SE

```r
m <- metagen(TE = loghr, seTE = se_loghr, studlab = studi, data = dat,
             sm = "HR", method.tau = "REML",
             method.random.ci = "HK",   # Hartung-Knapp: disarankan bila studi sedikit
             common = FALSE, prediction = TRUE)
summary(m)
forest(m, filename = "forest-hr.png", width = 10)
```

## Cara 2 (paling sering): artikel melaporkan HR dan 95% CI

```r
hr  <- c(4.22, 2.06, 2.38)
low <- c(1.44, 0.72, 0.87)
upp <- c(12.41, 5.87, 6.53)
m2 <- metagen(TE = log(hr), lower = log(low), upper = log(upp),
              studlab = dat$studi, sm = "HR", method.tau = "REML",
              method.random.ci = "HK", common = FALSE)
summary(m2)
```

Hasil cara 2 (HR 2,71; 1,08–6,84) hampir identik dengan cara 1; perbedaan di desimal ketiga hanya karena HR dan CI di artikel sudah dibulatkan.

<figure><img src="/uploads/images/metainclusa/gambar-08-forest-hr.webp" alt="Forest plot hazard ratio luaran komposit" width="1400" height="546" loading="lazy" decoding="async" /><figcaption>HR luaran komposit pada RVD vs non-RVD dengan Hartung-Knapp: 2,71 (95% CI 1,08–6,84), identik dengan paper.</figcaption></figure>

```text
Random effects model (HK) 2.7137 [1.0770;  6.8377] 4.65  0.0433
Prediction interval              [0.7226; 10.1912]
 tau^2 = 0 [0.0000; 5.3899]; I^2 = 0.0% [0.0%; 89.6%]
```

## Mengapa Hartung-Knapp?

Dengan hanya 3 studi, metode biasa (Wald, distribusi normal) cenderung menghasilkan CI yang terlalu sempit. **Hartung-Knapp** memakai distribusi $t$ dengan $k-1$ derajat bebas, sehingga CI lebih lebar dan lebih jujur. Perhatikan uji statistiknya kini `t(2) = 4.65` dengan p = 0,04. Perhatikan pula interval prediksi yang lebar: dengan 3 studi, ketidakpastian tentang efek di populasi baru memang besar. Paper melaporkan PI [0,05; 135,07] karena memakai df = $k-2$ = 1.

## Hal yang harus diperhatikan

- **Jangan mencampur** HR dengan OR atau RR dalam satu analisis; ketiganya mengukur hal berbeda. Bila terpaksa, lakukan analisis terpisah atau subgrup.
- Bila ada estimasi **tersesuaikan (adjusted)** dan **tidak tersesuaikan (crude)**, pilih satu jenis secara konsisten (biasanya adjusted, dengan model paling lengkap) dan nyatakan di protokol.
- Pastikan **arah pembanding** sama di semua studi (RVD vs non-RVD, bukan sebaliknya). Bila terbalik, ambil kebalikannya: HR baru = 1/HR, CI = 1/batas atas sampai 1/batas bawah.
- Bila hanya nilai p yang dilaporkan, SE dapat dihitung dengan [kalkulator rasio ke SE](/teaching/meta-analisis/kalkulator/#rasio-ke-se).

## Menulis di naskah

*"Right ventricular dysfunction was associated with a higher hazard of the composite outcome (3 studies; HR 2.71, 95% CI 1.08–6.84; Hartung-Knapp adjustment; I² = 0%)."*

## Rujukan

- IntHout J, Ioannidis JPA, Borm GF. The Hartung-Knapp-Sidik-Jonkman method for random effects meta-analysis is straightforward and considerably outperforms the standard DerSimonian-Laird method. *BMC Med Res Methodol*. 2014;14:25. doi:10.1186/1471-2288-14-25
- Tierney JF, Stewart LA, Ghersi D, Burdett S, Sydes MR. Practical methods for incorporating summary time-to-event data into meta-analysis. *Trials*. 2007;8:16. doi:10.1186/1745-6215-8-16
