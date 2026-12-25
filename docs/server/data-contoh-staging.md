# Data contoh di staging

Staging hanya berisi data contoh buatan yang tampak seperti SIGRAK yang ramai: banyak sekolah, semua peran, dan isi di setiap fitur (D-497). Data asli tidak pernah disalin ke staging. Perintah `node ace staging:seed` membuat data itu. Rincian isi, jumlah per skala, dan alasannya ada di [`docs/drafts/staging-data.md`](../drafts/staging-data.md) (bahasa Inggris).

> **Penting:** jangan pernah menjalankan perintah ini di produksi. Perintah ini menolak sendiri bila `APP_ENV` bukan `staging` (atau `development`/`test` di laptop) dan bila domainnya `sigrak.com`. Jangan mengubah `APP_ENV` produksi untuk "mencoba".

## Yang dibuat

- Sekolah SD dan MI buatan di 17 kabupaten/kota sungguhan (paling banyak di Jawa Tengah). Ada sekolah yang lengkap, setengah terisi, dan baru (kosong).
- Kepala sekolah, operator, guru kelas, guru mata pelajaran, dan pengawas; tahun ajaran, kelas, pembagian mengajar, jadwal, kalender sekolah, usulan, kesepakatan kecamatan, sesi ujian dengan kartu ujian, kunci AI dan riwayat pembuatan.
- Akun Tim SIGRAK untuk setiap peran dan setiap jenis cakupan (Penjualan dan Koordinator wilayah termasuk), Minta bantuan, Bank Masalah, forum, Bank Praktik Baik, Kabar, Acara, Cerita Sekolah, halaman legal, daftar IP sekolah, dan log aktivitas.
- Keadaan yang perlu dicoba: data kosong, setengah, dan penuh; permintaan bantuan yang terlambat dijawab; usulan dan permintaan pengawas yang menunggu persetujuan; masa uji coba yang aktif, habis, dan diperpanjang; pemberitahuan dan jawaban yang belum dibaca.

Semua orang di data ini buatan. Semua alamat email memakai domain `staging.sigrak.test` yang tidak bisa menerima surat. NPSN diawali `99` dan NIP memakai bulan pengangkatan `00`, jadi keduanya tidak mungkin milik sekolah atau orang sungguhan. Data rujukan (wilayah, kalender, kurikulum) tetap data publik yang sudah ada di repo.

## Sebelum mulai

1. Staging sudah di-deploy dan berjalan ([compose-and-processes.md](compose-and-processes.md) bagian "Deploy").
2. Di `/opt/apps/sigrak/staging/stack.env`:
   - `APP_ENV=staging`;
   - `APP_DOMAIN` berisi domain staging, bukan `sigrak.com`;
   - `STAGING_DEMO_PASSWORD` berisi kata sandi bersama untuk semua akun contoh: minimal 12 karakter dengan huruf dan angka. Buat dengan `openssl rand -hex 8` lalu tambahkan beberapa huruf, dan simpan di password manager. Jangan pernah mengisinya di `stack.env` produksi.
3. Siapkan `dc` untuk staging:

```bash
dc() { sudo docker compose -p sigrak-staging -f /opt/apps/sigrak/staging/deploy/compose.yaml -f /opt/apps/sigrak/staging/deploy/compose.staging.yaml --env-file /opt/apps/sigrak/staging/stack.env "$@"; }
sudo grep -E '^(APP_ENV|APP_DOMAIN)=' /opt/apps/sigrak/staging/stack.env   # harus APP_ENV=staging dan domain staging
```

Setelah mengubah `stack.env`, jalankan `dc up -d --wait` supaya kontainer membaca nilai baru. Di terminal baru, tempel lagi baris `dc` di atas sebelum memakai perintah di bawah.

## Mengisi pertama kali

Perintah ini hanya mengisi database yang **masih kosong** (belum ada sekolah sama sekali). Database staging kosong setelah deploy pertama, karena migrasi sudah berjalan tetapi belum ada data.

```bash
dc run --rm migrate node ace staging:seed
dc run --rm web node ace cache:clear
```

- Ukuran bawaan `medium`: sekitar 60 sekolah, 940 akun sekolah, 11 ribu baris jadwal. Pilihan lain: `--scale=small` (15 sekolah) atau `--scale=large` (400 sekolah, hanya untuk uji beban).
- `--seed=<angka>` (bawaan 2026): angka yang sama selalu menghasilkan data yang sama.
- Lamanya: `medium` sekitar 15 detik di mesin pengembang, di staging sekitar setengah sampai satu menit; `large` beberapa menit.
- Di akhir, perintah mencetak jumlah data per bagian dan **daftar akun contoh**. Kata sandinya adalah `STAGING_DEMO_PASSWORD`; kata sandi itu tidak pernah dicetak.

