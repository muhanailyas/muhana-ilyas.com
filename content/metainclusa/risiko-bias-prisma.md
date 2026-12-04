---
title: "Visualisasi risiko bias dan diagram PRISMA 2020"
short_title: Risiko bias dan PRISMA
description: Membuat traffic light plot dan summary plot risiko bias dengan robvis (RoB 2, ROBINS-I) maupun ggplot2 (EPHPP, NOS), serta diagram alir PRISMA 2020 yang konsisten.
level: khusus
order: 3
minutes: 20
packages: [robvis, ggplot2]
keywords: [robvis tutorial, traffic light plot risk of bias, PRISMA 2020 flow diagram, RoB 2 R]
script: 16-risiko-bias.R
source: "Contoh EPHPP: Cantika CC, Wiradiharja MNHR, Fahreza L, Putri CI, Ahmad V, Ilyas MF, Wijayanto MA, Febrianto AP. High-intensity training on patients with hypertrophic cardiomyopathy: a systematic review. *Egypt Heart J*. 2025;77:45 (Tabel 2). Contoh PRISMA: Tristan CD, Nugroho NA, Wijayanto MA, Kynaya EM, Ilyas MF. *Egypt J Forensic Sci*. 2025;15:28."
source_doi: 10.1186/s43044-025-00642-2
updated: 2026-12-03
---

Hampir semua jurnal kini meminta dua gambar standar: **ringkasan risiko bias** dan **diagram alir PRISMA 2020**. Keduanya bisa dibuat di R atau dengan alat gratis di situs ini.

## Memilih alat penilaian risiko bias

| Desain studi | Alat | Kategori penilaian |
|---|---|---|
| Uji acak (RCT) | **RoB 2** | Low, Some concerns, High |
| Studi intervensi non-acak (kohort, kasus-kontrol) | **ROBINS-I** | Low, Moderate, Serious, Critical |
| Studi paparan non-acak | **ROBINS-E** | Low, Some concerns, High, Very high |
| Akurasi uji diagnostik | **QUADAS-2** | Low, High, Unclear |
| Observasional (umum) | Newcastle-Ottawa, JBI | Skor atau kategori |
| Kesehatan masyarakat, desain campuran | **EPHPP** | Strong, Moderate, Weak |

Pilih alat di protokol, nilai oleh dua orang secara independen, dan laporkan alasan setiap penilaian di tabel suplemen.

## RoB 2 dengan robvis

```r
library(robvis)
head(data_rob2)   # contoh bawaan paket: Study, D1-D5, Overall, Weight
rob_traffic_light(data = data_rob2, tool = "ROB2")
rob_summary(data = data_rob2, tool = "ROB2", overall = TRUE, weighted = FALSE)
```

<figure><img src="/uploads/images/metainclusa/gambar-16-traffic-light-rob2.webp" alt="Traffic light plot RoB 2" width="1400" height="1400" loading="lazy" decoding="async" /><figcaption>Traffic light plot: setiap baris satu studi, setiap kolom satu domain RoB 2.</figcaption></figure>

<figure><img src="/uploads/images/metainclusa/gambar-16-summary-rob2.webp" alt="Summary plot RoB 2" width="1400" height="455" loading="lazy" decoding="async" /><figcaption>Summary plot: proporsi studi pada setiap kategori risiko per domain.</figcaption></figure>

Siapkan data Anda di Excel dengan kolom `Study`, `D1` … `D5`, `Overall` (opsional `Weight`), isi dengan `Low`, `Some concerns`, `High`, atau `No information`, lalu baca dengan `read_excel()`. Untuk ROBINS-I gunakan `tool = "ROBINS-I"` dengan domain D1–D7.

## EPHPP atau alat lain dengan ggplot2

Bila alat Anda tidak tersedia di robvis, buat traffic light sendiri sehingga label asli alat tetap dipakai. Contoh: penilaian EPHPP empat studi pada review latihan intensitas tinggi (Cantika dkk. 2025).

