# Pemulihan darurat: pindah ke VPS cadangan

Panduan ini dipakai saat VPS produksi `sigrak-1` hilang: mesin mati dan tidak kembali dalam batas waktu di [runbook-insiden.md](runbook-insiden.md) bagian "VPS mati", disknya rusak, atau server dibobol dan harus dibangun ulang dari backup. Hasil akhirnya: SIGRAK berjalan di VPS lain (`sigrak-2`), hanya dari backup luar server dan isi password manager.

Target (D-405): data yang hilang paling banyak **5 menit** (RPO), layanan kembali paling lama **1 jam** (RTO). Alat backup dan cara kerjanya dijelaskan di [backup-dan-pemulihan.md](backup-dan-pemulihan.md); panduan ini hanya urutan kerja saat darurat.

Tidak ada alamat IP, kunci, atau password di sini. Semua rahasia ada di password manager.

## Hasil latihan

Diuji pada tumpukan lengkap di Docker lokal (R3-09, `deploy/test/rehearsal.sh`): produksi dengan image aplikasi asli, nginx, PgBouncer, kedua Redis, backup pgBackRest dan restic ke MinIO (pengganti IDCloudHost), proyek ops, dan CrowdSec. Data diisi 302 sekolah dan 323 pengguna, lalu sebuah penulis terus menambah baris setiap 0,2 detik. Server A kemudian "hilang": semua kontainer dimatikan paksa, volume dan seluruh `/opt/apps` dihapus. Server B dibangun ulang hanya dari bucket backup dan salinan `stack.env` di password manager.

| Ukuran | Hasil | Target |
| --- | --- | --- |
| Data hilang (RPO) | 35 detik (151 baris terakhir dari 646); percobaan sebelumnya 41 detik | ≤ 5 menit |
| `restore-from-backup.sh` dari mulai sampai aplikasi menjawab di nginx | 40 detik: mengambil konfigurasi dan menyiapkan 1 detik, mengunduh backup 3 detik, memutar WAL 3 detik, `deploy.sh` 33 detik | — |
| Server A hilang sampai `/healthz` server B menjawab (tanpa menyiapkan VPS dan tunnel) | 46 detik | ≤ 1 jam |
| Latihan pemulihan bulanan (`restore-drill.sh`) | 4 detik (pemulihan 2 detik) | — |

Angka lokal ini kecil karena databasenya kecil (puluhan MB) dan MinIO ada di mesin yang sama. Di server sungguhan waktu terbesar adalah **menyiapkan VPS** (bila `sigrak-2` belum disiapkan sebelumnya) dan **mengunduh backup** dari IDCloudHost: kira-kira ukuran backup dibagi kecepatan unduh VPS, ditambah memutar WAL sejak backup terakhir. Catat angka sebenarnya dari latihan bulanan (`backups/state/restore-drill.json`) dan latihan tiga bulanan di bawah.

Data paling lama hilang sekitar satu menit, karena PostgreSQL menutup dan mengirim berkas WAL paling lambat setiap 60 detik (`archive_timeout`). Yang tidak ikut kembali, dan memang tidak dibackup: sesi login (pengguna masuk lagi), antrean yang sedang berjalan di Redis (pembuatan AI yang sedang berjalan gagal dan bisa diulang guru), dan cache.

## Yang harus siap sebelum ada insiden

Tanpa ini pemulihan tidak bisa berjalan. Periksa setiap tiga bulan bersama latihan.

