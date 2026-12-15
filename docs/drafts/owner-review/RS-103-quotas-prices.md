# Lembar tinjauan RS-103: kuota, batas dan harga sebelum peluncuran

Untuk: Pemilik SIGRAK (D-547, D-570). **Sudah dijawab** dalam wawancara 2026-12-15; keputusannya D-667. Semua nilai bisa diubah lagi di konsol.

## Yang ditinjau

- Kuota, batas dan harga yang belum ditetapkan oleh keputusan mana pun. Menurut D-570, nilai ini ikut rilis sebagai "tanpa batas" atau nilai kode sekarang, lalu Anda tetapkan sebelum peluncuran.
- Sumber: registri pengaturan `app/configuration/registry/*.ts`, ditambah pengaturan yang sudah direncanakan tetapi belum dibuat (`docs/drafts/settings-inventory.md`, bagian "Values the owner sets before launch").
- Tidak dimuat karena nilainya sudah ditetapkan keputusan: harga SD/MI (D-157), harga add-on (D-158), lama uji coba (D-160, D-459), batas "Tambah hari" (D-481), kuota akses awal 20 sekolah dan 100 guru (D-498), satu bulan gratis (D-498), batas berkas kop surat 2 MB (D-031) dan paket pengaturan 1 MB (D-575).
- Tidak dimuat juga: rem banjir permintaan (`limits.*`, D-479), masa sesi dan kata sandi (pengaman, hanya Pemilik). Nilainya pengaman, bukan kuota usaha.
- Uji coba dan ujian: tidak ada baris. Semua angkanya sudah punya keputusan.

## Cara mengisi

1. Baca usul dan alasan di setiap baris.
2. Tulis nilai Anda di kolom Jawaban Pemilik, atau tulis "setuju" bila Anda menerima usul.
3. Setelah lembar ini disetujui, Pemilik memasukkan nilainya di konsol, menu Pengaturan, sebelum peluncuran.
4. Baris yang pengaturannya belum dibuat (Letak di `docs/drafts/`) diisi saat fiturnya dibangun di R5. Jawaban Anda di sini menjadi nilai awalnya.

Nomor baris berlanjut di semua tabel, jadi Anda cukup menjawab per nomor.

## AI guru (kunci Gemini milik guru)

| No | Pengaturan (key) | Letak (file:line) | Nilai sekarang | Yang dibatasi | Usul | Alasan | Jawaban Pemilik |
|---|---|---|---|---|---|---|---|
| 1 | `ai.daily_limit_per_key` | `app/configuration/registry/ai.ts:91` | `gemini-3.8-flash`: 20 | Permintaan per kunci guru per model per hari; hitungan mulai lagi tengah malam waktu Pasifik (14.00 atau 15.00 WIB) | Cek ulang di AI Studio sebelum peluncuran. Tetap 20 bila Google belum mengubahnya. Tambah satu baris untuk setiap model cadangan yang aktif. | Angka 20 berasal dari batas gratis Google (D-117, D-128). Model tanpa baris tidak dihitung, jadi kunci bisa kena batas Google tanpa peringatan dini. | Setuju: tetap 20, cek ulang di AI Studio sebelum peluncuran |
| 2 | `ai.max_active_generations_per_user` | `app/configuration/registry/ai.ts:103` | 2 | Pembuatan yang antre atau berjalan bersamaan per guru | Setuju 2 | Batas gratis Google 5 permintaan per menit per proyek (D-117). Dua pembuatan bersamaan masih di bawahnya, dan antrean AI tidak dikuasai satu guru. | Setuju 2 |
| 3 | `ai.gateway.max_attempts_per_step` | `app/configuration/registry/ai.ts:79` | 4 | Percobaan per langkah pembuatan, di semua kunci guru | Setuju 4 | Setiap percobaan memakai jatah harian kunci guru. Empat percobaan cukup untuk pindah ke kunci cadangan tanpa menghabiskan jatah 20 sehari. | Setuju 4 |
| 4 | `ai.quota.per_teacher_month` | `docs/drafts/settings-inventory.md:460` | Belum dibuat; nanti tanpa batas | Pembuatan AI per guru per bulan | Tanpa batas, atau hapus pengaturan ini | Guru memakai kunci sendiri (D-023), jadi biayanya tidak jatuh ke SIGRAK. D-570 menetapkan kuota AI guru tanpa batas. Batas Google sudah dijaga baris 1. | Tanpa batas; pengaturan tetap ada |
| 5 | `ai.quota.per_school_month` | `docs/drafts/settings-inventory.md:461` | Belum dibuat; nanti tanpa batas | Pembuatan AI per sekolah per bulan | Tanpa batas, atau hapus pengaturan ini | Alasan sama dengan baris 4. | Tanpa batas; pengaturan tetap ada |

