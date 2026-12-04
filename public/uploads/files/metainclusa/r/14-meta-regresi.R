# =====================================================================
# MetaInclusa | 14. Meta-regresi
# https://muhana-ilyas.com/teaching/meta-analisis/meta-regresi/
# Data : Wijayanto MA, dkk. Open Heart. 2025;12:e003253 (Tabel 2, Gambar 2B)
# Diuji: meta 9.0-0, metafor 5.2-1
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
m <- metaprop(kejadian, total, studlab = studi, data = dat, sm = "PRAW",
              method.tau = "PM", common = FALSE)

# 1. Satu moderator: tahun publikasi
mr_tahun <- metareg(m, ~ tahun)
mr_tahun

png("gambar-14-bubble-tahun.png", width = 1900, height = 1600, res = 250)
bubble(mr_tahun, xlab = "Publication year", ylab = "Prevalence of RVD",
       col.line = "#ca3737", studlab = FALSE)
dev.off()

# 2. Moderator lain: rerata usia dan LVEF awal (studi tanpa data otomatis dikeluarkan)
metareg(m, ~ usia)
metareg(m, ~ lvef)

# 3. Moderator kategorik (setara analisis subgrup dengan tau^2 bersama)
metareg(m, ~ modalitas)

# 4. Meta-regresi ganda (hati-hati: butuh banyak studi; aturan praktis >= 10 per kovariat)
mr2 <- metareg(m, ~ tahun + usia)
mr2

# 5. Hartung-Knapp untuk inferensi yang lebih konservatif
metareg(m, ~ tahun, method.random.ci = "HK")

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
png("gambar-14-bubble-tahun-id.png", width = 1900, height = 1600, res = 250)
bubble(mr_tahun, xlab = "Tahun publikasi", ylab = "Prevalensi RVD",
       col.line = "#ca3737", studlab = FALSE)
dev.off()
