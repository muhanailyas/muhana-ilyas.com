---
title: Dasar R dalam 30 menit untuk tenaga kesehatan
short_title: Dasar R dalam 30 menit
description: Objek, vektor, data frame, membaca file Excel/CSV (termasuk format desimal koma Indonesia), memilih data, dan membaca pesan error. Cukup untuk mengikuti semua tutorial meta-analisis.
level: dasar
order: 2
minutes: 30
packages: [readxl]
keywords: [belajar R, R untuk dokter, membaca data Excel di R, read.csv2]
script: 01-dasar-r.R
datasets:
  - { label: prevalensi RVD (CSV), file: prevalensi_rvd_ppcm.csv }
updated: 2026-12-03
---

Anda tidak perlu menguasai pemrograman untuk melakukan meta-analisis di R. Cukup kuasai lima hal: **objek, vektor, data frame, membaca data, dan membaca pesan error.** Jalankan setiap blok kode di bawah di RStudio dan lihat hasilnya.

## R sebagai kalkulator

```r
2 + 3
sqrt(64)      # akar kuadrat -> 8
log(2.5)      # logaritma natural (ln) -> 0.916
exp(0.92)     # kebalikan ln -> 2.51
```

Tanda `#` membuat **komentar**: teks setelahnya tidak dijalankan. Biasakan menulis komentar untuk diri Anda di masa depan (dan untuk reviewer).

> **Penting:** R memakai **titik** sebagai desimal (`2.5`), bukan koma. Koma dipakai untuk memisahkan argumen fungsi.

## Objek: memberi nama pada angka

```r
n  <- 40
se <- 1.8
sd <- se * sqrt(n)   # SD dari SE
sd
```

Tanda `<-` dibaca "diisi dengan". Setelah dijalankan, `n`, `se`, dan `sd` muncul di panel **Environment**. Nama objek peka huruf besar-kecil: `SD` dan `sd` adalah dua objek berbeda.

## Vektor: beberapa angka sekaligus

```r
kejadian <- c(32, 30, 12)
total    <- c(55, 55, 34)
kejadian / total     # proporsi setiap studi: 0.58 0.55 0.35
```

Fungsi `c()` ("combine") menggabungkan nilai menjadi satu vektor. Operasi pada vektor berlaku untuk setiap elemennya sekaligus. Inilah alasan R efisien untuk data per studi.

## Data frame: tabel seperti di Excel

```r
dat <- data.frame(studi = c("Amos 2006", "Karaye 2011", "Haghikia 2015"),
                  kejadian = kejadian, total = total)
dat$proporsi <- dat$kejadian / dat$total   # menambah kolom baru
dat
nrow(dat)     # jumlah baris (studi)
names(dat)    # nama kolom
```

Tanda `$` memanggil satu kolom: `dat$kejadian` berarti "kolom kejadian dari tabel dat".

## Membaca data

Ada empat cara yang paling sering dipakai. Pilih salah satu.

```r
# (a) langsung dari internet: semua dataset MetaInclusa bisa dibaca seperti ini
rvd <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")

# (b) dari komputer Anda: jendela pemilih file akan terbuka
rvd <- read.csv(file.choose())

# (c) CSV dari Excel berbahasa Indonesia (desimal koma, pemisah titik koma)
rvd <- read.csv2(file.choose())

# (d) langsung dari file Excel .xlsx
library(readxl)
rvd <- read_excel(file.choose(), sheet = 1)
```

> **Jebakan khas Indonesia.** Excel dengan pengaturan wilayah Indonesia menyimpan CSV dengan desimal koma (`0,58`) dan pemisah titik koma (`;`). Bila dibaca dengan `read.csv()`, semua angka menjadi teks atau satu kolom saja. Solusinya: pakai `read.csv2()`, atau simpan dari Excel sebagai `.xlsx` lalu baca dengan `read_excel()`.

Setelah membaca data, **selalu periksa** isinya:

```r
head(rvd)          # 6 baris pertama
str(rvd)           # tipe tiap kolom: num = angka, chr = teks
summary(rvd$total) # ringkasan satu kolom
```

