# Dari skor game ke bukti belajar
Rancangan SIGRAK · SD dan MI · contoh dan angka rekaan

Guru memilih TP dari rencana pembelajaran, menjalankan kegiatan, lalu menyimpan bukti singkat yang bisa dipakai lagi saat menyusun pelajaran berikutnya. Usulan ini memperinci rancangan **Game kelas** SIGRAK, yang menempatkan kegiatan di langkah RPM dan menghubungkan hasilnya dengan pembelajaran berikutnya. Dokumen GitHub yang diperiksa mencatat perluasan IFP di luar cakupan v1 saat keputusan itu ditulis. Halaman ini berisi rancangan dan simulasi. [Audit tujuh game IFP](14-game-ifp-dan-asesmen.md) · [Dokumen Game kelas SIGRAK](https://github.com/arumiforge/sigrak/blob/5f0116e57e062e5a055dfe776f71f522d5a06545/docs/final/ifp-classroom.md#L3)

## Satu alur dari RPM sampai pertemuan berikutnya

<ol class="flowline"><li>Pilih TP di RPM</li><li>Pilih kegiatan dan cara menjawab</li><li>Main dan bahas</li><li>Ambil bukti sesuai kebutuhan</li><li>Tinjau dan simpan</li><li>Jadwalkan cek susulan</li></ol>

1. **Sebelum kelas.** Saat guru membuka RPM (Rencana Pembelajaran Mendalam), tawarkan permainan yang sudah ditelaah untuk TP yang dipilih. Perlihatkan tugas, kesulitan, waktu, bahan fisik, dan bukti yang bisa diambil. Guru boleh mengubah soal atau memilih versi cetak. Pilihan tersebut mengikuti satu versi saat sesi dimulai.
2. **Selama kelas.** Tampilkan kegiatan di IFP atau gunakan kartu. Guru bisa mencatat satu kesalahan umum saat bermain. Semua murid mengerjakan cek singkat apabila guru membutuhkan bukti perorangan. Sistem menawarkan isian cepat berdasarkan rubrik dengan kolom catatan opsional.
3. **Sesudah kelas.** Tinjau draf, pisahkan kelompok dan perorangan, pilih umpan balik dan tanggal cek ulang. Jurnal mengacu ke sesi dan menyimpan ringkasan singkat serta keputusan guru. Tampilan perkembangan mengacu ke bukti yang sudah ditinjau, sehingga guru cukup memasukkan hasil sekali.
4. **Pertemuan selanjutnya.** Buka TP yang sama dan tampilkan tindakan yang belum dijalankan beserta bukti terdahulu. Guru bisa memilih latihan yang berbeda, cek mandiri yang setara, atau pengayaan. Riwayat mempertahankan hasil awal sehingga perubahan terlihat.

## Contoh kegiatan Fase A dengan benda konkret

**CP Matematika Fase A**, elemen Bilangan, mencakup penjumlahan dan pengurangan dengan benda konkret hingga 20. Kemendikdasmen menerangkan bahwa perubahan CP pada Juni 2026 terbatas pada mata pelajaran Agama dan Budi Pekerti, sehingga acuan Matematika untuk contoh ini tetap 046/H/KR/2025. [Keputusan CP BSKAP](https://bpmpbabel.kemendikdasmen.go.id/PPID/wp-content/uploads/2025/07/KepKaBSKAP-046_2025-ttg-CP.pdf) · [Penjelasan perubahan CP Juni 2026](https://www.kemendikdasmen.go.id/siaran-pers/15636-capaian-pembelajaran-baru-telah-terbit-yang-berubah-hanya-mata-pelajaran-agama-dan-budi-pekerti)

Untuk **contoh TP yang disusun guru**, murid memodelkan pengurangan sampai 20 dengan benda, menentukan sisa, dan menunjukkan hubungan antara tindakan dan kalimat pengurangan. Contoh urutan ATP kelas II ialah mengenal kuantitas → mengurangi dengan benda → menerapkan pengurangan pada cerita lain. Kode `TP-MAT-A-07` hanya contoh ID internal.

**Kegiatan “Keranjang Persediaan”.** Kelompok memperoleh kartu permintaan dari perpustakaan kelas. Dari 14 penanda buku, 6 dipinjam. Tim memindahkan enam benda, memeriksa jumlah sisa, lalu menunjukkan strategi. Versi IFP menampilkan cerita dan ritme ronde. Versi tanpa layar memakai kartu, tutup botol, dan papan tulis. Benda konkret digunakan pada kedua versi agar sesuai dengan kemampuan yang hendak diamati.

**Cek perorangan** memakai cerita, benda, dan angka lain. Misalnya, ada 16 tali pembatas dan 7 dipakai. Murid memindahkan tujuh penanda, menyebut sisa sembilan, dan menunjukkan hubungannya dengan `16 − 7 = 9`. Guru menerima penjelasan lisan atau demonstrasi yang setara dan mencatat bantuan yang memberi petunjuk jawaban. Penjelasan boleh diberikan sambil menunjuk benda. Waktu respons boleh menjadi catatan pelaksanaan jika diperlukan.

| Hasil cek | Bukti yang diamati | Keputusan guru |
|---|---|---|
| Mandiri | Memodelkan dengan benar, menyatakan sisa, serta menunjukkan hubungan dengan operasi tanpa petunjuk jawaban. | Beri satu tugas berbeda konteks. Cari bukti konsisten pada sesi berikutnya. |
| Dengan bantuan | Ketiga komponen terpenuhi setelah petunjuk yang mengarahkan solusi. | Beri latihan singkat lalu cek lagi tanpa petunjuk jawaban. |
| Perlu penguatan | Murid sudah mencoba dan guru dapat menunjukkan komponen yang masih keliru atau belum diperlihatkan. | Ulang bagian spesifik, misalnya membedakan benda yang diambil dari benda yang tersisa. |
| Belum teramati | Absen, belum mendapat giliran, jawaban kosong tanpa pengamatan yang cukup, atau hanya ada jawaban tim. | Jadwalkan pengambilan bukti. Catat alasan seperlunya. |

### Coba baca hasilnya

<div class="evidence-demo" id="evidence-demo" hidden>
  <fieldset>
    <legend>Pilih contoh bukti rekaan</legend>
    <label for="evidence-sample">Bukti dari sesi
      <select id="evidence-sample">
        <option value="team">Ronde tim · 5 dari 6 benar</option>
        <option value="assisted">M-07 · cek pertama dengan petunjuk</option>
        <option value="independent">M-07 · cek kedua secara mandiri</option>
        <option value="missing">M-11 · belum mendapat giliran</option>
      </select>
    </label>
  </fieldset>
  <div class="case-sheet" role="status">
    <dl>
      <dt>Bukti yang masuk</dt><dd id="evidence-record"></dd>
      <dt>Dampak pada catatan TP</dt><dd id="evidence-assessment"></dd>
      <dt>Langkah guru</dt><dd id="evidence-action"></dd>
    </dl>
  </div>
</div>

<details><summary>Lihat perjalanan M-07 dalam dua pertemuan</summary><p>Pada sesi S-01, tim tempat M-07 bermain mendapat 5 dari 6. Catatan tim tersimpan di sesi. Pada cek individual B-01, M-07 mengurangi dengan benar setelah diingatkan menghitung benda yang tersisa. Guru menandai “Dengan bantuan” dan merencanakan latihan. Pada sesi S-02, M-07 menyelesaikan soal lain secara mandiri (B-02). Guru melihat kedua hasil menurut tanggal. Satu bukti mandiri cukup untuk menyiapkan cek berikutnya sebelum menandai hasil konsisten. M-11 belum mendapat giliran, sehingga dijadwalkan untuk cek susulan.</p></details>

## Data minimum yang perlu disimpan

| Entitas | Contoh data | Gunanya |
|---|---|---|
| Peta kurikulum | Sumber dan versi CP, mata pelajaran, fase, versi ATP sekolah, ID dan versi TP, posisi TP dalam ATP. | Menelusuri tujuan yang berlaku saat sesi. Pemetaan sekolah lain bisa memakai TP berbeda. |
| Paket, tugas, dan rubrik | ID paket dan versi, ID butir dan versi, konteks dan kesulitan, indikator TP yang ditunjukkan, versi rubrik, media dan alternatif cetak. | Memastikan tugas yang dilihat dan kriteria yang dipakai dapat dikenali kembali. |
| Sesi pembelajaran | ID sesi, sekolah, rombel, tahun ajaran, tanggal kegiatan, guru, langkah RPM, mode kelompok/mandiri, media, versi paket. | Mengaitkan kegiatan dengan jurnal dan jadwal belajar. Tanggal kegiatan tetap berlaku ketika data baru tersinkron beberapa hari kemudian. |
| Respons atau observasi | ID bukti, sesi, butir/indikator, cakupan subjek `tim` atau `murid`, ID subjek internal, urutan percobaan, cara jawab, hasil tiap komponen, bantuan, sumber data, serta penanda bila diamati langsung. | Memisahkan respons pertama, hasil latihan, bukti kelompok, dan bukti mandiri. Simpan catatan atau potongan karya jika memang diperlukan. |
| Tinjauan dan tindak lanjut | Referensi bukti, versi dan status tinjauan, guru peninjau, status rubrik, tanggal cek ulang, tindakan, dan referensi sesi lanjutan. | Guru dapat menelusuri alasan keputusan, memperbaiki jurnal bila ada koreksi, serta melihat tindak lanjut yang belum selesai. |

Untuk contoh di atas, `S-01 / tim T-02 / 5 benar dari 6` menjadi ringkasan latihan tim. `B-01 / S-01 / M-07 / TP-MAT-A-07 / dengan bantuan` menjadi bukti individual setelah tinjauan guru. `B-02 / S-02 / M-07 / TP-MAT-A-07 / mandiri` merujuk tugas baru dan menambah satu titik di riwayat. Posisi ATP menjadi konteks kedua bukti tersebut.

### Cara menghitung dan membaca perkembangan

- **Ketepatan pada kesempatan pertama** = jawaban benar pada kesempatan pertama ÷ jumlah butir sah yang benar-benar dijawab pada kesempatan pertama. Tampilkan angka aslinya, misalnya **6/8**, serta jumlah butir kosong, tidak sempat disajikan, atau dibatalkan. Hasil setelah percobaan ulang tampil tersendiri. Skor lomba, waktu, bintang, dan laba permainan dapat tampil di ringkasan sesi.
- **Cakupan bukti kelas** = murid sasaran dengan minimal satu bukti individual yang sudah ditinjau ÷ jumlah murid sasaran pada jendela waktu tersebut. Bila kelas berisi 24 murid, 3 absen dan 18 punya bukti sah, tampilkan **18/24 punya bukti**, **3 absen**, dan **3 hadir tanpa bukti**. Jika 12 dari 18 mandiri, tulis **12/18 dari yang teramati**. Untuk cakupan nol, tampilkan “Belum ada bukti”.
- **Perkembangan per TP** memakai urutan waktu, rubrik, dan kondisi bantuan. Untuk pilot, tampilkan “Mandiri pada satu kesempatan” ketika ada satu bukti, lalu “Mandiri konsisten” setelah dua bukti individual yang sebanding pada hari berbeda tanpa bantuan jawaban. Jika hasil terbaru berbeda atau guru mengubah rubrik, pertahankan riwayat dan tandai untuk peninjauan. Kriteria ini merupakan usulan uji, dengan ruang pengaturan oleh guru atau sekolah.
- **Tugas sebanding** menguji TP dan indikator yang sama, dengan kesulitan, rubrik, dan pengaruh bantuan yang sebanding. Versi cetak dan digital boleh masuk ke riwayat bersama setelah guru memeriksa kesetaraan tugasnya. Jika kemampuan atau konteks berubah besar, tampilkan sebagai seri bukti terpisah atau beri penanda perubahan.

## Aturan penyimpanan dan akses

| Situasi | Respons SIGRAK yang diusulkan |
|---|---|
| Satu jawaban dipilih dari hasil diskusi tim | Simpan sebagai bukti tim. Jika seorang murid kemudian memperlihatkan strategi sendiri, catat observasi individu secara terpisah. |
| Murid menjawab setelah petunjuk atau mendapat akomodasi | Catat petunjuk yang membocorkan arah penyelesaian secara terpisah dari akomodasi akses, misalnya menyampaikan instruksi secara lisan saat membaca bukan sasaran TP. |
| Percobaan cepat, berulang, atau tanggapan teman | Pertahankan urutan percobaan dan tandai kondisi pengamatan. Guru memeriksa kualitas bukti serta dapat menawarkan satu tugas mandiri. |
| Sinyal putus saat menyimpan atau perangkat berbagi | Buat ID bukti unik pada perangkat guru, simpan dalam antrean lokal bila tersedia, dan kirim ulang dengan ID sama. Tampilkan menunggu, tersimpan, atau perlu diperiksa. Pengiriman ulang menghasilkan satu bukti. Jika guru berganti ke kertas, masukkan rekap ke sesi yang sama. |
| Dua perangkat memperbarui tinjauan berbeda atau kunci keliru | Pertahankan keduanya untuk diselesaikan guru. Tandai butir yang dibatalkan, atau simpan revisi dengan alasan dan jejak yang tetap dapat ditelusuri. Hitung ulang ringkasan dari bukti sah setelah tinjauan. |
| Murid pindah rombel, paket direvisi, atau ATP berubah | Bukti tetap membawa rombel dan versi yang berlaku saat kegiatan. Rekap baru memakai data keanggotaan sesuai periode. Hasil lintas versi dibandingkan setelah kriteria dipastikan sepadan. |
| Game luar atau impor CSV | Jika tidak ada keluaran yang terdokumentasi, simpan tautan sebagai bahan kegiatan dan ambil bukti melalui SIGRAK. Impor dari sumber resmi hanya sesudah guru dapat mencocokkan sesi, butir, peserta, dan asal data. Ketidakcocokan masuk pratinjau untuk diperiksa. |

Dalam layar guru, tampilkan bukti per murid untuk rombel yang menjadi kewenangannya. Pada layar kelas, gunakan hasil tim atau kode yang sesuai kegiatan. Untuk kepala sekolah dan pengawas, mulai dari ringkasan cakupan, TP yang perlu dukungan, dan tindak lanjut pada cakupan sekolah yang diizinkan. Batasi angka agregat dari kelompok sangat kecil. Sediakan riwayat akses dan pengaturan masa simpan. Sebelum pilot dengan data nyata, sekolah perlu meninjau kewenangan, tujuan, keterbukaan, serta persetujuan yang berlaku untuk pemrosesan data anak. [UU Pelindungan Data Pribadi, Pasal 25 dan 27](https://peraturan.bpk.go.id/Download/224884/UU%20Nomor%2027%20Tahun%202022.pdf)

Penggunaan hasil untuk rapor resmi perlu keputusan guru sesuai kebijakan penilaian yang berlaku. Bukti formatif dapat ditinjau kembali dari jurnal dan rekap TP. Di tahap pilot, fokusnya pada keputusan pembelajaran berikutnya. [Panduan Pembelajaran dan Asesmen BSKAP](https://repositori.kemendikdasmen.go.id/33290/)

## Uji lapangan yang disarankan

Gunakan [tugas observasi game, bukti belajar dan jurnal](../fieldwork/observasi-uji-tugas.md#tugas-2-game-bukti-belajar-dan-jurnal) dan [lembar catatan lapangan](../fieldwork/lembar-catatan-lapangan.md) untuk satu sesi uji.

| Waktu | Kegiatan | Ukuran yang diperiksa |
|---|---|---|
| Persiapan | Pilih satu kelas II SD atau MI, satu TP, satu versi IFP, satu versi kartu, rubrik, dan dua cek individual dengan kesulitan setara. Minta guru lain menilai beberapa jawaban contoh. | Sepakat atas indikator dan tingkat rubrik. Catat waktu persiapan dan perbaiki contoh yang ditafsirkan berbeda. |
| Pertemuan awal | Cek individu sebelum pembelajaran, lakukan permainan dan pembahasan. Setelah pembelajaran, ambil satu cek singkat dengan soal baru untuk menentukan tindak lanjut langsung bila waktu cukup. | Cakupan, rubrik dan jenis bantuan, kesalahan yang paling sering muncul, waktu pencatatan, dan jumlah hasil yang bisa dipakai menentukan langkah. |
| Pertemuan 7–14 hari kemudian | Lakukan cek ulang mandiri pada konteks baru dan tinjau keputusan untuk tiap murid sasaran. Bila ada cek langsung, tampilkan terpisah. | Laporkan jumlah murid yang punya dua bukti sebanding, perpindahan status pada murid yang punya kedua bukti, dan alasan bukti belum lengkap. Perubahan dalam satu kelas membantu pengajaran. Uji sebab-akibat memerlukan pembanding. |
| Tinjauan dengan guru | Buka satu bukti dari jurnal dan dari rekap TP, cek siapa yang teramati, uji entri ganda saat putus jaringan, dan minta guru memilih tindak lanjut yang benar-benar akan dijalankan. | Usulan batas awal ialah minimal 80% murid hadir memiliki bukti individual, median pencatatan setelah sesi maksimal 5 menit, dan 0 hasil tim disalin sebagai bukti individu. Tetapkan batas bersama guru sebelum uji. |

Rancangan awal memakai satu alur *pilih TP → sesi → bukti → tinjauan → tindak lanjut*. Mulai dengan satu paket numerasi, satu lembar cetak, dan satu rekap per TP. Perluasan ke beberapa mata pelajaran mengikuti hasil pilot tentang beban guru dan mutu bukti.
