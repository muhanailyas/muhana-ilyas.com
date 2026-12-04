# =====================================================================
# MetaInclusa | 09. Mereplikasi hasil RevMan di R
# https://muhana-ilyas.com/teaching/meta-analisis/revman-ke-r/
# Data : Nurita R, Faturohman A, Santoso FM, Magdalena B, Ilyas MF. Bidirectional
#        association between GERD and bipolar disorder. Middle East J Dig Dis.
#        2025;17(1):68-75. doi:10.34172/mejdd.2025.411 (Gambar 2 dan 3)
# Diuji: meta 9.0-0
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(meta)
dat <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/gerd_bipolar.csv")

# RevMan: biner = Mantel-Haenszel; efek acak = DerSimonian-Laird; CI Wald (z)
# 1. GERD -> gangguan bipolar (paper: efek tetap M-H)
g1 <- metabin(kejadian_terpapar, n_terpapar, kejadian_tidak, n_tidak,
              studlab = studi, data = subset(dat, arah == "GERD -> bipolar"),
              sm = "OR", method = "MH", method.tau = "DL", random = FALSE,
              label.e = "GERD", label.c = "Non-GERD")
summary(g1)
forest(g1, layout = "RevMan5", filename = "gambar-09-revman-gerd.png", width = 11)

# 2. Gangguan bipolar -> GERD (paper: efek acak M-H)
g2 <- metabin(kejadian_terpapar, n_terpapar, kejadian_tidak, n_tidak,
              studlab = studi, data = subset(dat, arah == "Bipolar -> GERD"),
              sm = "OR", method = "MH", method.tau = "DL", common = FALSE,
              label.e = "Bipolar", label.c = "Non-bipolar")
summary(g2)

# 3. Atur sekali untuk satu sesi R: semua analisis memakai gaya RevMan 5
settings.meta("RevMan5")
settings.meta("reset")   # kembali ke pengaturan bawaan