Bila kolom yang seharusnya angka tertulis `chr`, ada sel berisi teks (misalnya "n/a", spasi, atau desimal koma). Perbaiki di Excel atau ganti dengan `NA`.

## Memilih sebagian data

```r
rvd[rvd$negara == "Indonesia", ]   # baris dengan negara Indonesia
subset(rvd, tahun >= 2020)           # studi sejak 2020
```

Ini berguna untuk analisis subgrup manual atau analisis sensitivitas (misalnya hanya studi berisiko bias rendah).

## Membaca pesan error

R berhenti dan menulis pesan berwarna merah bila ada yang salah. Tiga pesan paling umum:

| Pesan | Penyebab umum |
|---|---|
| `object 'dat' not found` | Objek belum dibuat (baris pembuatnya belum dijalankan) atau salah ketik nama |
| `could not find function "metaprop"` | Lupa `library(meta)` |
| `unexpected symbol` / `unexpected ','` | Tanda kurung atau tanda kutip tidak berpasangan, atau desimal ditulis dengan koma |

Pesan **Warning** (peringatan) tidak menghentikan analisis, tetapi tetap perlu dibaca. Contoh: `1 study with NAs omitted` berarti satu studi dikeluarkan karena datanya kosong.

## Pintasan keyboard yang menghemat waktu

| Aksi | Windows | Mac |
|---|---|---|
| Jalankan baris/pilihan | `Ctrl + Enter` | `Cmd + Enter` |
| Jalankan seluruh skrip | `Ctrl + Shift + Enter` | `Cmd + Shift + Enter` |
| Simpan skrip | `Ctrl + S` | `Cmd + S` |
| Jadikan komentar | `Ctrl + Shift + C` | `Cmd + Shift + C` |
| Menghapus konsol | `Ctrl + L` | `Ctrl + L` |

## Label gambar bahasa Indonesia

Paket `meta` menulis label gambar dalam bahasa Inggris ("Study", "Random effects model", "Heterogeneity"). Untuk naskah jurnal internasional, inilah yang dibutuhkan, sehingga gambar dari `forest(m)` bisa langsung dipakai. Untuk skripsi, tesis, poster, atau presentasi berbahasa Indonesia, MetaInclusa menyediakan fungsi kecil `forest_id()`:

```r
source("https://muhana-ilyas.com/uploads/files/metainclusa/r/label-indonesia.R")
forest(m)                                              # label bahasa Inggris: untuk jurnal
forest_id(m)                                           # label bahasa Indonesia
forest_id(m, filename = "forest-id.png", width = 10)   # simpan gambar
```

`forest_id()` menerima semua argumen `forest()` (misalnya `xlab`, `label.left`, `pscale`) dan hanya mengganti teks: angka, bobot, dan interval tetap sama persis. Untuk funnel plot, bubble plot, dan grafik lain, cukup ganti teks `xlab` dan `ylab`. Setiap gambar di tutorial MetaInclusa tersedia dalam dua versi: klik **English (untuk jurnal)** atau **Indonesia** di atas gambar. Forest Plot Generator juga memiliki pilihan *Bahasa label gambar*.

> Tidak ingin memuat kode dari internet? Unduh [`label-indonesia.R`](/uploads/files/metainclusa/r/label-indonesia.R) (juga ada di paket ZIP skrip), simpan di folder kerja, lalu jalankan `source("label-indonesia.R")`.

## Mencari bantuan

Ketik `?metaprop` (setelah `library(meta)`) untuk membuka halaman bantuan fungsi. Bagian paling berguna adalah **Examples** di bagian bawah. Vignette paket `meta` juga sangat baik: `vignette("meta-workflow")`.

## Rujukan

- Wickham H, Çetinkaya-Rundel M, Grolemund G. *R for Data Science*. Edisi 2. O'Reilly; 2023. <https://r4ds.hadley.nz>
- Harrer M, Cuijpers P, Furukawa TA, Ebert DD. *Doing Meta-Analysis with R: A Hands-On Guide*. Chapman & Hall/CRC; 2021. <https://doing-meta.guide>
