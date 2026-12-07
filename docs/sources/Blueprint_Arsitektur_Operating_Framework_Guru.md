# Blueprint Arsitektur: Operating Framework Guru & Ekosistem Sekolah

> **Workflow Layer, Bukan Policy Layer**  
> Bukan pengganti **Kurikulum Nasional (Policy Layer)**, melainkan kerangka kerja operasional **(Workflow Layer)** agar administrasi menjadi produk sampingan (*by-product*) dari praktik mengajar yang nyata—sekaligus menjaga interaksi pedagogis tetap manusiawi.

### Prinsip Inti
1. **Administrasi sebagai By-Product**: Pencatatan administratif lahir otomatis dari aktivitas mengajar sehari-hari.
2. **Kolaborasi Berbasis Bukti**: Guru, Kepala Sekolah, Tendik, dan Pengawas berdialog menggunakan sumber bukti belajar yang sama.
3. **Human-in-the-Loop**: Teknologi dan sistem hanya memangkas pekerjaan repetitif; kendali akhir pedagogis tetap di tangan manusia.

---

## 1. Arsitektur 3 Lapisan & Adaptasi Konteks Sekolah

Arsitektur ini dirancang agar **Lapisan 1 (Core Workflow)** tetap stabil lintas daerah, sementara **Lapisan 2 (Contextual Adapters)** dapat berubah secara dinamis menyesuaikan kondisi lapangan.

### Struktur 3 Lapisan
* **Lapisan 3 — Governance & Evidence Bridge (Antarmuka Aktor)**  
  Penghubung Guru ↔ Kepala Sekolah/Tendik ↔ Pengawas berbasis bukti belajar tanpa input ulang.
* **Lapisan 2 — Contextual Adapters (Adaptasi Lokal • Dinamis)**  
  Mengonfigurasi kalender daerah, infrastruktur, muatan lokal, dan kebijakan yayasan/dinas.
* **Lapisan 1 — Core Workflow (Inti Universal • Stabil)**  
  Siklus pedagogis inti yang berlaku universal: **Perencanaan → Eksekusi & Observasi → Asesmen → Refleksi & Tindak Lanjut**.

### Matriks Adaptasi Konteks Sekolah

| Profil Sekolah | Konfigurasi Lapisan 2 (Contextual Adapter) | Mode Pencatatan Guru | Alur Supervisi Pengawas & Kepala Sekolah |
| :--- | :--- | :--- | :--- |
| **Sekolah Kota / Infrastruktur Digital Penuh** | Integrasi LMS sekolah, sinkronisasi *real-time*, kalender akademik kota, serta pemanfaatan asisten AI terkurasi untuk draf instrumen. | Input digital 1-klik lewat perangkat guru di kelas; rekap asesmen formatif otomatis membentuk peta pemahaman murid. | Kepala sekolah & pengawas memantau tren mutu secara agregat lalu melakukan observasi kelas terjadwal berbasis bukti belajar. |
| **Sekolah Daerah 3T / Minim Sinyal & Perangkat** | Mode *offline-first* (kartu/jurnal ringkas luring), dukungan kelas rangkap (*multigrade*), dan penyesuaian kalender musim/lokal. | Guru mencatat poin inti di lembar/aplikasi luring tanpa internet; data disinkronkan berkala saat konektivitas tersedia. | Pengawas menggunakan portofolio ringkas berbasis bukti lapangan saat kunjungan berkala, bukan tumpukan berkas cetak tebal. |
| **Sekolah Swasta / Madrasah Berbasis Yayasan** | Adapter ganda: menyuntikkan muatan karakter, keagamaan, atau kurikulum khas yayasan di atas alur kerja inti yang selaras regulasi nasional. | Sekali catat perkembangan belajar & karakter murid; sistem memisahkan laporan untuk wali murid/yayasan dan arsip dinas. | Sinergi antara tim penjaminan mutu yayasan dan pengawas dinas/kemenag dalam satu sumber bukti belajar yang sama. |

---

## 2. Sintesis DNA 6 Framework Pemrograman

