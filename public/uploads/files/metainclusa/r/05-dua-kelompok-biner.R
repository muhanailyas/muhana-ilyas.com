# =====================================================================
# MetaInclusa | 05. Dua kelompok (double-arm), luaran biner: RR dan OR
# https://muhana-ilyas.com/teaching/meta-analisis/dua-kelompok-biner/
# Data : Irnizarifka I, Tristan CD, Wijayanto MA, dkk. Zero-fluoroscopy versus
#        fluoroscopy-guided catheter ablation in ventricular arrhythmia.
#        Narra J. 2025;5(2):e2094. doi:10.52225/narraj.v5i2.2094 (Gambar 3A)
# Diuji: meta 9.0-0
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/zf_sukses_rr.csv")
dat

# 1. Risk ratio (RR), inverse variance, efek acak dengan Paule-Mandel (seperti paper)
m_rr <- metabin(event.e = kejadian_zf, n.e = n_zf,
                event.c = kejadian_nzf, n.c = n_nzf,
                studlab = studi, data = dat,
                sm = "RR", method = "Inverse", method.tau = "PM",
                common = FALSE, prediction = TRUE,
                label.e = "ZF", label.c = "NZF")   # ZF = zero-fluoroscopy, NZF = non-zero fluoroscopy
summary(m_rr)

forest(m_rr, label.left = "Favours NZF", label.right = "Favours ZF",
       filename = "gambar-05-forest-rr.png", width = 11)

# 2. Odds ratio (OR) dengan data yang sama
m_or <- update(m_rr, sm = "OR")
summary(m_or)

# 3. Layout seperti RevMan 5 / JAMA (pilih yang diminta jurnal)
forest(m_rr, layout = "RevMan5", filename = "gambar-05-forest-rr-revman.png", width = 11)
forest(m_rr, layout = "JAMA", filename = "gambar-05-forest-rr-jama.png", width = 9)

# 4. Latihan: LV tidak pulih pada RVD vs non-RVD (Wijayanto dkk. 2025, Gambar 3C)
lv <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/lv_tidak_pulih_rr.csv")
m_lv <- metabin(kejadian_rvd, n_rvd, kejadian_nonrvd, n_nonrvd, studlab = studi,
                data = lv, sm = "RR", method = "Inverse", method.tau = "DL",
                common = FALSE, prediction = TRUE)
summary(m_lv)

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
# Gambar di atas berlabel bahasa Inggris (bawaan paket meta): siap untuk naskah jurnal.
# forest_id() menggambar ulang dengan label bahasa Indonesia (lihat label-indonesia.R).
source("https://muhana-ilyas.com/uploads/files/metainclusa/r/label-indonesia.R")
forest_id(m_rr, label.left = "Mendukung NZF", label.right = "Mendukung ZF",
          filename = "gambar-05-forest-rr-id.png", width = 11)
