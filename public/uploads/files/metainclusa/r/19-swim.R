# =====================================================================
# MetaInclusa | 19. SWiM: Synthesis Without Meta-analysis
# https://muhana-ilyas.com/teaching/meta-analisis/swim/
# Data : Cantika CC, Wiradiharja MNHR, Fahreza L, Putri CI, Ahmad V, Ilyas MF,
#        Wijayanto MA, Febrianto AP. High-intensity training on patients with
#        hypertrophic cardiomyopathy: a systematic review. Egypt Heart J.
#        2025;77:45. doi:10.1186/s43044-025-00642-2 (Tabel 3 dan 4)
# Diuji: metafor 5.2-1, meta 9.0-0, ggplot2
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================
library(metafor)
library(meta)
library(ggplot2)

kon <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/hit_hcm_kontinu.csv")
bin <- read.csv("https://muhana-ilyas.com/uploads/files/metainclusa/data/hit_hcm_biner.csv")

# --- 1. Ukuran efek standar (SWiM item 2) ---------------------------------------
#     Kontinu -> Hedges' g;  biner -> odds ratio (koreksi 0,5 bila ada sel nol)
kon <- escalc(measure = "SMD", m1i = mean_hit, sd1i = sd_hit, n1i = n_hit,
              m2i = mean_pemb, sd2i = sd_pemb, n2i = n_pemb, data = kon)
kon$g <- round(kon$yi, 3)
kon$bawah <- round(kon$yi - 1.96 * sqrt(kon$vi), 3)
kon$atas  <- round(kon$yi + 1.96 * sqrt(kon$vi), 3)
kon[, c("luaran", "studi", "g", "bawah", "atas", "p_publikasi")]

bin <- escalc(measure = "OR", ai = kejadian_hit, n1i = n_hit, ci = kejadian_pemb,
              n2i = n_pemb, data = bin, to = "only0", drop00 = TRUE)
bin$OR <- round(exp(bin$yi), 2)
bin[, c("luaran", "studi", "kejadian_hit", "n_hit", "kejadian_pemb", "n_pemb", "OR")]

# --- 2. Arah efek (SWiM item 4: metode sintesis = vote counting arah efek) -----
#     Untuk tiap luaran tentukan arah yang "menguntungkan" HIT.
#     Contoh: LVEF/LVEDV/SV/VO2 naik = baik; tekanan darah, gradien LVOT, aritmia turun = baik.
naik_baik <- c("VO2 maks (mL/kg/menit)", "LVEF (%)", "LVEDV (mL)", "Stroke volume (mL)")
kon$arah <- ifelse(kon$luaran %in% naik_baik, sign(kon$yi), -sign(kon$yi))
kon$arah[kon$luaran %in% c("HR maks (x/menit)", "LVDD (mm)", "Global longitudinal strain (%)")] <- NA
# (arah klinis ambigu -> tidak dihitung; jelaskan alasannya di naskah)
bin$arah <- ifelse(is.na(bin$yi), NA, -sign(bin$yi))   # OR < 1 = lebih sedikit kejadian pada HIT

# --- 3. Vote counting + uji tanda (sign test) per domain -------------------------
votes <- rbind(
  data.frame(domain = kon$domain, arah = kon$arah),
  data.frame(domain = bin$domain, arah = bin$arah))
votes <- subset(votes, !is.na(arah) & arah != 0)
ringkas <- do.call(rbind, lapply(split(votes, votes$domain), function(d) {
  k <- nrow(d); untung <- sum(d$arah > 0)
  bt <- binom.test(untung, k, p = 0.5)
  data.frame(domain = d$domain[1], n_efek = k, mendukung_HIT = untung,
             proporsi = round(untung / k, 2),
             CI95 = sprintf("%.2f-%.2f", bt$conf.int[1], bt$conf.int[2]),
             p_sign_test = round(bt$p.value, 3))
}))
ringkas

# --- 4. Ringkasan distribusi ukuran efek (median, IQR, rentang) -------------------
tapply(kon$yi, kon$domain, function(x) round(c(median = median(x),
       Q1 = unname(quantile(x, .25)), Q3 = unname(quantile(x, .75)), min = min(x), max = max(x)), 2))

# --- 5. Effect direction plot (gaya Thomson & Thomas 2013) ------------------------
edp <- rbind(
  data.frame(studi = kon$studi, domain = kon$domain, luaran = kon$luaran, arah = kon$arah,
             n = kon$n_hit + kon$n_pemb),
  data.frame(studi = bin$studi, domain = bin$domain, luaran = bin$luaran, arah = bin$arah,
             n = bin$n_hit + bin$n_pemb))
edp$simbol <- ifelse(is.na(edp$arah) | edp$arah == 0, "=",
                     ifelse(edp$arah > 0, "▲", "▼"))
