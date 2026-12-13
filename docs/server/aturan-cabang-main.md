# Aturan cabang `main` di GitHub (ruleset)

Panduan ini untuk pemilik. Isinya cara memasang aturan wajib (ruleset) di cabang `main` repositori `arumiforge/sigrak`, supaya tidak ada yang bisa mengubah `main` tanpa pull request (PR) dan pemeriksaan yang lolos (D-543).

> **Status:** belum dipasang (D-623). Di repositori privat, ruleset hanya berlaku bila akun GitHub memakai paket berbayar (Pro atau Team, D-428). Selama belum dipasang, yang menjaga adalah aturan Claude Code (`.claude/settings.json` dan penjaga push `.claude/hooks/push-guard.py`, D-624), hook lokal, dan CI. Pasang aturan di bawah ini begitu paket dinaikkan.

## Isi aturan

| Pengaturan | Nilai | Alasan |
|---|---|---|
| Wajib lewat PR | Ya, **0** persetujuan wajib | Pemilik dan pengembang memakai satu akun GitHub, jadi persetujuan ditulis di bagian *Review* PR (D-541) |
| Pemeriksaan wajib | `Lint, typecheck, test, build`, `Secret scan (gitleaks, whole history)`, `Dependency scan (Trivy, lock files)`, `check` (Commit policy) | CI dan aturan commit harus hijau sebelum digabung |
| Cabang harus terbaru | Ya | Beberapa sesi bekerja bersamaan; PR diuji ulang di atas `main` terbaru |
| Force push | Diblokir | Riwayat `main` tidak boleh ditulis ulang |
| Hapus cabang | Diblokir | `main` tidak boleh terhapus |
| Pengecualian (bypass) | **Tidak ada**, termasuk pemilik | Pemeriksaan yang rusak diperbaiki dulu, baru PR digabung |

## Langkah memasang

1. Buka `https://github.com/arumiforge/sigrak/settings/rules`, lalu klik **New ruleset → New branch ruleset**.
2. **Ruleset name:** `main`. **Enforcement status:** `Active`.
3. **Bypass list:** biarkan kosong.
4. **Target branches:** klik **Add target → Include default branch** (yaitu `main`).
5. Di **Branch rules**, centang:
   - **Restrict deletions**.
   - **Require a pull request before merging**, dengan **Required approvals** `0`.
   - **Require status checks to pass**, lalu centang **Require branches to be up to date before merging**. Klik **Add checks** dan tambahkan keempat nama di tabel di atas satu per satu. Nama pemeriksaan hanya muncul di daftar setelah pemeriksaan itu berjalan sekali di sebuah PR.
   - **Block force pushes**.
6. Biarkan aturan lain tidak dicentang, lalu klik **Create**.

## Memeriksa hasilnya

- Buka PR mana saja yang masih terbuka: tombol **Merge** baru aktif setelah keempat pemeriksaan hijau dan cabangnya terbaru. Bila cabang tertinggal, klik **Update branch**.
- Di komputer Anda, perintah berikut harus ditolak GitHub dengan pesan `GH013: Repository rule violations`:

```bash
git push origin HEAD:main
```

## Bila pemeriksaan rusak karena layanan luar

Tidak ada jalan pintas (D-623). Jalankan ulang pemeriksaan yang gagal dari halaman PR (**Re-run failed jobs**). Bila tetap gagal, minta sesi agen memperbaikinya di PR terpisah, gabungkan PR perbaikan itu lebih dulu, lalu perbarui PR yang tertunda.

## Bila nama pemeriksaan berubah

Nama pemeriksaan diambil dari nama job di `.github/workflows/ci.yml` dan `commit-policy.yml`. Bila nama job diubah, PR yang mengubahnya juga memperbarui tabel di panduan ini, dan pemilik mengganti nama di ruleset (**Settings → Rules → Rulesets → main → Edit**).
