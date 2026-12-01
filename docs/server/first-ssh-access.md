# Akses SSH pertama: dari password ke kunci, lalu hanya lewat tunnel

VPS baru biasanya diberi alamat, port SSH, username, dan password. VPS SIGRAK sekarang punya satu IPv4 publik dan konsol VNC dari penyedia (D-496). Konsol VNC adalah jalan darurat bila SSH tidak bisa dipakai, tetapi lambat dan tidak nyaman, jadi jangan sampai harus memakainya. Satu kesalahan di pengaturan SSH atau firewall tetap bisa mengunci kita di luar. Aturan panduan ini: **setiap perubahan diuji dari sesi baru sebelum sesi lama ditutup.**

Memakai Bitvise di Windows? Ikuti juga [bitvise.md](bitvise.md); langkahnya sama.

## 0. Sebelum mulai (di laptop)

- Simpan data dari penyedia di password manager: alamat, **port SSH** (biasanya 22; VPS NAT memakai port khusus), username, password.
- Cari tahu cara membuka **konsol VNC** di panel penyedia dan coba sekali selagi semuanya masih normal. Tanyakan juga ke support, secara tertulis: apakah mereka bisa reset password atau punya mode rescue? Catat jawabannya di samping data tadi.
- Buat kunci sekali saja, dengan passphrase (langkah lengkap untuk Windows, Bitvise, macOS/Linux: [ssh-key.md](ssh-key.md)):

  ```bash
  ssh-keygen -t ed25519 -C "<name>-<device> sigrak"
  ```

  (Windows: perintah yang sama di PowerShell, atau Client key manager di Bitvise.)
- Simpan **kunci kedua** di perangkat lain atau sebagai ekspor terenkripsi di password manager, untuk jaga-jaga bila laptop hilang.

## 1. Login pertama

1. `ssh -p <port> <user>@<address>`
2. Langsung ganti password dari penyedia: `passwd`. Pakai password panjang dan acak, simpan di password manager.
3. Bila user bukan root, cek sudo: `sudo -v`.
4. Jalankan tmux: `tmux new -s setup` (lihat [terminal-safety.md](terminal-safety.md)).
5. **Buka jendela terminal kedua dan login juga.** Satu sesi selalu dibiarkan terbuka sebagai tali pengaman selama seluruh proses.
6. Biarkan update keamanan otomatis pertama selesai (`setup.sh` menunggunya; jangan pernah mematikan `unattended-upgr`). Satu kali reboot sekarang, selagi belum ada yang diubah, aman; setelah itu reboot hanya bila SSH dan firewall sudah terbukti aman.

## 2. Pasang kunci, buktikan, baru matikan password

1. Dari laptop:

   ```bash
   ssh-copy-id -p <port> <user>@<address>
   ```

   Windows PowerShell:

   ```powershell
   type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh -p <port> <user>@<address> "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
   ```

2. **Uji di terminal baru**, paksa memakai kunci:

   ```bash
   ssh -p <port> -o PreferredAuthentications=publickey <user>@<address>
   ```

3. Unggah `check.sh` dan `setup.sh` dari `deploy/server/base/` di repo SIGRAK (lewat SFTP), lalu ikuti [server-setup-flow.md](server-setup-flow.md). Unggah juga `bench.sh` dari `deploy/server/` dan jalankan uji kekuatan lebih dulu ([uji-kekuatan-server.md](uji-kekuatan-server.md)). `setup.sh` punya pengaman: port SSH tetap terbuka sampai Anda sendiri menutupnya setelah SSH lewat tunnel terbukti (bagian 3), login password baru dimatikan setelah kunci terbukti, sshd hanya di-*reload* dan tidak pernah di-restart, pengaturan jaringan tidak disentuh. Dengan `ADMIN_USER=<nama>` skrip ini juga membuat akun admin pribadi dengan sudo dan menyalin kunci root ke akun itu; uji login dengan akun itu ([akun-admin.md](akun-admin.md)).
4. Jalankan `setup.sh` sekali lagi **dari sesi yang login memakai kunci**: login password mati.
5. Uji login baru dengan kunci sekali lagi. **Baru setelah itu tutup sesi lama.**

## 3. SSH lewat tunnel, lalu tutup port SSH dari luar

