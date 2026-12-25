# Uji kekuatan server (`bench.sh`) dan pemeriksaan host berkala

VPS baru dijual dengan spesifikasi 8 core AMD EPYC generasi ketiga ("Milan"), RAM 24 GB, SSD 300 GB, port 10 Gbps, dan satu IPv4 publik (D-496). Panduan ini menjelaskan cara memastikan angka itu benar dan seberapa kuat server sebenarnya, sebelum percobaan pertama (R3-10). Bagian kedua menjelaskan apa yang bisa diambil host (mesin fisik milik penyedia) dari VPS kita, dan cara SIGRAK memeriksanya setiap 5 menit.

Perintah, pesan skrip, dan output tetap berbahasa Inggris.

## 1. Apa yang diuji

`deploy/server/bench.sh` menguji lima hal dan membandingkannya dengan spesifikasi:

| Bagian | Yang diukur |
|---|---|
| Spesifikasi | Model dan generasi CPU, jumlah vCPU (soket × core × thread), flag CPU (Milan tidak punya AVX-512), jenis virtualisasi, RAM, swap, ukuran dan jenis disk (NVMe, virtio, SSD atau piringan), kecepatan port jaringan, MTU, jumlah IPv4 publik. Hasilnya tabel SPEC dengan tanda `[ok]` atau `[!!]`. |
| Host | CPU *steal* (waktu CPU yang diberikan host ke VM lain) saat diam dan saat beban penuh, *balloon* memori, perbandingan RAM yang dilihat sistem dengan RAM di firmware, dan kestabilan waktu kerja di setiap vCPU (*jitter*). |
| CPU | Kecepatan satu core dan semua core (sysbench), seberapa dekat semua core dengan 8 kali satu core, beban penuh selama dua menit (apakah melambat), stress-ng matrix dan crypt, serta openssl AES-256-GCM dan SHA-256. |
| RAM | Kecepatan baca dan tulis (satu dan semua thread), baca acak di 1 GiB, dan uji kestabilan memori 70 % RAM yang tersedia dengan setiap tulisan diperiksa ulang. |
| Disk | Berkas uji 8 GB di filesystem tempat `/opt/apps` dan `/var/lib/docker` berada. fio dengan direct I/O: baca dan tulis berurutan 1M, acak 4k (antrean 1 dan 32), acak 8k, acak 64k, campuran 70/30 seperti basis data, dan tulis 8k dengan `fdatasync` seperti WAL PostgreSQL. Hasilnya MB/s, IOPS, latensi rata-rata, dan p99. |
| Jaringan | Unduh dan unggah ke Cloudflare (pusat data terdekat: CGK = Jakarta), latensi ke 1.1.1.1, GitHub Container Registry, dan iperf3 ke server publik di Indonesia dan Singapura. Server iperf3 publik sering sibuk; yang tidak menjawab dilewati. |

Alamat IP, nama host, alamat MAC, nomor seri, dan UUID tidak pernah dicetak di laporan.

## 2. Aman untuk server?

- Skrip hanya memasang alat uji dari apt (fio, sysbench, stress-ng, iperf3, dmidecode, dan beberapa lagi), mencatat paket mana yang ia pasang, lalu menghapus **hanya paket itu** di akhir. Paket yang sudah ada sebelumnya tidak disentuh.
- Penghapusan tetap berjalan bila uji dihentikan dengan Ctrl-C.
- Berkas uji disimpan di satu folder sementara di `BENCH_DIR` (bawaan `/`) dan dihapus di akhir.
- Tidak ada perubahan sysctl, layanan, firewall, atau jaringan.
- Satu-satunya berkas yang tertinggal adalah laporan `/root/sigrak-bench-<tanggal>.txt` (mode `600`).
- Uji ini membuat CPU, RAM, dan disk sibuk selama 20–30 menit. Karena itu skrip menolak jalan bila kontainer SIGRAK sedang berjalan. Jalankan di server yang belum dipakai, atau pada jam sepi dengan `FORCE=1` bila memang perlu.
- Disk butuh ruang kosong minimal 12 GB.

## 3. Cara menjalankan