Mengambil pola terbaik secara selektif dari enam pendekatan rekayasa perangkat lunak untuk membentuk kerangka kerja sekolah yang ringkas, modular, dan tahan banting.

| Framework | Kategori | Prinsip Software | Terjemahan di Sekolah | Catatan Kritis |
| :--- | :--- | :--- | :--- | :--- |
| **Laravel** | Alur & Konvensi | *Convention over Configuration*, *Events/Listeners*, dan *Middleware*. | Menyediakan alur kerja default yang nyaman, titik penyelarasan otomatis, serta sistem "sekali catat mengalir ke guru, kepsek, dan pengawas". | Hindari terlalu banyak *"magic"* tersembunyi agar alur tetap transparan saat didiskusikan manusia. |
| **Ruby on Rails** | Alur & Konvensi | *Opinionated Defaults* & *Scaffolding* untuk pola kerja berulang. | Menyediakan templat siap pakai untuk rutinitas mingguan/harian agar energi guru tidak habis merancang format dasar dari kertas kosong. | Jangan terlalu kaku hingga sekolah dengan karakter khusus merasa dipaksa masuk kotak. |
| **Next.js / React** | Modularitas & Peran | Komposisi komponen modular & pemisahan logika inti vs tampilan. | Inti pedagogis tetap konsisten, sementara tampilan dan cara kerjanya disusun berbeda sesuai jenjang (PAUD–SMA/SMK), mapel, atau kelas rangkap. | Jaga agar kombinasi modul tetap ringkas dan mudah dipahami sejak hari pertama. |
| **NestJS** | Modularitas & Peran | Batas modul tegas & pemisahan tanggung jawab antar-layer. | Memisahkan ruang kerja pribadi Guru, ruang mutu Kepala Sekolah/Tendik, dan ruang pendampingan Pengawas tanpa saling menumpuk tugas. | Batas peran harus mempermudah kolaborasi, bukan menciptakan sekat birokrasi baru. |
| **Astro / SvelteKit** | Ketahanan & Ringan | *Minimal overhead* & *progressive enhancement* (berat hanya saat perlu). | Menjaga beban kognitif tetap rendah saat jam mengajar sibuk; fitur analisis mendalam hanya muncul saat momen refleksi atau evaluasi. | Tetap sediakan jalur cepat menuju analisis mendalam saat dibutuhkan intervensi. |
| **Hexagonal / DDD** | Ketahanan & Ringan | Inti domain terpisah dari adapter infrastruktur/eksternal. | Inti pedagogi dan perkembangan murid tetap stabil, sementara format laporan dinas atau kebijakan yang sering berubah ditangani oleh lapisan adapter. | Perlu pemeliharaan berkala pada pemetaan adapter setiap ada pembaruan regulasi. |

---

## 3. Peta Batas Native vs. Abstraksi

Di pemrograman terdapat **PHP/SQL Native** vs **Framework**. Di sekolah, **Native** adalah pedagogi murni dan interaksi manusia di kelas (*"Runtime" = Murid*), sedangkan **Framework** adalah abstraksi yang menelan *boilerplate* administratif.

### 5 Domain Kerja Sekolah

