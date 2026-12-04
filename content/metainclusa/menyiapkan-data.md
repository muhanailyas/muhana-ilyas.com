---
title: Menyiapkan tabel ekstraksi data agar siap dianalisis
short_title: Menyiapkan data
description: Format tabel Excel yang benar untuk setiap jenis meta-analisis, template yang bisa diunduh, cara mencatat konversi, dan kesalahan ekstraksi yang paling sering membuat analisis gagal.
level: dasar
order: 3
minutes: 20
keywords: [ekstraksi data meta-analisis, template Excel meta-analisis, data extraction form]
datasets:
  - { label: template proporsi, file: template_proporsi.csv }
  - { label: template biner, file: template_biner.csv }
  - { label: template kontinu, file: template_kontinu.csv }
  - { label: template HR/OR + CI, file: template_generik.csv }
updated: 2026-12-03
---

Sebagian besar masalah meta-analisis bukan di R, melainkan di tabel ekstraksi. Tabel yang rapi membuat analisis tinggal menyalin kode.

## Prinsip "satu baris = satu studi"

Untuk setiap luaran, buat satu tabel (satu *sheet* Excel) dengan aturan:

1. **Satu baris = satu studi** (atau satu perbandingan bila studi multi-lengan).
2. **Satu kolom = satu variabel**, dengan nama pendek tanpa spasi: `studi`, `kejadian_1`, `n_1`.
3. **Baris pertama = nama kolom**; data mulai baris kedua. Jangan ada judul, sel gabungan (*merge*), atau baris kosong di atasnya.
4. **Isi angka saja** di kolom angka. Satuan ditulis di nama kolom atau catatan, bukan di sel (`45`, bukan `45 mL`).
5. Data hilang ditulis `NA` atau dibiarkan kosong, bukan `-`, `n/a`, atau `?`.
6. Kolom `studi` berformat **Penulis Tahun** (mis. `Karaye 2016`). Bila ada dua studi penulis sama di tahun sama, tambahkan huruf: `Johnston 1998a`, `Johnston 1998b`.

## Kolom untuk setiap jenis analisis

| Jenis analisis | Kolom wajib | Template |
|---|---|---|
| Single-arm proporsi (prevalensi) | `studi`, `kejadian`, `total` | `template_proporsi.csv` |
| Single-arm rerata | `studi`, `mean`, `sd`, `n` | (lihat tutorial rerata) |
| Dua kelompok, biner | `studi`, `kejadian_1`, `n_1`, `kejadian_2`, `n_2` | `template_biner.csv` |
| Dua kelompok, kontinu | `studi`, `mean_1`, `sd_1`, `n_1`, `mean_2`, `sd_2`, `n_2` | `template_kontinu.csv` |
| HR/OR/RR yang sudah dihitung artikel | `studi`, `estimasi`, `batas_bawah`, `batas_atas` | `template_generik.csv` |

Tambahkan kolom opsional bila diperlukan: `tahun` (untuk meta-analisis kumulatif), `subgrup` (mis. desain atau negara), dan kovariat angka untuk meta-regresi (mis. `usia`, `dosis`). Template dapat diunduh dari tombol di atas dan langsung dibuka di Excel.

> Kelompok 1 selalu **intervensi/terpapar** dan kelompok 2 **kontrol/tidak terpapar**, konsisten di semua studi. Bila tertukar pada satu studi, arah efeknya ikut terbalik.

## Catat asal setiap angka

Tambahkan kolom catatan, misalnya `sumber` (*"Tabel 2, hlm. 5"*) dan `konversi` (*"SD dari SE: SE × √n"*, *"rerata dari median, Luo 2018"*). Catatan ini:

- mempercepat pengecekan ulang oleh ekstraktor kedua,
- menjawab pertanyaan reviewer dengan cepat,
- memungkinkan analisis sensitivitas tanpa studi yang angkanya hasil konversi.

Gunakan [kalkulator konversi](/teaching/meta-analisis/kalkulator/) untuk SE, CI, nilai p, median/IQR, dan satuan laboratorium.

## Ekstraksi ganda

Pedoman PRISMA 2020 dan Cochrane menganjurkan ekstraksi oleh dua orang secara independen. Simpan dua sheet (`ekstraktor_A`, `ekstraktor_B`), bandingkan, lalu sepakati sheet final. Laporkan proses ini di bagian Metode.

## Menyimpan untuk R

Pilihan termudah: simpan sebagai **.xlsx** dan baca dengan `readxl::read_excel()`. Bila menyimpan CSV dari Excel berbahasa Indonesia, gunakan `read.csv2()` (desimal koma, pemisah titik koma). Bila ragu, lihat bagian *Membaca data* di [Dasar R dalam 30 menit](/teaching/meta-analisis/dasar-r/).

```r
library(readxl)
dat <- read_excel("ekstraksi_review_saya.xlsx", sheet = "mortalitas")
str(dat)   # pastikan kolom angka bertipe num, bukan chr
```

## Kesalahan ekstraksi yang paling sering

| Kesalahan | Akibat | Pencegahan |
|---|---|---|
| SE dimasukkan ke kolom SD | Studi tampak jauh lebih presisi, bobotnya membengkak | Cek: SD biasanya jauh lebih besar dari SE; SE × √n = SD |
| Persentase dimasukkan sebagai jumlah kejadian | Kejadian 45 dari 30 pasien | Hitung jumlah: % × n / 100, dibulatkan |
| Kelompok intervensi dan kontrol tertukar | Arah efek terbalik | Konsisten: kolom `_1` selalu intervensi |
| Satu kelompok kontrol dipakai dua kali (studi multi-lengan) | *Unit-of-analysis error*, pasien kontrol terhitung ganda | Gabungkan lengan intervensi (kalkulator *gabung kelompok*) atau bagi kontrol |
| n yang dipakai adalah n acak, bukan n yang dianalisis | Bias bila ada drop-out | Ambil n yang dianalisis untuk luaran tersebut, catat pilihan Anda |
| Satuan berbeda antarstudi (mg/dL vs mmol/L) | Selisih rerata tidak sebanding | Samakan satuan sebelum analisis, atau pakai SMD |

## Rujukan

- Li T, Higgins JPT, Deeks JJ (editor). Chapter 5: Collecting data. Dalam: Higgins JPT, dkk. *Cochrane Handbook for Systematic Reviews of Interventions* versi 6.5. Cochrane; 2024. <https://training.cochrane.org/handbook>
- Page MJ, McKenzie JE, Bossuyt PM, dkk. The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. *BMJ*. 2021;372:n71. doi:10.1136/bmj.n71