Jalankan **sebelum** `setup.sh` (atau sesudahnya, selama aplikasi belum berjalan), di dalam tmux, supaya uji tidak terputus bila koneksi SSH lepas.

1. Unggah `deploy/server/bench.sh` dari repo SIGRAK lewat SFTP, sama seperti `check.sh` (lihat [first-ssh-access.md](first-ssh-access.md)). Bila repo sudah ada di server, pakai `/opt/apps/sigrak/src/deploy/server/bench.sh`.
2. Buka tmux: `tmux new -s bench`.
3. Jalankan:

   ```bash
   sudo bash bench.sh
   ```

   Pilihan:

   ```bash
   sudo QUICK=1 bash bench.sh          # versi singkat, sekitar 5 menit, angkanya lebih kasar
   sudo SKIP_NET=1 bash bench.sh       # tanpa uji jaringan
   sudo BENCH_DIR=/opt bash bench.sh   # uji disk di filesystem lain
   ```

4. Bila koneksi terputus, masuk lagi lalu `tmux attach -t bench`.

Uji lengkap memakan waktu sekitar 20–30 menit: sekitar 5 menit CPU, 3 menit RAM, 13 menit disk, dan 3 menit jaringan.

## 4. Apa yang ditempel ke chat

Di akhir, skrip mencetak blok **REPORT** di antara dua garis. Salin seluruh blok itu, termasuk baris `VERDICT`, lalu tempel ke sesi Claude. Blok ini pendek dan tidak memuat IP atau nama host.

Bila diminta laporan lengkap, salin dulu ke folder home Anda, karena SFTP dengan akun Anda tidak bisa membuka `/root`. Salinannya hanya bisa dibaca akun Anda:

```bash
sudo bash -c 'ls /root/sigrak-bench-*.txt'
sudo install -m 600 -o "$USER" /root/sigrak-bench-<tanggal>.txt ~/
```

Unduh `sigrak-bench-<tanggal>.txt` dari folder home lewat SFTP, lalu hapus salinannya di server: `rm ~/sigrak-bench-<tanggal>.txt`. Isinya sudah dibersihkan dari IP, nama host, MAC, nomor seri, dan UUID, tetapi tetap simpan di tempat pribadi.

## 5. Cara membaca hasil

Angka di bawah adalah patokan kasar untuk SIGRAK (PostgreSQL, beberapa proses Node.js, ekspor PDF), bukan janji penyedia.

| Bagian | Bagus | Cukup | Lemah |
|---|---|---|---|
| CPU steal saat beban | di bawah 1 % | 1–5 % | di atas 5 % |
| Skala semua core (8 vCPU) | di atas 6,4× satu core | 4,4–6,4× | di bawah 4,4× |
| Penurunan saat beban 2 menit | di bawah 10 % | 10–20 % | di atas 20 % |
| WAL `fdatasync` 8k (per detik) | di atas 2.000 | 500–2.000 | di bawah 500 |
| Baca acak 4k antrean 1 (IOPS) | di atas 5.000 | 1.500–5.000 | di bawah 1.500 |
| Baca acak 4k antrean 32 × 4 (IOPS) | di atas 50.000 | 10.000–50.000 | di bawah 10.000 |
| Baca berurutan 1M | di atas 1.000 MB/s | 300–1.000 MB/s | di bawah 300 MB/s |
| Unduh terbaik | di atas 1.000 Mbps | 300–1.000 Mbps | di bawah 300 Mbps |

Catatan:

- **Tabel SPEC** dengan `[!!]` berarti ada yang berbeda dari yang dijual, misalnya CPU bukan Milan, vCPU kurang dari 8, RAM jauh di bawah 24 GB, atau disk berupa piringan. Tunjukkan baris itu ke penyedia.
- **"8 core"** bisa berarti 8 thread di 4 core fisik. Skrip menampilkan susunannya. Skala semua core di sekitar 5× menandakan vCPU berbagi core fisik (SMT).
- **RAM**: sistem selalu melihat sedikit lebih kecil dari RAM yang dijual, karena kernel memakai sebagian. Sekitar 23 GiB untuk 24 GB itu normal.
- **Port 10 Gbps** biasanya dipakai bersama (*fair use*). Hasil 1–5 Gbps di dalam kawasan sudah wajar. Virtio sering tidak melaporkan kecepatan port; yang penting hasil uji unduhnya.
- **WAL `fdatasync`** paling menentukan kecepatan simpan di PostgreSQL: setiap transaksi menunggu langkah ini. Angka di bawah 500 per detik biasanya berarti disk jaringan yang lambat.
- Uji memori yang gagal (`FAIL`) atau pesan *hardware error* berarti VM harus dipindahkan oleh penyedia.

