# Sistem Desain dan Penulisan UI

<p class="source-note">Diterjemahkan dari <code>docs/final/design-system.md</code> pada 29 November 2026. Teks UI berbahasa Indonesia dikutip apa adanya.</p>

- **Status:** final (disetujui 2026-10-31, D-123)
- **Tugas:** P1-06
- **Terakhir diperbarui:** 2026-11-29 (token desain mengikuti kontrak shadcn/studio dengan warna sistem Apple, arah modern minimal, D-495; file studio di `vendor/`, tanpa CLI, D-494); 2026-11-27 (shadcn/studio Pro dan gaya Hugeicons Pro, D-434; warna status dan profil margin dikukuhkan, D-445; pemetaan stack dipindah ke stack baru, D-389, D-390, D-402, D-407; sebelumnya: absensi dilarang, guru kelas / wali kelas, D-382, D-383; istilah, label status, dan aturan suara dari D-210, D-263…D-311, D-322, D-353, D-358, D-371)
- **Sumber:** `Rebranding_dan_Perombakan_Fitur_Aplikasi_Lama.md`, `Catatan_Pengembang_Aplikasi_Lama_Design_System_Data_dan_AI.md`, `Parafrase_Teks_UI_Sigrak.xlsx` (semuanya di `docs/sources/`)

## Tujuan

Dokumen ini menetapkan tampilan dan gaya bahasa SIGRAK: token, komponen, aturan ponsel, nada, dan istilah. Aturannya berasal dari catatan aplikasi lama, disesuaikan dengan stack repo (React 19 + Inertia, Tailwind 4 + shadcn/ui; D-389, D-390); tokennya mengikuti kontrak shadcn/studio dengan warna sistem Apple (D-495). Dokumen ini untuk siapa pun yang membangun layar atau menulis teks UI. Teks UI sendiri berbahasa Indonesia dan disimpan di `lang/id`. Dokumen sumbernya berbahasa Inggris, dengan teks UI Indonesia dikutip sebagai data.

## Arah

Modern minimal dengan gaya shadcn/studio (D-495): permukaan bersih, satu warna biru untuk aksi, garis tipis, dan huruf yang mudah dibaca di ponsel. Ini alat kerja yang tenang, bukan poster. Warnanya diambil dari palet warna sistem Apple (Human Interface Guidelines); yang dipakai hanya nilai warnanya, tidak pernah logo, nama, atau aset Apple.

- **Permukaan:** gaya berkelompok (grouped) Apple. Halaman abu-abu muda (`--background`) dengan kartu putih (`--card`); di mode gelap halaman hitam dengan kartu abu-abu gelap, serta menu dan dialog yang sedikit lebih terang (`--popover`).
- **Kedalaman:** kartu dan input boleh memakai bayangan halus `shadow-xs` dari studio; menu, dialog, dan toast memakai `shadow-lg`. Tidak ada bayangan tebal atau berwarna.
- **Bentuk:** skala radius studio dari satu `--radius` (10 px): input dan tombol 8 px, kartu dan dialog 14 px, chip bulat.
- **Warna:** biru sistem untuk aksi, tautan, dan posisi saat ini; warna status (hijau, oranye, merah, nila) hanya bila memang ada status (D-445).
- Daftar "jangan" sigrak-ui tetap berlaku: tanpa gradien, glow, kaca, ikon dalam lingkaran berwarna, atau kartu warna-warni.

| Dihapus (terlihat di aplikasi lama) | Gantinya |
|---|---|
| Glassmorphism, gradien, glow, blur | Permukaan polos: halaman abu-abu muda, kartu putih, garis 1 px, paling banyak bayangan halus |
| Warna aksen berbeda untuk tiap kartu atau ikon | Satu warna utama + warna status saja |
| Ikon di dalam lingkaran berwarna | Ikon dengan `currentColor` langsung di samping teks |
| Label huruf kapital yang sangat kecil (`text-[9px] uppercase`) | Label huruf kalimat, minimal 13 px, ketebalan 600 |
| Tombol hanya ikon | Ikon + teks. Ikon saja hanya untuk aksi universal (tutup, cari, menu) dengan `aria-label` |
| Lencana "Kurang 232" di setiap baris | Bilah kemajuan tipis + "Belum lengkap: 232" (D-263). Berwarna hanya bila terlambat |
| `user-scalable=no` | Zoom diizinkan (aksesibilitas) |
| Tailwind CDN, pustaka ikon dimuat dari CDN dengan versi terbaru | Tailwind lewat build aplikasi. Ikon dikunci versinya dan dibundel |

## Pemetaan ke stack

