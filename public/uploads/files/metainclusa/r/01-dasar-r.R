# =====================================================================
# MetaInclusa | 01. Dasar R dalam 30 menit
# https://muhana-ilyas.com/teaching/meta-analisis/dasar-r/
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================

# --- R sebagai kalkulator -------------------------------------------
2 + 3
sqrt(64)            # akar kuadrat
log(2.5)            # logaritma natural (ln)
exp(0.92)           # kebalikan ln

# --- Objek: menyimpan nilai dengan tanda <- -----------------------
n  <- 40
se <- 1.8
sd <- se * sqrt(n)  # SD dari SE
sd

# --- Vektor: beberapa nilai sekaligus -------------------------------
kejadian <- c(32, 30, 12)
total    <- c(55, 55, 34)
kejadian / total    # proporsi tiap studi

# --- Data frame: tabel seperti di Excel -----------------------------
dat <- data.frame(studi = c("Amos 2006", "Karaye 2011", "Haghikia 2015"),
                  kejadian = kejadian, total = total)
dat
dat$proporsi <- dat$kejadian / dat$total   # tambah kolom baru
dat
nrow(dat); names(dat)

# --- Membaca data ------------------------------------------------------
# (a) langsung dari internet (dataset MetaInclusa)
rvd <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/prevalensi_rvd_ppcm.csv")
head(rvd)            # 6 baris pertama
str(rvd)             # tipe setiap kolom
summary(rvd$total)   # ringkasan satu kolom

# (b) dari file di komputer Anda: jendela pemilih file akan terbuka
# rvd <- read.csv(file.choose())
# (c) file Excel Indonesia yang memakai koma desimal dan titik koma:
# rvd <- read.csv2(file.choose())
# (d) langsung dari .xlsx
# library(readxl); rvd <- read_excel(file.choose(), sheet = 1)

# --- Memilih baris -----------------------------------------------------
rvd[rvd$negara == "Indonesia", ]
subset(rvd, tahun >= 2020)

# --- Bantuan -------------------------------------------------------------
# ?metaprop      # buka halaman bantuan fungsi (setelah library(meta))