## 6. Apa yang bisa diambil host dari VPS

VPS berjalan di atas mesin fisik milik penyedia yang juga menjalankan VPS lain. Host bisa mengambil kembali sebagian sumber daya kita dengan beberapa cara:

| Cara | Akibatnya bagi SIGRAK | Bisa ditolak dari dalam VPS? |
|---|---|---|
| **CPU steal**: vCPU kita menunggu karena core fisiknya dipakai VM lain | Halaman dan ekspor melambat tanpa sebab yang terlihat di dalam VPS | Tidak. Hanya paket dengan CPU khusus (*dedicated*) atau SLA dari penyedia yang mencegahnya. |
| **Balloon memori**: driver `virtio_balloon` di dalam VPS "meminjam" RAM untuk dikembalikan ke host | RAM yang dilihat sistem mengecil; PostgreSQL dan Redis bisa kehabisan memori | **Ya**, dengan memblokir driver `virtio_balloon` (lihat bagian 7). |
| **Swap di host**: host memindahkan RAM VPS kita ke disknya sendiri | Memori terasa sangat lambat, tanpa tanda apa pun di dalam VPS | Tidak. Ini keputusan penyedia. |
| **KSM**: host menggabungkan halaman memori yang sama dari beberapa VM | Biasanya tidak terasa; tidak terlihat dari dalam | Tidak (terjadi di host). |
| **Tetangga yang berisik** di disk atau jaringan | Latensi disk dan unduhan naik-turun | Tidak. Bisa dilihat dari uji ulang dan grafik Netdata. |

`bench.sh` bagian "Host overcommit" menampilkan semua yang bisa dilihat dari dalam: jenis hypervisor, apakah ada perangkat balloon dan apakah drivernya dimuat, isi balloon saat ini, RAM sistem dibanding RAM firmware, steal saat diam dan saat beban, serta jitter. Dari steal dan jitter, skrip menyimpulkan apakah vCPU berperilaku seperti khusus (*dedicated-like*), berbagi dengan tetangga ringan, atau berbagi dengan host yang sibuk. Kepastian penuh tidak bisa didapat dari dalam VPS.

## 7. Memblokir balloon (`BLOCK_BALLOON`)

Selama masa percobaan, `sigrak-setup.sh` memblokir balloon secara bawaan (D-497): berkas `/etc/modprobe.d/60-sigrak-no-balloon.conf` melarang driver `virtio_balloon` dimuat, driver yang sedang jalan dilepas, dan initramfs diperbarui supaya larangan itu berlaku sejak boot.

Di kernel Ubuntu 26.04, driver `virtio_balloon` **tertanam di kernel**, bukan modul terpisah, sehingga larangan di `modprobe.d` tidak berpengaruh. Untuk kernel seperti itu, `sigrak-setup.sh` juga menulis `/etc/default/grub.d/90-sigrak-no-balloon.cfg`. Berkas ini menambahkan `initcall_blacklist=virtio_balloon_driver_init` ke baris perintah kernel, lalu menjalankan `update-grub`. Blokir baru berlaku **setelah reboot berikutnya**. Sebelum itu, skrip dan `check-app` menyatakan bahwa driver masih aktif. Setelah reboot, pastikan dengan `grep -o 'initcall_blacklist=[^ ]*' /proc/cmdline`.

