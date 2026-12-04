# =====================================================================
# MetaInclusa | 03. Single-arm + leave-one-out (analisis sensitivitas)
# https://muhana-ilyas.com/teaching/meta-analisis/single-arm-leave-one-out/
# Data : Wijayanto MA, dkk. Open Heart. 2025;12:e003253 (Gambar 2A; Suplemen Gambar 1)
# Diuji: meta 9.0-0
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
m <- metaprop(event = kejadian, n = total, studlab = studi, data = dat,
              sm = "PRAW", method.tau = "PM", common = FALSE, prediction = TRUE)

# 1. Leave-one-out: ulangi meta-analisis 14 kali, setiap kali tanpa satu studi
loo <- metainf(update(m, prediction = FALSE), pooled = "random")
loo

# 2. Forest plot leave-one-out
forest(loo)
forest(loo, filename = "gambar-03-leave-one-out.png", width = 10)

# 3. Ambil angka penting ke tabel agar mudah dibaca
tab <- data.frame(studi_dikeluarkan = loo$studlab,
                  prevalensi = round(loo$TE, 3),
                  bawah = round(loo$lower, 3), atas = round(loo$upper, 3),
                  I2 = round(100 * loo$I2, 1))
tab
# rentang estimasi saat satu studi dikeluarkan:
range(tab$prevalensi)

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
# Gambar di atas berlabel bahasa Inggris (bawaan paket meta): siap untuk naskah jurnal.
# forest_id() menggambar ulang dengan label bahasa Indonesia (lihat label-indonesia.R).
source("https://muhana-ilyas.com/uploads/files/metainclusa/r/label-indonesia.R")
forest_id(loo, filename = "gambar-03-leave-one-out-id.png", width = 10)
