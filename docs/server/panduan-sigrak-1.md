# Panduan sigrak-1: dari VPS kosong sampai SIGRAK live

<p class="source-note">Ditulis 2 Desember 2026 dari pekerjaan nyata di <code>sigrak-1</code>. Sumber: <code>docs/server/panduan-sigrak-1.md</code>.</p>

Panduan ini merangkum semua langkah yang sudah dikerjakan di server produksi `sigrak-1`, dari VPS kosong sampai SIGRAK bisa dibuka orang. Isinya juga mencakup pekerjaan rutin sesudahnya, masalah yang pernah muncul beserta jalan keluarnya, dan pekerjaan yang masih tersisa.

Anda tidak perlu menghafal isinya. Saat bingung, buka bagian yang sesuai dengan yang sedang Anda kerjakan. Panduan lain di `docs/server/` membahas setiap bagian lebih dalam; panduan ini adalah peta untuk semuanya.

Tidak ada alamat IP, password, token, atau kunci di panduan ini. Semuanya disimpan di password manager.

## Posisi sekarang

Per 2 Desember 2026, `sigrak-1` ada di tahap S9: semua aplikasi menjawab.

| Bagian | Keadaan |
|---|---|
| Server dasar | Ubuntu 26.04, Docker, firewall, Cockpit, Ubuntu Pro terpasang |
| Akses masuk | SSH hanya lewat Cloudflare Tunnel, hanya dengan kunci; port SSH tertutup dari luar |
| Aplikasi | Versi `b8059475da4f` berjalan: 4 `web`, `exam`, 5 worker, `scheduler`, nginx, PostgreSQL, PgBouncer, 2 Redis |
| Alamat publik | `sigrak.com`, `app.sigrak.com`, `ujian.sigrak.com` terbuka; `admin.sigrak.com` di belakang Cloudflare Access |
| Backup | pgBackRest dan restic ke disk lokal dan ke IDCloudHost (`sigrakprod`, terkunci 30 hari); backup penuh pertama dan latihan pemulihan pertama sudah jalan |
| File aplikasi | File pribadi di IDCloudHost `sigrak-prod-files`; file umum di Cloudflare R2 `sigrak-prod-public` |
| Email | Gmail SMTP dengan App Password; email uji dari konsol sudah masuk. Isiannya masih di `stack.env`, belum dipindah ke konsol (lihat [Memindahkan email ke konsol](#memindahkan-email-ke-konsol)) |
| Keamanan | Lynis sudah mengaudit (indeks 60); pengetatan SSH dan modul kernel sudah dipasang (D-514) |

Yang belum dikerjakan ada di bagian [Pekerjaan yang masih tersisa](#pekerjaan-yang-masih-tersisa).

## Peta besar

Alur dari awal sampai live terdiri dari sembilan tahap. Tahap 1 sampai 9 sudah selesai.

| Tahap | Isi | Hasil |
|---|---|---|
| 1 | Lapisan dasar: `setup.sh`, tunnel, Access, SSH hanya kunci, SSH ditutup dari luar | `check.sh` di S2 |
| 2 | Lapisan SIGRAK: repo di server, `sigrak-setup.sh`, reboot | folder, `stack.env`, CrowdSec, timer |
| 3 | Penyimpanan: bucket IDCloudHost dan R2, kunci akses, Object Lock | tiga bucket siap |
| 4 | Mengisi `stack.env` | konfigurasi lengkap (`config OK`) |
| 5 | Login ke GHCR | server bisa menarik image |
| 6 | Deploy pertama dan backup | aplikasi jalan, backup pertama ada |
| 7 | Akun pemilik konsol dan rute tunnel | S9, situs bisa dibuka |
| 8 | Email lewat konsol | email terkirim |
| 9 | Lynis dan pengetatan | SSH dan modul kernel lebih ketat |

## Istilah yang sering muncul

| Istilah | Artinya |
|---|---|
| tmux | Program yang menjaga pekerjaan di terminal tetap jalan walaupun koneksi SSH putus |
| Cloudflare Tunnel | Jalur dari server ke Cloudflare. Semua orang masuk lewat jalur ini, jadi server tidak perlu membuka port apa pun |
| Cloudflare Access | Penjaga di depan alamat tertentu (`admin.`, `ssh-`, `konsol-`): hanya email yang diizinkan yang bisa lewat |
| `stack.env` | File berisi pengaturan dan rahasia aplikasi di server. Tidak pernah masuk git dan tidak pernah ditempel di chat |
| image | Paket aplikasi siap jalan yang dibuat CI setiap kali ada merge ke `main` |
| tag | Nama 12 karakter untuk satu image, misalnya `b8059475da4f` (12 karakter pertama dari commit) |
| GHCR | GitHub Container Registry, tempat image disimpan |
| deploy | Mengganti aplikasi yang berjalan dengan image bertag tertentu |
| bucket | Wadah file di layanan penyimpanan (IDCloudHost, R2) |
| Object Lock | Kunci di bucket: file tidak bisa dihapus permanen sebelum masa kuncinya habis |
| S0 sampai S9 | Tahap server menurut `check.sh`: S0 baru, S2 siap untuk aplikasi, S9 semua aplikasi menjawab |

## Bekerja di terminal server

### Masuk ke server

Masuk lewat SSH di tunnel (`ssh-sigrak-1.sigrak.com`) dengan Bitvise atau terminal di browser. Port SSH dari internet sudah ditutup. Jalan darurat bila tunnel mati adalah konsol VNC di panel penyedia VPS.

### Memakai tmux

Jalankan pekerjaan yang lama (deploy, `sigrak-setup.sh`, `bench.sh`) di dalam tmux. Bila koneksi putus, pekerjaan tetap jalan.

Membuat sesi baru, atau masuk lagi ke sesi yang sudah ada:

```bash
tmux new -A -s deploy
```

Melihat sesi yang ada:

```bash
tmux ls
```

Keluar sementara tanpa menghentikan sesi: tekan `Ctrl+b`, lepas, lalu tekan `d`.

Pesan `error connecting to /tmp/tmux-1000/default (No such file or directory)` berarti belum ada sesi yang berjalan, bukan tmux tidak terpasang. Sesi tmux selalu hilang setelah server di-reboot.

Jalankan tmux sebagai akun Anda sendiri (tanpa `sudo`), lalu pakai `sudo` di dalamnya. `tmux ls` dan `sudo tmux ls` melihat dua daftar sesi yang berbeda.

### Logout otomatis

Di luar tmux, shell keluar sendiri setelah 15 menit tanpa ketikan (`TMOUT=900`). Itu sebabnya koneksi kadang terasa "putus". Di dalam tmux, aturan ini tidak berlaku.

### Copy dan paste di tmux

tmux menangkap mouse, jadi blok teks langsung hilang dan klik kanan tidak bekerja seperti biasa. Ada tiga cara:

- tahan Shift saat memblok teks atau saat klik kanan untuk paste; di Mac, tahan Option;
- matikan mouse tmux untuk akun Anda dengan perintah di bawah; menggulir layar lalu memakai `Ctrl+b` kemudian `[`, keluar dengan `q`;
- jalankan perintah singkat di luar tmux, lalu copy seperti biasa.

```bash
echo 'set -g mouse off' >> ~/.tmux.conf && tmux source-file ~/.tmux.conf
```

Menyimpan seluruh isi layar sesi `deploy` ke file di home, lalu unduh lewat SFTP:

```bash
tmux capture-pane -p -J -S - -t deploy > ~/deploy-output.txt
```

### Tombol Ctrl di terminal browser

Di terminal yang dibuka lewat browser, beberapa tombol ditangkap browser dan tidak sampai ke server. Contohnya `Ctrl+D` (bookmark). Bila sebuah proses harus dihentikan dan tombol tidak bekerja, hentikan prosesnya dari koneksi SSH kedua dengan `pkill` (lihat [Masalah yang pernah terjadi](#masalah-yang-pernah-terjadi)).

### Mengedit file

`nano` sudah ada di Ubuntu. Simpan dengan `Ctrl+O` lalu Enter, keluar dengan `Ctrl+X`, cari teks dengan `Ctrl+W`.

```bash
sudo nano /opt/apps/sigrak/production/stack.env
```

Neovim baru terpasang bila `sigrak-setup.sh` dijalankan dengan `ADMIN_USER=<nama akun>`.

### Folder milik root

`/opt/apps/sigrak/production` hanya bisa dibuka root, karena di dalamnya ada `stack.env`. `cd` tidak bisa diawali `sudo`, jadi pakai salah satu cara ini:

- tulis jalur lengkap: `sudo /opt/apps/sigrak/production/deploy/server/backup-db.sh production full`;
- atau jalankan semuanya di satu shell root: `sudo bash -c 'cd /opt/apps/sigrak/production && ...'`.

### Tanda `<...>` di perintah

Teks di dalam `<` dan `>` adalah isian, bukan bagian dari perintah. Ganti seluruhnya, termasuk tanda kurungnya. Contoh: `deploy.sh production <tag>` menjadi `deploy.sh production b8059475da4f`. Bila `<tag>` diketik apa adanya, bash menjawab `syntax error near unexpected token`, dan tidak ada yang dijalankan.

## Tahap 1: lapisan dasar

Sudah selesai. Rincian ada di `server-setup-flow.md` bagian A dan `first-ssh-access.md`.

Yang dikerjakan:

- unggah `check.sh` dan `setup.sh` dari `deploy/server/base/` lewat SFTP, lalu jalankan `check.sh`;
- jalankan `setup.sh` dengan `SERVER_NAME=sigrak-1`, `DOMAIN=sigrak.com`, dan `ADMIN_USER=aroemi`;
- buat tunnel `sigrak-1` di Cloudflare, rute `ssh-sigrak-1.` dan `konsol-sigrak-1.`, lalu pasang `cloudflared` sebagai layanan;
- buat aplikasi Access untuk SSH, Cockpit, dan `admin.`;
- pasang kunci SSH, buktikan dari sesi baru, jalankan `setup.sh` lagi supaya login dengan password mati;
- dari sesi SSH lewat tunnel, jalankan `sudo CLOSE_SSH=1 bash setup.sh`, buka sesi baru lewat tunnel, lalu matikan timer pembuka otomatis.

```bash
sudo systemctl stop sigrak-ssh-reopen.timer
```

Hasilnya terlihat di `check.sh`: `SSH port(s) 22 closed from outside` dan `password login off (key-only)`.

## Tahap 2: lapisan SIGRAK

Sudah selesai. Rincian ada di `server-setup-flow.md` bagian B.

Pertama, perbarui repo di server:

```bash
sudo git -C /opt/apps/sigrak/src pull --ff-only
```

Kedua, jalankan `sigrak-setup.sh` di dalam tmux. Tambahkan `ADMIN_USER` supaya akun Anda mendapat zsh dan Neovim:

```bash
sudo ADMIN_USER=aroemi bash /opt/apps/sigrak/src/deploy/server/sigrak-setup.sh
```

Skrip ini membuat folder di `/opt/apps/sigrak`, membuat `stack.env` (hanya bila belum ada), memasang tmux, auditd, Lynis, zram, CrowdSec, dan timer pemeriksaan host. Jalankan dua kali: jalan kedua harus menulis `changes: 0`.

Ketiga, reboot sekali setelah pertama kali dijalankan, supaya pemblokiran balloon memori lewat kernel berlaku:

```bash
sudo reboot
```

Setelah reboot, pastikan pengaturan kernel aktif:

```bash
grep -o 'initcall_blacklist=[^ ]*' /proc/cmdline
```

Hasil yang benar: `initcall_blacklist=virtio_balloon_driver_init`.

## Tahap 3: penyimpanan dan kunci akses

Sudah selesai. Ada tiga bucket. Rincian ada di `backup-dan-pemulihan.md` dan keputusan D-513.

| Bucket | Layanan | Isi | Cara dibuat |
|---|---|---|---|
| `sigrakprod` | IDCloudHost | backup database dan konfigurasi server | lewat skrip, dengan Object Lock COMPLIANCE 30 hari |
| `sigrak-prod-files` | IDCloudHost | file berisi data pribadi murid | di panel, lalu versioning dan lifecycle 30 hari lewat skrip |
| `sigrak-prod-public` | Cloudflare R2 | file tanpa data pribadi (gambar Kabar, aset, peta) | di dasbor Cloudflare |

### Yang perlu diingat tentang IDCloudHost

- Endpoint: `is3.cloudhost.id`, region `us-east-1`.
- Kunci akses berlaku untuk semua bucket di akun. Panel tidak bisa membatasi kunci per bucket. Tetap buat dua kunci terpisah, `sigrak-1-backup` dan `sigrak-1-app`, supaya masing-masing bisa dicabut sendiri.
- Bucket backup harus dibuat lewat API dengan Object Lock. Bucket yang dibuat di panel tidak bisa diberi Object Lock kemudian.
- Mode kunci GOVERNANCE bisa dilewati oleh kunci akun, jadi bucket backup memakai COMPLIANCE: tidak ada yang bisa menghapus versi terkunci sebelum 30 hari, termasuk pemilik akun.
- Pakai aws-cli versi `2.22.35` untuk perintah S3. Versi yang lebih baru ditolak IDCloudHost (`MissingContentLength`, `Content-MD5`).
- Aplikasi SIGRAK sudah disesuaikan: checksum S3 hanya dikirim bila wajib (PR #86).

### Yang perlu diingat tentang R2

- Token R2 bisa dibatasi per bucket. Buat token **Object Read & Write** khusus untuk satu bucket.
- Endpoint: `https://<account id>.r2.cloudflarestorage.com`, region `auto`.
- Biarkan akses publik dan `r2.dev` mati. Domain `peta.sigrak.com` dipasang nanti untuk berkas peta.

## Tahap 4: mengisi stack.env

Sudah selesai. Simpan dulu semua rahasia yang dibuat otomatis (`APP_KEY`, semua `*_PASSWORD`, `BACKUP_PG_CIPHER_PASS`, `BACKUP_RESTIC_PASSWORD`) di password manager. Tanpa dua kunci backup itu, backup tidak bisa dibuka.

```bash
sudo nano /opt/apps/sigrak/production/stack.env
```

Isian yang diisi manusia:

| Kunci | Isi |
|---|---|
| `BACKUP_S3_ENDPOINT` | `is3.cloudhost.id`, tanpa `https://` |
| `BACKUP_S3_REGION` | `us-east-1` |
| `BACKUP_S3_BUCKET` | `sigrakprod` |
| `BACKUP_S3_KEY`, `BACKUP_S3_KEY_SECRET` | kunci `sigrak-1-backup` |
| `STORAGE_PRIVATE_S3_ENDPOINT` | `https://is3.cloudhost.id`, dengan `https://` |
| `STORAGE_PRIVATE_S3_REGION` | `us-east-1` |
| `STORAGE_PRIVATE_S3_BUCKET` | `sigrak-prod-files` |
| `STORAGE_PRIVATE_S3_ACCESS_KEY_ID`, `..._SECRET_ACCESS_KEY` | kunci `sigrak-1-app` |
| `STORAGE_PUBLIC_S3_ENDPOINT` | `https://<account id>.r2.cloudflarestorage.com` |
| `STORAGE_PUBLIC_S3_REGION` | `auto` |
| `STORAGE_PUBLIC_S3_BUCKET` | `sigrak-prod-public` |
| `STORAGE_PUBLIC_S3_ACCESS_KEY_ID`, `..._SECRET_ACCESS_KEY` | token R2 `sigrak-1-public` |
| `CONFIG_PACKAGE_KEY` | kunci paket pengaturan, sama dengan di staging (lihat di bawah) |

Penyimpanan publik (R2) wajib diisi. Tanpa itu, `deploy.sh` berhenti dengan pesan `STORAGE_PUBLIC_S3_… is not set`.

Biarkan semua baris `MAIL_*` dan `SMTP_*` kosong. Email diatur di konsol pada tahap 8 (D-431). Nilai yang diisi di `stack.env` mengalahkan isian konsol, jadi baris ini hanya diisi untuk keadaan khusus, misalnya `MAIL_MAILER=json` saat latihan pemulihan.

`CONFIG_PACKAGE_KEY` menandatangani paket pengaturan yang dipindahkan dari staging ke produksi (D-575). Kunci ini tidak dibuat otomatis karena nilainya harus sama di dua server. Buat sekali saja:

```bash
openssl rand -hex 32
```

Tempel hasilnya ke `stack.env` staging dan `stack.env` produksi, lalu simpan di password manager. Jangan pernah memasukkannya ke git atau chat. Bila kosong, aplikasi tetap berjalan, tetapi ekspor dan impor paket pengaturan ditolak.

Periksa konfigurasi tanpa men-deploy. `APP_TAG` diisi di depan perintah, karena di `stack.env` nilainya ditulis oleh `deploy.sh` sendiri:

```bash
cd /opt/apps/sigrak/src && sudo APP_TAG=<tag> docker compose \
  -p sigrak-production -f deploy/compose.yaml \
  --env-file /opt/apps/sigrak/production/stack.env config --quiet \
  && echo "config OK"
```

## Tahap 5: login ke GHCR

Sudah selesai. Server perlu token GitHub baca-saja untuk menarik image.

Membuat token:

1. Masuk ke GitHub dengan akun `arumiforge`.
2. Buka Settings, lalu Developer settings, Personal access tokens, Tokens (classic).
3. Pilih Generate new token (classic). Isi Note `sigrak-1 ghcr pull`, Expiration 1 year, dan centang hanya `read:packages`.
4. Simpan token (`ghp_…`) di password manager. GitHub hanya menampilkannya sekali.
5. Pasang pengingat di kalender sebelum token kedaluwarsa. Tanpa token, deploy gagal menarik image.

Login di server, lalu tempel token saat diminta `Password:`:

```bash
sudo docker login ghcr.io -u arumiforge
```

## Tahap 6: deploy pertama dan backup

Sudah selesai. Deploy pertama memakan waktu 297 detik.

```bash
sudo /opt/apps/sigrak/src/deploy/server/deploy.sh production b8059475da4f
```

`deploy.sh` mengerjakan, berurutan:

1. Mengambil folder `deploy/` dari commit itu dan memeriksa konfigurasi.
2. Menarik image.
3. Membuat backup database (dilewati pada deploy pertama karena belum ada data).
4. Menyalakan PostgreSQL, PgBouncer, dan kedua Redis, lalu memastikan peran database.
5. Menjalankan migrasi, impor wilayah sampai desa, dan impor serta penerbitan kurikulum.
6. Mengganti `web` dan `exam` satu per satu, jadi situs tidak mati.
7. Menyalakan worker, `scheduler`, dan nginx, lalu menunggu `/healthz`.

Akhir yang benar: `Deployed <tag> to sigrak-production in … s`. Pastikan aplikasi menjawab:

```bash
curl -s http://127.0.0.1:8199/healthz
```

Langsung setelah deploy pertama, pasang backup:

```bash
sudo /opt/apps/sigrak/production/deploy/server/backup-setup.sh production
```

Lalu buat backup penuh pertama, backup file, dan latihan pemulihan pertama:

```bash
sudo /opt/apps/sigrak/production/deploy/server/backup-db.sh production full
```

```bash
sudo /opt/apps/sigrak/production/deploy/server/backup-files.sh production
```

```bash
sudo /opt/apps/sigrak/production/deploy/server/restore-drill.sh production
```

Setelah itu, timer menjalankan backup sendiri setiap hari dan latihan pemulihan setiap bulan.

## Tahap 7: akun pemilik konsol dan rute tunnel

Sudah selesai.

Membuat akun pemilik konsol. Skrip menanyakan nama, email, dan password; password diketik di layar server, lalu disimpan di password manager:

```bash
sudo bash -c 'cd /opt/apps/sigrak/production && docker compose \
  -p sigrak-production -f deploy/compose.yaml --env-file stack.env \
  run --rm web node ace staff:create-owner'
```

Rute tunnel dibuat di Cloudflare: Zero Trust, Networks, Tunnels, tunnel `sigrak-1`, Public Hostname. Semuanya ke HTTP `127.0.0.1:8199`.

| Hostname | Catatan |
|---|---|
| `admin.sigrak.com` | dibuat pertama, setelah aplikasi Access `SIGRAK admin` ada |
| `app.sigrak.com` | publik |
| `ujian.sigrak.com` | publik |
| `sigrak.com` | publik, situs depan |

Saat pertama masuk ke `admin.sigrak.com`, konsol meminta Anda memasang 2FA dengan aplikasi authenticator. Simpan kode cadangannya di password manager.

### Pemilik lupa kata sandi atau kehilangan authenticator

Biasanya Pemilik lain menolong dari halaman Staf di konsol, dengan **Kirim tautan kata sandi** atau **Atur ulang 2FA**. Dua perintah di bawah hanya untuk saat tidak ada Pemilik lain yang bisa masuk. `staff:create-owner` tidak bisa menolong di sini, karena menolak selama masih ada Pemilik yang aktif.

Ganti `<email>` dengan email akun staf yang perlu ditolong. Setiap perintah punya bentuk singkat yang menjalankan perintah panjang yang sama, bila sudah ditambahkan di `~/.zshrc` ([terminal-zsh-neovim.md](terminal-zsh-neovim.md#perintah-singkat)).

Awali setiap perintah di bawah dengan satu spasi, baik bentuk panjang maupun singkatnya, supaya email staf itu tidak tersimpan di riwayat perintah (`~/.zsh_history`). `~/.zshrc` di server memakai `HIST_IGNORE_SPACE`, jadi perintah yang diawali spasi tidak dicatat. Spasi itu hanya menjaga riwayat zsh, karena `sudo` tetap mencatat seluruh baris perintah, termasuk email setelah `--email`, di journal sistem dan `/var/log/auth.log` selama masa simpan log server.

Lupa kata sandi: kirim tautan kata sandi baru.

```bash
sudo bash -c 'cd /opt/apps/sigrak/production && docker compose \
  -p sigrak-production -f deploy/compose.yaml --env-file stack.env \
  run --rm web node ace staff:reset-password --email <email>'
```

Bentuk singkatnya:

```bash
reset-password <email>
```

- Tautan baru dikirim ke email akun itu, dan tautan yang lama tidak berlaku lagi. Akhir yang benar: `New set-password link mailed to <email>; earlier links no longer work`.
- Bila email server belum diatur atau gagal terkirim, perintah menulis `Mail is not set up on this server, so the link was not mailed` atau `The link could not be mailed: …`. Setelah itu tautannya muncul satu kali, dengan batas waktunya dalam WIB (biasanya 7 hari). Salin tautan itu, lalu buka sendiri atau berikan langsung kepada pemilik akun, bukan lewat grup. Setelah menyalinnya, ketik `clear` untuk membersihkan layar terminal. Di dalam tmux, ketik `clear && tmux clear-history` di panel tempat tautan itu muncul, karena tmux masih menyimpan tautan itu di riwayat gulir panel tersebut walaupun layar sudah bersih. `tmux clear-history` hanya membersihkan panel tempat perintah itu diketik. Jangan tempel tautan itu di tempat lain, karena tautan itu membuka halaman atur kata sandi sampai batas waktunya habis. Bila tautannya hilang, jalankan perintah ini lagi.
- Akun yang dinonaktifkan ditolak dengan `This account is disabled; enable it in the console first`, dan tidak ada yang berubah.
- Begitu kata sandi baru disimpan lewat tautan itu, semua sesi akun itu yang masih terbuka di perangkat mana pun berakhir, jadi pemilik akun masuk lagi dengan kata sandi barunya (D-678).

Kehilangan authenticator: atur ulang 2FA.

```bash
sudo bash -c 'cd /opt/apps/sigrak/production && docker compose \
  -p sigrak-production -f deploy/compose.yaml --env-file stack.env \
  run --rm web node ace staff:reset-2fa --email <email>'
```

Bentuk singkatnya:

```bash
reset-2fa <email>
```

- 2FA akun itu dihapus, dan semua sesi masuknya berakhir. Saat masuk berikutnya, konsol meminta memasang 2FA lagi. Akhir yang benar: `2FA reset for <email>; they enrol again at their next sign-in`.
- Bila akun itu belum memakai 2FA, perintah menjawab `This account has no 2FA to reset` dan tidak mengubah apa pun.

Untuk kedua perintah:

- email yang tidak terdaftar ditolak dengan `No staff account with that email`, dan tidak ada yang berubah.
- setiap pemakaian tercatat di log aktivitas tanpa nama staf sebagai pelaku, karena dijalankan dari server. Tautan kata sandi tidak ikut tercatat.

## Tahap 8: email lewat konsol

Sudah selesai, tetapi isian `sigrak-1` masih di `stack.env`. Pindahkan ke konsol dengan langkah di [Memindahkan email ke konsol](#memindahkan-email-ke-konsol).

Semua pengaturan email diisi di konsol, bukan di `stack.env` (D-431). Selama `MAIL_MAILER` di `stack.env` kosong, worker mengirim email dengan isian konsol.

1. Di akun Gmail khusus SIGRAK, nyalakan Verifikasi 2 Langkah.
2. Buka `https://myaccount.google.com/apppasswords`, buat App Password bernama `sigrak-1`. Simpan di password manager.
3. Di `admin.sigrak.com`, buka Integrasi, lalu Email. Isi:

   | Isian | Nilai |
   |---|---|
   | Server SMTP | `smtp.gmail.com` |
   | Port | `587` |
   | Pengamanan | STARTTLS |
   | Nama pengguna | alamat Gmail khusus SIGRAK |
   | Kata sandi aplikasi | App Password Gmail, 16 huruf tanpa spasi |
   | Alamat pengirim | alamat Gmail yang sama |
   | Nama pengirim | `SIGRAK` |

4. Simpan. Perubahan masuk ke Ringkasan perubahan. Sebagai Pemilik, setujui dengan kode 2FA baru.
5. Sumber di bagian Email harus "Dari konsol". Tekan **Kirim email uji**, lalu periksa kotak masuk.

### Memindahkan email ke konsol

Bagian ini untuk `sigrak-1`, yang isian emailnya masih di `stack.env`. Kerjakan berurutan; email tetap terkirim selama perpindahan.

1. Isi bagian Email di konsol seperti langkah 3 dan 4 di atas. App Password yang sekarang ada di password manager boleh dipakai lagi. Selama `MAIL_MAILER` masih terisi, sumbernya tetap "Dari env server" dan isian konsol disimpan dulu.
2. Pilih tag yang akan di-deploy. `deploy.sh` memakai `compose.yaml` dari tag itu, dan baris `stack.env` yang kosong baru dibiarkan kosong oleh versi yang memuat RS-106. Versi lama mengisi `MAIL_MAILER=smtp` tanpa nama pengguna dan kata sandi, sehingga email berhenti terkirim. Ambil perubahan repo, lihat tag yang sedang jalan, lalu periksa tag itu (atau tag yang lebih baru yang akan dipasang):

   ```bash
   sudo git -C /opt/apps/sigrak/src pull --ff-only
   sudo grep '^APP_TAG=' /opt/apps/sigrak/production/stack.env
   sudo git -C /opt/apps/sigrak/src show <tag>:deploy/compose.yaml | grep -E 'MAIL_MAILER|SMTP_HOST'
   ```

   Hasilnya harus seperti ini:

   ```text
       MAIL_MAILER: ${MAIL_MAILER:-}
       SMTP_HOST: ${SMTP_HOST:-}
   ```

   Bila yang muncul `${MAIL_MAILER:-smtp}` atau `${SMTP_HOST:-smtp.gmail.com}`, tag itu terlalu lama. Berhenti di sini dan biarkan `stack.env` apa adanya sampai ada versi yang lebih baru.
3. Kosongkan baris email di `stack.env`:

   ```bash
   sudo nano /opt/apps/sigrak/production/stack.env
   ```

   Hapus nilainya, tetapi biarkan barisnya, sehingga menjadi:

   ```text
   MAIL_MAILER=
   MAIL_FROM_ADDRESS=
   MAIL_FROM_NAME=
   SMTP_HOST=
   SMTP_PORT=
   SMTP_USERNAME=
   SMTP_PASSWORD=
   ```

4. Deploy dengan tag yang sudah diperiksa di langkah 2, supaya kontainer dibuat ulang dan membaca `stack.env` yang baru:

   ```bash
   sudo /opt/apps/sigrak/src/deploy/server/deploy.sh production <tag>
   ```

5. Di Integrasi, lalu Email, sumbernya sekarang "Dari konsol". Tekan **Kirim email uji**, lalu periksa kotak masuk.

Bila email uji gagal, periksa isian di konsol dulu. Jalan darurat: isi lagi baris `stack.env` dari password manager, tambahkan `MAIL_MAILER=smtp`, lalu deploy ulang dengan tag yang sama. Setelah perpindahan berhasil, perbarui salinan `stack.env` di password manager supaya baris emailnya juga kosong.

## Tahap 9: Lynis dan pengetatan

Sudah selesai. Audit pertama: indeks 60, 1 peringatan, 32 saran. Keputusannya di D-514 dan tabel alasannya di `jadwal-perawatan.md`.

Menjalankan audit (berjalan di latar belakang 2 sampai 5 menit, tanpa keluaran di layar):

```bash
sudo systemctl start sigrak-lynis.service
```

Membaca ringkasan dan rinciannya:

```bash
sudo bash -c 'cat /var/log/sigrak/lynis/*/summary.txt | tail -n 40'
```

```bash
sudo grep -E '^(warning|suggestion)' \
  /var/log/sigrak/lynis/2026-12-02/report.dat | cut -d'|' -f1-3
```

`sigrak-setup.sh` sekarang memasang pengetatan SSH (tanpa forwarding, log `VERBOSE`, 3 kali coba masuk) dan mencegah modul `dccp`, `sctp`, `rds`, `tipc`, serta USB storage dimuat. Setelah menjalankannya, uji dari koneksi SSH baru, dan jangan tutup koneksi lama sebelum berhasil:

```bash
sudo -v && echo "SSH dan sudo OK"
```

Bila koneksi baru gagal, kembalikan dari koneksi lama:

```bash
sudo rm /etc/ssh/sshd_config.d/10-sigrak.conf && sudo systemctl reload ssh
```

Peringatan Lynis tentang paket rentan diatasi dengan:

```bash
sudo apt update && sudo apt upgrade
```

## Pekerjaan rutin

### Memasang versi baru setelah ada merge

Merge ke `main` tidak otomatis masuk ke server. Anda yang memutuskan kapan deploy (D-483).

Pertama, tunggu CI membangun image, sekitar 5 sampai 10 menit setelah merge. Bila pemindaian keamanan gagal, image tidak dikirim ke GHCR dan tidak bisa di-deploy.

Kedua, ambil perubahan dan lihat tag-nya:

```bash
sudo git -C /opt/apps/sigrak/src pull --ff-only
```

```bash
sudo git -C /opt/apps/sigrak/src log -1 --format='%h %s' --abbrev=12
```

Bentuk singkat kedua perintah itu adalah `latest-tag` ([terminal-zsh-neovim.md](terminal-zsh-neovim.md#perintah-singkat)). Hasilnya satu baris, yaitu tag 12 karakter lalu judul commit.

Tag juga terlihat di GitHub: tab Actions, run Image teratas untuk `main`. Deploy tag itu hanya bila run Image untuk commit itu sudah hijau.

Ketiga, deploy di dalam tmux. Keluarannya ikut disimpan ke file:

```bash
sudo /opt/apps/sigrak/src/deploy/server/deploy.sh production <tag> \
  2>&1 | tee ~/deploy-$(date +%F-%H%M).txt
```

Bentuk singkatnya:

```bash
deploy production <tag> 2>&1 | tee ~/deploy-$(date +%F-%H%M).txt
```

Keempat, pastikan `revision` di `/healthz` sama dengan tag baru:

```bash
curl -s http://127.0.0.1:8199/healthz
```

Deploy ulang dengan tag yang sama juga aman, misalnya setelah mengubah `stack.env`. Lama prosesnya sekitar 2 sampai 6 menit.

Tidak setiap merge perlu di-deploy. Merge yang hanya mengubah dokumen atau skrip server tidak mengubah aplikasi; untuk skrip server, cukup `sudo git -C /opt/apps/sigrak/src pull --ff-only` lalu jalankan skripnya.

### Kembali ke versi sebelumnya

```bash
sudo /opt/apps/sigrak/src/deploy/server/deploy.sh production --rollback
```

Bentuk singkatnya: `deploy production --rollback`.

Rollback tidak memundurkan migrasi database. Bila skema harus mundur, pulihkan dari backup (`backup-dan-pemulihan.md`).

### Memeriksa kesehatan server

```bash
sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh
```

Hasil yang diharapkan: `State: S9 Live: every app answers`. Baris `[--]` berarti belum dikerjakan; baris `[!!]` berarti perlu perhatian.

Pemeriksaan khusus SIGRAK saja:

```bash
sudo /opt/apps/sigrak/check-app
```

### Setelah skrip server berubah

```bash
sudo git -C /opt/apps/sigrak/src pull --ff-only
```

```bash
sudo bash /opt/apps/sigrak/src/deploy/server/sigrak-setup.sh
```

Jalan kedua harus `changes: 0`.

## Masalah yang pernah terjadi

| Gejala | Penyebab | Jalan keluar |
|---|---|---|
| `tmux ls`: `error connecting to /tmp/tmux-1000/default` | belum ada sesi tmux | `tmux new -A -s deploy` |
| Blok teks di tmux langsung hilang, klik kanan tidak bisa | tmux menangkap mouse | tahan Shift, atau matikan mouse tmux |
| `nvim` tidak ada | `sigrak-setup.sh` dijalankan tanpa `ADMIN_USER` | pakai `nano`, atau jalankan ulang dengan `ADMIN_USER=aroemi` |
| `cd: /opt/apps/sigrak/production: Permission denied` | folder milik root | jalur lengkap dengan `sudo`, atau `sudo bash -c 'cd … && …'` |
| `syntax error near unexpected token` | `<tag>` diketik apa adanya | ganti `<tag>` dengan tag sebenarnya |
| `NoSuchBucket` untuk semua bucket | nama bucket salah ketik, atau bucket sudah dihapus | tampilkan daftar bucket yang terlihat oleh kunci itu, lalu pakai nama yang ada |
| `MissingContentLength`, `Content-MD5` dari IDCloudHost | cara checksum baru di aws-cli dan AWS SDK | aws-cli `2.22.35`; aplikasi sudah diperbaiki (PR #86) |
| `object lock configuration can't be set` | bucket dibuat di panel | buat bucket backup lewat skrip dengan Object Lock |
| GOVERNANCE bisa dilewati (`--bypass-governance-retention`) | kunci akun IDCloudHost punya izin itu | pakai COMPLIANCE (D-513) |
| `STORAGE_PUBLIC_S3_… is not set` saat deploy | R2 belum diisi | buat bucket dan token R2, isi `stack.env` |
| `APP_TAG is not set` saat cek konfigurasi | `APP_TAG` diisi oleh `deploy.sh` | tambahkan `APP_TAG=<tag>` di depan perintah |
| `backup-setup.sh: command not found` | dijalankan sebelum deploy pertama | deploy dulu, baru `backup-setup.sh` |
| Image tidak ada di GHCR setelah merge | pemindaian Trivy menemukan celah HIGH | perbaiki lewat PR (PR #87 untuk OpenSSL), deploy tag yang lolos |
| Deploy berhenti setelah `pgbouncer Healthy` dan tidak bergerak | `compose exec` menunggu input saat keluaran dialirkan ke `tee` di bawah sudo-rs | sudah diperbaiki (PR #88); bila terjadi lagi, lihat langkah di bawah |
| `Ctrl+C` atau `Ctrl+D` tidak berpengaruh | browser atau sudo-rs tidak meneruskan tombol | hentikan proses dari koneksi kedua dengan `pkill` |
| `sigrak-setup.sh` selalu melaporkan perubahan folder `status` | backup memakai mode 755, setup memakai 750 | sudah diperbaiki (PR #89) |
| Commit policy gagal di PR | footer "Generated by Claude Code" di deskripsi PR | edit deskripsi PR dan hapus footer itu |

### Bila deploy macet

Situs tetap aman selama deploy macet, karena kontainer lama terus melayani.

Pertama, dari koneksi SSH kedua, lihat apa yang sedang berjalan:

```bash
pgrep -af 'deploy.sh|docker compose'
```

Kedua, bila ada proses `docker compose … exec` atau `run` yang menunggu, hentikan proses itu saja. Ganti isian dengan sebagian perintah yang terlihat di hasil `pgrep`:

```bash
sudo pkill -9 -f '<sebagian perintah compose yang macet>'
```

`deploy.sh` lalu berhenti dengan rapi: `[!!] deploy of <tag> stopped`, folder rilis dikembalikan, dan `stack.env` tetap menyebut tag lama.

Ketiga, jalankan deploy lagi di tmux. Deploy aman diulang.

## Pekerjaan yang masih tersisa

| Pekerjaan | Kenapa | Perkiraan waktu | Panduan |
|---|---|---|---|
| CrowdSec ke Cloudflare: IP list `sigrak_blokir`, aturan WAF, token | sekarang blokir CrowdSec hanya berlaku lokal | 15 menit | `server-setup-flow.md`, bagian CrowdSec |
| Salinan bulanan backup ke R2 (`BACKUP_COPY_*`, bucket lock 60 hari) | lapis kedua backup di penyedia lain | 15 menit | `backup-dan-pemulihan.md`, Salinan bulanan |
| Proyek `sigrak-ops`: GlitchTip, Uptime Kuma, Netdata, Portainer, PgHero, Backrest | sekarang masalah hanya terlihat bila dicek manual | 1 sampai 2 jam | `pemantauan.md` |
| Heartbeat Better Stack (`BETTERSTACK_HEARTBEAT_*`) | peringatan bila backup berhenti | 15 menit | `backup-dan-pemulihan.md` |
| Peta di `peta.sigrak.com` dan `node ace maps:publish` | fitur peta | 30 menit | `cloudflare-access.md`, bagian 11 |
| Uji kekuatan (`bench.sh`) dan uji beban | belum ada laporan `bench.sh` di server; angka untuk memeriksa replika dan memori | 1 jam | `uji-kekuatan-server.md` |
| VPS staging `sigrak-staging` di `sigrak.web.id` | deploy dicoba di staging dulu sebelum produksi | setengah hari | `server-setup-flow.md`, VPS staging |
| VPS cadangan `sigrak-2` | jalan keluar bila `sigrak-1` hilang | setengah hari | `pemulihan-darurat.md` |
| Rentang alamat Docker (D-681): `setup.sh` sekarang, Docker dimulai ulang di jendela perawatan | jaringan aplikasi lain tidak boleh menutupi subnet tetap SIGRAK, karena deploy SIGRAK bisa gagal | 15 menit, lalu 15 menit di jendela perawatan | `aplikasi-lain.md`, Menerapkan rentang alamat di `sigrak-1` |
| Memindahkan email ke konsol (D-431) | isian email `sigrak-1` masih di `stack.env` | 15 menit | [Memindahkan email ke konsol](#memindahkan-email-ke-konsol) |

## Apa saja yang disimpan di password manager

Simpan setiap nilai ini di password manager, dengan nama yang jelas:

- password `sudo` akun `aroemi` (juga untuk Cockpit);
- kunci SSH pribadi (file kunci dan passphrase-nya);
- isi `stack.env` yang dibuat otomatis: `APP_KEY`, semua `*_PASSWORD`, `BACKUP_PG_CIPHER_PASS`, `BACKUP_RESTIC_PASSWORD`;
- `CONFIG_PACKAGE_KEY`, satu nilai untuk staging dan produksi;
- kunci IDCloudHost `sigrak-1-backup` dan `sigrak-1-app`;
- token R2 `sigrak-1-public` beserta account ID Cloudflare;
- token GHCR `sigrak-1 ghcr pull` dan tanggal kedaluwarsanya;
- App Password Gmail `sigrak-1`;
- akun pemilik konsol SIGRAK: email, password, dan kode cadangan 2FA;
- token Ubuntu Pro.

Jangan pernah menempel nilai-nilai ini di chat, di git, atau di tiket.

## Perintah cepat

| Keperluan | Perintah |
|---|---|
| Masuk ke sesi tmux | `tmux new -A -s deploy` |
| Keluar sementara dari tmux | `Ctrl+b`, lalu `d` |
| Status server | `sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh` |
| Status SIGRAK saja | `sudo /opt/apps/sigrak/check-app` |
| Aplikasi menjawab? | `curl -s http://127.0.0.1:8199/healthz` |
| Ambil perubahan repo | `sudo git -C /opt/apps/sigrak/src pull --ff-only` |
| Deploy | `sudo /opt/apps/sigrak/src/deploy/server/deploy.sh production <tag>` |
| Rollback | `sudo /opt/apps/sigrak/src/deploy/server/deploy.sh production --rollback` |
| Riwayat deploy | `sudo tail /opt/apps/sigrak/production/deploys.log` |
| Kontainer yang jalan | `sudo docker ps --format '{{.Names}}\t{{.Status}}'` |
| Edit pengaturan | `sudo nano /opt/apps/sigrak/production/stack.env` |
| Backup database penuh | `sudo /opt/apps/sigrak/production/deploy/server/backup-db.sh production full` |
| Latihan pemulihan | `sudo /opt/apps/sigrak/production/deploy/server/restore-drill.sh production` |
| Lapisan SIGRAK | `sudo bash /opt/apps/sigrak/src/deploy/server/sigrak-setup.sh` |
| Audit Lynis | `sudo systemctl start sigrak-lynis.service` |

Bentuk singkat untuk `check`, `check-app`, deploy, rollback, tag terbaru, dan atur ulang kata sandi atau 2FA staf: [terminal-zsh-neovim.md](terminal-zsh-neovim.md#perintah-singkat).
