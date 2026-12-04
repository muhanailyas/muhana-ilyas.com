---
title: "Menulis Metode dan Hasil meta-analisis yang lolos reviewer"
short_title: Menulis Metode dan Hasil
description: Templat kalimat Metode dan Hasil (Indonesia dan Inggris), butir PRISMA 2020 yang sering terlewat, cara mengutip R dan paketnya, keterangan gambar, dan jawaban untuk komentar reviewer yang paling sering.
level: khusus
order: 5
minutes: 20
keywords: [cara menulis meta-analisis, PRISMA 2020 checklist, template methods meta-analysis, sitasi paket R]
updated: 2026-12-03
---

Analisis yang benar perlu dilaporkan dengan lengkap agar dapat diulang dan dipercaya. Halaman ini merangkum yang perlu ditulis, dalam urutan naskah.

## Sebelum menulis: registrasi dan protokol

Daftarkan protokol di **PROSPERO** (atau OSF) **sebelum** ekstraksi data. Tulis di protokol: pertanyaan PICO, ukuran efek, model (efek tetap/acak), penaksir τ², rencana subgrup dan meta-regresi beserta alasannya, analisis sensitivitas, dan rencana SWiM bila meta-analisis tidak mungkin. Perubahan setelah registrasi boleh, tetapi harus dilaporkan.

## Bagian Metode: paragraf analisis statistik

Templat (sesuaikan bagian dalam kurung siku):

> *"Meta-analyses were performed when at least [two] studies reported the same outcome with sufficient data. [Risk ratios / mean differences / pooled proportions] with 95% confidence intervals were calculated. We used a random-effects model with the [restricted maximum likelihood / Paule-Mandel] estimator of between-study variance (τ²) [and the Hartung-Knapp adjustment for confidence intervals]. [For binary outcomes with rare events, the Mantel-Haenszel common-effect method was used.] Heterogeneity was quantified with Cochran's Q, I² and τ², and 95% prediction intervals were calculated. Robustness was examined with leave-one-out analysis [and by restricting to studies at low risk of bias]. Pre-specified subgroup analyses by [variable] and random-effects meta-regression on [covariate] were performed when at least ten studies were available. Small-study effects were assessed with funnel plots and Egger's test when at least ten studies were available. All analyses were performed in R version [4.6.2] (R Core Team) using the packages meta (version [9.0-0]) and metafor (version [5.2-1])."*

Cek versi dengan:

```r
R.version.string
packageVersion("meta")
citation("meta")      # sitasi resmi paket untuk daftar pustaka
citation("metafor")
citation()            # sitasi R
```

## Bagian Hasil: urutan yang disarankan

1. **Seleksi studi**: angka-angka PRISMA, rujuk diagram alir.
2. **Karakteristik studi**: rujuk tabel karakteristik (desain, negara, n, populasi, intervensi, pembanding, luaran, lama follow-up).
3. **Risiko bias**: ringkasan per domain, rujuk traffic light.
4. **Hasil sintesis per luaran**: estimasi gabungan, 95% CI, nilai p (untuk perbandingan), jumlah studi dan partisipan, I², τ², interval prediksi.
5. **Analisis sensitivitas, subgrup, meta-regresi**.
6. **Bias publikasi** (bila ≥ 10 studi).
7. **Kepastian bukti** (GRADE) dalam tabel *summary of findings*.

Contoh satu kalimat lengkap:

> *Dibanding kontrol, intervensi X menurunkan mortalitas (8 studi; 2.413 partisipan; RR 0,78; IK 95% 0,65–0,93; p = 0,006; I² = 12%; interval prediksi 95% 0,60–1,01; kepastian bukti sedang).*

Perhatikan: angka dengan tiga unsur (estimasi, IK, heterogenitas) **ditambah** jumlah studi dan partisipan.

## Butir PRISMA 2020 yang paling sering terlewat

| Butir | Isi |
|---|---|
| 13a | Proses menentukan studi mana yang masuk setiap sintesis |
| 13b | Persiapan data untuk sintesis (konversi SD, median ke rerata, data hilang) |
| 13d | Metode sintesis beserta alasannya, termasuk model, penaksir τ², dan perangkat lunak |
| 13e–13f | Metode eksplorasi heterogenitas dan analisis sensitivitas |
| 14 | Metode menilai bias pelaporan |
| 15 | Metode menilai kepastian bukti |
| 20b | Hasil sintesis lengkap: estimasi, CI, heterogenitas |
| 24 | Registrasi dan protokol |
| 27 | Ketersediaan data, kode, dan materi lain |

Unduh daftar periksa resmi dari <https://www.prisma-statement.org> dan lampirkan saat submit.

## Keterangan gambar forest plot

> *"Figure 2. Forest plot of the prevalence of right ventricular dysfunction in peripartum cardiomyopathy. Squares indicate study-specific proportions (size proportional to random-effects weight) with 95% confidence intervals (horizontal lines); the diamond indicates the pooled estimate from the random-effects model (Paule-Mandel estimator) and the red bar the 95% prediction interval. CI, confidence interval."*

## Bagikan data dan kode

Unggah file data ekstraksi dan skrip R sebagai materi suplemen atau di repositori (OSF, GitHub, Zenodo). Ini memenuhi butir 27 PRISMA, mempercepat telaah, dan meningkatkan sitasi. Semua tutorial di situs ini dapat dijadikan contoh struktur skrip.

## Komentar reviewer yang paling sering, dan jawabannya

| Komentar | Jawaban yang baik |
|---|---|
| *"I² sangat tinggi, meta-analisis tidak pantas."* | Jelaskan alasan klinis menggabungkan, laporkan interval prediksi, eksplorasi dengan subgrup/meta-regresi, tafsirkan dengan hati-hati; atau ganti dengan SWiM untuk luaran tersebut |
| *"Mengapa efek acak/tetap?"* | Rujuk protokol: model dipilih berdasarkan heterogenitas klinis yang diantisipasi, bukan nilai I² |
| *"Uji bias publikasi?"* | Bila < 10 studi, jelaskan bahwa uji tidak memiliki daya cukup (Cochrane Handbook bab 13) |
| *"Hasil bergantung pada satu studi?"* | Lampirkan analisis leave-one-out |
| *"Versi perangkat lunak?"* | Sebutkan versi R dan paket (lihat di atas) |

## Rujukan

- Page MJ, McKenzie JE, Bossuyt PM, dkk. The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. *BMJ*. 2021;372:n71.
- Page MJ, Moher D, Bossuyt PM, dkk. PRISMA 2020 explanation and elaboration. *BMJ*. 2021;372:n160.
- Guyatt GH, Oxman AD, Vist GE, dkk. GRADE: an emerging consensus on rating quality of evidence and strength of recommendations. *BMJ*. 2008;336:924-6.
- Page MJ, Higgins JPT, Sterne JAC. Chapter 13: Assessing risk of bias due to missing evidence in a meta-analysis. *Cochrane Handbook* versi 6.5; 2024.