| No | Domain Kerja | Lapisan Native (Wajib Manusia) | Lapisan Abstraksi (Serahkan ke Framework) |
| :--- | :--- | :--- | :--- |
| **01** | **Perencanaan Pembelajaran** | Membaca kesiapan emosi, minat murid, dan menggunakan intuisi pedagogis untuk memilih strategi ajar yang hidup. | *Scaffolding* templat rencana belajar dan pemetaan otomatis ke Capaian Pembelajaran (CP) / Tujuan Pembelajaran (TP) nasional. |
| **02** | **Eksekusi & Dinamika Kelas** | Improvisasi pedagogis *real-time*, empati, membangun relasi hangat, serta manajemen konflik sosial di kelas. | Akses bahan ajar cepat dan pencatatan progres kelas yang sangat ringan (minim klik) tanpa mengganggu ritme mengajar. |
| **03** | **Asesmen & Umpan Balik** | Observasi kualitatif mendalam terhadap cara berpikir murid serta dialog reflektif *1-on-1* yang membangun motivasi. | Rekap nilai otomatis, deteksi pola kesulitan kelas, serta konversi langsung ke format rapor dan laporan perkembangan. |
| **04** | **Supervisi & Pengembangan Mutu** | Percakapan *coaching* klinis antara Kepala Sekolah/Pengawas dan guru untuk refleksi praktik mengajar yang bermakna. | Agregasi tren pemahaman kelas, penjadwalan observasi, serta pengarsipan bukti kinerja profesional secara otomatis. |
| **05** | **Tata Kelola & Kepatuhan Dinas** | Pengambilan keputusan etis, pertimbangan kontekstual daerah, dan penetapan kebijakan karakter khas sekolah. | Adapter sinkronisasi format laporan dinas/yayasan serta pengarsipan kepatuhan regulasi tanpa mengetik ulang. |

### 3 Hukum Abstraksi yang Wajib Dijaga
1. **Hukum 01 — Wajib Ada Escape Hatch**  
   Seperti *raw query* di framework pemrograman, guru harus selalu punya jalan keluar resmi ke mode **Native** saat kelas menghadapi dinamika tak terduga. Tanpa ini, framework berubah menjadi penjara birokrasi.
2. **Hukum 02 — Law of Leaky Abstractions**  
   Abstraksi tidak pernah menggantikan pemahaman **Native**. Saat murid tetap tidak paham meski langkah templat sudah dijalankan, guru tetap butuh ilmu pedagogi dasar untuk melakukan *debugging* di kelas.
3. **Hukum 03 — Anti Over-Abstraction**  
   Jangan menjauhkan guru dari **Runtime (Murid)**. Begitu guru lebih sibuk melayani antarmuka dan formulir framework daripada memperhatikan muridnya, abstraksinya sudah gagal.

---

## 4. Alur Event-Driven: "Sekali Catat, Mengalir ke Banyak Pihak"

Dengan prinsip **Single Source of Truth**, satu aktivitas pencatatan harian guru (*Event*) secara otomatis mendistribusikan informasi yang relevan ke berbagai pihak tanpa perlu input ganda.

### 1. Event: Selesai Mengajar & Tandai Pemahaman (`LessonCompleted`)
*Guru menandai tingkat ketercapaian sesi kelas dalam 1 klik.*
* **Ruang Kerja Guru (Otomatis Diperbarui):** Menandai progres pertemuan selesai, menyimpan catatan singkat tingkat pemahaman kelas, dan menyiapkan saran pembuka untuk pertemuan berikutnya.
* **Dashboard Mutu Kepala Sekolah (Agregasi Real-Time):** Memperbarui persentase keterlaksanaan pembelajaran tingkat sekolah secara agregat tanpa meminta guru mengisi laporan mingguan manual.
* **Bahan Pendampingan Pengawas (Bukti Berkelanjutan):** Menyediakan riwayat ritme belajar dan refleksi guru sebagai bahan dialog *coaching* saat kunjungan, menggantikan pemeriksaan *checklist* berkas.

### 2. Event: Catat Cek Pemahaman Singkat (`FormativeAssessmentRecorded`)
*Guru menginput hasil kuis cepat atau observasi formatif kelas.*
* **Ruang Kerja Guru (Peta Pemahaman):** Otomatis mengelompokkan murid yang sudah tuntas dan yang masih keliru pada konsep tertentu sebagai dasar diferensiasi besok.
* **Dashboard Mutu Kepala Sekolah (Deteksi Tren Mapel):** Menampilkan tren penguasaan kompetensi per jenjang/mapel untuk membantu keputusan alokasi dukungan belajar atau pelatihan guru.
* **Bahan Pendampingan Pengawas (Supervisi Berbasis Bukti):** Memperlihatkan efektivitas strategi mengajar terhadap hasil belajar nyata murid sebagai fokus diskusi peningkatan mutu.

