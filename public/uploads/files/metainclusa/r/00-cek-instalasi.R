# =====================================================================
# MetaInclusa | 00. Cek instalasi dan pasang paket
# https://muhana-ilyas.com/teaching/meta-analisis/instalasi/
# Lisensi: MIT (bebas dipakai, diubah, dan dibagikan; mohon sebutkan sumber)
# =====================================================================

# 1. Versi R yang sedang Anda pakai
R.version.string

# 2. Pasang paket yang dipakai di seluruh tutorial (cukup SEKALI per komputer).
#    Butuh internet. Jika muncul pertanyaan "Do you want to install from sources...?",
#    ketik  no  lalu Enter.
install.packages(c("meta", "metafor", "netmeta", "readxl", "robvis", "estmeansd"))

# 3. Muat paket (lakukan SETIAP kali membuka RStudio)
library(meta)
library(metafor)

# 4. Catat versi paket untuk bagian Metode naskah Anda
packageVersion("meta")
packageVersion("metafor")

# 5. Tes kecil: kalau baris ini menampilkan hasil, instalasi Anda berhasil
m <- metaprop(event = c(12, 30, 8), n = c(40, 110, 25),
              studlab = c("Studi A", "Studi B", "Studi C"))
m
