# MetaInclusa: panduan memasang, mengedit, dan merawat modul

MetaInclusa adalah modul tutorial systematic review dan meta-analisis dengan R di
`https://muhana-ilyas.com/teaching/meta-analisis/`. Semua berkas sudah ada di repositori ini pada
branch `fitur/meta-analisis`. Panduan ini menjelaskan cara memasangnya, mengeditnya dari admin, dan
merawatnya.

---

## 1. Memasang ke situs (sekali saja)

Situs Anda dibangun Astro dan dipublikasikan otomatis setiap ada perubahan di branch `main`.

### Cara A: GitHub Desktop (tanpa terminal)

1. Salin folder `muhana-ilyas.com` dari paket ini menggantikan folder repositori lokal Anda,
   **atau** (lebih aman) buka folder ini di GitHub Desktop lewat **File → Add local repository**.
2. Di GitHub Desktop, pilih branch `fitur/meta-analisis` (sudah berisi semua perubahan dalam beberapa commit).
3. Klik **Publish branch**, lalu **Create Pull Request**. Di github.com, periksa daftar berkas lalu klik
   **Merge pull request**.
4. Tunggu sekitar 1–2 menit sampai Cloudflare Pages (atau GitHub Actions ke Hostinger) selesai membangun.
5. Buka `https://muhana-ilyas.com/teaching/` (banner MetaInclusa ada di atas) dan
   `https://muhana-ilyas.com/teaching/meta-analisis/`.

### Cara B: terminal

```bash
cd muhana-ilyas.com
git checkout fitur/meta-analisis
npm install
npm run test:metainclusa   # 1.648 + 63 angka dibandingkan dengan R, harus 0 berbeda
npm run build           # harus "Complete!"
git push -u origin fitur/meta-analisis
# lalu buat pull request dan merge ke main
```

### Berkas yang ditambahkan atau diubah

| Berkas | Isi |
|---|---|
| `src/pages/teaching/meta-analisis/` | Halaman utama, tutorial (`[id].astro`), kalkulator, Forest Plot Generator, NMA, risiko bias, PRISMA |
| `src/lib/metainclusa/` | Mesin statistik (`engine.mjs`, `stats.mjs`, `nma.mjs`), gambar SVG (`plots.mjs`), antarmuka alat, kalkulator, data contoh, helper halaman |
| `src/components/metainclusa/` | Navigasi modul, breadcrumb, kotak sitasi, bingkai halaman alat |
| `src/styles/metainclusa.css` | Gaya modul (memakai warna situs, termasuk mode gelap) |
| `content/metainclusa/*.md` | 23 tutorial (bisa diedit di admin) |
| `content/settings/metainclusa.json` | Teks halaman utama, sitasi, banner Teaching, FAQ (bisa diedit di admin) |
| `public/uploads/files/metainclusa/` | 20 skrip R, 16 dataset CSV, ZIP semua skrip dan data |
| `public/uploads/images/metainclusa/` | 32 gambar hasil R (WebP) |
| `public/admin/config.yml` | Menu admin baru: *MetaInclusa: Tutorial* dan *Settings → MetaInclusa* |
| `src/content.config.ts` | Skema koleksi `metainclusa` |
| `src/layouts/Base.astro` | Opsi `lang` (halaman berbahasa Indonesia) dan `wide` (halaman alat lebih lebar) |
| `src/pages/teaching.astro` | Banner MetaInclusa di bagian atas halaman Teaching |
| `scripts/metainclusa-*` | Uji mesin terhadap R, skrip nilai acuan R, pengubah penanda gambar |

Tidak ada layanan berbayar, basis data, atau server baru. Semua alat berjalan di browser pengunjung.

---

## 2. Mengedit dari admin (`/admin`)

### Teks halaman utama, sitasi, banner, FAQ
**Settings → MetaInclusa: halaman utama dan pengaturan.**

- **Banner di atas halaman Teaching**: matikan centang *Tampilkan banner* untuk menyembunyikan.
- **Cara mengutip MetaInclusa**: *Status* saat ini menyatakan artikel sedang dalam telaah sejawat di jurnal
  ilmiah (sengaja tanpa nama jurnal). Setelah artikel terbit, ganti APA, Vancouver, dan BibTeX dengan sitasi
  artikel, lalu kosongkan *Status*. Kotak sitasi di semua halaman ikut berubah.
- **Versi MetaInclusa** dan **Riwayat versi**: naikkan nomor versi (1.0 → 1.1) setiap rilis yang mengubah isi
  atau hasil, tambahkan satu baris di paling atas *Riwayat versi*, dan samakan nomor versi di sitasi.
- **Lisensi, penafian, penggunaan AI, merek**: tampil di bagian bawah halaman utama. Kode MIT, teks dan
  gambar CC BY 4.0. Jangan hapus kalimat penggunaan AI selama isinya masih dibuat dengan bantuan AI.
- **Kalimat versi paket yang diuji**: perbarui setiap kali Anda menguji ulang kode (lihat bagian 4).

