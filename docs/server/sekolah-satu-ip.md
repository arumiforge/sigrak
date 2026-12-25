# Sekolah di balik satu IP: IP asli, batas permintaan, Cloudflare, dan CrowdSec

Satu laboratorium komputer berisi 40–300 murid biasanya keluar ke internet lewat **satu IP publik** (NAT sekolah). Hal yang sama terjadi pada pengguna HP di jaringan operator seluler (CGNAT) dan pada pelatihan guru di satu aula. Di awal pelajaran atau ujian, ratusan orang masuk dari IP yang sama dalam satu menit. Itu pemakaian normal, bukan serangan (D-479).

Panduan ini menjelaskan cara server membaca IP asli pengguna dan cara menyetel setiap lapisan supaya IP sekolah tidak pernah terblokir saat dipakai wajar. Konfigurasinya dibuat di fase R3: nginx di `deploy/nginx/`, lalu `deploy/compose.yaml` dan CrowdSec. Angka di sini adalah angka awal yang disetel ulang setelah uji k6.

## Ringkasan aturan

| Lapisan | Kuncinya | Batas awal | Tujuan |
|---|---|---|---|
| Aplikasi: gagal masuk | akun + IP | 5 gagal per menit, lalu tunggu 5 menit | menghentikan tebak kata sandi satu akun |
| Aplikasi: `POST /masuk` di `app.` dan `admin.` | IP | 600 per menit (diatur admin di konsol) | rem banjir, cukup untuk 300 orang yang masing-masing mencoba dua kali |
| Aplikasi: `POST /masuk` di `ujian.` | sesi ujian | 900 per menit per sesi (diatur admin di konsol); kartu yang tidak dikenal 300 per menit per IP | rem banjir per sesi, bukan per IP |
| Aplikasi: lupa kata sandi | IP, lalu akun | 30 per menit per IP; 3 email per 15 menit per akun | kotak surat tidak dibanjiri |
| nginx `limit_req` | IP asli | `/masuk`: 10/detik, `burst=300` | rem banjir sebelum aplikasi |
| nginx `limit_conn` | IP asli | 1.000 koneksi | satu IP tidak menghabiskan semua koneksi |
| Cloudflare rate limit | — | tidak dipakai untuk `/masuk` di paket Free (D-680) | di paket Free aturan ini hanya bisa Block dan akan memblokir satu sekolah |
| CrowdSec | IP | hanya pola serangan (pemindaian, file sensitif, eksploit) | lalu lintas wajar tidak pernah memicu blokir |
| Daftar IP sekolah di konsol | IP atau rentang | diisi Support, Teknis, atau Admin, dengan alasan dan tanggal berakhir | IP sekolah yang terdaftar tidak pernah diblokir CrowdSec |

Prinsipnya: **batas per orang selalu memakai akun** (atau sesi ujian); batas yang hanya memakai IP adalah rem banjir yang longgar. Sesi login tidak pernah diikat ke IP, jadi murid yang pindah dari Wi-Fi sekolah ke data seluler tetap masuk.

### Batas masuk di konsol

Dua batas aplikasi di atas (600 per menit per IP dan 900 per menit per sesi ujian) adalah nilai awal (D-479). Admin dan pemilik mengubahnya di konsol: **Pengaturan → Batas masuk dari satu IP** (`admin.sigrak.com/pengaturan`), dengan angka 60 sampai 20.000 (D-482). Setiap perubahan dicatat di Log aktivitas dengan nilai lama dan barunya. Setiap proses `web` dan `exam` membaca nilai ini ulang paling lama setiap 30 detik, jadi tidak perlu restart.

Bila batas aplikasi dinaikkan, periksa juga batas nginx (bagian 2): batas itu harus tetap di atas batas aplikasi, supaya pengguna melihat pesan ramah dari aplikasi lebih dulu.

## 1. IP asli: Cloudflare → nginx → aplikasi

Jalur permintaan: browser → Cloudflare → tunnel `cloudflared` di host → nginx (`127.0.0.1:8199`) → `web` atau `exam`.

