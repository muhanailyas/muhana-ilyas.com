# =====================================================================
# MetaInclusa | 18. Meta-analisis akurasi uji diagnostik (DTA): model bivariat
# https://muhana-ilyas.com/teaching/meta-analisis/uji-diagnostik-dta/
# Data : dataset bawaan paket mada 'AuditC' (14 studi kuesioner AUDIT-C;
#        Kriston L, dkk. Ann Intern Med. 2008;149:879-88)
# Diuji: mada 0.5.x
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
# install.packages("mada")
library(mada)
data(AuditC)
AuditC                       # kolom wajib: TP, FN, FP, TN

# 1. Sensitivitas & spesifisitas per studi + forest plot univariat
d <- madad(AuditC)
d
png("gambar-18-forest-sens-spes.png", width = 2400, height = 1300, res = 250)
par(mfrow = c(1, 2))
forest(d, type = "sens", main = "Sensitivity")
forest(d, type = "spec", main = "Specificity")
dev.off()

# 2. Model bivariat Reitsma (rekomendasi Cochrane DTA Handbook)
fit <- reitsma(AuditC)
summary(fit)

# 3. Kurva SROC dengan area kepercayaan
png("gambar-18-sroc.png", width = 1700, height = 1700, res = 250)
plot(fit, sroclwd = 2, main = "SROC: AUDIT-C")
points(fpr(AuditC), sens(AuditC), pch = 19, col = "#032f3c")
legend("bottomright", c("Studies", "Summary estimate", "95% confidence region"),
       pch = c(19, 1, NA), lty = c(NA, NA, 1), bty = "n")
dev.off()

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
png("gambar-18-forest-sens-spes-id.png", width = 2400, height = 1300, res = 250)
par(mfrow = c(1, 2))
forest(d, type = "sens", main = "Sensitivitas")
forest(d, type = "spec", main = "Spesifisitas")
dev.off()
png("gambar-18-sroc-id.png", width = 1700, height = 1700, res = 250)
plot(fit, sroclwd = 2, ann = FALSE)      # ann = FALSE: judul sumbu ditulis sendiri
title(main = "SROC: AUDIT-C", xlab = "Laju positif palsu (1 - spesifisitas)", ylab = "Sensitivitas")
points(fpr(AuditC), sens(AuditC), pch = 19, col = "#032f3c")
legend("bottomright", c("Studi", "Estimasi gabungan", "Area kepercayaan 95%"),
       pch = c(19, 1, NA), lty = c(NA, NA, 1), bty = "n")
dev.off()