### Mengedit atau menambah tutorial
**MetaInclusa: Tutorial.** Daftar dikelompokkan per level.

- **Level** dan **Urutan dalam level** menentukan posisi di jalur belajar dan tombol
  *Sebelumnya/Berikutnya*.
- **Skrip R** dan **Dataset**: unggah file baru atau tulis nama file yang sudah ada.
- **Contoh di Forest Plot Generator**: bila diisi, muncul kotak *Coba sendiri* di bawah tutorial.
- **Isi tutorial** (Markdown):
  - Kode R: tombol *code block*, pilih bahasa `r`.
  - Rumus: `$\tau^2$` di dalam kalimat, atau `$$ ... $$` di baris tersendiri.
  - Blok `<figure>…</figure>` yang sudah ada boleh dibiarkan. Untuk gambar baru, unggah ke
    `public/uploads/images/metainclusa/` (sebaiknya WebP, lebar maksimal 1400 px).
- Centang **Draf** untuk menyembunyikan tutorial tanpa menghapusnya.

Nama file tutorial menjadi alamatnya: `content/metainclusa/swim.md` → `/teaching/meta-analisis/swim/`.
Jangan mengganti nama file tutorial yang sudah dibagikan, karena tautannya akan putus.

### Menambahkan MetaInclusa ke menu atas (opsional)
**Settings → Site, profile and menu → Top menu**, tambahkan item *Label*: `Meta-Analisis`,
*Link*: `/teaching/meta-analisis/`. Tanpa ini pun, menu **Teaching** tetap aktif saat pengunjung
berada di halaman MetaInclusa.

---

## 3. Menambah dataset contoh ke Forest Plot Generator

1. Simpan CSV di `public/uploads/files/metainclusa/data/`.
2. Tambahkan entri di `src/lib/metainclusa/datasets.mjs` (salin entri yang mirip; isi `type`, `measure`,
   `method`, nama kolom di `map`, dan `source`).
3. Tambahkan pilihan yang sama di `public/admin/config.yml` (field `generator` koleksi `metainclusa`).

---

## 4. Memperbarui ketika R atau paket `meta` berubah versi

Paket `meta` cukup sering mengubah nilai bawaan (lihat bagian *Versi itu penting* di halaman utama).
Sekitar setiap 6 bulan:

1. Pasang versi terbaru: `install.packages(c("meta", "metafor", "netmeta"))`.
2. Jalankan ulang semua skrip di `public/uploads/files/metainclusa/r/` (dari folder kerja kosong).
   Periksa angka di tutorial masih sama; bila berbeda, perbarui teks tutorial terkait.
3. Buat ulang nilai acuan dan uji mesin generator:
   ```bash
   Rscript scripts/metainclusa-ref.R
   Rscript scripts/metainclusa-ref-nma.R
   npm run test:metainclusa
   ```
   Bila ada angka berbeda, kemungkinan nilai bawaan paket berubah; sesuaikan `src/lib/metainclusa/engine.mjs`.
4. Perbarui *Kalimat versi paket yang diuji* di admin.

Catatan uji: penaksir Paule-Mandel di R (metafor) berhenti pada toleransi `uniroot` sekitar 1e-4,
sedangkan generator menyelesaikan persamaannya secara eksak, sehingga angka PM bisa berbeda di
desimal keempat. Untuk DL, `meta` memakai metode Jackson untuk CI τ²; generator memakai Q-profile.

---

## 5. Gambar hasil R untuk tutorial (dua bahasa)

Gambar di `public/uploads/images/metainclusa/` dibuat oleh skrip R yang sama (perintah `forest(..., filename = ...)`,
`png()`, atau `ggsave()`), lalu dikonversi ke WebP (lebar maksimal 1400 px). Isi tutorial yang berlaku ada di
`content/metainclusa/*.md` (edit di admin atau langsung di berkas). Bila menulis draf dengan penanda
`[[fig:nama-file|teks alternatif|keterangan]]`, jalankan
`python3 scripts/metainclusa-build-content.py <folder-draf> content/metainclusa` untuk mengubahnya menjadi
`<figure>` lengkap dengan ukuran gambar.

**Label bahasa Inggris dan Indonesia.** Gambar utama berlabel bahasa Inggris (bawaan paket R, siap jurnal).
Versi berlabel Indonesia disimpan dengan akhiran `-id`, misalnya `gambar-05-forest-rr.webp` dan
`gambar-05-forest-rr-id.webp`. Halaman tutorial otomatis menampilkan tombol **English (untuk jurnal) |
Indonesia** di atas setiap gambar yang punya pasangan `-id`; pilihan pembaca diingat di browser.
Di skrip R, versi Indonesia dibuat dengan `forest_id()` dari `r/label-indonesia.R` (forest plot paket meta)
atau dengan mengganti `xlab`/`ylab` (plot lain). Alat web (generator, NMA, risiko bias, PRISMA) punya pilihan
*Bahasa label gambar* sendiri; teksnya ada di `FIG_TEXT` pada `src/lib/metainclusa/plots.mjs`.
