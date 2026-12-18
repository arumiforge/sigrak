# Usulan peningkatan server dan alat tambahan

Daftar usulan yang sudah dibahas pemilik pada 27 November 2026. Kolom "Keputusan" berisi hasilnya: ✅ dipakai, ✗ tidak atau ditunda, ⏳ nanti, ☐ belum dibahas. Keputusan resminya ada di `docs/agent/decisions/operations.md` (D-424…D-432, D-653) dan dikerjakan di R3. Yang sudah diputuskan (nginx, Docker Compose, PostgreSQL 19 + pgBackRest, Redis 8 (dua kontainer: state dan cache, D-480), GlitchTip, tmux, Cloudflare Tunnel dan Access, backup R2 + disk pribadi + penyedia kedua) tidak diulang di sini.

Arti prioritas:

- **Sangat disarankan**: risikonya besar bila tidak ada, bebannya kecil.
- **Disarankan**: jelas berguna, bisa menyusul setelah peluncuran.
- **Opsional**: bagus bila ada waktu atau kebutuhan.
- **Tidak disarankan**: dijelaskan supaya tidak dipasang tanpa sengaja.

Beban: **S** kecil (jam), **M** sedang (hari), **L** besar (minggu). Biaya ditulis "gratis" bila tidak ada tagihan.

## 1. Keamanan server

| Usulan | Fungsinya | Kenapa berguna untuk SIGRAK | Biaya / beban | Prioritas | Keputusan |
|---|---|---|---|---|---|
| **Ubuntu Pro (gratis untuk 5 mesin)** | Livepatch (patch kernel tanpa reboot) dan ESM (patch keamanan paket universe) | Server jarang perlu reboot untuk patch kernel; lebih banyak paket yang ditambal | gratis / S | Sangat disarankan | ✅ Ya, gratis untuk pribadi, di produksi dan cadangan; token hanya di pengelola kata sandi (D-424) |
| **CrowdSec + daftar IP Cloudflare** | Membaca log nginx, mengenali penyerang (scan, brute force), lalu menantang mereka **di Cloudflare** lewat daftar IP `sigrak_crowdsec` dan satu aturan WAF (D-487) | Pengganti fail2ban: blokir berdasar IP asli dari Cloudflare, tetap aman walaupun VPS kini punya IPv4 publik (D-496) | gratis / M | Disarankan | ✅ Ya (D-427) |
| **Aturan WAF dan rate limit Cloudflare** | Menahan pemindaian, metode asing, jalur internal, dan IP yang diblokir CrowdSec di tepi Cloudflare | Serangan berhenti sebelum sampai VPS | gratis (paket Free punya batas aturan) / S | Sangat disarankan | ✅ Ya, aturan WAF (D-427). Rate limit untuk `/masuk` tidak dipakai di paket Free karena hanya bisa Block dan akan memblokir sekolah; baru dipasang bila naik ke Pro (D-680) |
| **Lynis** | Audit keamanan server, memberi skor dan saran | Pemeriksaan rutin tiap 3 bulan, hasil dibandingkan | gratis / S | Disarankan | ✅ Ya, tiap 3 bulan (D-427) |
| **auditd** | Mencatat siapa menjalankan perintah penting (sudo, ubah file sistem) | Jejak bila terjadi insiden; selaras dengan "satu orang satu akun" | gratis / S | Disarankan | ✅ Ya, aturan terfokus: sudo, `/etc`, kunci SSH, socket Docker (D-427) |
| **needrestart** | Memberi tahu layanan mana yang perlu di-restart setelah update | Patch benar-benar aktif, bukan hanya terpasang | gratis / S | Disarankan | ✅ Ya; cek dulu apakah bawaan Ubuntu 26.04 (D-427) |
| **AIDE (cek integritas file)** | Memberi tahu bila file sistem berubah tanpa izin | Deteksi dini bila server disusupi | gratis / M (perlu disetel supaya tidak berisik) | Opsional | ✗ Belum |
| **Profil AppArmor untuk kontainer** | Membatasi apa yang bisa dilakukan proses di kontainer | Lapisan tambahan bila aplikasi dibobol | gratis / L | Opsional | ✗ Belum |
| **Docker rootless** | Docker tanpa hak root | Lebih aman, tetapi merepotkan port, volume, dan skrip lapisan A (`deploy/server/base/`) | gratis / L | Tidak disarankan sekarang | ✗ Tidak |
| **Portainer** | Panel web untuk Docker | Memudahkan, tetapi butuh akses Docker socket (setara root) dan menambah pintu masuk; Cockpit + terminal sudah cukup | gratis / S | Tidak disarankan | ✅ Ya, Portainer CE di `127.0.0.1`, lewat `portainer.sigrak.com` di belakang Access, hanya grup pemilik; untuk lihat, restart, log; risiko socket Docker dicatat (D-425) |

