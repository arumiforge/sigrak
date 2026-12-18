# Cloudflare Tunnel, Access, WAF, dan cache

VPS produksi punya satu IPv4 publik (D-496), tetapi tidak ada layanan yang mendengarkan dari luar: semua lalu lintas masuk lewat satu Cloudflare Tunnel per VPS, dan port SSH ditutup di firewall setelah SSH lewat tunnel terbukti ([first-ssh-access.md](first-ssh-access.md) bagian 3). Satu tunnel per VPS (F-004, F-008 dari Fondasi; salinannya di [`docs/fondasi/servers.md`](../fondasi/servers.md)). Semua yang bukan untuk publik ditaruh di belakang Cloudflare Access: halaman login yang dijalankan Cloudflare dan hanya meloloskan orang yang terdaftar. Nama menu di dasbor Cloudflare kadang berubah; langkah di bawah memakai nama menu tahun 2026.

Nilai yang diklik di dasbor (hostname, aturan, ekspresi) tertulis di folder `deploy/cloudflare/` di repo. Ubah file di sana dulu lewat PR, baru dasbornya, supaya repo tetap menjadi catatan apa yang terpasang. Tidak ada token API Cloudflare di repo; semua diatur dengan tangan di dasbor.

## Apa ke mana

| Hostname | Menuju | Di belakang Access? | Siapa boleh masuk |
|---|---|---|---|
| `sigrak.com` | nginx produksi (`127.0.0.1:8199`) | tidak, publik | semua orang (situs publik, D-435) |
| `app.sigrak.com` | nginx produksi | tidak, publik | semua orang (aplikasi punya login sendiri) |
| `ujian.sigrak.com` | nginx produksi | tidak, publik | peserta ujian (login sendiri) |
| `admin.sigrak.com` | nginx produksi | **ya**, `SIGRAK admin` | staf internal (Tim SIGRAK) |
| `peta.sigrak.com` | bucket umum R2 (domain kustom, bukan lewat tunnel), hanya `/maps/` | tidak, publik | browser yang membuka peta di `app.` dan `admin.` (bagian 11) |
| `sigrak.web.id`, `app.sigrak.web.id`, `admin.sigrak.web.id`, `ujian.sigrak.web.id` | nginx staging di VPS staging (`127.0.0.1:8198`, tunnel `sigrak-staging`) | **ya**, `SIGRAK staging`, plus `noindex` | pengembang dan penguji |
| `glitchtip.`, `uptime.`, `netdata.`, `portainer.`, `pghero.`, `backrest.sigrak.com` | panel di proyek `sigrak-ops` (`127.0.0.1:8192`–`8197`) | **ya**, `SIGRAK ops` | grup pemilik saja (D-425), GlitchTip juga (D-487) |
| `ssh-<label>.sigrak.com` | `ssh://127.0.0.1:<port ssh>` | **ya**, `Server sigrak` | pengembang yang punya kunci server |
| `konsol-<label>.sigrak.com` | Cockpit `http://127.0.0.1:9090` | **ya**, `Server sigrak` | pengembang yang punya kunci server |

Staging berjalan di VPS sendiri dengan domain sendiri, `sigrak.web.id` (D-487, D-497): zona kedua di akun Cloudflare yang sama, lewat tunnel milik VPS staging. Dengan begitu susunan hostname aplikasi (`app.`, `admin.`, `ujian.` di bawah `APP_DOMAIN`) sama di produksi dan staging; `APP_DOMAIN` di `stack.env` staging berisi `sigrak.web.id` (diisi `sigrak-setup.sh`).

`<label>` adalah nama pendek server dari `setup.sh` (`SERVER_NAME`): `sigrak-1` untuk produksi, `sigrak-2` untuk cadangan, dan `sigrak-staging` untuk VPS staging. Port mengikuti `/opt/apps/PORTS` (lihat `deploy/ops/PORTS.example` untuk panel ops). Semua hostname ops hanya satu tingkat di bawah `sigrak.com` (`portainer.sigrak.com`, bukan `portainer.ops.sigrak.com`), karena sertifikat gratis Cloudflare hanya mencakup `*.sigrak.com` (D-425). Panduan panel ops: [pemantauan.md](pemantauan.md).

