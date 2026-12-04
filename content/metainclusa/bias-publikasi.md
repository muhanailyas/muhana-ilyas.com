---
title: "Bias publikasi: funnel plot, uji Egger dan Begg, trim-and-fill"
short_title: Bias publikasi
description: Menilai kemungkinan studi kecil yang hasilnya negatif tidak terpublikasi. Funnel plot, contour-enhanced funnel, uji Egger, uji Begg, dan trim-and-fill, beserta batasannya.
level: lanjutan
order: 4
minutes: 20
packages: [meta]
keywords: [funnel plot R, Egger test, publication bias meta-analysis, trim and fill R]
script: 13-bias-publikasi.R
datasets:
  - { label: prevalensi RVD, file: prevalensi_rvd_ppcm.csv }
  - { label: keberhasilan prosedur ZF, file: zf_sukses_rr.csv }
generator: prevalensi_rvd_ppcm
source: "Wijayanto MA, Tristan CD, Lukas GA, dkk. *Open Heart*. 2025;12(2):e003253 (Suplemen Gambar 3). Irnizarifka, dkk. *Narra J*. 2025;5(2):e2094."
source_doi: 10.1136/openhrt-2025-003253
updated: 2026-12-03
---

Studi dengan hasil "bermakna" lebih mudah terbit. Akibatnya, meta-analisis dari studi yang terbit saja bisa melebih-lebihkan efek. **Funnel plot** dan uji turunannya membantu mendeteksi pola ini, dengan satu syarat penting: **minimal sekitar 10 studi**. Dengan studi lebih sedikit, uji ini tidak punya daya untuk membedakan asimetri nyata dari kebetulan.

## Funnel plot

Setiap titik adalah satu studi: sumbu X = ukuran efek, sumbu Y = standard error (studi besar di atas). Tanpa bias, titik menyebar simetris membentuk corong terbalik; studi kecil menyebar lebih lebar di bagian bawah.

```r
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
m <- metaprop(kejadian, total, studlab = studi, data = dat, sm = "PRAW",
              method.tau = "PM", common = FALSE)
funnel(m, studlab = FALSE, xlab = "Prevalence of RVD")   # label Indonesia: "Prevalensi RVD"
```

<figure><img src="/uploads/images/metainclusa/gambar-13-funnel.webp" alt="Funnel plot prevalensi RVD" width="1400" height="1244" loading="lazy" decoding="async" /><figcaption>Funnel plot 14 studi prevalensi RVD. Garis putus-putus = batas 95% CI semu di sekitar estimasi efek tetap.</figcaption></figure>

Titik tampak tidak simetris: beberapa studi besar di kiri (prevalensi rendah) dan studi kecil di kanan. Pada prevalensi, asimetri seperti ini lebih sering mencerminkan **heterogenitas nyata** (negara dan tahun berbeda) daripada bias publikasi, karena studi prevalensi jarang "gagal terbit" karena hasilnya.

## Uji Egger dan Begg

```r
metabias(m, method.bias = "Egger")   # regresi
metabias(m, method.bias = "Begg")    # korelasi rank
```

```text
Linear regression test of funnel plot asymmetry
Test result: t = 1.15, df = 12, p-value = 0.2731
Rank correlation test of funnel plot asymmetry
Test result: z = 1.26, p-value = 0.2080
```

Uji Egger meregresikan efek terstandardisasi pada presisi; intersep yang jauh dari 0 menandakan asimetri. Di sini p = 0,27 (Egger) dan p = 0,21 (Begg): tidak ada bukti asimetri yang bermakna, meskipun funnel tampak miring. Uji Begg memiliki daya lebih rendah daripada Egger.

## Trim-and-fill

Trim-and-fill memperkirakan berapa studi yang "hilang" untuk membuat funnel simetris, menambahkan studi cerminannya, lalu menghitung ulang estimasi.

```r
tf <- trimfill(m)
summary(tf)
funnel(tf, xlab = "Prevalence of RVD")
```

<figure><img src="/uploads/images/metainclusa/gambar-13-trimfill.webp" alt="Funnel plot setelah trim-and-fill" width="1400" height="1244" loading="lazy" decoding="async" /><figcaption>Lingkaran kosong = studi imputasi. Empat studi ditambahkan di sisi kiri.</figcaption></figure>

Trim-and-fill menambahkan 4 studi dan menurunkan estimasi ke 0,37 (95% CI 0,24–0,50). Namun perhatikan: beberapa studi imputasi memiliki prevalensi di bawah 0 sehingga dipotong menjadi 0, tanda bahwa metode ini **tidak cocok** untuk proporsi mentah dengan heterogenitas setinggi ini. Laporkan trim-and-fill sebagai analisis sensitivitas, bukan sebagai "estimasi terkoreksi" yang pasti.

## Contour-enhanced funnel plot

Untuk ukuran efek dengan nilai nol (OR, RR, MD), kontur menunjukkan daerah kemaknaan statistik. Bila studi yang "hilang" berada di daerah tidak bermakna (putih), asimetri kemungkinan karena bias publikasi; bila di daerah bermakna, kemungkinan sebab lain.

```r
zf <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/zf_sukses_rr.csv")
m_rr <- metabin(kejadian_zf, n_zf, kejadian_nzf, n_nzf, studlab = studi, data = zf,
                sm = "RR", method.tau = "PM", common = FALSE)
funnel(m_rr, contour.levels = c(0.90, 0.95, 0.99),
       col.contour = c("grey80", "grey65", "grey50"), xlab = "Risk ratio")
legend("topright", c("p < 0.10", "p < 0.05", "p < 0.01"), bty = "n",
       fill = c("grey80", "grey65", "grey50"))
```

<figure><img src="/uploads/images/metainclusa/gambar-13-funnel-contour.webp" alt="Contour-enhanced funnel plot risk ratio" width="1400" height="1179" loading="lazy" decoding="async" /><figcaption>Contour-enhanced funnel plot keberhasilan prosedur ZF vs NZF (8 studi; terlalu sedikit untuk uji formal).</figcaption></figure>

## Penyebab asimetri selain bias publikasi

Asimetri funnel juga bisa disebabkan oleh: heterogenitas nyata (studi kecil berbeda populasinya), kualitas studi kecil yang lebih rendah, kebetulan, atau artefak (untuk OR dan SMD, efek dan SE-nya berkorelasi secara matematis). Karena itu istilah yang lebih tepat adalah **small-study effects**.

## Menulis di naskah

*"Visual inspection of the funnel plot suggested asymmetry; however, neither Egger's regression test (p = 0.27) nor Begg's rank correlation test (p = 0.21) indicated significant small-study effects. Trim-and-fill imputed four studies (adjusted pooled prevalence 0.37, 95% CI 0.24–0.50), which we interpret cautiously given the substantial heterogeneity."*

## Rujukan

- Egger M, Davey Smith G, Schneider M, Minder C. Bias in meta-analysis detected by a simple, graphical test. *BMJ*. 1997;315:629-34.
- Sterne JAC, Sutton AJ, Ioannidis JPA, dkk. Recommendations for examining and interpreting funnel plot asymmetry in meta-analyses of randomised controlled trials. *BMJ*. 2011;343:d4002.
- Duval S, Tweedie R. Trim and fill: a simple funnel-plot-based method of testing and adjusting for publication bias in meta-analysis. *Biometrics*. 2000;56:455-63.
- Peters JL, Sutton AJ, Jones DR, Abrams KR, Rushton L. Contour-enhanced meta-analysis funnel plots help distinguish publication bias from other causes of asymmetry. *J Clin Epidemiol*. 2008;61:991-6.