- **Yang dicegah:** host tidak bisa lagi mengambil RAM kita lewat balloon.
- **Yang tidak dicegah:** steal CPU dan swap di host. Keduanya urusan penyedia.
- **Risikonya:** sebagian penyedia mengandalkan balloon untuk mengatur memori host. Bila balloon diblokir, host yang kekurangan memori bisa memindahkan RAM kita ke swap miliknya. Itu biasanya **lebih buruk** daripada balloon, dan tidak terlihat dari dalam VPS.
- **Keputusan pemilik:** setelah beberapa hari, baca hasil pemeriksaan berkala (bagian 8) di `check-app`. Bila steal tetap rendah dan RAM tetap utuh, blokir boleh dipertahankan. Bila memori terasa lambat padahal RAM sistem utuh, tanyakan ke penyedia apakah host memakai swap, dan pertimbangkan membuka blokir.
- **Membuka blokir:** `sudo BLOCK_BALLOON=0 bash /opt/apps/sigrak/src/deploy/server/sigrak-setup.sh`. Skrip menghapus berkas `modprobe.d` dan berkas GRUB tadi. Untuk driver yang tertanam di kernel, perubahan ini berlaku setelah reboot. Pilihan ini diingat oleh jalan berikutnya. Untuk memblokir lagi: `BLOCK_BALLOON=1`.

## 8. Pemeriksaan host berkala

`sigrak-setup.sh` memasang timer `sigrak-host-resources` yang berjalan setiap 5 menit. Timer ini mencatat steal CPU sejak catatan sebelumnya, jumlah vCPU, RAM sistem (`MemTotal`), dan keadaan balloon ke `/opt/apps/sigrak/status/host-resources.tsv` (disimpan 7 hari).

`check-app` (dan `check.sh` di bagian "App: sigrak") membaca catatan itu:

| Baris | Artinya |
|---|---|
| `[ok] CPU steal 0.4 % on average over the last hour` | Normal. Beberapa persen masih wajar di vCPU berbagi. |
| `[!!] CPU steal averaged … (above 5 %…)` | Mulai terasa: permintaan mengantre di belakang VM lain. Bandingkan dengan laporan uji. |
| `[!!] CPU steal averaged … (above 10 %…)` | Host jelas kelebihan muatan. Laporkan ke penyedia. |
| `[!!] vCPUs: 4, expected 8` | Jumlah vCPU berbeda dari yang dijual, atau berubah dalam 7 hari terakhir. |
| `[!!] RAM: … below the 24 GB sold` atau `MemTotal dropped …` | RAM berkurang: balloon atau memori dicabut oleh host. |
| `[!!] Memory balloon: the host holds … MB` | Balloon sedang menahan RAM kita. |
| `[--] Memory balloon: blocked, but the driver stays active until the next reboot` | Blokir sudah dipasang, berlaku setelah reboot berikutnya. |
| `[!!] Host resources: last sample … ago` | Timer tidak berjalan: `sudo systemctl status sigrak-host-resources.timer`. |

Angka pembanding diambil dari spesifikasi D-496 (`EXPECTED_VCPU=8`, `EXPECTED_RAM_GB=24`). Untuk server dengan spesifikasi lain, jalankan `sudo EXPECTED_VCPU=<n> EXPECTED_RAM_GB=<n> /opt/apps/sigrak/check-app`.

Netdata juga mengirim peringatan ke Slack dengan batas yang sama (rata-rata satu jam di atas 5 % WARNING, di atas 10 % CRITICAL; `deploy/ops/netdata/health.d/sigrak-host.conf`). Grafik **CPU → steal** di `netdata.sigrak.com` menunjukkan kapan steal naik.

## 9. Kapan menghubungi penyedia atau pindah paket

- Tabel SPEC menunjukkan `[!!]` (CPU, vCPU, RAM, atau disk tidak sesuai).
- Steal rata-rata satu jam di atas 10 %, atau di atas 5 % beberapa hari berturut-turut.
- RAM sistem turun, atau balloon menahan RAM padahal tidak diminta.
- Uji memori gagal, atau WAL `fdatasync` di bawah 500 per detik.

Kirim blok REPORT dan potongan `host-resources.tsv` (tanpa data lain) ke penyedia. Bila tidak membaik, pindah ke paket dengan CPU khusus (*dedicated vCPU*) atau minta SLA tertulis.
