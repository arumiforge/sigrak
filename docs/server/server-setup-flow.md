# Alur setup server: Ubuntu 26.04 baru sampai S9

Dari "SSH sudah bisa" ([first-ssh-access.md](first-ssh-access.md)) sampai "semua aplikasi menjawab". Setiap langkah idempoten, jadi alur bisa diulang dari titik mana pun. Lapisan A (`deploy/server/base/`) disalin dari Fondasi dan kini menjadi salinan SIGRAK sendiri (D-490); lapisan B dibuat khusus untuk SIGRAK di R3. Server tidak memerlukan repo Fondasi. Semua perintah, pesan skrip, dan output memakai bahasa Inggris; hanya yang dilihat pengguna di aplikasi yang berbahasa Indonesia.

## Catatan Ubuntu 26.04

Server memakai Ubuntu 26.04 LTS (pilihan pemilik, 2026-11-27, D-413). Docker (`resolute`), repo apt PostgreSQL (`resolute-pgdg`), dan cloudflared (`any`) sudah mendukungnya. Salinan SIGRAK atas `setup.sh`/`check.sh` sudah ditulis untuk 26.04: `check.sh` menandai versi lain dengan `[!!]`, sedangkan `setup.sh` menerima 24.04 dengan catatan dan memberi peringatan untuk versi lain lalu tetap jalan.

- Percobaan pertama berjalan di VPS produksi yang belum punya pengguna (D-485). Simpan output lengkap `check.sh` sebelum dan sesudah, dan catat apa pun yang gagal.
- Perbaikan skrip dilakukan di salinan SIGRAK (`deploy/server/base/`) lewat PR biasa; Fondasi tidak pernah diubah dari repo ini.

## A. Lapisan dasar (`deploy/server/base/`)

| Langkah | Perintah atau aksi | Status `check.sh` sesudahnya |
|---|---|---|
| 0. Uji kekuatan | `sudo bash bench.sh` di dalam tmux (unggah dari `deploy/server/` lewat SFTP), sekitar 20–30 menit; tempel blok REPORT ke sesi ([uji-kekuatan-server.md](uji-kekuatan-server.md), D-496) | S0 |
| 1. Cek | `sudo bash check.sh` (hanya membaca; unggah `check.sh` dan `setup.sh` dari `deploy/server/base/` di repo SIGRAK lewat SFTP dulu, karena repo belum ada di server) | S0 (baru) |
| 2. Setup | `sudo SERVER_NAME=sigrak-1 DOMAIN=sigrak.com ADMIN_USER=<nama> bash setup.sh` (Cockpit otomatis di `konsol-sigrak-1.sigrak.com`; zona waktu diatur ke `Asia/Jakarta`): Docker, Compose, Buildx, rentang alamat Docker `172.24.0.0/14` per `/24` (D-681), cloudflared, Cockpit di `127.0.0.1:9090`, update keamanan otomatis, swap, batas journald, ufw, `/opt/apps` dengan `PORTS` | S1 |
| 3. Tunnel | Buat tunnel dan rutenya, jalankan `cloudflared service install <token>` ([cloudflare-access.md](cloudflare-access.md)) | S2 |
| 4. Access | Aplikasi Access untuk `ssh-`, `konsol-`, `admin.`, dan staging ([cloudflare-access.md](cloudflare-access.md)) | S2 |
| 5. SSH hanya kunci | Kunci untuk root dan user admin, dibuktikan dari sesi baru, lalu `setup.sh` lagi: login password mati ([first-ssh-access.md](first-ssh-access.md)) | S2 |
| 6. Tutup SSH dari luar (wajib) | IPv4 publik hanya dipakai untuk koneksi keluar dan tidak menerima koneksi masuk apa pun, seperti server di belakang NAT (D-512). Setelah SSH lewat tunnel (`ssh-<label>.`) terbukti: dari sesi SSH **lewat tunnel**, `sudo CLOSE_SSH=1 bash setup.sh`. Lalu buka sesi baru lewat tunnel; bila berhasil, `sudo systemctl stop sigrak-ssh-reopen.timer` (tanpa itu port terbuka lagi setelah 15 menit). Jalan darurat: konsol VNC penyedia ([first-ssh-access.md](first-ssh-access.md) bagian 3, D-496) | S2, baris SSH `[ok] … closed from outside` |

