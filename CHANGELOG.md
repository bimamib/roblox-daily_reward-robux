# Changelog

Semua perubahan penting pada RbxDaily dicatat di sini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan
penomoran versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).
Pemetaan versi ke commit ada di `docs/GIT-TAGS.md`.

## [Belum dirilis]

Belum ada perubahan setelah 1.1.5.

## [1.1.5] - 2026-12-06

### Diperbaiki

- Halaman Users: border baris pengguna terlihat di mode terang (memakai warna
  tema `--border`, bukan `border-white/10` yang hanya terlihat di latar gelap).
- Kolom tanggal dan jam: jarak ikon kalender dan ikon jam ke tepi kanan disamakan
  dengan jarak teks ke tepi kiri (12px, seperti kolom lain). Jarak bawaan HeroUI
  di sisi ikon dinetralkan.
- Ukuran huruf 16px untuk kolom isian kini hanya berlaku di layar sentuh (agar
  iPhone tidak memperbesar halaman sendiri), bukan di setiap layar sempit.
  Jendela sempit di komputer kembali 14px dan tidak lagi terasa terlalu besar.

## [1.1.4] - 2026-12-04

### Diubah

- Dialog "Isi Absensi Sebelumnya": kolom tanggal dan jam kembali terpisah
  (DatePicker dengan kalender, TimeField 24 jam) dan **berdampingan** di desktop
  maupun HP. Kolom jam menyesuaikan isinya, kolom tanggal memakai sisa lebar.
- Menghapus salah satu kolom saat mengetik tidak lagi ikut menghapus yang lain
  (logika dipisah ke `useDateTimeParts`).

### Diperbaiki

- Susunan baru tetap menjaga kolom di atas keyboard (dialog menempel di atas
  layar sentuh, kolom di bagian atas dialog, penjelasan di bawah), sehingga
  dialog tidak terdorong naik seperti di v1.1.2.

## [1.1.3] - 2026-12-03

### Diubah

- Dialog "Isi Absensi Sebelumnya": tanggal dan jam digabung menjadi satu kolom
  DatePicker HeroUI (kalender dengan pemilih tahun, kolom jam di popover), format
  24 jam, tanpa nol di depan yang dipaksakan, tanpa tampilan zona waktu.
- Urutan dialog: kolom isian di atas, penjelasan di bawah.

### Diperbaiki

- iPhone: dialog tidak lagi terdorong ke atas saat mengetik tanggal atau jam.
  Penyebabnya, kolom tanggal/jam berada di bawah tepi atas keyboard saat
  disentuh, sehingga iOS menggeser halaman. Kini kolom berada di atas dan dialog
  selalu menempel di atas layar sentuh, sehingga kolom sudah terlihat sebelum
  keyboard muncul.
- Kolom jam di dalam popover disembunyikan di layar sentuh (akan tertutup
  keyboard); jam diisi lewat kolom utama.

### Dihapus

- Kolom Jam terpisah pada dialog (digantikan satu kolom tanggal+jam).

## [1.1.2] - 2026-12-02

### Diperbaiki

- iPhone: zoom otomatis saat kolom disentuh dicegah dengan lapisan pengaman.
  Ukuran teks 16px di layar sempit kini juga diatur langsung oleh class komponen
  (`text-base md:text-sm`), tidak hanya oleh CSS global, dan aturan global
  mencakup segmen tanggal/jam (`role="spinbutton"`, `contenteditable`).
- iPhone: dialog yang berisi kolom isian digeser sesuai pergeseran area terlihat
  saat keyboard terbuka, agar tidak terdorong keluar layar.
- CSS mobile disatukan menjadi satu blok di `globals.css` (menggantikan beberapa
  blok yang ditempel bertahap) beserta perintah pemeriksaannya.

## [1.1.1] - 2026-12-02

### Diperbaiki

