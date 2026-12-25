# Jadwal perawatan rutin

Daftar pemeriksaan harian, mingguan, bulanan, tiga bulanan, dan tahunan untuk VPS produksi `sigrak-1`, VPS cadangan `sigrak-2`, dan layanan di sekitarnya. Sebagian besar sudah berjalan otomatis dan mengirim peringatan; tugas manusia adalah memastikan peringatan itu memang datang dan membaca hasilnya.

Bila sebuah pemeriksaan menemukan masalah, pindah ke [runbook-insiden.md](runbook-insiden.md). Untuk perintah `dc` dan `$PORT`, jalankan dulu blok "Persiapan di terminal" di runbook itu.

## Waktu yang aman untuk perawatan

Sekolah memakai SIGRAK pada jam pelajaran. Pekerjaan yang bisa mengganggu (reboot, upgrade Docker atau PostgreSQL, deploy besar) dikerjakan di jendela perawatan resmi: **Sabtu, 21.00–23.00 WIB** (D-465).

Hindari juga:

- hari ujian TKA dan ANBK;
- minggu penyusunan dan pembagian rapor (biasanya Desember dan Juni);
- minggu pertama tahun ajaran baru (Juli).

Perawatan yang terlihat oleh pengguna diumumkan di halaman status **2 hari sebelumnya** ([halaman-status.md](halaman-status.md)).

## Ringkasan

| Kapan         | Yang dikerjakan                                                                                                                 | Kira-kira     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Setiap hari   | baca peringatan, heartbeat hijau, error baru di GlitchTip                                                                       | 5 menit       |
| Setiap minggu | `check.sh` dan `check-app`, disk, update sistem, PR Renovate, query lambat, CrowdSec                                            | 30 menit      |
| Setiap bulan  | hasil latihan pemulihan, salinan backup bulanan, tinjau kunci SSH dan grup Access, update terjadwal, sertifikat, uji peringatan | 2 jam         |
| Tiga bulan    | Lynis, latihan pindah ke VPS cadangan, tinjau aturan WAF, kapasitas, dan akun di GitHub/Cloudflare                              | setengah hari |
| Setiap tahun  | tinjau versi besar, perpanjangan domain, target pemulihan, jadwal ini sendiri                                                   | 1 hari        |

Catat setiap pemeriksaan bulanan, tiga bulanan, dan tahunan di proyek **"Ops"** di `sigrak-plane` (D-440, D-465), satu kartu per perawatan: tanggal, siapa, hasil, tindak lanjut. Kartu tidak boleh berisi rahasia (kunci, password, token, isi `stack.env`) atau data pribadi.

## Setiap hari

Tidak perlu masuk ke server bila semua hijau.

1. **Baca peringatan** di kanal Slack setiap alat (Better Stack, Uptime Kuma, Netdata, GlitchTip). Setiap peringatan yang belum selesai dijadikan insiden atau tugas.
2. **Better Stack**: semua monitor naik, semua heartbeat hijau (backup, WAL, latihan pemulihan, `check-app`). Heartbeat yang terlambat ditangani di [runbook-insiden.md](runbook-insiden.md) bagian "Backup atau WAL terlambat".
3. **GlitchTip**: lihat error baru sejak kemarin. Error yang mengenai banyak pengguna dibuatkan tugas untuk pengembang.

## Setiap minggu

### Kesehatan server

```bash
sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh   # alias: check
sudo /opt/apps/sigrak/check-app
```

Hasil yang diharapkan: `State: S9`, `check-app` tanpa baris `[!!]`. Jalankan `check.sh` juga di `sigrak-2` supaya VPS cadangan tetap siap.

