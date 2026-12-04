---
title: "Network meta-analysis dasar dengan netmeta"
short_title: Network meta-analysis
description: Membandingkan banyak intervensi sekaligus dengan menggabungkan bukti langsung dan tidak langsung. Grafik jaringan, forest plot vs pembanding, tabel liga, P-score, dan uji inkonsistensi.
level: khusus
order: 1
minutes: 35
packages: [netmeta]
keywords: [network meta-analysis R, netmeta tutorial, league table, SUCRA P-score, NMA bahasa Indonesia]
script: 15-network-meta-analysis.R
updated: 2026-12-03
---

Meta-analisis biasa membandingkan **dua** intervensi. Dalam praktik, klinisi ingin tahu: *dari obat A, B, C, dan D, mana yang terbaik?* Padahal tidak ada uji klinis yang membandingkan semuanya. **Network meta-analysis (NMA)** menggabungkan perbandingan langsung (A vs C dari uji head-to-head) dengan perbandingan tidak langsung (A vs B dan B vs C memberi informasi tentang A vs C).

## Asumsi kunci: transitivitas

Bukti tidak langsung hanya sah bila studi-studi dalam jaringan **cukup mirip** dalam hal yang memengaruhi efek (populasi, dosis, definisi luaran, tahun). Ini disebut **transitivitas**, dan secara statistik dicek sebagai **konsistensi** (bukti langsung dan tidak langsung sejalan). Periksa transitivitas dengan membandingkan karakteristik studi antarperbandingan sebelum menjalankan NMA.

## Data contoh

Paper sumber data di situs ini belum ada yang berupa NMA, sehingga contoh memakai dataset klasik bawaan `netmeta`: **berhenti merokok** (24 studi, 4 intervensi: A = tanpa intervensi, B = self-help, C = konseling individu, D = konseling kelompok; Hasselblad 1998). Dua studi memiliki tiga lengan.

```r
library(netmeta)
data(smokingcessation)
head(smokingcessation)
```

## Langkah 1. Ubah ke format perbandingan berpasangan

```r
p <- pairwise(treat = list(treat1, treat2, treat3),
              event = list(event1, event2, event3),
              n = list(n1, n2, n3),
              data = smokingcessation, sm = "OR")
```

`pairwise()` mengubah data "satu baris per studi, kolom per lengan" menjadi semua perbandingan berpasangan, termasuk menangani studi multi-lengan dengan benar.

## Langkah 2. Jalankan NMA

```r
nma <- netmeta(p, common = FALSE, reference.group = "A",
               small.values = "undesirable")   # OR > 1 = lebih banyak yang berhenti merokok
summary(nma)
```

```text
Treatment estimate (sm = 'OR', comparison: other treatments vs 'A'):
      OR           95%-CI    z p-value
B 1.5162 [0.7370; 3.1196] 1.13  0.2582
C 2.0822 [1.3557; 3.1979] 3.35  0.0008
D 2.4653 [1.1003; 5.5234] 2.19  0.0284

tau^2 = 0.5989; tau = 0.7739; I^2 = 88.6% [84.4%; 91.7%]
```

Dibanding tanpa intervensi, konseling individu (OR 2,08) dan konseling kelompok (OR 2,47) meningkatkan peluang berhenti merokok secara bermakna; self-help belum terbukti.

## Langkah 3. Grafik jaringan

```r
netgraph(nma, labels = c("No contact", "Self-help", "Individual\ncounselling", "Group\ncounselling"),
         number.of.studies = TRUE, plastic = FALSE, thickness = "number.of.studies",
         points = TRUE, cex.points = 3, col = "#032f3c")
```

<figure><img src="/uploads/images/metainclusa/gambar-15-jaringan.webp" alt="Grafik jaringan empat intervensi berhenti merokok" width="1400" height="1318" loading="lazy" decoding="async" /><figcaption>Setiap titik adalah intervensi; garis menunjukkan ada perbandingan langsung, dengan ketebalan dan angka = jumlah studi.</figcaption></figure>

