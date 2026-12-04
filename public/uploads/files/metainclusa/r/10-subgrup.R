# =====================================================================
# MetaInclusa | 10. Analisis subgrup
# https://muhana-ilyas.com/teaching/meta-analisis/analisis-subgrup/
# Data : Wijayanto MA, dkk. Open Heart. 2025;12:e003253 (Tabel 2)
# Diuji: meta 9.0-0
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
m <- metaprop(kejadian, total, studlab = studi, data = dat, sm = "PRAW",
              method.tau = "PM", common = FALSE, prediction = FALSE)

# 1. Subgrup menurut modalitas pengukuran RVD
m_mod <- update(m, subgroup = modalitas)
summary(m_mod)
forest(m_mod, filename = "gambar-10-subgrup-modalitas.png", width = 10)

# 2. Subgrup menurut desain studi dan negara
m_des <- update(m, subgroup = desain);  m_des
m_neg <- update(m, subgroup = negara);  m_neg

# 3. Ambil uji perbedaan antarsubgrup (Q antar-subgrup, df, p)
data.frame(variabel = c("modalitas", "desain", "negara"),
           Q_antar = round(c(m_mod$Q.b.random, m_des$Q.b.random, m_neg$Q.b.random), 2),
           df      = c(m_mod$df.Q.b, m_des$df.Q.b, m_neg$df.Q.b),
           p       = signif(c(m_mod$pval.Q.b.random, m_des$pval.Q.b.random, m_neg$pval.Q.b.random), 3))

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
# Gambar di atas berlabel bahasa Inggris (bawaan paket meta): siap untuk naskah jurnal.
# forest_id() menggambar ulang dengan label bahasa Indonesia (lihat label-indonesia.R).
source("https://muhana-ilyas.com/uploads/files/metainclusa/r/label-indonesia.R")
forest_id(m_mod, filename = "gambar-10-subgrup-modalitas-id.png", width = 10)