## AI chatbot (kunci milik Pemilik, D-393)

| No | Pengaturan (key) | Letak (file:line) | Nilai sekarang | Yang dibatasi | Usul | Alasan | Jawaban Pemilik |
|---|---|---|---|---|---|---|---|
| 6 | `chatbot.quota.per_plan` | `docs/drafts/settings-inventory.md:439` | Belum dibuat; nanti tanpa batas | Pertanyaan chatbot per paket per bulan | Isi angka per paket sebelum chatbot dibuka | Chatbot memakai kunci Anda, jadi setiap pertanyaan menjadi biaya Anda. D-393 meminta kuota berbeda per paket. Belum ada sumber untuk angkanya. | Guru 100, Sekolah 300, Pengawas 200, uji coba 20 pertanyaan per orang per bulan |
| 7 | `chatbot.monthly_budget_cap` | `docs/drafts/settings-inventory.md:466` | Belum dibuat; nanti tanpa batas | Biaya chatbot per bulan, dalam rupiah | Isi rupiah sebelum chatbot dibuka | D-393 meminta batas anggaran bulanan. Saat batas tercapai, chatbot kembali ke jawaban cepat dan tanya jawab bawaan. | Rp1.000.000 per bulan |
| 8 | `chatbot.answer_max_tokens` | `docs/drafts/settings-inventory.md:467` | Belum dibuat; nanti bawaan penyedia | Panjang satu jawaban chatbot | Bawaan penyedia dulu; tetapkan angka saat chatbot diuji | D-393 hanya meminta saran singkat. Angka yang tepat bergantung pada model yang Anda pilih. | Setuju: bawaan penyedia dulu |
| 9 | `chatbot.gemini.thinking_budget` | `docs/drafts/settings-inventory.md:468` | Belum dibuat; nanti bawaan penyedia | Token "berpikir" model Gemini per jawaban | Bawaan penyedia dulu; tetapkan angka saat chatbot diuji | Token berpikir ikut dibayar. Angkanya baru bisa diukur setelah chatbot jalan. | Setuju: bawaan penyedia dulu |

## Paket dan harga

Harga SD/MI sudah ada di kode (D-157). Harga SMP/MTs dan SIGRAK Pengawas belum ada di kode, dan agen tidak mengisi harga pasar.

| No | Pengaturan (key) | Letak (file:line) | Nilai sekarang | Yang dibatasi | Usul | Alasan | Jawaban Pemilik |
|---|---|---|---|---|---|---|---|
| 10 | `prices.teacher` (SMP/MTs) | `app/configuration/registry/business.ts:345` | SD/MI Rp60.000; SMP/MTs belum diisi | Harga SIGRAK Guru per tahun ajaran | Isi sebelum SMP/MTs dijual | D-524: SMP/MTs lebih mahal dari SD/MI; angkanya diputuskan saat langganan dibangun (P5-10). | Rp120.000 |
| 11 | `prices.teacher_with_school` (SMP/MTs) | `app/configuration/registry/business.ts:347` | SD/MI Rp50.000; SMP/MTs belum diisi | Harga SIGRAK Guru bila sekolahnya punya SIGRAK Sekolah | Isi sebelum SMP/MTs dijual | Sama dengan baris 10. | Rp100.000 |
| 12 | `prices.school` (SMP/MTs) | `app/configuration/registry/business.ts:349` | SD/MI Rp100.000; SMP/MTs belum diisi | Harga SIGRAK Sekolah (kepala sekolah dan operator) | Isi sebelum SMP/MTs dijual | Sama dengan baris 10. | Rp2.000.000 |
| 13 | `prices.supervisor` | `docs/drafts/settings-inventory.md:434` | Belum dibuat; belum diisi | Harga SIGRAK Pengawas | Isi sebelum paket Pengawas dijual | D-507 memberi nama paketnya, tetapi belum ada harga. | Rp240.000 |

## Unggahan dan penyimpanan

| No | Pengaturan (key) | Letak (file:line) | Nilai sekarang | Yang dibatasi | Usul | Alasan | Jawaban Pemilik |
|---|---|---|---|---|---|---|---|
| 14 | `uploads.request_max_mb` | `app/configuration/registry/system.ts:86` | 20 MB | Ukuran satu kiriman berkas ke server | Setuju 20 MB | Unggahan terbesar sekarang kop surat 2 MB dan paket pengaturan 1 MB. Nilai baru berlaku setelah server dimulai ulang, dan nginx harus mengizinkan paling sedikit sebesar ini. | Setuju 20 MB |