- **Token berupa CSS custom property** di `inertia/css/tokens.css`, satu set untuk terang (`:root`) dan satu untuk gelap (`prefers-color-scheme` pada `:root:not(.light)`, serta `:root.dark`). Token mengikuti kontrak token shadcn/studio, dengan nama yang sama seperti di `vendor/shadcnstudio/ss-themes/*.json`, sehingga komponen dan blok `radix` studio langsung jalan tanpa mengubah kelas (D-495). `inertia/css/app.css` memetakannya ke tema Tailwind (`@theme inline`) dengan pemetaan standar shadcn: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `border-border`, `border-input`, `ring-ring`, `bg-sidebar-accent`, `rounded-md`/`lg`/`xl` dari `--radius`, `shadow-xs`…`shadow-2xl`, ditambah milik SIGRAK: `text-success`, `bg-warning-soft`, `text-info`, `bg-destructive-soft`, `bg-overlay`.
- **Nama yang dipakai:** permukaan `bg-background` (halaman), `bg-card` (kartu, tabel, header, navigasi bawah), `bg-popover` (menu, dialog, sheet), `bg-muted` (isian tenang, hover netral di kartu); teks `text-foreground`, `text-muted-foreground`, `text-primary` (tautan); garis `border` (= `border-border`), `border-input` (tepi isian); pilihan dan hover menu `bg-accent text-accent-foreground`. Tidak ada alias khusus SIGRAK: `text-muted` berarti warna isian muda yang dipakai sebagai teks dan tidak boleh ditulis. Periksa kontras setelah token berubah dengan `node scripts/design-tokens/contrast.mjs`.
- **shadcn/ui (Radix) adalah dasar komponen, bukan rujukan tampilan** (D-390). Pola tata letaknya (sidebar, header, tabel, formulir, modal) dipakai sebagai komponen React dengan tema dari token di bawah. Gaya dekoratif (gradien, kartu statistik warna-warni, bayangan tebal) tidak dipakai.
- **shadcn/studio Pro menggantikan ProUI** sebagai sumber blok dan komponen siap pakai (D-434, D-494). File milik pemilik disimpan utuh di `vendor/shadcnstudio/`, persis seperti diterima; tidak ada registry CLI dan tidak ada kunci lisensi atau email akun di env maupun CI. Yang dipakai hanya varian `radix`, tidak pernah `base`. Komponen atau blok disalin dari `vendor/` ke `inertia/` bila aplikasi memakainya, lalu disesuaikan di sana: token dari `inertia/css/tokens.css`, `ui.md` Fondasi, teks dari `lang/id`, ikon lewat `inertia/components/icon.tsx`. Warna status di file studio (`green-600`, `amber-600`, `sky-600`, `text-white` di atas `bg-destructive`) diganti menjadi `success`, `warning`, `info`, dan `destructive-foreground`. Setiap blok dicatat di `THIRD_PARTY_NOTICES.md` (komponen, tempat dipakai). Nama-nama yang tersedia tercantum di `docs/drafts/shadcn-studio-catalog.md`.
- **Konsol internal (`admin.`)** memakai token yang sama. Konsol ini khusus staf, jadi tidak harus sama persis dengan aplikasi sekolah.
- **Ikon:** Hugeicons Pro (D-402, D-434) dari file berlisensi milik pemilik, dibundel dan di-host sendiri, garis 1,5 px, 20 px (24 px di navigasi bawah). Hanya dua gaya yang disertakan: Rounded Stroke untuk ikon UI biasa (`inertia/icons/hugeicons/rounded-stroke/`) dan Rounded Solid untuk keadaan aktif dan terpilih (`inertia/icons/hugeicons/rounded-solid/`). Komponen tidak pernah mengimpor file SVG secara langsung; setiap ikon diambil lewat `inertia/components/icon.tsx`.
- **Font:** Plus Jakarta Sans, di-host sendiri lewat build (tanpa CDN saat berjalan), dengan `font-variant-numeric: tabular-nums` di tabel.

## Token warna

Nilai di `tokens.css` ditulis dalam OKLCH; tabel memuat hex sRGB dan warna sistem Apple asalnya. Setiap pasangan teks memenuhi WCAG AA (≥ 4,5:1), dan setiap tepi isian, cincin fokus, serta tanda grafik memenuhi 3:1, diukur terhadap latar pasangannya sendiri oleh `scripts/design-tokens/contrast.mjs` (tabel di bagian Kontras adalah keluarannya).