## 1. Tim Zero Trust (sekali per akun Cloudflare)

1. Dasbor Cloudflare → **Zero Trust**. Pertama kali, pilih nama tim (mis. `arumi`) dan paket Free (sampai 50 pengguna).
2. **Settings → Authentication → Login methods**: pakai **One-time PIN** (kode dikirim lewat email). Boleh tambah **Google** supaya orang login dengan akun Google. Setiap orang memakai alamatnya sendiri; tidak ada akun bersama.
3. **Settings → Authentication**: durasi sesi global 24 jam.
4. **Access → Access groups**: buat grup `pemilik`, `pengembang-server`, `tim-sigrak`, `pengembang`, dan `penguji` (daftar di `deploy/cloudflare/access-applications.yaml`). Anggotanya diisi email satu per satu di sini, bukan di policy aplikasi.

## 2. Tunnel per VPS

1. **Networks → Tunnels → Create a tunnel → Cloudflared**, beri nama sesuai label server (`sigrak-1`).
2. Pilih Debian/Ubuntu, salin perintah `cloudflared service install <token>` dan jalankan di server (`setup.sh` sudah memasang `cloudflared`). Token tetap di server; jangan pernah ditempel di chat atau git.
3. **Public hostnames** di tunnel: tambahkan satu baris per hostname dari `deploy/cloudflare/tunnel-ingress.yaml`, selalu menuju `127.0.0.1` (bukan `localhost`):
   - `ssh-<label>` → tipe **SSH** → `127.0.0.1:<port ssh>`
   - `konsol-<label>` → tipe **HTTP** → `127.0.0.1:9090`
   - hostname aplikasi → tipe **HTTP** → `127.0.0.1:<port dari PORTS>`
   - hostname panel ops → tipe **HTTP** → `127.0.0.1:<port panel>` (8192–8197)
4. Setelah menambah hostname aplikasi atau panel ops, tambahkan barisnya di `/opt/apps/PORTS` (`<port> sigrak-<env> <hostname>`; baris ops ada di `deploy/ops/PORTS.example`) supaya `check.sh` mengujinya.
5. **VPS staging** punya tunnel sendiri bernama `sigrak-staging`, berisi `sigrak.web.id`, `app.`, `admin.`, `ujian.sigrak.web.id` → `127.0.0.1:8198`, serta `ssh-sigrak-staging` dan `konsol-sigrak-staging` (blok `staging_ingress` di `tunnel-ingress.yaml`). Panel ops tetap di tunnel `sigrak-1`.
6. **Jangan menambahkan hostname apa pun sebelum aplikasi Access-nya ada** (langkah 3) bila hostname itu harus tertutup. Urutannya: buat aplikasi Access dulu, baru hostname di tunnel.

## 3. Aplikasi Access

**Access → Applications → Add an application → Self-hosted.** Buat empat aplikasi berikut (rincian di `deploy/cloudflare/access-applications.yaml`):

| Aplikasi | Hostname | Policy | Sesi |
|---|---|---|---|
| `Server sigrak` | `ssh-sigrak-1`, `konsol-sigrak-1`, `ssh-sigrak-2`, `konsol-sigrak-2`, `ssh-sigrak-staging`, `konsol-sigrak-staging` | Allow: grup `pengembang-server` (tanpa service token: deploy dikerjakan pemilik di server, D-483) | 12 jam |
| `SIGRAK admin` | `admin.sigrak.com` | Allow: grup `tim-sigrak` (konsol staf tetap meminta login dan 2FA sendiri, D-343) | 24 jam |
| `SIGRAK staging` | `sigrak.web.id`, `app.`, `admin.`, `ujian.sigrak.web.id` | Allow: grup `pengembang` dan `penguji` | 24 jam |
| `SIGRAK ops` | `glitchtip.`, `uptime.`, `netdata.`, `portainer.`, `pghero.`, `backrest.sigrak.com` (nanti juga `plane.`) | Allow: grup `pemilik` saja | 12 jam |

