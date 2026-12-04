# =====================================================================
# MetaInclusa | 12. Meta-analisis kumulatif
# https://muhana-ilyas.com/teaching/meta-analisis/meta-analisis-kumulatif/
# Data : Wijayanto MA, dkk. Open Heart. 2025;12:e003253 (Suplemen Gambar 2)
# Diuji: meta 9.0-0
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
m <- metaprop(kejadian, total, studlab = studi, data = dat, sm = "PRAW",
              method.tau = "PM", common = FALSE)

# Tambahkan studi satu per satu menurut tahun terbit
kum <- metacum(m, pooled = "random", sortvar = tahun)
kum
forest(kum, filename = "gambar-12-kumulatif.png", width = 10)

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
# Gambar di atas berlabel bahasa Inggris (bawaan paket meta): siap untuk naskah jurnal.
# forest_id() menggambar ulang dengan label bahasa Indonesia (lihat label-indonesia.R).
source("https://muhana-ilyas.com/uploads/files/metainclusa/r/label-indonesia.R")
forest_id(kum, filename = "gambar-12-kumulatif-id.png", width = 10)