Akun yang perlu dicoba pertama kali:

| Masuk di | Akun | Untuk mencoba |
|---|---|---|
| `app.` | `demo.operator@staging.sigrak.test` | Operator sekolah lengkap: kelas, jadwal, usulan yang menunggu, bantuan |
| `app.` | `demo.guru-kelas@staging.sigrak.test` | Guru kelas: jadwal kelas saya |
| `app.` | `demo.kepala-sekolah-kosong@staging.sigrak.test` | Sekolah baru yang masih kosong |
| `admin.` | `demo.tim-dukungan@staging.sigrak.test` | Konsol: sekolah, Minta bantuan, Bank Masalah |
| `admin.` | `demo.tim-penjualan-kudus@staging.sigrak.test` | Cakupan wilayah (Kabupaten Kudus) |
| `ujian.` | `demo-peserta` (nama pengguna kartu, bukan email) | Masuk ke latihan TKA yang sedang dibuka |

Akun `demo.tim-pemilik@…` dan `demo.tim-admin@…` wajib memasang verifikasi dua langkah saat pertama kali masuk (aturan untuk Pemilik dan Admin). Daftar lengkap ada di [`docs/drafts/staging-data.md`](../drafts/staging-data.md) bagian "Demo logins".

## Mengosongkan dan mengisi ulang

Lakukan ini bila data contoh sudah berantakan, bila perintah berhenti di tengah jalan, atau setelah perubahan besar pada skema. Database staging dihapus seluruhnya lalu dibuat lagi; produksi tidak tersentuh karena proyek, database, dan volumenya terpisah.

```bash
dc() { sudo docker compose -p sigrak-staging -f /opt/apps/sigrak/staging/deploy/compose.yaml -f /opt/apps/sigrak/staging/deploy/compose.staging.yaml --env-file /opt/apps/sigrak/staging/stack.env "$@"; }
sudo grep -E '^(APP_ENV|APP_DOMAIN)=' /opt/apps/sigrak/staging/stack.env   # periksa sekali lagi: harus staging

# 1. Hentikan aplikasi staging (database dan Redis tetap jalan).
dc stop web exam worker-ai worker-exports worker-default scheduler

# 2. Hapus database staging dan buat lagi (peran dan izin dibuat ulang oleh skrip init).
dc exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U postgres -d postgres -c "DROP DATABASE \"$DB_DATABASE\" WITH (FORCE)"'
dc exec -T postgres /docker-entrypoint-initdb.d/10-sigrak-roles.sh
dc restart pgbouncer

# 3. Migrasi, isi data contoh, kosongkan cache.
dc run --rm migrate
dc run --rm migrate node ace staging:seed
dc run --rm web node ace cache:clear

# 4. Nyalakan lagi.
dc up -d --wait
```

Catatan:

- `pnpm db:reset` dan `pnpm db:fresh` hanya untuk laptop: keduanya menolak berjalan bila `NODE_ENV` atau `APP_ENV` bukan `development`/`test`. Di server, hapus dan buat ulang database seperti di atas.
- Bila `staging:seed` menolak dengan pesan *already has … school(s)*, database belum kosong: ulangi langkah 2.
- Bila menolak dengan pesan *never runs in production*, periksa `APP_ENV` dan `APP_DOMAIN` di `stack.env` staging. Jangan "membetulkannya" di produksi.
- Sesi login lama ikut tidak berlaku; semua orang masuk lagi dengan akun contoh.
- Backup staging tetap berjalan seperti biasa; tidak perlu diubah.

## Di laptop

```bash
pnpm db:reset      # mengosongkan database di DB_DATABASE, menjalankan migrasi, membuat login aplikasi
STAGING_DEMO_PASSWORD=<kata-sandi-anda> node ace staging:seed --scale=small
```

Di laptop `APP_ENV` dibiarkan kosong; `NODE_ENV=development` sudah cukup untuk kedua perintah ini.

- `pnpm db:reset` menghapus skema `public` beserta semua tabel, fungsi, dan trigger, lalu membuatnya lagi kosong. Peran database (`sigrak_app`, `sigrak_staff`, login aplikasi) tetap ada. Perintah ini bisa diulang kapan saja.
- Jangan memakai `pnpm db:fresh` sebelum `staging:seed`: `db:fresh` juga mengisi sekolah demo, jadi `staging:seed` akan menolak karena database tidak kosong.
