# Aplikasi lain di server SIGRAK

Panduan ini untuk pemilik yang ingin menjalankan aplikasi Arumi Studios lain (untuk saat ini aplikasi Laravel: Octane dengan FrankenPHP, PostgreSQL, Redis) di samping SIGRAK. Ada dua tempat: di `sigrak-1` bersama SIGRAK, atau di VPS sendiri (D-671). Di mana pun tempatnya, SIGRAK tetap didahulukan dan aplikasi lain tidak bisa menjangkau SIGRAK.

Aplikasi lain mengikuti kontrak aplikasi ([`docs/fondasi/app-contract.md`](../fondasi/app-contract.md)): folder, port, proyek Compose, database, Redis, dan backup sendiri, dengan image yang dibuat di CI dan diambil dari GHCR. Contoh di panduan ini memakai nama aplikasi `kasir`; ganti dengan nama aplikasi yang sebenarnya.

## Apa yang dipakai bersama

| Bagian | Aplikasi di `sigrak-1` | Aplikasi di VPS sendiri |
|---|---|---|
| Folder, port, database, Redis, backup, bucket | Milik aplikasi sendiri | Milik aplikasi sendiri |
| Tunnel Cloudflare | Tunnel `sigrak-1`, rute sendiri | Tunnel sendiri |
| GlitchTip | Ya, lewat jaringan internal `<app>-ops-ingest` | Ya, lewat hostname publik dengan bypass Access khusus jalur kirim error |
| Uptime Kuma | Ya, grup sendiri | Ya, memeriksa URL publiknya |
| Netdata | Ya, tampilan per kontainer | Tidak, VPS itu punya pemantauannya sendiri |
| PgHero, Backrest | Tidak, hanya untuk SIGRAK | Tidak |

## 1. Aplikasi di `sigrak-1`

### Folder dan proyek

Semua milik aplikasi ada di `/opt/apps/<app>/`, dengan satu folder per lingkungan: `/opt/apps/kasir/production/`. Nama proyek Compose-nya `kasir-production`, jadi kontainernya bernama `kasir-production-<layanan>-1`. Database, Redis, dan backup aplikasi berjalan di proyek itu sendiri, tidak memakai PostgreSQL atau Redis SIGRAK.

### Tidak boleh di `sigrak-1`

Setiap hal di bawah ini memberi aplikasi lain jalan ke SIGRAK atau ke seluruh server. Compose aplikasi lain tidak boleh memakai:

- jaringan host (`network_mode: host`)
- mode privileged (`privileged: true`)
- namespace proses host (`pid: host`)
- Docker socket (`/var/run/docker.sock`), juga dalam mode baca-saja
- bind mount dari `/opt/apps/sigrak/` atau folder di bawahnya
- jaringan `sigrak-*` mana pun, termasuk `sigrak-ops-ingest`, `sigrak-ops-probe`, dan jaringan proyek SIGRAK
- nama proyek atau kontainer yang diawali `sigrak-`

Periksa setiap kali compose aplikasi berubah:

```bash
docker inspect $(docker ps -q --filter label=com.docker.compose.project=kasir-production) \
  --format '{{.Name}} net={{.HostConfig.NetworkMode}} privileged={{.HostConfig.Privileged}} pid={{.HostConfig.PidMode}} {{range .Mounts}}{{.Source}} {{end}}'
```

Setiap baris harus menunjukkan `privileged=false`, `pid=` kosong, `net=` jaringan milik `kasir-production`, dan tidak ada folder `/opt/apps/sigrak/` atau `/var/run/docker.sock`. `networks.sh` juga melaporkan kontainer yang bukan milik SIGRAK di `sigrak-ops-ingest` dan `sigrak-ops-probe`, setiap kali skrip itu berjalan.

### Memilih port

Port aplikasi diambil dari 8100–8199. SIGRAK dan panel ops sudah memakai 8192–8199, jadi aplikasi lain mengambil port bebas berikutnya dari atas: 8191, lalu 8190, dan seterusnya ke bawah.

Pertama, lihat port yang sudah tercatat dan yang sedang dipakai:

```bash
cat /opt/apps/PORTS
sudo ss -ltnp | grep -E '127\.0\.0\.1:81[0-9]{2}'
```

Kedua, ambil port tertinggi yang tidak muncul di kedua daftar itu. Ketiga, catat barisnya di `/opt/apps/PORTS` sebelum aplikasi dinyalakan:

```bash
echo "8191 kasir-production kasir.example.com" | sudo tee -a /opt/apps/PORTS
```