Untuk setiap policy: **Action: Allow**, **Include → Access group**. Pakai grup, supaya menambah atau menghapus orang cukup di satu tempat. Aturan tambahan bila perlu: **Require → Country: Indonesia** untuk `admin.` bila staf tidak pernah bekerja dari luar negeri.

`SIGRAK ops` hanya untuk grup pemilik karena Portainer memegang Docker socket, yang setara akses root ke server (D-425). Satu aplikasi berlaku untuk semua panel ops, jadi grup lain tidak bisa membuka panel mana pun di sana. GlitchTip tetap di dalamnya (D-487): pemilik meneruskan error ke pengembang bila perlu.

Hostname publik (`sigrak.com`, `app.`, `ujian.`) tidak dimasukkan ke Access.

## 4. Terhubung lewat Access

- **Browser** (Cockpit, `admin.`, staging, panel ops): buka hostname-nya, isi email, ketik PIN.
- **SSH dari terminal (Linux, macOS, WSL)**: sekali saja, tambahkan ke `~/.ssh/config`:

  ```
  Host ssh-sigrak-1.sigrak.com
    ProxyCommand cloudflared access ssh --hostname %h
    User <your user>
  ```

  Lalu `ssh ssh-sigrak-1.sigrak.com` membuka login Access di browser pada pemakaian pertama.
- **Bitvise (Windows)**: `cloudflared access tcp --hostname ssh-sigrak-1.sigrak.com --url localhost:2222`, lalu hubungkan Bitvise ke `localhost:2222` ([bitvise.md](bitvise.md)).
- **Otomasi**: tidak ada. CI hanya membangun dan memindai image; pemilik men-deploy dengan tangan di server (D-483), jadi tidak ada service token Access untuk CI. Bila kelak ada otomasi, pakai service token sendiri, jangan login milik orang.

## 5. WAF dan batas permintaan

Paket Free memberi 5 aturan WAF dan 1 aturan batas permintaan (*rate limiting rule*). SIGRAK hanya memakai aturan WAF; aturan batas permintaan tidak dibuat untuk SIGRAK sendiri (D-680). Ekspresinya ada di `deploy/cloudflare/security-rules.yaml`; salin ke **Security → WAF → Custom rules → Create rule → Edit expression**.

Ingat: satu laboratorium sekolah berisi 40–300 murid keluar lewat satu IP publik (D-479). Aturan di sini tidak boleh memblokir satu kelas yang masuk bersamaan.

1. **Custom rules** (urutan dari atas):
   - `CrowdSec`: `(ip.src in $sigrak_crowdsec)` → **Managed Challenge**, paling atas. Daftar IP `sigrak_crowdsec` dan token API-nya dibuat sekali seperti di [server-setup-flow.md](server-setup-flow.md) bagian "CrowdSec"; timer `sigrak-crowdsec-cloudflare-sync` mengisinya dengan blokir CrowdSec di server (D-427, D-487). Tidak memakai bouncer CrowdSec resmi.
   - `Blokir pemindaian`: jalur perangkat lunak yang tidak dipakai SIGRAK (`/wp-`, `.php`, `/.env`, `/.git`, …) → **Block**.
   - `Blokir metode asing`: metode HTTP selain yang dipakai aplikasi → **Block**.
   - `Blokir jalur internal`: `/healthz/queues` dan `/nginx_status` → **Block**.
   - Satu slot sisanya dibiarkan kosong untuk keadaan darurat (misalnya serangan dari satu negara atau satu jaringan).
   - Zona `sigrak.web.id` (staging) tidak butuh aturan ini: seluruhnya di belakang Access.