- iPhone: dialog tidak lagi terdorong ke atas saat mengetik tanggal atau jam
  secara manual. Dialog menjadi area gulir setinggi area yang terlihat (sehingga
  yang digulir adalah dialog, bukan halaman latar), dan menempel di atas layar
  selama keyboard terbuka. Berlaku juga untuk dialog "Laporkan map".
- Jarak kiri dan kanan kolom tanggal dan jam disamakan dengan input lain (12px).
- Judul "Kapan terakhir absen?" memakai warna yang sama dengan label lain.

## [1.1.0]

### Diubah

- Dialog "Isi Absensi Sebelumnya" memakai DatePicker (kalender dan pemilih tahun)
  dan TimeField HeroUI sebagai pengganti kolom tanggal/jam bawaan browser.
  Kolom tanggal dan jam sama tinggi dan membulat, ikon kalender dan jam sama,
  tanggal di masa depan tidak bisa dipilih, dan ada pratinjau tanggal lengkap.

### Dihapus

- Gaya khusus `field-datetime` untuk `datetime-local` (tidak dipakai lagi).

## [1.0.1] - 2026-11-29

### Diperbaiki

- iPhone: halaman tidak lagi membesar sendiri saat kolom isian disentuh (teks
  kolom 16px di layar sentuh dan layar sempit, tetap 14px di desktop). Ini juga
  memperbaiki daftar Select yang tidak tampil saat halaman sedang membesar.
- Kolom tanggal/jam pada dialog "Isi Absensi Sebelumnya" dibuat setinggi dan
  selebar kolom lain (iOS menggambarnya lebih tinggi dan melebar).
- Batas maksimum kolom tanggal ditetapkan sekali saat dialog dibuka, tidak lagi
  berubah tiap detik saat picker tanggal terbuka.

## [1.0.0] - 2026-11-18

Rilis publik pertama. Situs sudah di-deploy.

### Ditambahkan

- Tombol "Buka di Roblox" di detail map. Tautan hanya dipakai bila mengarah ke
  roblox.com (URL map buatan admin diperiksa dulu).
- Font SF Pro dimuat lewat `next/font/local` (beberapa berkas ketebalan).
- Indikator proses (putaran) pada tombol check-in dan "Isi Absensi Sebelumnya".
- Pengaturan region fungsi Vercel (`vercel.json`, Tokyo) agar dekat dengan
  database.
- Banner "Perubahan berhasil disimpan." di daftar map admin.

### Diubah

- Setelah menyimpan map atau reward, admin kembali ke daftar map.
- Panah teks diganti ikon `ArrowRight`/`ArrowLeft` (kartu map, dashboard, tautan
  fase).
- Halaman detail map memuat data secara paralel, dan check-in mengecek login dan
  map bersamaan (lebih sedikit tahap bolak-balik ke database).
- Batas waktu transaksi check-in dan isi absensi dilonggarkan agar tidak
  terpotong saat database berjauhan.

### Diperbaiki

- Map admin tidak lagi dibatasi durasi 7, 14, atau 30 hari (sekarang 1 sampai 60
  hari). Memperbaiki galat "Data map tidak valid" saat menyimpan map berdurasi
  15 hari.
- Kesalahan validasi saat menyimpan map atau reward tampil dalam dialog, bukan
  layar galat.
- Garis pemisah hero beranda terlihat di tema terang.

## [0.9.0] - 2026-11-18

### Diperbaiki

- Focus ring: ring tebal bawaan HeroUI (3px, menempel di border) dinetralkan dan
  digantikan satu cincin seragam (2px, berjarak 2px) lewat satu aturan global.

## [0.8.0] - 2026-11-11

### Ditambahkan

- Aturan reset per map: harian UTC (00.00 UTC), harian waktu akun, atau 24 jam
  sejak klaim terakhir (streak putus jika lewat 48 jam). Dipilih saat menambah
  map dan dapat diubah admin di halaman Edit.
- Status check-in langsung: aturan reset, hitung mundur menuju check-in
  berikutnya, batas streak, dan peringatan jika streak terputus.
