# Backup dan pemulihan

Panduan backup SIGRAK: apa yang dibackup, ke mana, kapan, cara memeriksanya, latihan pemulihan bulanan, dan cara memulihkan data. Dasarnya keputusan D-404, D-405, D-430, D-484, dan D-485. Panduan pemulihan darurat ke VPS cadangan ada di [pemulihan-darurat.md](pemulihan-darurat.md); panduan ini menjelaskan alatnya.

Tidak ada alamat IP, kunci, atau password di sini. Semua rahasia ada di `stack.env` di server dan di pengelola kata sandi.

## Ringkasan

| Yang dibackup                                          | Alat                                       | Lokal (disk VPS)                    | Luar server                                                       | Salinan bulanan                            |
| ------------------------------------------------------ | ------------------------------------------ | ----------------------------------- | ----------------------------------------------------------------- | ------------------------------------------ |
| Database PostgreSQL (data + WAL)                       | pgBackRest                                 | `repo1`, 7 hari                     | `repo2` di IDCloudHost Object Storage (staging: Backblaze B2), 30 hari | Cloudflare R2 dan disk milik pemilik |
| Konfigurasi server tanpa rahasia, volume Docker pilihan | restic                                     | 7 hari                              | bucket yang sama, folder `restic`, 30 hari                         | Cloudflare R2 dan disk milik pemilik       |
| File berisi data pribadi murid                          | tidak dibackup ulang; versioning bucket    | —                                   | bucket file di IDCloudHost (D-484)                                 | lihat [File data pribadi](#file-data-pribadi-di-bucket-idcloudhost) |

Target (D-405): data yang hilang paling banyak **5 menit** (RPO), layanan kembali paling lama **1 jam** (RTO).

Semua backup terenkripsi sebelum keluar dari server: pgBackRest memakai `aes-256-cbc` dengan `BACKUP_PG_CIPHER_PASS`, restic memakai `BACKUP_RESTIC_PASSWORD`. **Tanpa kedua kunci ini backup tidak bisa dibuka.** Simpan keduanya di pengelola kata sandi sebelum backup pertama.

### Cara kerjanya

- **WAL terus-menerus.** Setiap perubahan database tercatat di WAL. PostgreSQL menutup satu berkas WAL paling lambat setiap 60 detik selama ada tulisan (`archive_timeout = 60`), lalu pgBackRest mengirimnya ke `repo1` dan `repo2`. Karena itu data yang berisiko hilang biasanya kurang dari satu menit.
- **Backup penuh dan diferensial.** Setiap Minggu backup penuh, hari lain backup diferensial (hanya yang berubah sejak backup penuh terakhir). Gabungan backup + WAL memungkinkan pemulihan ke **detik mana pun** dalam 7 hari (lokal) atau 30 hari (luar server).
- **restic** menyimpan konfigurasi server (tanpa `stack.env`, kunci, token) dan volume Docker yang dipilih, sekali sehari.
- **Heartbeat Better Stack** (D-426) dikirim setelah setiap backup, pemeriksaan WAL, salinan bulanan, dan latihan pemulihan. Bila heartbeat tidak datang atau datang dengan `/fail`, Better Stack mengirim peringatan ke Slack.

## Berkas di repo

| Berkas                                                    | Isi                                                                              |
| --------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `deploy/backup/postgres/Dockerfile`                       | image PostgreSQL 18 + pgvector yang sama dengan `compose.yaml`, ditambah pgBackRest |
| `deploy/postgres/conf.d/archive.conf`                     | `archive_mode`, `archive_command`, `archive_timeout`                             |
| `deploy/backup/pgbackrest/pgbackrest.conf`                | repositori, masa simpan, enkripsi, kompresi (tanpa rahasia dan tanpa penyedia)  |
| `deploy/compose.yaml`                                     | layanan `postgres` memakai image di atas, variabel `PGBACKREST_*`, repositori lokal, dan jaringan `egress` (satu-satunya jalan keluarnya); `web` membaca penanda backup |
| `deploy/stack.env.example`                                | blok `BACKUP_*` untuk `stack.env`                                                |
| `deploy/backup/restic/include.txt`, `exclude.txt`         | path konfigurasi server yang dibackup dan pola yang dikecualikan                |
| `deploy/backup/systemd/`                                  | timer systemd per lingkungan (`@production`, `@staging`)                         |
| `deploy/backup/backrest/compose.backrest.yaml`            | volume repositori lokal untuk Backrest di proyek ops                             |
| `deploy/server/backup-setup.sh`                           | memasang semuanya (aman dijalankan ulang)                                         |
| `deploy/server/backup-db.sh`                              | backup database                                                                  |
| `deploy/server/backup-wal-check.sh`                       | pemeriksaan WAL setiap 5 menit                                                   |
| `deploy/server/backup-files.sh`                           | backup restic                                                                    |
| `deploy/server/backup-copy.sh`                            | salinan bulanan ke R2                                                            |
| `deploy/server/backup-pre-deploy.sh`                      | backup sebelum deploy (dipanggil `deploy.sh`)                                    |
| `deploy/server/backup-backrest-config.sh`                 | menulis konfigurasi Backrest                                                     |
| `deploy/server/restore-drill.sh`                          | latihan pemulihan bulanan                                                        |
| `deploy/server/restore-from-backup.sh`                    | membangun lingkungan dari backup luar server saja (VPS cadangan, [pemulihan-darurat.md](pemulihan-darurat.md)) |
| `deploy/backup/test/local-test.sh`                        | uji lokal dengan MinIO (untuk pengembang)                                        |

Di server, berkas ini ada di `/opt/apps/sigrak/<env>/deploy/` (rilis yang sedang berjalan, dibuat `deploy.sh`). Data backup ada di `BACKUP_DIR` (bawaan `/opt/apps/sigrak/<env>/backups/`):

```text
backups/
  pgbackrest/   repo1 pgBackRest (milik uid 999, 0700)
  restic/       repositori restic lokal (0700)
  state/        penanda tanpa rahasia: last-backup.json, wal-check.json, restore-drill.json, restore-drill.log, last-copy.json
  pre-deploy/   pg_dump sebelum deploy, hanya selama pgBackRest belum dipasang
```

`check-app` membaca `/opt/apps/sigrak/<env>/status/backup.last-success` dan `status/restore-drill.last-success`; keduanya ditulis skrip backup dan latihan pemulihan bila berhasil.

## Penyimpanan dan penyedia

Sesuai D-484, penyedia hanya diatur lewat `stack.env`. Kodenya sama untuk semua penyedia yang kompatibel dengan S3.

| Lingkungan | Backup luar server              | Salinan bulanan                  |
| ---------- | ------------------------------- | -------------------------------- |
| Produksi   | IDCloudHost Object Storage (Indonesia) | Cloudflare R2 + disk milik pemilik |
| Staging    | Backblaze B2                    | tidak ada                        |

Buat **satu bucket backup per lingkungan**, terpisah dari bucket file aplikasi ([`docs/fondasi/storage.md`](../fondasi/storage.md)). Isi bucket backup:

```text
<bucket>/sigrak-production/pgbackrest/   repo2 pgBackRest
<bucket>/sigrak-production/restic/       restic luar server
```

### IDCloudHost Object Storage

Yang diketahui dari dokumen publik IDCloudHost (diperiksa 28 November 2026):

- Layanannya kompatibel dengan API S3. Panduan IDCloudHost memakai endpoint **`is3.cloudhost.id`** untuk aplikasi S3 (S3 Browser, MinIO Client, rclone) [1][2]. Dokumen API menyebut `https://s3.idcloudhost.com:8080/` sebagai URL S3 [3]; pakai endpoint yang tampil di panel bucket Anda.
- Bucket dibuat di console (menu Object Storage); Access Key ID dan Secret Access Key tampil di halaman yang sama [1]. Menurut dokumen API, kunci S3 dibuat **per akun pengguna**, bukan per bucket [3]: satu kunci bisa membuka semua bucket di akun itu. Panel (menu Storage access keys) memang tidak punya pilihan bucket untuk sebuah kunci (dicek pemilik 2 Desember 2026, D-513). Tetap buat dua kunci terpisah, `sigrak-1-backup` dan `sigrak-1-app`, supaya masing-masing bisa dicabut sendiri; perlindungan backup dari kunci yang bocor datang dari Object Lock mode COMPLIANCE, bukan dari batas kunci.
- **Versioning dan S3 Object Lock tidak disebut** di dokumen publik IDCloudHost: tidak di panduan, tidak di dokumen API (API hanya mengatur bucket, kunci, dan akun tagihan) [3]. Endpoint `is3.cloudhost.id` menjawab dengan format request ID milik Ceph RADOS Gateway, dan Ceph RGW mendukung versioning serta Object Lock lewat API S3 [4]. Hasil uji pemilik di `sigrak-1` (2 Desember 2026, D-513) memastikannya:

| Fitur di IDCloudHost      | Hasil uji pemilik |
| ------------------------- | ----------------- |
| Versioning bucket         | ✅ menyala otomatis bersama Object Lock |
| Object Lock saat membuat bucket | ✅ hanya lewat API (`create-bucket --object-lock-enabled-for-bucket`); bucket yang dibuat di panel tidak bisa diberi Object Lock |
| Kunci GOVERNANCE          | ⚠️ kunci akun boleh melewatinya (`--bypass-governance-retention` berhasil menghapus versi terkunci), jadi produksi memakai **COMPLIANCE** |
| Lifecycle (hapus versi lama) | ✅ dengan aws-cli 2.22.x (butuh header `Content-MD5`) |
| Region yang diterima      | ✅ `us-east-1` (bawaan aws-cli) |
| Unggah dengan checksum bawaan AWS SDK baru | ❌ `MissingContentLength`; berhasil dengan checksum "hanya bila wajib" (aplikasi sudah memakainya, D-513) |

### Cloudflare R2 dan Backblaze B2

- **R2**: endpoint `<account id>.r2.cloudflarestorage.com`, region `auto`. Buat token API R2 khusus bucket salinan (Object Read & Write) untuk server, dan token **Object Read only** terpisah untuk mengunduh ke disk pemilik. R2 punya **bucket lock rules** (aturan simpan per awalan atau seluruh bucket) [5].
- **B2** (staging): endpoint `s3.<region>.backblazeb2.com`. Buat application key khusus bucket. B2 mendukung Object Lock bila diaktifkan saat bucket dibuat [6].

## Kunci bucket (Object Lock)

Tujuan D-430: backup tetap selamat walaupun kunci S3 bocor atau server terkena ransomware. Syaratnya: prune restic dan expire pgBackRest tidak boleh gagal karena objek terkunci.

Cara yang dipakai dan sudah diuji dengan MinIO (lihat [Hasil uji lokal](#hasil-uji-lokal)):

1. Bucket backup dibuat dengan **Object Lock** (otomatis menyalakan **versioning**) dan aturan simpan bawaan **30 hari**: **COMPLIANCE** di IDCloudHost (produksi), **GOVERNANCE** di B2 (staging). Di mode GOVERNANCE, kunci yang punya izin *bypass* bisa menghapus versi terkunci; kunci akun IDCloudHost punya izin itu, kunci aplikasi B2 tidak (kecuali diberi `bypassGovernance`). Di mode COMPLIANCE, tidak ada yang bisa menghapus versi terkunci sebelum 30 hari, termasuk pemilik akun.
2. Saat pgBackRest atau restic menghapus berkas lama, S3 hanya menambah *delete marker*. Versi yang terkunci tetap tersimpan sampai masa kuncinya habis. Penghapusan tanpa ID versi selalu berhasil, jadi prune dan expire **tidak pernah gagal**.
3. Aturan **lifecycle** menghapus versi lama (*noncurrent*) setelah **31 hari**, sehari setelah kunci habis, supaya bucket tidak terus membesar.
4. Bila kunci bocor dan penyerang menghapus backup, versi lama masih ada selama 30 hari. pgBackRest bisa membaca repositori pada waktu tertentu dengan `--repo-target-time` [7]; restic dipulihkan dengan menyalin versi lama kembali.

| Bucket                    | Mode kunci   | Lama kunci | Hapus versi lama | Masa simpan alat           |
| ------------------------- | ------------ | ---------- | ---------------- | -------------------------- |
| Backup produksi (IDCloudHost) | COMPLIANCE | 30 hari  | 31 hari          | pgBackRest 30 hari, restic 30 hari |
| Backup staging (B2)       | GOVERNANCE   | 30 hari    | 31 hari          | sama                       |
| Salinan bulanan (R2)      | bucket lock rule | 60 hari | — (R2 tanpa versioning) | 3 salinan bulanan (sekitar 90 hari) |

Untuk R2 tidak ada versioning: objek terkunci tidak bisa dihapus sama sekali. Karena itu masa kunci R2 (60 hari) dibuat **lebih pendek** daripada umur salinan tertua yang dihapus `backup-copy.sh` (salinan ketiga, sekitar 90 hari). Bila `BACKUP_COPY_KEEP` diubah, ubah juga masa kuncinya: kunci ≤ (`BACKUP_COPY_KEEP` − 1) × 30 hari.

### Menguji dan memasang di IDCloudHost

Jalankan dari server atau laptop dengan Docker. Isi variabel dari pengelola kata sandi di terminal; jangan disimpan di berkas. Bila shell Anda zsh (akun admin di server), jalankan `bash` dulu, karena `read -p` di zsh berarti lain. Bucket backup **dibuat oleh perintah ini**, bukan di panel: bucket dari panel tidak bisa diberi Object Lock.

Gambar aws-cli dipatok ke 2.22.x. Versi 2.23 ke atas mengirim checksum CRC32 lewat unggahan *chunked*, dan IDCloudHost (Ceph) menolaknya: `MissingContentLength` saat unggah dan `Missing required header: Content-MD5` saat memasang lifecycle (D-513).

`MODE=COMPLIANCE` di bawah untuk IDCloudHost (produksi). Untuk B2 (staging), ganti dengan `MODE=GOVERNANCE`.

Isi keempat nilai satu per satu: tempel satu baris, isi nilainya, lalu tekan Enter. Baru lanjut ke baris berikutnya. Secret key tidak tampil di layar.

```bash
read -rp 'Endpoint (tanpa https://): ' S3_HOST
```

```bash
read -rp 'Bucket backup baru: ' BUCKET
```

```bash
read -rp 'Access key (sigrak-1-backup): ' AWS_ACCESS_KEY_ID
```

```bash
read -rsp 'Secret key: ' AWS_SECRET_ACCESS_KEY; echo
```

Setelah keempatnya terisi, jalankan di terminal yang sama:

```bash
export AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_DEFAULT_REGION=us-east-1
MODE=COMPLIANCE
aws() { docker run --rm -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY -e AWS_DEFAULT_REGION \
  -v "$PWD:/aws" amazon/aws-cli:2.22.35 --endpoint-url "https://$S3_HOST" "$@"; }

# 1. Bucket baru dengan Object Lock (hanya bisa saat bucket dibuat)
aws s3api create-bucket --bucket "$BUCKET" --object-lock-enabled-for-bucket
aws s3api get-bucket-versioning --bucket "$BUCKET"          # harus "Status": "Enabled"

# 2. Kunci bawaan 30 hari
aws s3api put-object-lock-configuration --bucket "$BUCKET" --object-lock-configuration \
  "{\"ObjectLockEnabled\":\"Enabled\",\"Rule\":{\"DefaultRetention\":{\"Mode\":\"$MODE\",\"Days\":30}}}"
aws s3api get-object-lock-configuration --bucket "$BUCKET"

# 3. Hapus versi lama setelah 31 hari, bersihkan unggahan yang terputus
cat > lifecycle.json <<'EOF'
{"Rules":[{"ID":"versi-lama","Status":"Enabled","Filter":{"Prefix":""},
  "NoncurrentVersionExpiration":{"NoncurrentDays":31},
  "AbortIncompleteMultipartUpload":{"DaysAfterInitiation":7}}]}
EOF
aws s3api put-bucket-lifecycle-configuration --bucket "$BUCKET" --lifecycle-configuration file:///aws/lifecycle.json
aws s3api get-bucket-lifecycle-configuration --bucket "$BUCKET"
rm lifecycle.json

# 4. Uji: objek terkunci tidak bisa dihapus permanen
echo uji > uji.txt
aws s3api put-object --bucket "$BUCKET" --key uji.txt --body /aws/uji.txt
VID=$(aws s3api list-object-versions --bucket "$BUCKET" --prefix uji.txt --query 'Versions[0].VersionId' --output text)
aws s3api delete-object --bucket "$BUCKET" --key uji.txt                         # berhasil: hanya delete marker
aws s3api delete-object --bucket "$BUCKET" --key uji.txt --version-id "$VID"     # harus ditolak (AccessDenied)
aws s3api delete-object --bucket "$BUCKET" --key uji.txt --version-id "$VID" --bypass-governance-retention  # COMPLIANCE: harus ditolak juga
rm uji.txt
```

Hasil yang diharapkan: langkah 1–3 berhasil dan **kedua** perintah terakhir ditolak. Bila perintah terakhir berhasil, kuncinya masih GOVERNANCE: ulangi langkah 2 dengan `MODE=COMPLIANCE`. Objek uji hilang sendiri setelah 31 hari.

Bucket yang sudah dibuat dengan GOVERNANCE cukup diganti aturan bawaannya (langkah 2 dengan `MODE=COMPLIANCE`). Objek yang sudah ada tetap dengan kunci lamanya sampai habis; objek baru memakai COMPLIANCE.

**Bila IDCloudHost tidak mendukung Object Lock atau versioning** (langkah 1 atau 2 gagal):

1. Pakai bucket biasa untuk backup harian; prune dan expire berjalan seperti biasa.
2. Perlindungan terhadap kunci bocor dipindah ke **salinan bulanan di R2** yang memakai bucket lock rule (60 hari). Jarak terburuk ke salinan terkunci menjadi satu bulan.
3. Pertimbangkan menjalankan `backup-copy.sh` setiap minggu (ubah timer `sigrak-backup-copy@.timer`, misalnya `OnCalendar=Sun *-*-* 03:47:00 Asia/Jakarta`, dan naikkan `BACKUP_COPY_KEEP`). Keputusan ini milik pemilik.
4. Catat di tabel IDCloudHost di atas dan beri tahu pengembang supaya dicatat sebagai keputusan.

### R2: bucket lock rule

Di dasbor Cloudflare: **R2 → bucket salinan → Settings → Bucket lock rules → Add rule**: seluruh bucket (tanpa prefix), *Retain for 60 days*. Setelah aturan dibuat, objek tidak bisa dihapus atau ditimpa sampai 60 hari [5].

## Isi stack.env

Blok `BACKUP_*` ada di `deploy/stack.env.example`, jadi sudah ada di `stack.env` buatan `sigrak-setup.sh`; `BACKUP_PG_CIPHER_PASS` dan `BACKUP_RESTIC_PASSWORD` sudah diisi acak, `BACKUP_DIR` dan `BACKUP_S3_PREFIX` sesuai lingkungannya. Isi sisanya di `/opt/apps/sigrak/production/stack.env` (dan staging dengan nilai B2). Tanpa blok ini `deploy/compose.yaml` menolak jalan. Yang penting:

| Variabel                                   | Isi                                                                           |
| ------------------------------------------ | ----------------------------------------------------------------------------- |
| `BACKUP_DIR`                               | `/opt/apps/sigrak/<env>/backups`                                              |
| `BACKUP_S3_ENDPOINT`, `BACKUP_S3_REGION`   | endpoint tanpa `https://` dan region penyedia                                |
| `BACKUP_S3_BUCKET`, `BACKUP_S3_PREFIX`     | bucket backup; `sigrak-production` atau `sigrak-staging`                      |
| `BACKUP_S3_KEY`, `BACKUP_S3_KEY_SECRET`    | kunci S3 khusus backup                                                         |
| `BACKUP_PG_CIPHER_PASS`, `BACKUP_RESTIC_PASSWORD` | masing-masing `openssl rand -hex 32`, lalu simpan di pengelola kata sandi |
| `BACKUP_RESTIC_HOST_PATHS`                 | `1` di produksi (konfigurasi server dibackup sekali saja), `0` di staging     |
| `BACKUP_RESTIC_VOLUMES`                    | volume Docker tambahan, dipisah spasi (misalnya data Uptime Kuma di proyek ops) |
| `BACKUP_COPY_S3_*`, `BACKUP_COPY_KEEP`     | bucket R2 untuk salinan bulanan (hanya produksi)                              |
| `BETTERSTACK_HEARTBEAT_*`                  | URL heartbeat: `BACKUP_DB`, `BACKUP_WAL`, `BACKUP_FILES`, `BACKUP_COPY`, `RESTORE_DRILL` |

Di Better Stack buat lima heartbeat dengan periode dan masa tenggang berikut:

| Heartbeat         | Periode  | Tenggang |
| ----------------- | -------- | -------- |
| `BACKUP_DB`       | 1 hari   | 3 jam    |
| `BACKUP_WAL`      | 5 menit  | 5 menit  |
| `BACKUP_FILES`    | 1 hari   | 3 jam    |
| `BACKUP_COPY`     | 31 hari  | 1 hari   |
| `RESTORE_DRILL`   | 31 hari  | 1 hari   |

## Pemasangan pertama

Urutan untuk satu lingkungan (produksi dulu, lalu staging). Perintah `dc` dari [compose-and-processes.md](compose-and-processes.md).

1. Deploy pertama dengan `deploy.sh` ([compose-and-processes.md](compose-and-processes.md)). `deploy/compose.yaml` sudah memuat lapisan backup dan `deploy/postgres/conf.d/archive.conf` sudah menyalakan pengarsipan WAL (R3-09); sampai langkah 3 selesai, WAL menunggu di `pg_wal` dan `check-app` menandainya, jadi kerjakan langkah berikut segera.
2. Isi `stack.env` seperti di atas.
3. Jalankan pemasangan:

    ```bash
    sudo /opt/apps/sigrak/production/deploy/server/backup-setup.sh production
    ```

    Skrip membuat folder, membangun image `sigrak-postgres:18-pgbackrest` bila belum ada, membuat *stanza* pgBackRest di kedua repositori, memeriksa pengiriman WAL, membuat repositori restic, dan menyalakan timer. Hasil yang diharapkan: semua baris `[ok]` dan baris terakhir `backup setup of production complete`.

4. Backup penuh pertama:

    ```bash
    sudo /opt/apps/sigrak/production/deploy/server/backup-db.sh production full
    sudo /opt/apps/sigrak/production/deploy/server/backup-files.sh production
    ```

5. Latihan pemulihan pertama, supaya `check-app` mencatat tanggalnya:

    ```bash
    sudo /opt/apps/sigrak/production/deploy/server/restore-drill.sh production
    ```

6. Backrest (proyek ops, R3-07): tulis konfigurasinya, lalu nyalakan layanan `backrest` dengan perintah `ops` ([pemantauan.md](pemantauan.md#perintah-ops)):

    ```bash
    sudo /opt/apps/sigrak/production/deploy/server/backup-backrest-config.sh
    ops up -d --wait backrest
    ```

    `ops` selalu membawa `deploy/backup/backrest/compose.backrest.yaml`, yang memberi Backrest folder repositori restic lokal, dan menambahkan profil `backup` begitu konfigurasinya ada. Jadi setiap `ops up -d` berikutnya menjalankan Backrest dengan folder itu.

    `backup-backrest-config.sh` membiarkan `config.json` yang sudah ada. Bila Backrest di server ini masih menampilkan repositori `staging-*` dari susunan lama, tulis ulang konfigurasinya dengan `--force`, lalu jalankan ulang Backrest. `--force` menulis ulang seluruh berkas, termasuk pengguna masuk Backrest, jadi Backrest meminta pengguna baru saat dibuka berikutnya:

    ```bash
    sudo /opt/apps/sigrak/production/deploy/server/backup-backrest-config.sh --force
    ops up -d --wait backrest
    ```

    Buka Backrest lewat "SIGRAK ops", buat pengguna masuk saat diminta, dan simpan password-nya di pengelola kata sandi. Backrest hanya untuk melihat dan memulihkan; backup tetap dijalankan timer.

## Jadwal

Timer systemd memakai waktu WIB (`Asia/Jakarta`), apa pun zona waktu server:

| Timer                                 | Kapan                         | Apa                                                              |
| ------------------------------------- | ----------------------------- | ---------------------------------------------------------------- |
| `sigrak-backup-db@<env>.timer`        | setiap hari 01.17             | Minggu backup penuh, hari lain diferensial; kedua repositori; expire; `pgbackrest check` |
| `sigrak-backup-wal@<env>.timer`       | setiap 5 menit                | WAL tertunda lebih dari 5 menit atau gagal → heartbeat `/fail`  |
| `sigrak-backup-files@<env>.timer`     | setiap hari 02.37             | restic lokal dan luar server; Minggu juga `restic check`        |
| `sigrak-backup-copy@production.timer` | tanggal 1, 03.47              | salinan bulanan ke R2, dibaca ulang, salinan lama dihapus        |
| `sigrak-restore-drill@<env>.timer`    | tanggal 8, 04.17              | latihan pemulihan                                                |

Selain itu `deploy.sh` menjalankan `backup-pre-deploy.sh` sebelum migrasi: backup inkremental ke `repo1` (beberapa detik).

```bash
systemctl list-timers 'sigrak-*'
sudo journalctl -u 'sigrak-backup-db@production' --since -2d
```

## Memeriksa backup

```bash
PG=$(docker ps -q --filter label=com.docker.compose.project=sigrak-production --filter label=com.docker.compose.service=postgres)
docker exec -u postgres "$PG" pgbackrest --stanza=sigrak info
docker exec -u postgres "$PG" pgbackrest --stanza=sigrak check
sudo /opt/apps/sigrak/production/deploy/server/backup-wal-check.sh production
sudo cat /opt/apps/sigrak/production/backups/state/last-backup.json /opt/apps/sigrak/production/backups/state/restore-drill.json
sudo tail /opt/apps/sigrak/production/backups/state/restore-drill.log
```

Yang diharapkan dari `info`: `status: ok`, backup penuh tidak lebih dari 7 hari, dan baris `wal archive min/max` per repositori. Snapshot restic terlihat di Backrest (repositori `production-local` dan `production-offsite`).

Bila heartbeat berbunyi, ikuti [runbook-insiden.md](runbook-insiden.md) bagian "Backup atau WAL terlambat". Backup manual setelah perbaikan:

```bash
sudo /opt/apps/sigrak/production/deploy/server/backup-db.sh production diff
```

## Latihan pemulihan

`restore-drill.sh` berjalan otomatis setiap bulan (D-430). Sampai VPS cadangan ada, latihan berjalan di VPS produksi (D-485):

1. Mengambil backup terbaru dari repositori **luar server** (bukan lokal), jadi latihan juga membuktikan backup di IDCloudHost bisa dibuka.
2. Memulihkannya ke kontainer PostgreSQL sementara `sigrak-drill-<env>` (2 CPU, 4 GB, tanpa port, `archive_mode=off` sehingga tidak menulis ke repositori mana pun).
3. Memutar WAL sampai ujung arsip, lalu memeriksa tabel `adonis_schema` (migrasi), jumlah baris dan `created_at` terbaru di `RESTORE_DRILL_TABLES`, dibandingkan dengan database yang berjalan.
4. Mencatat lamanya, menulis `status/restore-drill.last-success`, `backups/state/restore-drill.json`, dan satu baris di `restore-drill.log`, mengirim heartbeat, lalu menghapus kontainer dan volumenya.

Menjalankan sendiri dan melihat hasilnya sebelum dihapus:

```bash
sudo /opt/apps/sigrak/production/deploy/server/restore-drill.sh production --keep
docker exec -it -u postgres sigrak-drill-production psql -d "$(sudo grep '^DB_DATABASE=' /opt/apps/sigrak/production/stack.env | cut -d= -f2)"
docker rm -f sigrak-drill-production; docker volume rm sigrak-drill-production
```

Catat hasilnya setiap bulan (tanggal, lama, hasil pemeriksaan) di proyek "Ops" seperti di [jadwal-perawatan.md](jadwal-perawatan.md).

## Memulihkan database

Selalu pulihkan ke **tempat baru** dulu, periksa, baru ganti. Jangan menimpa data yang sedang berjalan sebelum ada salinannya.

### Ke waktu tertentu (salah hapus, migrasi rusak)

Contoh: data terhapus pukul 10.42 WIB; pulihkan ke 10.40 WIB (03.40 UTC). Siapkan dulu fungsi `dc` di terminal ini ([compose-and-processes.md](compose-and-processes.md#satu-file-compose-dua-lingkungan)).

1. Hentikan aplikasi supaya tidak ada tulisan baru (`dc stop web exam worker-ai worker-exports worker-default scheduler`) dan umumkan di halaman status.
2. Simpan data yang sekarang: `dc exec -u postgres postgres pgbackrest --stanza=sigrak --repo=1 --type=incr backup`.
3. Hentikan PostgreSQL dan pulihkan di tempat yang sama dengan `--delta` (hanya berkas yang berbeda yang ditulis ulang):

    ```bash
    dc stop postgres
    dc run --rm --no-deps --entrypoint pgbackrest postgres \
      --stanza=sigrak --delta --type=time "--target=2026-12-01 03:40:00+00" --target-action=promote restore
    dc up -d --wait postgres
    ```

    Gunakan `--repo=2` bila repositori lokal rusak atau hilang.

4. Periksa datanya, lalu kosongkan cache dan nyalakan aplikasi ([compose-and-processes.md](compose-and-processes.md)):

    ```bash
    dc run --rm web node ace cache:clear
    dc up -d --wait
    ```

5. Jalankan backup penuh baru: `sudo /opt/apps/sigrak/production/deploy/server/backup-db.sh production full` (setelah pemulihan PostgreSQL memulai *timeline* baru).

### Server hilang (ke VPS cadangan)

Langkah lengkapnya di [pemulihan-darurat.md](pemulihan-darurat.md). Intinya: siapkan VPS dengan alur [server-setup-flow.md](server-setup-flow.md), pasang `stack.env` dari pengelola kata sandi, lalu satu skrip memulihkan dari `repo2` (luar server) ke volume PostgreSQL yang masih kosong, menunggu WAL selesai diputar, dan menjalankan `deploy.sh`:

```bash
sudo /opt/apps/sigrak/src/deploy/server/restore-from-backup.sh production <tag>
sudo /opt/apps/sigrak/production/deploy/server/backup-setup.sh production
sudo /opt/apps/sigrak/production/deploy/server/backup-db.sh production full
```

Tanpa `--target`, pgBackRest memutar semua WAL yang ada sampai ujung arsip. Bila IDCloudHost tidak bisa dipakai, pulihkan dari salinan bulanan R2 (bagian berikut), dengan konsekuensi data paling lama satu bulan.

### File dari restic

Lewat Backrest: pilih repositori → snapshot → **Restore** ke `/restore` (folder `BACKREST_RESTORE_DIR` di server), periksa, lalu salin ke tempatnya. Lewat terminal, jalankan dulu baris ini. Baris ini menunggu password restic (`BACKUP_RESTIC_PASSWORD`) tanpa menampilkannya:

```bash
read -rs RESTIC_PASSWORD; export RESTIC_PASSWORD
```

Tempel password itu, lalu tekan Enter. Setelah itu, jalankan di terminal yang sama:

```bash
sudo --preserve-env=RESTIC_PASSWORD docker run --rm -e RESTIC_PASSWORD \
  -v /opt/apps/sigrak/production/backups/restic:/repo:ro \
  -v /root/restore:/restore restic/restic:0.20.0 --no-lock -r /repo restore latest --target /restore --include /host/etc/ssh
```

`--preserve-env` diperlukan karena `sudo` membuang variabel dari terminal Anda. Hasilnya ada di `/root/restore`, yang hanya bisa dibuka dengan `sudo`, misalnya `sudo ls -R /root/restore`. Setelah selesai, hapus dengan `sudo rm -r /root/restore`, lalu jalankan `unset RESTIC_PASSWORD`. Path di snapshot diawali `/host` karena restic membaca server lewat `/host`.

## Salinan bulanan

`backup-copy.sh` (tanggal 1 setiap bulan) menyalin folder `pgbackrest` dan `restic` dari bucket backup ke R2 di `<bucket R2>/sigrak-production/<YYYY-MM>/`. Isinya sudah terenkripsi oleh pgBackRest dan restic dengan kunci yang sama, jadi salinan di R2 juga terenkripsi. Setelah menyalin, skrip membuka kedua salinan (`pgbackrest info`, `restic snapshots`) untuk membuktikan bisa dibaca, lalu menghapus salinan di luar `BACKUP_COPY_KEEP` terbaru.

Salinan R2 bisa langsung dipakai untuk memulihkan: arahkan pgBackRest ke `repo2-path=/sigrak-production/<YYYY-MM>/pgbackrest` di bucket R2.

### Mengunduh ke disk milik pemilik

Sekali sebulan, setelah tanggal 1, di laptop pemilik (Windows, macOS, atau Linux) dengan [rclone](https://rclone.org/downloads/) dan token R2 **read-only**. Simpan pengaturan rclone terenkripsi (`rclone config` → *Set configuration password*).

```bash
rclone config create sigrak-r2 s3 provider=Cloudflare region=auto \
  endpoint=https://<account id>.r2.cloudflarestorage.com access_key_id=<token read-only> secret_access_key=<rahasia>
rclone lsf sigrak-r2:<bucket R2>/sigrak-production/
rclone copy --progress sigrak-r2:<bucket R2>/sigrak-production/2026-12 /path/disk-backup/sigrak/2026-12
rclone check sigrak-r2:<bucket R2>/sigrak-production/2026-12 /path/disk-backup/sigrak/2026-12
```

`rclone check` harus berakhir dengan `0 differences found`. Simpan tiga bulan terakhir di disk, hapus yang lebih lama. Disk ini menyimpan data pribadi murid yang terenkripsi: simpan di tempat terkunci, jangan dipinjamkan, dan jangan pernah menyimpan `BACKUP_PG_CIPHER_PASS` atau `BACKUP_RESTIC_PASSWORD` di disk yang sama.

Menguji salinan di disk (perlu Docker, misalnya di Linux atau WSL). Jalankan dulu baris ini. Baris ini menunggu password restic (`BACKUP_RESTIC_PASSWORD`) tanpa menampilkannya:

```bash
read -rs RESTIC_PASSWORD; export RESTIC_PASSWORD
```

Tempel password itu, lalu tekan Enter. Setelah itu, jalankan di terminal yang sama:

```bash
docker run --rm -e RESTIC_PASSWORD -v /path/disk-backup/sigrak/2026-12/restic:/repo:ro \
  restic/restic:0.20.0 --no-lock --no-cache -r /repo snapshots
```

## File data pribadi di bucket IDCloudHost

Sejak D-484, file berisi data pribadi murid (bukti, impor, ekspor bernama) disimpan di bucket file IDCloudHost, bukan di disk VPS (R3-08). File ini tidak dibackup ulang oleh restic. Perlindungannya:

1. **Versioning** di bucket file (perintah `put-bucket-versioning` dengan `Status=Enabled`, atau Object Lock saat bucket dibuat seperti di atas). File yang ditimpa atau dihapus aplikasi tetap bisa dikembalikan.
2. **Lifecycle**: versi lama dihapus setelah 30 hari (`NoncurrentVersionExpiration` 30 hari), sama dengan masa simpan backup.
3. **Kunci terpisah**: kunci aplikasi tidak boleh sama dengan kunci backup (lihat catatan kunci per akun di atas).
4. Bila versioning tidak didukung, salinan harian ke bucket kedua di IDCloudHost (data tetap di Indonesia) diusulkan sebagai tugas lanjutan. Keputusan pemilik: apakah file ini juga ikut salinan bulanan terenkripsi ke R2 (data pribadi ke luar Indonesia, walaupun terenkripsi).

[`docs/fondasi/storage.md`](../fondasi/storage.md) meminta salinan harian file produksi ke lokasi kedua. Sampai keputusan di butir 4, perlindungan file bergantung pada versioning IDCloudHost.

## Hasil uji lokal

Diuji 28 November 2026 dengan `deploy/backup/test/local-test.sh`: PostgreSQL 19.0 + pgvector 0.8.7 + pgBackRest 2.60.1, MinIO sebagai pengganti S3 (TLS, Object Lock, versioning), restic 0.20.0, rclone 1.75.2, database uji sekitar 150 MB dengan penulisan terus-menerus.

| Yang diukur                                                   | Hasil                                                                    |
| ------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Jeda WAL: transaksi tersimpan → berkas WAL ada di S3 (5 sampel) | 10,8 · 50,4 · 38,7 · 31,8 · 25,2 detik (paling lama sekitar 60 detik, sesuai `archive_timeout`) |
| Data hilang saat server mati mendadak (hanya S3 tersisa), 3 kali uji | 35,2 · 36,2 · 56,7 detik (target ≤ 5 menit)                        |
| Pulihkan dari S3 + putar WAL sampai ujung (database 154 MB)    | 3,0 detik                                                                |
| Pulihkan ke waktu tertentu dari S3                             | 2,9 detik; jumlah baris tepat sama dengan saat target, tidak ada baris setelah target |
| Backup penuh ke dua repositori                                | 2,8 detik                                                                |
| Latihan pemulihan (`restore-drill.sh`, dari S3)               | 4 detik, pemeriksaan lulus                                               |
| restic: backup volume uji, pulihkan dari lokal dan dari S3    | 51 berkas identik (checksum), sekitar 1 detik masing-masing             |
| Bucket dengan Object Lock: `pgbackrest expire` dan `restic forget --prune` | berhasil; S3 hanya menambah *delete marker*, versi terkunci tetap ada |
| Salinan bulanan + baca ulang + hapus salinan lama             | 3 detik; tiga folder bulanan tersisa                                     |
| Heartbeat dan berkas status untuk `check-app`                 | semua terkirim dan tertulis                                              |

Perkiraan untuk produksi: pemulihan pgBackRest dibatasi kecepatan unduh dari IDCloudHost dan disk VPS. Pada 100 MB/detik, database 20 GB perlu sekitar 4–5 menit untuk diunduh dan diurai, ditambah pemutaran WAL sejak backup penuh terakhir (paling lama satu minggu). Angka sebenarnya diambil dari latihan pemulihan bulanan dan dicatat di `restore-drill.log`.

Angka ini dari Docker lokal; di VPS jaringan ke IDCloudHost akan menambah waktu, jadi latihan pemulihan bulanan adalah ukuran yang sebenarnya.

## Sumber

1. IDCloudHost, "Membuat Bucket di Object Storage IDCloudHost": https://idcloudhost.com/panduan/membuat-bucket-di-object-storage-idcloudhost/
2. IDCloudHost, "Upload File di Object Storage dengan S3-Browser" (endpoint `is3.cloudhost.id`): https://idcloudhost.com/panduan/cara-upload-dan-share-url-file-idcloudhost-object-storage-menggunakan-s3-browser/ ; "Cara Menghubungkan MINIO untuk Object Storage": https://idcloudhost.com/panduan/menggunakan-minio/
3. IDCloudHost API, bagian Object Storage (S3 API Info, Bucket, Keys): https://api.idcloudhost.com/
4. Ceph, "Ceph Object Gateway S3 API" (versioning dan Object Lock): https://docs.ceph.com/en/latest/radosgw/s3/
5. Cloudflare, "R2 Bucket locks": https://developers.cloudflare.com/r2/buckets/bucket-locks/
6. Backblaze, "Object Lock": https://www.backblaze.com/docs/cloud-storage-object-lock
7. pgBackRest, "Configuration Reference" (`repo-target-time`, `archive-async`, retensi): https://pgbackrest.org/configuration.html
