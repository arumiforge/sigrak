# Pemantauan: proyek `sigrak-ops`

Panduan ini menjelaskan alat pemantauan yang berjalan di VPS produksi: apa gunanya, cara menyalakannya pertama kali, ke mana peringatannya dikirim, dan cara merawatnya. Semua alat berjalan dalam satu proyek Docker Compose bernama `sigrak-ops`, terpisah dari aplikasi (D-403, D-415, D-425, D-426). Sejak staging pindah ke VPS sendiri (D-497), `sigrak-ops` berjalan di `sigrak-1` dan hanya memantau produksi. VPS staging tidak menjalankan `sigrak-ops` (D-508): kesehatannya dibaca dengan `check-app` di server itu, dan error staging dibaca dari log kontainer (`docker compose -p sigrak-staging logs`), bukan dari GlitchTip. Setiap VPS juga mencatat steal CPU, RAM, dan balloon setiap 5 menit untuk `check-app`, dan Netdata memberi peringatan steal CPU ([uji-kekuatan-server.md](uji-kekuatan-server.md) bagian 8).

File-nya ada di repo: `deploy/ops/compose.yaml`, contoh pengaturan `deploy/ops/stack.env.example`, dan baris port `deploy/ops/PORTS.example`. Semua panel hanya terbuka di `127.0.0.1` dan dibuka dari luar lewat Cloudflare Access "SIGRAK ops" ([cloudflare-access.md](cloudflare-access.md)).

## Apa saja yang berjalan

| Alat | Untuk apa | Alamat | Peringatan ke |
|---|---|---|---|
| GlitchTip | Error aplikasi (server dan browser), sudah dibersihkan dari data pribadi | `glitchtip.sigrak.com` (port 8197) | Slack |
| Uptime Kuma | Pemeriksaan internal: kontainer hidup, nginx menjawab, layanan ops hidup | `uptime.sigrak.com` (8196) | Slack |
| Netdata | Grafik CPU, RAM, disk, kontainer, nginx, PostgreSQL, Redis secara langsung | `netdata.sigrak.com` (8195) | Slack |
| Portainer CE | Melihat kontainer, restart, membaca log (bukan untuk deploy) | `portainer.sigrak.com` (8194) | — |
| PgHero | Query paling lambat dan saran indeks | `pghero.sigrak.com` (8193) | — |
| Backrest | Melihat dan memulihkan backup restic | `backrest.sigrak.com` (8192) | — |

Better Stack (di luar VPS) memeriksa situs dari luar, menjalankan halaman status, dan menerima heartbeat backup; peringatannya ke Slack ([halaman-status.md](halaman-status.md)). Bila Better Stack berbunyi tetapi Uptime Kuma dan Netdata diam, kemungkinan besar VPS atau tunnel-nya yang mati ([runbook-insiden.md](runbook-insiden.md)).

