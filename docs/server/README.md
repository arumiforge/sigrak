# Panduan server

Panduan praktis untuk menyiapkan dan menjalankan server SIGRAK: VPS produksi `sigrak-1` (8 core AMD EPYC, RAM 24 GB, SSD 300 GB, satu IPv4 publik, D-496), VPS cadangan dingin `sigrak-2` (D-391), dan VPS staging sendiri `sigrak-staging` dengan domain `sigrak.web.id` (D-497). Panduan ini mengikuti playbook server dan kontrak aplikasi yang disalin dari Fondasi ([`docs/fondasi/`](../fondasi/README.md), salinan milik SIGRAK sendiri, D-490), lalu menambahkan kebutuhan SIGRAK. Server tidak memerlukan repo Fondasi. Tidak ada alamat IP, port, password, atau kunci di sini; semuanya disimpan di password manager.

Bahasa: panduan di folder ini memakai bahasa Indonesia (permintaan pemilik). Perintah bash, pesan skrip, dan output tetap bahasa Inggris.

| Panduan | Dipakai saat |
|---|---|
| [panduan-sigrak-1.md](panduan-sigrak-1.md) (PDF: [`docs/pdf/panduan-sigrak-1.pdf`](../pdf/panduan-sigrak-1.pdf)) | Mulai dari sini: semua yang sudah dikerjakan di `sigrak-1` sampai live, pekerjaan rutin (deploy, rollback, cek), masalah yang pernah terjadi beserta jalan keluarnya, dan pekerjaan yang tersisa |
| [ssh-key.md](ssh-key.md) | Membuat SSH key (public key) dari nol: Windows PowerShell, Bitvise, macOS/Linux/WSL |
| [first-ssh-access.md](first-ssh-access.md) | VPS baru hanya diberi username dan password: pasang kunci, matikan password, lalu tutup port SSH dari luar setelah SSH lewat tunnel terbukti (konsol VNC penyedia sebagai jalan darurat) |
| [uji-kekuatan-server.md](uji-kekuatan-server.md) | Sebelum VPS dipakai: uji kekuatan dengan `bench.sh` (CPU, RAM, disk, jaringan, dibanding spesifikasi), apa yang bisa diambil host (steal CPU, balloon), blokir balloon, dan pemeriksaan host setiap 5 menit |
| [akun-admin.md](akun-admin.md) | VPS hanya memberi akun root: membuat akun admin pribadi dengan sudo |
| [bitvise.md](bitvise.md) | Terhubung dari Windows dengan Bitvise SSH Client dan public key |
| [cloudflare-access.md](cloudflare-access.md) | Menyiapkan rute tunnel, Cloudflare Access (SSH, Cockpit, `admin.`, staging di domainnya sendiri, panel ops), aturan WAF termasuk daftar IP CrowdSec, cache, DNS email, dan berkas peta dari R2 lewat `peta.sigrak.com` (`node ace maps:publish`) |
| [server-setup-flow.md](server-setup-flow.md) | Dari server Ubuntu 26.04 yang baru diinstal sampai semua aplikasi menjawab (`check.sh` → `setup.sh` → lapisan SIGRAK → S9) |
| [compose-and-processes.md](compose-and-processes.md) | Susunan Docker Compose, jaringan, peran proses, deploy manual dan rollback, pemakaian banyak core, pembagian memori, dan dua Redis (state dan cache) |
| [data-contoh-staging.md](data-contoh-staging.md) | Mengisi staging dengan data contoh buatan (`node ace staging:seed`), akun contoh per peran, serta mengosongkan dan mengisi ulang; tidak pernah di produksi |
| [backup-dan-pemulihan.md](backup-dan-pemulihan.md) | Backup database (pgBackRest) dan konfigurasi server (restic) ke IDCloudHost, salinan bulanan ke R2, latihan pemulihan bulanan, memulihkan ke waktu tertentu |
| [pemulihan-darurat.md](pemulihan-darurat.md) | VPS produksi hilang: membangun SIGRAK di VPS cadangan dari backup saja, memindahkan hostname, dan latihannya |
| [pemantauan.md](pemantauan.md) | Proyek `sigrak-ops`: GlitchTip, Uptime Kuma, Netdata, Portainer, PgHero, Backrest, dan pelaporan error aplikasi |
| [aplikasi-lain.md](aplikasi-lain.md) | Menjalankan aplikasi lain di `sigrak-1` atau di VPS sendiri: port, rute tunnel, CPU dan memori, GlitchTip, Uptime Kuma, dan Netdata per aplikasi, serta kapan dan cara memindahkannya |
| [sekolah-satu-ip.md](sekolah-satu-ip.md) | Banyak murid masuk dari satu IP sekolah: IP asli lewat nginx, batas `limit_req`/`limit_conn`, Cloudflare tanpa rate limit untuk `/masuk` di paket Free (D-680), dan penyetelan CrowdSec supaya sekolah tidak terblokir |
| [terminal-safety.md](terminal-safety.md) | Bekerja di terminal server: tmux, riwayat perintah, logout otomatis |
| [terminal-zsh-neovim.md](terminal-zsh-neovim.md) | Terminal nyaman untuk kerja harian: zsh dan Neovim di akun admin, root tetap bash |
| [rekomendasi-tambahan.md](rekomendasi-tambahan.md) | Usulan peningkatan dan alat tambahan untuk diputuskan pemilik (keamanan, database, pemantauan, backup, email, alat terminal) |
| [runbook-insiden.md](runbook-insiden.md) | Ada gangguan: situs mati, disk penuh, database lambat, kunci atau rahasia bocor, backup atau WAL terlambat |
| [jadwal-perawatan.md](jadwal-perawatan.md) | Perawatan rutin harian, mingguan, bulanan, tiga bulanan, dan tahunan: update, backup dan latihan pemulihan, sertifikat, disk, log, pemantauan, tinjauan akses |
| [halaman-status.md](halaman-status.md) | Memberi tahu sekolah lewat halaman status `status.sigrak.com`: kapan menulis laporan, caranya, dan contoh teks |
| [aturan-cabang-main.md](aturan-cabang-main.md) | Memasang aturan wajib (ruleset) di cabang `main` GitHub: PR wajib, pemeriksaan CI wajib hijau, force push dan hapus diblokir; belum dipasang sampai paket GitHub dinaikkan (D-623) |