- "Isi Absensi Sebelumnya": pengguna yang sudah menjalankan map sebelum memakai
  RbxDaily dapat mengisi jumlah hari dan waktu absen terakhir. Hari yang diisi
  ditandai "diisi manual".
- Komponen `Badge` untuk Verified, durasi, dan target Robux; dipakai di kartu
  beranda (mengikuti tema) dan banner detail map.
- Migrasi database: kolom `resetMode` pada map dan `isBackfilled` pada log
  absensi.

### Diubah

- Percobaan pertama focus ring seragam di semua field (cincin 2px berjarak 2px);
  ring tebal bawaan HeroUI masih muncul dan baru dinetralkan di 0.9.0.
- Kesalahan yang dapat diduga pada aksi absensi dan laporan dikembalikan sebagai
  nilai (bukan dilempar), sehingga pesannya tampil jelas juga di produksi.
- Admin: validasi lebih ketat saat mengubah map (batas durasi 7/14/30 terlalu
  sempit, diperbaiki di 1.0.0).
- Lencana pada banner detail map memakai komponen bersama dengan kontras
  minimal 7:1.

### Diperbaiki

- Fase map: "Fase selanjutnya" kini berupa tautan (hanya fase aktif), ada
  tautan "Fase sebelumnya", dan ajakan "Lanjut ke Fase N" saat fase selesai.
- Admin dapat memilih parent phase di halaman Edit (mencegah parent diri sendiri
  dan rantai fase yang berputar).
- Ikon iPhone: apple touch icon 180x180 tanpa transparansi.
- Kartu map di beranda: emoji pada label Robux diganti ikon agar konsisten.

## [0.7.1]

### Diperbaiki

- Teks panjang tidak lagi merusak tata letak (word wrap) di dashboard, kartu
  map, detail map, dan tracker absensi.

## [0.7.0]

### Ditambahkan

- SEO: metadata per halaman, `sitemap.xml`, `robots.txt`, gambar pratinjau
  berbagi link, data terstruktur WebSite, dan ikon situs.

### Diubah

- Font diganti ke Inter (semua ketebalan memakai font asli).
- `getMapBySlug` di-cache per permintaan.

### Diperbaiki

- Garis fokus tipis pada kolom yang diisi dari saran browser (autofill).

## [0.6.0]

### Ditambahkan

- Footer dengan hak cipta dan jam berjalan.
- Kolom password dengan tombol tampil/sembunyikan (InputGroup).
- Pencarian langsung di beranda.

### Diubah

- Textarea dan form memakai struktur TextField/TextArea.

### Diperbaiki

- Border terpotong pada kolom password saat diisi password manager.

## [0.5.0]

### Ditambahkan

- Validasi link game Roblox (anti-phishing) dan pencegahan map duplikat.
- Laporan map oleh pengguna dan halaman review admin.
- Verifikasi map oleh admin, aktifkan/nonaktifkan map.

## [0.4.0]

### Ditambahkan

- Ikon aplikasi, logo, dan `site.webmanifest`.
- Class UI bersama (`lib/ui.ts`), tombol skeuomorphic, dan dialog HeroUI
  pengganti `alert`/`confirm`.
- Skrip `prisma/clear-data.ts`; seed demo tidak lagi berjalan otomatis.

### Diubah

- Ukuran field dan tombol mengikuti HeroUI v3.

## [0.3.0]

### Ditambahkan

- Sidebar + navbar, drawer mobile, dan penyempurnaan panel admin.

### Diperbaiki

- Kilatan layar saat berpindah tema.

## [0.2.0]

### Ditambahkan

- Tema terang/gelap dan target Robux pribadi pada kartu map.

### Diubah

- Penyempurnaan select, popover, dan variabel tema.

## [0.1.0]

### Ditambahkan

- Tracker absensi harian per map, reward pribadi, klaim Robux, status
  pengiriman, dan dashboard pengguna.
- Katalog map dengan pencarian dan filter durasi, serta autentikasi Supabase.
