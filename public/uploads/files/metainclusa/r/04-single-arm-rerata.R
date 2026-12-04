# =====================================================================
# MetaInclusa | 04. Single-arm: rerata satu kelompok (mean)
# https://muhana-ilyas.com/teaching/meta-analisis/single-arm-rerata/
# Data : LVEF awal pasien PPCM pada Tabel 1 Wijayanto MA, dkk. Open Heart.
#        2025;12:e003253. (Latihan; bukan analisis yang dipublikasikan.)
# Diuji: meta 9.0-0
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/lvef_ppcm_rerata.csv")
dat

# Amos 2006 tidak melaporkan SD -> otomatis dikeluarkan (lihat pesan di konsol)
m <- metamean(n = n, mean = mean_lvef, sd = sd_lvef, studlab = studi, data = dat,
              sm = "MRAW", method.tau = "REML", common = FALSE, prediction = TRUE)
summary(m)

forest(m, xlab = "Baseline LVEF (%)", filename = "gambar-04-forest-rerata.png", width = 10)

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
# Gambar di atas berlabel bahasa Inggris (bawaan paket meta): siap untuk naskah jurnal.
# forest_id() menggambar ulang dengan label bahasa Indonesia (lihat label-indonesia.R).
source("https://muhana-ilyas.com/uploads/files/metainclusa/r/label-indonesia.R")
forest_id(m, xlab = "LVEF awal (%)", filename = "gambar-04-forest-rerata-id.png", width = 10)
