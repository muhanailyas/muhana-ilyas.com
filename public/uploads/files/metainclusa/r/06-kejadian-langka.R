# =====================================================================
# MetaInclusa | 06. Luaran biner dengan kejadian langka dan sel nol
# https://muhana-ilyas.com/teaching/meta-analisis/kejadian-langka-sel-nol/
# Data : Nurwati I, Tristan CD, Modesty K, dkk. Safety of acupuncture in
#        polycystic ovary syndrome: a systematic review and meta-analysis of RCTs.
#        Med Acupunct. 2025;37(4):281-91. doi:10.1177/19336586251360119 (Gambar 2)
# Diuji: meta 9.0-0 (lihat catatan versi di bawah)
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/akupunktur_efek_samping.csv")
dat

# 1. Satu luaran: memar (bruising). Mantel-Haenszel, efek tetap (common effect)
memar <- subset(dat, luaran == "Memar (bruising)")
m1 <- metabin(kejadian_akupunktur, n_akupunktur, kejadian_kontrol, n_kontrol,
              studlab = studi, data = memar, sm = "OR", method = "MH",
              random = FALSE, label.e = "Acupuncture", label.c = "Control")
summary(m1)
forest(m1, filename = "gambar-06-forest-memar.png", width = 10)

# 2. Luaran dengan sel nol: hematoma (Muharam 2022 = 0 kejadian pada kontrol)
hema <- subset(dat, luaran == "Hematoma")
m2 <- metabin(kejadian_akupunktur, n_akupunktur, kejadian_kontrol, n_kontrol,
              studlab = studi, data = hema, sm = "OR", method = "MH", random = FALSE)
summary(m2)

# 3. Catatan versi: meta >= 9.0 memakai MH.exact = TRUE (tanpa koreksi kontinuitas
#    saat pooling). Hasil di paper (dibuat dengan versi lama) dapat direproduksi dengan:
m2_lama <- update(m2, MH.exact = FALSE)
summary(m2_lama)

# 4. Alternatif untuk kejadian sangat langka: metode Peto
m2_peto <- update(m2, method = "Peto")
summary(m2_peto)

# 5. Semua luaran sekaligus, dikelompokkan per luaran.
#    Untuk gambar jurnal, nama luaran juga ditulis dalam bahasa Inggris.
dat$outcome <- c("Memar (bruising)" = "Bruising", "Hematoma" = "Haematoma",
                 "Perdarahan vagina abnormal" = "Abnormal vaginal bleeding",
                 "Pusing" = "Dizziness", "Diare" = "Diarrhoea")[dat$luaran]
m_all <- metabin(kejadian_akupunktur, n_akupunktur, kejadian_kontrol, n_kontrol,
                 studlab = studi, data = dat, sm = "OR", method = "MH",
                 random = FALSE, subgroup = outcome, test.subgroup = FALSE,
                 overall = FALSE, overall.hetstat = FALSE,   # JANGAN gabungkan luaran berbeda
                 label.e = "Acupuncture", label.c = "Control")
forest(m_all, filename = "gambar-06-forest-semua-luaran.png", width = 10)

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
# Gambar di atas berlabel bahasa Inggris (bawaan paket meta): siap untuk naskah jurnal.
# forest_id() menggambar ulang dengan label bahasa Indonesia (lihat label-indonesia.R).
source("https://muhana-ilyas.com/uploads/files/metainclusa/r/label-indonesia.R")
forest_id(m1, label.e = "Akupunktur", label.c = "Kontrol",
          filename = "gambar-06-forest-memar-id.png", width = 10)
forest_id(update(m_all, subgroup = luaran), label.e = "Akupunktur", label.c = "Kontrol",
          filename = "gambar-06-forest-semua-luaran-id.png", width = 10)
