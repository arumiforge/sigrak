# Lembar tinjauan P4-22-reg: registri regulasi

Untuk: Pemilik SIGRAK (D-547). Tim Validasi SIGRAK memeriksa ulang nanti di Validator konsol (RS-62).

## Yang ditinjau

- **Berkas:** `docs/data/taxonomy/regulations.json` (versi `TAX-2026-R1`, status sekarang `draft`).
- **Isi:** 40 regulasi dan 30 hubungan antarregulasi (14 melaksanakan, 8 merujuk, 6 mengubah, 2 mencabut). Status: 32 berlaku, 6 diubah, 2 dicabut. Verifikasi: 24 dibaca dari salinan resmi, 4 dari salinan cermin, 7 dari sumber sekunder, 5 belum diverifikasi.
- **Jika disetujui:** status berkas menjadi `active`, peninjau `Pemilik SIGRAK` dengan tanggal.

## Yang sudah diperiksa agen (pracek D-447, `docs/drafts/data-precheck/taxonomy.md`)

- Semua berkas sumber ada dan sidik SHA-256 cocok. Tanggal dan nomor dibaca dari salinan resmi.
- Temuan sudah dibetulkan di data: KMA 736/2026 berstatus diubah; lampiran yang diubah BKPDM 020/2026 (Lampiran II dan V); Permendikbudristek 17/2021 ditambahkan; dasar hukum TKA menjadi "melaksanakan"; tanggal berlaku delapan keputusan diisi; Permendikdasmen 9/2025 menjadi sekunder; panduan kinerja GTK 2023 ditambahkan.
- Tidak ada temuan tinggi di registri.

## Yang perlu keputusan Anda

1. **Empat regulasi baru belum terdaftar.** Permendikdasmen 22/2026 (muatan lokal), SE Mendikdasmen 1/2026 dan 18/2026, serta SKB tujuh menteri 2026 tentang teknologi digital dan AI sudah punya ekstrak di `docs/data/regulations/`, tetapi belum ada di registri. Ekstrak struktur SMP dari 13/2025 juga belum tercatat. Usul: tim menambahkannya di PR persetujuan, lalu setujui.
2. **Satu entri masih tertunda.** Permendikbudristek 17/2021 (Asesmen Nasional) belum punya salinan, jadi berstatus `pending_p4_23` dan belum diverifikasi. Usul: biarkan tertunda; Tim Validasi mencari salinan resmi di JDIH.
3. **Dua belas entri tanpa salinan resmi**, misalnya UU 20/2003, PP 57/2021, Permendikdasmen 11/2025, dan KMA 736/2026. Usul: setujui dengan label verifikasinya; entri ini tidak dikutip kata per kata sampai salinannya dibaca.
4. **Persetujuan registri.** Usul: setujui setelah butir 1 selesai.

## Risiko

Registri menjadi rujukan sumber untuk taksonomi dan data lain. Entri tanpa salinan resmi bisa salah tanggal atau pasal. Produksi belum berisi data sekolah nyata (D-547), jadi registri ini boleh aktif sebelum Tim Validasi memeriksa ulang.