2. **Rate limiting rule**: jangan buat aturan untuk `/masuk` (D-680). Di paket Free, aturan ini hanya bisa **Block** selama 10 detik dan hanya bisa memeriksa *Path* dan *Verified Bot*. Aturan itu tidak bisa dibatasi ke `POST` di `app.` dan `admin.`, jadi ikut menghitung pembukaan halaman dan situs ujian, lalu memblokir satu laboratorium sekolah. Halaman masuk sudah dilindungi batas aplikasi (600 per menit per IP, 900 per sesi ujian, bisa diubah admin di konsol), `limit_req` dan `limit_conn` di nginx, serta aturan `CrowdSec` di atas. Satu slot ini disimpan untuk aturan `Batas kirim error` pada jalur kirim error GlitchTip. Aturan itu baru dibuat saat aplikasi pertama di VPS lain mengirim error ke GlitchTip ([aplikasi-lain.md](aplikasi-lain.md) bagian 6, D-671); contohnya dicatat sebagai komentar di `security-rules.yaml`. Bila zona naik ke paket Pro, aturan `Batas masuk per IP` yang dicatat sebagai komentar di `security-rules.yaml` bisa dipasang.
3. **Security → Bots**: **Bot Fight Mode mati**. Di paket Free, mode ini tidak bisa dikecualikan untuk IP sekolah dan bisa menantang satu laboratorium sekaligus. CrowdSec dan aturan di atas sudah cukup (D-427).
4. **Security → Settings**: Security Level *Medium*, Browser Integrity Check menyala, Challenge Passage 30 menit.

Setelah memasang, buka **Security → Events** keesokan harinya: aturan yang memblokir pengguna sungguhan harus segera diperbaiki di file dan di dasbor.

## 6. Cache untuk aset

Semua file CSS, JS, font, dan gambar hasil build punya nama ber-hash di `/assets/` dan dikirim nginx dengan cache satu tahun (`immutable`). Setiap deploy mengganti namanya, jadi cache tidak perlu dibersihkan setelah deploy. Nilainya di `deploy/cloudflare/cache-rules.yaml`.

1. **Caching → Cache Rules → Create rule** `Aset ber-hash`: ekspresi dari file, **Eligible for cache**, Edge TTL **Use cache-control header if present**, Browser TTL **Respect origin**, Cache key: abaikan query string.
2. Di **zona `sigrak.web.id`** (staging): **Create rule** `Lewati cache untuk staging`: semua hostname → **Bypass cache**.
3. **Caching → Tiered Cache**: nyalakan **Smart Tiered Caching**.
4. **Speed → Optimization**: Brotli menyala; **Rocket Loader mati** (ia mengubah skrip dan merusak CSP nonce).
5. **Caching → Configuration**: Browser Cache TTL *Respect existing headers*; Always Online mati.

Halaman, `/healthz`, `/galat`, dan semua jawaban yang memakai sesi tidak pernah di-cache.

## 7. DNS untuk email (SPF dan DMARC)

`sigrak.com` belum mengirim email; email aplikasi lewat Gmail SMTP dari alamat `@gmail.com` (D-431). Supaya tidak ada yang bisa mengirim email palsu atas nama `sigrak.com`, tambahkan di **DNS → Records** (nilai di `deploy/cloudflare/dns-mail.yaml`):

| Tipe | Nama | Isi |
|---|---|---|
| TXT | `@` | `v=spf1 -all` |
| TXT | `_dmarc` | `v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s` |
| MX | `@` | `.` dengan prioritas 0 (domain tidak menerima email) |
| TXT | `*._domainkey` | `v=DKIM1; p=` |

Bila nanti **Email Routing** Cloudflare dinyalakan, ia menambah MX dan SPF sendiri: ganti SPF di atas dengan yang ditunjukkan Email Routing, hapus MX `.`, dan biarkan DMARC. Bila ingin laporan DMARC, pakai **Email → DMARC Management**; Cloudflare menambahkan alamat laporannya sendiri.

## 8. Pengaturan situs yang terkait

- **SSL/TLS → Overview**: Full. **Edge certificates**: Always Use HTTPS menyala.
- Staging: nginx mengirim `X-Robots-Tag: noindex` dan Access tetap menyala ([`docs/fondasi/web-baseline.md`](../fondasi/web-baseline.md) §8).
- **Pindah ke VPS cadangan**: di tunnel VPS cadangan, tambahkan hostname aplikasi dan panel ops yang sama; hapus dari tunnel utama. DNS mengikuti tunnel, jadi DNS tidak perlu diubah ([pemulihan-darurat.md](pemulihan-darurat.md)).

