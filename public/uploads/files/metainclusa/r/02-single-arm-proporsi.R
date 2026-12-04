# =====================================================================
# MetaInclusa | 02. Meta-analisis single-arm: proporsi / prevalensi
# https://muhana-ilyas.com/teaching/meta-analisis/single-arm-proporsi/
# Data : Wijayanto MA, Tristan CD, Lukas GA, dkk. Prevalence and associated
#        outcomes of right ventricular dysfunction in peripartum cardiomyopathy.
#        Open Heart. 2025;12:e003253. doi:10.1136/openhrt-2025-003253 (Gambar 2A)
# Diuji: meta 9.0-0
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)

# 1. Data: 14 studi, kolom kejadian (pasien dengan RVD) dan total pasien PPCM
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
dat[, c("studi", "kejadian", "total")]

# 2. Meta-analisis (sama dengan analisis di paper: proporsi mentah + Paule-Mandel)
m <- metaprop(event = kejadian, n = total, studlab = studi, data = dat,
              sm = "PRAW",          # proporsi mentah (untransformed)
              method.tau = "PM",    # penaksir tau^2 Paule-Mandel
              common = FALSE,       # tampilkan model efek acak saja
              prediction = TRUE)    # tampilkan interval prediksi
summary(m)

# 3. Forest plot: lihat di panel Plots, lalu simpan resolusi tinggi
forest(m)
forest(m, filename = "gambar-02-forest-prevalensi.png", width = 10)

# 4. Label bahasa Indonesia (skripsi, tesis, presentasi) dalam persen.
#    forest(m) di atas berlabel bahasa Inggris (bawaan meta): siap untuk jurnal.
source("https://muhana-ilyas.com/uploads/files/metainclusa/r/label-indonesia.R")
forest_id(m, pscale = 100, smlab = "Prevalensi (%)", xlab = "Prevalensi RVD (%)",
          leftlabs = c("Studi", "Kejadian", "Total", "Bobot", "Prevalensi (%)", "95% CI"),
          filename = "gambar-02-forest-prevalensi-id.png", width = 10)

# 5. Analisis sensitivitas: transformasi logit dengan GLMM (direkomendasikan
#    terutama bila proporsi mendekati 0 atau 1)
m_glmm <- metaprop(event = kejadian, n = total, studlab = studi, data = dat,
                   sm = "PLOGIT", method = "GLMM", common = FALSE, prediction = TRUE)
summary(m_glmm)

# 6. Bandingkan kedua pendekatan dalam satu tabel
banding <- data.frame(
  metode    = c("Proporsi mentah + PM", "Logit + GLMM"),
  prevalensi = round(c(m$TE.random, plogis(m_glmm$TE.random)), 3),
  bawah      = round(c(m$lower.random, plogis(m_glmm$lower.random)), 3),
  atas       = round(c(m$upper.random, plogis(m_glmm$upper.random)), 3),
  I2         = round(100 * c(m$I2, m_glmm$I2), 1))
banding