## 2. Keamanan kode dan rantai pasok

| Usulan | Fungsinya | Kenapa berguna | Biaya / beban | Prioritas | Keputusan |
|---|---|---|---|---|---|
| **Renovate atau Dependabot** | PR otomatis untuk pembaruan paket npm, image Docker, GitHub Actions | Menjalankan aturan versi yang sudah disetujui (dikunci persis, update lewat PR) | gratis / S | Sangat disarankan | ✅ Renovate; GitHub Actions dikunci ke SHA commit (D-428) |
| **Trivy di CI** | Memindai image Docker dan dependensi untuk celah keamanan | Image tidak naik ke produksi bila ada celah berat | gratis / S | Sangat disarankan | ✅ Ya (D-428) |
| **gitleaks di CI dan hook** | Menolak commit yang berisi rahasia (token, password) | Mencegah kebocoran, apalagi repo pernah publik | gratis / S | Sangat disarankan | ✅ Ya, di CI dan hook (D-428) |
| **GitHub secret scanning dan push protection** | Fitur GitHub yang sama tujuannya | Lapisan kedua; tersedia untuk repo privat di paket tertentu | tergantung paket GitHub / S | Disarankan | ✅ Ya, pemilik menyalakannya di pengaturan repo GitHub; langkahnya di bawah tabel (D-653) |
| **Tanda tangan image (cosign) dan SBOM** | Membuktikan image di server memang dibangun CI kita | Mencegah image palsu; berguna bila tim bertambah | gratis / M | Opsional | ☐ Belum dibahas |
| **Branch protection di `main`** | CI wajib hijau, tidak boleh push langsung | Menegakkan aturan commit dan atribusi | gratis / S | Sangat disarankan | ✗ Ditunda: repo privat butuh paket GitHub berbayar (D-428); pengaturannya siap di [aturan-cabang-main.md](aturan-cabang-main.md) (D-623) |

### Menyalakan secret scanning dan push protection (pemilik, D-653)

1. Buka repo di GitHub, lalu **Settings**.
2. Di menu kiri, pilih **Advanced Security** (di tampilan lama: **Code security**).
3. Pada **Secret Protection**, klik **Enable**.
4. Pada **Push protection**, klik **Enable**.
5. Bila tombolnya tidak ada atau meminta upgrade, fitur ini belum tersedia di paket GitHub yang dipakai; biarkan dulu, gitleaks di CI dan hook tetap menjaga (D-428).

Setelah aktif, GitHub menolak push yang berisi rahasia yang dikenalnya dan menampilkan temuan di tab **Security**.

## 3. Database dan performa

| Usulan | Fungsinya | Kenapa berguna | Biaya / beban | Prioritas | Keputusan |
|---|---|---|---|---|---|
| **PgBouncer** | Menggabungkan koneksi database dari banyak proses | Dengan 4+ salinan web dan beberapa worker, koneksi ke PostgreSQL bisa membengkak; PgBouncer menjaganya tetap kecil | gratis / M | Sangat disarankan | ✅ Ya; batasan desain R1: konteks RLS dengan `SET LOCAL` per transaksi (D-429) |
| **pg_stat_statements + PgHero** | Melihat query paling lambat dan saran indeks | Menemukan halaman lambat sebelum guru mengeluh | gratis / S | Disarankan | ✅ Ya, PgHero di belakang Access (D-429) |
| **Penyetelan PostgreSQL (pgtune)** | `shared_buffers`, `work_mem`, dll sesuai bagian PostgreSQL di VPS (6 GB dari 24 GB, D-508; disetel lagi setelah uji beban R3-10) | Database memakai RAM dengan benar | gratis / S | Sangat disarankan | ✅ Ya, sesuai bagian VPS untuk PostgreSQL (D-429) |
| **Modul brotli di nginx** | Kompresi lebih kecil dari gzip | File JS/CSS lebih cepat dimuat di HP | gratis / S | Opsional (Cloudflare juga bisa) | ☐ Belum dibahas |
| **Cache Rules dan Tiered Cache Cloudflare** | File statis disimpan di server Cloudflare dekat pengguna | Halaman lebih cepat, beban VPS turun | gratis / S | Sangat disarankan | ✅ Ya (D-429) |
| **Replika baca PostgreSQL** | Salinan database untuk laporan berat | Baru perlu bila sekolah sangat banyak | biaya VPS / L | Opsional (nanti) | ☐ Nanti |