Aplikasi hanya membuka port itu di `127.0.0.1` (`127.0.0.1:8191:<port kontainer>`), tidak pernah di semua alamat.

### Rute tunnel

Pakai tunnel `sigrak-1` yang sudah ada, tidak perlu tunnel baru. Di Cloudflare: **Networks → Tunnels**, tunnel `sigrak-1`, **Public Hostname → Add**, tipe **HTTP**, alamat `127.0.0.1:8191` ([cloudflare-access.md](cloudflare-access.md) bagian 2). Bila aplikasi hanya untuk staf, buat aplikasi Access untuk hostname-nya lebih dulu. Setelah itu `sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh` harus menunjukkan aplikasi menjawab.

### CPU: SIGRAK didahulukan

Semua layanan produksi SIGRAK memakai `cpu_shares: 5793` (`deploy/compose.yaml`). `cloudflared` di host juga mendapat bobot yang sama, `CPUWeight=400`, dari `deploy/server/base/setup.sh`, karena semua permintaan ke SIGRAK lewat `cloudflared`.

Bobot ini bukan batas atas. Ia hanya berlaku saat semua core sibuk. Saat ada core yang menganggur, setiap aplikasi boleh memakainya, sampai batas `cpus` layanannya sendiri.

Saat CPU penuh, Linux membagi CPU menurut bobot `cpu.weight` (cgroup v2). Nilai 5793 menjadi bobot sekitar 400. Aplikasi tanpa pengaturan CPU mendapat bobot 100. Jadi, saat berebut, SIGRAK mendapat sekitar empat kali bagian aplikasi lain. Aplikasi lain dan `sigrak-ops` tidak perlu mengatur apa pun.

Periksa bobot yang sebenarnya di `sigrak-1`:

```bash
stat -fc %T /sys/fs/cgroup
docker exec sigrak-production-web-1 cat /sys/fs/cgroup/cpu.weight
docker exec kasir-production-app-1 cat /sys/fs/cgroup/cpu.weight
systemctl show cloudflared -p CPUWeight
```

Hasil yang diharapkan: `cgroup2fs`, lalu sekitar `400` (biasanya `401`), lalu `100`, lalu `CPUWeight=400`. Bila SIGRAK menunjukkan sekitar `221`, versi runc di server masih lama: SIGRAK tetap didahulukan, tetapi hanya sekitar dua kali. Beri tahu pengembang bila hal itu terjadi, atau bila `cloudflared` tidak menunjukkan `CPUWeight=400`.

### Memori

