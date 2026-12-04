---
title: "Dua kelompok, luaran biner: risk ratio dan odds ratio"
short_title: Dua kelompok biner (RR, OR)
description: Meta-analisis intervensi vs kontrol dengan luaran ya/tidak menggunakan metabin. Contoh 8 studi zero-fluoroscopy vs fluoroskopi pada ablasi aritmia ventrikel; RR, OR, RD, dan berbagai layout forest plot.
level: inti
order: 4
minutes: 25
packages: [meta]
keywords: [meta-analisis odds ratio, risk ratio R, metabin, forest plot RevMan di R]
script: 05-dua-kelompok-biner.R
datasets:
  - { label: keberhasilan prosedur ZF, file: zf_sukses_rr.csv }
  - { label: LV tidak pulih (latihan), file: lv_tidak_pulih_rr.csv }
generator: zf_sukses_rr
source: "Irnizarifka, Tristan CD, Wijayanto MA, Myrtha R, Modesty K, Rahma AA, Budiono EA, Rahman ARK, Hamka MF, Ilyas MF. Zero-fluoroscopy versus fluoroscopy-guided catheter ablation in ventricular arrhythmia: a systematic review and meta-analysis. *Narra J*. 2025;5(2):e2094."
source_doi: 10.52225/narraj.v5i2.2094
updated: 2026-12-03
---

Ini jenis meta-analisis yang paling sering: dua kelompok (intervensi vs kontrol, terpapar vs tidak terpapar) dengan luaran biner (sembuh/tidak, meninggal/hidup, komplikasi/tidak).

## Data

Irnizarifka dkk. (2025) membandingkan keberhasilan prosedur akut ablasi kateter **tanpa fluoroskopi** (zero-fluoroscopy, ZF) dengan **non-zero fluoroscopy** (NZF) pada 8 studi kohort. Setiap studi butuh empat angka: kejadian dan total di masing-masing kelompok.

```r
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/zf_sukses_rr.csv")
dat
```

## Risk ratio (RR)

```r
m_rr <- metabin(event.e = kejadian_zf, n.e = n_zf,
                event.c = kejadian_nzf, n.c = n_nzf,
                studlab = studi, data = dat,
                sm = "RR", method = "Inverse", method.tau = "PM",
                common = FALSE, prediction = TRUE,
                label.e = "ZF", label.c = "NZF")   # ZF = zero-fluoroscopy, NZF = non-zero fluoroscopy
summary(m_rr)
forest(m_rr, label.left = "Favours NZF", label.right = "Favours ZF",
       filename = "forest-rr.png", width = 11)

# Versi label bahasa Indonesia untuk skripsi/presentasi (lihat tutorial Dasar R)
forest_id(m_rr, label.left = "Mendukung NZF", label.right = "Mendukung ZF")
```

Pada `metabin`, akhiran `.e` (*experimental*) adalah kelompok intervensi dan `.c` (*control*) adalah kelompok pembanding.

<figure><img src="/uploads/images/metainclusa/gambar-05-forest-rr.webp" alt="Forest plot risk ratio keberhasilan prosedur ZF vs NZF" width="1400" height="649" loading="lazy" decoding="async" /><figcaption>RR keberhasilan prosedur akut. Diamond berada tepat di garis RR = 1.</figcaption></figure>

```text
                         RR           95% CI    z p-value
Random effects model 1.0123 [0.9533; 1.0749] 0.40  0.6903
Prediction interval         [0.8647; 1.1851]
 tau^2 = 0.0035; I^2 = 58.4% [9.0%; 81.0%]
```

**Cara membaca:** RR 1,01 (95% CI 0,95–1,07; p = 0,69) berarti peluang keberhasilan prosedur **praktis sama** antara ZF dan NZF. Karena CI sempit di sekitar 1, kesimpulan "tidak berbeda" ini cukup meyakinkan, bukan sekadar "tidak bermakna karena studi kecil". Hasil ini sesuai paper (RR 1,01; 0,95–1,07; I² 58%).

## Odds ratio (OR) dan risk difference (RD)