## Langkah 4. Forest plot, tabel liga, dan peringkat

```r
forest(nma, sortvar = TE, labels = c("No contact", "Self-help", "Individual counselling",
                                    "Group counselling"),
       smlab = "Odds ratio vs no contact\n(random effects model)", details = FALSE)
netleague(nma, digits = 2, bracket = "(", separator = " to ")
netrank(nma)
```

<figure><img src="/uploads/images/metainclusa/gambar-15-forest-nma.webp" alt="Forest plot NMA terhadap tanpa intervensi" width="1400" height="663" loading="lazy" decoding="async" /><figcaption>Semua intervensi dibanding pembanding (A).</figcaption></figure>

```text
  P-score
D  0.8376
C  0.7103
B  0.4042
A  0.0479
```

**P-score** (setara SUCRA) adalah kepastian rata-rata bahwa satu intervensi lebih baik daripada intervensi lain: 1 = pasti terbaik, 0 = pasti terburuk. Konseling kelompok berperingkat tertinggi (0,84), tetapi **peringkat bukan bukti klinis yang berdiri sendiri**: CI D vs C masih lebar (OR 1,18). Selalu sajikan peringkat bersama besar efek dan kepastian bukti.

**Tabel liga** (*league table*) menampilkan semua perbandingan berpasangan dalam satu matriks; inilah tabel utama di banyak publikasi NMA.

## Langkah 5. Cek inkonsistensi

```r
decomp.design(nma)   # global: design-by-treatment
netsplit(nma)        # lokal: bukti langsung vs tidak langsung tiap perbandingan
```

```text
                     Q df  p-value
Between designs  15.22  7   0.0333

 comparison  k prop    nma direct indir.    RoR     z p-value
        C:A 15 0.90 2.0822 2.1032 1.9040 1.1047  0.14  0.8910
        C:D  4 0.74 0.8446 1.0832 0.4083 2.6525  1.09  0.2764
```

Uji global *between designs* p = 0,03 memberi sinyal inkonsistensi, tetapi node-splitting tidak menemukan perbandingan spesifik yang bermakna (semua p > 0,27). Laporkan keduanya dan diskusikan kemungkinan penyebab (misalnya perbedaan intensitas konseling antarstudi). Heterogenitas yang sangat tinggi (I² 89%) juga perlu dibahas.

## Langkah lanjutan

- Penilaian kepastian bukti NMA dengan **CINeMA** (<https://cinema.ispm.unibe.ch>).
- NMA Bayesian dengan paket `gemtc` atau `multinma`.
- Pelaporan sesuai **PRISMA-NMA**.
- Coba [alat NMA berbasis browser (beta)](/teaching/meta-analisis/network-plot/) untuk jaringan dengan studi dua lengan.

> Versi: kode diuji dengan `netmeta` 2.9-0. Fungsi yang dipakai (`pairwise`, `netmeta`, `netgraph`, `netleague`, `netrank`, `netsplit`, `decomp.design`) sama di `netmeta` 3.x; tampilan output dapat sedikit berbeda.

## Rujukan

- Rücker G, Schwarzer G. Ranking treatments in frequentist network meta-analysis works without resampling methods. *BMC Med Res Methodol*. 2015;15:58.
- Hasselblad V. Meta-analysis of multitreatment studies. *Med Decis Making*. 1998;18:37-43.
- Balduzzi S, Rücker G, Nikolakopoulou A, dkk. netmeta: an R package for network meta-analysis using frequentist methods. *J Stat Softw*. 2023;106(2):1-40.
- Hutton B, Salanti G, Caldwell DM, dkk. The PRISMA extension statement for reporting of systematic reviews incorporating network meta-analyses of health care interventions. *Ann Intern Med*. 2015;162:777-84.
- Nikolakopoulou A, Higgins JPT, Papakonstantinou T, dkk. CINeMA: an approach for assessing confidence in the results of a network meta-analysis. *PLoS Med*. 2020;17:e1003082.
