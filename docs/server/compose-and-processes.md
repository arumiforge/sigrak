# Docker Compose, peran proses, dan pemakaian banyak core

Susunan yang dibangun di R3 (`deploy/compose.yaml`), mengikuti kontrak aplikasi ([`docs/fondasi/app-contract.md`](../fondasi/app-contract.md)). Versi mengikuti aturan versi pemilik (LTS/stabil terbaru, dikunci persis dengan digest, diperbarui lewat PR): Node 26, PostgreSQL 18 + pgvector 1.0.0, PgBouncer 1.26, nginx 1.31 (mainline), Redis 8.8.

## Satu file compose, dua lingkungan

- Satu server, satu lingkungan (D-497): produksi di `sigrak-1` (cadangan `sigrak-2`) dalam `/opt/apps/sigrak/production/`, staging di VPS sendiri (`sigrak-staging`, domain `sigrak.web.id`) dalam `/opt/apps/sigrak/staging/`. Checkout repo ada di `/opt/apps/sigrak/src/` di setiap server.
- Keduanya memakai `deploy/compose.yaml` dari repo; bedanya hanya `stack.env`, nama proyek (`sigrak-production`, `sigrak-staging`), dan untuk staging file tambahan `deploy/compose.staging.yaml` (batas kecil).
- `deploy.sh` menyalin folder `deploy/` dari commit yang sama dengan image ke `/opt/apps/sigrak/<env>/releases/<tag>/` lalu menyalinnya ke folder tetap `/opt/apps/sigrak/<env>/deploy` yang dibaca Compose. Jadi konfigurasi compose, nginx, dan database selalu cocok dengan image yang jalan, walaupun staging sudah memakai versi yang lebih baru.
- Setiap lingkungan punya database, Redis, volume, jaringan, dan bucket sendiri. Data pribadi produksi tidak pernah masuk staging: staging diisi data contoh buatan dengan `node ace staging:seed` ([data-contoh-staging.md](data-contoh-staging.md), D-497).
- Laptop memakai `compose.yaml` di akar repo (hanya PostgreSQL dan Redis).

Isi folder satu lingkungan:

| Path | Isi |
|---|---|
| `stack.env` | Pengaturan dan rahasia (mode `600`), termasuk `APP_TAG` yang ditulis `deploy.sh`. Contoh lengkap: `deploy/stack.env.example` |
| `deploy/` | Salinan rilis yang sedang jalan (dibaca Compose; jangan diubah dengan tangan) |
| `releases/<tag>/` | Folder `deploy/` dari commit itu; disimpan rilis sekarang dan satu sebelumnya, untuk membandingkan konfigurasi dan untuk rollback |
| `previous-tag` | Tag sebelumnya, untuk `--rollback` |
| `deploys.log` | Satu baris per deploy: waktu dan tag |
| `flags/` | File penanda nginx (halaman perbaikan, R3-04), mode `0755` |

Perintah harian untuk satu lingkungan (dipakai di semua panduan sebagai `dc`). Folder lingkungan dan `stack.env` hanya bisa dibaca root, jadi `dc` memakai `sudo` dan path lengkap:

```bash
dc() { sudo docker compose -p sigrak-production -f /opt/apps/sigrak/production/deploy/compose.yaml --env-file /opt/apps/sigrak/production/stack.env "$@"; }
dc ps
```

Di VPS staging:

```bash
dc() { sudo docker compose -p sigrak-staging -f /opt/apps/sigrak/staging/deploy/compose.yaml -f /opt/apps/sigrak/staging/deploy/compose.staging.yaml --env-file /opt/apps/sigrak/staging/stack.env "$@"; }
dc ps
```

Fungsi `dc` hanya berlaku di terminal tempat Anda menempelnya. Setelah membuka terminal atau jendela tmux baru, tempel lagi barisnya sebelum memakai `dc`.

## Layanan per lingkungan

Semua layanan aplikasi memakai image yang sama. Perintahnya hanya nama peran (`web`, `exam`, `worker-ai`, `worker-exports`, `worker-default`, `scheduler`, `migrate`, `curriculum`; `curriculum` juga mengimpor wilayah); `bin/role` di image menjalankan satu proses Node untuk peran itu dan healthcheck image (`bin/healthcheck`) memeriksanya (R3-01). Batas heap diatur dengan `NODE_MAX_OLD_SPACE_SIZE` (MB).