| Token | Terang | Gelap | Sumber Apple | Kegunaan |
|---|---|---|---|---|
| `--background` | #F2F2F7 | #000000 | systemGroupedBackground | Halaman |
| `--card` | #FFFFFF | #1C1C1E | secondarySystemGroupedBackground | Kartu, tabel, header, sidebar (`--sidebar`), navigasi bawah |
| `--popover` | #FFFFFF | #2C2C2E | tertiarySystemGroupedBackground (gelap) | Menu, dialog, bottom sheet |
| `--foreground` (juga `-card-`, `-popover-`, `-secondary-foreground`) | #1C1C1E | #F2F2F7 | label, dilunakkan ke systemGray6 gelap / terang | Teks utama |
| `--muted-foreground` | #636366 | #98989F | secondaryLabel (terang: lebih gelap, systemGray2 gelap) | Teks sekunder, petunjuk, label bagian |
| `--muted` | #F2F2F7 | #2C2C2E | systemGray6 / systemGray5 | Isian tenang, hover netral di kartu, isian nonaktif |
| `--secondary` | #E5E5EA | #3A3A3C | systemGray5 / systemGray4 | Tombol sekunder (abu-abu) |
| `--border` | #E5E5EA | #38383A | systemGray5 / opaqueSeparator | Garis 1 px |
| `--input` | #8A8A8E | #7C7C80 | secondaryLabel di atas putih / systemGray2 kontras tinggi | Tepi isian (3:1) |
| `--primary` | #0068DB | #409CFF | systemBlue (terang: lebih gelap; gelap: kontras tinggi) | Tombol utama, tautan, posisi saat ini |
| `--primary-foreground` | #FFFFFF | #000000 | — | Teks di atas warna utama |
| `--accent` | #E6F2FF | #18314B | systemBlue 10 % di atas putih / 20 % di atas kartu | Baris terpilih, menu sidebar aktif, hover menu, blok teks terpilih |
| `--accent-foreground` | #0040DD | #9ECBFF | systemBlue kontras tinggi (terang) | Teks di atas accent |
| `--ring` | #007AFF | #0A84FF | systemBlue | Garis fokus |
| `--destructive` | #D70015 | #FF6961 | systemRed, kontras tinggi | Galat, hapus, pemeriksaan yang memblokir |
| `--success` | #037D2E | #30D158 | systemGreen (terang: lebih gelap) | Selesai, lengkap |
| `--warning` | #A05C01 | #FF9F0A | systemOrange (terang: lebih gelap) | Terlambat, perlu perhatian |
| `--info` | #5856D6 | #8890FF | systemIndigo (gelap: lebih terang) | Dibaca, diproses, saran |
| `--*-foreground` (status) | #FFFFFF | #000000 | — | Teks di atas warna status pekat |
| `--*-soft` (status) | #FCEBEC, #EBF5EE, #F7F2EB, #F2F1FC | #402829, #1F3927, #40311B, #2D2F42 | warna status 8 % di atas putih / 16 % di atas kartu | Latar chip, banner, dan toast (destructive, success, warning, info) |
| `--chart-1…5` | #007AFF, #D97300, #0896AD, #D30F45, #8944AB | #0A84FF, #DB8910, #1AB1C9, #D30F45, #A23ED2 | systemBlue, systemOrange, systemTeal, systemPink, systemPurple | Seri grafik, sesuai urutan ini |
| `--sidebar-*` | seperti card, primary, accent, border, ring | seperti card, primary, accent, border, ring | — | Sidebar (kontrak studio) |
| `--overlay` | hitam 40 % | hitam 60 % | — | Di belakang dialog dan sheet |

**Warna info:** nila sistem (systemIndigo). Warnanya tenang dan sejuk, jelas berbeda dari biru utama bagi kebanyakan pembaca, dan tetap terpisah dari hijau success bagi buta warna merah-hijau (teal sistem akan terlalu dekat dengan hijau). Nilai bawaan Apple sudah lolos AA di atas putih. Status selalu disertai label teks, jadi tidak ada pembaca yang bergantung pada beda nila dan biru.

**Grafik:** lima warna Apple dengan urutan tetap, digeser terang-gelapnya bila perlu, sehingga seri yang bersebelahan tetap terpisah bagi protanopia, deuteranopia, dan tritanopia (OKLab ΔE ≥ 15 terang, ≥ 17 gelap), dua seri mana pun tetap terpisah bagi buta warna merah-hijau (ΔE ≥ 7), dan setiap tanda punya kontras 3:1 terhadap kartu; diperiksa dengan validator palet buta warna. Grafik selalu memakai legenda atau label langsung, tidak pernah hanya warna.

### Penyimpangan dari nilai Apple

Bila nilai Apple tidak lolos WCAG AA untuk kegunaannya, dipakai warna terdekat yang lolos: varian "kontras tinggi" (increased contrast) milik Apple bila lolos, selain itu rona OKLCH yang sama dengan kecerahan lebih rendah (terang) atau lebih tinggi (gelap).

