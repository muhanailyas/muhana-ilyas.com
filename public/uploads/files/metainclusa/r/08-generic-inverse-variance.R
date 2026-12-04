# =====================================================================
# MetaInclusa | 08. Generic inverse variance: HR, OR/RR yang sudah disesuaikan
# https://muhana-ilyas.com/teaching/meta-analisis/generic-inverse-variance/
# Data : Wijayanto MA, dkk. Open Heart. 2025;12:e003253 (Gambar 3A, luaran komposit)
# Diuji: meta 9.0-0
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/komposit_hr.csv")
dat

# 1. Data sudah berupa log(HR) dan SE-nya
m <- metagen(TE = loghr, seTE = se_loghr, studlab = studi, data = dat,
             sm = "HR", method.tau = "REML",
             method.random.ci = "HK",   # Hartung-Knapp: disarankan bila studi sedikit
             common = FALSE, prediction = TRUE)
summary(m)
forest(m, filename = "gambar-08-forest-hr.png", width = 10)
m_hr <- m   # disimpan untuk versi label Indonesia di akhir skrip

# 2. Paling sering: artikel hanya melaporkan HR dan 95% CI. R menghitung SE sendiri.
hr  <- c(4.22, 2.06, 2.38)
low <- c(1.44, 0.72, 0.87)
upp <- c(12.41, 5.87, 6.53)
m2 <- metagen(TE = log(hr), lower = log(low), upper = log(upp),
              studlab = dat$studi, sm = "HR", method.tau = "REML",
              method.random.ci = "HK", common = FALSE)
summary(m2)    # hampir sama dengan m (perbedaan kecil karena pembulatan HR/CI)

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
# Gambar di atas berlabel bahasa Inggris (bawaan paket meta): siap untuk naskah jurnal.
# forest_id() menggambar ulang dengan label bahasa Indonesia (lihat label-indonesia.R).
source("https://muhana-ilyas.com/uploads/files/metainclusa/r/label-indonesia.R")
forest_id(m_hr, filename = "gambar-08-forest-hr-id.png", width = 10)
