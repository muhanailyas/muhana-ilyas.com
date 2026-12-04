# =====================================================================
# MetaInclusa | 11. Analisis sensitivitas: leave-one-out, Baujat, influence, GOSH
# https://muhana-ilyas.com/teaching/meta-analisis/sensitivitas-influence/
# Data : Irnizarifka I, dkk. Narra J. 2025;5(2):e2094 (Gambar 5A dan 5B)
# Diuji: meta 9.0-0, metafor 5.2-1
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)
library(metafor)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/zf_durasi_md.csv")
m <- metacont(n_zf, mean_zf, sd_zf, n_nzf, mean_nzf, sd_nzf, studlab = studi,
              data = dat, sm = "MD", method.tau = "REML", common = FALSE, prediction = TRUE)

# 1. Leave-one-out (mereplikasi Gambar 5B paper)
loo <- metainf(update(m, prediction = FALSE), pooled = "random")
loo
forest(loo, filename = "gambar-11-leave-one-out.png", width = 10)

# 2. Baujat plot: sumbu X = kontribusi pada heterogenitas, sumbu Y = pengaruh pada hasil
png("gambar-11-baujat.png", width = 1800, height = 1500, res = 250)
baujat(m, xlab = "Contribution to overall heterogeneity",
       ylab = "Influence on overall result")
dev.off()

# 3. Diagnostik influence (metafor): Cook's distance, DFFITS, hat value, dll.
res <- rma(measure = "MD", m1i = mean_zf, sd1i = sd_zf, n1i = n_zf,
           m2i = mean_nzf, sd2i = sd_nzf, n2i = n_nzf, data = dat,
           method = "REML", slab = studi)
inf <- influence(res)
inf                      # tanda * = studi berpengaruh
png("gambar-11-influence.png", width = 2200, height = 1800, res = 220)
plot(inf)
dev.off()

# 4. GOSH: meta-analisis untuk SEMUA kombinasi studi (2^8 - 1 = 255 kombinasi)
sav <- gosh(res)
png("gambar-11-gosh.png", width = 1800, height = 1600, res = 250)
plot(sav, alpha = 0.3)
dev.off()

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
# Gambar di atas berlabel bahasa Inggris (bawaan paket meta): siap untuk naskah jurnal.
# forest_id() menggambar ulang dengan label bahasa Indonesia (lihat label-indonesia.R).
source("https://muhana-ilyas.com/uploads/files/metainclusa/r/label-indonesia.R")
forest_id(loo, filename = "gambar-11-leave-one-out-id.png", width = 10)
png("gambar-11-baujat-id.png", width = 1800, height = 1500, res = 250)
baujat(m, xlab = "Kontribusi terhadap heterogenitas (Q)",
       ylab = "Pengaruh terhadap estimasi gabungan")
dev.off()