## Lainnya

| No | Pengaturan (key) | Letak (file:line) | Nilai sekarang | Yang dibatasi | Usul | Alasan | Jawaban Pemilik |
|---|---|---|---|---|---|---|---|
| 15 | `timetable.kept_drafts` | `app/configuration/registry/content_curriculum.ts:232` | 10 | Draf jadwal pelajaran yang disimpan per sekolah; yang lebih lama dihapus | Setuju 10 | D-381 mengatur cara draf disimpan, tetapi tidak menetapkan jumlahnya. Sepuluh draf cukup untuk membandingkan beberapa susunan. | Setuju 10 |

## Batas yang masih di kode

Batas ini belum bisa diatur di konsol. Menurut D-557 dan D-570, batas usaha seperti ini dihapus atau menjadi pengaturan. Ini tindak lanjut untuk tugas berikutnya, bukan pengaturan konsol sekarang. Batas panjang teks yang menjaga kolom basis data tetap di kode (D-570) dan tidak dimuat.

| No | Batas di kode | Letak (file:line) | Nilai | Yang dibatasi | Usul | Alasan | Jawaban Pemilik |
|---|---|---|---|---|---|---|---|
| K1 | `CHATBOT_MAX_KEYS` | `app/integrations/chatbot.ts:21` (dicek di :54) | 10 | Kunci chatbot milik Pemilik | Hapus batas | D-570 sudah menghapus batas jumlah kunci chatbot, tetapi kode masih menolak kunci ke-11. | Hapus batas |
| K2 | `TEAM_KEYS_PER_PROVIDER` | `app/integrations/ai_models.ts:179` (dicek di :238) | 10 | Kunci uji Tim SIGRAK per penyedia | Hapus batas | D-570 menghapus batas jumlah kunci tim; kode masih membatasinya. | Hapus batas |
| K3 | `MAX_LESSONS_PER_DAY` | `app/timetable/types.ts:29` (dipakai di `app/timetable/validators.ts:40`, `app/timetable/settings.ts:101`) | 12 | Jam pelajaran per hari di kerangka jadwal | Hapus batas; sisakan cek bentuk | D-570 menghapus batas formulir jadwal. | Hapus batas |
| K4 | `MAX_BREAKS` | `app/timetable/types.ts:30` (dipakai di `app/timetable/validators.ts:55`, `app/timetable/settings.ts:148`) | 3 | Istirahat per hari | Hapus batas; sisakan cek bentuk | Sama dengan K3. | Hapus batas |
| K5 | `VIEW_LIMIT` | `app/table_views/table_views.ts:21` (dicek di :117) | 20 | Tampilan tabel tersimpan per orang per tabel | Jadikan pengaturan, atau hapus | Batas usaha tanpa keputusan (D-557). | Jadikan pengaturan, nilai awal 20 |
| K6 | `EVIDENCE_LINKS_MAX` | `app/problems/catalog.ts:84` | 10 | Tautan bukti per laporan masalah | Jadikan pengaturan, atau hapus | Batas usaha tanpa keputusan (D-557). | Jadikan pengaturan, nilai awal 10 |
| K7 | `CREDITS_MAX` | `app/problems/catalog.ts:85` | 10 | Staf yang disebut namanya per laporan masalah | Jadikan pengaturan, atau hapus | Batas usaha tanpa keputusan (D-557). | Jadikan pengaturan, nilai awal 10 |
| K8 | `.slice(0, 10)` pada penulis | `app/problems/controllers/good_practices_controller.ts:119` | 10 | Penulis per praktik baik | Jadikan pengaturan, atau hapus | Penulis ke-11 dan seterusnya dibuang tanpa pesan kepada staf. | Jadikan pengaturan, nilai awal 10; tolak dengan pesan bila lebih |

## Risiko

Baris 6 dan 7 paling berisiko. Bila chatbot dibuka dengan kuota dan anggaran tanpa batas, biaya kunci Anda tidak terkendali. Harga SMP/MTs (baris 10 sampai 12) dan Pengawas (baris 13) harus terisi sebelum paket itu dijual, karena teks harga di layar membaca pengaturan ini (D-570). Baris lain memakai nilai yang sekarang sudah berjalan, jadi menyetujuinya tidak mengubah perilaku SIGRAK. Batas K1 sampai K8 tidak berbahaya, tetapi bertentangan dengan D-557 sampai dihapus atau dipindah ke konsol.
