# =====================================================================
# MetaInclusa | 13. Bias publikasi: funnel plot, Egger, Begg, trim-and-fill
# https://muhana-ilyas.com/teaching/meta-analisis/bias-publikasi/
# Data : Wijayanto MA, dkk. Open Heart. 2025;12:e003253 (Suplemen Gambar 3)
# Diuji: meta 9.0-0
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
m <- metaprop(kejadian, total, studlab = studi, data = dat, sm = "PRAW",
              method.tau = "PM", common = FALSE)

# 1. Funnel plot (uji formal hanya bermakna bila >= 10 studi; di sini k = 14)
png("gambar-13-funnel.png", width = 1800, height = 1600, res = 250)
funnel(m, studlab = FALSE, xlab = "Prevalence of RVD")
dev.off()

# 2. Uji Egger (regresi) dan Begg (korelasi rank)
metabias(m, method.bias = "Egger")
metabias(m, method.bias = "Begg")

# 3. Trim-and-fill: perkiraan jumlah studi yang "hilang"
tf <- trimfill(m)
summary(tf)
png("gambar-13-trimfill.png", width = 1800, height = 1600, res = 250)
funnel(tf, xlab = "Prevalence of RVD")
dev.off()

# 4. Contoh funnel contour-enhanced (lebih informatif untuk rasio, misalnya OR/RR)
zf <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/zf_sukses_rr.csv")
m_rr <- metabin(kejadian_zf, n_zf, kejadian_nzf, n_nzf, studlab = studi, data = zf,
                sm = "RR", method.tau = "PM", common = FALSE)
png("gambar-13-funnel-contour.png", width = 1900, height = 1600, res = 250)
funnel(m_rr, contour.levels = c(0.90, 0.95, 0.99),
       col.contour = c("grey80", "grey65", "grey50"), xlab = "Risk ratio")
legend("topright", c("p < 0.10", "p < 0.05", "p < 0.01"), bty = "n",
       fill = c("grey80", "grey65", "grey50"))
dev.off()

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
# Untuk funnel plot cukup ganti teks sumbu dan legenda (desimal koma).
png("gambar-13-funnel-id.png", width = 1800, height = 1600, res = 250)
funnel(m, studlab = FALSE, xlab = "Prevalensi RVD")
dev.off()
png("gambar-13-trimfill-id.png", width = 1800, height = 1600, res = 250)
funnel(tf, xlab = "Prevalensi RVD")
dev.off()
png("gambar-13-funnel-contour-id.png", width = 1900, height = 1600, res = 250)
funnel(m_rr, contour.levels = c(0.90, 0.95, 0.99),
       col.contour = c("grey80", "grey65", "grey50"), xlab = "Risk ratio")
legend("topright", c("p < 0,10", "p < 0,05", "p < 0,01"), bty = "n",
       fill = c("grey80", "grey65", "grey50"))
dev.off()