## 9. Orang masuk dan keluar

- Masuk: tambahkan emailnya ke Access group yang sesuai; untuk akses server tambahkan juga public key-nya ([bitvise.md](bitvise.md) bagian E).
- Keluar: hapus dari Access group, hapus kuncinya dari `authorized_keys` di setiap server, dan cabut sesi aktifnya (Access → Users).
- Periksa grup tiap bulan, bersamaan dengan daftar kunci (D-432, `jadwal-perawatan.md`).

## 10. Daftar periksa

Centang satu per satu saat memasang server baru atau memeriksa ulang:

- [ ] Login methods: One-time PIN (dan Google bila dipakai); sesi global 24 jam
- [ ] Lima Access group dibuat dan berisi orang yang benar
- [ ] Empat aplikasi Access: `Server sigrak`, `SIGRAK admin`, `SIGRAK staging`, `SIGRAK ops`
- [ ] Tidak ada service token di `Server sigrak` (deploy manual, D-483)
- [ ] Zona `sigrak.web.id` (staging) terdaftar di akun yang sama (D-487, D-497)
- [ ] Tunnel per VPS dengan semua hostname dari `tunnel-ingress.yaml` (`sigrak-1`, `sigrak-2`, dan `sigrak-staging` dengan blok `staging_ingress`); baris yang sama di `/opt/apps/PORTS`, termasuk `8197 sigrak-ops-glitchtip glitchtip.sigrak.com` (dibaca `check-app`)
- [ ] Buka setiap hostname tertutup di jendela penyamaran: yang muncul halaman login Access, bukan aplikasinya
- [ ] Daftar IP akun `sigrak_crowdsec`; token API khusus (izin **Account Filter Lists: Edit**, akun SIGRAK saja) di password manager dan `/opt/apps/sigrak/crowdsec/stack.env`
- [ ] Empat custom rule WAF (`CrowdSec` paling atas, Managed Challenge); tidak ada rate limiting rule untuk `/masuk` (D-680); `Batas kirim error` hanya dipasang selama ada aplikasi di VPS lain
- [ ] Bot Fight Mode mati; Security Level *Medium*
- [ ] Cache Rule `Aset ber-hash`, bypass staging, Smart Tiered Caching, Brotli menyala, Rocket Loader mati
- [ ] DNS: SPF `v=spf1 -all`, DMARC `p=reject`, MX `.`, DKIM kosong
- [ ] SSL/TLS Full dan Always Use HTTPS
- [ ] Peta (bagian 11): domain kustom `peta.sigrak.com` di bucket umum R2, r2.dev mati, CORS untuk `app.` dan `admin.`, jalur selain `/maps/` diblokir, Cache Rule `Peta`, `MAPS_PUBLIC_BASE_URL` di `stack.env` produksi, `curl` dari kedua asal lolos

## 11. Peta dari R2 (`peta.sigrak.com`)

Berkas peta (batas wilayah dalam format PMTiles) tidak berisi data pribadi. Karena itu berkas ini disimpan di bucket umum R2, dan browser membacanya langsung dari `peta.sigrak.com` (D-484, D-493). Aplikasi tidak perlu melayani setiap potongan peta. Nilai yang diklik ada di `deploy/cloudflare/r2-maps.yaml`.

1. **R2 → bucket umum → Settings → Public access → Custom Domains → Connect Domain**: isi `peta.sigrak.com`. Cloudflare membuat catatan DNS-nya sendiri. Biarkan **r2.dev** tetap mati.
2. **Settings → CORS policy → Add CORS policy**: tempel JSON berikut (sama dengan `cors_policy` di `r2-maps.yaml`). Isinya: asal `app.` dan `admin.`, metode `GET` dan `HEAD`, header `Range`, dan header yang boleh dibaca browser.

   ```json
   [
     {
       "AllowedOrigins": ["https://app.sigrak.com", "https://admin.sigrak.com"],
       "AllowedMethods": ["GET", "HEAD"],
       "AllowedHeaders": ["Range"],
       "ExposeHeaders": ["ETag", "Content-Range", "Content-Length", "Accept-Ranges"],
       "MaxAgeSeconds": 86400
     }
   ]
   ```