```r
library(ggplot2)
ephpp <- data.frame(
  Studi = c("Dejgaard 2018", "Pelliccia 2020", "MacNamara 2023", "Lampert 2023"),
  `Bias seleksi`       = c("Moderate", "Moderate", "Moderate", "Moderate"),
  `Desain studi`       = c("Weak", "Moderate", "Strong", "Moderate"),
  `Perancu`            = c("Weak", "Weak", "Weak", "Weak"),
  `Blinding`           = c("Weak", "Weak", "Moderate", "Moderate"),
  `Pengumpulan data`   = c("Moderate", "Moderate", "Strong", "Moderate"),
  `Withdrawal/dropout` = c("N/A", "N/A", "Moderate", "Weak"),
  `Keseluruhan`        = c("Weak", "Weak", "Moderate", "Weak"),
  check.names = FALSE)
# ubah ke format panjang lalu gambar (kode lengkap di skrip 16-risiko-bias.R)
```

<figure><img src="/uploads/images/metainclusa/gambar-16-traffic-light-ephpp.webp" alt="Traffic light EPHPP" width="1400" height="665" loading="lazy" decoding="async" /><figcaption>Traffic light EPHPP: S = strong, M = moderate, W = weak, N = tidak berlaku. Tiga dari empat studi berkualitas lemah, terutama karena pengendalian perancu.</figcaption></figure>

Tanpa R? Gunakan [generator plot risiko bias](/teaching/meta-analisis/risiko-bias/) (RoB 2, ROBINS-I, EPHPP, NOS).

## Diagram PRISMA 2020

Diagram PRISMA 2020 menggambarkan alur seleksi: identifikasi → skrining → inklusi, dengan cabang untuk metode lain (penelusuran sitasi, website). Kesalahan paling sering adalah **angka yang tidak konsisten**: jumlah yang diskrining harus sama dengan jumlah yang diidentifikasi dikurangi yang dihapus, dan seterusnya.

Contoh angka dari Tristan dkk. (2025): 1.481 rekaman dari database → 629 duplikat dan rekaman tidak memadai dihapus → 852 diskrining → 843 dieksklusi → 9 dinilai full text → 1 dieksklusi (tidak melaporkan luaran) → 8 + 2 dari penelusuran sitasi = **10 studi**.

Pilihan alat:

1. [Generator PRISMA 2020 berbahasa Indonesia](/teaching/meta-analisis/prisma/) di situs ini, dengan pemeriksaan konsistensi angka otomatis.
2. Paket R `PRISMA2020` atau aplikasi Shiny-nya (Haddaway dkk. 2022).
3. Templat Word resmi di <https://www.prisma-statement.org>.

## Rujukan

- Sterne JAC, Savović J, Page MJ, dkk. RoB 2: a revised tool for assessing risk of bias in randomised trials. *BMJ*. 2019;366:l4898.
- Sterne JA, Hernán MA, Reeves BC, dkk. ROBINS-I: a tool for assessing risk of bias in non-randomised studies of interventions. *BMJ*. 2016;355:i4919.
- McGuinness LA, Higgins JPT. Risk-of-bias VISualization (robvis): an R package and Shiny web app for visualizing risk-of-bias assessments. *Res Synth Methods*. 2021;12:55-61.
- Thomas BH, Ciliska D, Dobbins M, Micucci S. A process for systematically reviewing the literature: providing the research evidence for public health nursing interventions. *Worldviews Evid Based Nurs*. 2004;1:176-84.
- Page MJ, McKenzie JE, Bossuyt PM, dkk. The PRISMA 2020 statement. *BMJ*. 2021;372:n71.
- Haddaway NR, Page MJ, Pritchard CC, McGuinness LA. PRISMA2020: an R package and Shiny app for producing PRISMA 2020-compliant flow diagrams. *Campbell Syst Rev*. 2022;18:e1230.
