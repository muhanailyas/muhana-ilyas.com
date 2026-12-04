---
title: "SWiM: menyintesis hasil tanpa meta-analisis, tetap sistematis dan menarik"
short_title: SWiM (Synthesis Without Meta-analysis)
description: "Studi terlalu sedikit atau terlalu beragam untuk dimeta-analisis? SWiM memberi cara yang sistematis dan transparan: ukuran efek standar, vote counting arah efek, effect direction plot, dan forest plot tanpa pooling. Contoh lengkap: latihan intensitas tinggi pada kardiomiopati hipertrofik."
level: khusus
order: 4
minutes: 35
packages: [metafor, meta, ggplot2]
keywords: [SWiM, synthesis without meta-analysis, narrative synthesis, vote counting, effect direction plot, systematic review tanpa meta-analisis]
script: 19-swim.R
datasets:
  - { label: HIT pada HCM (kontinu), file: hit_hcm_kontinu.csv }
  - { label: HIT pada HCM (biner), file: hit_hcm_biner.csv }
source: "Cantika CC, Wiradiharja MNHR, Fahreza L, Putri CI, Ahmad V, Ilyas MF, Wijayanto MA, Febrianto AP. High-intensity training on patients with hypertrophic cardiomyopathy: a systematic review. *Egypt Heart J*. 2025;77:45."
source_doi: 10.1186/s43044-025-00642-2
updated: 2026-12-03
---

## Masalahnya: "tidak bisa dimeta-analisis, jadi hanya deskriptif"

Anda sudah menyelesaikan pencarian sistematis, skrining, dan penilaian kualitas. Lalu ternyata studinya hanya empat, desainnya campuran (satu RCT, kohort, potong lintang), pembandingnya berbeda-beda, dan luarannya diukur dengan cara yang tidak sama. Meta-analisis tidak mungkin atau tidak pantas dilakukan.

Yang sering terjadi berikutnya adalah bagian Hasil berbentuk **"Studi A menemukan…, Studi B menemukan…"**. Itu ringkasan studi, bukan sintesis. Pembaca harus menyimpulkan sendiri, reviewer bertanya "lalu apa kesimpulannya?", dan review terasa kurang bernilai.

**SWiM (Synthesis Without Meta-analysis)** adalah pedoman pelaporan (Campbell dkk., *BMJ* 2020) untuk kondisi ini. SWiM bukan "meta-analisis kelas dua", melainkan cara **menyintesis hasil kuantitatif secara sistematis dan transparan tanpa menggabungkan angka menjadi satu estimasi**.

> **Analogi.** Meta-analisis seperti menghitung rata-rata nilai ujian dari beberapa kelas yang soalnya sama. Bila soal tiap kelas berbeda, rata-rata tidak bermakna. Namun wali kelas tetap bisa menyimpulkan dengan sistematis: *berapa kelas yang nilainya membaik, seberapa besar perbaikannya dalam ukuran yang setara, dan seberapa yakin kita, mengingat kualitas ujiannya.* Itulah SWiM.

## Kapan SWiM dipakai?

- Studi terlalu sedikit atau terlalu beragam secara klinis (populasi, intervensi, pembanding berbeda).
- Ukuran efek tidak dapat diseragamkan atau data varians (SD, SE, CI) tidak tersedia.
- Desain studi tidak sebanding untuk digabung.
- Sebagai pelengkap: sebagian luaran dimeta-analisis, sebagian lain disintesis dengan SWiM.

## Sembilan item SWiM