edp$warna <- ifelse(is.na(edp$arah) | edp$arah == 0, "Tidak jelas/nol",
                    ifelse(edp$arah > 0, "Mendukung HIT", "Mendukung pembanding"))
agg <- aggregate(arah ~ studi + domain, data = transform(edp, arah = ifelse(is.na(arah), 0, arah)),
                 FUN = function(a) mean(a))
kat_id <- c("Sebagian besar mendukung pembanding", "Campuran / tidak jelas",
            "Sebagian besar mendukung HIT")
kat_en <- c("Mostly favours comparator", "Mixed / unclear", "Mostly favours HIT")
agg$kategori <- cut(agg$arah, c(-Inf, -0.2, 0.2, Inf), labels = kat_id)

# Nama domain dan luaran dalam bahasa Inggris untuk gambar jurnal
domain_en <- c("Fungsi & struktur ventrikel kiri" = "LV function & structure",
               "Obstruksi LVOT" = "LVOT obstruction",
               "Tanda vital & kapasitas aerobik" = "Vital signs & aerobic capacity",
               "Aritmia" = "Arrhythmia", "Henti jantung & kematian" = "Cardiac arrest & death")
luaran_en <- c("Gradien LVOT istirahat" = "Resting LVOT gradient",
               "Gradien LVOT provokasi" = "Provoked LVOT gradient",
               "HR maks (x/menit)" = "Maximum HR (bpm)",
               "Puncak LVOT Valsava" = "Peak LVOT gradient, Valsalva",
               "Puncak LVOT istirahat" = "Peak LVOT gradient, rest",
               "Puncak LVOT pasca-latihan" = "Peak LVOT gradient, post-exercise",
               "VO2 maks (mL/kg/menit)" = "VO2 max (mL/kg/min)")
terjemah <- function(x, kamus) ifelse(x %in% names(kamus), kamus[x], x)

# Satu fungsi untuk dua bahasa
plot_arah <- function(kat, judul, nama_domain = NULL) {
  d <- agg
  d$kat <- factor(kat[as.integer(d$kategori)], levels = kat)
  if (!is.null(nama_domain)) d$domain <- terjemah(d$domain, nama_domain)
  ggplot(d, aes(x = domain, y = studi, fill = kat)) +
    geom_tile(colour = "white", linewidth = 1.2) +
    geom_text(aes(label = c("▼", "=", "▲")[as.integer(kat)]), colour = "white", size = 6) +
    scale_fill_manual(values = setNames(c("#ca3737", "#9a9a9a", "#032f3c"), kat), drop = FALSE) +
    labs(x = NULL, y = NULL, fill = NULL, title = judul) +
    theme_minimal(base_size = 12) +
    theme(legend.position = "bottom", legend.direction = "vertical",
          axis.text.x = element_text(angle = 15, hjust = 1), panel.grid = element_blank())
}
p <- plot_arah(kat_en, "Effect direction plot: HIT in HCM", domain_en)      # untuk jurnal
ggsave("gambar-19-effect-direction.png", p, width = 8, height = 4.8, dpi = 250, bg = "white")
p_id <- plot_arah(kat_id, "Effect direction plot: HIT pada HCM")             # bahasa Indonesia
ggsave("gambar-19-effect-direction-id.png", p_id, width = 8, height = 4.8, dpi = 250, bg = "white")

# --- 6. Forest plot TANPA estimasi gabungan (boleh di SWiM: menampilkan, bukan menggabung)
kon$domain_en <- terjemah(kon$domain, domain_en)
kon$luaran_en <- terjemah(kon$luaran, luaran_en)
fk <- metagen(TE = yi, seTE = sqrt(vi), studlab = paste0(studi, ": ", luaran_en), data = kon,
              sm = "SMD", subgroup = domain_en, common = FALSE, random = FALSE,
              overall = FALSE, overall.hetstat = FALSE, hetstat = FALSE, test.subgroup = FALSE)
forest(fk, leftcols = "studlab", leftlabs = "Study: outcome", rightcols = c("effect", "ci"),
       smlab = "Hedges' g", label.left = "Favours comparator", label.right = "Favours HIT*",
       print.subgroup.name = FALSE, filename = "gambar-19-forest-tanpa-pooling.png", width = 10)
# Versi bahasa Indonesia
fk_id <- update(fk, studlab = paste0(studi, ": ", luaran), subgroup = domain)
forest(fk_id, leftcols = "studlab", leftlabs = "Studi: luaran", rightcols = c("effect", "ci"),
       smlab = "Hedges' g", label.left = "Mendukung pembanding", label.right = "Mendukung HIT*",
       print.subgroup.name = FALSE, filename = "gambar-19-forest-tanpa-pooling-id.png", width = 10)
# *Untuk luaran yang 'turun = baik' (mis. gradien LVOT), arah sumbu dibaca terbalik:
#  jelaskan di keterangan gambar.