| Token | Nilai Apple | Tidak lolos karena | Dipakai | Rasio sekarang |
|---|---|---|---|---|
| `--primary` terang | systemBlue #007AFF | 4,02 di atas putih sebagai teks; teks putih di atasnya 4,02 | #0068DB (rona sama, lebih gelap; apple.com memakai #0066CC untuk tautan) | 5,24 di atas putih, 4,70 di atas halaman, putih di atasnya 5,24 |
| `--primary` gelap | systemBlue #0A84FF | 3,82 di atas popover; teks putih di atasnya 3,65 | #409CFF (kontras tinggi) dengan teks hitam | 4,91 di atas popover, hitam di atasnya 7,40 |
| `--muted-foreground` terang | secondaryLabel #3C3C4399 (#8A8A8E di atas putih) | 3,44 di atas putih | #636366 (systemGray2 gelap) | 5,98 di atas putih, 5,37 di atas halaman |
| `--success` terang | systemGreen #34C759 (kontras tinggi #248A3D) | 2,22 (4,40) di atas putih | #037D2E (rona sama, lebih gelap) | 5,29 di atas putih, 4,75 di atas soft |
| `--warning` terang | systemOrange #FF9500 (kontras tinggi #C93400) | 2,20 di atas putih; #C93400 lolos tetapi bergeser ke merah, terlalu dekat dengan destructive | #A05C01 (rona sama, lebih gelap) | 5,22 di atas putih, 4,68 di atas soft |
| `--destructive` terang | systemRed #FF3B30 | 3,55 di atas putih | #D70015 (kontras tinggi) | 5,38 di atas putih, 4,67 di atas soft |
| `--destructive` gelap | systemRed #FF453A | 4,09 di atas popover | #FF6961 (kontras tinggi) dengan teks hitam | 4,93 di atas popover |
| `--info` gelap | systemIndigo #5E5CE6 (kontras tinggi #7D7AFF) | 3,36 (4,94) di atas kartu, 2,75 (4,05) di atas popover | #8890FF (rona sama, lebih terang) | 6,07 di atas kartu, 4,97 di atas popover |
| `--input` terang | systemGray #8E8E93 | 2,92 di atas halaman (tepi isian perlu 3:1) | #8A8A8E (secondaryLabel di atas putih) | 3,43 di atas putih, 3,08 di atas halaman |
| `--accent-foreground` gelap | — | tidak ada warna teks Apple untuk latar biru muda | #9ECBFF (systemBlue, lebih terang) | 7,87 di atas accent |
| `--chart-2/3/5` terang, `--chart-2/3/4/5` gelap | systemOrange, systemTeal, systemPurple, systemPink | di bawah 3:1 di atas kartu atau terlalu mirip bagi pembaca buta warna | langkah lebih gelap atau lebih terang dari rona yang sama (tabel di atas) | ≥ 3,18 di atas kartu |

Bukan perbaikan kontras, melainkan pilihan: teks utama memakai #1C1C1E / #F2F2F7, bukan label hitam / putih murni Apple, agar tampil lebih lembut (15–19:1).

### Kontras

Keluaran `node scripts/design-tokens/contrast.mjs --markdown`:

| Pasangan | Perlu | Terang | Gelap |
|---|---|---|---|
| `foreground` di atas `background` | 4,5 | 15,28 | 18,84 |
| `foreground` di atas `muted` | 4,5 | 15,28 | 12,50 |
| `card-foreground` di atas `card` | 4,5 | 17,03 | 15,28 |
| `popover-foreground` di atas `popover` | 4,5 | 17,03 | 12,50 |
| `muted-foreground` di atas `background` | 4,5 | 5,37 | 7,33 |
| `muted-foreground` di atas `card` | 4,5 | 5,98 | 5,94 |
| `muted-foreground` di atas `popover` | 4,5 | 5,98 | 4,86 |
| `muted-foreground` di atas `muted` | 4,5 | 5,37 | 4,86 |
| `primary-foreground` di atas `primary` | 4,5 | 5,24 | 7,40 |
| `primary` di atas `background` | 4,5 | 4,70 | 7,40 |
| `primary` di atas `card` | 4,5 | 5,24 | 6,00 |
| `primary` di atas `popover` | 4,5 | 5,24 | 4,91 |
| `primary` di atas `accent` | 4,5 | 4,62 | 4,68 |
| `secondary-foreground` di atas `secondary` | 4,5 | 13,55 | 10,19 |
| `accent-foreground` di atas `accent` | 4,5 | 6,68 | 7,87 |
| `sidebar-foreground` di atas `sidebar` | 4,5 | 17,03 | 15,28 |
| `sidebar-primary-foreground` di atas `sidebar-primary` | 4,5 | 5,24 | 7,40 |
| `sidebar-accent-foreground` di atas `sidebar-accent` | 4,5 | 6,68 | 7,87 |
| `sidebar-foreground` di atas `sidebar-accent` | 4,5 | 15,01 | 11,92 |
| `destructive-foreground` di atas `destructive` | 4,5 | 5,38 | 7,43 |
| `destructive` di atas `background` | 4,5 | 4,83 | 7,43 |
| `destructive` di atas `card` | 4,5 | 5,38 | 6,03 |
| `destructive` di atas `popover` | 4,5 | 5,38 | 4,93 |
| `destructive` di atas `destructive-soft` | 4,5 | 4,67 | 4,78 |
| `success-foreground` di atas `success` | 4,5 | 5,29 | 10,40 |
| `success` di atas `background` | 4,5 | 4,75 | 10,40 |
| `success` di atas `card` | 4,5 | 5,29 | 8,43 |
| `success` di atas `popover` | 4,5 | 5,29 | 6,90 |
| `success` di atas `success-soft` | 4,5 | 4,75 | 6,21 |
| `warning-foreground` di atas `warning` | 4,5 | 5,22 | 10,20 |
| `warning` di atas `background` | 4,5 | 4,68 | 10,20 |
| `warning` di atas `card` | 4,5 | 5,22 | 8,27 |
| `warning` di atas `popover` | 4,5 | 5,22 | 6,77 |
| `warning` di atas `warning-soft` | 4,5 | 4,68 | 6,10 |
| `info-foreground` di atas `info` | 4,5 | 5,66 | 7,49 |
| `info` di atas `background` | 4,5 | 5,08 | 7,49 |
| `info` di atas `card` | 4,5 | 5,66 | 6,07 |
| `info` di atas `popover` | 4,5 | 5,66 | 4,97 |
| `info` di atas `info-soft` | 4,5 | 5,06 | 4,69 |
| `input` di atas `card` | 3 | 3,43 | 4,10 |
| `input` di atas `background` | 3 | 3,08 | 5,06 |
| `input` di atas `popover` | 3 | 3,43 | 3,36 |
| `ring` di atas `card` | 3 | 4,01 | 4,66 |
| `ring` di atas `background` | 3 | 3,60 | 5,75 |
| `ring` di atas `popover` | 3 | 4,01 | 3,81 |
| `chart-1` di atas `card` | 3 | 4,01 | 4,66 |
| `chart-2` di atas `card` | 3 | 3,28 | 6,17 |
| `chart-3` di atas `card` | 3 | 3,52 | 6,64 |
| `chart-4` di atas `card` | 3 | 5,36 | 3,18 |
| `chart-5` di atas `card` | 3 | 6,02 | 3,36 |