| No | Item | Yang harus dijelaskan |
|---|---|---|
| 1 | Pengelompokan studi | Bagaimana studi dikelompokkan untuk sintesis (menurut luaran, pembanding, populasi) dan alasannya |
| 2 | Metrik standar | Ukuran efek bersama yang dipakai (mis. Hedges' g, OR) dan cara konversinya |
| 3 | Metode sintesis | Metode yang dipakai, mis. ringkasan ukuran efek, kombinasi nilai p, *vote counting* berdasarkan arah efek |
| 4 | Kriteria prioritas | Hasil mana yang diutamakan (mis. desain lebih kuat, risiko bias lebih rendah, sampel lebih besar) |
| 5 | Heterogenitas | Bagaimana variasi efek antarstudi dieksplorasi |
| 6 | Kepastian bukti | Cara menilai kepastian (mis. GRADE) |
| 7 | Penyajian data | Tabel dan grafik yang dipakai (tabel terstruktur, *effect direction plot*, *harvest plot*, *albatross plot*, forest plot tanpa pooling) |
| 8 | Pelaporan hasil | Sajikan hasil sintesis per kelompok, tidak per studi |
| 9 | Keterbatasan | Keterbatasan metode sintesis yang dipilih |

## Metode sintesis yang boleh dan tidak boleh

| Metode | Status | Keterangan |
|---|---|---|
| Ringkasan ukuran efek (median, IQR, rentang dari ukuran efek standar) | Dianjurkan | Menunjukkan besar efek, bukan hanya arah |
| Kombinasi nilai p (Fisher, Stouffer) | Boleh | Menjawab "adakah bukti efek di sedikitnya satu studi?"; tidak memberi besar efek |
| *Vote counting* **berdasarkan arah efek** + uji tanda (*sign test*) | Boleh | Menghitung berapa studi yang arahnya menguntungkan, terlepas dari kemaknaan |
| *Vote counting* **berdasarkan kemaknaan statistik** ("3 bermakna, 5 tidak") | **Jangan** | Bias: studi kecil yang tidak bermakna dihitung sebagai "tidak ada efek" |

## Contoh lengkap: latihan intensitas tinggi pada HCM

Cantika dkk. (2025) meninjau efek **latihan intensitas tinggi (HIT)** pada pasien kardiomiopati hipertrofik (HCM). Empat studi dengan 2.008 pasien memenuhi kriteria, tetapi **pembandingnya berbeda-beda**:

| Studi | Desain | Perbandingan | n |
|---|---|---|---|
| MacNamara 2023 | RCT | HIT vs latihan intensitas sedang | 15 |
| Dejgaard 2018 | Potong lintang | Atlet vs non-atlet dengan HCM | 187 (121 dengan ekokardiografi) |
| Pelliccia 2020 | Kohort retrospektif | Tetap berolahraga vs berhenti | 88 |
| Lampert 2023 | Kohort | Aktivitas berat vs tidak berat | 1.660 |

Meta-analisis tidak tepat karena "HIT" dan pembandingnya berbeda konsep di setiap studi. Paper ini menghitung ukuran efek standar untuk setiap luaran dan menyajikannya dalam tabel terstruktur. Di bawah ini, kita lengkapi dengan alat SWiM lainnya.

### Item 1 dan 2. Kelompokkan, lalu seragamkan ukuran efek

Luaran dikelompokkan ke lima domain klinis: tanda vital dan kapasitas aerobik, fungsi dan struktur ventrikel kiri, obstruksi LVOT, aritmia, serta henti jantung dan kematian. Luaran kontinu diseragamkan menjadi **Hedges' g**, luaran biner menjadi **odds ratio**.

```r
library(metafor)
kon <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/hit_hcm_kontinu.csv")
bin <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/hit_hcm_biner.csv")

kon <- escalc(measure = "SMD", m1i = mean_hit, sd1i = sd_hit, n1i = n_hit,
              m2i = mean_pemb, sd2i = sd_pemb, n2i = n_pemb, data = kon)   # Hedges' g
bin <- escalc(measure = "OR", ai = kejadian_hit, n1i = n_hit, ci = kejadian_pemb,
              n2i = n_pemb, data = bin, to = "only0", drop00 = TRUE)       # log OR
```

Contoh hasil: LVEDV atlet vs non-atlet g = 0,68 (95% CI 0,30–1,06); gradien LVOT saat istirahat pada aktivitas berat g = −0,19 (−0,29 sampai −0,09). Untuk studi RCT yang sangat kecil (7 vs 8 pasien), nilai g di sini sedikit lebih kecil daripada Tabel 3 paper karena faktor koreksi Hedges untuk sampel kecil; arahnya sama.

### Item 3. Vote counting berdasarkan arah efek

Tentukan dulu, untuk setiap luaran, arah mana yang **menguntungkan** HIT secara klinis. LVEF, LVEDV, stroke volume, dan VO₂ maks yang lebih tinggi dianggap menguntungkan; tekanan darah, gradien LVOT, dan aritmia yang lebih rendah dianggap menguntungkan. Luaran yang arah klinisnya ambigu (HR maks, LVDD, *strain*) **tidak dihitung**, dan alasannya ditulis di Metode.

```r
naik_baik <- c("VO2 maks (mL/kg/menit)", "LVEF (%)", "LVEDV (mL)", "Stroke volume (mL)")
kon$arah <- ifelse(kon$luaran %in% naik_baik, sign(kon$yi), -sign(kon$yi))
kon$arah[kon$luaran %in% c("HR maks (x/menit)", "LVDD (mm)", "Global longitudinal strain (%)")] <- NA
bin$arah <- ifelse(is.na(bin$yi), NA, -sign(bin$yi))   # OR < 1 = lebih sedikit kejadian pada HIT

# uji tanda per domain: apakah proporsi yang menguntungkan berbeda dari 50%?
binom.test(x = 5, n = 6, p = 0.5)   # contoh: domain fungsi dan struktur ventrikel kiri
```

| Domain | Efek dihitung | Mendukung HIT | Proporsi (95% CI) | p uji tanda |
|---|---|---|---|---|
| Tanda vital dan kapasitas aerobik | 3 | 3 | 1,00 (0,29–1,00) | 0,25 |
| Fungsi dan struktur ventrikel kiri | 6 | 5 | 0,83 (0,36–1,00) | 0,22 |
| Obstruksi LVOT | 5 | 2 | 0,40 (0,05–0,85) | 1,00 |
| Aritmia | 13 | 7 | 0,54 (0,25–0,81) | 1,00 |
| Henti jantung dan kematian | 3 | 2 | 0,67 (0,09–0,99) | 1,00 |

### Item 7. Effect direction plot

```r
# kode lengkap di skrip 19-swim.R (ggplot2)
```

<figure><img src="/uploads/images/metainclusa/gambar-19-effect-direction.webp" alt="Effect direction plot latihan intensitas tinggi pada HCM" width="1400" height="840" loading="lazy" decoding="async" /><figcaption>Effect direction plot: ▲ sebagian besar efek dalam domain mendukung HIT, ▼ mendukung pembanding, = campuran. Setiap sel adalah satu studi dalam satu domain.</figcaption></figure>

Satu gambar ini merangkum empat studi dan lima domain sekaligus, jauh lebih mudah dibaca daripada dua tabel panjang.

### Item 7. Forest plot tanpa estimasi gabungan

Menampilkan ukuran efek setiap studi pada skala yang sama **tanpa diamond** sah dalam SWiM: pembaca melihat besar dan ketidakpastian efek, tanpa klaim gabungan yang tidak pantas.

```r
library(meta)
# kon$domain_en dan kon$luaran_en: nama domain/luaran berbahasa Inggris (lihat skrip 19-swim.R)
fk <- metagen(TE = yi, seTE = sqrt(vi), studlab = paste0(studi, ": ", luaran_en), data = kon,
              sm = "SMD", subgroup = domain_en, common = FALSE, random = FALSE,
              overall = FALSE, overall.hetstat = FALSE, hetstat = FALSE, test.subgroup = FALSE)
forest(fk, leftcols = "studlab", leftlabs = "Study: outcome", rightcols = c("effect", "ci"),
       smlab = "Hedges' g", label.left = "Favours comparator", label.right = "Favours HIT*",
       print.subgroup.name = FALSE, filename = "forest-tanpa-pooling.png", width = 10)
```

<figure><img src="/uploads/images/metainclusa/gambar-19-forest-tanpa-pooling.webp" alt="Forest plot Hedges g tanpa pooling" width="1400" height="854" loading="lazy" decoding="async" /><figcaption>Forest plot tanpa pooling, dikelompokkan per domain. Untuk luaran yang "turun = baik" (gradien LVOT), nilai negatif berarti mendukung HIT; jelaskan di keterangan gambar.</figcaption></figure>

### Item 4–6, 8 dan 9. Prioritas, heterogenitas, kepastian, hasil, keterbatasan

- **Prioritas:** satu-satunya RCT (MacNamara 2023) memberi bukti kausal tetapi sangat kecil; kohort Lampert 2023 (n = 1.660) memberi presisi tertinggi untuk luaran keamanan.
- **Heterogenitas:** dieksplorasi secara deskriptif menurut jenis pembanding (HIT vs latihan sedang, atlet vs non-atlet, aktivitas berat vs tidak).
- **Kepastian bukti:** tiga dari empat studi berkualitas lemah menurut EPHPP (lihat [traffic light EPHPP](/teaching/meta-analisis/risiko-bias-prisma/)); dengan GRADE, kepastian kemungkinan **rendah hingga sangat rendah** karena risiko bias dan ketidaktepatan.
- **Hasil, disintesis per domain**, bukan per studi (contoh kalimat di bawah).
- **Keterbatasan:** vote counting tidak memperhitungkan besar efek dan presisi; definisi HIT berbeda antarstudi; jumlah studi sedikit.

## Contoh kalimat Hasil berbasis SWiM

*"Across five outcome domains, effect directions generally favoured high-intensity training or were balanced. In the left ventricular structure and function domain, five of six effect estimates favoured HIT (sign test p = 0.22), with the largest effects for LVEDV (Hedges' g 0.68, 95% CI 0.30 to 1.06) and stroke volume (g 0.59, 0.21 to 0.97) in athletes. For safety outcomes, 7 of 13 arrhythmia estimates favoured HIT and all odds ratios had confidence intervals including the null, indicating no consistent signal of harm. Certainty of evidence was low to very low owing to risk of bias and imprecision."*

*"Pada lima domain luaran, arah efek umumnya mendukung latihan intensitas tinggi atau seimbang. Pada domain struktur dan fungsi ventrikel kiri, lima dari enam estimasi mendukung HIT (uji tanda p = 0,22). Untuk keamanan, 7 dari 13 estimasi aritmia mendukung HIT dan seluruh OR memiliki IK yang mencakup nilai nol, sehingga tidak ada sinyal bahaya yang konsisten."*

## Mengapa SWiM membuat review lebih menarik

1. **Memberi jawaban**, bukan katalog studi: pembaca langsung tahu arah dan besar bukti per domain.
2. **Visual**: effect direction plot dan forest tanpa pooling mudah dibaca dan disukai editor.
3. **Transparan dan dapat direplikasi**: metode sintesis ditulis sebelumnya, seperti meta-analisis.
4. **Diakui**: SWiM dirujuk oleh Cochrane Handbook (bab 12) dan diminta oleh banyak jurnal untuk review tanpa meta-analisis.

Alat SWiM lain yang layak dicoba: **albatross plot** (nilai p dan ukuran sampel, mis. pada analisis kekambuhan dalam Irnizarifka dkk. 2025), **harvest plot**, dan kombinasi nilai p (paket R `metap` atau `poolr`).

## Rujukan

- Campbell M, McKenzie JE, Sowden A, dkk. Synthesis without meta-analysis (SWiM) in systematic reviews: reporting guideline. *BMJ*. 2020;368:l6890. doi:10.1136/bmj.l6890
- McKenzie JE, Brennan SE. Chapter 12: Synthesizing and presenting findings using other methods. Dalam: Higgins JPT, dkk. *Cochrane Handbook for Systematic Reviews of Interventions* versi 6.5. Cochrane; 2024.
- Thomson HJ, Thomas S. The effect direction plot: visual display of non-standardised effects across multiple outcome domains. *Res Synth Methods*. 2013;4:95-101.
- Harrison S, Jones HE, Martin RM, Lewis SJ, Higgins JPT. The albatross plot: a novel graphical tool for presenting results of diversely reported studies in a systematic review. *Res Synth Methods*. 2017;8:281-9.
- Irnizarifka, Tristan CD, Wijayanto MA, dkk. Zero-fluoroscopy versus fluoroscopy-guided catheter ablation in ventricular arrhythmia: a systematic review and meta-analysis. *Narra J*. 2025;5(2):e2094. doi:10.52225/narraj.v5i2.2094