1. **Cloudflare** menulis IP pengguna di header `CF-Connecting-IP`. Header ini ditimpa oleh Cloudflare, jadi pengguna tidak bisa memalsukannya.
2. **nginx** hanya percaya header itu dari koneksi `cloudflared`. Karena port nginx hanya terbuka di `127.0.0.1`, koneksi `cloudflared` sampai ke kontainer dari gateway jaringan Docker. nginx lalu meneruskan IP itu sebagai satu-satunya nilai `X-Forwarded-For` (ditimpa, bukan ditambah).
3. **Aplikasi** hanya percaya `X-Forwarded-For` dari alamat nginx, yang ditulis di `TRUSTED_PROXIES`. Dari alamat lain, header itu diabaikan dan aplikasi memakai alamat koneksi.

Supaya alamatnya tetap, jaringan di `deploy/compose.yaml` memakai subnet tetap, berbeda untuk produksi dan staging, dan nginx mendapat alamat tetap. Blok layanan nginx ada di `deploy/nginx/compose.snippet.yaml`:

```yaml
networks:
    edge:
        ipam:
            config:
                - subnet: ${EDGE_SUBNET}        # production 172.31.250.0/24, staging 172.31.251.0/24
                  gateway: ${EDGE_GATEWAY}

services:
    nginx:
        ports:
            - "127.0.0.1:${APP_PORT}:80"        # 8199 production, 8198 staging
        networks:
            edge:
                ipv4_address: ${NGINX_ADDRESS}  # production 172.31.250.10
                gw_priority: 100                # the published port leads into edge
            backend: {}
```

`gw_priority` penting: nginx ada di dua jaringan (`edge` dan `backend`). Tanpa baris ini Docker bisa mengarahkan port terbuka ke jaringan `backend`, sehingga koneksi `cloudflared` datang dari gateway `backend` (alamat acak), bukan dari `EDGE_GATEWAY`, dan IP asli tidak terbaca. Uji lokal membuktikan hal ini.

Di `stack.env` (tanpa rahasia, boleh ditulis di sini sebagai contoh):

```bash
APP_DOMAIN=sigrak.com
APP_PORT=8199
EDGE_SUBNET=172.31.250.0/24
EDGE_GATEWAY=172.31.250.1
NGINX_ADDRESS=172.31.250.10
TRUSTED_PROXIES=172.31.250.10
NGINX_FLAGS_DIR=/opt/apps/sigrak/production/flags
```

Konfigurasi nginx memakai fitur templat dari image resmi: file `deploy/nginx/templates/*.template` diisi dari variabel `SIGRAK_*` setiap kali kontainer mulai, lalu ditulis ke `/etc/nginx/conf.d/`. Variabel lain (misalnya `$host` milik nginx) tidak disentuh. Bagian untuk IP asli dan header ke aplikasi (`templates/00-http.conf.template`):

```nginx
# Real client IP from Cloudflare, accepted only from the edge gateway
# (cloudflared on the host reaches nginx through 127.0.0.1:8199).
set_real_ip_from  ${SIGRAK_EDGE_GATEWAY};   # EDGE_GATEWAY from stack.env
real_ip_header    CF-Connecting-IP;

# Every proxied request
proxy_set_header Host              $host;
proxy_set_header X-Forwarded-For   $remote_addr;   # replaced, never appended
proxy_set_header X-Forwarded-Proto https;
proxy_set_header X-Forwarded-Host  "";             # the app routes on Host only
proxy_set_header Forwarded         "";
proxy_set_header X-Real-IP         "";
```

Log akses nginx berupa JSON, satu baris per permintaan, dengan kolom `remote_addr` yang sudah berisi IP asli. CrowdSec membaca log ini. Log tidak memuat cookie, header `Authorization`, atau isi permintaan.

Untuk halaman murid (`/murid` dan semua alamat di bawahnya), nama atau NISN yang dicari tidak boleh masuk log (D-694). Karena itu:

- log akses mencatat alamat dan `referer` halaman itu tanpa bagian setelah `?`;
- nginx tidak menulis log error untuk halaman itu, karena pesan error nginx selalu mengutip alamat lengkap.