Image aplikasi dibangun dari `Dockerfile` di atas Debian 13 (trixie) slim dengan Node 26 (D-412); tag dan digest pastinya ada di baris `NODE_IMAGE`, dan Renovate mengusulkan pembaruannya lewat PR. Isinya selain aplikasi: `tini` sebagai PID 1 (`/usr/bin/tini`), `wget` untuk healthcheck `web` dan `exam`, serta Typst CLI dengan fonta yang dikunci di `/opt/typst/fonts` (Liberation 2.1.5 dari paket Debian `fonts-liberation`, Noto Naskh Arabic 2.021, New Computer Modern Math; fonta sistem tidak dipakai, D-450). Saat build, semua paket Debian diperbarui dari repositori Debian (termasuk `trixie-security`), jadi perbaikan keamanan ikut walaupun image Node belum dibangun ulang. npm tidak ada di image. Ukurannya sekitar 187 MB saat ditarik (sekitar 904 MB setelah diurai di server).

| Layanan | Tugas | Catatan |
|---|---|---|
| `nginx` | Pintu masuk: file statis dengan cache immutable dan kompresi, pembagian host, SSE tanpa buffering, IP asli dari `CF-Connecting-IP`, batas permintaan yang cocok untuk sekolah satu IP, batas ukuran unggahan, halaman "sedang perbaikan" | **Satu-satunya port terbuka**: `127.0.0.1:8199` (produksi), `127.0.0.1:8198` (staging); alamat tetap di jaringan `edge`, lihat [sekolah-satu-ip.md](sekolah-satu-ip.md) |
| `web` | `app.` dan `admin.` | beberapa salinan di produksi |
| `exam` | `ujian.` | bisa dikecilkan ke 0 (TKA hanya add-on, D-392) |
| `worker-ai`, `worker-exports`, `worker-default` | Antrean BullMQ | menyelesaikan atau mengembalikan tugas ke antrean dalam 8 detik setelah SIGTERM; `stop_grace_period` 30 detik |
| `scheduler` | Tugas terjadwal | selalu tepat satu salinan |
| `migrate` | Migrasi database | hanya lewat `dc run --rm migrate` (profil `migrate`); `deploy.sh` menjalankannya setelah backup. Langsung ke PostgreSQL sebagai pemilik database, tidak lewat PgBouncer |
| `postgres` | PostgreSQL 18 + pgvector + pgBackRest (image lokal `sigrak-postgres:18-pgbackrest` dari `deploy/backup/postgres`, berbasis `pgvector/pgvector:1.0.0-pg18-bookworm` yang dikunci) | disetel dengan pgtune untuk bagiannya dari VPS; WAL dan backup dikirim pgBackRest ke repositori lokal dan luar server ([backup-dan-pemulihan.md](backup-dan-pemulihan.md)) |
| `pgbouncer` | Kumpulan koneksi antara aplikasi dan PostgreSQL (D-429) | mode *transaction*; semua proses aplikasi terhubung ke `pgbouncer:6432` |
| `redis` | Redis 8 untuk **state**: antrean BullMQ, sesi, batas percobaan login, Transmit | `noeviction` + AOF, supaya antrean tetap ada setelah restart (D-480) |
| `redis-cache` | Redis 8 untuk **cache** yang bisa dibangun ulang (hasil resolver lapisan, cache halaman) | `allkeys-lru` + batas memori, tanpa AOF/RDB dan tanpa volume (D-480) |