### 3. Event: Tandai Murid Butuh Pendampingan (`StudentSupportFlagged`)
*Guru menandai murid/kelompok yang memerlukan dukungan khusus.*
* **Ruang Kerja Guru (Rencana Intervensi):** Membuka templat langkah pendampingan ringan (remedial terarah / pengayaan) serta pengingat cek ulang perkembangan murid.
* **Dashboard Mutu Kepala Sekolah (Koordinasi Lintas Peran):** Memberi sinyal dini bagi guru BK, wali kelas, dan pimpinan sekolah untuk mengoordinasikan dukungan terpadu atau komunikasi orang tua.
* **Bahan Pendampingan Pengawas (Indikator Layanan Inklusif):** Mencatat respons nyata sekolah terhadap keberagaman kebutuhan belajar murid sebagai indikator kualitas layanan pendidikan.

---

## 5. Protokol Escape Hatch dalam Alur Kerja Sekolah

Tanpa jalan keluar resmi, framework berubah menjadi penjara birokrasi. Berikut adalah **4 Tahap Protokol Escape Hatch** untuk melindungi fleksibilitas guru pada situasi darurat atau spontan tanpa melanggar tata kelola.

### Skenario 01: Krisis Emosional / Konflik Sosial di Kelas
* **Tahap 1 — Bypass Instan (Zero-Friction):** Guru langsung menghentikan skenario materi hari itu, menutup perangkat/modul, dan memfasilitasi dialog empatik atau mediasi kelas secara Native tanpa perlu meminta izin birokratis di muka.
* **Tahap 2 — Micro-Logging Pasca-Kelas (≤ 60 Detik):** Tag `#DinamikaSosialEmosional` — *"Terjadi konflik antar-kelompok di jam ke-2; 25 menit dialihkan untuk mediasi kelas agar suasana belajar kembali aman."*
* **Tahap 3 — Graceful Fallback (Re-sync Sistem):** Sistem otomatis menggeser target materi hari ini ke pertemuan berikutnya dan menandai sesi sebagai "Tersesuaikan Kontekstual" (bukan status merah/tertinggal).
* **Tahap 4 — Pembacaan di Sisi Kepsek & Pengawas:** Dibaca sebagai kecerdasan pedagogis menjaga keselamatan psikologis murid, sekaligus sinyal koordinasi ringan dengan guru BK jika diperlukan.

### Skenario 02: Momen "Aha!" / Diskusi Spontan Bernilai Tinggi
* **Tahap 1 — Bypass Instan (Zero-Friction):** Saat pertanyaan kritis murid memicu diskusi kelas yang sangat hidup dan mendalam, guru langsung memperpanjang eksplorasi secara Native melampaui alokasi waktu di rencana ajar.
* **Tahap 2 — Micro-Logging Pasca-Kelas (≤ 60 Detik):** Tag `#EksplorasiBermakna` — *"Diskusi spontan murid tentang penerapan konsep di lingkungan sekitar sangat aktif; latihan soal dialihkan menjadi refleksi singkat."*
* **Tahap 3 — Graceful Fallback (Re-sync Sistem):** Sistem menyesuaikan urutan latihan pada pertemuan berikutnya agar tetap selaras dengan capaian kompetensi tanpa menganggap RPP/Modul Ajar dilanggar.
* **Tahap 4 — Pembacaan di Sisi Kepsek & Pengawas:** Dibaca sebagai praktik baik (*best practice*) pembelajaran bermakna yang layak dibagikan di komunitas belajar sekolah.

