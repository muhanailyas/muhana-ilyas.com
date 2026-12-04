# =====================================================================
# MetaInclusa | 17. Median, IQR, dan rentang -> rerata (mean) dan SD
# https://muhana-ilyas.com/teaching/meta-analisis/median-iqr-ke-mean-sd/
# Data : CONTOH ILUSTRASI (angka rekaan untuk latihan, bukan data studi nyata)
# Diuji: meta 9.0-0
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)

# --- 1. Rumus manual: Luo dkk. (2018) untuk rerata, Wan dkk. (2014) untuk SD ----
mean_luo <- function(n, m, q1 = NA, q3 = NA, a = NA, b = NA) {
  if (!is.na(a) && !is.na(q1)) {                     # skenario S3: min, Q1, median, Q3, maks
    w2 <- 2.2 / (2.2 + n^0.75); w3 <- 0.7 - 0.72 / n^0.55
    return(w2 * (a + b) / 2 + w3 * (q1 + q3) / 2 + (1 - w2 - w3) * m)
  }
  if (!is.na(q1)) { w <- 0.7 + 0.39 / n; return(w * (q1 + q3) / 2 + (1 - w) * m) }  # S2
  w <- 4 / (4 + n^0.75); w * (a + b) / 2 + (1 - w) * m                              # S1
}
# Catatan: untuk n kecil (n <= 50 untuk rentang, n <= 201 untuk IQR) paket meta memakai nilai
# tabel eksak Wan (2014), sehingga SD dari meta bisa berbeda sedikit di desimal kedua.
sd_wan <- function(n, q1 = NA, q3 = NA, a = NA, b = NA) {
  xi  <- 2 * qnorm((n - 0.375) / (n + 0.25))
  eta <- 2 * qnorm((0.75 * n - 0.125) / (n + 0.25))
  if (!is.na(a) && !is.na(q1)) return((b - a) / (2 * xi) + (q3 - q1) / (2 * eta))  # S3
  if (!is.na(q1)) return((q3 - q1) / eta)                                           # S2
  (b - a) / xi                                                                      # S1
}

# Contoh: n = 60, median 30, IQR 22-41, rentang 12-70
mean_luo(n = 60, m = 30, q1 = 22, q3 = 41)          # S2 (median + IQR)
sd_wan(n = 60, q1 = 22, q3 = 41)
mean_luo(n = 60, m = 30, a = 12, b = 70)            # S1 (median + rentang)
sd_wan(n = 60, a = 12, b = 70)
mean_luo(n = 60, m = 30, q1 = 22, q3 = 41, a = 12, b = 70)   # S3 (lima angka)
sd_wan(n = 60, q1 = 22, q3 = 41, a = 12, b = 70)

# --- 2. Biarkan paket meta mengonversi otomatis di dalam meta-analisis -----------
#     Studi A dan B melaporkan mean (SD); studi C melaporkan median (IQR).
dat <- data.frame(studi = c("Studi A", "Studi B", "Studi C"),
                  n.e = c(40, 55, 60), mean.e = c(28, 31, NA), sd.e = c(9, 11, NA),
                  median.e = c(NA, NA, 30), q1.e = c(NA, NA, 22), q3.e = c(NA, NA, 41),
                  n.c = c(42, 50, 58), mean.c = c(33, 35, NA), sd.c = c(10, 12, NA),
                  median.c = c(NA, NA, 36), q1.c = c(NA, NA, 27), q3.c = c(NA, NA, 47))
m <- metacont(n.e, mean.e, sd.e, n.c, mean.c, sd.c, studlab = studi, data = dat,
              median.e = median.e, q1.e = q1.e, q3.e = q3.e,
              median.c = median.c, q1.c = q1.c, q3.c = q3.c,
              method.mean = "Luo", method.sd = "Wan", sm = "MD", common = FALSE)
summary(m)
# Nilai rerata dan SD hasil konversi yang dipakai meta:
data.frame(studi = m$studlab, mean.e = round(m$mean.e, 2), sd.e = round(m$sd.e, 2),
           mean.c = round(m$mean.c, 2), sd.c = round(m$sd.c, 2))