Urutan untuk server baru: ssh-key → first-ssh-access → (bitvise) → uji-kekuatan-server → server-setup-flow (dengan `ADMIN_USER`, lihat akun-admin), yang mengarahkan ke cloudflare-access di langkah tunnel → terminal-zsh-neovim.

Urutan setelah server siap: compose-and-processes (deploy pertama) → backup-dan-pemulihan (pemasangan pertama, langsung setelah deploy pertama) → pemantauan → cloudflare-access (hostname dan WAF). Saat ada gangguan: runbook-insiden; bila VPS hilang: pemulihan-darurat.

Status (2026-11-29, R3-09): skrip dan konfigurasi yang disebut di panduan ini sudah dibuat di fase R3 (`deploy/compose.yaml`, `deploy/nginx/`, `deploy/backup/`, `deploy/ops/`, `deploy/crowdsec/`, `deploy/cloudflare/`, `deploy/server/`) dan sudah diuji bersama di Docker lokal: deploy dengan image asli, uji beban k6 lewat nginx (termasuk 600 orang masuk dari satu IP sekolah tanpa terblokir), backup ke penyimpanan S3, dan latihan pindah server dari backup saja ([pemulihan-darurat.md](pemulihan-darurat.md) bagian "Hasil latihan"). Yang belum diuji: systemd sungguhan (timer), Cloudflare sungguhan (tunnel, Access, daftar IP), IDCloudHost sungguhan (Object Lock), dan kecepatan unduh backup di VPS. Semua itu diuji pada percobaan pertama di VPS produksi (D-485, R3-10). `setup.sh`/`check.sh` adalah salinan SIGRAK sendiri di `deploy/server/base/` dan sudah ditulis untuk Ubuntu 26.04 (D-413, D-490).