Aturan:

- Satu warna utama per layar.
- Warna status hanya muncul bila memang ada status (terlambat, gagal, belum lengkap).
- Kartu menu dan ikon tidak pernah diberi warna berbeda-beda.
- Mode gelap adalah set tersendiri, bukan hasil pembalikan warna.
- Blok studio yang memakai `text-white` di atas sebuah warna diganti dengan token `-foreground` yang sesuai (mode gelap memakai teks hitam di atas warna status yang terang).

## Huruf, jarak, bentuk

- **Skala huruf:** 13 / 15 / 17 / 20 / 24 / 30 px. Teks bacaan 16 px di ponsel. Label minimal 13 px, ketebalan 600, huruf kalimat.
- **Dokumen cetak** memakai font cetak sekolah, Arial (bawaan) atau Times New Roman (D-125). Kop berupa gambar yang diunggah (D-031), jadi font dan logonya mengikuti rancangan sekolah atau guru.
- **Matematika dan Arab:** KaTeX untuk rumus dan pecahan; Noto Naskh Arabic (atau Amiri) untuk teks Arab di materi PAI.
- **Jarak:** kelipatan 4 px.
- **Radius** (skala studio dari `--radius: 0.625rem`): `rounded-sm` 6 px, `rounded-md` 8 px (input, tombol, butir menu), `rounded-lg` 10 px (menu, panel kecil), `rounded-xl` 14 px (kartu, dialog), `rounded-2xl` 16 px (bagian atas bottom sheet), `rounded-full` (chip, avatar).
- **Bayangan:** `shadow-xs` pada kartu, input, dan tombol garis tepi; `shadow-lg` pada menu, dialog, sheet, dan toast. Tidak lebih tebal dari itu, tidak pernah berwarna.

## Komponen

| Kelompok | Komponen |
|---|---|
| Aksi | Tombol (utama, sekunder, teks), tombol ikon (hanya tutup/cari/menu) |
| Formulir | Input, Select, Combobox (pemilih kurikulum), Checkbox, kartu Radio (pilihan wizard), Textarea dengan penghitung (catatan opsional untuk AI) |
| Struktur | Tab, Tabel + daftar kartu untuk ponsel, Stepper (wizard), Bottom sheet, Dialog |
| Umpan balik | Toast (satu baris, hilang sendiri), galat di tempat, Keadaan kosong, Skeleton, Kemajuan ("Langkah 2 dari 4"), Chip status (teks + warna, lihat Label status) |
| Mesin konten | Kartu templat (galeri), Penyunting bagian dengan "Perbaiki bagian ini", Pembanding revisi (lama/baru), Panel status pembuatan |
| Kunci AI | Baris kunci (label, project, 4 karakter terakhir, chip status, waktu cooldown), sheet Tambah kunci dengan hasil uji dan kotak persetujuan multi-kunci |
| Ujian TKA | Kartu sesi, lembar kartu ujian (cetak), panel proktor (token aktif dengan hitung mundur, daftar peserta dengan status), tabel hasil |
| Cetak | Unggah kop dengan pratinjau A4/F4 dan peringatan resolusi, "Buat kop otomatis" (D-284), formulir pengaturan cetak dengan profil margin (D-283) |
| Kebijakan (mulai P5-04, D-358) | Panel Dasar Kebijakan (CP, TP, DPL, prinsip, versi rule set); baris Cek Keselarasan: **blokir** (`--destructive`, tidak bisa disimpan), **peringatan** (`--warning`), **saran** (`--info`), masing-masing dengan ikon dan label teks, tidak pernah hanya warna; tanda "Contoh" pada nilai bawaan yang berupa contoh (D-353) |

Profil margin menurut templat (D-283, dikukuhkan oleh D-445): **Buku administrasi** untuk dokumen berbentuk buku dan Berkas, **Dokumen ajar** untuk RPM, LKPD, dan set soal, **Lembar tunggal** untuk surat dan lembar tunggal.

## Label status

Status selalu berupa label teks plus warna, tidak pernah hanya warna (D-263). Warnanya mengikuti token status (`success`, `warning`, `destructive`, `info`, masing-masing sebagai teks di atas tint `-soft`-nya); abu-abu adalah `--muted-foreground` di atas `--card`.

