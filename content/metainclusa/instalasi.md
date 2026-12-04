---
title: Instalasi R dan RStudio, langkah demi langkah
short_title: Instalasi R dan RStudio
description: Memasang R dan RStudio di Windows atau Mac, membuat project pertama, dan memasang paket meta-analisis. Lengkap dengan solusi error yang paling sering muncul.
level: dasar
order: 1
minutes: 25
packages: [meta, metafor, netmeta, readxl, robvis, estmeansd]
keywords: [instal R, install RStudio, cara install R di Windows, R untuk pemula]
script: 00-cek-instalasi.R
updated: 2026-12-03
---

Anda akan memasang dua program: **R** (mesin hitung) lalu **RStudio** (jendela kerja). Urutannya penting: R dulu, baru RStudio. Keduanya gratis. Siapkan koneksi internet dan ruang kosong sekitar 2 GB.

> **Tidak bisa memasang program di laptop kantor?** Lewati ke bagian [Alternatif tanpa instalasi](#alternatif-tanpa-instalasi-posit-cloud).

## Langkah 1. Pasang R

### Windows 10 atau 11

1. Buka <https://cran.r-project.org>.
2. Klik **Download R for Windows**, lalu klik **base**.
3. Klik tautan besar **Download R-4.6.2 for Windows** (angka versi mungkin lebih baru; pilih yang tertera).
4. Buka file `R-4.6.2-win.exe` yang terunduh. Bila muncul pertanyaan *"Do you want to allow this app to make changes"*, klik **Yes**.
5. Pilih bahasa **English** (pesan error berbahasa Inggris lebih mudah dicari solusinya di internet), lalu klik **Next** terus dengan pilihan bawaan sampai **Finish**.

### macOS

1. Cek jenis prosesor Mac Anda: menu Apple (pojok kiri atas) → **About This Mac**. Bila tertulis *Chip: Apple M1/M2/M3/M4*, Anda memakai Apple Silicon. Bila tertulis *Processor: Intel*, Anda memakai Intel.
2. Buka <https://cran.r-project.org/bin/macosx/>.
3. Unduh **R-4.6.2-arm64.pkg** untuk Apple Silicon, atau **R-4.6.2-x86_64.pkg** untuk Intel. Memilih versi yang salah adalah penyebab error paling umum di Mac.
4. Buka file `.pkg`, klik **Continue** dan **Install**, masukkan kata sandi Mac bila diminta.

## Langkah 2. Pasang RStudio Desktop

1. Buka <https://posit.co/download/rstudio-desktop/>.
2. Lewati langkah "1: Install R" (sudah dilakukan). Klik tombol **Download RStudio Desktop for Windows** (atau *for macOS*). Situs biasanya mendeteksi sistem operasi Anda otomatis.
3. Windows: buka file `.exe`, klik **Next** sampai selesai. Mac: buka file `.dmg`, lalu **seret ikon RStudio ke folder Applications**.
4. Buka **RStudio** (bukan R). Mulai sekarang Anda cukup membuka RStudio saja; RStudio akan menjalankan R di belakang layar.

## Langkah 3. Mengenal empat panel RStudio

Saat RStudio terbuka Anda melihat beberapa panel:

| Panel | Letak bawaan | Fungsi |
|---|---|---|
| **Source** (editor skrip) | kiri atas | Tempat menulis dan menyimpan skrip `.R`. Muncul setelah **File → New File → R Script**. |
| **Console** | kiri bawah | Tempat R menjalankan perintah dan menampilkan hasil. |
| **Environment** | kanan atas | Daftar data dan objek yang sedang tersimpan di memori. |
| **Files / Plots / Packages / Help** | kanan bawah | Berkas di folder kerja, grafik, daftar paket, dan halaman bantuan. |

Kebiasaan terpenting: **tulis perintah di Source, bukan langsung di Console.** Pilih baris lalu tekan `Ctrl + Enter` (Windows) atau `Cmd + Enter` (Mac) untuk menjalankannya. Skrip dapat disimpan, diperbaiki, dan dijalankan ulang kapan saja.

## Langkah 4. Buat project untuk setiap review

Project menyimpan semua file sebuah review (data, skrip, gambar) dalam satu folder, sehingga R selalu tahu di mana mencari data. Anda tidak perlu lagi mengetik alamat folder yang panjang.

1. **File → New Project → New Directory → New Project**.
2. Isi nama folder, misalnya `meta-analisis-ppcm`, dan pilih lokasinya (misalnya folder Documents).
3. Klik **Create Project**. Simpan file data Excel/CSV Anda di folder ini.

Lain kali, buka review tersebut dengan mengklik file `meta-analisis-ppcm.Rproj` di folder itu.

## Langkah 5. Pasang paket meta-analisis

Buat skrip baru (**File → New File → R Script**), salin kode berikut, lalu jalankan baris demi baris. Pemasangan paket cukup **sekali per komputer**; `library()` dijalankan **setiap kali** Anda membuka RStudio.

```r
# Pasang paket (sekali saja, butuh internet; bisa beberapa menit)
install.packages(c("meta", "metafor", "netmeta", "readxl", "robvis", "estmeansd"))

# Buka paket (setiap sesi)
library(meta)
library(metafor)

# Catat versi untuk bagian Metode naskah
R.version.string
packageVersion("meta")
```

Bila muncul pertanyaan *"Do you want to install from sources the packages which need compilation? (Yes/no/cancel)"*, ketik `no` lalu Enter. Versi siap pakai (binary) sudah cukup.

## Langkah 6. Tes kecil

```r
m <- metaprop(event = c(12, 30, 8), n = c(40, 110, 25),
              studlab = c("Studi A", "Studi B", "Studi C"))
m
forest(m)
```

Bila konsol menampilkan hasil dan panel **Plots** menampilkan forest plot, instalasi Anda berhasil. Selamat! Skrip lengkap langkah ini tersedia di tombol **Unduh skrip R** di atas.

## Bila muncul error

| Pesan | Artinya | Solusi |
|---|---|---|
| `there is no package called 'meta'` | Paket belum terpasang | Jalankan `install.packages("meta")` |
| `could not find function "metaprop"` | Paket belum dibuka | Jalankan `library(meta)` |
| `unable to access index for repository` / `cannot open URL` | Internet atau proxy kampus memblokir | Ganti jaringan (mis. hotspot), atau **Tools → Global Options → Packages → Primary CRAN repository → Global (CDN)** |
| `package 'meta' is not available for this version of R` | Versi R terlalu lama | Pasang R terbaru (ulangi Langkah 1), lalu pasang ulang paket |
| Mac: *"R.app is damaged"* atau RStudio tidak bisa membuka R | Versi R tidak sesuai prosesor | Hapus R, pasang versi `arm64` (Apple Silicon) atau `x86_64` (Intel) yang benar |
| Windows: paket gagal dipasang ke folder OneDrive atau nama pengguna berspasi/aksen | Jalur folder bermasalah | Jalankan RStudio sebagai administrator sekali, atau pasang ulang R dengan pilihan bawaan |

Tip: salin pesan error persis apa adanya ke mesin pencari. Hampir semua error pemula sudah pernah ditanyakan dan dijawab di internet.

## Alternatif tanpa instalasi: Posit Cloud

Bila laptop Anda tidak mengizinkan instalasi program, buka <https://posit.cloud>, daftar dengan akun Google, lalu buat **New RStudio Project**. Tampilannya sama dengan RStudio di laptop. Paket gratisnya memiliki batas jam pemakaian per bulan, cukup untuk belajar dan analisis skala kecil. Untuk hitungan cepat tanpa R sama sekali, gunakan [Forest Plot Generator](/teaching/meta-analisis/forest-plot/) di situs ini.

## Rujukan

- R Core Team. *R: A language and environment for statistical computing*. R Foundation for Statistical Computing; 2026. <https://www.R-project.org>
- Posit. *RStudio Desktop*. <https://posit.co/download/rstudio-desktop/>
- Balduzzi S, Rücker G, Schwarzer G. How to perform a meta-analysis with R: a practical tutorial. *Evid Based Ment Health*. 2019;22:153-60. doi:10.1136/ebmental-2019-300117
