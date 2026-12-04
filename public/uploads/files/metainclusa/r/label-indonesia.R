# =====================================================================
# MetaInclusa | Label bahasa Indonesia untuk forest plot paket meta
# https://muhana-ilyas.com/teaching/meta-analisis/dasar-r/
#
# Jurnal internasional memakai label bahasa Inggris: itu bawaan paket meta,
# jadi forest(m) sudah siap untuk naskah publikasi. Untuk skripsi, tesis,
# poster, atau presentasi berbahasa Indonesia, pakai forest_id(m) sebagai
# pengganti forest(m). Semua argumen forest() lain tetap bisa dipakai.
#
# Cara pakai (simpan berkas ini di folder kerja yang sama dengan skrip Anda):
#   source("label-indonesia.R")
#   forest_id(m)                                         # tampil di panel Plots
#   forest_id(m, filename = "forest-id.png", width = 10) # simpan gambar
#
# Diuji: meta 9.0-0. Lisensi: MIT (bebas dipakai dan diubah).
# =====================================================================

kamus_id <- c(
  "Study" = "Studi", "Events" = "Kejadian", "Total" = "Total", "Mean" = "Rerata",
  "Weight" = "Bobot", "Weight\n(common)" = "Bobot\n(tetap)", "Weight\n(random)" = "Bobot\n(acak)",
  "Proportion" = "Proporsi", "Mean Difference" = "Selisih rerata", "Experimental" = "Intervensi",
  "Control" = "Kontrol", "Odds Ratio" = "Odds ratio", "Risk Ratio" = "Risk ratio",
  "Hazard Ratio" = "Hazard ratio", "Risk Difference" = "Selisih risiko", "Correlation" = "Korelasi",
  "Standardised Mean\nDifference" = "Selisih rerata\nterstandar",
  "Incidence Rate" = "Laju insidens")

# Judul skala efek (smlab) menurut ukuran efek
skala_id <- c(PRAW = "Proporsi", PLOGIT = "Proporsi", PAS = "Proporsi", PFT = "Proporsi",
              PLN = "Proporsi", MRAW = "Rerata", MLN = "Rerata", MD = "Selisih rerata",
              SMD = "Selisih rerata\nterstandar", ROM = "Rasio rerata", OR = "Odds ratio",
              RR = "Risk ratio", HR = "Hazard ratio", RD = "Selisih risiko", COR = "Korelasi",
              ZCOR = "Korelasi", IRR = "Rasio laju insidens")

terjemah_id <- function(x) {
  if (is.null(x) || length(x) == 0) return(x)
  ada <- !is.na(x) & x %in% names(kamus_id)
  x[ada] <- kamus_id[x[ada]]
  x
}

forest_id <- function(x, ..., filename = NULL) {
  # Label bawaan diubah sementara, lalu dikembalikan seperti semula setelah gambar selesai
  lama <- settings.meta(text.common = "Model efek tetap", text.random = "Model efek acak",
                        text.predict = "Interval prediksi", print = FALSE)
  on.exit(settings.meta(lama))
  # 1. Teks baris gabungan disimpan di dalam objek meta, jadi diganti dulu
  x$text.common <- "Model efek tetap"
  x$text.random <- "Model efek acak"
  x$text.predict <- "Interval prediksi"
  if (!is.null(x$label.e) && x$label.e %in% c("", "Experimental")) {
    x$label.e <- "Intervensi"; x$label.c <- "Kontrol"
  }
  # Leave-one-out (metainf) dan kumulatif (metacum)
  if (inherits(x, c("metainf", "metacum"))) {
    if (!"main" %in% names(list(...)))
      return(forest_id(x, main = if (inherits(x, "metainf")) "Meta-analisis leave-one-out"
                                else "Meta-analisis kumulatif", ..., filename = filename))
  }
  x$studlab <- sub("^Omitting ", "Tanpa ", x$studlab)
  x$studlab <- sub("^Adding ", "Menambahkan ", x$studlab)
  x$studlab <- sub(" \\(k=", " (k = ", x$studlab)
  # 2. Gambar sekali di perangkat kosong untuk membaca judul kolom bawaan
  grDevices::pdf(NULL)
  f <- suppressWarnings(forest(x, ...))
  grDevices::dev.off()
  args <- list(...)
  # 3. Gambar ulang dengan judul kolom dan teks uji berbahasa Indonesia
  lab <- list(leftlabs = terjemah_id(f$leftlabs), hetlab = "Heterogenitas: ",
              label.test.overall.common = "Uji efek keseluruhan (efek tetap): ",
              label.test.overall.random = "Uji efek keseluruhan (efek acak): ",
              label.test.subgroup.common = "Uji perbedaan subgrup (efek tetap): ",
              label.test.subgroup.random = "Uji perbedaan subgrup (efek acak): ",
              details = FALSE)
  if (length(f$rightlabs) > 0) lab$rightlabs <- terjemah_id(f$rightlabs)
  if (is.null(args$smlab) && x$sm %in% names(skala_id)) lab$smlab <- unname(skala_id[x$sm])
  lab <- lab[setdiff(names(lab), names(args))]   # argumen Anda sendiri tetap didahulukan
  if (!is.null(filename)) lab$filename <- filename
  invisible(do.call(forest, c(list(x), args, lab)))
}