3. **Batasi ke `maps/`**: bucket umum juga menyimpan file lain (gambar Kabar, aset buatan). Ganti ekspresi aturan WAF `Blokir jalur internal` dengan yang ada di `security-rules.yaml`, sehingga semua jalur di `peta.sigrak.com` selain `/maps/` diblokir. Slot aturan cadangan tetap kosong.
4. **Caching → Cache Rules → Create rule** `Peta`: ekspresi dari `cache-rules.yaml`, **Eligible for cache**, Edge TTL **Use cache-control header if present**, Browser TTL **Respect origin**. Lama cache tiap berkas diatur oleh `maps:publish`: arsip satu tahun (`immutable`, karena namanya memuat hash isinya), `index.json` 60 detik.
5. **`stack.env` produksi**: isi `MAPS_PUBLIC_BASE_URL=https://peta.sigrak.com/maps`. Bila `STORAGE_PUBLIC_S3_PREFIX` diisi, sisipkan prefiks itu sebelum `maps`. Deploy ulang tag yang sedang jalan supaya CSP mengizinkan asal ini. Di staging, biarkan kosong: aplikasi staging melayani berkas peta sendiri.
6. **Unggah berkas peta** setiap kali `tiles.sh` membuat berkas baru. Salin folder `storage/public/maps` dari komputer tempat berkas dibuat ke server, misalnya ke `/opt/apps/sigrak/production/maps-upload`, lalu jalankan dari folder produksi (fungsi `dc` ada di [compose-and-processes.md](compose-and-processes.md)):

   ```bash
   dc run --rm -v /opt/apps/sigrak/production/maps-upload:/maps:ro web node ace maps:publish --from /maps
   ```

   Arsip diunggah lebih dulu (arsip yang sudah ada dilewati), `index.json` paling akhir. Aplikasi memakai berkas baru paling lambat satu menit kemudian. Tambahkan `--dry-run` untuk melihat daftar berkas tanpa mengunggah. Setelah selesai, folder `maps-upload` boleh dihapus.
7. **Periksa** dari komputer mana pun (ganti `<arsip>` dengan nama berkas `.pmtiles` dari keluaran perintah di atas):

   ```bash
   curl -s -o /dev/null -D - -H 'Origin: https://admin.sigrak.com' -H 'Range: bytes=0-15' https://peta.sigrak.com/maps/<arsip>
   curl -s -o /dev/null -D - -H 'Origin: https://app.sigrak.com' -H 'Range: bytes=0-15' https://peta.sigrak.com/maps/<arsip>
   curl -s -o /dev/null -w '%{http_code}\n' https://peta.sigrak.com/lainnya.txt
   ```

   Dua perintah pertama harus menjawab `206` dengan `access-control-allow-origin` yang sama dengan `Origin` yang dikirim dan `cache-control: public, max-age=31536000, immutable`. Perintah ketiga harus `403`. Bila perintah kedua masih menjawab dengan asal `admin.` (jawaban lama dari cache), kosongkan dulu `MAPS_PUBLIC_BASE_URL` supaya aplikasi melayani peta sendiri, lalu laporkan ke pengembang. Terakhir, buka **Peta uji coba** di `admin.`: peta harus tampil, dan di DevTools permintaan berkas peta menuju `peta.sigrak.com`.

Konsol memberi tahu provinsi mana yang sudah punya sekolah tetapi belum punya berkas peta (halaman **Peta uji coba** dan **Kesehatan sistem**). Berkas untuk provinsi itu dibuat pemilik dengan `scripts/data/boundaries/tiles.sh`, lalu diunggah seperti langkah 6.