Pemakaian sumber daya: semua alat ini memakai sekitar 1–1,5 GB RAM dalam keadaan biasa (GlitchTip sendiri sekitar 500 MB), dengan batas atas sekitar 3,6 GiB, tanpa cadangan memori ([compose-and-processes.md](compose-and-processes.md#memori-di-sigrak-1-24-gb)). Netdata menyimpan data paling banyak sekitar 1,4 GB di disk.

## 1. Menyalakan pertama kali

Jalankan di server sebagai pengguna admin yang boleh memakai `sudo`, di dalam tmux ([terminal-safety.md](terminal-safety.md)). Folder `/opt/apps/sigrak/ops/` hanya bisa dibaca root, jadi setiap perintah yang membaca berkas di sana memakai `sudo`:

```bash
tmux new -s ops-setup
sudo bash /opt/apps/sigrak/src/deploy/ops/networks.sh
sudo install -d -m 700 /opt/apps/sigrak/ops
sudo install -m 600 /opt/apps/sigrak/src/deploy/ops/stack.env.example /opt/apps/sigrak/ops/stack.env
sudoedit /opt/apps/sigrak/ops/stack.env
```

`networks.sh` membuat dua jaringan bersama: `sigrak-ops-ingest` (aplikasi mengirim error ke GlitchTip) dan `sigrak-ops-probe` (Netdata, PgHero, dan Uptime Kuma memeriksa nginx, PostgreSQL, dan Redis). Keduanya `internal`: tidak ada yang bisa keluar ke internet lewat jaringan ini. Layanan ops keluar lewat jaringannya sendiri (`ops`), jadi peringatan ke Slack tetap terkirim. Aman dijalankan berulang kali.

Isi `stack.env`. Nilai acak dibuat dengan `openssl rand -hex 24`; jangan tampilkan di layar orang lain dan simpan salinannya di password manager:

- `GLITCHTIP_SECRET_KEY`, `GLITCHTIP_DB_PASSWORD`: nilai acak baru.
- `MONITOR_DB_PASSWORD`: salin dari `stack.env` produksi (dibuat `sigrak-setup.sh`; PostgreSQL membuat login `sigrak_monitor` dengan nilai itu di setiap deploy). Staging tidak dipantau dari sini, jadi nilai di `stack.env` staging boleh berbeda.
- `PRODUCTION_REDIS_PASSWORD`, `PRODUCTION_REDIS_CACHE_PASSWORD`: salin dari `stack.env` produksi.
- `NETDATA_SLACK_WEBHOOK_URL`, `UPTIME_KUMA_SLACK_WEBHOOK_URL`, `GLITCHTIP_SLACK_WEBHOOK_URL`: dari bagian 3.
- `OPS_SERVER_LABEL`: label server (`sigrak-1` untuk produksi, `sigrak-2` untuk cadangan).

Tambahkan baris dari `deploy/ops/PORTS.example` ke `/opt/apps/PORTS`, lalu nyalakan:

```bash
sudo docker compose -p sigrak-ops -f /opt/apps/sigrak/src/deploy/ops/compose.yaml \
  -f /opt/apps/sigrak/src/deploy/backup/backrest/compose.backrest.yaml \
  --env-file /opt/apps/sigrak/ops/stack.env up -d --wait
sudo docker compose -p sigrak-ops -f /opt/apps/sigrak/src/deploy/ops/compose.yaml \
  -f /opt/apps/sigrak/src/deploy/backup/backrest/compose.backrest.yaml \
  --env-file /opt/apps/sigrak/ops/stack.env ps
```

Semua layanan harus `healthy`, kecuali `glitchtip-migrate` yang selesai dengan `Exited (0)`. Backrest baru dinyalakan setelah konfigurasi backup ada ([backup-dan-pemulihan.md](backup-dan-pemulihan.md)), dengan tambahan `--profile backup`.

`sigrak-ops` selalu dijalankan dengan `compose.backrest.yaml` setelah `compose.yaml`, juga sebelum Backrest dinyalakan. Berkas itu memberi Backrest folder repositori backup produksi. Bila berkas itu lupa saat Backrest ikut dijalankan, Backrest dibuat ulang tanpa folder itu dan tidak bisa membuka backup lokal.

Terakhir, tambahkan hostname panel di tunnel dan pastikan aplikasi Access "SIGRAK ops" sudah ada **sebelumnya** ([cloudflare-access.md](cloudflare-access.md) bagian 2 dan 3).

### Perintah `ops`

Supaya perintah tidak panjang, pakai perintah singkat `ops` di `~/.zshrc`. Shell akun admin adalah zsh ([terminal-zsh-neovim.md](terminal-zsh-neovim.md)). Di server yang dipasang dengan `sigrak-setup.sh` versi terbaru, `ops` sudah ada di `~/.zshrc`; periksa dengan `type ops`. Bila jawabannya `ops is an alias for …` (alias lama) atau `ops not found`, tambahkan dari prompt zsh, bukan dengan menempelkannya ke nvim:

```bash
sed -i '/^alias ops=/d' ~/.zshrc
unalias ops 2>/dev/null
cat >> ~/.zshrc <<'EOF'
ops() {
  sudo bash -c 'o=/opt/apps/sigrak/ops d=/opt/apps/sigrak/src/deploy
    f=(-f $d/ops/compose.yaml -f $d/backup/backrest/compose.backrest.yaml)
    [[ -e $o/compose.apps.yaml ]] && f+=(-f $o/compose.apps.yaml)
    [[ -e $o/backrest/config.json ]] && f+=(--profile backup)
    exec docker compose -p sigrak-ops "${f[@]}" --env-file $o/stack.env "$@"' _ "$@"
}
EOF
source ~/.zshrc
type ops
```

`type ops` harus menjawab `ops is a shell function from /home/<akun Anda>/.zshrc`. Baris `sed` menghapus alias `ops` lama dari `~/.zshrc`, dan `unalias` menghapusnya dari terminal yang sedang terbuka. Alias lama harus hilang lebih dulu, karena zsh menolak membuat fungsi dengan nama alias yang masih ada. Jalankan `cat` sekali saja; bila `ops` sudah berupa fungsi, jangan tambahkan lagi.

`ops` selalu menjalankan `sigrak-ops` dengan `compose.yaml` dan `compose.backrest.yaml`. Perintah ini juga menambahkan sendiri:

- `/opt/apps/sigrak/ops/compose.apps.yaml`, bila berkas itu ada (aplikasi lain mengirim error ke GlitchTip, [aplikasi-lain.md](aplikasi-lain.md));
- `--profile backup`, bila konfigurasi Backrest `/opt/apps/sigrak/ops/backrest/config.json` sudah ada (bagian 8). Dengan begitu, Backrest ikut diperbarui dan dijalankan ulang bersama layanan lain.

Setelah itu cukup `ops ps`, `ops logs --tail=100 glitchtip-web`, `ops restart netdata`. `ops` sudah membawa `sudo`, jadi `sudo` tidak perlu ditulis lagi di depannya. `ops` hanya untuk server produksi: VPS staging tidak menjalankan `sigrak-ops`.

Bila menjalankan perintah panjang di atas setelah `compose.apps.yaml` ada, tambahkan `-f /opt/apps/sigrak/ops/compose.apps.yaml` setelah `compose.backrest.yaml`. Setelah Backrest menyala, tambahkan juga `--profile backup`. Aplikasi lain di server ini, termasuk GlitchTip, Uptime Kuma, dan Netdata untuknya: [aplikasi-lain.md](aplikasi-lain.md).

### Yang dibutuhkan dari proyek aplikasi

Proyek produksi bergabung ke dua jaringan tadi dan mengisi beberapa nilai di `stack.env`-nya (rincian untuk pengembang: `deploy/ops/app-compose.snippet.yaml`):

- `SENTRY_DSN` dan `SENTRY_BROWSER_DSN`: DSN dari GlitchTip (bagian 2), dengan nama host diganti `glitchtip:8000`.
- `MONITOR_DB_PASSWORD`: sama dengan nilai di `stack.env` ops. Peran baca-saja `sigrak_monitor` dibuat dengan `deploy/ops/postgres/monitor-role.sql`.
- PostgreSQL memuat `pg_stat_statements`, dan nginx punya halaman status internal untuk Netdata.

## 2. GlitchTip

GlitchTip menampung error dari aplikasi (D-403). Sebelum dikirim, aplikasi membuang data pribadi: nama, NISN, NIK, email, nomor HP, alamat IP, cookie, token, dan isi formulir. Yang tersisa hanya data teknis (jenis error, baris kode, halaman, versi aplikasi) dan nomor akun, bukan nama orangnya. Error dari browser dikirim lewat aplikasi sendiri (`/galat`) dan dibersihkan lagi di server, karena GlitchTip ada di belakang Access dan tidak bisa dijangkau langsung oleh browser guru.

Langkah pertama kali:

1. Buat akun pemilik dari terminal (pendaftaran lewat web dimatikan):

   ```bash
   ops exec glitchtip-web ./manage.py createsuperuser
   ```

2. Buka `https://glitchtip.sigrak.com` dan masuk. Pasang autentikasi dua faktor (TOTP) untuk akun ini di halaman **Profile**, dan simpan kode cadangannya di password manager. Lalu buat organisasi `SIGRAK`.
3. Buat dua proyek: `sigrak-server` (platform Node) dan `sigrak-browser` (platform JavaScript).
4. Di setiap proyek, **Settings → Client Keys (DSN)**: salin DSN-nya. Ganti bagian host dengan `glitchtip:8000` dan skema dengan `http`. Contoh bentuknya: `http://<kunci>@glitchtip:8000/1`. Tempel ke `stack.env` produksi sebagai `SENTRY_DSN` (proyek server) dan `SENTRY_BROWSER_DSN` (proyek browser), lalu jalankan ulang aplikasinya. Di `stack.env` staging keduanya dibiarkan kosong: staging tidak bisa menjangkau GlitchTip di `sigrak-1`.
5. **Settings → Alerts** di setiap proyek: buat aturan peringatan dengan penerima **General (slack-compatible) Webhook** berisi `GLITCHTIP_SLACK_WEBHOOK_URL`, webhook kanal GlitchTip di Slack (bagian 3, D-426).
6. Undang anggota lain bila perlu lewat **Organization → Members**. Mereka tetap harus lolos Access "SIGRAK ops" lebih dulu, dan setiap akun wajib memasang autentikasi dua faktor. Orang dari aplikasi lain tidak pernah diundang ke organisasi `SIGRAK` ([aplikasi-lain.md](aplikasi-lain.md) bagian 2).

Aplikasi memberi tahu lingkungan (`production` atau `staging`) dan versi CalVer (`2027.1.0`) di setiap error; bila nanti staging melapor ke sini lagi, error keduanya bisa dipisah dengan filter *environment*. Error disimpan 30 hari (`GLITCHTIP_RETENTION_DAYS`).

## 3. Peringatan ke Slack

Semua peringatan server masuk ke Slack (D-426). Setiap alat punya kanal dan *incoming webhook* sendiri, jadi peringatannya tidak bercampur, dan webhook yang bocor bisa diganti tanpa menyentuh alat lain. Webhook hanya butuh koneksi keluar saat ada peringatan.

| Alat | Kanal (saran) | Variabel di `stack.env` ops | Webhook dipasang di |
|---|---|---|---|
| Netdata | `#peringatan-netdata` | `NETDATA_SLACK_WEBHOOK_URL` | Dibaca Netdata dari `stack.env` |
| Uptime Kuma | `#peringatan-uptime` | `UPTIME_KUMA_SLACK_WEBHOOK_URL` | Ditempel sekali di Uptime Kuma (bagian 4) |
| GlitchTip | `#peringatan-glitchtip` | `GLITCHTIP_SLACK_WEBHOOK_URL` | Ditempel sekali di aturan peringatan GlitchTip (bagian 2) |
| Better Stack | Boleh punya kanal sendiri | — | Integrasi Slack di dasbor Better Stack ([halaman-status.md](halaman-status.md)) |

Nama kanal boleh diganti.

1. Di Slack, buat satu kanal untuk setiap alat.
2. Buat satu **Incoming Webhook** untuk setiap kanal dan salin alamatnya (diawali `https://hooks.slack.com/services/`). Kanal tujuan sudah melekat pada webhook, jadi alat tidak perlu diberi nama kanal.
3. Simpan setiap webhook di password manager dan di variabelnya di `stack.env`. Untuk Uptime Kuma dan GlitchTip, variabel itu hanya catatan: webhook-nya ditempel sekali di panel masing-masing.
4. Setelah `NETDATA_SLACK_WEBHOOK_URL` berubah: `ops up -d netdata` supaya Netdata membaca nilainya.

Bila satu webhook bocor, ganti hanya webhook itu: buat webhook baru untuk kanal yang sama, hapus yang lama, pasang yang baru di alatnya, lalu kirim notifikasi uji ([runbook-insiden.md](runbook-insiden.md), bagian kunci bocor).

## 4. Uptime Kuma

Hanya untuk pemeriksaan internal; halaman status untuk sekolah ada di Better Stack (D-426).

1. Buka `https://uptime.sigrak.com`, buat akun admin (hanya sekali, langsung setelah dinyalakan).
2. **Settings → Notifications → Setup Notification**: **Notification Type** **Slack**, isi **Webhook URL** dengan `UPTIME_KUMA_SLACK_WEBHOOK_URL` dari `stack.env`, centang **Default enabled** dan **Apply on all existing monitors**, lalu **Test**. Pesan uji harus muncul di kanal Uptime Kuma di Slack (`#peringatan-uptime`).
3. **Settings → Docker Hosts → Add**: nama `server`, tipe **TCP/HTTP**, alamat `tcp://docker-proxy:2375`. Ini jalur baca-saja ke Docker: Uptime Kuma hanya bisa melihat status kontainer.
4. Tambahkan monitor lewat **Add New Monitor**. Kolom Monitor di tabel adalah **Friendly Name**, kolom Tipe adalah **Monitor Type**, dan kolom Interval adalah **Heartbeat Interval**. Untuk HTTP(s) isi **URL**; untuk TCP Port isi **Hostname** dan **Port**; untuk Docker Container isi **Container Name / ID** dan **Docker Host**.

| Monitor | Tipe | Alamat atau isian | Interval |
|---|---|---|---|
| Produksi: nginx | HTTP(s) | `http://sigrak-production-nginx-1/healthz` | 60 detik |
| Produksi: ujian | HTTP(s) | `https://ujian.sigrak.com/healthz` | 60 detik |
| Produksi: PostgreSQL | TCP Port | `sigrak-production-postgres-1`, port `5432` | 60 detik |
| Produksi: PgBouncer | TCP Port | `sigrak-production-pgbouncer-1`, port `6432` | 60 detik |
| Produksi: Redis | TCP Port | `sigrak-production-redis-1`, port `6379` | 60 detik |
| Produksi: Redis cache | TCP Port | `sigrak-production-redis-cache-1`, port `6379` | 60 detik |
| Produksi: satu monitor untuk setiap replika pekerja dan penjadwal (bawaan: `worker-ai-1`, `worker-ai-2`, `worker-exports-1`, `worker-exports-2`, `worker-default-1`, `scheduler-1`) | Docker Container | Container Name / ID `sigrak-production-<layanan>-<n>`, Docker Host `server` | 60 detik |
| GlitchTip | HTTP(s) | `http://glitchtip-web:8000/_health/` | 300 detik |
| Netdata | HTTP(s) | `http://netdata:19999/api/v1/info` | 300 detik |
| GlitchTip ingest, hanya bila `OPS_APPS` dipakai | Docker Container | Container Name / ID `sigrak-ops-glitchtip-ingest-1`, Docker Host `server` | 300 detik |

**`web` tidak punya monitor per kontainer.** `Produksi: nginx` sudah memeriksanya: nginx meneruskan `/healthz` ke upstream `web`, jadi monitor itu merah bila tidak ada replika `web` yang menjawab. Monitor per kontainer tidak dipakai untuk `web` dan `exam` karena `deploy.sh` mengganti keduanya satu replika demi satu replika: replika baru dinyalakan dulu, baru replika lama dihapus. Akibatnya nomor kontainer bertambah setiap deploy (misalnya `web-33` sampai `web-36` dan `exam-9`). Monitor yang memakai nama kontainer akan merah setelah deploy berikutnya walaupun aplikasi sehat.

**`Produksi: ujian` memeriksa `exam`.** Di host `ujian.` nginx meneruskan `/healthz` ke upstream `exam`, dan permintaannya lewat Cloudflare dan tunnel, sama seperti peserta ujian. Jadi monitor ini juga merah bila tunnel ke situs ujian putus. Di luar musim TKA `EXAM_REPLICAS` boleh `0` (D-392). Saat itu nginx menjawab `502` untuk `ujian.`, jadi tekan **Pause** pada monitor ini selama `exam` dimatikan, lalu **Resume** saat `exam` dinyalakan lagi.

**Pekerja dan penjadwal tetap memakai monitor Docker Container.** Saat deploy, `up -d` membuat ulang kontainernya dengan nama yang sama, jadi monitornya tetap berlaku. Jumlah replika `worker-ai`, `worker-exports`, dan `worker-default` mengikuti `WORKER_AI_REPLICAS`, `WORKER_EXPORTS_REPLICAS`, dan `WORKER_DEFAULT_REPLICAS` di `stack.env` (bawaan 2, 2, dan 1). `scheduler` selalu satu. Lihat nama kontainer yang sebenarnya di server:

```bash
docker ps --format '{{.Names}}' | grep '^sigrak-production-' | sort
```

Bila jumlah replika di `stack.env` diubah, tambah atau hapus monitornya juga. Replika baru tanpa monitor tidak diawasi, dan monitor untuk replika yang sudah dihapus akan merah terus.

Di dalam jaringan nginx menjawab di port `80` (`/healthz` untuk host apa pun) dan halaman status Netdata di `8081` (`/nginx_status`, hanya dari jaringan privat Docker); PgBouncer di `6432`, PostgreSQL `5432`, Redis `6379`, sesuai `deploy/compose.yaml` dan `deploy/nginx/`. Semuanya diuji tersambung dari Uptime Kuma dan Netdata lewat `sigrak-ops-probe` pada latihan lokal R3-09. `redis-cache` juga menjawab di `6379` dan juga terhubung ke `sigrak-ops-probe`. `Produksi: ujian` keluar ke internet lewat jaringan `ops` milik Uptime Kuma. Satu monitor yang merah sebentar lalu hijau lagi tidak perlu ditindaklanjuti; yang merah terus ditangani lewat [runbook-insiden.md](runbook-insiden.md).

`glitchtip-ingest` meneruskan error aplikasi lain di server ini ke GlitchTip ([aplikasi-lain.md](aplikasi-lain.md) bagian 2). Monitornya baru ditambahkan saat aplikasi pertama masuk ke `OPS_APPS`. Bila kontainer itu mati, error aplikasi lain berhenti masuk tanpa tanda apa pun di GlitchTip.

## 5. Netdata

Netdata berjalan lokal saja: tidak pernah dihubungkan ke Netdata Cloud (tidak ada token klaim), statistik anonim dimatikan (`DO_NOT_TRACK=1`), dan data disimpan bertingkat dengan batas ukuran: per detik 7 hari, per menit 90 hari, per jam satu tahun, total sekitar 1,4 GB (`deploy/ops/netdata/netdata.conf`).

Yang dibaca Netdata:

- CPU, RAM, disk, jaringan, dan setiap kontainer (dengan nama kontainernya, lewat `docker-proxy`).
- nginx (`stub_status`), PostgreSQL (peran `sigrak_monitor`), Redis, dan `redis-cache` produksi. Pengaturannya di `deploy/ops/netdata/go.d/`. Bila aplikasi belum jalan saat Netdata menyala, Netdata mencoba lagi tiap menit.

Peringatan bawaan Netdata (disk hampir penuh, RAM habis, CPU tinggi terus, PostgreSQL atau Redis tidak menjawab) dikirim ke kanal Netdata di Slack (`#peringatan-netdata`), begitu juga peringatan steal CPU (`deploy/ops/netdata/health.d/sigrak-host.conf`). Pengaturannya di `deploy/ops/netdata/health_alarm_notify.conf`. Di dalam kontainer, webhook-nya bernama `SIGRAK_SLACK_WEBHOOK_URL` (diisi dari `NETDATA_SLACK_WEBHOOK_URL`), karena Netdata mengosongkan nama aslinya sebelum membaca pengaturan. Uji sekali setelah memasang:

```bash
ops exec netdata bash -c '/usr/libexec/netdata/plugins.d/alarm-notify.sh test'
```

Tiga pesan uji (WARNING, CRITICAL, CLEAR) harus muncul di kanal Netdata di Slack. Bila gagal, perintah itu menulis `failed to send slack notification … with HTTP response status code <kode>`; lihat bagian 10. Bila perintah itu menulis `# OK` tetapi tidak ada pesan di Slack, webhook Netdata di dalam kontainer kosong. Periksa dengan perintah `printenv` di langkah 7 bagian berikut.

### Server yang sudah berjalan: pindah ke Slack

Server yang dipasang sebelum setiap alat punya kanal Slack sendiri masih punya `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, dan satu `SLACK_WEBHOOK_URL` untuk Uptime Kuma dan GlitchTip di `stack.env` ops, dan Netdata belum mengirim ke Slack. Kerjakan sekali di `sigrak-1`, setelah perubahan ini masuk ke `main`:

1. Di Slack, buat kanal dan webhook untuk Netdata, Uptime Kuma, dan GlitchTip (bagian 3). Simpan ketiga webhook di password manager.
2. Isi `NETDATA_SLACK_WEBHOOK_URL`, `UPTIME_KUMA_SLACK_WEBHOOK_URL`, dan `GLITCHTIP_SLACK_WEBHOOK_URL` di bagian `Alerts`. Tambahkan barisnya bila belum ada:

   ```bash
   sudoedit /opt/apps/sigrak/ops/stack.env
   ```

3. Di Uptime Kuma, buka **Settings → Notifications**, ubah notifikasi Slack yang sudah ada: **Webhook URL** diisi webhook Uptime Kuma, lalu **Save** dan **Test**. Pesan uji harus muncul di kanal Uptime Kuma.
4. Di GlitchTip, buka **Settings → Alerts** di setiap proyek (`sigrak-server` dan `sigrak-browser`) dan buka aturan peringatannya. Pada penerima webhook, klik **⋮ → Edit**, isi **Webhook URL** dengan webhook GlitchTip, lalu simpan aturannya dengan **Save alert**. Bila proyek belum punya aturan, buat seperti bagian 2 langkah 5, dengan penerima **General (slack-compatible) Webhook**. Uji dengan **⋮ → Send test** pada penerima itu: pesan uji harus muncul di kanal GlitchTip.
5. Ambil versi terbaru repo:

   ```bash
   sudo git -C /opt/apps/sigrak/src pull --ff-only
   ```

6. Buat ulang Netdata supaya membaca webhook-nya:

   ```bash
   ops up -d --wait netdata
   ```

7. Periksa bahwa webhook sudah sampai di kontainer (hanya awal alamatnya yang ditampilkan):

   ```bash
   ops exec netdata printenv SIGRAK_SLACK_WEBHOOK_URL | cut -c1-33
   ```

   Jawabannya harus `https://hooks.slack.com/services/`. Baris kosong berarti `NETDATA_SLACK_WEBHOOK_URL` di `stack.env` masih kosong atau salah tulis.

8. Jalankan perintah uji Netdata di atas. Tiga pesan uji harus muncul di kanal Netdata.
9. Hapus baris `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, dan `SLACK_WEBHOOK_URL` lama dari `stack.env` ops dengan `sudoedit /opt/apps/sigrak/ops/stack.env`. Periksa:

   ```bash
   sudo grep -c -E '^(TELEGRAM_|SLACK_WEBHOOK_URL=)' /opt/apps/sigrak/ops/stack.env
   ```

   Jawabannya harus `0`. Netdata tidak perlu dibuat ulang lagi, karena nilai itu sudah tidak dibaca.

10. Hapus webhook Slack lama yang dulu dipakai bersama oleh Uptime Kuma dan GlitchTip, lalu hapus juga dari password manager. Sebelumnya, pastikan tidak ada aturan peringatan lain yang masih memakainya, misalnya proyek GlitchTip untuk aplikasi lain ([aplikasi-lain.md](aplikasi-lain.md) bagian 2). Bila ada, pindahkan aturan itu ke webhook-nya sendiri lebih dulu.
11. Tidak wajib: bila bot Telegram lama tidak dipakai lagi, hapus di **@BotFather** dengan `/deletebot`, lalu hapus token-nya dari password manager.

## 6. Portainer CE

Portainer hanya untuk melihat kontainer, restart, dan membaca log (D-425). Deploy tetap lewat Compose dan CI. Portainer memegang Docker socket yang setara akses root, jadi hanya grup pemilik yang boleh masuk lewat Access, dan Portainer selalu diperbarui ke versi stabil terbaru.

1. Setelah dinyalakan pertama kali, Portainer meminta *setup token*. Ambil dari log:

   ```bash
   ops logs portainer | grep -i token
   ```

2. Buka `https://portainer.sigrak.com`, tempel token, buat akun admin dengan kata sandi panjang dari password manager.
3. Pilih **Get Started** (lingkungan lokal). Matikan **Settings → General → Allow the collection of anonymous statistics**.
4. Jangan membuat stack atau mengubah kontainer dari Portainer: perubahan itu hilang pada deploy berikutnya.

## 7. PgHero

PgHero membaca `pg_stat_statements` untuk menunjukkan query paling lambat dan saran indeks bagi produksi (D-429). PgHero masuk sebagai `sigrak_monitor`, peran yang hanya boleh membaca statistik: tidak bisa membaca isi tabel, tidak bisa menulis, dan tidak bisa menghentikan query orang lain.

Pakai bagian **Queries** (urutkan berdasarkan *Total Time*) dan **Suggested indexes** setiap bulan ([jadwal-perawatan.md](jadwal-perawatan.md)). Saran indeks dicatat untuk pengembang; indeks dibuat lewat migrasi, bukan langsung di database.

## 8. Backrest

Backrest adalah tampilan web untuk backup restic (D-430). Konfigurasi repositori dan jadwalnya dibuat oleh tugas backup ([backup-dan-pemulihan.md](backup-dan-pemulihan.md)) di `/opt/apps/sigrak/ops/backrest`. Pemulihan lewat Backrest selalu ke `/opt/apps/sigrak/ops/restore`, tidak pernah menimpa data yang sedang dipakai.

Setelah `backup-backrest-config.sh` menulis konfigurasinya, nyalakan Backrest:

```bash
ops up -d --wait backrest
```

`ops` menambahkan `compose.backrest.yaml` dan `--profile backup` sendiri ([Perintah `ops`](#perintah-ops)). Sejak saat itu, `ops up -d` dan `ops pull` juga mencakup Backrest.

## 9. Perawatan

- **Setiap hari**: baca peringatan di Slack, lihat error baru di GlitchTip ([jadwal-perawatan.md](jadwal-perawatan.md)).
- **Pembaruan**: image di `deploy/ops/compose.yaml` dipatok ke versi dan digest tertentu; Renovate membuka PR saat ada versi baru. Setelah PR digabung: `sudo git -C /opt/apps/sigrak/src pull --ff-only`, lalu `ops pull && ops up -d --wait --remove-orphans`. `--remove-orphans` menghentikan kontainer layanan yang sudah dihapus dari `compose.yaml` (misalnya `glitchtip-worker`, yang sejak GlitchTip 7 digabung ke `glitchtip-web`). Portainer selalu ikut versi stabil terbaru (D-425).
- **Tiga bulan sekali**: kirim notifikasi uji dari setiap alat (Uptime Kuma **Test**, perintah uji Netdata di atas, aturan uji di GlitchTip) dan pastikan sampai.
- **Data GlitchTip** ada di volume `sigrak-ops_glitchtip-postgres`. Data ini bisa dibuat ulang dari nol (error baru akan masuk lagi), jadi tidak ikut backup harian; DSN berubah bila GlitchTip dipasang ulang.

## 10. Bila ada masalah

| Gejala | Periksa | Tindakan |
|---|---|---|
| Panel menjawab 502 lewat Cloudflare | `ops ps`, lalu `curl -sI http://127.0.0.1:<port>/` | Restart layanannya (`ops restart <layanan>`); pastikan port di tunnel sama dengan `/opt/apps/PORTS` |
| GlitchTip tidak menerima error baru | `ops logs --tail=100 glitchtip-web`; `SENTRY_DSN` di `stack.env` aplikasi memakai host `glitchtip:8000` | Kontainer aplikasi harus ada di jaringan `sigrak-ops-ingest` (`docker network inspect sigrak-ops-ingest`) |
| Netdata tidak menampilkan PostgreSQL atau Redis | `ops logs netdata \| grep -i -E "postgres\|redis"` | Peran `sigrak_monitor` dan kata sandinya; kontainer database ada di `sigrak-ops-probe` |
| Peringatan Slack tidak datang | Netdata: perintah uji dan `ops exec netdata printenv SIGRAK_SLACK_WEBHOOK_URL \| cut -c1-33`; Uptime Kuma: tombol **Test**; GlitchTip: **Settings → Alerts** di setiap proyek, alamat penerima webhook sama dengan `GLITCHTIP_SLACK_WEBHOOK_URL` (**⋮ → Send test**) | Netdata: `NETDATA_SLACK_WEBHOOK_URL` di `stack.env` terisi, lalu `ops up -d netdata`. GlitchTip: alamat yang berbeda diganti lewat **⋮ → Edit**. Kode `403`, `404`, atau `410`: webhook alat itu sudah dicabut atau kanalnya diarsipkan; buat webhook baru untuk kanal itu dan pasang hanya di alat itu (bagian 3) |
| `docker compose up` gagal: `network sigrak-ops-ingest not found` | — | Jalankan `networks.sh` lagi |
| RAM server menipis | `docker stats --no-stream` | Ops dibatasi per layanan; bila GlitchTip memakai terlalu banyak, kurangi `GRANIAN_WORKERS` di `compose.yaml` lewat PR |