Label server: `sigrak-1` (produksi), `sigrak-2` (cadangan produksi), `sigrak-staging` (VPS staging, D-497).

`setup.sh` menggabungkan pengaturannya ke `/etc/docker/daemon.json` yang sudah ada, termasuk rentang alamat Docker `172.24.0.0/14` (D-681). Dengan rentang itu, jaringan Docker tanpa subnet tetap tidak pernah menutupi subnet tetap SIGRAK di `172.31.230.0/24` sampai `172.31.253.0/24` ([aplikasi-lain.md](aplikasi-lain.md#rentang-alamat-jaringan-docker)). Di server baru tanpa kontainer yang jalan, Docker langsung dimulai ulang. Di server yang sudah menjalankan kontainer, `setup.sh` hanya menulis berkasnya dan mencetak perintah untuk memulai ulang Docker. Docker baru dimulai ulang bila `setup.sh` dijalankan dengan `RESTART_DOCKER=1` di jendela perawatan. Langkahnya untuk `sigrak-1` ada di [aplikasi-lain.md](aplikasi-lain.md#menerapkan-rentang-alamat-di-sigrak-1).

VPS produksi punya satu IPv4 publik (D-496), tetapi semua lalu lintas tetap masuk lewat Cloudflare Tunnel dan tidak ada yang mendengarkan dari luar. fail2ban tetap tidak dipasang: CrowdSec yang membaca log nginx dan memblokir lewat Cloudflare (bagian [CrowdSec](#crowdsec)), dan port SSH ditutup dari luar di langkah 6.

## B. Lapisan SIGRAK (R3)

1. **Repo di server**: deploy key read-only dengan alias `github-sigrak`, checkout di `/opt/apps/sigrak/src` (hanya skrip dan file compose; aplikasinya berjalan dari image).
2. **`sudo bash /opt/apps/sigrak/src/deploy/server/sigrak-setup.sh`** (idempoten; jalankan di dalam tmux bila tmux sudah ada). Satu server menjalankan **satu lingkungan** (D-497): `sigrak-1` dan `sigrak-2` menjalankan produksi, VPS staging menjalankan staging. Skrip membaca lingkungan dari label server (label yang memuat `staging` → staging; label berakhiran `-1` atau `-2` → produksi) dan menuliskannya di layar. Untuk label lain skrip berhenti dan meminta `SIGRAK_ENV=production` atau `SIGRAK_ENV=staging`; skrip tidak pernah menebak. Ingin melihat dulu apa yang akan berubah? Jalankan dengan `DRY_RUN=1`: skrip hanya mencetak, tidak mengubah apa pun. Tambahkan `ADMIN_USER=<nama>` supaya akun admin pribadi langsung mendapat zsh dan Neovim ([terminal-zsh-neovim.md](terminal-zsh-neovim.md)). Skrip ini:
   - membuat `/opt/apps/sigrak/<lingkungan>` beserta `backups/` (`0700`), folder konfigurasi pgBackRest dan restic yang masih kosong (`pgbackrest/`, `restic/`, `0700`), `status/` (stempel waktu backup dan latihan pemulihan yang dibaca `check-app`), dan `logs/nginx/` (log JSON nginx, milik uid 101), serta `/opt/apps/sigrak/status/` untuk catatan host;
   - membuat folder proyek `sigrak-ops` di `/opt/apps/sigrak/ops` (pemantauan hanya dinyalakan di produksi, D-508), folder `crowdsec/` (hanya produksi), dan tautan `/opt/apps/sigrak/check-app`;
   - menambah satu baris `PORTS`: `8199 sigrak-production app.sigrak.com` di server produksi, atau `8198 sigrak-staging app.sigrak.web.id` di VPS staging (domain staging `sigrak.web.id`, D-497; bisa diganti dengan `STAGING_DOMAIN`). Bila port itu sudah dipakai, port kosong berikutnya diambil dari atas (sesuai kontrak aplikasi) dan dicatat sebagai `APP_PORT` di `stack.env`;
   - membuat `stack.env` untuk lingkungan itu **hanya bila belum ada**, mode `600`. Isinya diambil dari `deploy/stack.env.example`; kunci rahasia yang masih kosong (`APP_KEY`, kata sandi basis data dan Redis, serta setiap kunci yang diberi komentar `# @generated` di atasnya) diisi `openssl rand -hex 32`. Rahasia tidak pernah dicetak; skrip hanya menyebut nama kuncinya dan mengingatkan untuk menyalinnya ke password manager. Nilai milik lingkungan diisi sendiri: `APP_ENV`, `APP_PORT`, folder di bawah `/opt/apps/sigrak/<env>/`, subnet edge (`172.31.250.0/24` produksi, `172.31.251.0/24` staging), prefix backup, dan untuk staging `APP_DOMAIN=sigrak.web.id`. `stack.env` yang sudah ada tidak pernah ditimpa;
   - memasang tmux dengan `/etc/tmux.conf` (label server dan nama sesi di status bar: merah untuk `sigrak-1 main`, kuning untuk `sigrak-2 standby`, biru untuk `sigrak-staging staging`), serta `TMOUT=900` di luar tmux dan `HISTCONTROL=ignoreboth` untuk setiap shell login ([terminal-safety.md](terminal-safety.md));
   - memasang btop, ncdu, jq, chrony, zram (swap terkompresi di RAM, paling besar 4 GB, dipakai sebelum `/swapfile`), needrestart, Lynis, dan auditd (D-427);
   - menyetel `vm.overcommit_memory = 1` untuk Redis, needrestart **hanya mencatat** layanan yang perlu di-restart (tidak pernah me-restart Docker sendiri), dan logrotate untuk log nginx (7 hari);
   - memasang aturan auditd yang terfokus: setiap perintah root dari orang yang login (sudo, su), perubahan di `/etc`, kunci SSH (`/root/.ssh` dan `~/.ssh` setiap akun), serta pemakaian Docker socket. Cari dengan `sudo ausearch -k sigrak-root-cmd -i` (kunci lain: `sigrak-etc`, `sigrak-ssh-keys`, `sigrak-docker`, `sigrak-sudo`). Jalankan skrip lagi setelah menambah akun, supaya `~/.ssh` akun baru ikut diawasi;
   - mengetatkan SSH (`/etc/ssh/sshd_config.d/10-sigrak.conf`: tanpa *forwarding*, log `VERBOSE`, 3 kali coba masuk; diperiksa `sshd -t` lalu di-*reload*, sesi yang terbuka tetap jalan) dan mencegah protokol `dccp`, `sctp`, `rds`, `tipc` serta USB storage dimuat (D-514);
   - memasang timer Lynis tiga bulanan (1 Januari, April, Juli, Oktober). Hasilnya di `/var/log/sigrak/lynis/<tanggal>/summary.txt`, lengkap dengan perbandingan dengan audit sebelumnya;
   - memblokir balloon memori (`BLOCK_BALLOON=1`, bawaan selama percobaan, D-497) supaya host tidak bisa mengambil RAM lewat driver `virtio_balloon`. Dibuka lagi dengan `BLOCK_BALLOON=0`; pilihan itu diingat. Penjelasan dan risikonya: [uji-kekuatan-server.md](uji-kekuatan-server.md) bagian 7;
   - memasang timer `sigrak-host-resources` (setiap 5 menit) yang mencatat steal CPU, jumlah vCPU, RAM, dan keadaan balloon ke `/opt/apps/sigrak/status/host-resources.tsv` (D-496);
   - **hanya di produksi:** menjalankan CrowdSec (proyek Compose `sigrak-crowdsec`) dan memasang dua timer: daftar IP sekolah dari konsol setiap 5 menit, dan kiriman blokir ke Cloudflare setiap menit (lihat [CrowdSec](#crowdsec) di bawah). Staging di belakang Cloudflare Access dan tidak punya sekolah mitra, jadi tidak memakai CrowdSec;
   - mencetak langkah Ubuntu Pro bila server belum terpasang ke Ubuntu Pro. Langkah ini sengaja manual (D-424): `sudo pro attach`, lalu tempel token dari password manager.

   Di akhir, skrip mencetak `changes: N`. Jalankan sekali lagi: hasil kedua harus `Nothing changed: this server already matches (changes: 0)`.
3. **Isi bagian yang harus diisi manusia** di `stack.env`: kunci R2, kunci penyedia AI untuk chatbot. Tidak pernah di git, tidak pernah di chat.
   - Email tidak diisi di sini. Biarkan semua baris `MAIL_*` dan `SMTP_*` kosong, lalu atur email di konsol: Integrasi, lalu Email, kemudian **Kirim email uji** (D-431; langkahnya di [panduan-sigrak-1.md](panduan-sigrak-1.md) tahap 8). Nilai yang diisi di `stack.env` mengalahkan konsol.
   - `CONFIG_PACKAGE_KEY` (D-575) menandatangani paket pengaturan dari staging ke produksi. Buat sekali dengan `openssl rand -hex 32`, isi nilai yang **sama** di `stack.env` staging dan produksi, lalu simpan di password manager. Bila kosong, ekspor dan impor paket ditolak.
4. **Login ke registry image** (GitHub Container Registry, token read-only) lalu deploy: staging dulu di VPS staging, kemudian produksi di `sigrak-1` dengan image yang sama ([compose-and-processes.md](compose-and-processes.md)). Selama VPS staging belum ada dan produksi belum punya pengguna, boleh langsung ke produksi (D-692). Staging hanya berisi data contoh buatan yang menyerupai SIGRAK yang ramai, tidak pernah salinan data asli (D-497).
5. **`sudo /opt/apps/sigrak/check-app`** (tautan ke `deploy/server/check-app`): hanya membaca, mencetak baris `[ok]`/`[--]`/`[!!]` dan `NEXT:`, selesai dalam 120 detik, keluar dengan kode 1 bila ada baris `[!!]`. `check.sh` (`deploy/server/base/check.sh`) menjalankannya sendiri di bagian "App: sigrak". Hanya lingkungan yang ada di server itu yang diperiksa; latihan pemulihan dan CrowdSec hanya di produksi. Yang diperiksa:
   - semua kontainer lingkungan itu berjalan dan sehat (kecuali `migrate`, yang memang selesai lalu berhenti);
   - backup terakhir kurang dari 26 jam, per lingkungan;
   - WAL yang menunggu dikirim ke R2 tidak lebih tua dari 5 menit (RPO, D-405), dibaca langsung dari PostgreSQL; di produksi `archive_mode` wajib menyala;
   - tidak ada migrasi yang tertunda (`node ace migration:status`, hanya membaca);
   - disk tersisa minimal 25 % di `/opt/apps` dan `/var/lib/docker`;
   - GlitchTip menjawab di port lokalnya (baris `PORTS` yang namanya memuat `glitchtip`; di VPS staging dilewati karena tidak ada `sigrak-ops`);
   - latihan pemulihan terakhir paling lama 35 hari lalu (bulanan, D-430);
   - CrowdSec berjalan, timer sinkronisasi dan Lynis berhasil pada jalan terakhir, blokir sampai ke Cloudflare (`[!!]` dengan batas waktunya selama Cloudflare menolak pembaruan dengan kode `10040`), audit Lynis terakhir, dan Ubuntu Pro;
   - sumber daya host: steal CPU rata-rata satu jam terakhir (`[!!]` di atas 5 % dan di atas 10 %), jumlah vCPU dan RAM dibanding spesifikasi (8 vCPU, 24 GB), dan keadaan balloon ([uji-kekuatan-server.md](uji-kekuatan-server.md) bagian 8).

   Stempel waktu ditulis oleh job lain ke `status/` (satu waktu ISO 8601 atau epoch di dalam file; bila kosong, waktu ubah file yang dipakai): `<lingkungan>/status/backup.last-success` dan `production/status/restore-drill.last-success`. Bila stempel backup belum ada, `check-app` memakai file terbaru di `backups/`.
6. `sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh` (alias `check`, [terminal-zsh-neovim.md](terminal-zsh-neovim.md)) sampai melaporkan **S9**. Sejak repo ada di server, `check.sh` yang diunggah di langkah A1 tidak dipakai lagi dan boleh dihapus.

### Bawaan Ubuntu 26.04

Diperiksa 2026-11-28 pada paket Ubuntu 26.04.1:

- **chrony** sudah bawaan server (`ubuntu-server-minimal` bergantung pada `chrony`, menggantikan systemd-timesyncd, dengan NTS). Skrip hanya memastikan layanannya menyala.
- **needrestart** dipasang bawaan (direkomendasikan `ubuntu-server`). Skrip menambah setelan "hanya catat" (`/etc/needrestart/conf.d/60-sigrak.conf`), supaya update otomatis tidak pernah me-restart Docker dan menghentikan semua kontainer. Restart layanan dilakukan dengan tangan pada jam sepi ([jadwal-perawatan.md](jadwal-perawatan.md)).
- **tmux** ikut `ubuntu-server`, jadi biasanya sudah ada.
- **sudo** di Ubuntu 26.04 adalah **sudo-rs**. Aturan auditd mengawasi file program sebenarnya (hasil `readlink -f`), jadi tetap tercatat.
- **btop, ncdu, Lynis, auditd, dan systemd-zram-generator** belum ada; skrip memasangnya dari arsip Ubuntu.
- **zram** butuh modul kernel `zram`. Bila kernel VPS tidak memilikinya, skrip memberi peringatan dan swap file tetap bekerja.

### CrowdSec

CrowdSec berjalan sebagai kontainer (proyek Compose `sigrak-crowdsec`, file `deploy/crowdsec/compose.yaml`), bukan paket host: image-nya dipatok versinya dan diperbarui lewat PR Renovate seperti image lain, dan tidak bergantung pada repo apt pihak ketiga untuk Ubuntu 26.04. Tidak ada port yang dibuka; skrip host memakainya lewat `docker exec`.

- **Yang dibaca**: log akses JSON nginx produksi (`/opt/apps/sigrak/production/logs/nginx/*.json.log`). IP di log itu sudah IP asli dari `CF-Connecting-IP` ([sekolah-satu-ip.md](sekolah-satu-ip.md)). Bila pemulihan IP asli rusak, semua baris berisi alamat gateway Docker (jaringan privat) yang tidak pernah diblokir CrowdSec. Log staging tidak dibaca.
- **Skenario**: hanya pola serangan (koleksi `crowdsecurity/nginx`, `crowdsecurity/base-http-scenarios`, `crowdsecurity/http-cve`). Dimatikan: `http-crawl-non_statics`, `http-generic-bf`, dan `nginx-req-limit-exceeded`, karena satu lab yang wajar bisa memicunya (D-479).
- **Lama blokir**: hanya IP tunggal, tidak pernah rentang. Blokir pertama 1 jam, setiap pengulangan satu jam lebih lama, paling lama 24 jam (`deploy/crowdsec/profiles.yaml`).
- **Tanpa API online CrowdSec**: daftar blokir komunitas tidak dipakai dan tidak ada IP yang dikirim keluar VPS. Blokir hanya berasal dari log server ini.
- **Daftar IP sekolah**: timer `sigrak-ip-allowlist-sync` (setiap 5 menit) mengambil daftar dari konsol dan menulisnya ke `/opt/apps/sigrak/crowdsec/whitelists/sigrak-sekolah.yaml`, lalu CrowdSec memuat ulang. Cara kerja dan cara membuka blokir yang salah ada di [sekolah-satu-ip.md](sekolah-satu-ip.md) bagian 4.

**Blokir sampai ke Cloudflare.** CrowdSec di server memutuskan siapa yang diblokir, tetapi pengunjung datang lewat Cloudflare, jadi blokirnya harus diterapkan di sana. Bouncer Cloudflare resmi tidak dipakai: versi lamanya memakai Firewall Rules API yang sudah dihentikan Cloudflare, dan versi Workers menjalankan Worker pada setiap permintaan, padahal paket gratis Workers hanya 100.000 permintaan per hari. Penggantinya sederhana: timer `sigrak-crowdsec-cloudflare-sync` (setiap menit) menyalin blokir CrowdSec ke satu **daftar IP Cloudflare**, dan satu **aturan WAF** menantang IP di daftar itu dengan Managed Challenge. Orang yang salah terblokir masih bisa lewat setelah lolos tantangan, sama seperti aturan batas `/masuk` (D-482).

Langkah sekali di dasbor Cloudflare (akun SIGRAK):

1. **Manage Account → Configurations → Lists → Create new list**: nama `sigrak_blokir`, tipe **IP**, deskripsi kosong. Jangan menulis kata "crowdsec" di nama atau deskripsinya (alasannya di bawah). Salin ID daftar dari URL halamannya. Paket gratis memberi satu daftar dengan 10.000 isi; skrip mengisi paling banyak 9.000.
2. **Zona sigrak.com → Security → WAF → Custom rules → Create rule**: nama `CrowdSec`, ekspresi `(ip.src in $sigrak_blokir)`, aksi **Managed Challenge**, taruh paling atas.
3. **My Profile → API Tokens → Create Token → Custom token**: izin **Account → Account Filter Lists → Edit**, hanya untuk akun SIGRAK. Simpan token di password manager.
4. Isi `/opt/apps/sigrak/crowdsec/stack.env` (mode `600`):

   ```bash
   sudo nano /opt/apps/sigrak/crowdsec/stack.env
   ```

   Isi tiga nilai ini, lalu simpan dan keluar dari nano:

   ```ini
   CF_API_TOKEN=<token>
   CF_ACCOUNT_ID=<account ID>
   CF_LIST_ID=<list ID>
   ```

   Setelah itu, jalankan sinkronisasi pertama dan lihat hasilnya:

   ```bash
   sudo systemctl start sigrak-crowdsec-cloudflare-sync.service
   sudo journalctl -t sigrak-crowdsec-cloudflare --since today
   ```

   `journalctl` perlu `sudo`: tanpa itu, akun Anda tidak boleh membaca log sistem dan yang muncul hanya `No entries`, seolah-olah tidak ada kejadian.

   Baris `cloudflare list updated: N address(es) or range(s)` muncul setiap kali daftar berubah. Bila tidak ada blokir yang berubah, skrip diam. Selama `stack.env` itu kosong, CrowdSec tetap memutuskan tetapi tidak ada yang dikirim, dan `check-app` menandainya dengan `[--]`.

Yang dikirim ke Cloudflare hanya blokir buatan server ini (asal `crowdsec` dan `cscli`), hanya alamat publik, dan IPv6 dikirim sebagai /64 (Cloudflare tidak menerima satu alamat IPv6).

**Mengapa namanya netral.** Cloudflare membatasi daftar yang dikelola CrowdSec: satu pembaruan massal per 24 jam untuk seluruh akun ([Lists API](https://developers.cloudflare.com/waf/tools/lists/lists-api/)). Pembaruan berikutnya ditolak dengan HTTP 429, kode `10040`. Cloudflare tidak menjelaskan cara mengenali daftar seperti itu. Karena itu nama daftar, deskripsi, dan komentar isinya tidak menyebut CrowdSec (D-487).

**Setelah jawaban 429**, skrip menunggu sebelum mengirim lagi. Lamanya tergantung kode dari Cloudflare:

- **Kode `10040`** (batas daftar CrowdSec): 15 menit, lalu dua kali lebih lama pada setiap penolakan berturut-turut. Bila Cloudflare meminta waktu yang lebih lama (`Retry-After`), waktu itu yang dipakai. `check-app` menulis `[!!]` dan sampai kapan skrip menunggu.
- **Kode lain** (biasanya pembaruan sebelumnya masih diproses): selama yang diminta Cloudflare, atau 1 menit. Ini wajar, dan `check-app` hanya menulis `[--]`. Bila keadaan ini bertahan 15 menit atau lebih, `check-app` menulis `[!!]`.

Paling lama skrip menunggu 25 jam. Selama menunggu, skrip diam dan tidak mengirim apa pun. Waktu tunggu berlaku untuk satu ID daftar saja, jadi daftar baru langsung diisi penuh.

#### Pindah ke daftar `sigrak_blokir`

Langkah ini sekali saja, untuk server yang masih memakai daftar lama. Paket gratis hanya memberi satu daftar, dan Cloudflare menolak menghapus daftar yang masih dipakai aturan, termasuk aturan yang dimatikan. Jadi, aturannya dilepas dulu dari daftar lama. Selama langkah 3 sampai 7, blokir CrowdSec tidak berlaku di Cloudflare; batas di nginx dan aplikasi tetap bekerja.

1. Pasang skrip baru:

   ```bash
   sudo git -C /opt/apps/sigrak/src pull --ff-only
   sudo bash /opt/apps/sigrak/src/deploy/server/sigrak-setup.sh
   grep -c crowdsec-cloudflare-wait /usr/local/sbin/sigrak-crowdsec-cloudflare-sync
   ```

   Perintah terakhir harus menulis angka 1 atau lebih. Bila `0`, skrip lama masih terpasang; jangan lanjut.
2. Buka `sudo nano /opt/apps/sigrak/crowdsec/stack.env`, kosongkan nilainya menjadi `CF_LIST_ID=`, lalu simpan. Skrip sekarang diam, dan `check-app` menulis `[--] CrowdSec bans stay local`.
3. **Zona sigrak.com → Security → WAF → Custom rules → `CrowdSec` → Edit**: ganti ekspresinya sementara dengan `(ip.src eq 192.0.2.1)`, lalu simpan. Itu alamat contoh yang tidak pernah menjadi pengunjung. Aturannya tetap di urutan paling atas.
4. **Manage Account → Configurations → Lists**: hapus daftar lama.
5. Di halaman yang sama, buat daftar baru: nama `sigrak_blokir`, tipe **IP**, deskripsi kosong. Salin ID-nya dari URL.
6. Buka lagi aturan `CrowdSec`, isi ekspresi `(ip.src in $sigrak_blokir)`, periksa aksinya masih **Managed Challenge**, lalu simpan.
7. Isi `CF_LIST_ID=<ID daftar baru>` di `/opt/apps/sigrak/crowdsec/stack.env`. Token dan ID akun tidak berubah. Simpan juga `CF_LIST_ID` yang baru di password manager, karena [pemulihan darurat](pemulihan-darurat.md) mengisi `stack.env` dari sana. Lalu jalankan:

   ```bash
   sudo systemctl start sigrak-crowdsec-cloudflare-sync.service
   sudo journalctl -t sigrak-crowdsec-cloudflare -n 5
   ```

   Harus ada baris baru `cloudflare list updated: N address(es) or range(s)`. `N` boleh 0 bila tidak ada blokir. Tunggu sekitar satu menit supaya Cloudflare selesai memprosesnya, lalu jalankan uji di bawah.

#### Uji dua pembaruan dalam beberapa menit

Uji ini memakai `203.0.113.10`, alamat khusus dokumentasi yang tidak dimiliki siapa pun.

1. Tambahkan blokir dan kirim:

   ```bash
   cd /opt/apps/sigrak/src
   sudo docker compose -p sigrak-crowdsec -f deploy/crowdsec/compose.yaml exec crowdsec cscli decisions add --ip 203.0.113.10 --duration 30m --reason "sync test"
   sudo systemctl start sigrak-crowdsec-cloudflare-sync.service
   ```

2. Buka daftar `sigrak_blokir` di dasbor. `203.0.113.10` harus ada di sana. Cloudflare memproses pembaruan di belakang layar, jadi tunggu sekitar satu menit sebelum langkah berikutnya.
3. Hapus blokir dan kirim lagi:

   ```bash
   sudo docker compose -p sigrak-crowdsec -f deploy/crowdsec/compose.yaml exec crowdsec cscli decisions delete --ip 203.0.113.10
   sudo systemctl start sigrak-crowdsec-cloudflare-sync.service
   sudo journalctl -t sigrak-crowdsec-cloudflare --since "-10min"
   ```

Uji lulus bila log memuat dua baris baru `cloudflare list updated`, tidak ada baris `Cloudflare refuses the update`, dan alamat itu hilang dari daftar di dasbor. Timer juga berjalan setiap menit, jadi salah satu baris bisa berasal dari timer.

Baris `Cloudflare cannot take the update yet (HTTP 429)` bukan kegagalan: kodenya bukan `10040`, dan Cloudflare biasanya masih memproses pembaruan sebelumnya. Tunggu satu sampai dua menit, lalu ulangi uji dari langkah 1. Uji gagal hanya bila muncul `Cloudflare refuses the update` dengan kode `10040`.

#### Bila kode 10040 muncul lagi

1. Baca penolakannya:

   ```bash
   sudo journalctl -t sigrak-crowdsec-cloudflare -n 20
   ```

   Baris `Cloudflare refuses the update` berarti kode `10040`; lanjutkan ke langkah 2. Baris `Cloudflare cannot take the update yet` berarti kode lain; skrip mencoba lagi sendiri, jadi bagian ini tidak diperlukan. Kedua baris menulis waktu percobaan berikutnya.
2. Periksa empat hal:
   - `CF_LIST_ID` berisi ID daftar `sigrak_blokir`;
   - nama dan deskripsi daftar tidak memuat kata "crowdsec";
   - nama aturan WAF dan nama token API juga tidak memuat kata itu. Aturan WAF dari panduan ini bernama `CrowdSec`: ganti namanya menjadi `Blokir otomatis`. Ekspresi, aksi, dan urutannya tetap. Nama token diganti di **My Profile → API Tokens → Edit**;
   - tidak ada integrasi CrowdSec lain di akun Cloudflare yang sama.
3. Bila ada yang diperbaiki dan ID daftarnya tetap, hapus waktu tunggunya sekali, lalu coba lagi:

   ```bash
   sudo rm -f /var/lib/sigrak/crowdsec-cloudflare-wait
   sudo systemctl start sigrak-crowdsec-cloudflare-sync.service
   ```

   Jangan mengulanginya terus-menerus. Cloudflare tidak menjelaskan apakah permintaan yang ditolak memperpanjang waktu tunggu.
4. Bila keempatnya sudah benar dan tetap ditolak, penamaan bukan penyebabnya. Kirim baris log itu ke pengembang. Pilihan berikutnya, menulis blokir langsung ke ekspresi aturan WAF, perlu keputusan pemilik.

Selama Cloudflare menolak, isi daftar di Cloudflare tidak berubah. Blokir baru tidak berlaku di sana, dan IP yang blokirnya sudah selesai masih ditantang. Bila yang tertahan IP sekolah, matikan aturan WAF itu sampai pembaruan diterima lagi.

#### Memeriksa CrowdSec

```bash
cd /opt/apps/sigrak/src
sudo docker compose -p sigrak-crowdsec -f deploy/crowdsec/compose.yaml ps
sudo docker compose -p sigrak-crowdsec -f deploy/crowdsec/compose.yaml exec crowdsec cscli decisions list
sudo docker compose -p sigrak-crowdsec -f deploy/crowdsec/compose.yaml exec crowdsec cscli alerts list
sudo docker compose -p sigrak-crowdsec -f deploy/crowdsec/compose.yaml exec crowdsec cscli metrics
```

Setelah file di `deploy/crowdsec/` berubah (lewat `git pull`), jalankan `sigrak-setup.sh` lagi: skrip melihat konfigurasinya berubah dan membuat ulang kontainernya.

## VPS staging

Staging berjalan di VPS sendiri dengan label `sigrak-staging` dan domain `sigrak.web.id` (D-497), tidak lagi sebagai proyek kedua di VPS produksi. Langkahnya sama dengan lapisan A dan B di atas:

- `setup.sh` dengan `SERVER_NAME=sigrak-staging DOMAIN=sigrak.web.id`, lalu tunnel sendiri bernama `sigrak-staging` dan rute `sigrak.web.id`, `app.`, `admin.`, `ujian.sigrak.web.id`, `ssh-sigrak-staging.sigrak.com`, serta `konsol-sigrak-staging.sigrak.com` ([cloudflare-access.md](cloudflare-access.md));
- `sigrak-setup.sh` mengenali label itu sebagai staging (atau jalankan dengan `SIGRAK_ENV=staging`) dan hanya membuat `/opt/apps/sigrak/staging`, baris `8198 sigrak-staging app.sigrak.web.id`, dan `stack.env` staging;
- deploy dengan `sudo /opt/apps/sigrak/src/deploy/server/deploy.sh staging <tag>`; batas kecil dari `deploy/compose.staging.yaml` tetap berlaku dan boleh dinaikkan di `stack.env` staging;
- isi data contoh buatan saja, tidak pernah salinan data produksi.

## VPS cadangan

Lapisan A dan B1–B2 yang sama dengan label `sigrak-2` (`sigrak-setup.sh` memberinya peran `standby` dan status bar tmux kuning), tanpa aplikasi berjalan. CrowdSec tetap dijalankan supaya siap saat VPS ini mengambil alih. Dijaga siap oleh runbook pemulihan darurat (R3): pulihkan backup, `docker compose up -d --wait`, pindahkan hostname aplikasi dari tunnel utama ke tunnel cadangan. Target: kembali dalam satu jam (D-405). Latih secara terjadwal.

## Urutan singkat

`bench.sh` (tempel REPORT) → `check.sh` → `setup.sh` → tunnel + Access → SSH hanya kunci → SSH lewat tunnel terbukti → `CLOSE_SSH=1 setup.sh` → clone repo SIGRAK → `sigrak-setup.sh` (dua kali: yang kedua `changes: 0`) → `sudo pro attach` → isi `stack.env` → daftar IP dan aturan WAF CrowdSec di Cloudflare → deploy staging, lalu produksi → `check-app` → `check.sh` = S9.
