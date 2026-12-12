# Tahap 1 — Produk, pengguna, dan keputusan membeli
28 November 2026 · Riset SIGRAK

**Pertanyaan bisnis.** Pekerjaan apa yang hari ini dimulai oleh guru, dipindahkan antaralat, lalu diperiksa ulang oleh kepala sekolah atau pengawas? SIGRAK perlu membuktikan bahwa setidaknya satu pekerjaan bisa selesai lebih praktis dari awal sampai hasilnya diterima. Keberhasilan bisa diukur lewat waktu total, jumlah pengisian ulang, koreksi yang diminta, dan pemakaian berikutnya.

## Dasar pembacaan

Pemilik mengonfirmasi repo `arumiforge/sigrak`. Dalam wawancara pembuka, ia menyebut sasaran berupa peralihan dari pekerjaan manual atau digital yang terasa rumit menjadi pekerjaan yang praktis di HP maupun laptop. Ia menyebut guru, kepala sekolah, dan pengawas sebagai pihak yang berlangganan. Ini masukan pemilik tentang pasar yang dituju. Pengalaman pengguna akhir akan diuji terpisah.

Pada putaran kedua, pemilik menyebut administrasi sekolah dan kelas, supervisi, monitoring, serta rekap. Ia juga menggambarkan beban mempelajari banyak alat daring yang tersebar saat ingin membuat kegiatan inovatif dan interaktif. Pemilik meminta agar riset menguji dua model pengawas, yaitu akses gratis sesuai syarat dalam draf dan langganan berbayar oleh pengawas. Belum ada contoh tugas bertanggal, durasi kerja, atau bukti pembayaran dari sekolah dalam wawancara ini.

Rancangan di repo menyasar SD dan MI di Indonesia, dengan Kudus sebagai lokasi uji awal. Di sisi guru, rancangan mencakup rencana pembelajaran (RPM), bank soal, lembar kerja (LKPD), gim kelas dan latihan TKA kelas VI. Di sisi sekolah, ada kehadiran, jurnal, asesmen, rapor, validasi dan supervisi. Guru dapat bekerja pada bagian tertentu saat sinyal lemah. Catatan progres menyebut perombakan teknis sedang berlangsung. Laporan ini memperlakukan spesifikasi sebagai rancangan dan menggunakan sumber pasar untuk membandingkannya. [Konsep produk](https://github.com/arumiforge/sigrak/blob/5f0116e57e062e5a055dfe776f71f522d5a06545/docs/final/product-concept.md) · [Status pengerjaan](https://github.com/arumiforge/sigrak/blob/5f0116e57e062e5a055dfe776f71f522d5a06545/docs/agent/PROGRESS.md)

| Peran | Pekerjaan untuk diamati | Keputusan ekonomi yang perlu dibuktikan |
|---|---|---|
| Guru kelas atau guru mapel | Dari persiapan pelajaran sampai pencatatan apa yang terjadi di kelas. Amati penggunaan HP saat mengajar dan laptop saat menyiapkan atau menyelesaikan dokumen. | Apakah guru mau membayar sendiri? Berkas atau hasil apa yang cukup berharga untuk membuatnya memperpanjang langganan? |
| Kepala sekolah atau madrasah | Memeriksa bukti, meminta perbaikan, menerima revisi, dan menyelesaikan rekap. | Apa yang dapat ia putuskan sendiri, siapa menyetujui pembelian, dan adakah anggaran yang memang dipakai untuk pekerjaan serupa? |
| Pengawas | Melihat kebutuhan beberapa sekolah binaan, memilih kunjungan atau tindak lanjut, lalu memeriksa hasil pembinaan. | Bedakan orang yang memakai, merekomendasikan, menyetujui, dan membayar. Tanyakan apa yang tetap berguna ketika hanya satu sekolah bergabung. |
| Operator | Menyiapkan data sekolah dan format, menerima rekap dan membantu saat terjadi masalah. | Masukkan waktu operator ke perhitungan. Penghematan bagi guru dapat disertai tambahan kerja bagi operator. |

## Harga yang dirancang dan pembanding yang sepadan

Draf mencantumkan Rp60.000 per guru per tahun ajaran, atau Rp50.000 jika sekolah berlangganan. Paket sekolah Rp100.000 per tahun ajaran mencakup akun kepsek dan operator. Fitur tambahan tertentu Rp50.000 per fitur per sekolah per tahun ajaran. Portal pengawas dirancang gratis setelah sedikitnya lima sekolah binaan berlangganan paket sekolah. Guru memasok kunci Gemini sendiri untuk pembuatan konten. Angka ini menjadi bahan pengujian harga dan beban aktivasi. [Draf harga SIGRAK](https://github.com/arumiforge/sigrak/blob/5f0116e57e062e5a055dfe776f71f522d5a06545/docs/drafts/marketing-site/pages/harga.md) · [Konteks produk](https://github.com/arumiforge/sigrak/blob/5f0116e57e062e5a055dfe776f71f522d5a06545/docs/agent/CONTEXT.md)

Contoh satu sekolah dengan sepuluh guru berbayar dan tanpa fitur tambahan menghasilkan **Rp600.000 per tahun ajaran** dalam draf SIGRAK. Rinciannya Rp100.000 dibayar sekolah dan Rp500.000 dibayar sepuluh guru. Pada pembanding Platform AI guru M, satu paket SD/MI untuk sepuluh guru dan satu admin tercantum Rp1.290.000 per semester, atau Rp2.580.000 untuk dua semester pada harga yang sama, termasuk kuota AI bersama. Pembelian terpusat, isi paket, biaya pendampingan dan penyiapan akses AI berbeda. Selisih harga tercantum belum menunjukkan pilihan pembeli. Harga Platform AI guru M

**Pertanyaan keberlanjutan usaha.** Untuk sepuluh sekolah dengan komposisi di atas, pendapatan kotor ilustratif Rp6 juta per tahun ajaran. Dengan harga tersebut, catat waktu dukungan per sekolah, penanganan akun guru, penagihan dan biaya memperoleh pelanggan. Pilot harus menguji apakah pendampingan berkurang setelah minggu pertama dan berapa guru yang tetap memakai produk. Contoh ini mengasumsikan seluruh sepuluh guru ikut di setiap sekolah. Belum ada data konversi, biaya, atau retensi untuk memperkirakan laba.
