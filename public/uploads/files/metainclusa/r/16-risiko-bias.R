# =====================================================================
# MetaInclusa | 16. Visualisasi risiko bias (robvis)
# https://muhana-ilyas.com/teaching/meta-analisis/risiko-bias-prisma/
# Data : (1) contoh RoB 2 bawaan paket robvis (data_rob2)
#        (2) penilaian EPHPP pada Cantika CC, Wiradiharja MNHR, Fahreza L, dkk.
#            High-intensity training on patients with hypertrophic cardiomyopathy:
#            a systematic review. Egypt Heart J. 2025;77:45 (Tabel 2)
# Diuji: robvis 0.3.1
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(robvis)

# 1. RoB 2 (uji acak): kolom Study, D1-D5, Overall, Weight
head(data_rob2)
p1 <- rob_traffic_light(data = data_rob2, tool = "ROB2")
ggplot2::ggsave("gambar-16-traffic-light-rob2.png", p1, width = 7, height = 7, dpi = 250, bg = "white")
p2 <- rob_summary(data = data_rob2, tool = "ROB2", overall = TRUE, weighted = FALSE)
ggplot2::ggsave("gambar-16-summary-rob2.png", p2, width = 8, height = 2.6, dpi = 250, bg = "white")

# 2. Alat lain (EPHPP, NOS, JBI, dll.): buat traffic light sendiri dengan ggplot2.
#    Kelebihannya: label asli alat (Strong/Moderate/Weak) tetap dipakai.
library(ggplot2)
ephpp <- data.frame(
  Studi = c("Dejgaard 2018", "Pelliccia 2020", "MacNamara 2023", "Lampert 2023"),
  D1 = c("Moderate", "Moderate", "Moderate", "Moderate"),   # bias seleksi
  D2 = c("Weak", "Moderate", "Strong", "Moderate"),         # desain studi
  D3 = c("Weak", "Weak", "Weak", "Weak"),                   # perancu
  D4 = c("Weak", "Weak", "Moderate", "Moderate"),           # blinding
  D5 = c("Moderate", "Moderate", "Strong", "Moderate"),     # pengumpulan data
  D6 = c("N/A", "N/A", "Moderate", "Weak"),                 # withdrawal/dropout
  D7 = c("Weak", "Weak", "Moderate", "Weak"))               # keseluruhan
domain_en <- c("Selection bias", "Study design", "Confounders", "Blinding",
               "Data collection", "Withdrawals/dropouts", "Overall")
domain_id <- c("Bias seleksi", "Desain studi", "Perancu", "Blinding",
               "Pengumpulan data", "Withdrawal/dropout", "Keseluruhan")
warna <- c(Strong = "#2e7d32", Moderate = "#f2b01e", Weak = "#ca3737", "N/A" = "#bdbdbd")

# Satu fungsi untuk dua bahasa: hanya nama domain dan judul legenda yang berbeda
traffic_ephpp <- function(domain, judul) {
  panjang <- reshape(ephpp, direction = "long", varying = names(ephpp)[-1],
                     v.names = "nilai", timevar = "domain", times = domain, idvar = "Studi")
  panjang$domain <- factor(panjang$domain, levels = domain)
  panjang$Studi  <- factor(panjang$Studi, levels = rev(ephpp$Studi))
  ggplot(panjang, aes(domain, Studi)) +
    geom_point(aes(colour = nilai), size = 11) +
    geom_text(aes(label = substr(nilai, 1, 1)), colour = "white", fontface = "bold") +
    scale_colour_manual(values = warna, name = judul) +
    scale_x_discrete(position = "top") +
    labs(x = NULL, y = NULL) + theme_minimal(base_size = 12) +
    theme(axis.text.x = element_text(angle = 30, hjust = 0), panel.grid = element_blank(),
          legend.position = "bottom")
}
p3 <- traffic_ephpp(domain_en, "EPHPP rating")          # untuk jurnal
ggsave("gambar-16-traffic-light-ephpp.png", p3, width = 8, height = 3.8, dpi = 250, bg = "white")
p3_id <- traffic_ephpp(domain_id, "Penilaian EPHPP")    # untuk skripsi/presentasi
ggsave("gambar-16-traffic-light-ephpp-id.png", p3_id, width = 8, height = 3.8, dpi = 250, bg = "white")
