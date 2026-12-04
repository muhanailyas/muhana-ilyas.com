---
title: Konsep inti meta-analisis secara intuitif
short_title: Konsep inti meta-analisis
description: Ukuran efek, bobot, model efek tetap dan acak, heterogenitas (Q, I², τ², H), interval kepercayaan vs interval prediksi, dan cara membaca forest plot. Dengan rumus dan analogi klinis.
level: dasar
order: 4
minutes: 30
keywords: [apa itu meta-analisis, fixed effect vs random effect, heterogenitas I2, interval prediksi, cara membaca forest plot]
updated: 2026-12-03
---

Meta-analisis adalah **rata-rata tertimbang dari hasil beberapa studi**. Seluruh konsep di halaman ini hanyalah jawaban atas tiga pertanyaan: *apa yang dirata-ratakan* (ukuran efek), *seberapa berat setiap studi* (bobot), dan *apakah studi-studi itu sebenarnya mengukur hal yang sama* (heterogenitas).

## 1. Ukuran efek: angka yang digabung

| Data | Ukuran efek | Arti "tidak ada efek" |
|---|---|---|
| Satu kelompok, kejadian/total | Proporsi (prevalensi) | Tidak ada nilai nol yang bermakna |
| Satu kelompok, rerata | Rerata (mean) | Tidak ada |
| Dua kelompok, biner | Risk ratio (RR), odds ratio (OR), risk difference (RD) | RR = OR = 1; RD = 0 |
| Dua kelompok, kontinu (skala sama) | Mean difference (MD) | 0 |
| Dua kelompok, kontinu (skala beda) | Standardized mean difference (SMD, Hedges' g) | 0 |
| Waktu-ke-kejadian | Hazard ratio (HR) | 1 |

Rasio (RR, OR, HR) dianalisis pada **skala logaritma**, karena pada skala log, RR 2 dan RR 0,5 sama jauhnya dari 1 dan interval kepercayaannya simetris. Hasil akhir dikembalikan ke skala biasa dengan fungsi eksponensial.

## 2. Bobot: studi besar lebih dipercaya

Setiap studi diberi bobot sebesar kebalikan variansnya (*inverse variance*):

$$
w_i = \frac{1}{v_i} = \frac{1}{\mathrm{SE}_i^2}, \qquad
\hat{\theta} = \frac{\sum_i w_i\, y_i}{\sum_i w_i}, \qquad
\mathrm{SE}(\hat{\theta}) = \sqrt{\frac{1}{\sum_i w_i}}
$$

dengan $y_i$ ukuran efek studi ke-$i$. Intuisinya: studi dengan SE kecil (biasanya sampel besar, kejadian banyak) lebih presisi sehingga suaranya lebih keras. Pada forest plot, bobot ini terlihat sebagai **ukuran kotak**.

## 3. Model efek tetap vs efek acak

**Model efek tetap (common effect)** menganggap semua studi mengukur **satu efek yang sama**; perbedaan antarstudi hanya karena kebetulan (*sampling error*). Cocok bila studi sangat mirip, misalnya RCT multisenter dengan protokol identik.

**Model efek acak (random effects)** menganggap efek sebenarnya **berbeda-beda** antarstudi (populasi, dosis, definisi luaran berbeda) dan tersebar di sekitar suatu rerata. Variasi efek sebenarnya ini disebut $\tau^2$ (tau kuadrat). Bobotnya menjadi:

$$
w_i^{*} = \frac{1}{v_i + \hat{\tau}^2}
$$

Akibatnya bobot studi kecil dan besar menjadi lebih seimbang, dan interval kepercayaan lebih lebar.

> **Analogi klinis.** Efek tetap seperti menanyakan "berapa kadar Hb *pasien ini*?" dari beberapa kali pemeriksaan laboratorium: satu nilai sebenarnya, hasil berbeda karena galat ukur. Efek acak seperti "berapa rata-rata Hb *pasien anemia di berbagai rumah sakit*?": nilai sebenarnya memang berbeda antar rumah sakit.

Pilih model **sebelum melihat hasil**, berdasarkan pertimbangan klinis dan desain, lalu tulis di protokol (PROSPERO). Praktik "pakai efek tetap bila I² rendah, efek acak bila I² tinggi" masih sering ditemukan, tetapi tidak dianjurkan karena I² sendiri tidak pasti, terutama bila studi sedikit. Dalam penelitian klinis yang beragam, model efek acak umumnya lebih masuk akal.

### Penaksir τ²

| Penaksir | Catatan |
|---|---|
| **REML** (*restricted maximum likelihood*) | Kini menjadi bawaan RevMan (Cochrane) dan banyak paket; pilihan aman untuk sebagian besar analisis |
| **Paule-Mandel (PM)** | Kinerja baik, terutama untuk data biner; disarankan bersama REML oleh Veroniki dkk. (2016) |
| **DerSimonian-Laird (DL)** | Klasik dan sederhana, tetapi cenderung menaksir τ² terlalu rendah bila studi sedikit |

Bila studi sedikit (< 10) atau heterogenitas besar, pertimbangkan **Hartung-Knapp** untuk interval kepercayaan (`method.random.ci = "HK"`), yang menggunakan distribusi $t$ dan menghasilkan interval lebih realistis.

## 4. Heterogenitas: seberapa berbeda hasil antarstudi?

**Q Cochran** menjumlahkan simpangan kuadrat setiap studi dari rerata tertimbang:

$$
Q = \sum_i w_i\,(y_i - \hat{\theta})^2, \qquad \text{df} = k - 1
$$

Bila semua studi mengukur efek yang sama, $Q$ kira-kira sama dengan df. Uji Q lemah bila studi sedikit, sehingga jangan hanya melihat nilai p-nya.

**I²** menyatakan proporsi variasi hasil yang disebabkan heterogenitas nyata, bukan kebetulan:

$$
I^2 = \max\!\left(0,\; \frac{Q - \text{df}}{Q}\right) \times 100\%
$$

Patokan kasar Cochrane: 0–40% mungkin tidak penting; 30–60% sedang; 50–90% substansial; 75–100% besar. Rentangnya sengaja tumpang tindih: tafsirkan bersama besar dan arah efek, serta interval kepercayaan I².

**τ²** adalah varians efek sebenarnya antarstudi, dalam satuan ukuran efek (untuk rasio: satuan log). Berbeda dengan I², τ² tidak bergantung pada ukuran sampel studi. **H** = $\sqrt{Q/\text{df}}$; nilai 1 berarti tidak ada heterogenitas.

## 5. Interval kepercayaan vs interval prediksi

- **95% CI** menjawab: *di mana rerata efek berada?*
- **95% interval prediksi (PI)** menjawab: *bila saya menerapkan intervensi di tempat baru, efeknya kemungkinan berada di mana?*

$$
\text{PI} = \hat{\theta} \pm t_{0{,}975;\,k-1}\,\sqrt{\hat{\tau}^2 + \mathrm{SE}(\hat{\theta})^2}
$$

Contoh: pada prevalensi disfungsi ventrikel kanan (14 studi), rerata gabungan 0,48 (95% CI 0,36–0,59), tetapi PI 0,01–0,95. Artinya prevalensi di rumah sakit Anda bisa sangat berbeda dari rerata dunia. Paket `meta` versi ≥ 8 memakai $k-1$ derajat bebas (Veroniki dkk. 2019); versi lama memakai $k-2$ (Higgins dkk. 2009), sehingga PI di paper lama sedikit lebih lebar.

## 6. Cara membaca forest plot

<figure><img src="/uploads/images/metainclusa/gambar-02-forest-prevalensi.webp" alt="Forest plot prevalensi disfungsi ventrikel kanan pada 14 studi" width="1400" height="798" loading="lazy" decoding="async" /><figcaption>Forest plot prevalensi disfungsi ventrikel kanan (RVD) pada kardiomiopati peripartum. Data: Wijayanto dkk., Open Heart 2025.</figcaption></figure>

Baca dari kiri ke kanan:

1. **Kolom studi dan data mentah** (kejadian, total).
2. **Kotak**: estimasi tiap studi; besar kotak = bobot. **Garis horizontal**: 95% CI studi.
3. **Diamond**: estimasi gabungan; lebar diamond = 95% CI gabungan.
4. **Batang merah** (bila ada): interval prediksi.
5. **Garis vertikal tegas**: nilai "tidak ada efek" (1 untuk rasio, 0 untuk selisih). Pada proporsi tidak ada garis ini.
6. **Baris heterogenitas**: I², τ², dan uji Q.

Pertanyaan yang perlu diajukan: Apakah diamond memotong garis tidak-ada-efek? Seberapa lebar CI dan PI? Apakah ada studi yang menyimpang jauh dari yang lain? Pertanyaan terakhir mengantar ke [analisis sensitivitas](/teaching/meta-analisis/single-arm-leave-one-out/) dan [subgrup](/teaching/meta-analisis/analisis-subgrup/).

## Rujukan

- Deeks JJ, Higgins JPT, Altman DG, McKenzie JE, Veroniki AA (editor). Chapter 10: Analysing data and undertaking meta-analyses. Dalam: Higgins JPT, dkk. *Cochrane Handbook for Systematic Reviews of Interventions* versi 6.5. Cochrane; 2024.
- Borenstein M, Hedges LV, Higgins JPT, Rothstein HR. *Introduction to Meta-Analysis*. Edisi 2. Wiley; 2021.
- Veroniki AA, Jackson D, Viechtbauer W, dkk. Methods to estimate the between-study variance and its uncertainty in meta-analysis. *Res Synth Methods*. 2016;7:55-79. doi:10.1002/jrsm.1164
- Veroniki AA, Jackson D, Bender R, dkk. Methods to calculate uncertainty in the estimated overall effect size from a random-effects meta-analysis. *Res Synth Methods*. 2019;10:23-43. doi:10.1002/jrsm.1319
- IntHout J, Ioannidis JPA, Rovers MM, Goeman JJ. Plea for routinely presenting prediction intervals in meta-analysis. *BMJ Open*. 2016;6:e010247. doi:10.1136/bmjopen-2015-010247