| Tempat | Label dan warna | Keputusan |
|---|---|---|
| Kelengkapan (guru, portal) | Lengkap (success), Belum lengkap: n (warning bila terlambat), Belum dimulai (abu-abu), Tidak berlaku (abu-abu) | D-263 |
| Kesiapan RPM | Siap (success), Segera habis (warning), Perlu RPM (destructive, menyebut tanggal kosong pertama); abu-abu Tidak ada jadwal / Belum ada ATP. Hari Ini hanya menampilkan kuning dan merah | D-270 |
| Pengingat | Terkirim (abu-abu), Dibaca (info), Ditindaklanjuti (success) | D-311 |
| Permintaan bantuan | Baru (abu-abu), Diproses (info), Selesai (success) | D-320 |
| Pengesahan dokumen | Disahkan (success), Berubah setelah disahkan (warning) | D-281 |

Pemilik mengukuhkan warna status ini sesuai yang tertulis (D-445); D-495 memindahkannya ke hijau, oranye, merah, dan nila Apple.

## Suara dan notifikasi

Saat pembuatan AI selesai atau gagal, ekspor atau Berkas Administrasi siap, atau sinkronisasi lembar jawaban selesai (D-285):

- Selalu ada toast dan entri Kabar. Suara hanya menambah, jadi tidak ada informasi yang bergantung pada suara.
- Suara menyala secara bawaan dengan pola *Lembut*. Ada tiga pola Web Audio (*Lembut*, *Lonceng*, *Tegas*), dan bunyi gagal berbeda dari bunyi berhasil. Suara hanya diputar selama tab terlihat.
- Notifikasi layar hanya muncul selama tab tersembunyi. Izinnya diminta pada pembuatan pertama, bukan saat masuk.
- Pengaturannya ada di Akun > Tampilan dan disimpan di server per pengguna. Web Push di luar cakupan.

## Aturan ponsel

- Area sentuh minimal 44 px.
- Di ponsel, lima menu guru berupa navigasi bawah. Di laptop, urutan yang sama berupa sidebar.
- Tabel berubah menjadi daftar kartu di bawah 640 px.
- Formulir satu kolom, dan tombol aksi utama menempel di bagian bawah layar.
- Wizard menampilkan satu langkah per layar, dengan "Kembali" dan aksi berikutnya selalu terlihat.
- Layar Di Kelas harus bisa dipakai dengan satu tangan: baris besar dan bawaan "semua hadir".

## Gaya runtime game

Game (Quiz Battle dan game berikutnya) dimainkan anak-anak di proyektor atau ponsel. Game mendapat **gayanya sendiri**, terpisah dari kerangka aplikasi yang tenang:

- Warna lebih cerah, huruf lebih besar, dan animasi diperbolehkan. Paletnya dibuat desainer, dengan brief yang digabung bersama logo (D-154).
- Tetap aksesibel: kontras AA untuk semua teks, tanpa kedipan di atas 3 Hz, penghitung waktu yang tidak hanya ditandai warna, dan tombol suara.
- Bundel runtime membawa CSS-nya sendiri, sehingga game yang diunduh tampil sama saat offline.

## Gaya situs ujian (latihan TKA)

Situs ujian adalah front end terpisah untuk siswa (D-027). Tampilannya harus terasa seperti klien ujian TKA nasional, agar pengalaman latihannya terbawa:

- Polos dan bebas gangguan: soal di kiri, teks atau gambar stimulus bila soalnya membutuhkan, pilihan jawaban sebagai area sentuh yang besar.
- Kisi nomor untuk berpindah antarbutir. Butir diberi warna *sudah dijawab*, *ragu-ragu* (ditandai), atau *belum dijawab*, juga dengan label teks, tidak pernah hanya warna.
- Hitung mundur yang terlihat, dengan peringatan 5 menit sebelum waktu habis.
- Pengatur ukuran huruf (A−, A, A+) dan bisa dipakai penuh dengan keyboard.
- Tanpa promosi brand, tanpa tautan ke aplikasi guru, tanpa kata-kata tentang AI.
- Teks singkat dan ramah anak: "Masukkan token dari pengawas", "Kirim jawaban", "Waktu tersisa 5 menit".

**Tingkat hasil TKA (D-371).** Guru dan murid melihat empat tingkat, masing-masing dengan teks singkat (teksnya di `lang/id`):

| Tingkat | Makna yang ditampilkan |
|---|---|
| Istimewa | Predikat tertinggi (nilai 95,00 atau lebih) |
| Baik | Menguasai kompetensi yang diujikan dengan baik |
| Memadai | Menguasai dasar, masih ada materi yang perlu ditingkatkan |
| Kurang | Perlu peningkatan lebih lanjut |

Ekspor menyimpan kategori resmi (Baik, Memadai, Kurang) dan predikat Istimewa secara terpisah (D-371). Setiap layar hasil mencatat bahwa ini hasil latihan, dan bahwa hasil TKA resmi (SHTKA) melengkapi dan memvalidasi nilai rapor di jalur prestasi dan SPMB.

## Nada dan gaya bicara

Sigrak berbicara seperti rekan guru yang sigap dan sopan: langsung ke inti, santun, tidak pernah memamerkan teknologi.