GlitchTip dan pemantauan berjalan sebagai proyek terpisah, `sigrak-ops`, di `sigrak-1`, dan hanya memantau produksi lewat dua jaringan bersama (lihat [Jaringan](#jaringan)). VPS staging tidak menjalankan `sigrak-ops` (D-508).

## Aturan untuk semua layanan

- `restart: unless-stopped`, `healthcheck`, log json-file `max-size: 10m`, `max-file: 5` (nginx `50m`, karena log aksesnya dibaca CrowdSec), `init: true`.
- Hanya nginx yang membuka port, dan hanya di `127.0.0.1`. Database dan Redis tidak punya port terbuka.
- Semua kontainer berjalan sebagai user biasa (bukan root; nginx memakai master root bawaan image dengan worker `nginx`), dengan `no-new-privileges`, tanpa akses Docker socket, dan dengan sistem file read-only. Yang boleh ditulis hanya `/tmp` (tmpfs) dan volume data.
- Batas memori per kontainer untuk semua layanan. Batas CPU di produksi hanya untuk pekerjaan latar belakang (worker dan `scheduler`); layanan yang melayani pengguna tidak punya batas CPU ([Memakai semua core](#memakai-semua-core-dengan-nodejs), D-674). Staging memberi batas CPU pada semua layanan. Angka produksi ada di `compose.yaml`, angka staging di `compose.staging.yaml`. Keduanya bisa diubah per lingkungan di `stack.env` (misalnya `WEB_REPLICAS`, `WEB_MEMORY`, `WEB_HEAP_MB`). Untuk CPU, produksi hanya membaca `WORKER_AI_CPUS`, `WORKER_EXPORTS_CPUS`, `WORKER_DEFAULT_CPUS`, dan `SCHEDULER_CPUS`. `NGINX_CPUS`, `WEB_CPUS`, `EXAM_CPUS`, `POSTGRES_CPUS`, `PGBOUNCER_CPUS`, `REDIS_CPUS`, dan `REDIS_CACHE_CPUS` hanya berlaku di staging.
- Rahasia hanya di `stack.env` (mode `600`) di server. Password berupa hex (`openssl rand -hex 32`) karena file auth PgBouncer dan konfigurasi Redis tidak boleh berisi tanda kutip. Password Redis dibaca dari environment ke konfigurasi lewat stdin, jadi tidak terlihat di daftar proses.
- File aplikasi tidak disimpan di disk VPS (D-484): data pribadi murid di IDCloudHost Object Storage (bucket privat), file tanpa data pribadi di Cloudflare R2; staging memakai Backblaze B2. Kontainer aplikasi tidak punya volume data.
- Image pihak ketiga dikunci ke versi dan digest pasti; pembaruan datang sebagai PR.

## Jaringan

| Jaringan | Isi | Catatan |
|---|---|---|
| `edge` | nginx, `web`, `exam`, worker, `scheduler` | Subnet tetap: `172.31.250.0/24` produksi, `172.31.251.0/24` staging; gateway `.1`, nginx `.10`. Jalan keluar ke internet (Gemini, SMTP, object storage). `gw_priority: 100` supaya port terbuka masuk lewat `edge` dan IP asli tetap terbaca (Docker 29) |
| `backend` | semua layanan aplikasi, `postgres`, `pgbouncer`, `redis`, `redis-cache`, nginx | `internal: true`: database dan Redis tidak punya jalan ke internet |
| `egress` | hanya `postgres` | jalan keluar pgBackRest ke penyimpanan backup luar server (IDCloudHost, staging B2); tidak ada layanan lain di jaringan ini |
| `sigrak-ops-ingest` | layanan aplikasi | milik bersama dengan `sigrak-ops`, `internal`: error dikirim ke GlitchTip (`SENTRY_DSN`) |
| `sigrak-ops-probe` | nginx, `postgres`, `pgbouncer`, `redis`, `redis-cache` | milik bersama dengan `sigrak-ops`, `internal`: Netdata, PgHero, dan Uptime Kuma membaca status produksi (login PostgreSQL `sigrak_monitor`, hanya baca). Di VPS staging jaringan ini tetap dibuat, tetapi tidak ada anggota dari `sigrak-ops` |

Kedua jaringan bersama dibuat oleh `deploy/ops/networks.sh` sebagai jaringan `internal` (tanpa jalan ke internet), yang dijalankan `deploy.sh` sebelum layanan mana pun menyala; `docker compose down` di satu proyek tidak memutus proyek lain. Jadi `redis`, `redis-cache`, dan `pgbouncer` sama sekali tidak bisa keluar ke internet, dan `postgres` hanya lewat `egress`. Jaringan lama yang dibuat tanpa `internal` dilaporkan `networks.sh` dengan langkah membuatnya ulang, dan deploy berhenti sampai itu dibereskan. Laporan lain dari `networks.sh`, misalnya kontainer yang bukan milik SIGRAK di jaringan bersama, atau kontainer selain `glitchtip-web` dan `glitchtip-ingest` dari `sigrak-ops` di `sigrak-ops_upstream`, ditampilkan `deploy.sh` dan `restore-from-backup.sh` sebagai peringatan (baris `[!!]` dan `NEXT:`) tanpa menghentikan deploy. Baca dan bereskan setiap peringatan itu ([aplikasi-lain.md](aplikasi-lain.md#tidak-boleh-di-sigrak-1)).

Aplikasi hanya percaya `X-Forwarded-For` dari alamat nginx (`TRUSTED_PROXIES` = `NGINX_ADDRESS`, D-479). Log akses JSON nginx untuk CrowdSec ditulis ke `NGINX_LOG_DIR` (`/opt/apps/sigrak/<env>/logs/nginx`, R3-06).

## Volume

| Volume | Isi | Backup |
|---|---|---|
| `postgres` | data PostgreSQL | pgBackRest (R3-05) |
| `pgbackrest-spool` | antrean WAL pgBackRest (pengiriman asinkron) dan log-nya | tidak perlu |
| `redis` | AOF Redis state | tidak (antrean dan sesi dibuat ulang; setelah pemulihan pengguna masuk lagi) |
| `nginx-cache` | cache nginx | tidak perlu |

Repositori pgBackRest lokal tidak di volume, tetapi di folder host `BACKUP_DIR/pgbackrest` (bawaan `/opt/apps/sigrak/<env>/backups/pgbackrest`), dan penanda backup `BACKUP_DIR/state` dibaca `web` untuk halaman Kesehatan sistem.

`redis-cache` sengaja tanpa volume.

## PostgreSQL dan PgBouncer

- **Peran database** dibuat oleh `deploy/postgres/init/10-sigrak-roles.sh`: saat volume masih kosong, lalu lagi di setiap deploy. Skrip ini aman diulang dan mengambil ulang password dari `stack.env`, jadi ini juga cara mengganti password.
  - `postgres`: superuser, hanya untuk skrip init, backup, dan keadaan darurat (`POSTGRES_PASSWORD`).
  - `DB_USER` (`sigrak`): pemilik database. Hanya dipakai lewat koneksi `owner` yang disebut dengan jelas: migrasi (`migrate`), impor dan terbit kurikulum (`curriculum`), seeder, dan perintah data rujukan (`regions:import`, `calendar:import`, `layers:import-catalog`, `school-directory:import`). Bukan superuser.
  - `sigrak_app`, `sigrak_staff`, `sigrak_staff_readonly`: peran grup yang dipakai migrasi dan RLS.
  - `DB_APP_USER` (`sigrak_app_user`): login aplikasi dan koneksi bawaan (R3-12). `web`, `exam`, semua worker, dan `scheduler` hanya memakai login ini, jadi RLS selalu berlaku. Anggota `sigrak_app`, dan anggota kedua peran staf tanpa pewarisan (hanya lewat `SET LOCAL ROLE`). Tabel migrasi (`adonis_schema`) tidak bisa dibaca login ini.
  - Cek cepat: `dc exec postgres sh -c 'psql -U postgres -d "$DB_DATABASE" -c "SELECT usename, count(*) FROM pg_stat_activity WHERE datname = current_database() GROUP BY 1"'`. Saat aplikasi berjalan normal, koneksi dari PgBouncer hanya milik `sigrak_app_user`; `sigrak` hanya muncul selama migrasi atau perintah pemilik.
  - `sigrak_monitor`: login hanya baca (`pg_monitor`) untuk Netdata dan PgHero, bila `MONITOR_DB_PASSWORD` diisi.
  - Ekstensi `pg_stat_statements` (`track = all`) untuk PgHero.
- Password yang dibuat acak oleh `sigrak-setup.sh` ditandai `# @generated` di `deploy/stack.env.example`.
- **Penyetelan** (`deploy/postgres/conf/production.conf`): pgtune "Web application" untuk bagian PostgreSQL di `sigrak-1`: 6 GB RAM (batas memori kontainernya), 4 core (untuk pekerja query paralel; PostgreSQL sendiri tidak punya batas CPU, D-674), SSD, 100 koneksi (`shared_buffers` 1,5 GB, `effective_cache_size` 4,5 GB, `maintenance_work_mem` 384 MB, `work_mem` 7,7 MB). Batas kontainer dan file ini selalu diubah bersama ([Memori](#memori-di-sigrak-1-24-gb)). Staging memakai `staging.conf` untuk 1,5 GB dan 4 core. Pengaturan tambahan ditaruh di `deploy/postgres/conf.d/*.conf`; `archive.conf` di sana menyalakan pengarsipan WAL dengan pgBackRest (R3-05).
- **PgBouncer** (`deploy/pgbouncer/pgbouncer.ini`): mode *transaction*, `max_client_conn` 1000, `default_pool_size` 20 per pengguna, `max_db_connections` 60 (di bawah `max_connections`). Sekolah aktif diatur dengan `SET LOCAL` di dalam setiap transaksi, jadi koneksi yang dipakai bergantian tidak membawa data sekolah lain. Daftar pengguna PgBouncer ditulis dari `stack.env` setiap kali kontainer mulai (tidak ada file auth terpisah); setelah mengganti password, jalankan `dc up -d --wait --force-recreate pgbouncer`. Pemilik database (`DB_USER`) boleh membaca konsol admin PgBouncer (`SHOW POOLS;`), tidak mengubahnya ([runbook-insiden.md](runbook-insiden.md)).
- Migrasi dan perintah perawatan berjalan lewat layanan `migrate`, langsung ke PostgreSQL: `dc run --rm migrate node ace <perintah>`. Perintah biasa tetap memakai login aplikasi; yang butuh pemilik menyebutnya sendiri (`migration:run --connection=owner` di peran `migrate`, `migration:status --connection=owner` di `check-app`, perintah data rujukan di atas).

## Dua Redis: state dan cache

Cache yang terus tumbuh tidak boleh membuat antrean atau sesi gagal, jadi keduanya dipisah ke dua kontainer (D-480).

| | `redis` (state) | `redis-cache` (cache) |
|---|---|---|
| Isi | antrean BullMQ, sesi, batas percobaan login, Transmit, status kunci AI | hasil resolver lapisan dan cache lain yang bisa dihitung ulang |
| Saat memori penuh | `noeviction`: penulisan baru ditolak dan terlihat sebagai error; tidak ada data yang dibuang diam-diam. BullMQ mewajibkan ini | `allkeys-lru`: kunci yang paling lama tidak dipakai dibuang |
| Persistensi | AOF (`appendfsync everysec`), volume bernama, ikut backup | tidak ada (tanpa AOF, tanpa RDB, tanpa volume) |
| Batas memori | `maxmemory 1280mb`, peringatan di 70% | `maxmemory 768mb` |
| Bila mati | antrean, login, dan SSE berhenti: gangguan besar | halaman lebih lambat, tidak ada data yang hilang |
| Variabel aplikasi | `REDIS_HOST=redis`, `REDIS_PASSWORD` | `REDIS_CACHE_HOST=redis-cache`, `REDIS_CACHE_PASSWORD` |

Pengaturan lengkapnya ada di layanan `redis` dan `redis-cache` di `deploy/compose.yaml`. Password dibaca dari environment kontainer (`REDISCLI_AUTH`) ke konfigurasi Redis lewat stdin, jadi tidak terlihat di daftar proses; `redis-cli` di dalam kontainer otomatis memakainya. Staging memakai `maxmemory` 256 MB dan 128 MB.

Catatan:

- Staging punya `redis` dan `redis-cache` sendiri di proyek Compose-nya; tidak pernah memakai Redis produksi.
- Di laptop dan CI, `REDIS_CACHE_HOST` boleh kosong: aplikasi memakai database 3 di Redis yang sama. `compose.yaml` di akar repo juga menyediakan `redis-cache` di port 6380.
- Host perlu `vm.overcommit_memory = 1` (sysctl) supaya Redis bisa menulis AOF ulang di belakang layar tanpa gagal.
- Setelah database dipulihkan dari backup, kosongkan cache: `dc run --rm web node ace cache:clear`, lalu restart `web` dan `exam`. Kunci cache memuat stempel lapisan dari database, dan pemulihan memutar stempel itu mundur. Perintah ini hanya menghapus isi `redis-cache`, tidak menyentuh antrean atau sesi.

## Deploy

Deploy dijalankan **manual oleh pemilik di server** (D-483). CI hanya membangun image, memindainya, dan menaruhnya di GHCR (`ghcr.io/arumiforge/sigrak:<12 karakter commit>`); tidak ada token CI yang masuk ke server.

```bash
sudo /opt/apps/sigrak/src/deploy/server/deploy.sh staging <tag>     # di VPS staging, lebih dulu
sudo /opt/apps/sigrak/src/deploy/server/deploy.sh production <tag>  # di sigrak-1: image yang sama yang sudah jalan di staging
sudo /opt/apps/sigrak/src/deploy/server/deploy.sh production --rollback
```

Selama VPS staging belum ada dan produksi belum punya pengguna, image boleh langsung ke produksi (D-692).

Setiap merge ke `main` membangun image, memindainya dengan Trivy, lalu menaruhnya di GHCR; ringkasan run *Image* di tab Actions menampilkan tag 12 karakter dan dua perintah deploy. Rilis CalVer: Actions → *Release* → *Run workflow* (centang *dry run* untuk melihat versi dan catatannya dulu); image rilis juga diberi tag versi, tetapi `deploy.sh` tetap memakai tag 12 karakter.

Dengan perintah singkat di akun admin ([terminal-zsh-neovim.md](terminal-zsh-neovim.md#perintah-singkat)), ketiga perintah di atas menjadi `deploy staging <tag>`, `deploy production <tag>`, dan `deploy production --rollback`. `latest-tag` mengambil perubahan repo di `/opt/apps/sigrak/src`, lalu menampilkan tag commit `main` terbaru. Deploy sebuah tag hanya setelah run *Image* untuk commit itu hijau; sebelum itu image-nya belum ada di GHCR.

Sebelum deploy pertama: `sudo git -C /opt/apps/sigrak/src fetch` harus berhasil (deploy key baca-saja), `sudo docker login ghcr.io` sudah dilakukan, dan `stack.env` sudah lengkap, termasuk blok `BACKUP_*` (compose menolak jalan tanpa itu). Segera setelah deploy pertama, jalankan `backup-setup.sh` ([backup-dan-pemulihan.md](backup-dan-pemulihan.md) bagian "Pemasangan pertama"): sampai *stanza* pgBackRest dibuat, WAL menunggu di `pg_wal` dan `check-app` menandainya.

Langkah `deploy.sh <env> <tag>`:

1. Mengambil folder `deploy/` dari commit `<tag>` ke `releases/<tag>/`, memeriksa konfigurasi compose, lalu menyalinnya ke `deploy/` (dikembalikan bila deploy gagal).
2. Menarik image bila belum ada.
3. **Backup**: menjalankan `deploy/server/backup-pre-deploy.sh <env>` dari rilis itu (R3-05), atau `DEPLOY_BACKUP_COMMAND`. Produksi menolak lanjut tanpa backup, kecuali dengan `--no-backup` setelah backup manual.
4. Membuat jaringan bersama dengan `sigrak-ops` (`deploy/ops/networks.sh`), membangun image `sigrak-postgres:18-pgbackrest` bila belum ada atau bila `deploy/backup/postgres` berubah, lalu menyalakan `postgres`, `pgbouncer`, `redis`, dan `redis-cache`. PostgreSQL dan PgBouncer hanya dimulai ulang bila file konfigurasi atau image-nya berubah (database berhenti beberapa detik). Lalu memastikan peran database.
5. `migrate`, lalu peran `curriculum`: data rujukan wilayah (`regions:import`: semua provinsi, kabupaten/kota, kecamatan, dan desa/kelurahan di Indonesia beserta kode pos, dari `docs/data/wilayah/` dan `docs/data/kodepos/`; dilewati bila datanya sama dengan impor terakhir), lalu `curriculum:import` dan `curriculum:publish-imported`. Semuanya aman diulang: versi yang sudah terbit dilewati, dan versi yang pernah dikembalikan di konsol tetap draf sampai disahkan lagi (D-482).
6. **Bergilir**: untuk `web` lalu `exam`, satu salinan baru dinyalakan dan ditunggu sampai sehat, nginx diberi 6 detik untuk menemukannya, baru satu salinan lama dihentikan (permintaan yang sedang berjalan diselesaikan). `/healthz` tetap menjawab.
7. `up -d --wait` untuk sisanya (worker, scheduler, nginx; nginx hanya dimulai ulang bila file-nya berubah), lalu menunggu `/healthz` lewat nginx di `127.0.0.1:<APP_PORT>`.
8. Menulis `APP_TAG` di `stack.env`, menyimpan tag lama di `previous-tag`, mencatat di `deploys.log`, lalu menghapus rilis dan image yang lebih tua dari rilis sebelumnya.

Aturan:

- **Migrasi harus cocok dengan rilis sebelumnya**, karena salinan web lama masih melayani selama migrasi berjalan: tambah dulu (kolom, tabel), hapus satu rilis kemudian. Migrasi yang tidak bisa begitu memakai halaman perbaikan nginx (R3-04) selama deploy.
- **Rollback** (`--rollback`) kembali ke `previous-tag` tanpa backup, migrasi, atau impor kurikulum. Migrasi tidak pernah di-rollback; bila skema harus mundur, pulihkan backup.
- Hanya satu deploy per lingkungan pada satu waktu (file kunci).
- Bila deploy berhenti di tengah, `stack.env` masih menyebut tag lama dan pesan `NEXT:` memberi perintah untuk kembali.

## Memakai semua core dengan Node.js

Satu proses Node.js menjalankan JavaScript di satu core. SIGRAK memakai banyak core dengan menjalankan **beberapa proses, satu per kontainer**, yang jumlahnya diatur lewat `deploy.replicas`. Tidak memakai PM2 atau mode cluster di dalam kontainer: Docker sudah mengurus restart, healthcheck, batas, dan log tiap proses; satu salinan yang macet tidak menjatuhkan yang lain; dan salinan bisa diganti satu per satu.

Pembagian di bawah ini tetap dipakai di `sigrak-1` dengan 8 vCPU (D-496); staging punya VPS sendiri (D-497), jadi seluruh core untuk produksi dan pemantauan. Jumlah salinan diperiksa lagi dengan uji beban di VPS sungguhan (R3-10).

Pembagian CPU mengikuti satu prinsip (D-674): yang ditunggu pengguna dilayani lebih dulu, sedangkan pekerjaan di latar belakang boleh lebih lama, asal selesai.

- **Layanan yang melayani pengguna** (nginx, `web`, `exam`, PostgreSQL, PgBouncer, `redis`, `redis-cache`) tidak punya batas CPU, jadi core yang menganggur tidak pernah dibiarkan diam selagi pengguna menunggu. Saat semua core sibuk, setiap kontainernya mendapat bobot CPU sekitar empat kali kontainer tanpa pengaturan (`cpu_shares: 5793`, `cpu.weight` sekitar 400).
- **Pekerjaan latar belakang** (`worker-ai`, `worker-exports`, `worker-default`, `scheduler`) tetap punya batas CPU dan mendapat bobot sekitar dua kali kontainer tanpa pengaturan (`cpu.weight` sekitar 200). Jadi worker mengalah kepada pengguna, tetapi tetap lebih dulu daripada aplikasi lain dan `sigrak-ops`.
- **Penjaga dari serangan**: CrowdSec mendapat bobot yang sama dengan layanan pengguna (`cpu_shares: 5793`) dan tetap dibatasi 1 core. Di host, `cloudflared` dan `sigrak-crowdsec-cloudflare-sync.service`, yang menyalin blokir CrowdSec ke Cloudflare ([server-setup-flow.md](server-setup-flow.md)), sama-sama mendapat `CPUWeight=400`. Bobot itu tertulis di unit masing-masing. Unit `sigrak-crowdsec-cloudflare-sync.service` dipasang `deploy/server/sigrak-setup.sh`, hanya di produksi. Dengan begitu, blokir tetap berjalan saat server dibanjiri permintaan.

Bobot hanya berpengaruh saat semua core sibuk, dan berlaku per kontainer. Batas CPU adalah plafon, bukan jatah tetap, jadi jumlahnya boleh melebihi 8. Cara memeriksa bobot dan batas di server: [aplikasi-lain.md](aplikasi-lain.md#cpu-sigrak-didahulukan).

| Bagian | Salinan | Batas CPU per salinan | Alasan |
|---|---|---|---|
| `web` | 4 | tidak ada | sekitar satu core per salinan; nginx membagi permintaan bergiliran |
| `exam` | 1, naik ke 2–3 saat musim TKA | tidak ada | add-on, tidak selalu aktif |
| `worker-ai` | 2 | 1 core | lebih banyak menunggu penyedia AI, jadi satu proses memproses banyak tugas sekaligus (concurrency 50); dua proses supaya restart tidak menghentikan semua tugas AI (D-467) |
| `worker-exports` | 2 | 2 core | PDF dan Excel berat di CPU: 1–2 tugas per salinan; Typst CLI berjalan sebagai proses tersendiri |
| `worker-default`, `scheduler` | 1 + 1 | 1 core, 0,5 core | ringan |
| PostgreSQL | — | tidak ada | memakai banyak core sendiri; pekerja query paralel disetel untuk sekitar 4 core |
| nginx, Redis | — | tidak ada | nginx `worker_processes auto`; kedua Redis ringan |

Staging lebih kecil (`compose.staging.yaml`: web 2 salinan × 1 core, worker 0,5–1 core, scheduler 0,25 core, PostgreSQL 4 core dan 1,5 GB), disetel untuk VPS staging 8 vCPU / 8 GB ([Memori](#staging-di-vps-sendiri)). Di staging semua layanan punya batas CPU dan memakai bobot CPU bawaan, karena VPS staging tidak dipakai aplikasi lain. Batas boleh dinaikkan di `stack.env` staging untuk uji yang mendekati produksi.

Syarat supaya banyak salinan berjalan benar:

1. **Tanpa state di memori proses**: sesi dan batas percobaan login disimpan di `redis`, cache di `redis-cache`, jadi salinan mana pun bisa melayani permintaan apa pun. Cache kecil di memori proses hanya boleh untuk nilai yang kuncinya sudah memuat versi datanya (misalnya stempel lapisan), sehingga tidak pernah basi.
2. **SSE lintas salinan**: Transmit memakai jalur Redis, sehingga pesan dari worker sampai ke pengguna di salinan web mana pun ia terhubung.
3. **Pekerjaan berat tidak pernah di web**: PDF, ekspor, dan AI selalu lewat BullMQ ke worker.
4. **Satu scheduler**: tepat satu salinan, supaya tugas terjadwal tidak jalan dobel.
5. **Pengaturan Node per kontainer**: `--max-old-space-size` disesuaikan dengan batas memori kontainer; `UV_THREADPOOL_SIZE` dinaikkan untuk hashing password dan baca-tulis file.
6. **Deploy bergilir**: salinan diganti satu per satu.

## Memori di `sigrak-1` (24 GB)

Batas memori disetel untuk `sigrak-1` (8 core, 24 GB, D-496) di RS-39 (D-508). Kernel melihat sekitar 23 GiB. Jumlah batas produksi, `sigrak-ops`, dan CrowdSec dijaga paling banyak 21 GiB; sisanya untuk sistem, Docker, dan cache disk.

| Layanan | Salinan | Batas | Cadangan | Heap Node | Jumlah batas |
|---|---|---|---|---|---|
| PostgreSQL | 1 | 6 GB | 2 GB | — | 6 GB |
| `web` | 4 | 640 MB | 256 MB | 448 MB | 2,5 GB |
| `worker-exports` (Typst di dalamnya) | 2 | 1 GB | 256 MB | 384 MB | 2 GB |
| `redis` (`maxmemory` 1280 MB) | 1 | 2 GB | 512 MB | — | 2 GB |
| `redis-cache` (`maxmemory` 768 MB) | 1 | 1 GB | 128 MB | — | 1 GB |
| `worker-ai` | 2 | 512 MB | 192 MB | 320 MB | 1 GB |
| `exam` | 1 | 512 MB | 192 MB | 320 MB | 512 MB |
| `worker-default` | 1 | 512 MB | 192 MB | 320 MB | 512 MB |
| `scheduler` | 1 | 320 MB | 128 MB | 224 MB | 320 MB |
| nginx | 1 | 256 MB | 64 MB | — | 256 MB |
| PgBouncer | 1 | 128 MB | 32 MB | — | 128 MB |
| **Produksi** | | | **5,1 GiB** | | **16,2 GiB** |
| `sigrak-ops`: GlitchTip (3 layanan) 1,7 GB, Netdata 512 MB, Uptime Kuma, PgHero, Backrest masing-masing 384 MB, Portainer 256 MB, docker-proxy dan `glitchtip-ingest` masing-masing 64 MB | | | — | | 3,6 GiB |
| CrowdSec | 1 | 512 MB | — | — | 0,5 GiB |
| **Jumlah di `sigrak-1`** | | | | | **20,3 GiB** |
| Sistem, Docker, `cloudflared`, cache disk | | | | | sisanya, sekitar 2,7 GiB |

Cara membaca tabel:

- **Batas** adalah plafon. Kontainer yang melewatinya dihentikan kernel (OOM) lalu dinyalakan lagi oleh Docker. Pemakaian biasa jauh di bawahnya: pada uji R0, heap `web` paling banyak 133 MB dan RSS 363 MB; worker heap 68 MB dan RSS 193 MB ([r0-gate.md](../drafts/r0-gate.md) §6).
- **Cadangan** (*reservation*) adalah memori yang dijaga untuk layanan itu saat RAM server menipis. `sigrak-ops` sengaja tanpa cadangan, jadi kernel mengambil memori dari pemantauan lebih dulu, bukan dari aplikasi.
- **PostgreSQL**: cache disk file database ikut dihitung dalam batas kontainer, jadi `production.conf` disetel untuk 6 GB, bukan untuk seluruh RAM server. Bila `POSTGRES_MEMORY` diubah, ubah juga `production.conf` (pgtune, "Web application", 4 core, 100 koneksi). PgBouncer tidak berubah: paling banyak 60 koneksi ke PostgreSQL (`max_db_connections`), sisanya dari 100 untuk migrasi, pemantauan, backup, dan superuser.
- **Heap Node** (`--max-old-space-size`) sekitar 70 % dari batas, supaya ada ruang untuk memori di luar heap.
- **`redis`**: batas = `maxmemory` ditambah ruang untuk menulis ulang AOF di belakang layar.
- Semua angka bisa diubah per server di `stack.env`: `<LAYANAN>_MEMORY`, `<LAYANAN>_MEMORY_RESERVATION`, `<LAYANAN>_HEAP_MB`, `<LAYANAN>_REPLICAS`, `REDIS_MAXMEMORY`, `REDIS_CACHE_MAXMEMORY` (contoh di `deploy/stack.env.example`). Sebelum mengubah, periksa jumlahnya di laptop dengan `bash deploy/test/rehearsal.sh budget` (tanpa menyalakan kontainer).
- Angka ini disetel ulang setelah uji beban R3-10 dan beberapa minggu data Netdata. Pemakaian nyata per kontainer: `docker stats --no-stream`.

### Staging di VPS sendiri

`compose.staging.yaml` disetel untuk VPS staging 8 vCPU / 8 GB: jumlah batasnya sekitar 5,3 GiB (PostgreSQL 1,5 GB dengan `staging.conf`, `web` 2 × 576 MB, worker ekspor 512 MB, `exam` dan worker lain masing-masing 384 MB, scheduler 256 MB, `redis` 384 MB, `redis-cache` 192 MB, nginx 128 MB, PgBouncer 64 MB) dan cadangannya sekitar 1,4 GiB. VPS staging tidak menjalankan `sigrak-ops` (D-508), jadi sisanya untuk sistem dan cache disk.

Bila VPS staging lebih kecil (misalnya 4 GB), turunkan di `stack.env` staging, misalnya `WEB_REPLICAS=1`, `POSTGRES_MEMORY=1G`, `POSTGRES_MEMORY_RESERVATION=384M`, lalu deploy ulang. Cadangan harus selalu lebih kecil dari batasnya; `rehearsal.sh budget` memeriksanya.