Aplikasi lain berada di luar pembagian memori SIGRAK (D-508). SIGRAK dan `sigrak-ops` sudah memakai batas sekitar 20,3 GiB dari sekitar 23 GiB yang terbaca ([compose-and-processes.md](compose-and-processes.md#memori-di-sigrak-1-24-gb)). Sisanya juga dipakai sistem operasi, Docker, dan cache disk. Karena itu setiap layanan aplikasi lain wajib memasang batas memorinya sendiri di compose-nya, dan pemilik memantau RAM di Netdata (bagian 3).

## 2. GlitchTip untuk aplikasi di `sigrak-1`

Aplikasi lain mengirim error ke GlitchTip yang sama, tetapi lewat jaringan internalnya sendiri, `<app>-ops-ingest`. Di jaringan ini hanya ada kontainer aplikasi itu dan `glitchtip-ingest`. `glitchtip-ingest` adalah proxy kecil di `sigrak-ops`: ia hanya meneruskan kiriman error (`POST /api/<id>/envelope/` dan `/store/`) ke GlitchTip. Halaman login, API, dan panel GlitchTip lainnya tidak bisa dijangkau aplikasi. Daftar aplikasinya disimpan di server, jadi menambah aplikasi tidak memerlukan rilis SIGRAK.

Berkas di `/opt/apps/sigrak/ops/` hanya bisa dibaca root, jadi setiap perintah yang membacanya dijalankan dengan `sudo`. Jalankan di server, di dalam tmux ([terminal-safety.md](terminal-safety.md)):

1. Tambahkan nama aplikasi ke `OPS_APPS` di `stack.env` ops. Beberapa aplikasi dipisah spasi, misalnya `OPS_APPS=kasir perpus`. Nama hanya huruf kecil, angka, dan `-`, paling panjang 40 karakter.

   ```bash
   sudoedit /opt/apps/sigrak/ops/stack.env
   ```

2. Buat jaringan aplikasinya:

   ```bash
   sudo bash /opt/apps/sigrak/src/deploy/ops/networks.sh --apps
   ```

   Hasilnya harus berisi `[ok] network kasir-ops-ingest created (…, internal)`. Baris `NEXT: add kasir-ops-ingest to …` muncul selama langkah 3 belum dikerjakan.

3. Salin contoh berkas tambahan, lalu ganti `example` dengan nama aplikasi:

   ```bash
   sudo install -m 600 /opt/apps/sigrak/src/deploy/ops/compose.apps.example.yaml /opt/apps/sigrak/ops/compose.apps.yaml
   sudoedit /opt/apps/sigrak/ops/compose.apps.yaml
   ```

   Untuk `kasir`, isinya menjadi seperti ini. Setiap aplikasi tambahan mendapat satu baris di bawah `glitchtip-ingest` dan satu blok di bawah `networks`. Jaringan aplikasi tidak pernah ditambahkan ke `glitchtip-web`:

   ```yaml
   services:
     glitchtip-ingest:
       networks:
         kasir-ingest:
           aliases: [glitchtip]

   networks:
     kasir-ingest:
       name: kasir-ops-ingest
       external: true
   ```

4. Jalankan ulang `sigrak-ops` dengan kedua berkas:

   ```bash
   sudo docker compose -p sigrak-ops -f /opt/apps/sigrak/src/deploy/ops/compose.yaml \
     -f /opt/apps/sigrak/ops/compose.apps.yaml \
     --env-file /opt/apps/sigrak/ops/stack.env up -d --wait
   ```

   Ubah juga alias `ops` di `~/.bashrc` supaya selalu membawa kedua berkas ([pemantauan.md](pemantauan.md) bagian 1):

   ```bash
   alias ops='sudo docker compose -p sigrak-ops -f /opt/apps/sigrak/src/deploy/ops/compose.yaml -f /opt/apps/sigrak/ops/compose.apps.yaml --env-file /opt/apps/sigrak/ops/stack.env'
   ```

5. Di GlitchTip (`https://glitchtip.sigrak.com`), buat organisasi baru khusus aplikasi itu, misalnya `Kasir`. Di organisasi itu, buat proyeknya, misalnya `kasir-server` dengan platform Laravel. Error tiap aplikasi tidak pernah dicampur dengan SIGRAK, baik dalam satu proyek maupun satu organisasi.
6. Di proyek itu, **Settings → Alerts**: buat aturan peringatan sendiri dengan penerima **Webhook** ke Slack. Boleh ke kanal Slack lain supaya peringatan aplikasi tidak tercampur dengan SIGRAK.
7. Di proyek itu, **Settings → Client Keys (DSN)**: salin DSN-nya. Ganti skema dengan `http` dan host dengan `glitchtip:8000`, misalnya `http://<kunci>@glitchtip:8000/<id proyek>`. Berikan DSN ini kepada pengembang aplikasi.

Orang dari tim aplikasi itu hanya diundang ke organisasi aplikasinya, tidak pernah ke organisasi `SIGRAK`. Dengan begitu, mereka tidak pernah melihat error SIGRAK. Setiap akun GlitchTip, termasuk akun pemilik, wajib memasang autentikasi dua faktor (TOTP) di halaman **Profile**. Simpan kode cadangannya di password manager. Access "SIGRAK ops" saat ini hanya untuk grup pemilik ([cloudflare-access.md](cloudflare-access.md) bagian 3), jadi pemilik meneruskan error kepada tim aplikasi sampai ada keputusan lain.

Pengembang aplikasi menambahkan ini ke compose aplikasinya, hanya di layanan yang mengirim error:

```yaml
services:
  app:
    networks: [default, ops-ingest]
    environment:
      SENTRY_LARAVEL_DSN: http://<kunci>@glitchtip:8000/<id proyek>

networks:
  ops-ingest:
    name: kasir-ops-ingest
    external: true
```

Setelah aplikasi dijalankan ulang, periksa isi jaringannya. Yang muncul hanya `sigrak-ops-glitchtip-ingest-1` dan kontainer `kasir-production-…`. `networks.sh --apps` juga melaporkan kontainer lain yang ada di jaringan ini:

```bash
docker network inspect kasir-ops-ingest -f '{{range .Containers}}{{.Name}} {{end}}'
docker compose -p kasir-production exec app php artisan sentry:test
```

Error uji harus muncul di proyek `kasir-server`. GlitchTip ada di balik Access, jadi browser pengguna tidak bisa mengirim langsung ke sana. Bila aplikasi ingin melaporkan error dari browser, kirim lewat server aplikasinya sendiri, seperti SIGRAK.

> **Penting:** aplikasi lain tidak pernah bergabung ke `sigrak-ops-ingest` atau `sigrak-ops-probe`. Kedua jaringan itu milik SIGRAK dan menyambung ke database serta Redis produksi. Aplikasi lain hanya memakai `<app>-ops-ingest` miliknya ([Tidak boleh di `sigrak-1`](#tidak-boleh-di-sigrak-1)).

> **Penting:** setelah `compose.apps.yaml` ada, `sigrak-ops` selalu dijalankan dengan kedua berkas (`-f` dua kali), termasuk saat pembaruan image. Bila berkas kedua lupa, `glitchtip-ingest` dibuat ulang tanpa jaringan aplikasi, dan error aplikasi lain berhenti masuk tanpa tanda apa pun.

> **Penting:** di server yang dibangun ulang (misalnya setelah [pemulihan-darurat.md](pemulihan-darurat.md)), jalankan `sudo bash /opt/apps/sigrak/src/deploy/ops/networks.sh --apps` lebih dulu, sebelum `sigrak-ops` dan sebelum aplikasi lain mana pun dinyalakan. Dengan begitu, setiap jaringan dibuat oleh skrip itu: internal dan dengan alamat tetapnya. Jaringan yang disebut di `compose.apps.yaml` atau di compose aplikasi tetapi belum ada di server membuat proyek itu gagal menyala.

### Melepas aplikasi dari GlitchTip

Urutannya:

1. Hentikan aplikasinya, atau hapus jaringan `ops-ingest` dari compose aplikasi.
2. Hapus namanya dari `OPS_APPS` dan blok miliknya dari `compose.apps.yaml`. Bila tidak ada aplikasi lain lagi, hapus `compose.apps.yaml` dan kembalikan alias `ops` ke satu berkas.
3. Jalankan ulang `sigrak-ops` dengan perintah langkah 4 (atau dengan satu berkas bila `compose.apps.yaml` sudah dihapus).
4. Jalankan `sudo bash /opt/apps/sigrak/src/deploy/ops/networks.sh --apps`. Skrip tidak pernah menghapus jaringan; ia hanya melaporkan `[--] network kasir-ops-ingest belongs to an app no longer in OPS_APPS`.
5. Hapus jaringan itu sendiri: `docker network rm kasir-ops-ingest`.

## 3. Uptime Kuma dan Netdata

### Uptime Kuma: satu grup per aplikasi

Di Uptime Kuma, **Add New Monitor**, tipe **Group**, beri nama aplikasinya (misalnya `Kasir`). Monitor SIGRAK yang lama dimasukkan ke grup `SIGRAK`. Lalu tambahkan monitor aplikasi dan pilih grupnya di **Monitor Group**:

- tipe **Docker Container** untuk setiap kontainer `kasir-production-…`, Docker host `server`
- tipe **HTTP(s)** ke URL publiknya, misalnya `https://kasir.example.com/up` (rute kesehatan bawaan Laravel)

Uptime Kuma tidak dimasukkan ke jaringan aplikasi lain. Ia melihat kontainer lewat jalur baca-saja Docker dan memeriksa aplikasi dari luar lewat URL publiknya.

### Netdata: tampilan per kontainer

Netdata menampilkan setiap kontainer dengan namanya di bagian **Containers & VMs**. Cari `kasir-production-` untuk melihat CPU, RAM, disk, dan jaringan aplikasi itu, lalu bandingkan dengan `sigrak-production-`.

## 4. Yang tidak dipakai bersama

PgHero dan Backrest hanya untuk SIGRAK. PgHero masuk ke database SIGRAK saja, dan Backrest hanya membuka backup SIGRAK. Aplikasi lain menyimpan backup database-nya sendiri di `/opt/apps/<app>/production/backups/` dan menyalinnya ke bucket miliknya sendiri, tidak ke bucket SIGRAK.

## 5. Kapan aplikasi harus pindah dari `sigrak-1`

Pindahkan aplikasi ke VPS sendiri bila salah satu tanda ini berulang, bukan sekali lewat:

- CPU semua core penuh pada jam sekolah, atau steal CPU tinggi ([uji-kekuatan-server.md](uji-kekuatan-server.md) bagian 8).
- RAM tersedia tinggal sedikit, swap terus terpakai, atau kontainer dihentikan karena kehabisan memori.
- SIGRAK menjadi lebih lambat: waktu respons di Better Stack naik, atau antrean pekerjaan SIGRAK tertunda.

Langkah pindah secara singkat:

1. Siapkan VPS baru dengan alur [server-setup-flow.md](server-setup-flow.md), termasuk tunnel-nya sendiri.
2. Jalankan aplikasi di sana dan catat port-nya di `/opt/apps/PORTS` VPS itu.
3. Umumkan waktu jeda singkat. Hentikan aplikasi di `sigrak-1`, ambil backup terakhirnya, lalu pulihkan di VPS baru.
4. Di Cloudflare, hapus hostname aplikasi dari tunnel `sigrak-1` dan tambahkan di tunnel VPS baru. DNS mengikuti tunnel.
5. Sambungkan GlitchTip lewat hostname publik (bagian 6) dan ganti monitor Docker Container di Uptime Kuma dengan monitor URL publik.
6. Bersihkan `sigrak-1`: lepas aplikasi dari GlitchTip (bagian 2), hapus barisnya dari `/opt/apps/PORTS`, lalu hapus `/opt/apps/kasir/` setelah backup di VPS baru terbukti berjalan.

## 6. Aplikasi di VPS sendiri

Aplikasi di VPS lain punya tunnel sendiri. Ia tidak bisa memakai jaringan internal `sigrak-1`, jadi error dikirim ke hostname publik `glitchtip.sigrak.com`. Hostname itu dilindungi Access "SIGRAK ops", jadi perlu bypass yang hanya membuka jalur kirim error proyek aplikasi itu.

Saat ini belum ada aplikasi seperti ini, jadi belum ada bypass yang dibuka. Kerjakan langkah ini hanya saat aplikasi pertama di VPS lain siap:

1. Buat organisasi, proyek GlitchTip, dan aturan peringatannya seperti bagian 2, langkah 5 dan 6, termasuk aturan undangan dan autentikasi dua faktor di bawahnya. Catat nomor proyeknya (angka di akhir DSN).
2. Di Cloudflare Zero Trust: **Access → Applications → Add an application → Self-hosted**, nama `GlitchTip kirim error kasir`.
3. Isi dua tujuan dengan hostname `glitchtip.sigrak.com`, masing-masing dengan jalur `api/<id proyek>/envelope/` dan `api/<id proyek>/store/`. Jangan pakai jalur yang lebih luas, misalnya `api/`.
4. Buat policy **Action: Bypass**, **Include → Everyone**. Aplikasi Access dengan jalur yang lebih spesifik berlaku lebih dulu daripada "SIGRAK ops", jadi hanya dua jalur ini yang terbuka; halaman GlitchTip lainnya tetap meminta login.
5. Batasi permintaan ke dua jalur itu di Cloudflare, pada hari yang sama dengan bypass. Paket Free hanya punya satu aturan batas permintaan, dan aturan itu sudah dipakai `Batas masuk per IP` ([cloudflare-access.md](cloudflare-access.md) bagian 5). Jadi, buka aturan itu di **Security → WAF → Rate limiting rules → Edit expression**, lalu tambahkan bagian ini di akhir ekspresinya. Angka dan tindakannya tidak diubah:

   ```
   or (http.request.method eq "POST" and http.host eq "glitchtip.sigrak.com" and (http.request.uri.path eq "/api/<id proyek>/envelope/" or http.request.uri.path eq "/api/<id proyek>/store/"))
   ```

   Hitungannya tetap per IP: 120 permintaan per 10 detik. Server aplikasi mengirim dari IP-nya sendiri, jadi hitungannya tidak bercampur dengan murid sekolah yang masuk ke SIGRAK. Bila server aplikasi melewati batas itu, kirimannya ditahan selama 10 detik. Minta pengembang mencatat perubahan yang sama di `deploy/cloudflare/security-rules.yaml`.
6. Berikan DSN asli dari GlitchTip kepada pengembang, tanpa mengganti host: `https://<kunci>@glitchtip.sigrak.com/<id proyek>`.
7. Uji dari VPS aplikasi dengan `php artisan sentry:test`, lalu buka `https://glitchtip.sigrak.com/` dari jendela samaran: halaman login Access harus tetap muncul. Keesokan harinya, lihat **Security → Events**: aturan batas permintaan tidak boleh menahan kiriman biasa.
8. Di Uptime Kuma, buat grup aplikasi dan monitor **HTTP(s)** ke URL publiknya. Kontainer di VPS lain tidak bisa dilihat dari `sigrak-1`.

Setiap aplikasi di VPS lain mendapat aplikasi Access bypass sendiri untuk nomor proyeknya, dan jalurnya ditambahkan ke aturan batas permintaan yang sama. Saat aplikasi berhenti, hapus aplikasi Access itu dan jalurnya di aturan batas permintaan pada hari yang sama.