Bila `check.sh` menampilkan `[!!] Network ... covers part of SIGRAK's fixed subnets`, ada aplikasi lain yang jaringannya menutupi subnet tetap SIGRAK. Pemilik aplikasi itu membuat ulang jaringannya ([aplikasi-lain.md](aplikasi-lain.md#menerapkan-rentang-alamat-di-sigrak-1)).

### Disk dan log

```bash
df -h /
docker system df
sudo journalctl --disk-usage
```

- Disk tersisa minimal 25%. Lihat juga tren disk di Netdata: bila turun terus, rencanakan dengan pemilik sebelum habis.
- Bersihkan image tanpa tag dan build cache: `docker image prune` dan `docker builder prune`. Image sebelumnya tetap disimpan untuk rollback.

### Update sistem

Update keamanan Ubuntu terpasang otomatis setiap hari. Periksa hasilnya:

```bash
sudo tail -n 30 /var/log/unattended-upgrades/unattended-upgrades.log
cat /var/run/reboot-required 2>/dev/null
sudo needrestart -r l
sudo pro status
```

- `reboot-required` ada: Livepatch biasanya sudah menambal kernel, jadi reboot cukup di jendela perawatan berikutnya. Setelah reboot, jalankan `check.sh` dan `check-app`.
- `needrestart` menyebut layanan sistem: restart layanan itu di jendela perawatan.

### Aplikasi dan keamanan

- **PR Renovate**: baca daftar PR baru. Patch keamanan yang mendesak (Trivy menandai celah berat) dikerjakan minggu ini; patch biasa dikumpulkan untuk update bulanan (D-412).
- **PgHero** (lewat "SIGRAK ops"): query paling lambat dan saran indeks. Catat yang baru muncul untuk pengembang.
- **CrowdSec** (kontainer `sigrak-crowdsec`): `docker compose -p sigrak-crowdsec exec crowdsec cscli decisions list` dan `... exec crowdsec cscli alerts list`. Lonjakan besar atau blokir yang salah sasaran (sekolah sendiri ikut terblokir) dilaporkan ke pengembang; IP sekolah yang salah terblokir dibuka lalu ditambahkan di konsol, Daftar IP sekolah ([sekolah-satu-ip.md](sekolah-satu-ip.md)).
- **Backrest**: snapshot terakhir berhasil untuk produksi dan staging.

## Setiap bulan

### Backup dan latihan pemulihan

1. **Latihan pemulihan otomatis** (D-430) berjalan sekali sebulan: backup terbaru dipulihkan ke kontainer PostgreSQL sementara (atau ke `sigrak-2` setelah VPS cadangan siap), datanya diperiksa, lalu kontainer dihapus. Periksa:
    - heartbeat latihan pemulihan di Better Stack hijau;
    - `check-app` menampilkan tanggal latihan terakhir bulan ini;
    - laporan latihan: baris terakhir `sudo tail /opt/apps/sigrak/production/backups/state/restore-drill.log` dan `backups/state/restore-drill.json` (lama pemulihan, label backup, jumlah migrasi dan baris dibanding database yang berjalan). Salin ringkasannya ke kartu "Ops" bulan ini.
2. **Pulihkan satu file konfigurasi** dari restic lewat Backrest ke folder sementara (misalnya `/opt/apps/sigrak/production/deploys.log`), buka, lalu hapus salinan sementara itu. Ini membuktikan backup restic, bukan hanya database. File unggahan aplikasi ada di bucket (D-484) dan dilindungi versioning penyedia, bukan restic ([backup-dan-pemulihan.md](backup-dan-pemulihan.md)).
3. **Salinan bulanan** (D-404, D-484): `sigrak-backup-copy@production.timer` menyalin backup terenkripsi ke R2 setiap tanggal 1 dan membacanya ulang (`backups/state/last-copy.json`). Setelah itu pemilik mengunduh salinan bulan ini ke disknya sendiri seperti di [backup-dan-pemulihan.md](backup-dan-pemulihan.md) bagian "Salinan bulanan". Pastikan keduanya bertanggal bulan ini.
4. **Kunci bucket** (D-430): di panel IDCloudHost dan dasbor R2, aturan kunci dan masa simpan masih sesuai (7 hari lokal, 30 hari luar server, salinan bulanan sesuai `BACKUP_COPY_KEEP`). Prune restic dan expire pgBackRest bulan ini tidak gagal (`sudo journalctl -u 'sigrak-backup*' --since -31d | grep -i error`).

### Kunci SSH dan grup Access

Dikerjakan setiap bulan (D-432).

```bash
sudo bash -c 'for f in /root/.ssh/authorized_keys /home/*/.ssh/authorized_keys; do echo "== $f"; ssh-keygen -lf "$f"; done'
getent group sudo
```

1. Cocokkan sidik jari kunci di **setiap** server (`sigrak-1`, `sigrak-2`) dengan daftar kunci di password manager. Kunci yang tidak ada di daftar, atau milik orang yang sudah tidak bekerja, dihapus.
2. Cloudflare Zero Trust → **Access → Access groups**: anggota grup untuk `Server sigrak`, `SIGRAK admin`, `SIGRAK staging`, dan `SIGRAK ops` masih benar. Orang yang keluar dihapus dan sesinya dicabut (Access → Users).
3. Panel admin SIGRAK: daftar akun staf internal masih benar.

Langkah orang masuk dan keluar: [cloudflare-access.md](cloudflare-access.md) bagian 6.

### Update terjadwal

Dikerjakan di jendela perawatan, staging dulu lalu produksi dengan image yang sama ([compose-and-processes.md](compose-and-processes.md)).

1. **Patch aplikasi dan image** dari PR Renovate yang terkumpul bulan ini (D-412): gabungkan, deploy ke staging, periksa, lalu produksi. Selama VPS staging belum ada dan produksi belum punya pengguna, boleh langsung ke produksi (D-692).
2. **Paket dari repositori pihak ketiga** (Docker, cloudflared, PostgreSQL client) tidak selalu ikut update otomatis:

    ```bash
    sudo apt update
    apt list --upgradable
    ```

    Upgrade Docker Engine hanya di jendela perawatan. `live-restore` (dari `setup.sh`) menjaga kontainer tetap jalan, tetapi tetap jalankan `check-app` sesudahnya.

3. **Layanan ops** di proyek `sigrak-ops` dan Portainer: pasang versi stabil terbaru lewat PR Renovate bila file compose-nya di repo. Portainer selalu terbaru karena dia memegang Docker socket (D-425).
4. Ulangi `check.sh` sampai `S9`.

### Sertifikat dan domain

TLS berakhir di Cloudflare (D-414); server tidak menyimpan sertifikat sendiri.

- Dasbor Cloudflare → **SSL/TLS → Edge Certificates**: Universal SSL untuk `sigrak.com` dan `*.sigrak.com` berstatus **Active**, mode SSL **Full**, **Always Use HTTPS** menyala.
- `status.sigrak.com`: sertifikat dari Better Stack masih berlaku (buka di browser, lihat ikon gembok).
- Tanggal habis domain `sigrak.com` lebih dari 60 hari lagi dan perpanjangan otomatis menyala.

### Pemantauan dan peringatan

- Kirim notifikasi uji dari setiap alat dan pastikan sampai di Slack: Better Stack ([halaman-status.md](halaman-status.md)), Uptime Kuma (tombol **Test**), Netdata (perintah uji), dan GlitchTip (**⋮ → Send test** pada penerima webhook). Caranya di [pemantauan.md](pemantauan.md#9-perawatan).
- Daftar monitor dan heartbeat di Better Stack masih sesuai dengan layanan yang berjalan (paket gratis: 10 monitor, 10 heartbeat).
- Netdata: retensi tidak memakan disk lebih dari yang direncanakan.

### Catatan keamanan

```bash
sudo aureport --summary --start this-month
sudo ausearch -k sigrak-root-cmd --start this-month -i | tail -50   # also: sigrak-etc, sigrak-ssh-keys, sigrak-docker
```

- auditd: pemakaian sudo, perubahan `/etc`, kunci SSH, dan Docker socket bulan ini cocok dengan pekerjaan yang memang dilakukan tim.
- Cloudflare → **Security → Events**: aturan WAF (termasuk `CrowdSec`) bekerja dan tidak memblokir atau menantang sekolah. Paket Free tidak memakai rate limit untuk `/masuk` (D-680).

## Setiap tiga bulan

1. **Lynis** (D-427): jalankan, simpan hasilnya dengan tanggal, bandingkan skor dan peringatan dengan hasil sebelumnya.

    `sigrak-lynis.timer` menjalankannya sendiri setiap tiga bulan dan menyimpan hasilnya di `/var/log/sigrak/lynis/<tanggal>/` beserta perbandingannya dengan audit sebelumnya. Menjalankan sekarang dan membaca ringkasannya:

    ```bash
    sudo systemctl start sigrak-lynis.service
    sudo bash -c 'cat "$(ls -d /var/log/sigrak/lynis/*/ | tail -n 1)summary.txt"'
    ```

    Melihat semua peringatan dan saran:

    ```bash
    sudo bash -c 'grep -E "^(warning|suggestion)" "$(ls -d /var/log/sigrak/lynis/*/ | tail -n 1)report.dat"' | cut -d'|' -f1-3
    ```

    Audit pertama di `sigrak-1` (2 Desember 2026): indeks 60, 1 peringatan, 32 saran (D-514). Saran yang sudah diterapkan `sigrak-setup.sh`: SSH tanpa *forwarding* dan X11, log `VERBOSE`, 3 kali coba masuk, sesi mati diputus setelah 10 menit (SSH-7408), serta protokol `dccp`, `sctp`, `rds`, `tipc`, dan USB storage tidak bisa dimuat (NETW-3200, USB-1000). Saran berikut **sengaja tidak diikuti**, jadi akan muncul lagi di setiap audit:

    | Saran Lynis | Alasan tidak diikuti |
    |---|---|
    | DEB-0880 fail2ban | SSH tertutup dari luar; CrowdSec membaca log nginx dan memblokir lewat Cloudflare (D-427, D-496) |
    | SSH-7408 `Port`, `PermitRootLogin` | port tidak terbuka dari luar; root tetap bisa masuk dengan kunci untuk darurat |
    | SSH-7408 `MaxSessions 2`, `TCPKeepAlive no` | Bitvise membuka terminal dan SFTP di satu koneksi; sesi mati sudah diputus oleh `ClientAlive*` |
    | BOOT-5122 password GRUB | jalan darurat lewat konsol VNC penyedia tidak boleh terhalang |
    | AUTH-9230, 9262, 9282, 9286, 9328 (aturan password, umask) | masuk hanya dengan kunci; password hanya untuk `sudo` dan Cockpit, disimpan di pengelola kata sandi; masa berlaku paksa tidak dianjurkan lagi |
    | FILE-6310 partisi terpisah | VPS dengan satu disk; `check-app` mengawasi sisa disk |
    | DEB-0280, 0810, 0811, PKGS-7370, 7394 (paket bantu apt) | update keamanan berjalan otomatis lewat unattended-upgrades dan Ubuntu Pro |
    | LOGG-2154 log ke server lain | menunggu `sigrak-ops` dan Better Stack |
    | ACCT-9622, FINT-4350, HRDN-7222, HRDN-7230 | auditd sudah mencatat perintah root dan perubahan `/etc`; image dipindai Trivy |
    | BANN-7126, 7130, BOOT-5180, BOOT-5264, NAME-4028, TOOL-5002, LOGG-2190 | tidak menambah perlindungan untuk server di belakang tunnel |

    Yang tetap ditindaklanjuti setiap audit: **peringatan** (misalnya PKGS-7392, paket rentan: jalankan `sudo apt update && sudo apt upgrade` pada jam sepi) serta KRNL-6000 dan FILE-7524 (baca rinciannya di `/var/log/lynis.log` di folder audit).

    Jalankan di `sigrak-1` dan `sigrak-2`. Peringatan baru dibuatkan tugas.

2. **Latihan pindah ke VPS cadangan** (D-405): pulihkan produksi ke `sigrak-2` mengikuti [pemulihan-darurat.md](pemulihan-darurat.md) bagian "Latihan", ukur waktunya (target di bawah 1 jam), periksa aplikasi lewat `127.0.0.1` di `sigrak-2` tanpa memindahkan hostname, lalu bersihkan. Hostname produksi tidak dipindah saat latihan kecuali pemilik memutuskannya dan sekolah diberi tahu.
3. **Akun dan token di layanan luar**:
    - GitHub: kolaborator repo, deploy key (`github-sigrak`; server tidak punya deploy key Fondasi, D-490), Actions secrets, token GHCR dan tanggal kedaluwarsanya;
    - Cloudflare: anggota akun dan token API (termasuk token situs catatan, D-436);
    - Better Stack, Slack, penyedia AI, penyedia VPS: siapa saja yang punya akses.
4. **Kapasitas**: bandingkan CPU, RAM, dan disk tiga bulan terakhir di Netdata dengan pembagian di [compose-and-processes.md](compose-and-processes.md). Jumlah salinan atau penyetelan PostgreSQL (pgtune, D-429) diubah lewat PR.
5. **Aturan WAF dan CrowdSec**: masih sesuai dengan serangan yang terlihat; aturan yang tidak pernah terpakai di paket Free dipertimbangkan untuk diganti. Daftar putih IP sekolah di CrowdSec ditinjau: IP yang sudah tidak dipakai sekolahnya dihapus ([sekolah-satu-ip.md](sekolah-satu-ip.md)).
6. **Panduan ini**: perintah di runbook dan jadwal ini masih benar. Perbaiki yang sudah berubah.

## Setiap tahun

1. **Versi besar** (D-412): Node LTS baru (pindah dalam 6 bulan setelah rilis LTS), PostgreSQL versi besar baru (produksi menunggu minimal x.1), Redis, nginx mainline (D-414), Ubuntu LTS berikutnya. Setiap upgrade besar punya rencana sendiri, dicoba di staging atau `sigrak-2` dulu, dan dikerjakan di tmux.
2. **Domain dan langganan**: perpanjangan `sigrak.com`, paket Better Stack, Ubuntu Pro masih terpasang di kedua VPS (`sudo pro status`).
3. **Target pemulihan** (D-404, D-405): apakah 7 hari lokal, 30 hari luar server (IDCloudHost), RPO 5 menit, dan RTO 1 jam masih cocok dengan ukuran data dan kebutuhan sekolah.
4. **Kunci yang berumur panjang**: pertimbangkan mengganti token GHCR dan deploy key mengikuti tabel di [runbook-insiden.md](runbook-insiden.md) bagian "Kunci bocor", di luar musim sibuk sekolah.
5. **Jadwal ini**: apa yang tidak pernah menemukan masalah, apa yang kurang. Perubahan dicatat di `docs/agent/decisions/operations.md` bila mengubah keputusan.

## Nilai yang belum ditentukan

Semua tanda dari R3 sudah diisi (R3-09). Penyedia kedua untuk salinan bulanan kini R2 (D-484); disk milik pemilik tetap salinan ketiga.
