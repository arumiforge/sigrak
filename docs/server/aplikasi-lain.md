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
- jaringan kontainer lain (`network_mode: container:…`)
- mode privileged (`privileged: true`)
- namespace host untuk proses, memori bersama, atau pengguna (`pid: host`, `ipc: host`, `userns_mode: host`)
- hak tambahan (`cap_add`) dan perangkat host (`devices`)
- `security_opt` yang mematikan pelindung kernel (`seccomp=unconfined`, `apparmor=unconfined`)
- Docker socket (`/var/run/docker.sock`), juga dalam mode baca-saja
- bind mount dari `/opt/apps/sigrak/` atau folder di bawahnya
- volume SIGRAK (nama yang diawali `sigrak-`) dan `volumes_from` ke kontainer SIGRAK
- jaringan `sigrak-*` mana pun, termasuk `sigrak-ops-ingest`, `sigrak-ops-probe`, dan jaringan proyek SIGRAK
- nama proyek atau kontainer yang diawali `sigrak-`
- subnet tetap di rentang `172.31.230.0/24` sampai `172.31.253.0/24`, karena rentang itu milik subnet tetap SIGRAK ([Rentang alamat jaringan Docker](#rentang-alamat-jaringan-docker))

Periksa setiap kali compose aplikasi berubah:

```bash
docker inspect $(docker ps -q --filter label=com.docker.compose.project=kasir-production) --format \
  '{{.Name}} net={{.HostConfig.NetworkMode}} privileged={{.HostConfig.Privileged}} pid={{.HostConfig.PidMode}} ipc={{.HostConfig.IpcMode}} userns={{.HostConfig.UsernsMode}} cap_add={{.HostConfig.CapAdd}} devices={{len .HostConfig.Devices}} security_opt={{.HostConfig.SecurityOpt}} volumes_from={{.HostConfig.VolumesFrom}} cpu_shares={{.HostConfig.CpuShares}} mem={{.HostConfig.Memory}} mounts={{range .Mounts}}{{if .Name}}{{.Name}}{{else}}{{.Source}}{{end}} {{end}}'
```

Setiap baris harus menunjukkan:

- `net=` jaringan milik `kasir-production`, bukan `host` dan bukan `container:…`
- `privileged=false`, `pid=` dan `userns=` kosong, `ipc=` bukan `host`
- `cap_add=[]`, `devices=0`, `volumes_from=[]`
- `security_opt=` tanpa kata `unconfined`
- `cpu_shares=0` (bobot tidak diatur) atau paling tinggi `1024`, supaya bobotnya tidak di atas 100 ([CPU: SIGRAK didahulukan](#cpu-sigrak-didahulukan))
- `mem=` bukan `0`, karena setiap layanan wajib punya batas memori sendiri ([Memori](#memori)); angkanya dalam byte
- `mounts=` tanpa volume `sigrak-…`, tanpa folder `/opt/apps/sigrak/`, dan tanpa `/var/run/docker.sock`

`networks.sh` juga melaporkan kontainer yang bukan milik SIGRAK di `sigrak-ops-ingest`, `sigrak-ops-probe`, dan `sigrak-ops_upstream`, setiap kali skrip itu berjalan. Skrip itu memeriksa nama kontainer dan juga label proyek Compose-nya (`com.docker.compose.project`), jadi kontainer yang hanya meminjam nama `sigrak-…` tetap ketahuan. `sigrak-ops_upstream` hanya boleh berisi `glitchtip-web` dan `glitchtip-ingest` dari proyek `sigrak-ops`. Kontainer lain di jaringan itu, termasuk layanan `sigrak-ops` lainnya, dilaporkan seperti ini:

```text
[!!] container <container> (compose project <project>, service <service>) is on sigrak-ops_upstream, where only glitchtip-web and glitchtip-ingest (compose project sigrak-ops) belong
```

`deploy.sh` dan `restore-from-backup.sh` menampilkan baris `[!!]` dan `NEXT:` dari skrip itu sebagai peringatan, tanpa menghentikan deploy atau pemulihan. Baca peringatan itu setiap kali muncul, lalu bereskan.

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

Saat semua core sibuk, Linux membagi CPU menurut bobot `cpu.weight` (cgroup v2). Kontainer tanpa pengaturan CPU mendapat bobot 100. SIGRAK memberi bobot lebih tinggi kepada kontainernya sendiri di `deploy/compose.yaml` (D-671, D-674):

| Kontainer SIGRAK | Bobot | Batas CPU |
|---|---|---|
| Yang melayani pengguna: nginx, `web`, `exam`, PostgreSQL, PgBouncer, `redis`, `redis-cache` | sekitar 400 (`cpu_shares: 5793`), empat kali kontainer tanpa pengaturan | tidak ada |
| Pekerjaan latar belakang: `worker-ai`, `worker-exports`, `worker-default`, `scheduler` | sekitar 200, sekitar dua kali kontainer tanpa pengaturan | ada, per layanan |

`cloudflared` di host mendapat bobot yang sama dengan layanan pengguna, `CPUWeight=400`, dari `deploy/server/base/setup.sh`, karena semua permintaan ke SIGRAK lewat `cloudflared`. CrowdSec (`cpu_shares: 5793`) dan `sigrak-crowdsec-cloudflare-sync.service` (`CPUWeight=400`) juga mendapat bobot itu, supaya blokir tetap berjalan saat server dibanjiri permintaan ([compose-and-processes.md](compose-and-processes.md)). `sigrak-ops` tidak mengatur bobot, jadi bobotnya 100. Aplikasi lain juga tidak pernah memberi bobot di atas 100 ([Pengguna dulu, pekerjaan latar menyusul](#pengguna-dulu-pekerjaan-latar-menyusul)).

Bobot berlaku per kontainer, bukan per aplikasi. Setiap kontainer SIGRAK yang sibuk mendapat empat kali (atau dua kali) bagian satu kontainer aplikasi lain yang sibuk. Aplikasi lain dengan banyak kontainer sibuk mendapat bagian total yang lebih besar daripada aplikasi dengan satu kontainer.

Bobot bukan batas atas. Bobot hanya berpengaruh saat semua core sibuk. Saat ada core yang menganggur, setiap kontainer boleh memakainya. Layanan SIGRAK yang melayani pengguna tidak punya batas CPU, jadi core yang menganggur tidak pernah dibiarkan diam selagi pengguna menunggu. Pekerjaan latar belakang SIGRAK, layanan `sigrak-ops`, dan aplikasi lain berhenti di batas `cpus` masing-masing, bila ada.

Periksa bobot dan batas yang sebenarnya di `sigrak-1`:

Nomor kontainer `web` dan `exam` bertambah setiap deploy (misalnya `sigrak-production-web-17`), jadi perintah di bawah memilih salah satu kontainer yang sedang jalan lewat namanya:

```bash
stat -fc %T /sys/fs/cgroup
docker exec "$(docker ps -q -f name=sigrak-production-web- | head -n 1)" cat /sys/fs/cgroup/cpu.weight /sys/fs/cgroup/cpu.max
docker exec "$(docker ps -q -f name=sigrak-production-worker-exports- | head -n 1)" cat /sys/fs/cgroup/cpu.weight /sys/fs/cgroup/cpu.max
docker exec kasir-production-app-1 cat /sys/fs/cgroup/cpu.weight
systemctl show cloudflared -p CPUWeight
docker exec sigrak-crowdsec-crowdsec-1 cat /sys/fs/cgroup/cpu.weight
systemctl show sigrak-crowdsec-cloudflare-sync.service -p CPUWeight
```

Hasil yang diharapkan, berurutan:

- `cgroup2fs`
- `web`: sekitar `400` (biasanya `401`), lalu `max 100000` (tanpa batas CPU)
- `worker-exports`: sekitar `200`, lalu angka pertama selain `max` (batas CPU-nya)
- aplikasi lain: `100`
- `cloudflared`: `CPUWeight=400`
- CrowdSec: sekitar `400` (dengan runc 1.3.2 atau lebih baru)
- `sigrak-crowdsec-cloudflare-sync.service`: `CPUWeight=400`

Bila `web` menunjukkan sekitar `221`, versi runc di server masih lama. SIGRAK tetap didahulukan, tetapi hanya sekitar dua kali, dan pekerjaan latar belakang SIGRAK kehilangan prioritasnya. Beri tahu pengembang bila hal itu terjadi, atau bila `cloudflared` atau `sigrak-crowdsec-cloudflare-sync.service` tidak menunjukkan `CPUWeight=400`.

### Pengguna dulu, pekerjaan latar menyusul

SIGRAK memakai satu prinsip (D-674): yang ditunggu pengguna dilayani lebih dulu, sedangkan pekerjaan di latar belakang boleh lebih lama, asal selesai. Aplikasi lain sebaiknya memakai prinsip yang sama di compose dan kodenya sendiri:

- Layanan web (Octane) tidak diberi batas CPU dan tidak diberi bobot, jadi bobotnya 100. Jangan beri bobot yang lebih tinggi, supaya SIGRAK tetap didahulukan.
- Worker antrean dan scheduler mendapat bobot lebih rendah daripada web, misalnya `cpu_shares: 512` (bobot sekitar 60), dan batas `cpus` sendiri, misalnya `cpus: '1'`.
- Antrean dipisah menurut tenggat. Pekerjaan yang punya tenggat (pengingat, notifikasi) berjalan di antrean dan worker sendiri, tidak menunggu di belakang pekerjaan besar seperti ekspor atau impor.
- Waktu tunggu setiap antrean dipantau dan memberi peringatan bila terlalu lama, misalnya dengan `waits` di Laravel Horizon. Dengan begitu, "nanti" tidak berubah menjadi "tidak pernah".
- Setiap pekerjaan punya batas waktu dan jumlah coba ulang: `--timeout` dan `--tries` di `queue:work`, dengan `retry_after` di `config/queue.php` lebih besar daripada batas waktu itu.

### Menerapkan di `sigrak-1`

Bobot CPU, batas CPU, dan `glitchtip-ingest` baru berlaku setelah langkah ini dijalankan sekali di `sigrak-1`. Jalankan di dalam tmux ([terminal-safety.md](terminal-safety.md)):

1. Ambil versi repo terbaru:

   ```bash
   sudo git -C /opt/apps/sigrak/src pull --ff-only
   ```

   Folder ini milik root, jadi `git` dijalankan dengan `sudo`.

2. Jalankan `setup.sh` lagi supaya `cloudflared` mendapat `CPUWeight=400`. Skrip ini aman diulang dan memakai lagi pilihan SSH dari jalannya yang terakhir:

   ```bash
   sudo SERVER_NAME=sigrak-1 DOMAIN=sigrak.com bash /opt/apps/sigrak/src/deploy/server/base/setup.sh
   ```

   Jalan ini juga menulis rentang alamat Docker ke `daemon.json`. Docker baru memakainya setelah dimulai ulang di jendela perawatan ([Menerapkan rentang alamat di `sigrak-1`](#menerapkan-rentang-alamat-di-sigrak-1)).

3. Jalankan `sigrak-setup.sh` lagi. Skrip ini memasang ulang `sigrak-crowdsec-cloudflare-sync.service` dengan `CPUWeight=400`. Skrip ini juga melihat bahwa `deploy/crowdsec/compose.yaml` berubah, lalu membuat ulang kontainer CrowdSec dengan `cpu_shares: 5793`. CrowdSec berhenti sebentar selama kontainernya dibuat ulang:

   ```bash
   sudo bash /opt/apps/sigrak/src/deploy/server/sigrak-setup.sh
   ```

   Di output harus ada baris `started sigrak-crowdsec`. Bila muncul `CrowdSec did not become healthy`, baca log-nya dengan `sudo docker compose -p sigrak-crowdsec logs crowdsec`. Jalan kedua harus `changes: 0`.

4. Deploy SIGRAK dengan tag baru. `deploy.sh` mengambil folder `deploy/` dari commit tag itu, jadi pengaturan CPU baru hanya ikut bila commit-nya sudah memuat RS-114. Deploy ulang tag yang sedang jalan tidak mengubah pengaturan CPU, karena `deploy.sh` memakai lagi folder rilis yang lama. Tag adalah 12 karakter pertama commit `main` yang terbaru, sama dengan nama image `ghcr.io/arumiforge/sigrak:<tag>` yang dibuat untuk setiap commit `main`. Ambil tag itu setelah langkah 1:

   ```bash
   sudo git -C /opt/apps/sigrak/src log -1 --format=%h --abbrev=12
   ```

   Deploy tag itu ke staging lebih dulu ([compose-and-processes.md](compose-and-processes.md#deploy)). Deploy pertama dengan pengaturan CPU baru membuat ulang PostgreSQL dan Redis, jadi SIGRAK berhenti melayani selama beberapa detik. Karena itu, deploy produksi di luar jam sekolah, setelah tag yang sama berjalan baik di staging:

   ```bash
   sudo /opt/apps/sigrak/src/deploy/server/deploy.sh production <tag>
   ```

   Baca baris `[!!]` dan `NEXT:` dari `networks.sh` bila muncul ([Tidak boleh di `sigrak-1`](#tidak-boleh-di-sigrak-1)).

5. Jalankan ulang `sigrak-ops` supaya `glitchtip-ingest` menyala. Perintah `ops` sudah membawa `compose.backrest.yaml`, dan `compose.apps.yaml` bila berkas itu ada ([pemantauan.md](pemantauan.md#perintah-ops)):

   ```bash
   ops up -d --wait
   ```

6. Periksa hasilnya:
   - `ops ps`: semua layanan `healthy`, termasuk `glitchtip-ingest`.
   - `sudo bash /opt/apps/sigrak/src/deploy/ops/networks.sh`: tidak ada baris `[!!]`.
   - Bobot dan batas CPU sesuai dengan [CPU: SIGRAK didahulukan](#cpu-sigrak-didahulukan), termasuk CrowdSec (sekitar `400`) dan `sigrak-crowdsec-cloudflare-sync.service` (`CPUWeight=400`).
   - `sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh`: SIGRAK dan setiap aplikasi menjawab.

### Memori

Aplikasi lain berada di luar pembagian memori SIGRAK (D-508). SIGRAK dan `sigrak-ops` sudah memakai batas sekitar 20,3 GiB dari sekitar 23 GiB yang terbaca ([compose-and-processes.md](compose-and-processes.md#memori-di-sigrak-1-24-gb)). Sisanya juga dipakai sistem operasi, Docker, dan cache disk. Karena itu setiap layanan aplikasi lain wajib memasang batas memorinya sendiri di compose-nya, dan pemilik memantau RAM di Netdata (bagian 3).

### Rentang alamat jaringan Docker

Setiap jaringan Docker punya rentang alamat sendiri (subnet). SIGRAK memakai subnet tetap di rentang `172.31.230.0/24` sampai `172.31.253.0/24`: jaringan `sigrak-production_edge`, `sigrak-ops-ingest`, `sigrak-ops-probe`, `sigrak-ops_upstream`, dan `<app>-ops-ingest` setiap aplikasi.

Jaringan tanpa subnet tetap, termasuk jaringan bawaan setiap proyek Compose, mendapat rentang dari Docker. Tanpa pengaturan, Docker membagikan `172.17.0.0/16`, `172.18.0.0/16`, dan seterusnya sampai `172.31.0.0/16`. Jaringan yang mendapat `172.31.0.0/16` menutupi semua subnet tetap SIGRAK. Akibatnya, deploy SIGRAK yang membuat ulang salah satu jaringannya gagal.

Karena itu, `setup.sh` menulis rentang alamat Docker (`default-address-pools`) ke `/etc/docker/daemon.json` di setiap server (D-681). Docker lalu mengambil setiap jaringan baru tanpa subnet tetap dari `172.24.0.0/14`, masing-masing `/24` (254 alamat, cukup untuk 1.024 jaringan). Rentang ini tidak bertabrakan dengan subnet tetap SIGRAK atau dengan jaringan lama di `172.17.0.0/16` sampai `172.22.0.0/16`. Rentang ini juga masih di dalam `172.16.0.0/12`, jadi aturan nginx yang mengizinkan blok itu (`SIGRAK_STATUS_ALLOW`) tetap berlaku.

`setup.sh` menggabungkan pengaturan ini ke `daemon.json` yang sudah ada. Pengaturan lain di berkas itu tetap ada. Berkas lama disimpan dulu sebagai `daemon.json.bak-<tanggal>`. Berkas yang bukan JSON yang sah dibiarkan apa adanya, dengan peringatan.

Untuk aplikasi lain:

- Sebaiknya jaringan aplikasi tidak diberi subnet tetap. Docker memberinya `/24` dari `172.24.0.0/14`.
- Bila subnet tetap memang perlu, pilih di luar `172.31.230.0/24` sampai `172.31.253.0/24` dan di luar `172.24.0.0/14`.

Jaringan yang sudah ada tetap memakai rentang lamanya sampai dibuat ulang. `check.sh` menandai dengan `[!!]` setiap jaringan yang bukan milik SIGRAK, tetapi menutupi sebagian subnet tetap SIGRAK.

### Menerapkan rentang alamat di `sigrak-1`

`setup.sh` langsung menulis rentang alamat ke `daemon.json`, tetapi Docker baru memakainya setelah dimulai ulang. Selama ada kontainer yang jalan, `setup.sh` tidak memulai ulang Docker, kecuali dijalankan dengan `RESTART_DOCKER=1`. Karena itu, di `sigrak-1` berkasnya ditulis sekarang, lalu Docker dimulai ulang di jendela perawatan berikutnya, yaitu Sabtu, 21.00–23.00 WIB ([jadwal-perawatan.md](jadwal-perawatan.md#waktu-yang-aman-untuk-perawatan)).

Saat Docker dimulai ulang, `live-restore` menjaga kontainer tetap jalan: prosesnya tidak berhenti dan datanya tidak hilang. Namun, selama beberapa detik itu, port kontainer di `127.0.0.1` tidak bisa dijangkau dari host. Penerus port Docker (`docker-proxy`) ikut berhenti dan baru jalan lagi setelah Docker siap. Selama itu `cloudflared` tidak bisa meneruskan permintaan, jadi pengguna bisa melihat halaman error sebentar. Pencarian nama antarkontainer juga berhenti sebentar, karena nama itu dijawab oleh Docker sendiri. Karena itu, `check-app` selalu dijalankan sesudahnya.

Jalankan semua langkah di dalam tmux ([terminal-safety.md](terminal-safety.md)).

**Langkah 1, kapan saja: tulis berkasnya**

1. Ambil versi repo terbaru:

   ```bash
   sudo git -C /opt/apps/sigrak/src pull --ff-only
   ```

2. Jalankan `setup.sh` tanpa `RESTART_DOCKER`:

   ```bash
   sudo SERVER_NAME=sigrak-1 DOMAIN=sigrak.com bash /opt/apps/sigrak/src/deploy/server/base/setup.sh
   ```

   Di bagian `== Docker Engine` harus ada dua baris ini. `<jumlah>` adalah jumlah kontainer yang sedang jalan. Baris `WARNING` muncul lagi di daftar `Warnings:` di akhir.

   ```text
      daemon.json updated (old file kept as /etc/docker/daemon.json.bak-<date>); <jumlah> containers run, so Docker was not restarted.
      WARNING: Docker's address pools (D-681) and log limits wait for a Docker restart. In a maintenance window run: sudo RESTART_DOCKER=1 SERVER_NAME=sigrak-1 DOMAIN=sigrak.com bash /opt/apps/sigrak/src/deploy/server/base/setup.sh   (or: sudo systemctl restart docker), then: sudo /opt/apps/sigrak/check-app. live-restore keeps containers running, but connections may drop for a few seconds.
   ```

   Kontainer tidak tersentuh. Bila yang muncul `/etc/docker/daemon.json is not valid JSON; left as it is`, berkas itu rusak. Jangan lanjut, dan beri tahu pengembang.

3. Periksa dengan `check.sh`:

   ```bash
   sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh
   ```

   Di bagian `== Docker` harus ada:

   ```text
     [ok] daemon.json: address pools 172.24.0.0/14 in /24s (D-681)
     [--] The running Docker does not use daemon.json's address pools yet. In a maintenance window: sudo RESTART_DOCKER=1 SERVER_NAME=sigrak-1 DOMAIN=sigrak.com bash /opt/apps/sigrak/src/deploy/server/base/setup.sh (or: sudo systemctl restart docker), then check-app.
   ```

   Baris `[--]` berarti langkah 2 masih menunggu. `check.sh` mengambil nama server dan domain dari catatan `setup.sh` terakhir (`/opt/apps/.server-setup`). Bila salah satunya tidak terbaca, perintahnya memuat `<name>` atau `<domain>`; ganti dengan `sigrak-1` atau `sigrak.com`.

**Langkah 2, di jendela perawatan: mulai ulang Docker**

1. Mulai ulang Docker lewat `setup.sh`:

   ```bash
   sudo RESTART_DOCKER=1 SERVER_NAME=sigrak-1 DOMAIN=sigrak.com bash /opt/apps/sigrak/src/deploy/server/base/setup.sh
   ```

   Hasil yang diharapkan di bagian `== Docker Engine`:

   ```text
      daemon.json has the address pools, but the running Docker does not use them yet; RESTART_DOCKER=1, so Docker restarts now (<jumlah> containers keep running through live-restore).
      Docker restarted; the address pools and log limits apply now.
      Connections may have dropped for a few seconds. Check the apps now: sudo /opt/apps/sigrak/check-app
   ```

   Cara lain dengan hasil yang sama adalah `sudo systemctl restart docker`. Perintah itu tidak mencetak apa pun.

2. Periksa SIGRAK:

   ```bash
   sudo /opt/apps/sigrak/check-app
   ```

   Hasil yang diharapkan: tidak ada baris `[!!]`. Bila ada layanan SIGRAK yang tidak jalan, ikuti [runbook-insiden.md](runbook-insiden.md). Periksa juga setiap aplikasi lain dengan pemeriksaannya sendiri.

3. Periksa rentang yang dipakai Docker:

   ```bash
   sudo docker info --format '{{json .DefaultAddressPools}}'
   sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh
   ```

   Perintah pertama harus mencetak `[{"Base":"172.24.0.0/14","Size":24}]`. Di bagian `== Docker` dari `check.sh` ada baris `[ok] daemon.json: address pools 172.24.0.0/14 in /24s (D-681)`, tanpa baris `[--] The running Docker ...` dan tanpa baris `[!!] Network ...`.

**Bila `check.sh` menandai sebuah jaringan**

Contoh barisnya:

```text
  [!!] Network kasir-production_default (172.31.0.0/16) covers part of SIGRAK's fixed subnets 172.31.230-253.0/24, so a SIGRAK deploy can fail. Once the address pools apply, its app's owner removes any fixed subnet in that range from its compose file and recreates it: docker compose down, then docker compose up -d (docs/server/aplikasi-lain.md).
```

Jaringan itu dibuat sebelum rentang baru berlaku. Tidak ada skrip yang membuat ulang jaringan aplikasi lain secara otomatis. Pemilik aplikasinya membuat ulang jaringan itu setelah langkah 2 selesai. Pilih waktu yang aman bagi aplikasi itu, karena aplikasinya berhenti sebentar.

1. Bila compose aplikasi memberi jaringan itu subnet tetap di rentang `172.31.230.0/24` sampai `172.31.253.0/24`, hapus subnet itu atau ganti dengan subnet di luar rentang tersebut ([Rentang alamat jaringan Docker](#rentang-alamat-jaringan-docker)).
2. Hentikan proyek aplikasi dari foldernya. Perintah ini juga menghapus jaringannya. Ganti folder dan nama proyeknya dengan milik aplikasi itu:

   ```bash
   sudo bash -c 'cd /opt/apps/kasir/production && docker compose -p kasir-production down'
   ```

3. Nyalakan lagi. Docker membuat jaringan baru dari `172.24.0.0/14`:

   ```bash
   sudo bash -c 'cd /opt/apps/kasir/production && docker compose -p kasir-production up -d'
   ```

4. Jalankan `check.sh` lagi. Baris `[!!] Network ...` itu harus sudah hilang.

Bila jaringan yang ditandai milik SIGRAK (namanya diawali `sigrak-`), jangan buat ulang sendiri. Beri tahu pengembang.

## 2. GlitchTip untuk aplikasi di `sigrak-1`

Aplikasi lain mengirim error ke GlitchTip yang sama, tetapi lewat jaringan internalnya sendiri, `<app>-ops-ingest`. Di jaringan ini hanya ada kontainer aplikasi itu dan `glitchtip-ingest`. `glitchtip-ingest` adalah proxy kecil di `sigrak-ops` yang hanya meneruskan kiriman error (`POST /api/<id>/envelope/` dan `/store/`) ke GlitchTip. Halaman login, API, dan panel GlitchTip lainnya tidak bisa dijangkau aplikasi. Daftar aplikasinya disimpan di server, jadi menambah aplikasi tidak memerlukan rilis SIGRAK.

`glitchtip-ingest` juga membatasi kiriman per kontainer pengirim dan per proyek GlitchTip: rata-rata paling banyak 10 kiriman per detik, dengan lonjakan sesaat sampai 50 kiriman. Kiriman di atas batas itu dijawab dengan kode `429`. SDK Sentry di aplikasi lalu menunggu sebelum mengirim lagi, dan laporan yang ditolak dibuang. Setiap kontainer punya jatahnya sendiri, jadi satu aplikasi tidak bisa menghabiskan jatah aplikasi lain, walaupun keduanya memakai proyek GlitchTip yang sama. Aplikasi yang terus-menerus memunculkan error hanya kehilangan sebagian laporan error-nya sendiri, dan tidak memperlambat GlitchTip menerima error SIGRAK.

Berkas di `/opt/apps/sigrak/ops/` hanya bisa dibaca root, jadi setiap perintah yang membacanya dijalankan dengan `sudo`. Jalankan di server, di dalam tmux ([terminal-safety.md](terminal-safety.md)):

1. Tambahkan nama proyek Compose aplikasi ke `OPS_APPS` di `stack.env` ops, misalnya `kasir-production`. Nama di `OPS_APPS` wajib sama dengan nama yang dipakai di `docker compose -p <nama>`. Di jaringan `<nama>-ops-ingest`, `networks.sh` memeriksa nama kontainer dan juga label proyek Compose-nya (`com.docker.compose.project`). Kontainer diterima hanya bila labelnya sama dengan nama itu dan namanya diawali `<nama>-`. Kontainer dengan nama proyek lain dilaporkan sebagai baris `[!!]`, walaupun milik aplikasi yang sama. Beberapa aplikasi dipisah spasi, misalnya `OPS_APPS=kasir-production perpus-production`. Nama hanya huruf kecil, angka, dan `-`, paling panjang 40 karakter.

   ```bash
   sudoedit /opt/apps/sigrak/ops/stack.env
   ```

2. Buat jaringan aplikasinya:

   ```bash
   sudo bash /opt/apps/sigrak/src/deploy/ops/networks.sh --apps
   ```

   Hasilnya harus berisi `[ok] network kasir-production-ops-ingest created (…, internal)`. Baris `NEXT: add kasir-production-ops-ingest to …` muncul selama langkah 3 belum dikerjakan.

3. Salin contoh berkas tambahan, lalu ganti `example` dengan nama aplikasi di `OPS_APPS`:

   ```bash
   sudo install -m 600 /opt/apps/sigrak/src/deploy/ops/compose.apps.example.yaml /opt/apps/sigrak/ops/compose.apps.yaml
   sudoedit /opt/apps/sigrak/ops/compose.apps.yaml
   ```

   Untuk `kasir-production`, isinya menjadi seperti ini. Setiap aplikasi tambahan mendapat satu baris di bawah `glitchtip-ingest` dan satu blok di bawah `networks`. Jaringan aplikasi tidak pernah ditambahkan ke `glitchtip-web`:

   ```yaml
   services:
     glitchtip-ingest:
       networks:
         kasir-production-ingest:
           aliases: [glitchtip]

   networks:
     kasir-production-ingest:
       name: kasir-production-ops-ingest
       external: true
   ```

4. Jalankan ulang `sigrak-ops`:

   ```bash
   ops up -d --wait
   ```

   `ops` menambahkan `compose.apps.yaml` sendiri bila berkas itu ada. Bila `type ops` masih menjawab `ops is an alias for …`, ganti dulu alias lama itu dengan fungsi `ops` ([pemantauan.md](pemantauan.md#perintah-ops)). Bentuk panjangnya, dengan `--profile backup` bila Backrest sudah menyala:

   ```bash
   sudo docker compose -p sigrak-ops -f /opt/apps/sigrak/src/deploy/ops/compose.yaml \
     -f /opt/apps/sigrak/src/deploy/backup/backrest/compose.backrest.yaml \
     -f /opt/apps/sigrak/ops/compose.apps.yaml \
     --env-file /opt/apps/sigrak/ops/stack.env --profile backup up -d --wait
   ```

5. Di GlitchTip (`https://glitchtip.sigrak.com`), buat organisasi baru khusus aplikasi itu, misalnya `Kasir`. Di organisasi itu, buat proyeknya, misalnya `kasir-server` dengan platform Laravel. Error tiap aplikasi tidak pernah dicampur dengan SIGRAK, baik dalam satu proyek maupun satu organisasi.
6. Di proyek itu, **Settings → Alerts**: buat aturan peringatan sendiri dengan penerima **General (slack-compatible) Webhook** ke Slack. Boleh ke kanal Slack lain supaya peringatan aplikasi tidak tercampur dengan SIGRAK.
7. Di proyek itu, **Settings → Client Keys (DSN)**: salin DSN-nya. Ganti skema dengan `http` dan host dengan `glitchtip:8000`, misalnya `http://<kunci>@glitchtip:8000/<id proyek>`. Berikan DSN ini kepada pengembang aplikasi hanya setelah pembersihan data pribadi terpasang ([Data pribadi dibersihkan sebelum dikirim](#data-pribadi-dibersihkan-sebelum-dikirim)).

Orang dari tim aplikasi itu hanya diundang ke organisasi aplikasinya, tidak pernah ke organisasi `SIGRAK`. Dengan begitu, mereka tidak pernah melihat error SIGRAK. Setiap akun GlitchTip, termasuk akun pemilik, wajib memasang autentikasi dua faktor (TOTP) di halaman **Profile**. Simpan kode cadangannya di password manager. Access "SIGRAK ops" saat ini hanya untuk grup pemilik ([cloudflare-access.md](cloudflare-access.md) bagian 3), jadi pemilik meneruskan error kepada tim aplikasi sampai ada keputusan lain.

Pengembang aplikasi menambahkan ini ke compose aplikasinya, hanya di layanan yang mengirim error. Aplikasi tetap dijalankan dengan nama proyek yang sama dengan namanya di `OPS_APPS` (`docker compose -p kasir-production`):

```yaml
services:
  app:
    networks: [default, ops-ingest]
    environment:
      SENTRY_LARAVEL_DSN: http://<kunci>@glitchtip:8000/<id proyek>

networks:
  ops-ingest:
    name: kasir-production-ops-ingest
    external: true
```

Setelah aplikasi dijalankan ulang, periksa isi jaringannya. Yang muncul hanya `sigrak-ops-glitchtip-ingest-1` dan kontainer `kasir-production-…`. Lalu kirim error uji:

```bash
docker network inspect kasir-production-ops-ingest -f '{{range .Containers}}{{.Name}} {{end}}'
docker compose -p kasir-production exec app php artisan sentry:test
```

Error uji harus muncul di proyek `kasir-server`. GlitchTip ada di balik Access, jadi browser pengguna tidak bisa mengirim langsung ke sana. Bila aplikasi ingin melaporkan error dari browser, kirim lewat server aplikasinya sendiri, seperti SIGRAK.

`networks.sh --apps` juga melaporkan setiap kontainer lain di jaringan ini, termasuk kontainer aplikasi yang dijalankan dengan nama proyek lain. Laporannya seperti ini, diikuti baris `NEXT:`:

```text
[!!] container kasir-staging-app-1 (compose project kasir-staging) is on kasir-production-ops-ingest, where only kasir-production-* (compose project kasir-production) and sigrak-ops-glitchtip-ingest-* (compose project sigrak-ops) belong
```

> **Penting:** aplikasi lain tidak pernah bergabung ke `sigrak-ops-ingest` atau `sigrak-ops-probe`. Kedua jaringan itu milik SIGRAK dan menyambung ke database serta Redis produksi. Aplikasi lain hanya memakai `<app>-ops-ingest` miliknya ([Tidak boleh di `sigrak-1`](#tidak-boleh-di-sigrak-1)).

> **Penting:** setelah `compose.apps.yaml` ada, `sigrak-ops` selalu dijalankan dengan `ops` atau dengan bentuk panjang di langkah 4, termasuk saat pembaruan image. Bila `compose.apps.yaml` lupa, `glitchtip-ingest` dibuat ulang tanpa jaringan aplikasi, dan error aplikasi lain berhenti masuk tanpa tanda apa pun.

> **Penting:** di server yang dibangun ulang (misalnya setelah [pemulihan-darurat.md](pemulihan-darurat.md)), jalankan `sudo bash /opt/apps/sigrak/src/deploy/ops/networks.sh --apps` lebih dulu, sebelum `sigrak-ops` dan sebelum aplikasi lain mana pun dinyalakan. Dengan begitu, setiap jaringan dibuat oleh skrip itu: internal dan dengan alamat tetapnya. Jaringan yang disebut di `compose.apps.yaml` atau di compose aplikasi tetapi belum ada di server membuat proyek itu gagal menyala.

### Data pribadi dibersihkan sebelum dikirim

Error aplikasi lain dibersihkan dari data pribadi dengan aturan yang sama dengan SIGRAK (D-403, [pemantauan.md](pemantauan.md#2-glitchtip)): nama, NISN, NIK, email, nomor HP, alamat IP, cookie, token, dan isi formulir tidak pernah sampai ke GlitchTip. Untuk aplikasi Laravel, pengembang memasang ini sebelum menerima DSN:

- `SENTRY_SEND_DEFAULT_PII=false` di environment aplikasi, supaya alamat IP, cookie, dan data pengguna yang masuk tidak dikirim.
- `'max_request_body_size' => 'never'` di `config/sentry.php`, supaya isi permintaan (formulir, JSON, unggahan) tidak dikirim.
- `SENTRY_BREADCRUMBS_SQL_BINDINGS_ENABLED=false` dan `SENTRY_TRACE_SQL_BINDINGS_ENABLED=false`, supaya nilai di dalam query database tidak dikirim, hanya bentuk query-nya.
- Fungsi `before_send` di `config/sentry.php` yang membuang kolom yang sama dengan SIGRAK, juga dari pesan error dan data tambahan.

Minta pengembang menunjukkan pengaturan itu sebelum DSN diberikan. Setelah error uji pertama masuk, buka error itu di GlitchTip: bagian **User**, **Request**, dan **Breadcrumbs** tidak boleh memuat alamat IP, cookie, isi formulir, atau data pribadi lain.

### Melepas aplikasi dari GlitchTip

Urutannya:

1. Hentikan aplikasinya, atau hapus jaringan `ops-ingest` dari compose aplikasi.
2. Hapus namanya dari `OPS_APPS` dan blok miliknya dari `compose.apps.yaml`. Bila tidak ada aplikasi lain lagi, hapus `compose.apps.yaml`. `ops` berhenti membawanya sendiri.
3. Jalankan ulang `sigrak-ops` dengan `ops up -d --wait`.
4. Jalankan `sudo bash /opt/apps/sigrak/src/deploy/ops/networks.sh --apps`. Skrip tidak pernah menghapus jaringan, hanya melaporkan `[--] network kasir-production-ops-ingest belongs to an app no longer in OPS_APPS`.
5. Hapus jaringan itu sendiri: `docker network rm kasir-production-ops-ingest`.

## 3. Uptime Kuma dan Netdata

### Uptime Kuma: satu grup per aplikasi

Di Uptime Kuma, **Add New Monitor**, tipe **Group**, beri nama aplikasinya (misalnya `Kasir`). Monitor SIGRAK yang lama dimasukkan ke grup `SIGRAK`. Lalu tambahkan monitor aplikasi dan pilih grupnya di **Monitor Group**:

- tipe **Docker Container** untuk setiap kontainer `kasir-production-…`, Docker host `server`
- tipe **HTTP(s)** ke URL publiknya, misalnya `https://kasir.example.com/up` (rute kesehatan bawaan Laravel)

Begitu `OPS_APPS` dipakai, tambahkan juga satu monitor di grup `SIGRAK`: tipe **Docker Container**, kontainer `sigrak-ops-glitchtip-ingest-1`, Docker host `server`, interval 300 detik ([pemantauan.md](pemantauan.md) bagian 4). Bila `glitchtip-ingest` mati, error semua aplikasi lain berhenti masuk tanpa tanda apa pun di GlitchTip.

Uptime Kuma tidak dimasukkan ke jaringan aplikasi lain. Uptime Kuma melihat kontainer lewat jalur baca-saja Docker dan memeriksa aplikasi dari luar lewat URL publiknya.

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

Aplikasi di VPS lain punya tunnel sendiri dan tidak bisa memakai jaringan internal `sigrak-1`, jadi error dikirim ke hostname publik `glitchtip.sigrak.com`. Hostname itu dilindungi Access "SIGRAK ops", jadi perlu bypass yang hanya membuka jalur kirim error proyek aplikasi itu, untuk `POST` saja.

Saat ini belum ada aplikasi seperti ini, jadi belum ada bypass yang dibuka. Kerjakan langkah ini hanya saat aplikasi pertama di VPS lain siap:

1. Buat organisasi, proyek GlitchTip, dan aturan peringatannya seperti bagian 2, langkah 5 dan 6, termasuk aturan undangan dan autentikasi dua faktor di bawahnya. Catat nomor proyeknya (angka di akhir DSN).
2. Di Cloudflare Zero Trust: **Access → Applications → Add an application → Self-hosted**, nama `GlitchTip kirim error kasir`.
3. Isi dua tujuan dengan hostname `glitchtip.sigrak.com`, masing-masing dengan jalur `api/<id proyek>/envelope/` dan `api/<id proyek>/store/`. Jangan pakai jalur yang lebih luas, misalnya `api/`.
4. Buat policy **Action: Bypass**, **Include → Everyone**. Aplikasi Access dengan jalur yang lebih spesifik berlaku lebih dulu daripada "SIGRAK ops", jadi halaman GlitchTip lainnya tetap meminta login.
5. Pada hari yang sama, batasi dua jalur itu hanya untuk kiriman error. Bypass Access berlaku untuk semua metode dan untuk semua jalur di bawah kedua jalur itu, sedangkan aplikasi hanya perlu `POST` ke dua jalur persis. Slot aturan WAF kelima tetap disimpan untuk keadaan darurat ([cloudflare-access.md](cloudflare-access.md) bagian 5). Jadi, buka aturan `Blokir jalur internal` di **Security → WAF → Custom rules → Edit expression**, lalu tambahkan bagian ini di akhir ekspresinya. Tindakannya tetap **Block**:

   ```
   or (http.host eq "glitchtip.sigrak.com" and (starts_with(http.request.uri.path, "/api/<id proyek>/envelope/") or starts_with(http.request.uri.path, "/api/<id proyek>/store/")) and not (http.request.method eq "POST" and http.request.uri.path in {"/api/<id proyek>/envelope/" "/api/<id proyek>/store/"}))
   ```

   Cara lain, rute tunnel khusus ke `glitchtip-ingest` yang memang hanya meneruskan `POST` ke dua jalur itu, perlu perubahan repo lebih dulu. Minta pengembang menyiapkannya bila cara ini yang dipilih.
6. Pada hari yang sama, batasi juga jumlah kiriman ke dua jalur itu dengan aturan batas permintaan baru. Paket Free hanya punya satu aturan batas permintaan, dan slot itu memang disimpan untuk ini karena `/masuk` tidak memakainya (D-680, [cloudflare-access.md](cloudflare-access.md) bagian 5). Buka **Security → WAF → Rate limiting rules → Create rule**, beri nama `Batas kirim error`, pilih **Edit expression**, lalu tempel ekspresi ini:

   ```
   (http.request.uri.path eq "/api/<id proyek>/envelope/" or http.request.uri.path eq "/api/<id proyek>/store/")
   ```

   Isi bagian lainnya:

   - **Characteristics**: IP (satu-satunya pilihan di paket Free).
   - **Requests**: `100`, **Period**: 10 detik.
   - **Action**: **Block**, **Duration**: 10 detik.

   Di paket Free, aturan ini hanya bisa memeriksa jalur, tidak bisa memeriksa host atau metode. Untuk jalur kirim error, itu cukup:

   - Jalur `/api/<id proyek>/…` hanya dipakai proyek GlitchTip aplikasi itu. Halaman SIGRAK dan situs ujian tidak memakai jalur itu, jadi murid sekolah tidak pernah ikut terhitung.
   - Permintaan selain `POST` dan jalur lain di bawah kedua jalur itu sudah ditolak aturan di langkah 5.
   - Hitungannya per IP. Server aplikasi mengirim dari IP-nya sendiri, jadi hanya kiriman server itu yang dihitung.

   100 permintaan per 10 detik sama dengan 10 per detik, batas yang juga dipakai proxy GlitchTip untuk aplikasi di `sigrak-1` (D-671). Bila server aplikasi melewatinya, misalnya karena error berulang tanpa henti, kirimannya ditolak selama 10 detik. Yang hilang hanya error aplikasi itu sendiri.

   Bila aturan `Batas kirim error` sudah ada untuk aplikasi lain, jangan buat aturan baru. Buka aturan itu, lalu tambahkan dua jalur aplikasi ini di akhir ekspresinya dengan `or`. Minta pengembang mencatat perubahan di langkah 5 dan 6 di `deploy/cloudflare/security-rules.yaml`.
7. Berikan DSN asli dari GlitchTip kepada pengembang, tanpa mengganti host, setelah pembersihan data pribadi terpasang ([Data pribadi dibersihkan sebelum dikirim](#data-pribadi-dibersihkan-sebelum-dikirim)): `https://<kunci>@glitchtip.sigrak.com/<id proyek>`.
8. Uji dari VPS aplikasi dengan `php artisan sentry:test`. Lalu buka `https://glitchtip.sigrak.com/` dari jendela samaran: halaman login Access harus tetap muncul. Permintaan selain `POST` ke jalur kirim error harus ditolak dengan `403`:

   ```bash
   curl -s -o /dev/null -w '%{http_code}\n' https://glitchtip.sigrak.com/api/<id proyek>/envelope/
   ```

   Keesokan harinya, lihat **Security → Events**: aturan `Blokir jalur internal` dan `Batas kirim error` tidak boleh menahan kiriman biasa.
9. Di Uptime Kuma, buat grup aplikasi dan monitor **HTTP(s)** ke URL publiknya. Kontainer di VPS lain tidak bisa dilihat dari `sigrak-1`.

Setiap aplikasi di VPS lain mendapat aplikasi Access bypass sendiri untuk nomor proyeknya, dan jalurnya ditambahkan ke aturan `Blokir jalur internal` dan `Batas kirim error` yang sudah ada. Saat aplikasi berhenti, hapus aplikasi Access itu dan jalurnya di kedua aturan pada hari yang sama. Bila itu aplikasi terakhir di VPS lain, hapus aturan `Batas kirim error` seluruhnya.