| Sigrak itu | Bukan |
|---|---|
| Sigap: kalimat pendek, diawali kata kerja | Terburu-buru: memotong informasi penting |
| Ramah: menyapa "Anda", memakai "silakan" bila perlu | Sok akrab: "Yuk, Bapak/Ibu kece!" |
| Jelas: istilah sekolah yang dipakai guru | Teknis: Cloud, Firestore, sinkronisasi, inject, generate, prompt |
| Tenang: galat dijelaskan beserta jalan keluarnya | Menyalahkan: "Input tidak valid!" |
| Membantu: menawarkan langkah berikutnya | Menggurui: "Anda harus…" tanpa alasan |

## Aturan penulisan UI

1. Judul dan tombol memakai kata kerja: "Buat RPM", "Simpan jurnal", "Unduh PDF", "Tayangkan".
2. Huruf kapital hanya di awal kalimat dan pada nama diri. Tidak ada tombol berhuruf kapital semua.
3. Satu istilah untuk satu hal (daftar di bawah).
4. Galat = apa yang terjadi + apa yang harus dilakukan. Kode teknis disimpan di balik "Lihat detail".
5. Konfirmasi hapus menyebut nama item dan akibatnya, dan tombolnya menyebut aksinya ("Hapus jurnal"), tidak pernah "Ya".
6. Pesan berhasil berupa satu baris yang hilang sendiri, tidak pernah dialog yang harus ditutup.
7. Tanpa emoji, tanpa tanda seru bertumpuk, tanpa "cerdas", "canggih", atau "AI" sebagai hiasan. Bila fitur AI perlu nama, pakai "Kunci AI" dan kata kerja sederhana ("Buat", "Perbaiki").
8. "Anda" untuk setiap peran. "Bapak/Ibu" hanya di pengumuman dari kepala sekolah.
9. **Jangan pernah meminta guru menulis prompt.** Pertanyaan wizard bersifat pedagogis dan disertai nilai bawaan (lihat `content-engine.md`, bagian Aturan wizard).

10. **Tanpa kata yang menekan.** Teks tentang uang dan tindak lanjut tetap mendukung: "Sumbangan sukarela", "Sisa dari kesepakatan", "Pengingat". Kata terlarang (di bawah) tidak pernah muncul.
11. **Beri label "Contoh" pada nilai bawaan yang berupa contoh** (D-353), agar guru tahu bagian mana yang boleh diubah.

| Situasi | Sebelum | Sesudah |
|---|---|---|
| Tombol utama | GENERATE MODUL | Buat RPM |
| Galat | Gagal memproses AI: {pesan} | RPM belum berhasil dibuat. Periksa kunci AI Anda, lalu coba lagi. |
| Semua kunci mencapai batas | — | Semua kunci AI Anda sedang mencapai batas. Coba lagi pukul {jam}. |
| Konfirmasi | Hapus jurnal? / Ya, Hapus | Hapus jurnal 12 Okt? Jurnal ini tidak bisa dikembalikan. / Hapus jurnal |
| Kosong | Data belum tersedia | Belum ada murid. Tambahkan satu per satu atau impor dari Excel. |

## Istilah

Ini istilah baku dari lembar *Istilah* di spreadsheet (37 entri; daftar lengkapnya tetap di spreadsheet), diperbarui untuk konsep baru. Entri baru ditandai **baru**.