## 4. Pemantauan dan peringatan

| Usulan | Fungsinya | Kenapa berguna | Biaya / beban | Prioritas | Keputusan |
|---|---|---|---|---|---|
| **Pemantau dari luar (UptimeRobot, Better Stack, atau sejenisnya)** | Mengecek `app.sigrak.com` dari internet tiap menit | Bila VPS mati, pemantau di VPS yang sama ikut mati; pemantau luar tetap memberi tahu | gratis (paket dasar) / S | Sangat disarankan | ✅ Better Stack gratis (D-426) |
| **Uptime Kuma (di VPS)** | Pemantau internal plus halaman status | Halaman status untuk sekolah ("layanan normal / sedang perbaikan") | gratis / S | Disarankan | ✅ Ya, hanya pemeriksaan internal; halaman status di Better Stack (D-426) |
| **Healthchecks.io (atau sejenisnya)** | "Saklar orang mati" untuk tugas terjadwal: backup, sinkron WAL, latihan pemulihan | Memberi tahu bila backup **tidak** jalan, bukan hanya bila gagal | gratis (paket dasar) / S | Sangat disarankan | ✗ Diganti heartbeat Better Stack (D-426) |
| **Netdata** | Grafik CPU, RAM, disk, kontainer secara langsung | Pasang cepat, ringan, langsung terlihat | gratis / S | Disarankan | ✅ Ya, lokal saja, telemetri mati, retensi dibatasi (D-426) |
| **Prometheus + Grafana + exporter** | Metrik lengkap dan dasbor jangka panjang | Lebih kuat dari Netdata, tetapi butuh RAM dan perawatan | gratis / M–L | Opsional (setelah ramai) | ⏳ Nanti, bila perlu (D-426) |
| **Dozzle** | Melihat log kontainer lewat browser (read-only) | Membaca log tanpa SSH; ditaruh di belakang Access | gratis / S | Disarankan | ✗ Tidak; log dibaca di Portainer (D-425) |
| **Loki** | Menyimpan dan mencari log terpusat | Berguna bila server bertambah; untuk satu VPS, Dozzle + log Docker cukup | gratis / M | Opsional | ☐ Belum dibahas |
| **Peringatan ke Slack** | Semua peringatan (pemantau, backup, GlitchTip) masuk ke Slack | Cepat terbaca di HP | gratis / S | Sangat disarankan | ✅ Semua ke Slack, satu kanal dan webhook untuk setiap alat: Uptime Kuma, Netdata, GlitchTip; Better Stack lewat integrasinya sendiri (D-426) |
| **Laporan CSP ke GlitchTip** | Browser melapor bila ada skrip asing yang diblokir | Deteksi dini XSS atau ekstensi nakal | gratis / S | Disarankan | ✅ Ya; pengembang menambah alamat laporan setelah stack `sigrak-ops` dengan GlitchTip berjalan di sigrak-1 (D-653) |

## 5. Backup dan pemulihan

| Usulan | Fungsinya | Kenapa berguna | Biaya / beban | Prioritas | Keputusan |
|---|---|---|---|---|---|
| **Latihan pemulihan otomatis bulanan** | Skrip memulihkan backup terbaru ke VPS cadangan, lalu mengecek datanya | Backup yang tidak pernah diuji belum tentu bisa dipakai; menjaga target pulih ≤ 1 jam (D-405) | gratis / M | Sangat disarankan | ✅ Ya, bulanan; sebelum ada VPS cadangan, ke kontainer PostgreSQL sementara di VPS yang sama (D-430) |
| **Backrest (UI untuk restic)** | Panel web untuk melihat dan memulihkan backup restic | Memudahkan orang non-teknis memeriksa backup | gratis / S | Opsional | ✅ Ya, di belakang Access (D-430) |
| **Object Lock / versi di bucket backup** | Backup tidak bisa dihapus atau ditimpa selama N hari | Melindungi dari ransomware atau kunci yang bocor | biaya kecil / S | Sangat disarankan | ✅ Ya, masa kunci disesuaikan dengan jadwal prune restic dan expire pgBackRest (D-430) |
| **Snapshot VPS dari penyedia** | Salinan seluruh disk dari panel penyedia | Lapisan tambahan; bukan pengganti backup | biaya kecil / S | Opsional | ☐ Belum dibahas |