```r
m_or <- update(m_rr, sm = "OR")   # odds ratio
m_rd <- update(m_rr, sm = "RD")   # selisih risiko
```

Fungsi `update()` mengulang analisis dengan satu pengaturan yang diubah, tanpa menulis ulang semua argumen. Dengan data ini, OR = 1,40 (95% CI 0,69–2,85). OR tampak lebih jauh dari 1 karena **kejadian (keberhasilan) sangat sering** (> 85%). Pada kejadian yang sering, OR membesar-besarkan efek; RR lebih mudah ditafsirkan.

| Ukuran | Kapan dipakai |
|---|---|
| **RR** | Pilihan utama untuk uji klinis dan kohort; mudah dipahami ("risiko 1,6 kali") |
| **OR** | Studi kasus-kontrol, atau bila studi melaporkan OR dari regresi logistik; mendekati RR bila kejadian < 10% |
| **RD** | Untuk menghitung NNT/NNH dan menilai dampak absolut |

## Layout forest plot sesuai permintaan jurnal

```r
forest(m_rr, layout = "RevMan5", filename = "forest-revman.png", width = 11)
forest(m_rr, layout = "JAMA", filename = "forest-jama.png", width = 9)
```

<figure><img src="/uploads/images/metainclusa/gambar-05-forest-rr-revman.webp" alt="Forest plot gaya RevMan 5" width="1400" height="458" loading="lazy" decoding="async" /><figcaption>Layout RevMan 5: kolom data di kiri, estimasi dan bobot di kanan, seperti forest plot Cochrane.</figcaption></figure>

<figure><img src="/uploads/images/metainclusa/gambar-05-forest-rr-jama.webp" alt="Forest plot gaya JAMA" width="1400" height="467" loading="lazy" decoding="async" /><figcaption>Layout JAMA: ringkas, cocok untuk jurnal dengan ruang terbatas.</figcaption></figure>

## Latihan: fungsi LV tidak pulih

Pada Wijayanto dkk. (2025), RVD meningkatkan risiko LV tidak pulih. Jalankan:

```r
lv <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/lv_tidak_pulih_rr.csv")
m_lv <- metabin(kejadian_rvd, n_rvd, kejadian_nonrvd, n_nonrvd, studlab = studi,
                data = lv, sm = "RR", method = "Inverse", method.tau = "DL",
                common = FALSE, prediction = TRUE)
summary(m_lv)
```

Hasil: RR 1,62 (95% CI 1,25–2,11; p = 0,0003; I² = 0%), sama dengan paper. Perhatikan interval prediksinya: **[1,06; 2,49]** di `meta` 9.0, sedangkan paper (dibuat dengan versi lama) melaporkan [0,91; 2,89]. Penyebabnya derajat bebas PI ($k-1$ vs $k-2$); lihat [Versi itu penting](/teaching/meta-analisis/#versi). Untuk meniru hasil versi lama, tambahkan `method.predict = "HTS"`.

## Menulis di naskah

*"Zero-fluoroscopy and non-zero fluoroscopy ablation had comparable acute procedural success (8 studies; RR 1.01, 95% CI 0.95–1.07; p = 0.69; I² = 58%; 95% prediction interval 0.86–1.19)."*

*Keberhasilan prosedur akut sebanding antara ablasi tanpa fluoroskopi dan dengan fluoroskopi (8 studi; RR 1,01; IK 95% 0,95–1,07; p = 0,69; I² = 58%).*

## Kesalahan umum

- Tertukar kelompok intervensi dan kontrol pada salah satu studi.
- Melaporkan OR tetapi menafsirkannya sebagai RR ("risiko 3 kali lipat") pada kejadian yang sering.
- Lupa menyebut metode pooling (inverse variance atau Mantel-Haenszel) dan penaksir τ².
- Untuk kejadian langka dan angka 0, lanjutkan ke [tutorial kejadian langka](/teaching/meta-analisis/kejadian-langka-sel-nol/).

## Rujukan

- Deeks JJ, dkk. Chapter 10. *Cochrane Handbook* versi 6.5; 2024.
- Schwarzer G, Carpenter JR, Rücker G. *Meta-Analysis with R*. Springer; 2015.