Bila `/murid` bermasalah, lihat `status`, `upstream_status`, dan `request_id` di log akses, lalu cari `request_id` yang sama di log aplikasi. Penyebab rinci dari nginx, misalnya `connection refused` atau `timed out`, hanya tercatat untuk halaman lain. Gangguan pada seluruh aplikasi tetap terlihat di log error lewat halaman lain itu.

Pengecualian: bila halaman atau file lain gagal dimuat tepat setelah daftar murid dibuka, log error nginx masih bisa mengutip `/murid?cari=…` sebagai `referer` (ditindaklanjuti di RS-148).

Cara memeriksa setelah deploy: buka `app.` dari HP dengan data seluler, lalu cari baris permintaannya di log nginx (`dc logs --tail=50 nginx | grep remote_addr`; fungsi `dc` ada di [compose-and-processes.md](compose-and-processes.md#satu-file-compose-dua-lingkungan)). Alamat yang tercatat harus IP HP itu, bukan `172.31.250.1`. Bila yang tercatat alamat gateway, `set_real_ip_from` belum cocok dengan `EDGE_GATEWAY`. Bila yang tercatat alamat lain dari `172.16.0.0/12`, port nginx mengarah ke jaringan yang salah; periksa `gw_priority`.

## 2. nginx: `limit_req` dan `limit_conn`

Batas nginx lebih longgar dari batas aplikasi, supaya pengguna biasa melihat pesan yang ramah dari aplikasi ("Terlalu banyak percobaan masuk…"), bukan halaman 429 dari nginx. Bila batas nginx tetap tercapai, nginx menampilkan halaman "Terlalu banyak permintaan" dalam bahasa Indonesia.

```nginx
# http {} (templates/00-http.conf.template)
map $request_method $sigrak_sign_in_key {   # only POST counts for sign-in
    POST     $binary_remote_addr;
    default  "";
}
limit_req_zone  $sigrak_sign_in_key  zone=sign_in:10m rate=10r/s;   # 600 per minute per IP
limit_req_zone  $binary_remote_addr  zone=pages:20m   rate=100r/s;
limit_conn_zone $binary_remote_addr  zone=per_ip:10m;
limit_req_status  429;
limit_conn_status 429;

# server {} of app., admin., the bare domain and ujian. (sigrak/site.conf)
limit_conn per_ip 1000;     # a lab of 300 with open SSE streams and parallel requests

location = /masuk {
    limit_req zone=sign_in burst=300 nodelay;   # a whole lab at once
    limit_req zone=pages burst=2000 nodelay;
    proxy_pass http://$sigrak_upstream;         # web, or exam on ujian.
}

location / {                                    # sigrak/app-page.conf
    limit_req zone=pages burst=2000 nodelay;
    proxy_pass http://$sigrak_upstream;
}

location ~* ^/murid(?:/|$) {                    # same as "/", without an error log (D-694)
    error_log /dev/null emerg;
    include /etc/nginx/sigrak/app-page.conf;
}

location ^~ /__transmit/ {                      # SSE: no buffering, no gzip, no limit_req
    proxy_buffering off;
    gzip off;
    proxy_read_timeout 1h;
    proxy_pass http://$sigrak_upstream;
}

location ^~ /assets/ {                          # hashed files: no limit_req
    proxy_cache assets;                         # kept on nginx's disk after the first request
    add_header Cache-Control $sigrak_asset_cache_control always;   # immutable for a year
    proxy_pass http://$sigrak_upstream;
}
```

Catatan:

- `burst=300 nodelay` berarti 300 permintaan sekaligus langsung dilayani, lalu 10 per detik berikutnya. Satu lab yang masuk bersamaan tidak pernah menunggu. Uji lokal: dari 400 `POST /masuk` sekaligus dari satu IP, 301 lolos dan sisanya mendapat 429; IP lain tetap lolos.
- Hanya `POST /masuk` yang dihitung di zona `sign_in`. Membuka halaman masuk (`GET`) tidak mengurangi jatah.
- `limit_conn` menghitung permintaan yang sedang berjalan per IP, termasuk aliran SSE yang terbuka lama. 1.000 cukup untuk 300 guru yang membuka aplikasi bersamaan.
- Jangan memakai `limit_req` dengan angka per orang (misalnya 5 per menit) di nginx: nginx hanya melihat IP, dan satu IP bisa berarti satu sekolah.
- Bila angka diubah, ubah di `deploy/nginx/templates/00-http.conf.template` atau `deploy/nginx/sigrak/` (`site.conf`, `app-page.conf`), lalu jalankan uji lokal (bagian 6) sebelum deploy.

## 3. Cloudflare: rate limit dan WAF

Paket Free memberi 5 aturan WAF dan 1 aturan rate limit. Aturan WAF-nya ada di [cloudflare-access.md](cloudflare-access.md) bagian 5 dan `deploy/cloudflare/security-rules.yaml`.

**Tidak ada aturan rate limit untuk `/masuk`** (D-680). Di paket Free, aturan rate limit hanya bisa **Block** selama 10 detik dan hanya bisa memeriksa *Path* dan *Verified Bot*. Aturan itu tidak bisa dibatasi ke `POST` di `app.` dan `admin.`, jadi ikut menghitung pembukaan halaman masuk dan situs `ujian.`. Satu laboratorium yang masuk bersamaan akan terblokir, padahal D-479 dan D-482 melarang hal itu.

Yang melindungi halaman masuk:

- batas aplikasi (600 per menit per IP, 900 per menit per sesi ujian, diatur admin di konsol), yang menjawab dengan pesan yang ramah;
- `limit_req` dan `limit_conn` di nginx (bagian 2);
- CrowdSec (bagian 4) dengan aturan WAF `CrowdSec` di Cloudflare. Tindakannya **Managed Challenge**, bukan Block, sehingga guru atau murid yang IP-nya keliru diblokir cukup mencentang kotak lalu bisa masuk.

Satu slot rate limit disimpan untuk jalur kirim error GlitchTip dari aplikasi di server lain (D-671). Bila zona naik ke paket Pro, aturan `Batas masuk per IP` bisa dipasang: `POST /masuk` di `app.` dan `admin.`, dihitung per IP, 120 permintaan per 10 detik, tindakan Managed Challenge. Isinya dicatat sebagai komentar di `security-rules.yaml`.

**Pengaturan yang bisa memblokir satu sekolah**, periksa sebelum musim ujian:

- **Under Attack Mode**: jangan dinyalakan untuk `app.` dan `ujian.` saat jam sekolah, kecuali benar-benar diserang. Tantangan JavaScript bisa gagal di browser lab yang lama.
- **Security Level**: biarkan Medium atau lebih rendah. IP sekolah dan IP operator seluler sering punya reputasi buruk karena dipakai bersama banyak orang.
- **Bot Fight Mode**: bila sekolah melaporkan halaman tantangan, matikan. Di paket Free fitur ini tidak bisa dikecualikan per path.
- **Aturan WAF custom**: jangan memblokir berdasarkan negara atau ASN untuk `app.` dan `ujian.`; sekolah memakai banyak penyedia internet yang berbeda.

Cara memeriksa: Security → Events, saring host `app.sigrak.com` atau `ujian.sigrak.com`. Banyak kejadian dari satu IP pada jam pelajaran, dengan path halaman biasa, hampir selalu berarti satu sekolah, bukan serangan.

## 4. CrowdSec

CrowdSec membaca log nginx dan memutuskan IP mana yang diblokir; blokirnya diterapkan di Cloudflare lewat daftar IP `sigrak_blokir` dan satu aturan WAF dengan **Managed Challenge** (D-427, D-487). Karena blokirnya per IP, **satu keputusan salah menantang satu sekolah penuh**. Jadi CrowdSec hanya dipakai untuk pola serangan, bukan untuk "terlalu banyak permintaan".

CrowdSec berjalan sebagai **kontainer** (proyek Compose `sigrak-crowdsec`, file di `deploy/crowdsec/`), bukan paket di host. `sigrak-setup.sh` menyalakannya dan memasang kedua timer-nya; tidak ada yang perlu dipasang dengan tangan. Cara kerjanya, termasuk daftar IP Cloudflare dan token API-nya, ada di [server-setup-flow.md](server-setup-flow.md) bagian "CrowdSec". Semua perintah `cscli` dijalankan di dalam kontainer:

```bash
cs() { docker compose -p sigrak-crowdsec exec crowdsec cscli "$@"; }
cs decisions list
cs alerts list
```

**Yang dibaca**: log akses JSON nginx produksi (`/opt/apps/sigrak/production/logs/nginx/access.json.log`, format di `deploy/crowdsec/nginx-log-format.conf`). Alamat di log itu sudah IP asli dari `CF-Connecting-IP` (bagian 1). Log staging tidak dibaca.

**Skenario yang dipakai** (pola serangan jelas, tidak dipicu oleh murid): koleksi `crowdsecurity/nginx`, `crowdsecurity/base-http-scenarios`, dan `crowdsecurity/http-cve`, misalnya `http-probing` (banyak 404 berbeda), `http-sensitive-files`, `http-path-traversal-probing`, `http-sqli-probing`, `http-xss-probing`, `http-bad-user-agent`, dan `http-admin-interface-probing`.

**Skenario yang dimatikan**, karena satu lab yang wajar bisa memicunya: `crowdsecurity/http-crawl-non_statics`, `crowdsecurity/http-generic-bf`, dan `crowdsecurity/nginx-req-limit-exceeded`. Ketiganya dimatikan lewat `DISABLE_SCENARIOS` di `deploy/crowdsec/compose.yaml`, jadi tetap mati setiap kali kontainer dibuat ulang. Banjir permintaan sudah ditahan oleh aplikasi, nginx, dan Cloudflare; tebakan kata sandi ditahan per akun di aplikasi.

**Daftar putih IP sekolah** untuk sekolah yang pernah terblokir atau yang dilaporkan lewat Minta Bantuan. Daftarnya **diisi di konsol, bukan di server** (D-482): Support, Teknis, atau Admin membuka **Sistem → Daftar IP sekolah** (`admin.sigrak.com/daftar-ip-sekolah`), lalu mengisi satu IP atau rentang (paling lebar /24 untuk IPv4, /48 untuk IPv6), nama sekolah, alasan, dan tanggal berakhir (paling lama 366 hari). Entri bisa dihapus lebih awal. Setiap penambahan dan penghapusan dicatat di Log aktivitas. Alamat jaringan lokal (misalnya `10.x`, `192.168.x`) ditolak, karena tidak pernah sampai ke server.

Server menerapkan daftar itu sendiri lewat timer `sigrak-ip-allowlist-sync` setiap 5 menit:

1. Skrip menjalankan `node ace ip-allowlist:export` di kontainer `web` produksi. Perintah ini hanya mengeluarkan IP dan rentang yang masih berlaku; nama sekolah dan alasan tetap di konsol.
2. Hasilnya diperiksa. Bila aplikasi mati atau hasilnya bukan daftar putih yang benar, file lama dibiarkan.
3. Bila isinya berubah, file `/opt/apps/sigrak/crowdsec/whitelists/sigrak-sekolah.yaml` ditulis ulang di tempat (kontainer membacanya lewat mount) dan CrowdSec memuat ulang. Bila sama, tidak ada yang dilakukan.

Contoh isi file (jangan diubah dengan tangan, karena akan ditimpa). `127.0.0.1` selalu ada: CrowdSec menolak menyala dengan daftar putih yang kosong sama sekali, dan alamat itu tidak pernah menjadi IP pengunjung di belakang nginx.

```yaml
# Generated by `node ace ip-allowlist:export` from the console (D-482). Do not edit by hand.
name: sigrak/sekolah-whitelist
description: "Public IPs of partner schools: never banned (D-479, D-482)"
whitelist:
  reason: "school NAT, many pupils behind one IP"
  ip:
    - "203.0.113.10"
    - "127.0.0.1"
  cidr:
    - "198.51.100.0/28"
```

**Memeriksa**:

```bash
systemctl list-timers 'sigrak-*sync*'
sudo journalctl -t sigrak-ip-allowlist --since today
sudo cat /opt/apps/sigrak/crowdsec/whitelists/sigrak-sekolah.yaml
```

Baris log `whitelist updated: N address(es) or range(s)` muncul setiap kali daftar berubah. Baris `error: ...` berarti file lama tetap dipakai; periksa apakah kontainer `web` berjalan (`dc ps web`; fungsi `dc` ada di [compose-and-processes.md](compose-and-processes.md#satu-file-compose-dua-lingkungan)).

Daftar ini ditinjau tiga bulan sekali bersama aturan WAF ([jadwal-perawatan.md](jadwal-perawatan.md)), karena IP sekolah bisa berganti saat sekolah pindah penyedia internet. Entri yang sudah lewat tanggal berakhirnya keluar sendiri dari daftar.

**Lama blokir** (`deploy/crowdsec/profiles.yaml`): hanya IP tunggal, tidak pernah rentang. Blokir pertama 1 jam, setiap pengulangan satu jam lebih lama, paling lama 24 jam, supaya sekolah yang salah terblokir tidak kehilangan satu hari pelajaran. Di Cloudflare pun blokir itu hanya tantangan, bukan penolakan.

**Membuka blokir yang salah**:

```bash
cs() { docker compose -p sigrak-crowdsec exec crowdsec cscli "$@"; }
cs decisions list --ip 203.0.113.10
cs decisions delete --ip 203.0.113.10
sudo systemctl start sigrak-crowdsec-cloudflare-sync.service
```

Perintah terakhir langsung menghapus IP itu dari daftar Cloudflare, tanpa menunggu satu menit. Sekitar dua menit kemudian, jalankan `sudo /opt/apps/sigrak/check-app`. Bila baris `[ok] CrowdSec bans reach Cloudflare` tidak ada, perubahan itu mungkin belum sampai: matikan aturan WAF `CrowdSec` di dasbor, dan nyalakan lagi setelah baris itu muncul. Bila `check-app` menyebut kode `10040`, ikuti juga [Bila kode 10040 muncul lagi](server-setup-flow.md#bila-kode-10040-muncul-lagi).

Lalu tambahkan IP itu di konsol (**Daftar IP sekolah**) dengan alasan dan tanggal berakhir, dan catat di catatan insiden ([runbook-insiden.md](runbook-insiden.md)). Timer menerapkannya dalam 5 menit; untuk langsung, jalankan `sudo systemctl start sigrak-ip-allowlist-sync.service`.

## 5. Uji beban: 300 murid dari satu IP

Skrip `spikes/k6/shared_ip.js` memasukkan 300 kartu ujian di `ujian.` dan 300 guru di `app.` dalam satu menit, semuanya dengan IP yang sama. Semua harus berhasil: tidak ada pesan "terlalu banyak percobaan", tidak ada 429, tidak ada error. Cara menjalankannya ada di `spikes/k6/README.md`.

Uji yang sama sudah dijalankan lewat nginx pada tumpukan lengkap di Docker lokal (R3-09, `deploy/test/rehearsal.sh`, dengan `CF-Connecting-IP` seperti dari cloudflared): 600 masuk dari satu IP dalam 60 detik berhasil semua, tanpa 429 dari nginx dan tanpa blokir CrowdSec. Di staging, uji yang sama dijalankan lewat Cloudflare dan nginx (bukan langsung ke aplikasi), supaya batas Cloudflare ikut teruji. Jalankan dari satu mesin saja, supaya semua permintaan benar-benar dari satu IP, dan beri tahu pemilik sebelumnya karena Cloudflare akan mencatatnya di Security → Events.

## 6. Konfigurasi nginx lainnya

Semua file ada di `deploy/nginx/`:

| File | Isi |
|---|---|
| `nginx.conf` | Pengaturan utama: `worker_processes auto`, 16.384 koneksi per worker, `server_tokens off` |
| `templates/00-http.conf.template` | IP asli, log JSON, zona batas, upstream `web` dan `exam`, header ke aplikasi, batas ukuran unggahan, gzip, cache file statis |
| `templates/10-sites.conf.template` | Host: `app.`, `admin.`, dan domain utama ke `web`; `ujian.` ke `exam`; host lain ditolak; `stub_status` di port 8081 |
| `sigrak/site.conf` | Isi bersama untuk setiap host aplikasi: halaman perbaikan, batas, SSE, file statis, halaman murid tanpa log error |
| `sigrak/app-page.conf` | Batas dan penerusan ke aplikasi, dipakai bersama oleh `/` dan `/murid` |
| `html/` | Halaman bahasa Indonesia: sedang diperbaiki (503), belum bisa dihubungi (502/504), terlalu banyak permintaan (429) |
| `compose.snippet.yaml` | Blok layanan `nginx` untuk `deploy/compose.yaml` |
| `test/run.sh` | Uji lokal dengan aplikasi tiruan |

**Host.** `app.`, `admin.`, dan `sigrak.com` (situs publik, D-435) diteruskan ke `web`; `ujian.` ke `exam`. Host yang tidak dikenal diputus tanpa jawaban (kode 444), kecuali `/healthz`. Permintaan dari server sendiri ke `http://127.0.0.1:8199/` (pemeriksaan `check.sh` di `deploy/server/base/`) dijawab 404, dan `/healthz` dijawab aplikasi.

**Replika.** nginx membaca daftar replika `web` dan `exam` dari DNS Docker setiap beberapa detik. Replika baru saat deploy bergilir langsung dipakai tanpa reload, dan nginx tetap bisa mulai walaupun `exam` sedang 0 replika. Bila sebuah replika sedang restart, permintaan `GET` dicoba ke replika lain.

**Unggahan.** Aplikasi menerima unggahan sampai 20 MB; nginx menerima sampai 25 MB, supaya pesan "terlalu besar" datang dari aplikasi. Di atas 25 MB nginx menjawab 413.

**File statis.** File di `/assets/` dibuat Vite dengan kode unik dari isi file di namanya. nginx mengambilnya sekali dari aplikasi, menyimpannya di volume `nginx-cache`, lalu melayaninya sendiri dengan `Cache-Control: public, max-age=31536000, immutable`. File yang tidak ada tidak pernah di-cache. Sesudah deploy tidak perlu purge cache, karena nama file berubah.

**Header keamanan.** CSP, HSTS, `X-Frame-Options`, `Referrer-Policy`, dan `Permissions-Policy` untuk halaman aplikasi dibuat oleh aplikasi (`config/shield.ts`). nginx tidak menambah header itu ke jawaban aplikasi, supaya tidak ada nilai ganda; nginx hanya memasang header sendiri di halaman yang ia buat (halaman perbaikan, 502, 429).

**Halaman perbaikan.** Dinyalakan dengan satu file penanda, tanpa reload. Sekali saja, buat foldernya dengan mode yang bisa dibaca nginx:

```bash
sudo install -d -m 0755 /opt/apps/sigrak/production/flags
```

Menyalakan halaman perbaikan (semua halaman menampilkannya dengan kode 503):

```bash
sudo touch /opt/apps/sigrak/production/flags/maintenance
```

Mematikannya:

```bash
sudo rm /opt/apps/sigrak/production/flags/maintenance
```

Selama penanda ada, semua permintaan mendapat halaman "SIGRAK sedang diperbaiki" dengan kode 503 dan `Retry-After: 300`, kecuali `/healthz`, supaya pemantauan tetap melihat keadaan aplikasi. Folder harus bisa dibaca nginx (mode `0755`); bila folder `0700`, penanda tidak terbaca dan halaman perbaikan tidak muncul.

**Untuk Netdata.** `stub_status` ada di `http://172.31.250.10:8081/nginx_status`. Port 8081 tidak dibuka ke host; hanya kontainer di jaringan nginx dan host (lewat gateway) yang bisa membacanya.

**Uji lokal.** Sebelum mengubah konfigurasi nginx, jalankan:

```bash
bash deploy/nginx/test/run.sh
```

Skrip menyalakan nginx dengan image yang sama, dua replika `web` tiruan, satu `exam` tiruan, lalu memeriksa `nginx -t`, IP asli dari `CF-Connecting-IP`, pemalsuan header dari alamat lain, `X-Forwarded-For` yang ditimpa, pembagian host, SSE tanpa buffer, halaman perbaikan, batas 429, cache file statis, gzip, batas unggahan, `stub_status`, dan nginx tanpa replika `exam`. Semua baris harus `[ok]`. Proyek Docker `r3-04-nginx-test` dan port `18480` dihapus lagi setelah uji.
