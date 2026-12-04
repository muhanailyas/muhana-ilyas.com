# =====================================================================
# MetaInclusa | 15. Network meta-analysis (NMA) dasar dengan netmeta
# https://muhana-ilyas.com/teaching/meta-analisis/network-meta-analysis/
# Data : dataset bawaan netmeta 'smokingcessation' (Hasselblad V. Med Decis Making.
#        1998;18:37-43; Dias S, dkk. NICE DSU TSD 4, 2011). 24 studi, 4 intervensi.
# Diuji: netmeta 2.9-0 dan meta 8.2-1 (fungsi yang dipakai sama di netmeta 3.x)
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(netmeta)
data(smokingcessation)
head(smokingcessation)

# 1. Ubah format "lengan per baris studi" menjadi pasangan perbandingan
p <- pairwise(treat = list(treat1, treat2, treat3),
              event = list(event1, event2, event3),
              n = list(n1, n2, n3),
              data = smokingcessation, sm = "OR")

# Kode intervensi: A = tanpa intervensi, B = self-help, C = konseling individu,
#                  D = konseling kelompok

# 2. NMA frekuentis, efek acak, pembanding = A (tanpa intervensi)
nma <- netmeta(p, common = FALSE, reference.group = "A",
               small.values = "undesirable")   # OR > 1 = lebih banyak berhenti merokok
summary(nma)

# 3. Grafik jaringan
png("gambar-15-jaringan.png", width = 1700, height = 1600, res = 250)
netgraph(nma, labels = c("No contact", "Self-help", "Individual\ncounselling", "Group\ncounselling"),
         number.of.studies = TRUE, plastic = FALSE, thickness = "number.of.studies",
         points = TRUE, cex.points = 3, col = "#032f3c")
dev.off()

# 4. Forest plot setiap intervensi vs pembanding
png("gambar-15-forest-nma.png", width = 1900, height = 900, res = 250)
forest(nma, sortvar = TE, labels = c("No contact", "Self-help", "Individual counselling",
                                    "Group counselling"),
       smlab = "Odds ratio vs no contact\n(random effects model)", details = FALSE)
dev.off()

# 5. Tabel liga (league table) dan peringkat (P-score)
netleague(nma, digits = 2, bracket = "(", separator = " to ")
netrank(nma)

# 6. Inkonsistensi: global (design-by-treatment) dan lokal (node-splitting)
decomp.design(nma)
netsplit(nma)

# --- Versi label bahasa Indonesia (skripsi, tesis, presentasi) ---------------------
png("gambar-15-jaringan-id.png", width = 1700, height = 1600, res = 250)
netgraph(nma, labels = c("Tanpa intervensi", "Self-help", "Konseling\nindividu", "Konseling\nkelompok"),
         number.of.studies = TRUE, plastic = FALSE, thickness = "number.of.studies",
         points = TRUE, cex.points = 3, col = "#032f3c")
dev.off()
png("gambar-15-forest-nma-id.png", width = 1900, height = 900, res = 250)
forest(nma, sortvar = TE, labels = c("Tanpa intervensi", "Self-help", "Konseling individu",
                                    "Konseling kelompok"),
       smlab = "Odds ratio vs tanpa intervensi\n(model efek acak)", leftlabs = "Intervensi",
       details = FALSE)
dev.off()
