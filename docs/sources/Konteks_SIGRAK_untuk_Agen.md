# Konteks SIGRAK untuk agen

Satu dokumen yang merangkum seluruh isi panduan riset SIGRAK: produk, pasar, aturan, model data, status validasi, dan sistem situs panduan. Dokumen ini disusun agar agen dapat menyesuaikan aplikasi yang sudah ada tanpa membuka repo.

Sumber: arumiforge/risetsigrak commit 41f31f9 · Bahan diperiksa 28–30 November 2026 · Disusun 7 Desember 2026

[Cara pakai](#untuk-agen)[Inti](#inti)[Aturan](#aturan)[Model domain](#model)[Status](#status)[Adaptasi](#adaptasi)[Terbuka](#terbuka)[Istilah](#istilah)[Riset](#d-riset)[Praktik](#d-praktik)[IFP](#d-ifp)[Kurikulum](#d-kurikulum)[Lapangan](#d-lapangan)[Sistem](#d-sistem)

## Cara memakai halaman ini

Halaman ini merangkum seluruh isi panduan riset SIGRAK dalam satu dokumen. Agen di sesi lain bisa memahami produk, temuan riset, aturan, model data, dan status validasinya tanpa membuka repo. Pakai halaman ini untuk menyesuaikan sistem aplikasi SIGRAK yang sudah ada dengan hasil riset.

### Urutan baca untuk agen

1. Baca [Inti dalam satu layar](#inti) dan [Aturan yang tidak boleh dilanggar](#aturan).
2. Pakai [Model domain gabungan](#model) dan [Daftar status](#status) sebagai kontrak data.
3. Ikuti [Prosedur adaptasi](#adaptasi) untuk membandingkan sistem yang ada dengan rancangan.
4. Buka bagian rinci ([bab riset](#d-riset), [praktik dan presensi](#d-praktik), [katalog IFP](#d-ifp), [kurikulum dan platform](#d-kurikulum), [riset lapangan](#d-lapangan), [sistem situs](#d-sistem)) hanya untuk fitur yang sedang dikerjakan.
5. Sebelum menjanjikan sesuatu kepada pengguna, periksa [Pertanyaan terbuka](#terbuka).

### Label status klaim

Setiap klaim diberi label. Perlakukan label sebagai bagian dari spesifikasi.

- sumber dinyatakan dokumen resmi, data publik, atau halaman penyedia.
- praktik praktik sekolah atau platform yang terdokumentasi, termasuk klaim pemilik produk.
- rancangan usulan SIGRAK atau peneliti. Belum dibangun atau belum diuji.
- perlu validasi belum terbukti. Jadikan konfigurasi, bukan aturan tetap.

Asal data: repo panduan `arumiforge/risetsigrak` commit `41f31f9` (2 Desember 2026). Bahan riset diperiksa 28–30 November 2026. Rancangan produk dibaca dari snapshot repo aplikasi `arumiforge/sigrak` commit `5f0116e5`, yaitu `docs/final/product-concept.md`, `content-engine.md`, `ifp-classroom.md`, dan `docs/drafts/marketing-site/pages/harga.md`. Halaman ini disusun 7 Desember 2026.

## Inti dalam satu layar

**SIGRAK** adalah rancangan aplikasi web untuk guru, kepala sekolah atau kepala madrasah, operator, dan pengawas SD dan MI di Indonesia. Pilotnya di Kabupaten Kudus, Jawa Tengah. Tujuannya membuat pekerjaan sekolah yang kini tersebar di kertas, ponsel, laptop, Excel, dan WhatsApp menjadi satu alur. Data cukup diisi sekali, lalu dipakai ulang oleh peran berikutnya.

1. **Rujukan aturan**berversi, bertanggal periksa
2. **KSP / Kurikulum Madrasah**keputusan dan program sekolah
3. **Rencana satu pertemuan**tujuan, bukti, kegiatan, bahan
4. **Kegiatan di kelas**IFP, satu perangkat, atau kertas
5. **Bukti belajar per murid**ditinjau guru, dengan kondisi bantuan
6. **Jurnal dan rekap**merujuk bukti, tanpa ketik ulang
7. **Supervisi dan tindak lanjut**kepala sekolah, lalu pengawas lintas sekolah

Pembeda yang diusulkan rancangan: pesaing kuat di administrasi harian, tetapi tidak ada yang menghubungkan seluruh rantai ini. Nilai SIGRAK ada pada perpindahan antarperan, bukan pada satu modul.

### Masalah yang diuji

Guru sudah tahu topik besok, tetapi belum tahu cara mengajarkannya. Bahan, pelaksanaan, rekap, dan laporan memakai alat yang berbeda, sehingga data yang sama diketik ulang. klaim pemilik perlu validasi

### Tiga pekerjaan pilot pertama

1. Menyiapkan satu pertemuan, menjalankannya di kelas, lalu mengisi jurnal di ponsel.
2. Mengoreksi satu ulangan sampai berkas siap untuk e-Rapor SD atau RDM.
3. Menyerahkan kelas saat guru berhalangan.

Ditambah satu alur: catatan kelas → supervisi → tindak lanjut → tampilan pengawas. Modul lain menyusul. rancangan

### Ukuran keberhasilan

Waktu aktif, waktu tunggu, perpindahan alat, dan pengisian ulang per peran sampai hasil *diterima* penerima. Target usulan: ≥3 dari 4 sekolah menghapus satu pengisian ulang, median waktu aktif lintas peran turun 30%, dan jumlah revisi tidak bertambah. perlu validasi

### Angka kunci

| Skala pasar | SD negeri 129.029 dan SD swasta 20.123 (Kemendikdasmen 2025). MI negeri 1.717 dan MI swasta 25.109 (BPS/EMIS 2025/2026). Total sekitar 176 ribu satuan. Kudus memiliki 570 SD/sederajat di 9 kecamatan. sumber |
| --- | --- |
| Harga draf | Guru Rp60.000 per tahun ajaran, atau Rp50.000 bila sekolahnya berlangganan. Paket sekolah Rp100.000 per tahun ajaran, sudah termasuk akun kepala sekolah dan operator. Add-on Rp50.000 per fitur per sekolah per tahun ajaran. Portal pengawas gratis setelah ≥5 sekolah binaan berlangganan. Guru memakai kunci Gemini sendiri (BYOK). rancangan |
| Pesaing terdekat | Modul jurnal Platform administrasi sekolah A gratis, paket Dasar 220 murid Rp462.000/tahun. Aplikasi jurnal guru L (paket Pro) Rp199.000/tahun. Paket SD/MI Platform AI guru M Rp1.290.000/semester. Aplikasi jurnal guru B, Generator modul ajar N, Ruang GTK. Ditambah cara kerja guru sendiri (buku, Excel, WhatsApp). sumber |
| Pustaka IFP | 120 konsep, 1.447 rujukan unik dari 7 platform (794 di antaranya lembar kerja), dan 83 profil game platform C. sumber |
| Praktik KOSP | 38 praktik dari 23 provinsi (SD 8, MI 11, SMP 19). Indeks 37 dokumen resmi. praktik |
| Panduan web | 40 halaman, 120 halaman rincian IFP, 13.704 referensi HTML yang diperiksa, dan 1.050 entri pencarian. Disajikan oleh Worker Cloudflare dengan login. |

## Aturan yang tidak boleh dilanggar

Aturan berikut muncul berulang di banyak bab. Sistem hasil adaptasi harus mematuhinya walaupun fitur yang dibangun berbeda.

1. **Skor game bukan bukti penguasaan.** Skor, bintang, posisi tali, laba simulasi, waktu, lencana, dan tayangan hanya masuk ringkasan sesi. Skor tim tidak boleh disalin menjadi bukti individu.
2. **Tidak ada data tidak sama dengan nol.** *Absen*, *belum teramati*, *belum dapat giliran*, dan *nilai kosong* dibedakan dari nol dan dari *tidak mampu*. Nilai kosong tidak boleh berubah menjadi nol saat diekspor.
3. **Data diisi sekali lalu dirujuk.** Jurnal, rekap, dan supervisi merujuk rencana dan bukti yang sudah ada. Pengisian ulang adalah metrik kegagalan utama.
4. **Koreksi menambah riwayat.** Nilai, presensi, dan uang dikoreksi lewat versi atau transaksi baru yang mencatat nilai lama, nilai baru, pengesah, dan alasan. Penerima langsung melihat versi terbaru.
5. **Selesai berbeda dengan diterima.** Berkas yang sudah diekspor belum tentu diterima aplikasi tujuan. Kompatibilitas e-Rapor SD atau RDM hanya boleh diklaim untuk versi format yang lulus uji.
6. **Aturan disimpan berversi.** Setiap rujukan mencatat penerbit, nomor, cakupan jenjang, tanggal berlaku, dan tanggal verifikasi. Perubahan aturan memicu daftar dokumen, ATP, dan rencana yang terdampak. Arsip tetap memakai versi aslinya.
7. **Data anak termasuk data spesifik** (UU 27/2022 PDP Ps 4 dan Ps 25). Pemrosesannya perlu persetujuan wali, dan biometrik perlu DPIA (Ps 34). Catatan BK dibatasi aksesnya serta dikecualikan dari bahan supervisi dan pemrosesan AI. Agregat untuk kelompok kecil dibatasi.
8. **Akses mengikuti peran.** Guru melihat data per murid di rombelnya. Kepala sekolah dan pengawas melihat ringkasan cakupan dan tindak lanjut. Keluarga hanya melihat data anaknya. Publik tidak melihat data per anak, agama, ketidakhadiran, saldo, atau nilai.
9. **AI hanya menyusun draf.** Hasil AI selalu ditinjau manusia dan ditautkan ke rujukan. Guru memasok kunci Gemini sendiri.
10. **Aplikasi tetap bisa dipakai saat luring atau dengan perangkat bersama.** ID dibuat di perangkat, antrean lokal dikirim secara idempoten, konflik antarperangkat diselesaikan guru, dan sinkron terakhir serta jumlah tertunda ditampilkan. Kertas selalu tersedia sebagai jalur cadangan yang setara.
11. **Uang sekolah dipisah per domain:** tabungan pribadi, sumbangan sukarela, anggaran kegiatan, dan dana operasional. Sumbangan tidak boleh punya target per anak, daftar tunggakan, atau pengingat yang mempermalukan. Langganan SIGRAK berada di luar BOS.
12. **Konten pihak ketiga hanya berupa tautan dan atribusi.** Adaptasi memakai soal, visual, dan rubrik milik SIGRAK sendiri, dengan kredit dan izin aset yang dicatat.
13. **SD dan MI didukung setara.** Istilah mengikuti jenis satuan (KSP atau Kurikulum Madrasah/KOM, e-Rapor SD atau RDM, KKG atau KKM). Mapel kekhasan madrasah dan KBC juga ditangani.
14. **Pesan ke keluarga dikirim hanya setelah guru mengonfirmasi**, hanya ke wali terverifikasi, dan ditahan sampai data tersinkron. Status kirim dicatat, dan pesan yang salah kirim bisa dikoreksi.

## Model domain gabungan

Entitas dikumpulkan dari semua bab. Kolom *Asal* menunjuk bagian rinci di halaman ini. Hampir semuanya masih rancangan, jadi bandingkan dengan skema sistem yang ada sebelum menambah tabel.

| Entitas | Isi minimum | Relasi dan aturan | Asal |
| --- | --- | --- | --- |
| Satuan | jenis SD atau MI, negeri atau swasta, wilayah, status 3T, jumlah murid | Menentukan istilah, format rapor, dan alur persetujuan. Pada SD swasta, penyetujunya bisa yayasan. | [riset](#d-riset), [kurikulum](#d-kurikulum) |
| Periode | tahun ajaran, semester, status aktif | Hanya satu periode yang aktif. Tagihan dihitung per tahun ajaran. | [platform](#d-kurikulum) |
| Akun dan peran | guru kelas atau mapel (agama, PJOK), wali kelas, kepala sekolah/madrasah, operator, bendahara, piket, pengawas, keluarga, komite, admin | Peran rangkap dicatat sebagai dua peran. Pengguna, penyetuju, dan pembayar dibedakan. | [riset](#d-riset), [lapangan](#d-lapangan) |
| Langganan | guru perorangan, paket sekolah, add-on per fitur, akses pengawas | Diskon guru berlaku bila sekolah aktif berlangganan. Akses pengawas dibuat sebagai aturan yang bisa dikonfigurasi: model A (ambang sekolah binaan) atau model B (paket pengawas). | [riset](#d-riset) |
| Murid dan rombel | ID internal, riwayat rombel per periode | Impor CSV dengan pratinjau (baru, pembaruan, duplikat, ditolak). Kode QR atau barcode memakai ID acak. | [presensi](#d-praktik) |
| Jadwal dan sesi kelas | rombel, mapel, guru, tanggal, langkah RPM, mode (IFP, satu perangkat, kertas) | Jadwal menjadi sumber sesi. Jurnal dibuat dari sesi tersebut. | [riset](#d-riset), [IFP](#d-ifp) |
| Rujukan | penerbit, nomor, jenis (peraturan, panduan, edaran, praktik), cakupan, berlaku, URL, tanggal verifikasi, pemeriksa | Ditautkan ke templat dan dokumen berversi. Rujukan yang belum terbukti diberi status "perlu dikonfirmasi". | [aturan](#d-praktik), [kurikulum](#d-kurikulum) |
| Dokumen KSP/KOM | versi, bagian (5), status, versi induk, penanggung jawab, diff | Statusnya draf → ditinjau → ditetapkan → diarsipkan. Mencatat penetapan, tetapi tidak menggantikan penetapan resmi. | [kurikulum](#d-kurikulum) |
| Program dan pemeriksaan | masalah, bukti dasar, tujuan, ukuran awal, target, penanggung jawab, keputusan | Keputusannya lanjut, ubah, atau hentikan. Pemeriksaan selalu memuat satu tindakan. | [kurikulum](#d-kurikulum) |
| Peta kurikulum | versi CP, fase, versi ATP, ID dan versi TP, posisi | Konsep IFP dihubungkan ke TP secara N–N per ATP sekolah dan dipetakan guru. Tidak ada pemetaan bawaan. | [IFP](#d-ifp) |
| Rencana satu pertemuan (RPM) | tujuan terukur, bukti ketercapaian, kegiatan, alasan pedagogis, bahan, pertanyaan pembuka, urutan berwaktu, alternatif, langkah remedial, catatan pascakelas | Dibuat dari jadwal besok. Pilihan "Biarkan otomatis" tersedia. Catatan pascakelas menjadi isi awal jurnal. | [bab 04](#d-riset) |
| Konsep dan rujukan IFP | lihat skema `pustaka-ifp.json` | Platform 1–N tautan sumber, rujukan N–1 konsep, dan profil game 0..1 per rujukan. | [IFP](#d-ifp) |
| Paket kegiatan, bank soal, butir, rubrik | ID dan versi, kesulitan, indikator TP, media, alternatif cetak | Versi dikunci saat sesi dimulai. Setiap perubahan sesudahnya menjadi draf baru. Tautan berbagi memisahkan hak buka dari hak kelola dan punya kedaluwarsa. | [IFP](#d-ifp) |
| Bukti | ID bukti, butir, subjek (tim atau murid), urutan percobaan, cara jawab, hasil per komponen, bantuan, sumber data, penanda diamati langsung, rombel dan versi saat kegiatan | Status hanya berasal dari bukti individu yang sudah ditinjau. Bukti tim disimpan terpisah. | [IFP](#d-ifp), [bab 05](#d-riset) |
| Tinjauan dan tindak lanjut | status, peninjau, tanggal cek ulang, tindakan, sesi lanjutan | Tindak lanjut muncul pada pertemuan berikutnya. Pusat Tindak Lanjut menampilkannya sesuai peran. | [IFP](#d-ifp) |
| Jurnal | sesi, bagian yang terlaksana (bisa sebagian), perubahan, rujukan ke bukti | Jurnal yang lengkap tidak berarti materi tercakup atau anak berkembang. | [bab 05](#d-riset) |
| Presensi | kejadian: sekolah, murid, sasaran (gerbang atau sesi), sumber, perangkat atau petugas, waktu perangkat, waktu server, ID idempoten | Satu hasil per murid per sesi, dengan riwayat koreksi dan penyetuju. Jam tiba dan kehadiran di pelajaran dipisah. | [presensi](#d-praktik) |
| Nilai, rekap, dan ekspor | leger, versi nilai, pemetaan mapel dan rombel, versi format tujuan | Statusnya siap diperiksa → berkas diekspor → diterima aplikasi tujuan. Bagian manual mendapat lembar pendamping. | [aturan](#d-praktik) |
| Supervisi | catatan yang dipilih kepala sekolah, masukan, tindak lanjut guru | Pengawas melihat sekolah yang perlu pendampingan, hanya sesuai izin sekolah. | [bab 03](#d-riset) |
| Serah terima | kelas, waktu, pendamping, instruksi, bahan, cara lapor, status | Untuk guru berhalangan, lomba, dan alur ke operator atau bendahara. Ukur menit sampai pengganti menerima. | [praktik](#d-praktik) |
| Kegiatan, lomba, dan edisi | juknis, sumber, tanggal periksa, syarat, peserta, pendamping | Status peserta dipisah: latihan, izin keluarga, konfirmasi panitia, mundur. | [bab 10](#d-praktik) |
| Undangan dan izin keluarga | satu tindakan, ringkasan keputusan, kontak penanggung jawab | Statusnya dibagikan, tanggapan diterima, atau izin diberikan. Izin dihubungi tidak sama dengan izin publikasi. | [bab 06–07](#d-praktik) |
| Ledger dana | domain, pemilik dana, transaksi, bukti, persetujuan | Hanya bisa ditambah (append-only). Pembatalan atau perpindahan murid menerbitkan rincian pengembalian. | [bab 07](#d-praktik) |
| Catatan perkembangan | gerak, seni, keagamaan, BK | Bersifat privat. BK diberi akses terbatas dan dikecualikan dari supervisi dan AI. | [bab 10](#d-praktik) |
| Konten kolaboratif | versi, catatan perubahan, kredit dan lisensi per aset, pemakaian AI | Alurnya usulan → telaah → uji kelas → terbit. Usulan yang diperdebatkan menjadi dua variasi berlabel konteks. | [bab 09](#d-praktik) |
| Catatan lapangan | lihat skema kejadian | Dipakai untuk modul validasi. Data narasumber tetap disimpan lokal. | [lapangan](#d-lapangan) |

## Daftar status

Pakai nilai-nilai ini sebagai enum. Nilai yang ditandai *dapat diatur* masih berupa hipotesis.

| Objek | Nilai | Catatan |
| --- | --- | --- |
| Bukti per murid per TP | Mandiri · Dengan bantuan · Perlu penguatan · Belum teramati (+ absen) | "Mandiri pada satu kesempatan" naik menjadi "Mandiri konsisten" setelah ada 2 bukti individu sebanding pada hari berbeda tanpa bantuan (dapat diatur). |
| Status per tujuan di kelas | sudah diajarkan · n anak perlu latihan · n anak belum punya bukti | Bisa jamak sekaligus. |
| Presensi per sesi | hadir · sakit · izin · alpa · belum diperiksa | Terlambat dicatat terpisah. Jam tiba adalah kejadian tersendiri. |
| Paket soal atau kuis | Draf → Perlu diperiksa → Siap untuk kelas (terkunci) → Sesi aktif → Selesai | Setiap perubahan pada paket yang terkunci menjadi draf baru. |
| Ronde Tarik Tambang | Siap → Menjawab → Ditutup → Pembahasan → Selesai | Pemenang ditentukan ketepatan, bukan kecepatan. Kedua tim menjawab soal yang sama. |
| Dokumen KSP/KOM | draf → ditinjau → ditetapkan → diarsipkan | Koreksi atas versi yang sudah ditetapkan menjadi draf revisi. |
| Ekspor rapor | siap diperiksa → berkas diekspor → diterima aplikasi tujuan | Diuji per versi e-Rapor SD dan RDM. |
| Serah terima ke operator atau bendahara | diproses · perlu dilengkapi · diterima · ditolak / belum dapat ditindaklanjuti | Setiap status mencantumkan pemilik tindakan. |
| Undangan keluarga | dibagikan · tanggapan diterima · izin diberikan | Jumlah pesan terkirim tidak mengukur pemahaman keluarga. |
| Peserta lomba | latihan · izin keluarga · menunggu konfirmasi panitia · mundur | Status dipisah, tidak digabung menjadi satu. |
| Pelaksanaan kegiatan | terlaksana · sebagian · batal karena jadwal · batal karena berat | Pelaksanaan sebagian memicu peninjauan target semester. |
| Komitmen calon pembeli | minat · jadwal uji · pembelian | Minat saja belum menjadi bukti. |

## Prosedur adaptasi ke sistem yang sudah ada

1. **Inventaris.** Daftar entitas, peran, status, dan alur yang sudah ada di sistem target. Catat juga format ekspor dan integrasinya.
2. **Petakan.** Untuk setiap baris [Model domain gabungan](#model), beri penanda *ada*, *sebagian*, atau *belum ada*, lalu catat nama padanannya di sistem target. Jangan membuat tabel kembar bila padanannya sudah ada.
3. **Uji aturan.** Periksa setiap butir [Aturan yang tidak boleh dilanggar](#aturan) terhadap perilaku sistem yang sekarang. Pelanggaran aturan 1, 2, 3, 7, dan 8 diprioritaskan karena menyangkut kebenaran data murid.
4. **Urutkan sesuai pilot.** (1) Persiapan → kelas → jurnal ponsel. (2) Catatan kelas → supervisi → tindak lanjut. (3) Koreksi → rekap → ekspor rapor. (4) Serah terima kelas. Presensi mulai dari daftar kelas web. QR atau barcode ditambahkan hanya bila jam tiba dibutuhkan.
5. **Jadikan hipotesis sebagai konfigurasi.** Contohnya ambang lima sekolah untuk pengawas, ambang "mandiri konsisten", harga, dan istilah SD/MI. Jangan mengunci model A atau B sebelum ada data komitmen.
6. **Pasang pengukuran.** Catat waktu sampai siap mengajar, rencana yang terlaksana, pengisian ulang, perpindahan alat, cakupan bukti (contoh: "18/24 punya bukti, 3 absen, 3 hadir tanpa bukti"), dan pemakaian bukti oleh pimpinan.
7. **Tandai klaim di antarmuka.** Label kurikulum dari penyedia game adalah klaim sumber yang perlu diperiksa guru. Klaim efektivitas memerlukan pembanding.
8. **Laporkan celah** dalam bentuk keputusan konkret yang menyebut peran, kejadian, atau pilihan. Lihat [Pertanyaan terbuka](#terbuka).

Bila agen menemukan perbedaan antara halaman ini dan repo aplikasi `arumiforge/sigrak` yang lebih baru, ikuti kode aplikasi untuk perilaku yang sudah berjalan. Ikuti halaman ini untuk alasan riset, batas klaim, dan status validasi.

## Pertanyaan terbuka dan status validasi

### Tugas lapangan yang belum selesai

- **V-01 persiapan mengajar.** Instrumen siap, tetapi masih menunggu satu narasumber guru dan satu topik yang baru diajarkan.
- **Uji penggunaan di kelas dan rekap.** Menunggu jadwal dan izin sekolah.
- **Dua model akses pengawas.** Menunggu pengawas dan calon pembeli.
- **Uji presensi.** Riset pustaka selesai. Menunggu sekolah pilot.
- **Verifikasi alur produksi situs panduan.** Masih perlu Turnstile langsung dan sesi admin yang diizinkan.

### Belum terbukti

- Kesediaan membayar guru, sekolah, dan pengawas, serta konversi, retensi, dan biaya dukungan.
- Penghematan waktu nyata dibandingkan Platform administrasi sekolah A gratis dan cara kerja guru sendiri.
- Versi format, kolom, dan penerimaan e-Rapor SD dan RDM di sekolah pilot.
- KMA 512/2026 (KBC), Kepdirjen Pendis 9941/2025, kalender MI Kudus, dan aturan karya wisata Kudus.
- Kebutuhan jam tiba, jenis kode pada kartu yang sudah ada, kinerja pengenalan wajah pada anak, kelayakan pos BOS, dan tarif pesan.
- Apakah guru membuka ponsel saat mengajar. Bila tidak, alur dipertahankan pendek dan versi cetak didahulukan.

## Istilah

CP · ATP · TP

Capaian Pembelajaran per mapel dan fase (SD/MI fase A–C) · Alur Tujuan Pembelajaran · Tujuan Pembelajaran.

KSP · KOSP · KOM

Kurikulum Satuan Pendidikan (panduan revisi 2025) · Kurikulum Operasional Satuan Pendidikan (panduan 2022) · Kurikulum Operasional Madrasah. KMA 1503/2025 memakai istilah "Kurikulum Madrasah".

RPM

Rencana pembelajaran di SIGRAK, yaitu rencana satu pertemuan.

Kokurikuler · 7KAIH · KBC

Pengganti posisi P5 · 7 Kebiasaan Anak Indonesia Hebat · Kurikulum Berbasis Cinta (Panca Cinta) di madrasah.

IFP

Interactive Flat Panel, papan layar sentuh di kelas.

e-Rapor SD · RDM

Rapor resmi SD yang terhubung Dapodik · Rapor Digital Madrasah.

Dapodik · EMIS · ARKAS · e-RKAM

Data pokok sekolah · data madrasah · aplikasi RKAS BOS sekolah · RKAM madrasah.

BOSP · BOS Madrasah

Dana operasional (Permendikdasmen 8/2026 · Kepdirjen Pendis 944/2026).

KKG · KKM · MGMP

Kelompok kerja guru SD · kelompok kerja madrasah · musyawarah guru mapel.

POPDA · MAPSI

Pekan olahraga pelajar daerah · lomba mata pelajaran PAI dan seni Islami.

TKA · 3T · DPIA

Tes Kemampuan Akademik · daerah tertinggal, terdepan, terluar · penilaian dampak pelindungan data.

Kudus

Kabupaten di Jawa Tengah, lokasi pilot. Ada 570 SD/sederajat. Perda Kudus 2/2024.

## Bagian rinci

Enam bagian berikut merangkum isi repo per kelompok naskah. Bagian ini lebih padat daripada naskah aslinya, tetapi angka, nama aturan, ID, dan status klaim tetap dipertahankan.

## Riset pasar dan rancangan awal (bab 00–05)

Semua bab bertanggal 28 November 2026. Produk dibaca dari snapshot repo `arumiforge/sigrak` commit `5f0116e5…` (`docs/final/product-concept.md`, `docs/final/content-engine.md`, `docs/final/ifp-classroom.md`, `docs/drafts/marketing-site/pages/harga.md`). Bukti pasar: statistik resmi, dokumentasi produk, harga publik. Wawancara baru dengan pemilik. Pengalaman pengguna akhir, mutu relatif, penghematan waktu, dan kesediaan membayar belum diuji.

### 00-ringkasan

**Tujuan:** merangkum keputusan riset yang disarankan dan implikasi komersialnya.

- Titik mulai rancangan: guru yang tahu topik besok tetapi belum tahu cara mengajarkannya. Uji apakah saran **satu kegiatan + alasan + bahan tersedia + cara melihat pemahaman murid** mempercepat kesiapan dan benar-benar diterapkan. Pengamatan berlanjut sampai jurnal di HP lengkap dan kepsek/pengawas memakai bukti itu (memilih, menyiapkan, mengajar, merekap).
- sumber Platform administrasi sekolah A sudah memberi modul jurnal gratis yang tersambung ke jadwal dan rekap. Penyedia belajar daring C mengubah soal guru menjadi gim tanpa login. Aplikasi jurnal guru B mendokumentasikan supervisi via ponsel. SIGRAK harus membuktikan penghematan **tambahan** saat pekerjaan berpindah perangkat, alat, atau penanggung jawab.
- Harga terpisah menghasilkan tiga keputusan beli perlu validasi: guru bisa suka meski sekolah belum beli; kepsek butuh beberapa guru aktif agar rekap bernilai; pengawas butuh cukup sekolah binaan aktif.
- **Keputusan:** uji dua model pengawas, yaitu gratis setelah 5 sekolah berlangganan dan paket berbayar pengawas (detail di bab 03).
- **Implikasi:** alur inti end-to-end rencana → kelas → jurnal HP → bukti dipakai pimpinan. Instrumentasikan waktu siap mengajar, pengisian ulang, dan pemakaian bukti oleh pimpinan.

### 01-produk-dan-pembeli

**Tujuan:** memetakan pekerjaan per peran, pembeli, dan harga draf beserta pembanding.

- Pertanyaan bisnis: pekerjaan apa yang dimulai guru, dipindah antaralat, lalu diperiksa ulang pimpinan? Minimal satu pekerjaan harus lebih praktis sampai hasil diterima. Metrik: waktu total, pengisian ulang, koreksi diminta, pemakaian berikutnya.
- praktik, klaim pemilik Sasaran: kerja manual/digital rumit menjadi praktis di HP dan laptop. Pelanggan: guru, kepsek, pengawas. Area: administrasi sekolah dan kelas, supervisi, monitoring, rekap, serta beban belajar banyak alat daring untuk kegiatan interaktif. Belum ada contoh tugas bertanggal, durasi, atau bukti pembayaran.
- rancangan SD/MI, pilot Kudus. Guru: RPM, bank soal, LKPD, gim kelas, latihan TKA kelas VI. Sekolah: kehadiran, jurnal, asesmen, rapor, validasi, supervisi. Sebagian bisa luring. Perombakan teknis sedang berjalan.
- Peran: **Guru** (HP saat mengajar, laptop saat menyiapkan; mau bayar sendiri? hasil apa yang membuat perpanjang?). **Kepsek/kepala madrasah** (periksa bukti, minta perbaikan, terima revisi, selesaikan rekap; siapa menyetujui pembelian, ada anggaran?). **Pengawas** (banyak sekolah binaan, kunjungan, tindak lanjut; bedakan pemakai, perekomendasi, penyetuju, pembayar; apa yang berguna saat baru satu sekolah). **Operator** (data sekolah, format, rekap, bantuan; waktunya wajib dihitung karena penghematan guru bisa menambah kerja operator).
- **Harga draf rancangan:** guru Rp60.000/tahun ajaran, Rp50.000 bila sekolahnya berlangganan. Paket sekolah Rp100.000/tahun ajaran termasuk akun kepsek dan operator. Fitur tambahan Rp50.000/fitur/sekolah/tahun ajaran. Portal pengawas gratis setelah ≥5 sekolah binaan berlangganan paket sekolah. Guru memasok kunci Gemini sendiri.
- Contoh: 1 sekolah, 10 guru = Rp600.000/tahun ajaran (Rp100.000 + 10 × Rp50.000). 10 sekolah ≈ Rp6 juta kotor (ilustratif). Pembanding sumber Platform AI guru M paket SD/MI 10 guru + 1 admin Rp1.290.000/semester (≈Rp2.580.000/tahun) termasuk kuota AI bersama. Isi, pendampingan, dan penyiapan AI berbeda, sehingga selisih harga belum menunjukkan pilihan pembeli.
- **Terbuka:** konversi, biaya dukungan per sekolah, penanganan akun, penagihan, biaya akuisisi, retensi, dan apakah pendampingan turun setelah minggu pertama.
- **Implikasi:** peran guru/kepsek/operator/pengawas dengan hak akses berbeda; langganan dua lapis (guru perorangan dan sekolah) dengan diskon guru bila sekolah aktif; add-on per fitur per sekolah; aturan buka portal pengawas dari jumlah sekolah binaan berlangganan; penyimpanan kunci Gemini milik guru (BYOK); periode tagihan per tahun ajaran; telemetri dukungan dan retensi.

### 02-peta-pasar-dan-pesaing

**Tujuan:** mengukur skala calon pengguna dan memetakan produk yang sudah bisa dipilih sekolah.

- **Skala sumber:** SD negeri 129.029, SD swasta 20.123 (Kemendikdasmen 2025). MI negeri 1.717, MI swasta 25.109 (≈94% dari 26.826; BPS dari EMIS ganjil 2025/2026, per 31 Des 2025). Gabungan ≈176 ribu satuan dengan tanggal acuan berbeda. Kudus: 570 SD/sederajat di 9 kecamatan (Gebog 81, Dawe 81, Undaan 46). Omzet butuh data guru yang mau bayar, sekolah terjangkau, dan perpanjangan perlu validasi. SD swasta: siapa penyetuju, kepsek atau yayasan. MI: uji alur persetujuan sendiri dan wawancarai guru mapel agama.
- **Pesaing sumber; mutu, kemudahan, dan sinkronisasi belum diuji:**
- Platform administrasi sekolah A (modul jurnal): sesi dari jadwal, kehadiran dari absensi mapel, satu catatan menjadi agenda, jurnal kelas, rekap pimpinan; HP/laptop. Modul jurnal gratis; paket Dasar untuk 220 murid Rp462.000/tahun. Pembanding terdekat untuk janji mengurangi ketik ulang.
- Aplikasi jurnal guru B (paket PRO): jurnal, presensi, penilaian, catatan siswa, supervisi kepsek; aplikasi + PWA; konfigurasi awal oleh admin; harga belum diverifikasi.
- Aplikasi jurnal guru L: jurnal, absensi, kalender, pusat penilaian; Pro menambah impor/ekspor Excel dan analisis remedial. Basic gratis; Pro Rp19.900/bulan atau Rp199.000/tahun (Rp149.000 dengan surel pendidik tertentu). Pesaing langsung untuk pembeli guru perorangan.
- Platform AI guru M: perangkat ajar dan asesmen, supervisi kepsek, kuota AI institusi. Guru Rp99.000/semester, kepsek Rp199.000/semester, paket SD/MI Rp1.290.000/semester.
- Generator modul ajar N: generator modul satu pertemuan + LKPD + rubrik, ekspor Word/PDF; gratis setelah login, ada batas harian.
- Ruang GTK (pemerintah): perangkat ajar, CP/ATP, rekomendasi asesmen per fase dan mapel; Asesmen Murid perlu login; panduan September 2026 mencatat penutupan AKM Kelas.
- e-Rapor SD (terhubung Dapodik) dan RDM (Rapor Digital Madrasah): tujuan akhir nilai.
- e-Supervisi AKSI BANTEN (BPMP Banten): pengawas menyupervisi kepsek; hanya pembanding, instrumen pengawas Kudus perlu ditelusuri.
- Ayo Coba TKA (Pusmendik): simulasi TKA gratis.
- Penyedia belajar daring C (templat Excel soal → 3 gim, tanpa login), Penyedia konten IFP D, Aplikasi aktivitas kelas J (templat, ganti jenis aktivitas, cetak, tugas; Basic gratis 3 aktivitas).
- Pesaing terkuat perlu validasi: cara kerja guru sendiri (buku kelas, berkas lama, Excel, WhatsApp) dan biaya pindahnya.
- **Kesimpulan:** pasar tidak kosong. Ruang uji = berapa langkah hilang pada pekerjaan tertentu, siapa merasakan manfaat, siapa mau membayar. Tidak ada dasar peringkat pangsa pasar atau klaim "paling praktis".
- **Implikasi:** jurnal terikat jadwal dan absensi tanpa ketik ulang (paritas dengan Platform administrasi sekolah A gratis); ekspor kompatibel e-Rapor/Dapodik dan RDM; impor soal Excel ke gim; nilai jual pada alur lintas peran; harga guru bersaing dengan Aplikasi jurnal guru L Rp199.000/tahun.

### 03-celah-inovasi-dan-pengujian

**Tujuan:** menetapkan celah prioritas, model akses pengawas, dan rancangan uji kecil di Kudus.

- Hipotesis praktik, klaim pemilik: guru ingin pembelajaran interaktif, tetapi membuat bahan, menjalankan, merekap, dan melapor memakai alat berbeda. Uji apakah SIGRAK menghapus satu perpindahan kerja nyata sambil mempertahankan format hasil yang diterima sekolah. Hambatan pertama bisa muncul sebelum memilih alat (belum tahu strategi).
- **Prioritas uji rancangan:** 1. Persiapan → kelas → jurnal: 1 tujuan + 5 soal di laptop, dipakai di kelas, catatan HP tentang bagian yang perlu diulang. Hitung salinan soal/tujuan/kelas/hasil. Jika alat favorit guru lebih cepat, cari perpindahan lain sebelum menambah gim. 2. Catatan kelas → supervisi → tindak lanjut: kepsek memilih catatan dan memberi masukan, guru menandai tindak lanjut, pengawas melihat sekolah yang perlu pendampingan. Ukur berkas diminta ulang, menit per peran. Jika pimpinan tetap minta laporan paralel, manfaat mengecil. 3. Rekap SD vs MI: operator terima rekap, guru koreksi satu nilai, operator pakai ulang di format sekolah. Rancangan membedakan tujuan ekspor per jenjang. Tunda janji kompatibilitas sampai versi format teruji. 4. HP sinyal lemah: catat luring, sinkron di laptop, cek data hilang/ganda/versi membingungkan.
- Prioritas 1–2 diuji satu rangkaian pada topik nyata; fitur belum siap diuji dengan contoh layar. Gim IFP punya dokumen konsep tersendiri.
- **Model pengawas:** A = gratis setelah 5 sekolah binaan berlangganan; risikonya portal dibutuhkan untuk mengajak sekolah tetapi baru terbuka di sekolah kelima; ukur waktu sekolah ke-1 sampai ke-5, sekolah aktif, tindak lanjut selesai. B = pengawas bayar sendiri, harga digali; risikonya enggan bayar pribadi atau sekolah tidak berbagi bukti; ukur pilihan pada harga tertulis, pemegang anggaran, sekolah yang mau berbagi, frekuensi pakai. Metode: hasil kerja sama, urutan tawaran dibalik, mulai dari pengeluaran terakhir; bedakan "tertarik", mau uji, dan beli terkonfirmasi. Jangan turunkan harga pengawas dari harga guru/kepsek.
- **Uji kecil rancangan:** 2 SD + 2 MI; 1 guru + 1 pimpinan per sekolah, operator bila relevan, 2 pengawas (menemukan masalah, bukan validasi permintaan). Langkah: amati cara sekarang dan ikuti satu berkas sampai pimpinan → tugas setara dengan alat pilihan peserta (waktu aktivasi akun dan kunci AI dipisah) → cek pemakaian ulang setelah 2 minggu → keputusan. Ambang usulan, belum diukur: ≥3 dari 4 sekolah menghapus satu pengisian ulang, median waktu aktif lintas peran turun 30%, revisi tidak bertambah. Instrumen: lembar catatan lapangan, observasi uji tugas, wawancara per peran (guru, pimpinan, pengawas, operator, tematik).
- **Implikasi:** satu objek data (tujuan, soal, kelas, hasil) mengalir dari RPM → aktivitas/gim → jurnal → rekap tanpa disalin; alur supervisi berstatus (dipilih kepsek → masukan → tindak lanjut guru → tampilan pengawas lintas sekolah); pemetaan ekspor SD/MI berversi; sinkronisasi luring dengan deduplikasi dan resolusi versi; model akses pengawas sebagai aturan yang bisa dikonfigurasi (ambang sekolah dan/atau langganan pengawas).

### 04-dari-ide-ke-pembelajaran

**Tujuan:** merancang bantuan bagi guru yang tahu topik tetapi belum tahu strateginya.

- Masalah praktik, klaim pemilik; frekuensi perlu validasi: guru harus memilih strategi, alat, dan kegiatan sebelum menyusun rencana, sehingga waktu habis sebelum kegiatan dicoba.
- Peluang rancangan: dari jadwal besok, bantu guru menjawab tiga hal: apa yang harus bisa dilakukan murid, bagian mana yang sulit pada percobaan terakhir, kegiatan apa yang masuk akal dengan waktu dan bahan. Guru yang belum bisa merumuskan tujuan mulai dari topik atau kesulitan murid, lalu memilih tujuan yang disarankan. Urutan tujuan → bukti → kegiatan sesuai Panduan Pembelajaran dan Asesmen 2025 Kemendikdasmen sumber.
- rancangan RPM SIGRAK mengambil kelas, tujuan, alokasi waktu dari data; guru memilih model atau **"Biarkan otomatis"**. Pembeda terhadap Generator modul ajar N/Ruang GTK: guru tahu kenapa strategi cocok, apa yang disiapkan, cara mulai, dan apa yang dilakukan bila murid belum paham.
- Contoh rekaan: kelas III pecahan 35 menit, kertas bekas, miskonsepsi "dua potong = setengah". Kartu bantuan HP: tujuan terukur, satu kegiatan (lipat-tumpuk berpasangan) + persiapan, alternatif bila bahan terbatas, pertanyaan pembuka siap ucap, urutan 5/12/10/8 menit, langkah bila belum paham, catatan pasca-kelas untuk jurnal dan diskusi kepsek. Keterlibatan dinilai dari kesediaan mencoba/menjelaskan, pemahaman dari alasan tiap anak, bukan keramaian atau jumlah klik.
- **Eksperimen rancangan:** tiga cara bergantian (cara sendiri, "Biarkan otomatis", kartu satu strategi + alasan + bahan + langkah pertama + satu alternatif). Ukur waktu sampai siap (bisa menjelaskan langkah pertama, bahan siap, cara cek pemahaman), beban memilih, rencana yang terlaksana pada hari tujuan (pisahkan perubahan jadwal dari batal karena berat), respons murid (anonim), pemakaian bukti untuk langkah berikut dan jurnal.
- **Keputusan:** bila "Biarkan otomatis" sudah jelas dan dijalankan, pertahankan sederhana. Bila tidak, telusuri titik terakhir guru kehilangan waktu.
- **Implikasi:** entitas Rencana Satu Pertemuan (tujuan, bukti ketercapaian, kegiatan, alasan pedagogis, bahan, pertanyaan pembuka, urutan berwaktu, alternatif, langkah remedial, catatan pasca-kelas); masuk dari jadwal besok; input bebas kesulitan murid; catatan pasca-kelas otomatis menjadi jurnal; metrik waktu-siap dan rencana-terlaksana.

### 05-keputusan-guru-di-kelas

**Tujuan:** menentukan informasi dan bantuan yang dibutuhkan guru saat mengajar serta untuk target hari, semester, dan tahun.

- praktik, klaim pemilik Guru membuka banyak catatan (kehadiran, perkembangan anak, pelajaran terakhir, target semester) sambil merespons kelas. Ukuran utama: waktu guru memperhatikan murid.
- Ilustrasi: 24 anak, 2 absen; dari 22 hadir, 12 bisa menjelaskan, 6 hanya menghitung potongan, 4 belum menunjukkan jawaban.
- Informasi per momen rancangan: sebelum kelas (tujuan, kegiatan tertunda, hadir hari ini, catatan bertanggal); saat kesulitan (pola jawaban, satu latihan siap ucap, bahan tersedia); saat informasi kurang (absen atau belum menjawab ≠ tidak mampu); sesudah kelas (konfirmasi bagian terlaksana, catat perubahan, pilih tindak lanjut; catatan memasok jurnal dan rekap sesuai akses peran); tinjau satu anak (tanggal, tujuan, karya, bantuan dicoba, bukti berikutnya). Guru tetap memutuskan.
- Pola bantuan siap ucap: **minta prediksi → beri kesempatan mencoba → minta alasan → cek dengan contoh baru**; penjelasan metode bisa dibuka bila perlu.
- Horizon rancangan, perlu validasi: hari ini (yang dibawa ke besok); semester (tujuan belum diajarkan, perlu latihan ulang, sisa pertemuan efektif; bandingkan rencana, pelaksanaan, bukti per tujuan, alokasi waktu); tahun ajaran (target lanjutan, bukti dua semester, serah terima; target tambahan sekolah/guru dengan penanggung jawab, waktu tinjau, contoh bukti).
- Status per tujuan bisa jamak: **sudah diajarkan**, **n anak perlu latihan**, **n anak belum punya bukti**. Jurnal lengkap ≠ cakupan materi ≠ kemajuan anak.
- Sudah dirancang rancangan: **Hari Ini** (jadwal, isian tertunda, progres mingguan), **Di Kelas** (kehadiran, jurnal dari RPM, observasi, catatan murid, luring terbatas), **Pusat Tindak Lanjut** (dari catatan, tampilan per peran), penilaian per tujuan, remedial/pengayaan, mesin konten (model otomatis, bank soal, sisa JP semester). Peta tahunan masih usulan. Pembanding: Platform administrasi sekolah A, Aplikasi jurnal guru L (paket Pro) (analisis remedial).
- Kejadian lain: jawaban keliru seragam → representasi berbeda; absen berulang → kesempatan pengganti; kegiatan terpotong → tandai pelaksanaan sebagian, lanjutkan, tinjau target semester; masalah pribadi/perilaku → catat fakta seperlunya, jalur pendampingan sekolah. Aturan rancangan: catatan BK dibatasi aksesnya, dikecualikan dari bahan supervisi dan pemrosesan AI.
- **Uji rancangan:** cari bukti terakhir satu tujuan sebelum kelas; hitung frekuensi dan lama guru berpaling dari murid; ukur waktu salin sampai jurnal dan rekap; cek pertemuan berikutnya apakah latihan dipakai. Kriteria: waktu dan pindah alat berkurang, alasan tindakan tetap jelas, absen/belum diamati terbedakan dari butuh bantuan. Jika HP membuat guru lebih lama menatap layar, hapus, pakai ulang, atau tunda isian.
- **Implikasi:** entitas Bukti Belajar per murid per tujuan (tanggal, sumber, observasi/jawaban, bantuan dicoba) dengan status terpisah absen / belum diamati / perlu latihan / tercapai; pelaksanaan kegiatan bisa "sebagian"; jurnal diprefill dari RPM sehingga guru cukup konfirmasi; panel kelas minim ketukan; agregasi semester (sisa pertemuan, tujuan belum diajarkan) dan tahunan (serah terima, target tambahan); kontrol akses per peran; BK dikecualikan.

### riwayat-riset

**Tujuan:** mencatat tahapan riset dan penambahan panduan.

- Wawancara lanjutan menambah fokus saat pelajaran: kecepatan menemukan bukti terakhir, memilih latihan, kembali ke kelas. Penilaian peluang kini mencakup waktu mencari data saat mengajar, pemakaian ulang catatan harian, target semester dan tahun ajaran.
- Penambahan: peta situs riset; katalog permainan (Tarik Tambang Matematika, Kuis Kelas); hubungan tujuh game IFP dengan kurikulum dan asesmen; rancangan bukti belajar per TP beserta simulasi; 83 profil permainan (tujuan, bukti, tindak lanjut); enam platform tambahan menjadi pustaka gabungan aktivitas IFP dan telaah perbandingan (nama konsep mengikuti tindakan belajar); panduan lapangan per peran dan tema; contoh KOSP 2026 dan indeks dokumen resmi SD serta SMP.
- **Implikasi:** gim harus dipetakan ke TP dan menghasilkan bukti belajar yang masuk ke jurnal dan asesmen (detail di bab katalog).

## Praktik sekolah, aturan, pilot, dan presensi (bab 06–11, 17)

Label: sumber studi/regulasi terbit · praktik praktik sekolah yang dilaporkan · rancangan usulan SIGRAK · perlu validasi harus diuji di pilot Kudus. Bab 06–11 bertanggal 28 Nov 2026, bab 17 bertanggal 30 Nov 2026. Semua contoh memakai data rekaan.

### 06-studi-dan-praktik-sekolah

**Tujuan:** 11 studi lokal (10 SD/MI, 1 MTs) tentang pekerjaan sekolah yang bisa diadaptasi. Kajian terarah, tanpa prevalensi atau efek gabungan. Adaptasi untuk SIGRAK = perlu validasi.

**Temuan sumber/praktik → adaptasi:** 1. KKG Gugus Nusantara, Muara Tembesi (Corin dkk. 2025; 30 guru fase A + 10 wawancara): guru sulit menghubungkan CP→ATP, asesmen, diferensiasi, kolaborasi. → Contoh terisi lengkap yang bisa diubah per bagian; mengganti tujuan menandai soal yang perlu ditinjau. Ukur: guru bisa menjelaskan hubungan tujuan–soal tanpa pendamping. 2. SDN Karangasem IV Surakarta (Wulandari dkk. 2024; PTK 2 siklus, 25 murid kelas II, pecahan): ketuntasan 40%→64%→92%, tanpa pembanding sehingga tidak boleh dijanjikan. → Beberapa variasi soal per tujuan, catat dasar pemilihan latihan, coba lagi, naik tingkat berdasarkan bukti baru. 3. Dua gugus KKG Barambai, Barito Kuala (tesis Musmulyadi 2012): perencanaan baik, pelaksanaan dan refleksi sedang; kendala jarak, waktu, beban guru model. → Satu pertemuan KKG = 1 rencana bersama + 1 jadwal mencoba + 2 pertanyaan refleksi. Metrik: rencana yang kembali dengan catatan. 4. SDN 58 Lubuklinggau (Widaswari & Andita 2026; 15 guru, aplikasi pemindai LJK di kamera HP): pemahaman 45,33%→97,33%, akurasi baca tidak diukur. → Uji lembar yang diperiksa dua guru (samar, ganda, terhapus): salah baca per butir, waktu memeriksa pengecualian, waktu sampai nilai siap. Uraian/lisan memakai rubrik yang bisa diubah dan disahkan guru. 5. SD Intan Al-Sali Bandung (Epistemic 2025; 2 bulan, 10 guru, 3 TU): nilai lebih tertata, tetapi jaringan lokal bermasalah dan kerja hilang bila belum disimpan. → Draf rekap yang bisa dilanjutkan, cek nilai kosong, serah ke operator, format versi resmi sekolah pilot. 6. MIN Bawan Barabai (skripsi Fitria Nur Syafa 2016; VI B, 22 murid): buku penghubung keagamaan/belajar. → Satu kebiasaan disepakati, tanggapan singkat keluarga; uji kertas dan balasan pribadi sebelum minta instal aplikasi. 7. SDN Kompleks IKIP Makassar (Ikhsan dkk. 2019): paguyuban di bawah komite; masalah kesibukan, miskomunikasi, kesan pungutan. → Undangan dengan satu tindakan jelas, ringkasan keputusan, kontak PJ; status terpisah *dibagikan / tanggapan diterima / izin diberikan*. Jumlah pesan terkirim tidak mengukur pemahaman. 8. SDN 03 Taman Pemalang (Ekowati 2023): pramuka (tujuan, anggaran, peran pembina, evaluasi). → Perluasan ke HUT, pentas seni, PGRI: salin agenda lama, tinjau PJ, catat perubahan jam belajar, simpan evaluasi. 9. MTs Nurul Jadid (Honainah dkk. 2021): aplikasi piket elektronik untuk jam kosong; waktu tunggu pengganti tidak diukur. → Paket serah terima (kelas, waktu, pendamping, instruksi, bahan, cara lapor). Ukur menit sampai pengganti menerima dan % tugas terlaksana. Guru kelas SD ≠ guru mapel. 10. SDN Longkek 1 Bangkalan (skripsi Moh. Basori Alwi 2025): tabungan web, fungsi 100%, kegunaan 88%; izin, pembatalan, kepercayaan tidak diuji. → Cocokkan bukti setoran–saldo, koreksi tanpa hapus riwayat, hak pengembalian saat batal. 11. SD Islam Assalam (Setiadi & Rachmatika): alumni di Word/Excel. → Mulai dari konfirmasi sekolah lanjutan, tanggal pembaruan, siapa boleh memperbaiki; uji 1 angkatan dengan kategori "belum ada konfirmasi". Direktori publik belum terbukti diinginkan.

**Keputusan:** prioritas pilot adalah hasil kerja yang dipakai ulang: modul untuk mengajar, koreksi yang bisa diperiksa, berkas rapor yang diterima operator. Tabungan, alumni, dan acara hanya bila frekuensi, PJ, aturan setempat, dan cara lama yang ditinggalkan jelas. **Implikasi:** Templat/Rencana (tujuan↔soal terhubung, revisi per bagian), variasi latihan per tujuan, Sesi koreksi (pengecualian: samar/ganda/terhapus/absen/susulan), draf rekap autosave, Paket serah terima, Undangan dengan 3 status, Agenda yang bisa disalin, Tabungan append-only.

### 07-aturan-dan-kewenangan

**Tujuan:** memetakan regulasi, dana, dan pihak berwenang. Tiap templat berkonsekuensi bagi keluarga mencatat penerbit, jenjang, status sekolah, wilayah, tanggal berlaku, sumber, dan pejabat pemeriksa; yang belum terbukti ditandai "perlu dikonfirmasi".

**Regulasi sumber:** - Permendikbud 75/2016 Komite Sekolah: Ps 2 (komite di tiap sekolah), Ps 6 ayat (5)–(6) (\<200 siswa boleh komite gabungan via dinas), Ps 10 (dana hanya bantuan/sumbangan, proposal + pembukuan), Ps 12 (larangan pungutan). Ombudsman: nominal tetap, waktu ditetapkan, dan sifat memaksa = penanda pungutan. Madrasah: PMA 16/2020 Komite Madrasah. - BOSP 2026: Permendikdasmen 8/2026. BOS Madrasah: Kepdirjen Pendis 944/2026. Kekurangan anggaran tidak memberi wewenang memungut. **Keputusan:** langganan SIGRAK di luar BOS; laporan BOS/RKAS di luar cakupan. - Karya wisata: Disdik Kebumen (6 Apr 2026, SD) menyebutnya pilihan sekolah (edukatif, keamanan, kemampuan keluarga, kalender, hak anak lain). SE Jabar 2025 melarang piknik berkedok study tour. Kudus: Perda 2/2024 dan pertukaran pelajar SD/SMP 2026 belum memastikan izin karya wisata berbiaya perlu validasi; MI lewat Kemenag. - UU 27/2022 PDP: data anak = data spesifik; Ps 25 persetujuan orang tua/wali. UU 14/2008 KIP Ps 17 huruf h: catatan pribadi pendidikan dikecualikan dari informasi publik. - Kurikulum: Permendikdasmen 13/2025 mengubah Permendikbudristek 12/2024; KMA 1503/2025 untuk madrasah (detail di bab kurikulum 13). - Rapor: e-Rapor SD (Direktorat SD); MI memakai RDM (Rapor Digital Madrasah) dengan unduh templat nilai. Versi, kolom, dan penerimaan diuji per instalasi perlu validasi.

**Keputusan rancangan:** - Empat domain uang dipisah: tabungan pribadi, sumbangan sukarela, anggaran kegiatan, dana operasional (milik siapa, siapa mengelola, untuk apa, kepada siapa bertanggung jawab). Sumbangan tanpa target per anak, tenggat wajib, daftar tunggakan, atau pengingat yang mempermalukan; publikasi hanya agregat; tenaga/barang boleh dicatat. - Uji tabungan: Rp20.000 (Sep) + Rp30.000 (Okt) = saldo titipan Rp50.000 atas nama keluarga. Bila batal atau pindah, sistem menerbitkan rincian dan pengembalian. Pengalihan dana mencatat persetujuan, jumlah, tanggal, bukti. Koreksi dilakukan lewat transaksi baru. Pisahkan izin kegiatan, pilihan ikut, kewenangan simpanan, dan bukti uang. Sekolah non-pengelola uang hanya memakai partisipasi dan informasi. - Akses: **publik** = agenda disetujui, kontak layanan, profil profesional terpilih, agregat (pratinjau persis; nomor pribadi, alamat, berkas kepegawaian dipisah; waspadai rekap kelompok kecil). **Siswa** = wali kelas melihat yang relevan, keluarga hanya anaknya, pengawas sesuai tugas; publik tidak melihat profil per anak, agama, ketidakhadiran, saldo, catatan BK, nilai individual. **Salat/rumah** = tanpa GPS, foto rumah wajib, atau peringkat ibadah; kosong = belum ada informasi. **Alumni** = arsip internal, kapan/dari siapa konfirmasi, periode simpan, kanal koreksi; izin dihubungi ≠ izin publikasi. - Perubahan kurikulum: tautkan naskah, butir, jenjang, periode, pihak terdampak, contoh sebelum/sesudah; simpan versi lama; kesepakatan KKG diberi penanda kewenangan. - Rapor: leger, cek kosong/ganda, petakan mapel/rombel, pratinjau perbedaan, operator memeriksa. Status: "siap diperiksa" / "berkas diekspor" / "diterima aplikasi tujuan". Bagian manual mendapat lembar pendamping.

**Terbuka:** sekolah sebagai penitip dana (bendahara/otoritas), praktik komite MI, aturan karya wisata Kudus, versi e-Rapor/RDM. **Implikasi:** entitas Rujukan (penerbit, nomor, jenjang, status, wilayah, berlaku, pemeriksa, status verifikasi) ditautkan ke Templat berversi; ledger dana per domain; Kegiatan (izin, partisipasi per anak, persetujuan); RBAC dengan pratinjau publik; persetujuan wali.

### 08-adaptasi-fitur-dan-pilot

**Tujuan:** menurunkan studi dan aturan menjadi pilihan fitur dan urutan pilot.

**Keputusan pertama rancangan:** uji tiga pekerjaan end-to-end: (1) menyiapkan satu pertemuan, (2) mengoreksi satu ulangan sampai siap rapor, (3) menyerahkan kelas saat guru berhalangan. Modul khas sekolah menyusul.

**Tiga cara membuat bahan** (konsep SIGRAK sudah punya templat per jenis konten dan revisi per bagian sumber): - *Pakai langsung*: kegiatan lengkap (bahan, kalimat pembuka, waktu, langkah saat anak kesulitan, 2 soal cek). Uji: bisa langsung mengajar? - *Sesuaikan*: ubah kelompok/benda/soal; tampilkan bagian yang ikut perlu ditinjau. Uji: tersimpan tanpa menyusun ulang? - *Buat sendiri*: dari kosong atau salinan; tujuan↔bukti; templat pribadi, opsional dibagikan ke kelompok guru. Uji: metode, urutan, bahasa guru tetap terjaga?

**Peringatan yang bisa ditindaklanjuti** (dasar + dampak + satu tindakan; bedakan kewajiban resmi, keputusan sekolah, saran pedagogis; ukur membantu/keliru/diabaikan): soal tidak sesuai tujuan; pertemuan terlaksana sebagian dengan sisa N pertemuan sebelum penilaian; jawaban terbaca ganda atau anak absen (buka lembar, jadwalkan susulan); nilai kosong atau dua baris ke murid sama sebelum ekspor; templat aktif merujuk aturan lama (arsip tetap pada versi asli).

**Kegiatan lokal:** guru berhalangan (piket memilih bahan cadangan yang disetujui; kepala sekolah melihat kelas yang belum ditangani); HUT/pentas/PGRI (akses panitia; tautan serah terima; keanggotaan PGRI data terpisah); KKG/KKM/MGMP (pilot SD mulai dari KKG; kesepakatan disalin dengan atribusi); salat/kegiatan rumah (pesan pribadi, balasan kertas; rancangan sudah punya lembar rumah dan WhatsApp guru); kegiatan berbiaya (simulasikan batal dan pindah dulu); profil/alumni dipisah; pertukaran pelajar Kudus lewat alur serah terima perlu validasi.

**Uji penerimaan pilot:** 1. Kurikulum: 2 guru memakai templat siap pakai, 2 memakai versi sendiri, lalu ditukar. Ukur menit persiapan, koreksi, pelaksanaan, peringatan yang membantu. 2. Koreksi→rapor: ulangan rekaan (kunci direvisi, ganda/samar, uraian, 1 absen, 1 susulan) dibandingkan dengan koreksi manual; uji e-Rapor SD dan RDM terpisah. Catat versi, waktu, selisih nilai, nilai kosong yang keliru jadi nol, baris ditolak. Kompatibilitas hanya diklaim untuk versi yang lulus. 3. Serah terima: guru absen saat HUT mengubah jadwal; pesan biasa vs serah terima terstruktur. Ukur waktu konfirmasi, bahan, pelaksanaan, catatan balik. 4. Keluarga: undangan, tidak ikut, izin, syarat biaya, batal, pengembalian. Keluarga harus bisa menjelaskan uang milik siapa dan apa yang opsional. 5. Pascapilot: lanjutkan yang dipakai ulang dan menghemat waktu semua pihak; sederhanakan bila beban pindah ke operator atau orang tua; praktik khusus jadi templat opsional. Kesediaan membeli diuji terpisah.

### 09-literasi-budaya-dan-konten

**Tujuan:** kegiatan literasi, numerasi, dan budaya dengan bahan sederhana, ditambah alur kolaborasi isi. Ponsel dipakai guru sebelum dan sesudah kelas; ketertarikan anak dilihat dari memilih, mencoba, bertanya, menjelaskan, bukan jumlah layar.

**Temuan:** - SDN Bangka 3 Bogor (151 murid): minat baca 85/100, tetapi motivasi meminjam bawa pulang rendah sumber. Minat, kunjungan, pinjaman, dan pemahaman diukur terpisah. - Satu buku, tiga keputusan rancangan: memilih (katalog kecil: rak, bahasa, bentuk, ketersediaan, 1 contoh pertanyaan); dialog (2 pertanyaan beda tingkat dukungan; anak boleh menunjuk/lisan); membaca ulang (pinjam/kembali/perpanjang; membaca di tempat dihitung). Modul perpustakaan ada di daftar pengembangan lanjutan konsep SIGRAK sumber; kartu bacaan kelas bisa diuji lebih awal. - Engklek (doi 10.51574/kognitif.v4i3.1943): geometri, membilang, refleksi sumber, belum terbukti menaikkan nilai. Versi lokal dicatat asalnya dengan izin; kecocokan Kudus perlu validasi. Sesi 25': 5 amati/ceritakan aturan, 10 pasangan menyusun ulang dan membuktikan cara hitung, 5 gambar susunan lain berjumlah sama, 5 tiap anak menjelaskan strategi. Peran alternatif: perancang, versi meja, pencerita. - Pembanding sumber: Pratham/TaRL (J-PAL; pengelompokan sementara, pendampingan guru); Platform cerita anak S (multibahasa, lisensi terbuka dengan atribusi); Platform belajar luring T (luring, perangkat lokal). Dampak tidak otomatis berpindah. - Integrasi rancangan: WhatsApp (SIGRAK menyiapkan teks, guru mengirim dari HP-nya, status tanggapan terpisah; cadangan cetak/bacakan); Platform kelas daring R/Sheets (impor CSV dengan pratinjau, pemetaan tugas, pencocokan murid, baris ganda); Canva/Word/PDF (ekspor; lembar monokrom 1 halaman).

**Kolaborasi isi rancangan:** kebutuhan guru → templat penulis → aset dan kredit ilustrator → salinan/usulan guru lain → telaah pedagogi dan budaya → uji kelas → terbit versi dengan catatan perubahan. Versi yang dipakai sekolah dapat dilacak; usulan yang diperdebatkan menjadi dua variasi berlabel konteks; kekeliruan ditandai pada versi terdampak. Peran: guru/pelaku budaya (asal, batas berbagi), ilustrator/penerjemah (sumber, kredit, alt text, izin, pratinjau warna dan hitam putih), AI+editor (AI mengusulkan; editor mencatat pemakaian AI dan memeriksa fakta, umur, bahasa, budaya, hak), penelaah/sekolah pencoba (diff per bagian, laporan tanpa data anak), pengelola koleksi (riwayat, lisensi per aset; izin ragu → ganti sebelum terbit). **Metrik:** pemakaian ulang di kelas lain, waktu sampai koreksi terbit, guru yang memberi umpan balik setelah mengajar (bukan jumlah unggahan).

### 10-olahraga-lomba-dan-kebijakan

**Tujuan:** memisahkan catatan perkembangan nonakademik semua anak dari berkas peserta lomba, memetakan POPDA/MAPSI, dan arah kebijakan sampai 2029.

**Temuan:** - Perkembangan rancangan: gerak dasar (catatan bertanggal, bantuan/adaptasi), atletik/kerja sama (estafet kapur dan gulungan kertas; waktu/jarak opsional bila konteks setara), seni/keagamaan/tampil (rubrik; latihan ≠ kesempatan tampil ≠ prestasi). Catatan harian: tugas, kondisi, observasi, langkah berikut. Anak absen mendapat kesempatan lain. - sumber Juknis POPDA Jateng 2026 (Dispora). MAPSI punya penyelenggara dan cabang sendiri; Kudus pernah menjadi tuan rumah MAPSI SD ke-25 tingkat provinsi; ada rakor KKG PAI SD Kemenag Jateng. Kelayakan MI/usia dicek per edisi perlu validasi. - Alur lomba: undangan (simpan sumber dan tanggal periksa) → minat/seleksi (hasil disampaikan pribadi, ada alternatif pembinaan) → persiapan (latihan, fasilitas, pendamping, transportasi, izin keluarga, guru pengganti) → hari H (hadir, serah terima, perubahan panitia) → sesudah (hasil resmi bersumber, refleksi, portofolio privat, sekolah memilih yang diumumkan). - Kasus tepi: jadwal bentrok → pembina dan keluarga memilih; cabang batal → catat tindak lanjut biaya; syarat belum jelas → status "menunggu konfirmasi panitia"; anak mundur → aturan cadangan; pendamping meninggalkan kelas → serah terima; tanpa internet → daftar cetak terbatas, dicocokkan sesudahnya. - Kebijakan sumber: Permendikdasmen 19/2025 (Renstra 2025–2029); LKj Direktorat SD 2025 (literasi, numerasi, digitalisasi); Inpres 7/2025 (digitalisasi pembelajaran). Bukan bukti pembelian. Jangan asumsikan tiap anak punya perangkat; uji kelas dengan perangkat bersama dan tanpa perangkat. 2027–2029: bila format berubah, petakan selisih dan uji ulang. - 5H–1W: hasil yang terlihat; cara; bahan/biaya (pakai yang ada); durasi (25' + persiapan); frekuensi (2 pertemuan); mutu (partisipasi, alasan/gerak, keputusan berikutnya).

**Implikasi:** Catatan perkembangan privat; Lomba/Edisi (juknis, sumber, tanggal periksa, syarat); Peserta dengan status terpisah latihan / izin keluarga / konfirmasi panitia / mundur; Pendamping + serah terima; templat yang muncul kembali saat edisi baru terbit.

### 11-peta-alur-dan-simulasi

**Tujuan:** menghubungkan keputusan guru dengan bahan dan orang melalui peta konsep, alur, dan mockup simulasi.

**Peta konsep** (pusat "Guru dan kegiatan anak"): menyiapkan kelas → tujuan, strategi, bahan (bab 04) · mengajar → bukti terakhir dan tindak lanjut (05) · membaca/berhitung/bermain → buku, permainan lokal, kolaborasi isi (09) · mendampingi minat → gerak, seni, POPDA, MAPSI (10) · keluarga → izin, kebijakan, hak akses (07) · belajar bersama guru lain → studi KKG (06).

**Alur:** pembelajaran (siklus): kebutuhan anak → pilih/ubah bahan → anak mencoba → guru mencatat bukti singkat → langkah berikutnya. Lomba: undangan dan syarat → minat dan seleksi → persetujuan dan persiapan → pelaksanaan → umpan balik semua peserta. Isi: usulan → draf dan kredit aset → telaah → uji kelas → terbit versi → koreksi/adaptasi. Tiap alur punya penerima hasil yang jelas; pengunggah belum tentu pemakai.

**Logika simulasi (cases.js) rancangan:** pilih *Kegiatan*, lalu *Kondisi* (opsi kondisi diganti saat kegiatan berubah, default yang pertama). Keluaran: Peran, Tujuan (melekat pada kegiatan), "Langkah berikutnya" dan "Bukti yang disimpan" (melekat pada kegiatan×kondisi). Data lengkap: 1. **Bacaan dari perpustakaan** · Wali kelas · literasi · Tujuan: anak menceritakan alasan tokoh mengambil keputusan. - Buku tersedia → pinjam 1 eksemplar, tunjukkan gambar pembuka, 2 anak memprediksi | Bukti: satu alasan anak dan buku yang ingin dibaca lagi. - Buku sedang dipinjam → cerita lisan yang dikenal atau buku bertema serupa, pertanyaan sama | Bukti: judul yang belum tersedia dan pemahaman dari cerita pengganti. 2. **Engklek dan numerasi** · Guru kelas · permainan lokal · Tujuan: dua pola petak berjumlah sama dan penjelasan cara hitung. - Halaman bisa dipakai → petak kapur; giliran pemain/penghitung/pencerita aturan | Bukti: dua cara menghitung dan satu pertanyaan tindak lanjut. - Hujan/ruang terbatas → petak kertas di meja; anak menunjuk/menggeser penanda | Bukti: penjelasan tetap benar pada susunan baru. 3. **Pembinaan atletik / POPDA** · Guru PJOK · pembina · Tujuan: anak mencoba; keikutsertaan sesuai juknis edisi. - Juknis dan izin lengkap → cek kategori, tunjuk pendamping, catatan latihan, guru penerima kelas | Bukti: satu perkembangan gerak dan penerima tanggung jawab kelas. - Izin tertunda → calon peserta "menunggu konfirmasi", hubungi keluarga lewat jalur sekolah, latihan kelas lanjut | Bukti: status latihan, izin keluarga, konfirmasi panitia dibedakan. 4. **Persiapan MAPSI** · Guru PAI · pembina seni · Tujuan: satu penampilan sesuai rubrik cabang edisi itu. - Jadwal disahkan → pilih cabang dari undangan, cek perlengkapan, simulasi dengan rubrik panitia | Bukti: satu umpan balik dan jadwal latihan berikutnya. - Jadwal bertabrakan → tunjukkan kedua jadwal, tanya peserta dan keluarga, koordinator cek opsi panitia | Bukti: keputusan dan perubahan jadwal pendamping serta kelas terdampak. 5. **Usulan guru dan ilustrator** · Guru penulis · penelaah · Tujuan: bahan lokal disalin, diperbaiki, dipakai dengan sumber dan riwayat jelas. - Sumber dan izin lengkap → penelaah membandingkan versi, uji di 1 kelas, ilustrator cek kredit dan cetak | Bukti: terbit versi dengan catatan perubahan dan hasil uji anonim. - Izin ilustrasi belum jelas → tahan gambar, minta konfirmasi pemilik atau ganti | Bukti: riwayat usulan dipertahankan, periksa ulang sebelum terbit. Pola: tiap kegiatan punya satu kondisi ideal dan satu gangguan (bahan tidak ada, cuaca/ruang, izin tertunda, bentrok jadwal, hak pakai). Gangguan selalu memberi alternatif yang menjaga tujuan dan mencatat status tertunda secara eksplisit.

**5W–1H (pembinaan atletik):** apa = pengenalan estafet + data peminat; mengapa = semua mencoba, pembina merencanakan; siapa = PJOK memimpin, guru kelas mencatat partisipasi, keluarga diberi tahu bila jadwal berubah; di mana = halaman yang sudah diperiksa, alternatif ruang bila cuaca; kapan = 1 JP + tinjauan pembina; hasil = giliran, koordinasi, komunikasi, 1 catatan per anak teramati, tandai yang belum dapat giliran. **Keputusan sebelum menjadi fitur:** minta 1 contoh nyata dari guru dan 1 dari penerima hasil; uji versi cetak/halaman sederhana. Bila guru jarang membuka ponsel saat mengajar dan penerima bisa memakai hasil, pertahankan alur pendek perlu validasi.

### 17-sistem-presensi-sekolah

**Tujuan:** memilih presensi murid yang terjangkau untuk SD/MI dan merancang integrasinya dengan jurnal dan rekap SIGRAK. Harga diperiksa 30 Nov 2026.

**Rekomendasi rancangan:** daftar kelas web di perangkat yang ada; guru mengonfirmasi satu langkah; hasil dipakai jurnal dan rekap; kertas sebagai cadangan. Urutan: daftar kelas, koreksi, dan rekap → QR cetak/barcode kartu lama (bila jam tiba dibutuhkan) → RFID (bila antrean membenarkan biaya) → wajah paling akhir.

**Kebutuhan:** (1) jam tiba: kejadian masuk + sumber + jam lokal + status verifikasi; pulang hanya bila perlu; PJ piket. (2) ikut pelajaran: hadir/sakit/izin/alpa/belum diperiksa per sesi; terlambat dicatat terpisah; PJ guru. (3) jurnal/rekap/kabar keluarga: hasil terkonfirmasi, riwayat koreksi, total, pengecualian; wali kelas meninjau, operator merekonsiliasi. Contoh: kartu 06.53 tetapi guru belum melihat murid 07.15 → tampilkan kedua catatan. Presensi guru/tendik diatur terpisah.

| Metode | Prasyarat | Risiko | Layak bila |
| --- | --- | --- | --- |
| Kertas | daftar | hilang, ketik ulang | kecil, luring, cadangan |
| Manual web | perangkat guru, HP murid tidak perlu | salah rombel, murid baru, sesi belum disahkan | opsi awal |
| QR tetap kartu/label | kamera/scanner 2D, satu perangkat bersama | lusuh, difoto, dititipkan (cari nama, ganti kode) | pilot murah jam tiba, 1 rombel |
| QR dinamis | akun dan HP murid | kode diteruskan | kegiatan berperangkat saja |
| Barcode 1D kartu OSIS/OSIM (Code 128) | scanner USB mode keyboard ke kios web | 1D tak baca QR, dipinjam, goresan | kartu berkode sudah ada |
| RFID tap | reader cocok (125 kHz/13,56 MHz, jenis kartu) | hilang, dipinjam, baca ganda, format ID; aktivasi/pencabutan | gerbang ramai, manfaat > biaya kartu |
| Wajah 1:1/1:N | enrolmen templat | tinggi anak, cahaya; salah terima/tolak, gagal enrolmen, spoofing | terakhir; setelah DPIA; jalur nonbiometrik setara |

Opsi lain: spreadsheet berakses terbatas (tautan umum berisiko), PIN sesi, web luring (IndexedDB/Service Worker), kartu ganda QR+NFC/RFID (Web NFC terbatas, NDEF), fokus pengecualian (tanpa GPS), sidik jari bila mesin ada (biometrik). Bukti sumber: SDN 2 Rumah Tiga Ambon (QR web + pantau orang tua), SDN 1 Gedong kelas V (portal QR, kelayakan ahli), MIS Zakiaa (guru QR, murid oleh wali kelas), prototipe RFID ESP32 + web lokal, SMAN 1 Kragilan (QR dinamis + geolokasi). NIST FRVT: perbedaan demografis dan pengaruh kualitas gambar. ICO Inggris menindak Chelmer Valley High School (2024): wajah di kantin tanpa DPIA.

**Harga sumber:** Platform administrasi sekolah A (gratis: modul absensi, jurnal, ekspor; Dasar 220 murid Rp462.000/tahun); Aplikasi jurnal guru L (Basic gratis; Pro Rp199.000/tahun); Layanan presensi O (Rp650.000/sekolah/tahun, RFID+QR; data diserahkan atas surel resmi); Layanan presensi P (gratis ≤100 murid; Rp1.750/murid/bulan → 300 murid Rp525.000/bulan atau Rp6.300.000/tahun); penyedia kartu presensi berlisensi (lisensi per murid, kartu dan terminal terpisah). Perangkat: PANDA PRJ-222 1D Rp250.000, PRJ-444 2D Rp350.000; kartu PVC Rp6.300 (100 pcs) + barcode Rp500 + nama/nomor Rp1.000; reader HID EL-1356R02 Rp149.000; MIFARE 13,56 MHz Rp7.000; terminal wajah X903 (SIPLah Gramedia) Rp1.568.000.

**Anggaran 3 tahun (Rp).** Asumsi: 100/300/600 murid = 4/10/20 rombel, 1/2/3 titik; kartu 105% di tahun 1, lalu 5%/tahun; layanan web Rp600.000/tahun; kertas Rp40.000/rombel; label Rp500, kartu barcode Rp7.500, RFID Rp8.000, reader 1D Rp250.000, RFID Rp150.000; wajah Rp1.600.000/terminal + Rp350.000/titik pasang, lalu Rp200.000/titik/tahun.

| Metode | Th1·100 | Th1·300 | Th1·600 | Th2/3·300 | 3 th·300 |
| --- | --- | --- | --- | --- | --- |
| Kertas | 160.000 | 400.000 | 800.000 | 400.000 | 1.200.000 |
| Manual web | 600.000 | 600.000 | 600.000 | 600.000 | 1.800.000 |
| QR label | 652.500 | 757.500 | 915.000 | 607.500 | 1.972.500 |
| Barcode 1D + PVC | 1.637.500 | 3.462.500 | 6.075.000 | 712.500 | 4.887.500 |
| RFID USB | 1.590.000 | 3.420.000 | 6.090.000 | 720.000 | 4.860.000 |
| Wajah | 2.550.000 | 4.500.000 | 6.450.000 | 1.000.000 | 6.500.000 |

RFID 300 murid: 600.000 + 2×150.000 + 315×8.000 = 3.420.000; tahun berikutnya 600.000 + 15×8.000 = 720.000 (+480.000 per 60 kartu murid baru). Anggaran ≤Rp1 juta: manual web/QR label; 300 murid dengan barcode kompatibel = 2 reader + web Rp1.100.000 (Rp500.000 bila paket gratis; 1 titik Rp850.000). Pesan: 300×180 hari = 54.000/tahun; 5% tindak lanjut = 2.700. Waktu: 1 menit/rombel/hari = 30 jam + operator 10 jam = 40 jam × Rp40.000 = Rp1,6 juta/tahun; selisih RFID vs web Rp3,06 juta/3 tahun butuh \~25,5 jam/tahun. Kapasitas = titik × detik jendela × porsi efektif ÷ detik/murid: 2 titik, 15', 80%, 5 dtk ≈ 288; 3 dtk ≈ 480. Dana: SD → Permendikdasmen 8/2026, RKAS/ARKAS; MI → juknis BOS Madrasah, e-RKAM; pos perangkat, kartu, sewa, pesan dipisah; SIGRAK di luar BOS.

**Integrasi web rancangan:** 1. Daftar induk: ID internal murid, riwayat rombel per periode, impor CSV (pratinjau, validasi, duplikasi). QR/barcode memakai ID acak; pemetaan kredensial→murid berakses terbatas. 2. Banyak input ke satu alur: centang, kamera (getUserMedia + HTTPS; Barcode Detection API terbatas → pemindai alternatif/manual), reader USB HID (seperti keyboard); PC/SC atau terminal jaringan lewat penghubung lokal, API vendor, atau ekspor log. 3. Kejadian: sekolah, murid, sasaran (gerbang/sesi), sumber, perangkat/petugas, waktu perangkat, waktu server, ID kejadian idempoten. Server membatasi satu hasil per murid per sesi dan menyimpan riwayat koreksi + penyetuju. Jam menyimpang, kartu dicabut, dan konflik perangkat masuk tinjauan. 4. Luring terlihat: antrean lokal minimum di perangkat terotorisasi, dihapus setelah server mengakui; tampilkan sinkron terakhir, jumlah tertunda, konflik; fallback daftar cetak dengan sumber ditandai. 5. Eksternal mulai CSV/Excel (uji pindah, alpa dikoreksi, libur); cocokkan versi e-Rapor SD/RDM; klaim Dapodik/EMIS vendor perlu validasi. 6. Notifikasi hanya ke wali terverifikasi, setelah guru mengonfirmasi; ditahan sampai sinkron; status kirim; koreksi salah kirim; biaya pesan terpisah.

**Data anak/biometrik sumber:** UU 27/2022 Ps 4 (anak dan biometrik = spesifik), Ps 20 (dasar pemrosesan), Ps 25 (persetujuan orang tua/wali), Ps 34 (DPIA), Ps 46 (notifikasi kegagalan ≤3×24 jam). PP 17/2025 dan Permenkomdigi 9/2026 untuk layanan elektronik yang dipakai anak. Aturan rancangan: tujuan, PJ, akses lihat/ekspor, retensi, koreksi; petugas gerbang tidak melihat detail izin/sakit; enkripsi kirim, simpan, cadangan; uji hapus saat pindah. Wajah: vendor menunjukkan alur sampai penghapusan templat, lokasi, subpemroses; utamakan pencocokan lokal; foto ≠ templat; guru mengonfirmasi salah tolak.

**Pilot:** minggu 1 amati alur lama di 1–2 rombel (biaya cetak, waktu aktif, koreksi, kedatangan per 5 menit). Minggu 2–3 daftar kelas web, ditambah 1 titik QR/reader bila perlu jam tiba; uji kartu hilang, scan ganda, putus jaringan, terlambat, koreksi izin setelah terkirim. Catatan anonim di luar Git. **Kriteria:** waktu aktif guru, piket, dan operator turun ≥20% sampai rekap diperiksa; hasil cocok dengan pengamatan dan semua konflik dapat ditelusuri; median dan P95 waktu tunggu, scan ulang, jumlah murid di jalur alternatif; bendahara bisa menghitung tahun 1 dan 3 tahun; operator berhasil mengekspor dan menjalankan satu siklus pindah atau keluar layanan. **Terbuka:** perlu jam tiba atau tidak; jenis kode pada kartu yang ada; kinerja wajah pada anak; kelayakan pos BOS; tarif pesan.

## Katalog permainan IFP dan bukti belajar

Ringkasan `research/catalog/`, `research/data/rincian-permainan.json`, `research/data/pustaka-ifp.json`, `scripts/ifp_library.py`, serta skrip situs `catalog.js`, `game-profiles.js`, dan `evidence.js` (repo risetsigrak, commit 41f31f9). Pendataan sumber dilakukan pada 29 November 2026. Tanda: **sumber** = halaman publik penyedia atau data riset; **rancangan** = usulan SIGRAK yang belum diuji; **perlu validasi** = belum terbukti di kelas atau belum terverifikasi.

### 1. Tujuan dan pembedaan kunci

Bagian ini memetakan aktivitas IFP (Interactive Flat Panel) dari tujuh platform Indonesia, lalu menerjemahkannya menjadi rangkaian SIGRAK **TP dalam ATP sekolah → sesi → bukti per murid → tinjauan → tindak lanjut**. Temuan pokok: game publik kuat pada hubungan *materi, kelas, cara bermain*. Tidak satu pun sampel memperlihatkan rangkaian CP → TP/ATP → bukti per murid → tindak lanjut antarsesi. Celah ini menjadi peluang SIGRAK sumber: audit 7 game.

- **Konsep** = tindakan inti yang dapat diamati, dinamai "tindakan + objek/aturan" (mis. "Jumlahkan Harga dan Hitung Kembalian"). Tema, jenjang, perangkat, kompetisi, timer, bantuan, dan label merek ("pintar", "AI") hanya menjadi variasi. Jumlahnya 120 sumber.
- **Rujukan/variasi** = implementasi konkret di platform (judul, URL, bentuk, mapel, jenjang). Ada 1.447 rujukan unik. Implementasi identik, misalnya sematan yang sama, menjadi satu rujukan dengan dua tautan. Gunakan dua konsep bila cara berpikir, tindakan, atau bukti akhirnya berubah ("Sayuran" untuk mewarnai ≠ "Cocok Sayur" untuk memilah) sumber.
- **Bukti pembelajaran** = respons/observasi yang terikat pada satu TP dan satu subjek (tim atau murid), lengkap dengan kondisi bantuan, lalu ditinjau guru rancangan.
- **Usulan adaptasi** = versi SIGRAK dengan soal, visual, rubrik, dan versi cetak sendiri yang terinspirasi mekanik umum. Simpan atribusi dan izin aset. Konten penyedia tidak disalin rancangan.
- **Metrik permainan bukan bukti penguasaan.** Skor, posisi tali, bintang, laba simulasi, waktu, lencana, tayangan, dan rating hanya menjadi informasi sesi atau tanda minat. Skor tim tidak boleh disalin menjadi bukti individu karena tim dapat menang walaupun hanya satu anak yang menjawab sumber bab 14 + rancangan.

Acuan CP Matematika: BSKAP 046/H/KR/2025 sumber.

### 2. Skema data

#### `pustaka-ifp.json` (objek, \~1 MB)

- `diperiksa`: `"29 November 2026"`.
- `sumber`: objek berisi 7 platform `{id: {nama}}` dengan label netral. ID: `c` sampai `i`.
- `konsep[]` (120). Semua field berupa string wajib: `id` slug kebab (`hitung-benda`, `tarik-tali`, `jam-waktu`), dipakai sebagai jangkar `#konsep-{id}` dan halaman `ifp-konsep-{id}.html`; `nama`; `jenis` (kelompok, 7 nilai); `alur` (alur kegiatan); `ilustrasi` (tampilan yang disarankan); `bukti` (yang dicatat); `alih` (adaptasi/uji transfer).
- `rujukan[]` (1.447):
- `id` unik dengan awalan platform: `ifp-e-work-` (794 lembar kerja), `ifp-e-lab-` (112), `ifp-e-game-` (111), `ifp-e-panduan-` (11), `ifp-d-`/`ifp-d-panduan-` (41), `ifp-h-{nomor}`, `ifp-i-`, `ifp-g-`, `ifp-f-`, dan `profil-{id}` (83).
- `konsep`: FK ke `konsep.id`.
- `nama`, `bentuk` (10 nilai), dan `mapel` sebagai label mentah yang belum dinormalisasi (87 kosong).
- `label_jenjang` sebagai label mentah ("Kelas 4", "TK A", "Mode Umum"; 275 kosong) dan `jenjang[]` sebagai kode ternormalisasi `paud|sd12|sd34|sd56|smp|sma` (316 kosong).
- `sumber[]` berisi 1–2 objek `{id, label, nama (alias di platform), status}`. `status` menjelaskan dasar bukti/batas akses, misalnya "Petunjuk publik ditelaah. Mode di katalog: 1 pemain." atau "Halaman 3 pada katalog. Terkunci." Sebanyak 19 rujukan memiliki dua sumber, semuanya `i`+`d`.
- `catatan[]`: ringkasan peneliti (570 terisi).
- Opsional: `profil_permainan` (83, FK ke profil platform C), dan `kurikulum` (bool pada 83 rujukan; `true` 13 = sumber menjelaskan kaitan kurikulum).

```json
{"konsep":[{"id":"hitung-benda","nama":"Hitung Benda Satu per Satu","jenis":"Numerasi",
  "alur":"Tentukan mana yang akan dihitung, tandai tiap objek satu kali, lalu sebut atau pilih jumlahnya.",
  "ilustrasi":"Benda di petak terpisah ...","bukti":"Jumlah pertama, cara menunjuk, penghitungan ganda dan bantuan.",
  "alih":"Ganti posisi benda yang sama. Uji apakah murid tetap mengenali jumlah."}],
 "rujukan":[{"id":"ifp-d-si-pemanah","konsep":"tembak-angka","nama":"Si Pemanah","bentuk":"Permainan",
  "mapel":"Matematika","label_jenjang":"Mode Umum","jenjang":[],
  "sumber":[{"id":"d","label":"Penyedia konten IFP D","nama":"Si Pemanah","status":"Kartu dan halaman deskripsi publik."},
            {"id":"i","label":"Penyedia konten IFP I","nama":"Si Pemanah","status":"Sematan di Penyedia konten IFP I. ..."}],
  "catatan":["Pemain menjawab hitungan melalui tema bidik sasaran. Sumber memosisikan skor sebagai hasil permainan."]}]}
```

#### `rincian-permainan.json` (array, 83 profil game platform C)

Semua field berupa string: `id` (slug platform C tanpa `game-`, mis. `tarik-tambang-matematika`, `kuis-kelas`), `materi`, `persiapan`, `langkah`, `hasil` (aturan ronde/skor/penyimpanan menurut sumber) **sumber**, `tujuan` (contoh tujuan belajar), `bukti` (yang dapat dicatat), `tindak_lanjut` (tugas transfer) **rancangan**, dan `jenis` (mekanik platform C).

Contoh: `{"id":"paud-hitung-gambar","materi":"Korespondensi satu-satu dan lambang bilangan 1–20.","hasil":"Bintang menandai jawaban tepat pada percobaan pertama.","bukti":"Catat total pertama, apakah anak menyentuh tiap benda satu kali, serta bantuan suara atau guru.","jenis":"Tebak atau kuis materi", ...}`

**Validasi build (`ifp_library.py`):** ID unik; himpunan `rujukan.profil_permainan` harus sama dengan ID profil; tiap rujukan memiliki konsep valid dan ≥1 sumber terdaftar. Render: rujukan dikelompokkan per konsep dan diurutkan menurut bentuk; profil platform C tampil dalam dua bagian, "Cara main menurut sumber" dan "Penerapan di kelas"; setiap sumber menampilkan `status`.

### 3. Taksonomi dan hitungan sumber: data

**Platform (per tautan sumber; total 1.466):** Penyedia konten IFP E 1.033 (794 lembar kerja, 112 lab, 105 permainan, 11 panduan, 6 simulasi, 5 alat) · Penyedia konten IFP H 163 (media interaktif) · Penyedia konten IFP D 88 (45 permainan, 41 panduan, 2 alat) · Platform game IFP C 83 (65 permainan, 17 simulasi, 1 alat) · Penyedia konten IFP I 80 (57 permainan, 16 rujukan platform, 4 media, 2 alat, 1 bacaan) · Penyedia konten IFP G 14 (7 paket konten, 6 bacaan/tonton, 1 permainan) · Penyedia konten IFP F 5 (3 permainan, 2 alat).

**Media/bentuk (per rujukan):** Lembar kerja 794 · Permainan 257 · Media interaktif 167 · Laboratorium 112 · Panduan guru 52 · Simulasi 23 · Rujukan platform 16 · Alat kelas 12 · Bahan baca/tonton 7 · Paket konten 7.

**Kelompok konsep, ditulis sebagai konsep/rujukan:** Pemodelan 29/271 · Kuis dan permainan 25/292 · Numerasi 24/388 · Literasi 20/247 · PJOK dan seni 9/27 · Perangkat guru 9/42 · Kertas dan kreasi 4/180.

**Mekanik/konsep terbesar:** Telusuri dan Salin Bentuk 116 · Pasangkan 74 · Isi Hasil Hitung 72 · Hitung Benda 71 · Temukan Perbedaan 51. Lintas lima platform: hitung-benda, tarik-tali, pasangkan, kode-lintasan, dll. Banyak konsep hanya punya satu rujukan.

**Mekanik platform C (`jenis`, 20):** Simulasi 17, Tebak/kuis materi 12, Puzzle 8, lainnya 1–4 (Lari jalur, Labirin, Tarik tambang, Kuis acara, Olahraga, Koding, Soal sendiri, dll.).

**Mapel ternormalisasi (regex filter atas `mapel`):** Matematika 379 · B. Indonesia 227 · IPAS/sains 161 · Informatika 119 · B. Inggris 52 · lainnya \<50 · tanpa label 380. **Jenjang:** sd12 475, sd34 495, sd56 495, paud 212, smp 116, sma 50. Sebanyak 829 rujukan berlabel SD.

**Katalog 83 judul platform C:** Matematika 28, B. Indonesia 15; mode 1 pemain 27, maks. 3 tim 18.

### 4. Tujuh game bab 14 dan alur bukti belajar

#### Audit sumber: halaman publik + uji singkat browser; efektivitas kelas perlu validasi

- **Tarik Tambang Matematika:** pengguna memilih operasi dan kesulitan; jawaban benar menggeser penanda dan jawaban salah memberi jeda. Posisi akhir ikut dipengaruhi tempo dan giliran, sehingga perlu cek pemodelan perorangan dengan benda.
- **Ojek Online Pintar:** laba mencerminkan kinerja simulasi; untuk TP kembalian, pakai respons transaksi dan satu kasus individual baru.
- **Robot Kurir:** bintang mencampur keberhasilan, percobaan, petunjuk, dan panjang lintasan; uji dengan peta baru dan prediksi.
- **TTS IPAS:** kata yang terbuka karena petunjuk tidak setara dengan jawaban mandiri.
- **Jam Analog:** pisahkan membaca jam, mengatur jarum, dan menghitung durasi; cek dengan jam kertas.
- **Penalti Pintar:** kuis menunjukkan pengetahuan aturan PJOK, sedangkan gol hanya menunjukkan aksi dalam game. Keterampilan fisik perlu diamati di lapangan.
- **Kuis Kelas:** pemetaan ke TP bergantung pada soal guru. Audit tidak menemukan rekap per murid antarsesi.

Pembanding: Aplikasi kuis K memisahkan ketepatan dari skor game; mode kertas mengumpulkan jawaban individual dengan kartu cetak tanpa perangkat per murid. Rekap arena kuis C belum terverifikasi perlu validasi.

**Memilih game untuk diadaptasi rancangan:** tentukan fungsi (penyegar tanpa catatan individu, latihan, atau cek), tulis satu kemampuan teramati, uji faktor pengganggu (petunjuk, tebakan, teman dominan), buat isi sendiri dengan izin, lalu tutup dengan keputusan tindak lanjut.

#### Alur bukti belajar rancangan

Rancangan ini memperinci fitur **Game kelas** SIGRAK di langkah RPM. Dokumen `arumiforge/sigrak docs/final/ifp-classroom.md` mencatat perluasan IFP di luar v1. Alurnya: **Pilih TP di RPM → Pilih kegiatan dan cara menjawab → Main dan bahas → Ambil bukti → Tinjau dan simpan → Jadwalkan cek susulan.** Sebelum kelas, sistem menawarkan game yang sudah ditelaah untuk TP. Guru boleh mengubah soal atau memilih versi cetak, lalu versi dikunci saat sesi dimulai. Selama kelas, guru mencatat kesalahan umum dan memakai isian cepat rubrik untuk cek perorangan. Sesudah kelas, guru memisahkan hasil kelompok dari hasil perorangan, lalu jurnal dan rekap **merujuk** bukti yang sudah ditinjau tanpa input ulang. Pada pertemuan berikutnya, sistem menampilkan tindak lanjut tertunda dan riwayat bukti.

Contoh: TP rekaan `TP-MAT-A-07` (pengurangan sampai 20 dengan benda), versi IFP dan kartu, cek perorangan `16 − 7 = 9`.

**Rubrik status:** *Mandiri* (semua komponen terpenuhi tanpa petunjuk jawaban) · *Dengan bantuan* (terpenuhi setelah petunjuk yang mengarahkan solusi) · *Perlu penguatan* (murid sudah mencoba dan komponen yang keliru teridentifikasi) · *Belum teramati* (absen, belum mendapat giliran, jawaban kosong, atau hanya ada jawaban tim; tanpa nilai, lalu dijadwalkan). Demo `evidence.js`: S-01/Tim T-02 benar 5/6 menghasilkan ringkasan tim, **belum** bukti individu. B-01 M-07 berstatus dengan bantuan. B-02 M-07 menjadi "Mandiri pada satu kesempatan", sementara B-01 tetap terlihat. M-11 berstatus "Belum teramati".

**Data minimum:** Peta kurikulum (versi CP, fase, versi ATP, ID+versi TP, posisi) · Paket/butir/rubrik (ID+versi, kesulitan, indikator TP, media, alternatif cetak) · Sesi (sekolah, rombel, tahun ajaran, tanggal kegiatan, guru, langkah RPM, mode, versi paket) · Respons/observasi (ID bukti, butir, subjek `tim`|`murid`, urutan percobaan, cara jawab, hasil per komponen, bantuan, sumber data, penanda diamati langsung) · Tinjauan & tindak lanjut (status, peninjau, tanggal cek ulang, tindakan, sesi lanjutan).

**Aturan hitung:** *ketepatan kesempatan pertama* = benar pada percobaan pertama ÷ butir sah yang dijawab; tampilkan pecahan asli (6/8), jumlah butir kosong/batal, dan hasil percobaan ulang secara terpisah. *Cakupan bukti* = murid sasaran dengan ≥1 bukti individu tertinjau ÷ murid sasaran, misalnya "18/24 punya bukti, 3 absen, 3 hadir tanpa bukti". *Perkembangan*: "Mandiri pada satu kesempatan" berubah menjadi "Mandiri konsisten" setelah ada 2 bukti individu sebanding pada hari berbeda tanpa bantuan. Ambang ini dapat diatur perlu validasi. *Tugas sebanding* memiliki TP, indikator, kesulitan, dan rubrik yang sama; versi cetak dan digital digabung setelah guru memeriksa kesetaraannya.

**Penyimpanan dan akses:** jawaban hasil diskusi disimpan sebagai bukti tim. Petunjuk yang membocorkan solusi dibedakan dari akomodasi akses. Urutan percobaan dipertahankan. ID bukti dibuat di perangkat guru dan masuk antrean lokal. Pengiriman ulang bersifat idempoten. Konflik dua perangkat diselesaikan guru, dan ringkasan dihitung ulang. Bukti membawa rombel dan versi saat kegiatan berlangsung. Game luar tanpa keluaran terdokumentasi disimpan sebagai tautan bahan. Impor CSV hanya dilakukan setelah sesi, butir, peserta, dan asal datanya cocok. Guru melihat data per murid untuk rombelnya. Kepala sekolah dan pengawas melihat ringkasan cakupan, TP yang perlu dukungan, dan tindak lanjut; agregat untuk kelompok kecil dibatasi. Riwayat akses, masa simpan, dan tinjauan UU PDP diperlukan sebelum data nyata dipakai.

**Pilot perlu validasi:** satu kelas II dengan dua cek setara; cek ulang dilakukan 7–14 hari kemudian. Target: ≥80% murid hadir memiliki bukti individu, median pencatatan ≤5 menit, dan 0 hasil tim yang disalin sebagai bukti individu.

#### Kuis Kelas sumber + rancangan

Sumber: XLSX/CSV/tempel/ketik, 3–60 soal, ≤1 MB, 2–4 pilihan, kunci berupa huruf atau teks. Mode Silang Nol Soal, Kotak Misteri, dan Ular Tangga Soal mendukung 2–6 tim. Tautan peserta berlaku 30 hari, sedangkan tautan kelola dipisahkan. Rancangan SIGRAK memakai status **Draf → Perlu diperiksa → Siap untuk kelas (versi terkunci; setiap perubahan menjadi draf baru) → Sesi aktif → Selesai (soal yang sering keliru)**. Validasi mencakup baris bermasalah, kunci kosong/ambigu, impor ulang, kunci yang diedit saat sesi, dan tautan kedaluwarsa.

#### Tarik Tambang Matematika sumber + rancangan

Sumber: dua tim pada satu layar atau melawan komputer; operasi tambah sampai FPB serta campuran; empat tingkat; jawaban salah memberi jeda. Rancangan SIGRAK memakai enam ronde. **Kedua kelompok menjawab soal yang sama**, dan pemenang ronde ditentukan oleh ketepatan, bukan kecepatan. Status: Siap → Menjawab (jawaban tersembunyi sampai ronde ditutup) → Ditutup (benar = 1 poin, skor berubah sekali) → Pembahasan → Selesai (seri dicatat; jumlah ronde selesai ditampilkan). Kasus khusus: tekan dua kali hanya mencatat jawaban pertama; saat waktu habis, jawaban yang masuk dinilai; jeda mengunci timer dan input; jika layar putus, sesi dilanjutkan dari perangkat kendali; jika kunci keliru, ronde dibatalkan dan alasannya dicatat.

### 5. Temuan telaah platform IFP sumber

- Pola yang paling sering muncul adalah memilih jawaban, memasangkan, mengurutkan, dan mencoba ulang. Pembeda penting: apa yang dinilai, siapa yang terlihat menjawab, dan apa yang dapat dipakai pada pertemuan berikutnya.
- **Penyedia konten IFP D:** 29 kartu Umum, 17 Junior, 41 panduan; sebagian memiliki bank soal dan klasemen.
- **Penyedia konten IFP E:** 111 game (25 dapat dimainkan, 86 terkunci), 112 misi lab dengan format prediksi–eksperimen–pengamatan–simpulan di 10 bidang, dan 794 lembar kerja. Penyimpanan catatan misi memerlukan akun. Presensi Penyedia konten IFP E perlu dipisahkan dari alur bukti belajar.
- **Penyedia konten IFP G:** paket koleksi luring. Ukuran koleksi merupakan klaim penyedia. Pisahkan persiapan luring, pelaksanaan, dan sinkronisasi catatan.
- **Penyedia konten IFP H:** 163 media per topik dengan beberapa mode. Pisahkan **paket topik** dari **aktivitas** dan catat bukti hanya untuk mode yang dimainkan.
- **Penyedia konten IFP I:** 78 kartu (karya guru, media, embed) dengan tinjauan sebelum terbit. Tayangan menunjukkan penggunaan, bukan bukti belajar. Simpan versi karya, izin aset, dan revisi KKG.
- **Penggabungan:** Jam Analog/Jam Ajaib masuk ke `jam-waktu`; Tarik Tambang/Tug of War/Tarik Dino ke `tarik-tali`.
- **Matriks keluaran:** posisi tim menunjukkan kinerja ronde; jejak percobaan menunjukkan perubahan strategi; simulasi menghasilkan prediksi dan simpulan; lembar cetak dinilai dengan rubrik; tayangan/lencana menunjukkan minat saja.

### 6. Implikasi untuk aplikasi SIGRAK rancangan

**Entitas:** `Platform` 1–N `TautanSumber(status)` N–1 `Rujukan(bentuk, mapel mentah+normal, jenjang mentah+kode, catatan, ada_kurikulum)` N–1 `Konsep(alur, ilustrasi, bukti, alih)` N–1 `KelompokKonsep`; `ProfilGame` bersifat 0..1 per rujukan. Hubungan Konsep↔TP adalah N–N **per ATP sekolah** yang dipetakan guru, bukan bawaan katalog perlu validasi. Rantai kelas: `PetaKurikulum → PaketKegiatan(versi) → Butir/Rubrik(versi) → Sesi → Bukti(subjek tim|murid) → Tinjauan → TindakLanjut`. Jurnal dan rekap merujuk bukti. `BankSoal` berversi, sedangkan `TautanBerbagi` memisahkan hak buka dari hak kelola dan memiliki kedaluwarsa.

**Pencarian/filter:** pengguna mencari menurut tindakan murid di nama konsep, metode, dan teks rujukan (huruf kecil, tanpa diakritik). Filter mencakup sumber, bentuk, kelompok, 10 mapel ternormalisasi, 6 jenjang, dan "ada penjelasan kurikulum". Konsep tampil jika ≥1 rujukan lolos filter. Katalog judul memakai filter jenjang, materi, mode main, dan "ada versi tanpa layar".

**Alur guru:** RPM → pilih TP → 2–3 rekomendasi konsep sesuai bahan dan mode (IFP/satu perangkat/kertas) → kunci versi → jalankan → catat cepat per rubrik → tinjau → simpan dan jadwalkan cek ulang → tindak lanjut muncul pada pertemuan berikutnya.

**Aturan klaim:** skor, bintang, laba, waktu, dan lencana hanya tampil di ringkasan sesi, bukan sebagai status TP individu. Status TP hanya berasal dari bukti individu yang ditinjau guru dan memuat kondisi bantuan. Tampilkan pecahan dengan penyebutnya serta pisahkan percobaan pertama dari percobaan ulang. Label kurikulum dari penyedia adalah klaim sumber yang perlu diperiksa guru. Klaim efektivitas memerlukan pembanding. Konten pihak ketiga ditampilkan sebagai tautan dan atribusi; adaptasi memakai isi sendiri.

## Kurikulum KSP/KOSP dan platform pembanding

Ringkasan `research/curriculum/*`, `research/data/kasus-kosp-2026.json`, `research/platforms/*`, skrip `kosp-cases.js` dan `profil-a.js`. Penelusuran kurikulum diperiksa 28–29 November 2026. Label: **sumber** tercantum di dokumen resmi/publik; **praktik** teramati di sekolah/platform nyata; **rancangan** usulan SIGRAK, belum dibangun/diuji; **perlu validasi** belum terverifikasi.

### A. Kurikulum

#### A1. Kerangka regulasi 2026/2027 (SD dan MI) sumber

- **Permendikbudristek 12/2024, diubah Permendikdasmen 13/2025** (kurikulum PAUD–Dikdasmen): struktur per kelas. Ps. 31: batas mulai Kurikulum Merdeka 2026/2027, satuan 3T 2027/2028. Ps. 32: transisi bertahap/serentak. Ps. 16–19: kokurikuler (lintas mapel, 7 Kebiasaan Anak Indonesia Hebat/7KAIH, bentuk lain). Ps. 22: wajib sedia minimal kepramukaan.
- **Permendikdasmen 1/2026** (Standar Proses): berlaku 5 Januari 2026, mencabut Permendikbudristek 16/2022. Kaitan: Standar Isi Permendikdasmen 12/2025, SKL. **Permendikdasmen 26/2025** (Standar Pengelolaan): dasar RKT/RKAS.
- **CP:** Kepka BSKAP 046/H/KR/2025; revisi terbatas **Kepka BKPDM 020/2026** (Juni 2026) hanya untuk Pendidikan Agama dan Budi Pekerti.
- **MI: KMA 450/2024 diubah KMA 1503/2025.** Lampiran II Bab V "Kurikulum Madrasah": 4 isi minimum (karakteristik s.d. perencanaan), pelibatan pihak madrasah, kajian ulang menjelang tahun ajaran, contoh rencana pembelajaran, penetapan kepala madrasah. Tabel struktur MI (kelas I: Al-Qur'an Hadis, Akidah Akhlak, Fikih, Bahasa Arab terpisah). Bab VIII: transisi 2026/2027, 3T 2027/2028. Kerangka dasar memuat Panca Cinta/Kurikulum Berbasis Cinta (KBC). CP PAI dan Bahasa Arab madrasah: Kepdirjen Pendis 9941/2025 (naskah perlu validasi). Pedoman KBC **KMA 512/2026** baru terlihat dari publikasi kegiatan perlu validasi.
- **KKA** (Koding dan Kecerdasan Artifisial): pilihan kelas V–VI SD sesuai kesiapan. **Bahasa Inggris** wajib SD kelas III–VI mulai 2027/2028 (diumumkan 10 Nov 2026).
- **Pilot Kudus/Jateng:** pedoman kalender Jateng 2026/2027; Kepgub 100.3.3.1/5/2026 (buku muatan lokal Bahasa Jawa); Perda Kudus 2/2024. Kalender MI Kudus perlu validasi.
- **Panduan:** KSP revisi 2025 (BSKAP), Panduan Kokurikuler, Panduan Pembelajaran dan Asesmen, panduan KSP dan perubahan iklim (Dit. SD).

#### A2. Istilah

- **KOSP** = Kurikulum Operasional Satuan Pendidikan (panduan 2022). **KSP** = Kurikulum Satuan Pendidikan (panduan revisi 2025, SD/SMP). **Kurikulum Madrasah** = istilah KMA 1503/2025 untuk MI; lapangan Kemenag juga memakai **KOM** (Kurikulum Operasional Madrasah). Aplikasi sebaiknya menampilkan istilah sesuai jenis satuan. sumber
- **CP** Capaian Pembelajaran (per mapel dan fase; SD/MI fase A–C), **ATP** Alur Tujuan Pembelajaran, **TP** Tujuan Pembelajaran, modul/rencana (RPP), rubrik, asesmen.
- **Kokurikuler** menggantikan posisi P5 (Projek Penguatan Profil Pelajar Pancasila); jenis lain: intrakurikuler, ekstrakurikuler, muatan lokal. **Gelar karya** = pameran hasil kokurikuler. **RKT/RKAS**, **EDM** (Evaluasi Diri Madrasah), **e-RKAM**, **Rapor Pendidikan** (diperbarui Oktober 2026), **PBD** (Perencanaan Berbasis Data), **3T**. **Panca Cinta:** cinta Allah dan Rasul-Nya, ilmu, lingkungan, diri dan sesama, tanah air.

#### A3. Komponen dokumen sumber

Siklus panduan BSKAP: baca kondisi murid dan sekolah → pilih tujuan prioritas → tetapkan kegiatan dan waktu → siapkan rencana dan bukti belajar → tinjau dan perbaiki.

| Bagian | Pertanyaan kerja | Bukti/keluaran |
| --- | --- | --- |
| Karakteristik | Apa yang dikuasai murid, hambatan, sumber belajar? | Indikator mutu, asesmen, pendapat guru/murid, periode |
| Visi, misi, tujuan | Perubahan apa dalam semester/tahun? | Tujuan teramati, ukuran awal, target, penanggung jawab |
| Pengorganisasian | Intra, ko, ekstra, atau mulok? | Peta kelas, waktu efektif, pembagian tugas, jadwal alternatif |
| Perencanaan pembelajaran | Apa yang dilakukan murid, bagaimana tahu tercapai? | Contoh rencana, asesmen, penyesuaian (MI: wajib contoh rencana) |
| Evaluasi dan pendampingan | Kapan ditinjau, bagaimana guru dibantu? | Jadwal tinjauan, karya murid, refleksi, tindak lanjut supervisi, keputusan lanjut/ubah/hentikan |

Peran: kepala satuan memimpin dan menetapkan; tim kurikulum dan guru menyusun; komite memberi masukan; pengawas mendampingi sesuai kewenangan.

#### A4. 38 kasus pelaksanaan 2026 di 23 provinsi praktik

Kriteria: sumber publik menunjukkan kegiatan berjalan pada 2026; satu entri per kegiatan per jenjang. Jumlah entri tidak untuk memeringkat provinsi. Mayoritas tidak menautkan dokumen KOSP utuh, jadi keterkaitan formal dengan KOSP perlu validasi.

- **Jenjang:** SMP 19, MI 11, SD 8.
- **Provinsi:** Jawa Tengah 6; Sulawesi Selatan 3; Kalimantan Selatan 3; masing-masing 2: DIY, Gorontalo, Jawa Timur, Papua Tengah, Kalimantan Barat, Riau; masing-masing 1: Kepri, DKI, Jabar, Maluku, NTT, Bali, Kaltara, Aceh, Kaltim, Lampung, Banten, Sumbar, Sumut, NTB.
- **Tema (7):** Seni, budaya dan bahasa 8; Ekologi dan karya 8; Literasi dan numerasi 7; Keagamaan dan karakter 5; Kewirausahaan dan numerasi 4; Pembelajaran kontekstual 4; Digital, koding dan STEM 2.
- **Contoh:** MIN 3 Bantul ecoprint Fase A; MIN 1 Sleman simak'an Al-Qur'an; Market Day (MIS Al Mourky, SD Al Kautsar: biaya, harga jual); MIN 2 Sinjai poster Canva di tablet dan sudut jam di papan interaktif; SDN 019 Sepaku asesmen awal → kelompok fleksibel; SD Negeri Tlahap kopi lokal; MIN 1 Sukoharjo kegiatan beda per fase.
- **Pola:** kokurikuler berujung gelar karya; bukti publik umumnya berita, tanggal, foto, jumlah peserta. Bukti pemahaman murid jarang dipublikasikan.

**Skema JSON** — array 38 objek, 12 field string wajib: `id` (slug, jangkar `#kasus-kosp-<id>`), `jenjang` (SD|MI|SMP), `provinsi`, `wilayah` (kab/kota), `waktu` (teks bebas: tanggal, rentang, "Dilaporkan …", "Semester genap 2025/2026"), `tema` (7 nilai), `sekolah`, `praktik`, `bukti` (yang dibuktikan + keterbatasan), `adaptasi`, `url`, `sumber`.

```json
{"id":"sd-telkom-batam","jenjang":"SD","provinsi":"Kepulauan Riau","wilayah":"Kota Batam",
 "waktu":"21 April 2026","tema":"Seni, budaya dan bahasa","sekolah":"SD Telkom Batam",
 "praktik":"Kokurikuler bertema Kartini: tari Zapin, angklung, puisi … drama tentang perundungan.",
 "bukti":"Dokumentasi mencatat tanggal, penampilan, pameran. Dokumen KOSP utuh tidak ditautkan.",
 "adaptasi":"Pilih satu isu dekat dengan anak, beri pilihan puisi, drama, atau karya visual.",
 "url":"https://sdtelkom-btm.sch.id/…","sumber":"Laporan SD Telkom Batam"}
```

Celah model: `waktu` tak terstruktur; tidak ada kelas/fase, status bukti, atau tautan dokumen KOSP.

**Logika tampilan:** `build_site.py` membuat kartu `<details class="curriculum-case" id="kasus-kosp-{id}">` dengan `data-jenjang/provinsi/tema`, terurut provinsi→sekolah, plus ringkasan "38 praktik di 23 provinsi · 8 SD · 11 MI · 19 SMP". `kosp-cases.js`: opsi dropdown dari nilai unik (urut locale id); teks dinormalisasi (huruf kecil, tanda hubung → spasi), semua kata harus cocok; filter AND; status "N dari 38 contoh"/"Tidak ada contoh yang cocok."; hash `#kasus-kosp-<id>` mereset filter bila perlu, membuka kartu, menggulir; form tersembunyi sampai JS aktif.

#### A5. Indeks dokumen resmi sumber

Portal Praktik Baik KSP (93 dokumen lintas jenjang): 37 kartu SD/MI dan SMP diindeks, 36 PDF terbaca (48–309 halaman). Muatan: antikorupsi, kebencanaan (periode 2026/2027), geopark, lingkungan-budaya-pariwisata, KKA, STEM, literasi Papua, P4GN, sekolah alam. Struktur yang layak ditiru: geopark sebagai bahan IPAS dengan jurnal observasi; penyesuaian pascabanjir; peta evakuasi; kalender semester per tema; supervisi sejawat. MI: MIN 2 Kotabaru publikasi Bab IV dan instrumen 2026/2027. Periode di sampul bukan bukti pelaksanaan.

#### A6. Inovasi

Studi praktik: SD Swasta Reformasi Kupang (beban administrasi, waktu); SD Negeri Tlahap (tindak lanjut supervisi tidak merata); 3 SD Borobudur (kekurangan guru, teknologi terbatas); SDN 005 Loa Janan Ilir (Rapor Pendidikan untuk literasi-numerasi); MIS Al-Khairiyah (rapat kerja KMA 1503/2025, KBC).

Enam kandidat rancangan: membaca dengan tujuan; pasar setempat dan numerasi; cerita lisan/engklek; air dan sampah sekolah; PJOK inklusif; koding tanpa perangkat. Pilot rekaan: membaca-dialog kelas IV (12/24 → target 18/24 dalam 6 minggu); MI "Merawat Air" kelas V. Prinsip: pisahkan keterlaksanaan, partisipasi, pemahaman; simpan periode, pembagi, definisi rubrik; murid absen = "belum diukur"; hentikan kegiatan yang hanya menambah isian.

#### A7. Rancangan KSP/KOM di SIGRAK rancangan

**Pekerjaan inti:** saat aturan atau hasil belajar berubah, kepala satuan menemukan bagian terdampak, menyepakati satu tindakan, dan melihatnya di rencana guru.

**Alur:** pilih SD/MI, wilayah, tahun ajaran → buka dokumen lama atau buat draf (contoh terisi/salinan/kosong) → tinjau bukti dan kebijakan → pilih perubahan dan program → minta masukan, catat penetapan → pantau dan evaluasi.

**Peran:** kepala satuan (tujuan, versi berlaku, penugasan); koordinator kurikulum (struktur, kalender, bukti mutu, peta dampak); guru (uji kegiatan, tautkan TP dan bukti, rubrik); komite/pengawas (masukan; pengawas melihat ringkasan agregat).

**Entitas:** *Dokumen* (jenis satuan, tahun ajaran, wilayah, kelas/fase, status draf→ditinjau→ditetapkan→diarsipkan, versi induk, penanggung jawab, tanggal berlaku, diff). *Rujukan* (penerbit, nomor, tanggal berlaku, cakupan jenjang/kelas, URL, tanggal verifikasi, jenis peraturan/panduan/edaran/praktik). *Keputusan/program* (masalah, bukti dasar, tujuan, cara, periode, penanggung jawab, ukuran, keputusan pascaevaluasi; tertaut struktur, jadwal, rencana). *Pemeriksaan* (rujukan + satu tindakan; bedakan syarat terverifikasi, data belum ada, saran; alasan bila saran ditolak). *Paket praktik* (konteks → tujuan → waktu → langkah → bukti → tinjauan; salinan menyimpan sumber dan perubahan lokal). AI hanya membantu pertanyaan/ringkasan/draf dengan tinjauan manusia.

**Peringatan contoh:** CP Agama diperbarui → daftar ATP/rencana yang dicek; jadwal literasi bentrok; bukti 4 murid belum ada → pengukuran susulan; siap rapat.

**Skenario uji:** MI memilih templat SD; kalender belum ada (draf + kalender sementara); CP satu mapel berubah; kegiatan dihitung ganda mapel+kokurikuler; koreksi versi ditetapkan → draf revisi; dua penyunting bentrok; sumber belum terverifikasi; pengawas hanya ringkasan.

**Pilot 90 hari (Kudus, 1 SD + 1 MI):** ukur menit kerja per peran, ketik ulang, peringatan ditindaklanjuti, keputusan yang muncul di perangkat kelas; pembanding Word/spreadsheet/arsip cetak. Minat adopsi dan bayar perlu validasi.

### B. Platform yang diteliti

Platform administrasi sekolah A ditelaah 29 November 2026; profil lain tanpa tanggal sendiri (dikomit 30 November 2026). Semua dari halaman publik penyedia praktik.

#### B1. Platform game IFP C

- **Tawaran:** 83 permainan/simulasi untuk IFP, laptop, tablet, HP; gratis tanpa akun; perlu internet. Filter jenjang, mapel, jenis.
- **Fitur:** mode satu pemain, duel, tim, kelas, lawan komputer. **Kuis Kelas:** 3–60 soal dari Excel/CSV (≤1 MB) atau editor, pratinjau menandai baris salah, tiga mode (Silang Nol Soal, Kotak Misteri, Ular Tangga Soal), tautan siswa 30 hari + tautan kelola.
- **Kekuatan:** tanpa login, soal guru sendiri. **Kelemahan:** tidak mencatat hasil per murid/TP. **Adopsi:** impor spreadsheet dengan validasi baris; satu bank soal → banyak mode. **Hindari:** permainan tanpa jejak bukti belajar.

#### B2. Penyedia belajar daring C

- **Tawaran:** bimbel (TKA, SNBT, CPNS, PPPK), pelatihan, kompetisi, tes minat, portal TKA, tryout sekolah, les privat, aplikasi Android, kredit AI.
- **Alat guru:** acak nama, bagi kelompok, timer, konversi nilai, scan, LJK; Pembuat Jadwal Otomatis (gratis 1 sekolah/20 kelas/30 guru); Jurnal Guru (jurnal, kehadiran, nilai, ekskul, 7KAIH; ekspor = Pro); Buku Ramadhan (PDF cetak atau kode kelas + PIN, rekap WhatsApp); arena kuis arena kuis C; alat AI (Generator ATP, RPP, Perencanaan Kokurikuler, Soal); Lab virtual 18 simulasi matematika.
- **Kekuatan:** banyak alat gratis, jalur cetak + digital. **Kelemahan:** tersebar, tidak tertaut dokumen kurikulum sekolah. **Adopsi:** akses kode kelas tanpa akun murid; rekap siap WhatsApp. **Hindari:** generator ATP/RPP lepas dari keputusan KSP dan bukti.

#### B3. Aplikasi jurnal guru B

- **Tawaran:** jurnal mengajar, presensi guru (ceklok GPS/QR) dan siswa, penilaian, supervisi KBM, asisten AI aplikasi B (RPP, prota/promes, LKPD, soal TKA/AKM).
- **Paket:** BASIC (batas 200 siswa sejak 1 Juli 2026); PRO (multi semester, Android/iOS/PWA, notifikasi WA, pemantauan kelas, CBT; harga "Rp 210" tanpa periode perlu validasi); MAX belum tersedia.
- **Alur:** admin menyiapkan jadwal → guru melapor pelaksanaan → jurnal/presensi → pimpinan melihat rekap.
- **Kekuatan:** administrasi harian, seluler. **Kelemahan:** setup admin berat; supervisi = status keterlaksanaan. **Adopsi:** jadwal sebagai sumber sesi; penanda wajib isi per rombel. **Hindari:** menyamakan jurnal terisi dengan mutu belajar.

#### B4. Platform administrasi sekolah A — pembanding terdekat

- **Tawaran:** Data Induk + 17 modul, paket gratis/Dasar/Lengkap/Premium (contoh Dasar 220 murid Rp462.000/tahun; modul jurnal gratis).
- **Data Induk:** 1 Tahun Ajaran = 1 semester, satu aktif; GTK, rombel, mapel; impor murid templat → pratinjau (baru, pembaruan, duplikat, ditolak) → konfirmasi; mutasi/kenaikan dengan riwayat rombel.
- **Modul:** modul absensi (wajah/QR/manual), modul poin (validasi BK), modul 7KAIH (kartu kertas + rekap cepat, paraf orang tua), modul piket, modul kesiswaan, modul voting, Portal Orang Tua; modul jadwal (generator, kunci), modul jurnal KBM (belum→draf→terisi→diparaf; Laporan KBM, Paket Supervisi), modul perangkat ajar (6 tahap + AI, TP dari Master ATP → Word), modul ajar (H5P), CBT, e-Rapor internal (wali kelas verifikasi → kepsek sahkan, buka kembali beralasan); modul TU, modul keuangan (penyusun SPJ dari BKU ARKAS); modul humas, Notifikasi WhatsApp.
- **Celah terdokumentasi:** modul jurnal tanpa catatan per murid dan observasi berskor; 7KAIH tidak otomatis ke rapor; modul perangkat ajar → modul ajar manual; CBT tidak otomatis ke rapor; tak tersambung e-Rapor resmi/RDM; e-Rapor diuji di SMP Fase D (SD/MI perlu validasi); presensi wajah butuh server.
- **Adopsi:** satu fondasi data + periode aktif; impor dengan pratinjau; status alur dengan paraf/pengesahan; satu isian → banyak laporan; jalur kertas; notifikasi default mati. **Hindari:** cakupan modul lebar sebelum alur inti terbukti; jurnal kepatuhan tanpa bukti murid.
- **`profil-a.js`:** tombol buka/tutup semua `<details class="module-detail">`; hash `#modul-<slug>` membuka modul.

#### B5. Peta situs riset

- **Profil tersendiri:** Platform game IFP C (→ profil, katalog 83 judul, audit game IFP bab 14), Penyedia belajar daring C, Platform administrasi sekolah A (17 modul, alur antarmodul), Aplikasi jurnal guru B.
- **Pustaka aktivitas IFP** (→ telaah platform IFP, pustaka gabungan): Penyedia konten IFP D, Penyedia konten IFP E, Penyedia konten IFP F, Penyedia konten IFP G, Penyedia konten IFP H, Penyedia konten IFP I.
- **Pembanding:** Aplikasi kuis K (laporan per peserta/butir, mode kertas → bab 14); Aplikasi aktivitas kelas J, Aplikasi jurnal guru L, Platform AI guru M, Generator modul ajar N (→ bab 02 peta pasar).
- **Resmi/penelitian:** Repositori Kemendikdasmen, Portal Praktik Baik KSP (→ indeks, katalog terapan), Ruang GTK (CP/ATP), EDM Kemenag (→ bab 07), Data Kemendikdasmen dan BPS (jumlah SD/MI → bab 02), dua studi game matematika (→ bab 14).

### C. Implikasi untuk aplikasi SIGRAK

**Pembeda rancangan, perlu validasi:** pesaing kuat di administrasi harian, presensi, jurnal keterlaksanaan, dan generator AI terpisah. Belum ada yang menghubungkan **rujukan aturan berversi ↔ keputusan KSP/Kurikulum Madrasah ↔ rencana guru ↔ bukti belajar murid ↔ evaluasi program**. SIGRAK mengisi rantai ini, mendukung SD dan MI setara (struktur, mapel kekhasan, KBC), dan tetap jalan dengan kertas/IFP/jaringan lemah.

**Fitur:** (1) pustaka rujukan berversi dengan cakupan dan tanggal verifikasi; perubahan aturan memicu daftar dokumen/ATP/rencana terdampak. (2) Editor KSP 5 bagian: status, diff, konflik, catatan penetapan (bukan pengganti penetapan resmi). (3) Program dengan ukuran awal, target, penanggung jawab, tinjauan, keputusan lanjut/ubah/hentikan. (4) Pemeriksa jadwal: hitung ganda mapel vs kokurikuler, kalender sementara. (5) Katalog 38 praktik sebagai paket yang bisa disalin dengan jejak sumber; filter jenjang/provinsi/tema/teks. (6) Bukti per TP yang membedakan keterlaksanaan, partisipasi, pemahaman; bukti cetak/lisan/digital setara. (7) Tampilan pengawas agregat tanpa data pribadi murid. (8) Impor dengan pratinjau baris; kode kelas tanpa akun murid. (9) AI hanya untuk draf, selalu ditinjau dan tertaut rujukan.

**Data:** Satuan (SD/MI, wilayah, 3T), Periode, Rujukan, DokumenKSP + Versi + Bagian, Program, Pemeriksaan, Rencana, CP/ATP/TP berversi (CP Agama 2026 dan CP PAI-Bahasa Arab MI terpisah), Bukti, Tinjauan, PaketPraktik.

**Alur kunci:** aturan berubah → peringatan → bagian terdampak → draf revisi → masukan → penetapan → rencana guru → bukti → tinjauan → keputusan.

**Perlu validasi:** KMA 512/2026; Kepdirjen Pendis 9941/2025; kalender MI Kudus; struktur kelas dan arahan pengawas per sekolah; kecocokan e-Rapor SD/MI; harga dan minat bayar; dampak nyata praktik (bukti publik umumnya hanya keterlaksanaan).

## Riset lapangan: instrumen dan status

Sumber: panduan lapangan SIGRAK (29 Nov 2026). Lingkup SD/MI.

### 1. Prinsip

- **Satu kejadian nyata.** Narasumber menceritakan satu kejadian yang ia alami, sebaiknya yang terbaru. Ikuti dari pemicu sampai hasil dipakai penerima.
- **Pendalaman 5W1H** bila jawaban umum (kapan, hasil apa, siapa mengerjakan/memeriksa/menerima, di mana disimpan, mengapa, bagaimana urutannya) dan satu pembanding: "Kapan cara ini lancar?"
- **Artefak:** contoh kosong, anonim, atau rekaan. Data asli dan sistem produksi (e-Rapor SD, RDM, Dapodik, ARKAS) tidak dibuka.
- **Konfirmasi:** bacakan ringkasan dan catat koreksi narasumber.
- **Etika:** narasumber boleh melewati atau berhenti. Minta izin mencatat tanpa nama; rekaman dan penyalinan bahan perlu izin terpisah. Observasi dikoordinasikan dengan sekolah; data murid dicatat agregat.
- **Anonimisasi:** pakai kode, misalnya sekolah `SD-02`, sesi `G-03`/`KS-02`, murid `M-07`/`A-01`.
- **Isian mentah disimpan di luar Git**.
- **Label asal:** *dilihat langsung*, *diceritakan*, *ditunjukkan lewat contoh*, *pendapat/dugaan*, *simulasi*. Waktu dari narasumber ditandai **perkiraan**.
- **Minat, jadwal uji, dan pembelian** dicatat sebagai tiga hal terpisah.
- **Peran rangkap** dicatat sebagai dua kejadian bertaut. Di MI, pakai istilah narasumber.

**Persiapan:** 2–3 pertanyaan riset, kode, lembar catatan, jam, bahan rekaan, dan alternatif kertas. Variasikan SD/MI dan kondisi kerja; libatkan pengirim dan penerima. **Sesi singkat:** satu kejadian → satu hambatan → satu bukti → konfirmasi (blok **Inti**).

**Setelah sesi:** satu kejadian per baris dengan format `kode sesi · pemicu · langkah · alat · hambatan · akibat · bukti · hal yang perlu dicek`. Serah terima memakai kode kejadian yang sama di kedua sisi. Setiap ide fitur dijadikan uji konkret beserta pengujinya.

### 2. Instrumen

#### 2.1 Wawancara berdasarkan peran (titik masuk putaran pertama)

Ada 10 jalur. Tiap jalur: kejadian → pendalaman → contoh kosong → ringkasan. - **Kelas 1–6.** K1: anak belum siap mengikuti instruksi; bedakan *belum diamati* dari *diamati, perlu bantuan*. K2: membaca antarsesi; anak absen atau belum dapat giliran. K3: alat peraga; jawaban benar dengan alasan berbeda. K4: kelompok dengan alat terbatas; bukti kelompok dan bukti per anak. K5: menyusun soal, pola kesalahan, penguatan/ulang/tantangan. K6: rekap akhir tahun, catatan berbeda atau susulan, versi terbaru. - **Agama:** bedakan *hadir*, *sempat berlatih*, *keterampilan teramati*. **PJOK:** partisipasi, teknik, kesiapan lomba, tugas modifikasi. - **Operator Dapodik:** koreksi data dari guru, pelacakan status, kabar ke pengirim. **Bendahara ARKAS:** usulan guru dengan status *diproses / perlu dilengkapi / belum dapat ditindaklanjuti*; langkah di dalam dan di luar ARKAS. Urutan: K1 + satu K4–6 → operator → bendahara → lainnya.

#### 2.2 Wawancara guru (kelas, mapel, wali kelas)

Satu pelajaran nyata dari persiapan sampai langkah berikutnya. Sesi singkat: butir 1, 4, 7. 1. Pelajaran terbaru: kelas, topik, target murid. 2. Urutan persiapan; asal tujuan, contoh, bahan, strategi, soal; titik berhenti atau pindah alat. 3. Bagian dari templat dan bagian yang diubah, beserta alasannya. 4. Kapan lanjut, ulang, atau ganti cara, dan apa yang dilihat. 5. Info terakhir yang dicari saat mengajar dan dampaknya di kelas. 6. Siapa menjawab sendiri, perlu bantuan, atau belum dapat giliran; hasil tim dibandingkan respons individu. 7. Apa yang diisi atau dikirim sesudah kelas, penerimanya, dan bagian yang diketik ulang. 8. Catatan yang dibuka di pertemuan berikut; cek target semester. Catat **kejadian → bukti → keputusan**. Keluaran: urutan kerja yang disetujui, titik boros waktu, keputusan berbasis bukti, satu pertanyaan uji. Pendalaman game IFP: apakah pencatatan tambahan realistis.

#### 2.3 Wawancara pimpinan dan pemegang anggaran

Sesi singkat: butir 1–3 (supervisi) atau 7–8 (anggaran). 1. Supervisi terakhir: cara memilih guru atau kelas. 2. Bukti yang tersedia, pengirim, cara membuka, permintaan ulang. 3. Keputusan, cek ulang, bukti selesai. 4. Target KSP/KOM yang berubah dan buktinya. 5. Isi ringkasan dan laporan wajib. 6. Laporan kosong atau dua sumber berbeda: siapa memeriksa. 7. Keputusan alat terakhir: pengusul, penyetuju, pembayar, penentu. 8. Bukti syarat lanjut uji; siapa menyetujui dan kapan. Pisahkan pemakai, penyetuju, dan pemegang anggaran.

#### 2.4 Wawancara operator

Sesi singkat: butir 1–3 dan satu syarat penerimaan. 1. Rekap terakhir: asal, format, kapan siap. 2. Langkah sampai diserahkan; perpindahan aplikasi atau perangkat; yang diperiksa, diketik ulang, digabung. 3. Tanda diterima, alasan ditolak, siapa membetulkan. 4. Nilai kosong, nama ganda, atau susulan: penyebab, siapa boleh mengubah, versi benar. 5. Cara penerima tahu berkas diperbarui; nasib versi lama. 6. Koneksi putus: apa dilanjutkan dengan cara lain dan apa dicek ulang. Keluaran: peta serah terima, aturan penerimaan berkas, dan contoh koreksi untuk simulasi.

#### 2.5 Wawancara pengawas

1. Pendampingan terbaru yang mengubah langkah sekolah: pemicu dan sumber info. 2. Bukti yang diminta, kapan cukup, permintaan ulang. 3. Masukan, cara tahu tindak lanjut berjalan, bukti yang dibuka lagi. 4. Keputusan yang mungkin dengan 1–2 sekolah. Pra-kartu: alat terakhir yang dipilih, penyetuju, pembayar; lalu kartu A/B (bagian 3).
2. Pilih A, B, atau cara sekarang; alasan; apa yang mengubah pilihan. 6. Siapa berwenang, siapa harus berbagi bukti, dan langkah pertama. Keluaran: alur pembinaan, bukti minimum, pilihan beserta alasan, dan tingkat komitmen.

#### 2.6 Wawancara tematik

- **Keluarga:** kanal pengumuman, tindakan dan tenggat menurut keluarga (uji dengan pesan rekaan), HP berbagi, balasan non-aplikasi, tanda izin diterima, jalur koreksi, siapa boleh melihat kabar anak.
- **Kegiatan/lomba** (HUT, POPDA, MAPSI): penentu aturan dan PJ, perubahan jadwal, serah terima kelas, izin, biaya, pembatalan, evaluasi.
- **KKG/KKM:** alur usulan, pemeriksaan, dan versi; adaptasi lokal; umpan balik kelas; sumber, izin pakai ulang, kredit, dan pemeriksaan hasil AI.

#### 2.7 Observasi dan uji tugas

Label hasil: observasi nyata, simulasi, atau telaah layar. Tugas dibacakan tanpa menyebut tombol. Perbandingan memakai dua bahan setara dengan urutan dibalik; waktu belajar alat dipisah. Konfirmasi: cara mana dipakai besok dan apakah penerima akan menerima hasilnya. - **T1 · Topik ke rencana.** Kelas III, pecahan, 35 menit, miskonsepsi "dua potongan = setengah", kertas bekas. Mulai saat topik diterima. Selesai bila guru menyebut tujuan, bahan siap, pembuka, dan cek pemahaman. Kriteria: membandingkan bagian yang sama dan berbeda besar; cek pemahaman meminta alasan atau demonstrasi. - **T2 · Game dan jurnal.** Tim 5/6 benar, M-07 berhasil dengan petunjuk, M-11 belum dapat giliran. Kriteria: hasil tim sesuai cakupan; M-07 tercatat "dengan bantuan" dan diberi tindak lanjut; M-11 tercatat "belum teramati"; catatan bisa ditemukan lagi. Di kelas nyata, catat agregat hadir, giliran, bantuan, dan jeda guru untuk mencatat. - **T3 · Rekap dan koreksi.** A-01 = 75, A-02 absen, A-03 80 lalu disahkan 85. Kriteria: absen dibedakan dari nol; 85 dipakai dengan asal koreksi yang jelas. Catat kolom yang ditulis ulang, revisi, waktu tunggu penerima, dan pengesah.

**Metrik inti:** *waktu aktif* (mengerjakan, mencari, memeriksa); *waktu tunggu* (sinyal, orang lain, proses); *perpindahan alat* untuk tugas yang sama; *pengisian ulang* data yang sudah ada, beserta jenisnya; *bantuan/peninjauan*, beserta alasannya; *selesai* dan *diterima* sebagai dua status ("penerimaan belum dicek"). **Uji pemakaian ulang:** temui sesi yang sama 1–2 minggu kemudian dan minta contoh tindakan yang benar-benar diulang.

### 3. Hipotesis dan kriteria keputusan

**Dua model akses pengawas (hipotesis terbuka).** Manfaat kedua kartu sama (ringkasan bukti pembinaan, daftar tindak lanjut); data sesuai izin tiap sekolah. - **A · Mengikuti langganan sekolah:** akses gratis setelah **lima sekolah binaan** berlangganan paket sekolah, sesuai draf harga. Risiko: pengawas butuh portal untuk mengajak sekolah, padahal portal baru terbuka setelah sekolah kelima. Ukuran: waktu dari sekolah ke-1 sampai ke-5, jumlah sekolah aktif, tindak lanjut selesai. - **B · Paket dibeli pengawas:** akses tanpa menunggu ambang, berguna walau baru 1–2 sekolah ikut. Risiko: enggan membayar pribadi, atau sekolah tidak berbagi bukti. Ukuran: kesediaan memilih pada harga tertulis, pemegang anggaran, sekolah yang mau berbagi, frekuensi pakai ulang. - **Protokol:** tanya pengeluaran terakhir dulu; tukar dan catat urutan kartu; harga dan syarat sama untuk semua pembanding (tanpa harga, jawaban berstatus tanggapan konsep); harga pengawas tidak diturunkan dari harga guru atau kepsek. - **Kriteria selesai:** pilihan, pembeli, sekolah yang diperkirakan aktif, pekerjaan terbantu, dan komitmen pihak berwenang. Minat bukan bukti; jadwal uji yang disetujui atau pembelian terkonfirmasi adalah bukti.

**V-01 (persiapan mengajar), hipotesis pemilik yang belum diukur:** guru tersendat saat memilih tujuan, strategi, urutan, bahan, dan latihan; bahan tersebar di kertas dan beberapa aplikasi, sehingga mencari, belajar alat, dan mencatat ulang menyita perhatian; guru ingin kegiatan siap pakai yang bisa diubah (termasuk dengan alat sederhana) dan catatan kelas yang menunjukkan langkah berikutnya.

### 4. Status tugas terbuka

| Tugas | Status | Kriteria selesai |
| --- | --- | --- |
| V-01 persiapan mengajar | Instrumen siap; menunggu satu narasumber. Peran sasaran ditetapkan. Kejadian, satuan, urutan, waktu, bukti, dan konfirmasi belum ada | Satu guru dan satu topik yang baru diajarkan. Urutan dari topik diterima sampai bahan dipakai, alat, titik tersendat, keluaran anonim, dan koreksi guru atas ringkasan |
| Uji penggunaan di kelas dan rekap | Instrumen siap; menunggu jadwal dan izin sekolah | Satu pelaksanaan diamati sampai hasil diterima. Ukur waktu aktif dan tunggu, perpindahan alat, dan pengisian ulang. Ada contoh anonim cek pemahaman dan konfirmasi pengguna rekap |
| Uji dua model akses pengawas | Hipotesis terbuka; menunggu pengawas dan calon pembeli | Lihat bagian 3 |
| Uji presensi | Menunggu sekolah pilot | Cara lama dibandingkan daftar kelas web (opsional QR/barcode); waktu per peran, antrean, kesalahan, pemulihan luring, biaya |

Pertanyaan terbuka V-01: langkah pertama saat menerima topik, langkah terlama dan akibatnya, apa yang dipakai, cara tahu murid paham, pemakaian hasil sesudah pelajaran.

### 5. Skema lembar catatan dan checklist

**Lembar catatan:** satu lembar per sesi. Isian hanya ada di tab (tanpa server/localStorage) dan hilang saat dimuat ulang. Unduhan berupa `.txt` UTF-8 bernama `sigrak-catatan-<kode>.txt`. Karakter selain `a-z0-9_-` diganti `-`; bila hasilnya kosong, nama memakai `sesi`. Unduh ditolak bila kode sesi kosong. Isi berkas diawali `SIGRAK · Catatan riset lapangan`, lalu setiap field ditulis sebagai `Label\nNilai`, dipisah baris kosong.

Field (id → label): `session` Kode sesi (teks ≤40, wajib, mis. G-03) · `school` Kode sekolah (≤40, SD-02) · `date` Tanggal · `method` Jenis sesi (enum: Wawancara guru/pimpinan/operator/pengawas/tematik, Observasi, Uji tugas) · `context` Konteks dan persetujuan mencatat (peran, SD/MI, fase, cara kerja, persetujuan) · `sequence` Kejadian dan urutan kerja (kapan, pemicu, siapa melakukan apa, alat, hasil, penerima) · `friction` Hambatan dan dampak (penundaan, waktu aktif/tunggu, perpindahan alat, isian ulang, bantuan/revisi) · `evidence` Bukti dan asalnya (dilihat/diceritakan/contoh anonim/dugaan + kode bukti) · `result` Hasil dan konfirmasi peserta (selesai?, diterima atau "belum diperiksa", koreksi) · `followup` Tindak lanjut (pertanyaan terbuka, siapa menjawab, uji yang disepakati).

Uji pengawas juga mencatat urutan kartu, pilihan, alasan, dan komitmen. Observasi mencatat titik mulai dan selesai, bantuan, dan metode ukur.

**Checklist wawancara:** matriks 10 peran × 3 tahap, yaitu *Kejadian* (alur dicatat), *Bukti* (contoh dilihat atau diamati), dan *Konfirmasi* (ringkasan ditanggapi). Disimpan di localStorage `sigrak.interview-checklist.v1` sebagai array `"<slug>:<tahap>"`, mis. `"guru-kelas-3:bukti"`. Slug: `guru-kelas-1`…`6`, `guru-agama`, `guru-pjok`, `operator-dapodik`, `bendahara-yang-mengerjakan-arkas`. Tidak ada ekspor.

**Skema kejadian yang disarankan:** `kode_kejadian, kode_sesi, kode_sekolah, jenjang(SD|MI), peran, kelas?, pemicu, langkah[{urutan, aktor, alat}], hambatan[{isi, dampak}], metrik{aktif_menit, tunggu_menit, perpindahan_alat, pengisian_ulang[jenis], bantuan[], revisi[], asal(diukur|perkiraan)}, bukti[{kode, asal(dilihat|diceritakan|contoh|dugaan|simulasi)}], penerima, selesai, diterima(diterima|ditolak|belum_dicek), koreksi_narasumber, tindak_lanjut, kejadian_terkait[], komitmen(minat|jadwal_uji|pembelian)`.

### 6. Implikasi untuk aplikasi

- Status bukti murid minimal *mandiri*, *dengan bantuan*, dan *belum teramati*, ditambah *absen*. Semuanya berbeda dari nol. Hasil tim tidak otomatis menjadi bukti individu.
- Riwayat versi nilai (lama, baru, pengesah, alasan); penerima langsung melihat versi terbaru.
- Status serah terima guru → operator/bendahara/pimpinan mencantumkan pemilik tindakan dan status diproses, perlu dilengkapi, diterima, atau ditolak.
- Isi sekali, pakai di banyak keluaran: tujuan dan hasil dari rencana atau jurnal mengalir ke rekap. Pengisian ulang adalah metrik utama.
- Persiapan: topik → tujuan, pembuka, bahan, cek pemahaman; templat bisa diubah, ada opsi tanpa layar.
- Pengawas dan pimpinan hanya melihat data sesuai izin sekolah, dalam bentuk ringkasan bukti dan daftar tindak lanjut. Model A atau B jangan dikunci sebelum ada data komitmen.
- Mendukung luring dan perangkat bersama, dengan pemeriksaan setelah tersambung. Istilah MI (RDM, KKM, MAPSI) dapat dikonfigurasi.
- Lembar catatan dan checklist bisa menjadi modul validasi dengan skema di atas; data narasumber tetap lokal.

## Sistem situs panduan: Worker, data, build, desain

Sumber: repo `arumiforge/risetsigrak`, commit `41f31f9`. Tanpa nilai rahasia.

### 1. Arsitektur dan stack

Python mengubah Markdown di `research/` menjadi HTML di `browser/`. Worker Hono menyajikannya setelah memeriksa sesi.

```
Browser ──HTTPS (hanya PUBLIC_HOSTNAME, selain itu 421)──► Worker "risetsigrak" (Hono, run_worker_first)
  ├─ header keamanan, cek Origin untuk POST
  ├─ /login, /akun → React SSR            ├─ gerbang sesi ──► D1 "DB"
  ├─ /unduh/panduan.zip ──► R2 "RELEASES" (panduan/<RELEASE_ID>.zip)
  └─ halaman/aset ──► ASSETS (browser/); bab disisipi HTMLRewriter (edge.css + tombol Akun/Masuk)
  login ──► Turnstile Siteverify     cron harian ──► bersihkan sesi & percobaan login
```

- Stack: `hono` 4.13.23, `react` 19.3.1, `@radix-ui/react-dialog` 1.3.1, Hugeicons; dev `wrangler` 4.169.1, `typescript` 7.0.2, `esbuild` 0.28.2; Python 3.12 dengan `Markdown` 3.10.2 dan `beautifulsoup4` 4.14.3; Node 24 di CI.
- `wrangler.jsonc`: compat `2026-11-29`; assets `./browser` (`html_handling`/`not_found_handling` `none`); D1 `DB` (`risetsigrak`), R2 `RELEASES` (`risetsigrak-releases`); cron `17 20 * * *` UTC; log 100%, trace 1%.
- Bindings: `ASSETS`, `DB`, `RELEASES`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (secret), `PUBLIC_HOSTNAME`, `RELEASE_ID`, `MODE`.

### 2. Worker: rute, sesi, keamanan

Urutan middleware (`src/edge/worker.ts`): 1. **Header** untuk semua respons: - `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`, `X-Robots-Tag: noindex, nofollow`, `Referrer-Policy: same-origin`. - CSP: `default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:`. 2. **Hostname**: production wajib `https` + `PUBLIC_HOSTNAME`; development hanya loopback. Selain itu **421**. POST wajib `Origin` sama dengan origin URL, selain itu **403**. 3. **Gerbang sesi**: `tokens.css`, `base.css`, `edge.css`, dan `login.js` selalu publik. Yang diteruskan hanya GET/HEAD untuk halaman pembaca, `/akun`, `/assets/*`, dan ZIP, serta POST `/akun/kredensial`, `/akun/akses`, `/logout`. Selain itu **404** (`404.html`), misalnya `/README.md`. - Tanpa sesi dengan `login_required=0`: halaman pembaca dan aset (kecuali `account.js`) dibuka. - Tanpa sesi dengan login wajib: halaman/ZIP → **302** `/login?next=…`; aset/POST → **401**.

"Halaman pembaca" mencakup `/`, `"/"+alamat` dari `pages.json`, `/ifp-konsep-*.html`, dan rute lama `/12-peta-empat-situs.html`.

| Metode | Path | Perilaku | Siapa |
| --- | --- | --- | --- |
| GET | `/login` | Form React; 503 jika Turnstile aktif tanpa kunci. | Publik |
| POST | `/login` | Form ≤ 8 KB (415 jika bukan urlencoded). 400, 401, 409, 429, 503; sukses 303 ke `next`. | Publik |
| POST | `/logout` | Hapus sesi dan cookie, 303 `/login`. | Bersesi |
| GET | `/akun` | Halaman akun; `?tersimpan=kredensial\\|akses` memunculkan notifikasi. | Selalu bersesi |
| POST | `/akun/kredensial` | Ganti nama pengguna/kata sandi. 400, 409 bentrok, 303. Sesi lain dihapus. | Bersesi |
| POST | `/akun/akses` | `loginRequired` dan `turnstileEnabled` bernilai 0/1. 403 bukan admin, 400 tanpa kunci Turnstile, 303. | Admin |
| GET/HEAD | `/unduh/panduan.zip` | Stream R2 dengan nama unduhan `panduan-riset-sigrak.zip`. 404 jika objek tidak ada. | Selalu bersesi |
| GET | `/12-peta-empat-situs.html` | 301 ke `/12-peta-situs-riset.html`. | Mode baca |
| GET | `*` | Ambil dari ASSETS; bab disisipi `edge.css` dan tombol Akun/Masuk. | Mode baca |

- Galat → 503. `safeNext` hanya menerima path internal yang dikenal, selain itu `/`.
- **Sesi**: token 32 byte acak (hex). D1 menyimpan SHA-256-nya.
- Cookie `__Host-sigrak_session`: `HttpOnly`, `SameSite=Lax`, `Secure`, 8 jam.
- Umur tetap. Akun `active=0` langsung kehilangan akses.
- **Batas login** hanya berlaku saat Turnstile **nonaktif**:
- Jendela tetap 5 menit per SHA-256 `CF-Connecting-IP`, maksimal 12 percobaan.
- Login yang berhasil ikut dihitung. Percobaan ke-13 → 429.
- **Turnstile**:
- Lokal memakai kunci uji resmi. Produksi menolak kunci berpola uji `[123]x0…`.
- Siteverify: timeout 6 detik, wajib `success`, `hostname = PUBLIC_HOSTNAME`, dan `action = "login"`.
- Klien `login.js`: render eksplisit, status `role=status`, tombol "Coba lagi".
- **Mode pembaca**: admin dapat membuka bab untuk umum (`login_required=0`). Akun dan ZIP tetap wajib login.
- **Cron**: hapus `sessions` kedaluwarsa dan `login_attempts` yang lebih tua dari 5 menit.

### 3. Skema D1 dan akun

- `0001_access.sql`:
- `accounts(id INTEGER PK, email TEXT NOT NULL UNIQUE, access_hash TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1 CHECK 0/1)`.
- `sessions(token_hash TEXT PK, account_id INTEGER NOT NULL REFERENCES accounts ON DELETE CASCADE, expires_at INTEGER NOT NULL)`.
- Indeks `sessions_account`, `sessions_expiration`.
- `0002_login_settings.sql`:
- `accounts` ditambah `username TEXT` dan `is_admin INTEGER NOT NULL DEFAULT 0 CHECK 0/1`.
- Indeks unik `accounts_login_name (COALESCE(username,email) COLLATE NOCASE)`.
- `login_settings(id INTEGER PK CHECK id=1, login_required, turnstile_enabled)` dengan isi awal `(1,1,1)`.
- `login_attempts(client_hash TEXT, window_start INTEGER, attempts INTEGER, PK(window_start, client_hash))`.
- **Peran**:
- Pengguna biasa dan admin (`is_admin=1`, boleh mengubah `login_settings`).
- Nama masuk = `COALESCE(username, email)`. Setelah nama pengguna diganti, surel tidak bisa dipakai masuk.
- **Hash** `access_hash`:
- Kode undangan: SHA-256 hex dari kode 64 hex, dicocokkan dengan `timingSafeEqual`.
- Kata sandi: `pbkdf2-sha256-100000$<salt16B>$<hash32B>`, 15–256 karakter.
- **Nama pengguna**: `^[a-z0-9._-]{3,254}$` atau surel sendiri.
- Ganti kredensial: satu batch `UPDATE OR IGNORE` bersyarat lalu hapus sesi lain.
- **Grant/revoke** (`npm run account -- grant|revoke <surel> --local|--remote [--code-from-env] [--admin]`):
- grant: `INSERT … ON CONFLICT(email) DO UPDATE SET access_hash, active=1, is_admin=MAX(...)`. Kode diambil dari `SIGRAK_INVITE_CODE` atau dibuat acak dan dicetak sekali.
- revoke: `active=0, is_admin=0`.
- Keduanya menghapus semua sesi akun (via `wrangler d1 execute`).

### 4. Pipeline build (`npm run build` → `scripts/build_site.py`)

1. `node scripts/icons.mjs` → SVG Hugeicons inline (`class="ui-icon" aria-hidden`).
2. Salin `src/site/static/` ke direktori sementara `.browser-build-*`, lalu tambahkan lisensi ikon.
3. Validasi `pages.json`: id, berkas, dan alamat unik; alamat `^[a-z0-9-]+\.html$`; topik terdaftar.
4. Render tiap halaman: - Markdown (`tables`, `sane_lists`) diolah dengan BeautifulSoup. Judul diambil dari `h1` (teks setelah " — "). Paragraf pertama menjadi metadata bersama "Tahap N" dan "Diperiksa …". - Tautan `.md` relatif → `alamat`. `.md` yang belum terdaftar menggagalkan build. - `h2`/`h3` mendapat id slug ASCII (duplikat ditambah `-2`) dan masuk daftar isi kanan. - Tabel dibungkus `div.table-wrap` yang dapat digulir. - Fitur khusus: kartu KOSP dari JSON, direktori `#daftar-halaman` dan `#daftar-tahap`. - Pustaka IFP (`ifp_library.py`) membuat 120 halaman `ifp-konsep-*.html` dan `ifp-search.js`. - Beranda: kartu "Mulai membaca" dan dashboard (`dashboard.py`: waktu commit `main` dalam WIB, grafik `<meter>` IFP per format dan KOSP per jenjang). - Templat `reader.html` memuat `reader.js`, `navigation.js`, dan `skrip` halaman. Path relatif sehingga berjalan luring.
5. **Indeks pencarian** `assets/scripts/search-index.js` = `window.SIGRAK_SEARCH=[{chapter,title,href,body}]` per bagian, dimuat lazy saat kolom cari difokus.
6. esbuild membundel `src/edge/account.tsx` (dialog Radix) ke `assets/scripts/account.js`, yang di-import lazy saat tombol Akun diklik.
7. `check_site.py`: - Himpunan berkas persis, id unik, satu `h1`/`main`, semua `href`/`src` dan jangkar internal ada, tanpa tautan `.md`. - Hasil terakhir: 40 halaman, 120 rincian IFP, 13.704 referensi, 1.050 hasil cari.
8. `publish`: aset dipindah ke `browser/` lebih dulu, lalu HTML, lalu berkas lama dihapus. Ada rollback dan symlink ditolak.

**Arsip**: `npm run archive -- <zip>` menjalankan pemeriksaan lalu membuat ZIP `browser/` tanpa `account.js`. Saat deploy, ZIP diunggah ke R2 `panduan/<SHA>.zip`.

### 5. `pages.json`

- Isi: `topik` (id → label; urutan = urutan sidebar), `mulai` (kartu beranda `{id, judul, uraian}`), dan `halaman`.
- Field halaman:
- `id`: kunci unik.
- `berkas`: Markdown relatif ke `research/`.
- `alamat`: HTML di root dan URL publik; harus stabil.
- `judul`: label navigasi.
- `topik`: grup sidebar; kosong = level atas.
- `jenis`: `beranda`, `riset`, `rancangan`, `indeks`, `profil`, `profil-game`, `katalog`, `detail`, `panduan`, `instrumen`, `riwayat`. Logika khusus untuk `beranda`, `katalog`, `profil-game`.
- `tahap`: nomor tahap riset.
- `skrip`: JS fitur tambahan.
- `diperiksa`: tanggal cek sumber.
- `sumber`: URL sumber utama.
- `uraian`: ringkasan direktori.
- `data_kasus`: JSON kasus.
- Topik: `riset` Riset pasar · `game` Katalog permainan · `rancangan` Alur dan rancangan SIGRAK · `praktik` Praktik sekolah dan kebijakan · `kurikulum` Kurikulum SD dan MI · `sumber` Situs yang diteliti · `lapangan` Riset lapangan.
- Kartu `mulai`: rincian-permainan, peta-situs-riset, peta-alur-dan-simulasi, game-ifp-dan-asesmen, sistem-presensi-sekolah, panduan-riset-lapangan.

Semua 40 halaman sesuai urutan manifest. Format: id | alamat | judul | topik | jenis | tahap | skrip.

1. ringkasan | index.html | Ringkasan | – | beranda | – | –
2. produk-dan-pembeli | 01-produk-dan-pembeli.html | Produk dan pembeli | riset | riset | 1 | –
3. peta-pasar-dan-pesaing | 02-peta-pasar-dan-pesaing.html | Pasar dan pesaing | riset | riset | 2 | –
4. celah-inovasi-dan-pengujian | 03-celah-inovasi-dan-pengujian.html | Celah inovasi | riset | riset | 3 | –
5. dari-ide-ke-pembelajaran | 04-dari-ide-ke-pembelajaran.html | Dari ide ke pembelajaran | rancangan | rancangan | 4 | –
6. keputusan-guru-di-kelas | 05-keputusan-guru-di-kelas.html | Keputusan guru di kelas | rancangan | rancangan | 5 | –
7. studi-dan-praktik-sekolah | 06-studi-dan-praktik-sekolah.html | Studi sekolah | praktik | riset | 6 | –
8. sistem-presensi-sekolah | 17-sistem-presensi-sekolah.html | Sistem presensi sekolah | praktik | riset | 17 | –
9. aturan-dan-kewenangan | 07-aturan-dan-kewenangan.html | Aturan dan kewenangan | praktik | riset | 7 | –
10. adaptasi-fitur-dan-pilot | 08-adaptasi-fitur-dan-pilot.html | Adaptasi fitur dan pilot | rancangan | rancangan | 8 | –
11. literasi-budaya-dan-konten | 09-literasi-budaya-dan-konten.html | Literasi, budaya, dan konten | praktik | riset | 9 | –
12. olahraga-lomba-dan-kebijakan | 10-olahraga-lomba-dan-kebijakan.html | Olahraga dan kebijakan | praktik | riset | 10 | –
13. peta-alur-dan-simulasi | 11-peta-alur-dan-simulasi.html | Peta, alur, dan simulasi | rancangan | rancangan | 11 | cases.js
14. peta-situs-riset | 12-peta-situs-riset.html | Peta situs yang digunakan untuk riset | sumber | indeks | 12 | –
15. profil-platform-game-c | profil-platform-game-c.html | Platform game IFP C | sumber | profil | – | –
16. profil-penyedia-belajar-c | profil-penyedia-belajar-c.html | Penyedia belajar daring C | sumber | profil | – | –
17. profil-platform-administrasi-a | profil-platform-administrasi-a.html | Platform administrasi sekolah A | sumber | profil | – | profil-a.js
18. profil-aplikasi-jurnal-b | profil-aplikasi-jurnal-b.html | Aplikasi jurnal guru B | sumber | profil | – | –
19. rincian-permainan | rincian-permainan.html | Pustaka aktivitas IFP | game | profil-game | – | game-profiles.js
20. telaah-platform-ifp | telaah-platform-ifp.html | Telaah platform IFP | game | profil | – | –
21. katalog-permainan | katalog-permainan.html | Indeks game platform C | game | katalog | – | catalog.js
22. tarik-tambang-matematika | detail-tarik-tambang-matematika.html | Tarik Tambang Matematika | game | detail | – | –
23. kuis-kelas | detail-kuis-kelas.html | Kuis Kelas | game | detail | – | –
24. game-ifp-dan-asesmen | 14-game-ifp-dan-asesmen.html | Game IFP dan asesmen | game | riset | 14 | –
25. rancangan-bukti-belajar-game | rancangan-bukti-belajar-game.html | Dari skor game ke bukti belajar | game | rancangan | – | evidence.js
26. ksp-kosp-2026 | 13-ksp-kosp-2026.html | KSP dan KOSP 2026 | kurikulum | riset | 13 | –
27. inovasi-ksp-2026 | inovasi-ksp-2026.html | Inovasi KSP 2026 | kurikulum | riset | – | –
28. kosp-terapan-indonesia-2026 | 16-kosp-terapan-indonesia-2026.html | Inovasi KOSP terapan di Indonesia 2026 | kurikulum | riset | 16 | kosp-cases.js
29. indeks-dokumen-kosp-2026 | indeks-dokumen-kosp-2026.html | Indeks dokumen resmi KOSP | kurikulum | indeks | – | –
30. rancangan-ksp-sigrak | rancangan-ksp-sigrak.html | Rancangan KSP di SIGRAK | kurikulum | rancangan | – | –
31. panduan-riset-lapangan | 15-panduan-riset-lapangan.html | Panduan riset lapangan | lapangan | panduan | 15 | –
32. wawancara-guru | wawancara-guru.html | Wawancara guru | lapangan | instrumen | – | –
33. wawancara-berdasarkan-peran | wawancara-berdasarkan-peran.html | Wawancara berdasarkan peran | lapangan | instrumen | – | interview-checklist.js
34. wawancara-pimpinan | wawancara-pimpinan.html | Pimpinan dan pemegang anggaran | lapangan | instrumen | – | –
35. wawancara-operator | wawancara-operator.html | Wawancara operator | lapangan | instrumen | – | –
36. wawancara-pengawas | wawancara-pengawas.html | Wawancara pengawas | lapangan | instrumen | – | –
37. wawancara-tematik | wawancara-tematik.html | Wawancara tematik | lapangan | instrumen | – | –
38. observasi-uji-tugas | observasi-uji-tugas.html | Observasi dan uji tugas | lapangan | instrumen | – | –
39. lembar-catatan-lapangan | lembar-catatan-lapangan.html | Lembar catatan lapangan | lapangan | instrumen | – | field-notes.js
40. riwayat-riset | riwayat-riset.html | Riwayat riset | – | riwayat | – | –

Naskah ada di `research/{chapters,platforms,catalog,curriculum,fieldwork}/`. Halaman 28 memakai `data_kasus: data/kasus-kosp-2026.json`.

### 6. CI/CD (GitHub Actions)

- **`build.yml`** (push `main`, PR, dispatch dengan input `publish`):
- Job `build`: build, `check:types`, `deploy:check`, `check:edge`, unggah artefak `panduan-sigrak`.
- Job `deploy` berjalan hanya di `main` jika push dengan `CLOUDFLARE_DEPLOY_ENABLED=='true'` atau dispatch dengan `publish`. Concurrency `cloudflare-risetsigrak`.
- Langkah deploy:
  1. Lewati jika SHA bukan lagi kepala `main`.
  2. Wajibkan token, account ID, dan secret Turnstile.
  3. `config:production`.
  4. `archive`.
  5. `wrangler d1 migrations apply DB --remote`.
  6. `wrangler r2 object put …/panduan/$SHA.zip`.
  7. `npm run deploy -- --secrets-file <tmp>`.
- **Pasca-deploy**:
- Tunggu `edge.css` live sama dengan artefak.
- Cek `/login` 200, `/akun` dan ZIP 302, `account.js` 401, berkas sumber 404.
- **`accounts.yml`** (dispatch hanya dari `main`, input `action` grant/revoke dan `administrator`): `config:production`, lalu `npm run account -- … --remote --code-from-env [--admin]`.
- **`production_config.mjs`** menulis `.wrangler.production.json` (vars produksi; `*.workers.dev` atau custom domain; secret wajib `TURNSTILE_SECRET_KEY`).
- **Bawaan publik**: D1 `646e21ab-753b-4382-af67-1fc33053cef0`, hostname `risetsigrak.aroemi.workers.dev`, site key `0x4AAAAAAGZPXORnj4MXRIQ1`.
- **Secrets**: `CLOUDFLARE_API_TOKEN` (Workers Scripts, D1, R2 Edit; plus zona untuk custom domain), `TURNSTILE_SECRET_KEY`, dan secret sementara `SIGRAK_ACCOUNT_EMAIL` + `SIGRAK_INVITE_CODE`.
- **Variables**: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_DEPLOY_ENABLED`, serta `CLOUDFLARE_D1_DATABASE_ID`, `CLOUDFLARE_PUBLIC_HOSTNAME`, `TURNSTILE_SITE_KEY` (tiga terakhir opsional).

### 7. Sistem desain

- **Token** (`tokens.css`, hanya tema terang):
- Dasar: `--background #fff`, `--foreground #202725`, `--muted-background #f5f7f6`, `--muted-foreground #56645e`, `--border #dce5e0`.
- Aksen: `--primary #155e50`, `--primary-emphasis #103d35`, `--accent-background #e9f3ee`, `--ring #277360`.
- Status: `--error-foreground #921e22`, `--modal-overlay rgb(21 30 26/50%)`.
- Bentuk: `--radius .55rem`, `--shadow-sm 0 1px 2px rgb(32 48 40/6%)`.
- Ukuran: `--header-height 4.6rem` (ponsel 3.65rem), `--mobile-nav-height 3.55rem`.
- **Tipografi**: `16px/1.6 "Geist","Segoe UI",system-ui` (Geist tidak dibundel); `h1 clamp(2rem,3vw,3rem)`, `h2 clamp(1.35rem,2.1vw,1.85rem)`, `h3 1.14rem`.
- **Tata letak** (adaptasi application-shell-06 Shadcn Studio, atribut `data-slot`):
- Grid `14.25rem | 1fr`, lebar `min(96%,112rem)`.
- Sidebar kiri sticky dengan grup topik `details`. Header sticky berupa kartu dengan tombol sidebar dan kotak cari (`Ctrl/⌘K`).
- ≥ 1121 px: daftar isi kanan sticky. Di bawah itu daftar isi menjadi `details` di atas artikel.
- ≤ 800 px: drawer `min(85vw,20rem)` dengan backdrop dan `main.inert`. Bilah bawah tetap berisi Ringkasan, Daftar bab, Cari, dan Isi halaman, dengan safe-area. `scroll-padding` dihitung lewat ResizeObserver.
- Artikel mengisi lebar area baca tanpa batas `ch`.
- **Komponen**: kartu, breadcrumb, tabel gulir, filter, endnav, hasil cari, `edge-card`/`edge-button`, dialog Radix.
- **Aksesibilitas**: skip link, fokus 2 px, target sentuh ≥ 44 px, Escape mengembalikan fokus.
- **Audit UI** (Impeccable 4.12.0, 30 Nov 2026):
- Baseline **12/20**.
- Audit ulang **16/20**: aksesibilitas 3, performa 3, tema 3, responsif 3, integritas 4.
- Perbaikan: fokus tak tertutup, teks 200% muat di 320 px, axe-core 0 pelanggaran, muat lazy.
- Belum diuji: perangkat fisik dan pembaca layar.
- **Bahasa**: Indonesia lugas, kalimat aktif, tombol berupa kata kerja, pesan galat memberi langkah perbaikan. Pisahkan fakta, interpretasi, dan usulan.

### 8. Perintah dan aturan agen

- Scripts: `build`, `check`, `dev` (port 8787), `deploy:check` (dry-run), `deploy`, `check:types`, `check:edge` (Worker lokal + D1/R2 sementara + Siteverify tiruan), `db:local`, `account`, `archive`, `config:production`.
- Dev lokal: `npm ci`, `pip install -r requirements.txt`, `npm run build`, `npm run db:local`, `npm run account -- grant operator@example.com --local --admin`, `npm run dev`.

Aturan agen: - Baca README dan `docs/CONTEXT|PROGRESS|TASKS.md`, lalu cek `git status`. - Sunting sumber, jangan `browser/`, lalu jalankan `npm run build`. - Untuk perubahan runtime, jalankan `check:types`, `check:edge`, dan `deploy:check`. - Jaga tema terang, navigasi ponsel, daftar isi kanan desktop, paragraf selebar area baca, serta alamat dan jangkar yang sudah dirujuk. - Daftarkan halaman dan skrip di `pages.json`. - Catat hasil pemeriksaan nyata di PROGRESS dan langkah terbuka di TASKS. - Rahasia dan isian narasumber disimpan di luar Git. - Jalankan Impeccable setelah perubahan UI.

### 9. Catatan adaptasi

- **Bisa dipakai ulang**:
- Pipeline manifest → HTML: validasi, slug jangkar, indeks cari statis, pemeriksa tautan, publikasi atomik.
- Kerangka pembaca CSS/JS yang berfungsi luring.
- Pola auth: hash token, PBKDF2, kode undangan, cek Origin, CSP.
- Skema D1 yang portabel ke SQLite/Postgres (sesuaikan `COLLATE NOCASE` dan `changes()`).
- **Ketergantungan Cloudflare**: Static Assets + `run_worker_first`, HTMLRewriter, D1, R2, cron, Turnstile, `CF-Connecting-IP`, `timingSafeEqual`, Wrangler. Di platform lain:
- Ganti HTMLRewriter dengan penyisipan saat build, R2 dengan S3, dan Turnstile dengan CAPTCHA lain. Hono dan React SSR tetap portabel.
- **Risiko**:
- Daftar rute publik/privat di-hardcode.
- Rate limit mati saat Turnstile aktif, dan tidak ada lockout per akun.
- Sesi tetap 8 jam. Tidak ada CSRF token (mengandalkan SameSite + Origin) dan tidak ada HSTS.
- Hanya satu hostname. Pengaturan akses global, tanpa ACL per halaman.
- Kode undangan di-hash tanpa salt (aman hanya karena entropi 256 bit).
- Font tidak dibundel. ZIP luring tidak bisa ditarik kembali. Repo sumber publik.

Ringkasan mesin tersedia di elemen `script#sigrak-konteks` (JSON). Halaman ini dibuat dari naskah repo panduan dan tidak memuat data narasumber.