## 6. Email

| Usulan | Fungsinya | Kenapa berguna | Biaya / beban | Prioritas | Keputusan |
|---|---|---|---|---|---|
| **SPF, DKIM, DMARC untuk sigrak.com** | Catatan DNS yang membuktikan email benar dari kita | Email undangan dan reset password tidak masuk spam | gratis / S | Sangat disarankan | ✅ Sementara SPF `v=spf1 -all` dan DMARC `p=reject` karena belum ada email dari domain (D-431) |
| **Penyedia email transaksional (Brevo, Postmark, Amazon SES, dll)** | Pengganti Gmail SMTP (D-110) | Gmail punya batas kirim harian; penyedia khusus lebih andal saat sekolah banyak | gratis–murah / S | Disarankan (sebelum ramai) | ✗ Belum: Gmail SMTP dulu, kode pengirim netral (D-431) |

## 7. Alat terminal untuk pengembang (di server)

Kecil, aman, memudahkan kerja harian. Bisa dipasang sekaligus oleh `sigrak-setup.sh`.

| Alat | Fungsinya | Prioritas | Keputusan |
|---|---|---|---|
| `btop` | Melihat CPU, RAM, proses | Disarankan | ✅ Ya (D-427) |
| `ncdu` | Mencari apa yang memenuhi disk | Disarankan | ✅ Ya (D-427) |
| `lazydocker` | Tampilan terminal untuk kontainer, log, dan restart | Disarankan | ✗ Tidak; pakai Portainer (D-425) |
| `jq` | Membaca output JSON | Disarankan | ✅ Ya (D-427) |
| `chrony` | Jam server selalu tepat (penting untuk token, log, ujian) | Sangat disarankan | ✅ Ya; cek dulu apakah bawaan Ubuntu 26.04 (D-427) |
| `zram` | Swap terkompresi di RAM, mengurangi tulis ke SSD | Opsional | ✅ Ya (D-427) |

## 8. Proses dan dokumentasi

| Usulan | Fungsinya | Prioritas | Keputusan |
|---|---|---|---|
| **Runbook insiden** | Langkah singkat untuk "situs mati", "disk penuh", "database lambat", "kunci bocor" | Sangat disarankan | ✅ Ya (D-432) |
| **Jadwal perawatan rutin** | Bulanan: latihan pemulihan, cek Lynis, cek kunci SSH dan grup Access. Tahunan: tinjau versi besar | Sangat disarankan | ✅ Ya (D-432) |
| **Halaman status untuk sekolah** | Sekolah tahu bila ada gangguan tanpa menghubungi admin | Disarankan | ✅ Better Stack di `status.sigrak.com` (D-426, D-432) |
| **Lingkungan pratinjau per PR** | Tiap PR dapat alamat uji sendiri | Opsional (mahal untuk satu VPS) | ☐ Belum dibahas |

## Saran urutan bila ingin mulai dari yang paling penting

1. **Sebelum peluncuran**:
   - Ubuntu Pro, aturan WAF Cloudflare, branch protection.
   - Renovate, Trivy, gitleaks.
   - PgBouncer, penyetelan PostgreSQL, Cache Rules Cloudflare.
   - Pemantau dari luar, Healthchecks.io, peringatan ke Slack.
   - Latihan pemulihan otomatis, Object Lock.
   - SPF/DKIM/DMARC, chrony, runbook insiden.
2. **Bulan pertama setelah peluncuran**:
   - CrowdSec, auditd, needrestart, Lynis.
   - Netdata, Dozzle, Uptime Kuma, laporan CSP.
   - pg_stat_statements + PgHero, penyedia email transaksional.
3. **Nanti, bila perlu**: Prometheus + Grafana, Loki, AIDE, AppArmor, cosign/SBOM, replika baca, lingkungan pratinjau.

Urutan di atas ditulis sebelum keputusan 27 November 2026. Yang berubah: Healthchecks.io diganti heartbeat Better Stack, Dozzle dan lazydocker diganti Portainer, branch protection ditunda. Usulan yang masih ☐ bisa dibahas kapan saja; keputusannya dicatat di log keputusan (`docs/agent/decisions/operations.md`) lalu kolom ini diperbarui.