- [ ] **`stack.env` produksi lengkap di password manager**, sama persis dengan yang di server: `APP_KEY`, semua password database dan Redis, blok `BACKUP_*` (termasuk `BACKUP_PG_CIPHER_PASS` dan `BACKUP_RESTIC_PASSWORD`; tanpa keduanya backup tidak bisa dibuka), kunci `STORAGE_*`. Perbarui salinannya setiap kali `stack.env` diubah.
- [ ] **Tag image yang terakhir jalan di produksi**: dicatat di password manager setelah setiap deploy produksi. Cadangannya: `deploys.log` di snapshot restic (langkah 3), atau ringkasan run *Image* terakhir di GitHub Actions.
- [ ] Token GHCR baca-saja untuk `sudo docker login ghcr.io` dan deploy key baca-saja repo (`github-sigrak`).
- [ ] Akses ke panel IDCloudHost, dasbor Cloudflare (tunnel dan Access), dan panel penyedia VPS.
- [ ] VPS cadangan: idealnya `sigrak-2` sudah disiapkan dengan alur [server-setup-flow.md](server-setup-flow.md) sampai `sigrak-setup.sh` dan tunnel-nya sendiri, tanpa menjalankan SIGRAK. Selama `sigrak-2` belum ada (D-485), siapkan nomor paket VPS dengan spesifikasi yang sama supaya bisa dibeli saat itu juga.

## Urutan kerja

Kerjakan di dalam tmux ([terminal-safety.md](terminal-safety.md)). Catat jam setiap langkah di catatan insiden.

### 1. Putuskan pindah dan umumkan

Ikuti [runbook-insiden.md](runbook-insiden.md) bagian "VPS mati" sampai batas waktunya lewat. Tulis di halaman status bahwa layanan sedang dipindahkan ([halaman-status.md](halaman-status.md)). Sejak keputusan ini, VPS lama **tidak boleh menjalankan SIGRAK lagi** (lihat langkah 9).

### 2. Siapkan VPS cadangan

Lewati bila `sigrak-2` sudah disiapkan. Bila belum, ikuti [server-setup-flow.md](server-setup-flow.md): `check.sh`, `setup.sh` (lapisan A, `deploy/server/base/`) dengan label `sigrak-2`, tunnel `sigrak-2`, checkout repo di `/opt/apps/sigrak/src`, lalu `sigrak-setup.sh`. Hostname produksi **belum** dipindah.

Lalu ganti `stack.env` produksi buatan `sigrak-setup.sh` dengan salinan dari password manager (rahasianya harus sama dengan server lama, kalau tidak backup tidak terbaca dan nilai terenkripsi di panel admin rusak):

```bash
sudo install -m 600 /dev/null /opt/apps/sigrak/production/stack.env
sudoedit /opt/apps/sigrak/production/stack.env      # paste the password manager copy
sudo grep -c '^BACKUP_PG_CIPHER_PASS=.\+' /opt/apps/sigrak/production/stack.env   # expect 1
sudo docker login ghcr.io                            # read-only token from the password manager
sudo git -C /opt/apps/sigrak/src fetch
```

Bila `APP_PORT` di `/opt/apps/PORTS` server ini bukan 8199, samakan `APP_PORT` di `stack.env`.

### 3. Tentukan tag image

Pakai tag dari password manager. Bila tidak ada, ambil dari `deploys.log` di snapshot restic server lama (baris terakhir, kolom kedua):

```bash
sudo -i
f=/opt/apps/sigrak/production/stack.env
v() { sed -n "s/^$1=//p" "$f" | tail -n 1; }
docker run --rm -e RESTIC_PASSWORD="$(v BACKUP_RESTIC_PASSWORD)" \
  -e AWS_ACCESS_KEY_ID="$(v BACKUP_S3_KEY)" -e AWS_SECRET_ACCESS_KEY="$(v BACKUP_S3_KEY_SECRET)" \
  restic/restic:0.20.0 --no-cache --no-lock \
  -r "s3:https://$(v BACKUP_S3_ENDPOINT)/$(v BACKUP_S3_BUCKET)/$(v BACKUP_S3_PREFIX)/restic" \
  dump latest /host/opt/apps/sigrak/production/deploys.log | tail -n 3
exit
```

### 4. Pulihkan database dan nyalakan aplikasi

Satu perintah, dari backup **luar server** (`repo2`) ke volume PostgreSQL yang masih kosong:

```bash
sudo /opt/apps/sigrak/src/deploy/server/restore-from-backup.sh production <tag>
```

Skrip ini:

1. mengambil folder `deploy/` dari commit `<tag>` ke `/opt/apps/sigrak/production/deploy`, seperti `deploy.sh`;
2. membuat jaringan bersama, membangun image PostgreSQL dengan pgBackRest, dan folder backup; menolak jalan bila volume PostgreSQL sudah berisi database atau PostgreSQL sudah berjalan;
3. memulihkan backup terbaru dari IDCloudHost, lalu menyalakan PostgreSQL sendirian dan menunggu sampai semua WAL di arsip diputar dan server dipromosikan;
4. membuat *stanza* di repositori lokal yang baru, supaya WAL langsung terkirim lagi;
5. menjalankan `deploy.sh production <tag> --no-backup`: peran database, migrasi (biasanya tidak ada), impor kurikulum, aplikasi, nginx, dan `/healthz` lewat nginx.

Setiap langkah mencetak `[ok] … (N s)`; baris terakhir `Restored sigrak-production in N s.` Bila berhenti dengan `[!!]`, baca baris `NEXT:` di bawahnya. Pulihkan ke waktu tertentu (misalnya sebelum pembobolan) dengan `--target "2026-12-01 03:40:00+00"` (UTC).

### 5. Periksa

```bash
sudo /opt/apps/sigrak/check-app
PORT=$(awk '$2=="sigrak-production"{print $1}' /opt/apps/PORTS)
curl -s -H 'Host: app.sigrak.com' "http://127.0.0.1:$PORT/healthz"
```

`check-app` harus menulis `[ok]` untuk kontainer, WAL, dan migrasi. Backup dan latihan pemulihan masih `[--]` sampai langkah 7.

### 6. Pindahkan hostname

Di dasbor Cloudflare → **Networks → Tunnels**: hapus hostname produksi (`sigrak.com`, `app.`, `ujian.`, `admin.`) dari tunnel `sigrak-1`, lalu tambahkan di tunnel `sigrak-2` dengan port yang sama dari `/opt/apps/PORTS` ([cloudflare-access.md](cloudflare-access.md) bagian 2 dan 8). DNS mengikuti tunnel, jadi tidak ada yang diubah di DNS. Buka `https://app.sigrak.com` dari HP dengan data seluler dan masuk.

Sejak langkah ini layanan kembali untuk sekolah. Perbarui halaman status.

### 7. Backup lagi

```bash
sudo /opt/apps/sigrak/production/deploy/server/backup-setup.sh production
sudo /opt/apps/sigrak/production/deploy/server/backup-db.sh production full
sudo /opt/apps/sigrak/production/deploy/server/backup-files.sh production
```

Backup penuh baru dibuat di *timeline* baru hasil pemulihan. Setelah itu `check-app` menulis `[ok]` untuk backup.

### 8. Sisanya, setelah sekolah bisa bekerja

- **Proyek ops** (GlitchTip, Uptime Kuma, Netdata, Portainer, PgHero, Backrest): pasang seperti [pemantauan.md](pemantauan.md) dan pindahkan hostname ops ke tunnel `sigrak-2`. GlitchTip mulai kosong; riwayat error lama tidak dibackup.
- **CrowdSec**: sudah dinyalakan `sigrak-setup.sh`; isi `/opt/apps/sigrak/crowdsec/stack.env` dari password manager supaya blokir sampai ke Cloudflare lagi.
- **Staging**: tidak dipulihkan saat darurat. Pasang lagi nanti dengan deploy biasa; datanya boleh mulai kosong.
- **Better Stack**: heartbeat backup kembali hijau setelah timer pertama berjalan.
- Catat di password manager bahwa produksi sekarang di `sigrak-2`.

### 9. VPS lama

Bila `sigrak-1` hidup lagi, SIGRAK di sana **tidak boleh** berjalan bersamaan: PostgreSQL lama akan mengirim WAL ke repositori yang sama dan timer backup-nya ikut berjalan. Segera setelah bisa masuk:

```bash
sudo docker compose -p sigrak-production -f /opt/apps/sigrak/production/deploy/compose.yaml \
  --env-file /opt/apps/sigrak/production/stack.env stop
sudo systemctl disable --now 'sigrak-backup-db@production.timer' 'sigrak-backup-wal@production.timer' \
  'sigrak-backup-files@production.timer' 'sigrak-backup-copy@production.timer' 'sigrak-restore-drill@production.timer'
```

Lalu putuskan bersama pengembang: dibersihkan dan disiapkan sebagai VPS cadangan yang baru, atau dikembalikan ke penyedia. Bila server dibobol, jangan dihidupkan lagi; ikuti [runbook-insiden.md](runbook-insiden.md) bagian "Bila server diduga dibobol".

## Bila IDCloudHost tidak bisa dipakai

Bila bucket backup di IDCloudHost hilang atau tidak bisa dibuka, pulihkan dari salinan bulanan di Cloudflare R2 ([backup-dan-pemulihan.md](backup-dan-pemulihan.md) bagian "Salinan bulanan"). Data yang hilang bisa sampai satu bulan, jadi kerjakan bersama pengembang dan pemilik. Caranya: di `stack.env` server baru, isi sementara `BACKUP_S3_*` dengan nilai `BACKUP_COPY_S3_*` dan `BACKUP_S3_PREFIX=sigrak-production/<YYYY-MM>` (folder bulan terbaru), jalankan `restore-from-backup.sh` dengan `--no-deploy`, kembalikan `BACKUP_S3_*` ke penyimpanan backup yang benar (bucket R2 salinan bulanan terkunci dan tidak boleh ditulisi), lalu jalankan `deploy.sh production <tag> --no-backup` dan langkah 5 sampai 9.

## Latihan

Setiap tiga bulan ([jadwal-perawatan.md](jadwal-perawatan.md)), latih langkah 2 sampai 5 di `sigrak-2` **tanpa** memindahkan hostname. Saat latihan, produksi masih berjalan, jadi salinan latihan tidak boleh menulis ke repositori backup dan tidak boleh mengirim email:

```bash
sudoedit /opt/apps/sigrak/production/stack.env      # password manager copy, then MAIL_MAILER=json
sudo /opt/apps/sigrak/src/deploy/server/restore-from-backup.sh production <tag> --drill
curl -s -H 'Host: app.sigrak.com' "http://127.0.0.1:$(awk '$2=="sigrak-production"{print $1}' /opt/apps/PORTS)/healthz"
```

`--drill` memulihkan dengan `archive_mode=off` dan tidak membuat *stanza*, jadi tidak ada yang ditulis ke repositori backup. Catat lama setiap langkah di kartu "Ops", lalu hapus salinan latihan dengan perintah `NEXT:` yang dicetak skrip (`sudo docker compose … down -v`). Jangan jalankan `backup-setup.sh` atau timer backup di salinan latihan. Setelah latihan, hapus `stack.env` latihan itu, atau kosongkan lagi barisnya menjadi `MAIL_MAILER=` (jangan diisi `smtp`), supaya pemulihan sungguhan nanti mengirim email dengan isian konsol yang ikut pulih bersama database (D-431). `MAIL_MAILER=json` wajib selama latihan, karena salinan latihan juga membawa isian email konsol dan akan mengirim email bila baris itu kosong. Aturan ini berlaku setelah email `sigrak-1` dipindah ke konsol ([panduan-sigrak-1.md](panduan-sigrak-1.md), bagian "Memindahkan email ke konsol") dan tag yang dipakai sudah memuat RS-106. Sebelum itu, kembalikan baris `MAIL_*` dan `SMTP_*` (termasuk `MAIL_MAILER=smtp`) dari salinan `stack.env` di password manager, baik setelah latihan maupun saat pemulihan sungguhan.

Latihan lokal yang sama bisa dijalankan pengembang kapan saja: `bash deploy/test/rehearsal.sh up seed k6 ops check failover drill down` (Docker, MinIO, k6; lihat kepala skripnya).