### Skenario 03: Gangguan Infrastruktur (Listrik/Internet Padam atau Cuaca Ekstrem)
* **Tahap 1 — Bypass Instan (Zero-Friction):** Guru langsung beralih ke metode luring penuh (papan tulis, diskusi lisan, atau media sekitar) secara Native agar waktu belajar murid tetap produktif tanpa menunggu sistem pulih.
* **Tahap 2 — Micro-Logging Pasca-Kelas (≤ 60 Detik):** Tag `#KendalaInfrastruktur` — *"Listrik dan jaringan padam sejak pukul 09.00; pembelajaran dialihkan ke simulasi luring menggunakan papan tulis dan lembar kerja singkat."*
* **Tahap 3 — Graceful Fallback (Re-sync Sistem):** Catatan mikro disimpan secara *offline-first* dan otomatis tersinkronisasi saat sinyal kembali; jadwal evaluasi digital digeser secara halus.
* **Tahap 4 — Pembacaan di Sisi Kepsek & Pengawas:** Sistem mengagregasi log ini sebagai data objektif kebutuhan perbaikan sarana/infrastruktur bagi manajemen sekolah dan dinas, bukan kelalaian guru.

### Skenario 04: Kesenjangan Prasyarat Belajar Mendadak
* **Tahap 1 — Bypass Instan (Zero-Friction):** Saat cek awal menunjukkan mayoritas murid belum menguasai konsep dasar, guru langsung menghentikan materi baru dan mengulang fondasi prasyarat secara Native dengan pendekatan konkret.
* **Tahap 2 — Micro-Logging Pasca-Kelas (≤ 60 Detik):** Tag `#PenguatanPrasyarat` — *"70% murid belum memahami konsep pecahan dasar; sesi hari ini difokuskan pada penguatan fondasi sebelum masuk operasi hitung."*
* **Tahap 3 — Graceful Fallback (Re-sync Sistem):** Sistem memampatkan atau menata ulang linimasa pertemuan 2 minggu ke depan secara otomatis tanpa memberi bendera merah ketidakpatuhan target.
* **Tahap 4 — Pembacaan di Sisi Kepsek & Pengawas:** Dilihat sebagai keputusan diagnostik yang tepat (berpihak pada murid) dan bahan evaluasi kurikulum lintas jenjang.

### Circuit Breaker & Observability (Batas Sehat Escape Hatch)
* **Sesekali Digunakan = Adaptasi Pedagogis Cerdas:** Menunjukkan guru peka terhadap dinamika nyata murid (*Runtime*) dan berani mengambil keputusan kontekstual yang tepat tanpa terbelenggu jadwal kaku.
* **Berulang di Pola Sama = Sinyal Masalah Sistemik:** Jika *Escape Hatch* terpicu berulang kali pada kelas/materi yang sama, sistem memberi sinyal **dukungan sekolah/dinas** (misalnya perbaikan infrastruktur, kurikulum prasyarat, atau pendampingan BK)—**bukan hukuman administratif bagi guru**.

---

## 6. Guardrails Implementasi (Uji Kelayakan Desain)

Daftar periksa berikut berfungsi sebagai aturan pengaman agar *Operating Framework* tidak gagal atau berubah menjadi beban birokrasi saat diadopsi di lapangan:

- [ ] **Tidak Menambah Beban Input Ganda**  
  Data yang dicatat guru sekali saja harus otomatis mengalir menjadi bukti dukung kinerja dan format laporan dinas (*Single Source of Truth*).
- [ ] **Tidak Terlalu Kaku (Over-Prescriptive) Maupun Terlalu Abstrak**  
  Alur kerja inti cukup konkret untuk langsung dipakai besok pagi, namun tetap fleksibel dikonfigurasi sesuai konteks daerah dan sekolah.
- [ ] **Pengawas & Kepala Sekolah Masuk ke Dalam Loop**  
  Pengawas dan kepala sekolah membaca bukti belajar yang sama sebagai mitra refleksi klinis, bukan memeriksa daftar tilik administratif terpisah.
- [ ] **Tetap Ringan di Hari Senin Pagi Jam Pertama**  
  Beban kognitif saat jam mengajar aktif sangat rendah; prosedur mendalam hanya muncul pada momen refleksi berkala atau evaluasi.
- [ ] **Manusia Memegang Kendali Akhir atas AI & Teknologi**  
  AI dan otomasi hanya memangkas pekerjaan repetitif; keputusan pedagogis, empati, dan hak *Escape Hatch* tetap sepenuhnya di tangan guru.