| Lama / hindari | Pakai | Catatan |
|---|---|---|
| Download | Unduh | |
| Generate / GENERATE MODUL | Buat (Buat RPM, Buat soal, Buat LKPD) | |
| Modul Ajar / Modul | RPM | Satu nama untuk dokumen perencanaan |
| Modul mandiri / Mode Manual | RPM lepas jadwal | |
| Bank Modul / Arsip / Penyimpanan Lokal | Dokumen Saya | |
| Worksheet | LKPD | Istilah resmi kurikulum |
| Bank Soal (menu) | Templat Bank Soal di bawah Buat; pintasan "Buat soal" di Asesmen | **Diperbarui**: soal kini ada di galeri templat |
| Rencana (menu) | Buat | **Baru** (D-021) |
| Template | Templat | **Baru**. Ejaan KBBI, dipakai di semua teks UI (D-151) |
| Game mode / Play | Tayangkan (presentasi), Unduh game (berkas) | **Baru** (D-011) |
| CBT / ujian online TKA | Simulasi TKA | **Baru** (D-026). Jangan pernah hanya "TKA", agar tidak tertukar dengan tes resmi |
| Username/password ujian | Kartu login | **Baru**. Nama yang sama dengan di TKA |
| Token ujian | Token | **Baru**. "Token dari pengawas" di teks untuk siswa |
| Proktor | Pengawas (untuk siswa), Proktor (untuk guru) | **Baru** |
| Kop surat / letterhead | Kop | **Baru**. "Unggah kop", "Kop sekolah", "Kop saya" |
| Ragu-ragu | Ragu-ragu | **Baru**. Sama dengan TKA |
| Prompt, generate, AI generator | (tidak pernah ditampilkan) | **Baru**. Pakai "Buat" dan pertanyaan pedagogis |
| API Key / API Key Gemini | Kunci AI | Jamak "kunci AI", satu per project Google |
| Google Cloud Project | Project Google | **Baru**. Label yang diketik guru untuk setiap kunci |
| Penilaian (menu) | Asesmen | |
| Administrasi Kelas | Kelas Saya (+ Di Kelas untuk kehadiran, jurnal, catatan) | |
| Pemberitahuan / papan pengumuman | Kabar | Dari sekolah ke guru |
| Pemberitahuan (kepala sekolah ke guru) / teguran | Pengingat | **Diperbarui**. Tidak pernah "teguran" (D-311) |
| Tutorial | Bantuan | |
| Pengaturan / Pengaturan Portal | Akun (pribadi) / Pengaturan Sekolah (sekolah) | |
| Dashboard | Ringkasan (portal) / Hari Ini (guru) | |
| Password / Username / Login | Kata sandi / Nama pengguna / Masuk | |
| Instansi | Sekolah | |
| Super Admin (untuk guru) | Tim Sigrak / admin sekolah | Siapa pun yang benar-benar memutuskan |
| Role / Hak Akses | Peran | |
| Cloud / Firestore / Firebase / sinkronisasi | tersimpan di akun | Nama teknologi tidak pernah ditampilkan |
| Edit / Reset / Timpa | Ubah / Kembalikan, Atur ulang / Ganti | |
| Absensi / Presensi | Kehadiran | **Diperbarui**. Nama menu (D-302); "Daftar hadir" tetap untuk cetakan; pencarian bantuan tetap menemukan "absensi" |
| Mutasi siswa | Pindah dan keluar | |
| Master + nama aplikasi lama | Kurikulum bawaan | |
| Gagal … | … belum berhasil | Lebih tenang, tetap jelas |
| Siswa | Murid | **Baru**. Istilah UI menurut Permendikdasmen 1/2026 (D-210); "siswa" hanya di nama tabel dan kutipan aplikasi lama |
| P5 / Projek Penguatan Profil Pelajar Pancasila | Kokurikuler | **Baru** (D-210, D-322) |
| Taraf serap | Daya serap | **Baru** (D-322); cetakan "Analisis Daya Serap" (D-295) |
| Download Paket / Paket Administrasi | Berkas Administrasi | **Baru** (D-278). "Paket" tetap untuk Paket Soal TKA |
| Tanda tangan elektronik / TTE / Pengesahan elektronik | Pengesahan dokumen | **Baru** (D-281). Persetujuan internal dengan kode, bukan tanda tangan elektronik yang sah secara hukum |
| Regu piket | Kelompok piket | **Baru** (D-297) |
| Keuangan lain / iuran | Sumbangan sukarela | **Baru** (D-300) |
| Kurang bayar / tunggakan / belum lunas | Sisa dari kesepakatan | **Baru** (D-300). Hanya ditampilkan bila ada jumlah yang disepakati |
| Kurang 182 | Belum lengkap: 182 | **Baru** (D-263) |
| Tingkat TKA (empat kategori) | Istimewa, Baik, Memadai, Kurang | **Baru** (D-371). Lihat Tingkat hasil TKA |
| `...` / `&` | `…` (satu karakter) / "dan" | |

### Kata terlarang

Kata berikut tidak pernah muncul di teks UI, cetakan, atau `lang/id`; tes istilah terlarang gagal bila menemukannya (D-098):

- tunggakan, kurang bayar, belum lunas (D-300)
- teguran (D-311)
- tanda tangan elektronik (D-281)
- siswa, P5, taraf serap di teks UI (D-210, D-322)
- absensi (D-382; pencarian bantuan tetap boleh menemukannya)

## Sumber teks dan lokalisasi

- `Parafrase_Teks_UI_Sigrak.xlsx` berisi 1.499 teks lama → baru dari 10 halaman aplikasi lama (Administrasi Kelas 608, Beranda & akun 272, Portal Kepala Sekolah 199, Generator RPM 112, bersama 70, Super Admin 65, Tutorial 62, Bank Soal 58, Worksheet/LKPD 27, Portal Pengawas 26).
- Saat sebuah layar dibangun, teksnya dipindahkan ke file terjemahan bahasa Indonesia (`lang/id`) dengan key bahasa Inggris (konvensi repo). Kolom "Teks baru" di spreadsheet menjadi teks awal, dicocokkan dengan istilah di atas.
- Placeholder `{…}` di spreadsheet menjadi parameter bernama pada key terjemahan.
- Teks untuk halaman yang sudah tidak ada (Super Admin → konsol internal, Tutorial → Bantuan) hanya dipakai bila layar baru masih membutuhkannya.

## Pertanyaan terbuka

- [x] Teks UI memakai "Templat" (KBBI), bukan "template" (D-151).
- [x] Palet runtime game: tugas desainer, dengan brief yang digabung bersama logo (D-154).
- [x] Istilah untuk peserta didik: "murid" (D-210). Menu kehadiran: *Kehadiran* (D-302); "absensi" dilarang (D-382).
- [x] Guru yang memegang satu kelas: "guru kelas" di SD, "wali kelas" di MI, diambil dari Profil Jenjang (D-383).