1. Siapkan Cloudflare Tunnel ([cloudflare-access.md](cloudflare-access.md)) dengan `ssh-<label>.` (SSH lewat Cloudflare Access) dan `konsol-<label>.` (Cockpit, terminal di browser).
2. Buktikan SSH lewat tunnel dari laptop: login lewat `ssh-<label>.` dengan kunci. Coba juga Cockpit.
3. Karena VPS punya IPv4 publik, port SSH langsung adalah pintu yang terbuka ke internet. Setelah SSH lewat tunnel terbukti, tutup port itu (D-496). Jalankan **dari sesi SSH yang masuk lewat tunnel**:

   ```bash
   sudo CLOSE_SSH=1 bash setup.sh
   ```

   Skrip menolak bila cloudflared tidak berjalan atau bila sesi ini masuk langsung (bukan lewat tunnel). Skrip tetap mengenali sesi tunnel walaupun perintahnya memakai `sudo`. Di dalam tmux, sesi saat itu tidak bisa dikenali, jadi skrip menerima penutupan bila ada sesi SSH lewat tunnel yang sedang terbuka. Dari terminal Cockpit tanpa sesi tunnel yang terbuka, tambahkan `I_HAVE_TUNNEL_SSH=1` sebagai konfirmasi bahwa SSH lewat tunnel sudah dicoba.
4. Sesi yang sedang terbuka tidak terputus. **Buka sesi baru lewat tunnel.** Bila berhasil, matikan pembuka otomatis:

   ```bash
   sudo systemctl stop sigrak-ssh-reopen.timer
   ```

   Bila tidak dimatikan, port SSH terbuka lagi sendiri setelah 15 menit. Itu pengaman bila sesi baru ternyata gagal.
5. `check.sh` sekarang menampilkan `[ok] SSH port(s) 22 closed from outside; SSH only through the tunnel`. Menjalankan `setup.sh` lagi tidak membuka port itu; pilihan ini diingat.

**Bila tunnel mati:** buka konsol VNC dari panel penyedia, login dengan password root atau akun admin, lalu buka port SSH sementara:

```bash
sudo ufw allow 22/tcp            # atau: sudo CLOSE_SSH=0 bash setup.sh
```

Setelah tunnel pulih, tutup lagi dengan `CLOSE_SSH=1` dari sesi lewat tunnel. Simpan password akun admin di password manager, karena konsol VNC tidak memakai kunci SSH.

## 4. Pengaman untuk perubahan berisiko

Sebelum mengubah SSH, firewall, atau jaringan, pasang pembatal otomatis:

```bash
sudo systemd-run --on-active=10min --unit=undo-net /bin/sh -c 'ufw disable; systemctl reload ssh'
```

Lakukan perubahan, lalu login dari sesi baru. Kalau berhasil, batalkan pembatalnya: `sudo systemctl stop undo-net.timer`. Kalau terkunci, firewall mati sendiri dalam sepuluh menit dan Anda bisa masuk lagi.

## 5. Larangan

- Menutup sesi terakhir yang berhasil sebelum login baru terbukti.
- Mengganti port SSH, menyalakan `ufw` secara manual, atau mengubah netplan/jaringan tanpa pengaman di atas.
- `systemctl restart ssh` saat menguji; pakai `reload`.
- Memasang fail2ban. Di VPS NAT ia bisa memblokir alamat gateway NAT penyedia dan mengunci semua orang (aturan dari Fondasi, [`docs/fondasi/server-playbook.md`](../fondasi/server-playbook.md)). Di VPS dengan IPv4 publik pun tidak diperlukan: CrowdSec yang menangani penyerang lewat Cloudflare, dan port SSH ditutup dari luar (bagian 3).
- Mengirim password atau kunci lewat chat, email, atau commit.
- Reboot di tengah perubahan SSH atau firewall.

## 6. Kalau tetap terkunci

1. Coba jalan masuk lain: SSH lewat tunnel (`ssh-<label>.`), Cockpit (`konsol-<label>.`), atau konsol VNC di panel penyedia.
2. Tunggu pembatal otomatis bila tadi dipasang (termasuk `sigrak-ssh-reopen.timer` setelah `CLOSE_SSH=1`).
3. Minta reset atau rescue ke support penyedia (langkah 0 sudah mencatat apa yang mereka sediakan).
4. Kalau semua gagal: pesan VPS baru dan pulihkan dari backup dengan runbook pemulihan darurat (R3, D-405). Itulah gunanya backup dan VPS cadangan.
