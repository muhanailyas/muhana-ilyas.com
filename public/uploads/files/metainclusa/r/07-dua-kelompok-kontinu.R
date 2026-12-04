# =====================================================================
# MetaInclusa | 07. Dua kelompok, luaran kontinu: MD dan SMD
# https://muhana-ilyas.com/teaching/meta-analisis/dua-kelompok-kontinu/
# Data : Irnizarifka I, dkk. Narra J. 2025;5(2):e2094 (Gambar 5A, durasi prosedur)
#        Wijayanto MA, dkk. Open Heart. 2025;12:e003253 (Gambar 3B, LVEF)
# Diuji: meta 9.0-0
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/zf_durasi_md.csv")
dat

# 1. Mean difference (MD), satuan menit, REML
m_md <- metacont(n.e = n_zf, mean.e = mean_zf, sd.e = sd_zf,
                 n.c = n_nzf, mean.c = mean_nzf, sd.c = sd_nzf,
                 studlab = studi, data = dat, sm = "MD",
                 method.tau = "REML", common = FALSE, prediction = TRUE,
                 label.e = "Zero-fluoroscopy", label.c = "Non-zero fluoroscopy")
summary(m_md)
forest(m_md, label.left = "Shorter with ZF", label.right = "Longer with ZF",
       filename = "gambar-07-forest-md.png", width = 12)

# 2. Interval prediksi gaya lama (meta < 8.0, df = k - 2) seperti di paper
summary(update(m_md, method.predict = "HTS"))

# 3. Standardized mean difference (Hedges' g) bila skala antarstudi berbeda
m_smd <- update(m_md, sm = "SMD", method.smd = "Hedges")
summary(m_smd)

# 4. Latihan: LVEF pada RVD vs non-RVD (Gambar 3B paper Open Heart 2025)
lv <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/lvef_rvd_md.csv")
m_lv <- metacont(n_rvd, mean_rvd, sd_rvd, n_nonrvd, mean_nonrvd, sd_nonrvd,
                 studlab = studi, data = lv, sm = "MD", method.tau = "REML",
                 common = FALSE, prediction = TRUE, label.e = "RVD", label.c = "Non-RVD")
summary(m_lv)
forest(m_lv, filename = "gambar-07-forest-lvef.png", width = 12)

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
# Gambar di atas berlabel bahasa Inggris (bawaan paket meta): siap untuk naskah jurnal.
# forest_id() menggambar ulang dengan label bahasa Indonesia (lihat label-indonesia.R).
source("https://muhana-ilyas.com/uploads/files/metainclusa/r/label-indonesia.R")
forest_id(m_md, label.left = "Lebih singkat dengan ZF", label.right = "Lebih lama dengan ZF",
          filename = "gambar-07-forest-md-id.png", width = 12)
forest_id(m_lv, filename = "gambar-07-forest-lvef-id.png", width = 12)
