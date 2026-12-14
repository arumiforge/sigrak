# Lembar tinjauan RS-15: data lain yang sudah dipracek

Untuk: Pemilik SIGRAK (D-547). Tim Validasi SIGRAK memeriksa ulang nanti di Validator konsol (RS-62).

## Yang ditinjau

Data yang dipracek pada 27 November 2026 (`docs/drafts/data-precheck/README.md`), di luar taksonomi:

| Data | Berkas | Status | Temuan tinggi (D-452) | Sisa perbaikan tim |
|---|---|---|---|---|
| CP dan topik SD umum | `curriculum/sigrak-sd-2026-r1-umum.json`, `curriculum/cp-umum-sd-bskap-046-2025.json` | `draft`; 12 mapel `converted` | 4 dari 4 diterapkan | 1 sedang, 2 rendah |
| Agama SD dan MI | `sigrak-sd-2026-r1-agama.json`, `sigrak-mi-2026-r1.json` | `active` (#149, #150) | tidak ada | 0 |
| Ekstrak regulasi | 18 berkas di `regulations/` | `draft` | tidak ada | 0 |
| Kalender | `calendar/national-holidays-2026-2027.json`, `calendar/region-jawa-tengah-2026-2027.json` | `draft` | tidak ada | 0 |
| Katalog dan profil | 5 berkas `catalogs/`, `profiles/sd.json`, `profiles/mi.json` | `draft` | 3 dari 3 diterapkan | 3 rendah |

## Yang sudah diperiksa agen (dicek ulang di data, 14 Desember 2026)

- SD umum: teks CP resmi kini disimpan per elemen; teks topik berlabel "Ringkasan SIGRAK". Tanda "di luar CP" ada sebagai kolom `outside_cp` di 118 topik (PAI tajwid 60, Bahasa Inggris kelas 1–2 20, PJOK 11, lainnya 27). Label Indonesianya belum ada di `field_labels`. Sisa: elemen MTK-K2-04, gaya teks ringkasan, dan teks PP kelas 1 dan 5.
- Katalog dan profil: MI kini ikut AN, Pramuka bisa diganti kepanduan lain, tema "Gaya Hidup Berkelanjutan" ditawarkan lagi. Sisa: bentuk kegiatan "cara lainnya", label cetak lama "Modul Ajar (P5)", dan label "Sisa dari kesepakatan" pada sumbangan sukarela.
- Regulasi dan kalender: semua temuan sudah dibetulkan.

## Yang perlu keputusan Anda

1. **Teks CP resmi SD belum dipracek terpisah.** Berkas `cp-umum-sd-bskap-046-2025.json` dibuat setelah pracek. Usul: jalankan pracek oleh agen lain dulu; setujui SD umum dan 12 mapel menjadi `curated` jika tidak ada temuan tinggi.
2. **Isi bertanda "di luar CP".** Usul: biarkan dan tampilkan label "Di luar CP" beserta alasannya; Tim Validasi memutuskan nanti.
3. **KBC untuk guru agama SD mati bawaan (D-368)**, lebih sempit dari KMA 512/2026. Usul: pertahankan D-368.
4. **Regulasi, kalender, katalog, dan profil.** Usul: setujui sekarang; sisa perbaikan rendah dikerjakan di PR yang sama. Lima ekstrak regulasi yang lebih baru tetap `draft` sampai temuan pracek masing-masing ditinjau.

## Risiko

Topik dan TP SD umum berasal dari data lama dan buku guru; pracek hanya memeriksa kecocokan dengan CP. Produksi belum berisi data sekolah nyata (D-547), jadi data ini boleh aktif sebelum Tim Validasi memeriksa ulang.
