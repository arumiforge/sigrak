# Sistem Desain dan Penulisan UI

<p class="source-note">Diterjemahkan dari <code>docs/final/design-system.md</code> pada 13 Desember 2026.</p>

- **Status:** final (disetujui 2026-10-31, D-123)
- **Tugas:** P1-06
- **Terakhir diperbarui:** 2026-12-07 (logo dipasang, J-01, D-515); 2026-11-30 (UX-05: baris tabel data di "Komponen yang sudah dibuat"); 2026-11-30 (UX-04: baris *Pintasan keyboard* dibangun); 2026-11-30 (UX-02: komponen dasar dan pola sudah dibuat, tabel "Komponen yang sudah dibuat" di bawah Komponen, galeri `/komponen` di lingkungan pengembangan); 2026-11-30 (UX-12: perenderan di sisi server untuk halaman publik, halaman masuk, dan halaman galat, `ClientOnly` di kode, dekorasi situs publik); 2026-11-30 (UX-01: token animasi, kaca, gradien, cahaya, dan kategori di `tokens.css`, `inertia/lib/motion.ts`, sakelar *Animasi* yang disimpan di `user_settings`, arah transisi halaman dan elemen bersama, glass-strong 94 % / 92 %, warna kategori, baris kontras); 2026-11-30 (grafik, tooltip dan popover, blok khusus klien, sakelar *Animasi* dan *Pintasan keyboard*, D-503); 2026-11-30 (UI terbuka untuk perombakan total, D-501: Arah, sistem animasi, kaca, gradien, kotak ikon, eyebrow dan lencana, elevasi, tata letak, Komponen, dan Aturan ponsel ditulis ulang; pola interaksi di `interaction-patterns.md`); 2026-11-29 (token desain mengikuti kontrak shadcn/studio dengan warna sistem Apple, arah modern minimal, D-495; file studio di `vendor/`, tanpa CLI, D-494); 2026-11-27 (shadcn/studio Pro dan gaya Hugeicons Pro, D-434; warna status dan profil margin dikukuhkan, D-445; pemetaan stack dipindah ke stack baru, D-389, D-390, D-402, D-407; sebelumnya: absensi dilarang, guru kelas / wali kelas, D-382, D-383; istilah, label status, dan aturan suara dari D-210, D-263…D-311, D-322, D-353, D-358, D-371)
- **Sumber:** `Rebranding_dan_Perombakan_Fitur_Aplikasi_Lama.md`, `Catatan_Pengembang_Aplikasi_Lama_Design_System_Data_dan_AI.md`, `Parafrase_Teks_UI_Sigrak.xlsx` (semuanya di `docs/sources/`)

## Tujuan

Dokumen ini menetapkan tampilan, gerak, dan gaya bahasa SIGRAK: token, animasi, komponen, aturan ponsel, nada, dan istilah. Aturannya berasal dari catatan aplikasi lama, disesuaikan dengan stack repo (React 19 + Inertia, Tailwind 4 + shadcn/ui; D-389, D-390); tokennya mengikuti kontrak shadcn/studio dengan warna sistem Apple (D-495). Dokumen ini untuk siapa pun yang membangun layar atau menulis teks UI. Teks UI sendiri berbahasa Indonesia dan disimpan di `lang/id`. Dokumen sumbernya berbahasa Inggris, dengan teks UI Indonesia dikutip sebagai data.

## Arah

Aplikasi web yang modern dan kaya di atas teknologi modern (D-501), dibangun dengan gaya shadcn/studio Pro dan warna sistem Apple dari D-495. Sikap menahan diri yang lama sudah tidak berlaku: UI terbuka untuk perombakan total tanpa batas dan tanpa pengecualian, dan tidak ada yang ditahan "demi perangkat lama" (peramban dan perangkat yang didukung: `docs/fondasi/web-baseline.md` §6). SIGRAK harus terasa sebagai titik balik bagi guru sebagai ujung tombak pendidikan digital: hidup, cepat, rapi, dan tetap mudah dipakai.

- **Studio dulu.** Layar dimulai dari blok dan komponen `radix` shadcn/studio Pro, dengan struktur dan animasinya tetap dipakai; SIGRAK mengisi token, teks Indonesia, ikon, dan data nyata (D-494).
- **Animasi maksimal.** Transisi halaman, animasi tata letak, elemen bersama, daftar yang muncul berurutan, angka yang menghitung, umpan balik saat diarahkan dan ditekan, komponen studio beranimasi, dan latar beranimasi, semuanya dari satu sistem animasi (lihat Animasi).
- **Kedalaman dan cahaya.** Permukaan berkelompok gaya Apple (halaman abu-abu muda, kartu putih; halaman hitam dan kartu abu-abu gelap di mode gelap) dengan skala elevasi yang nyata (lihat Elevasi), kaca dan blur pada lapisan yang melayang (lihat Kaca dan blur), serta gradien lembut dari warna D-495 (lihat Gradien).
- **Struktur yang ekspresif.** Ikon di dalam kotak atau lingkaran lembut (lihat Kotak ikon), eyebrow dan lencana di atas judul (lihat Eyebrow dan lencana), grid bento untuk dasbor dan ringkasan, statistik beranimasi (lihat Tata letak).
- **Interaksi untuk pengguna mahir.** Palet perintah dan pintasan, UI optimistis dan simpan otomatis dengan urungkan, tabel data lanjutan, seret dan lepas, serta ubah di tempat menjadi standar (`interaction-patterns.md`).
- **Laptop dulu untuk pekerjaan rumit, ponsel tetap lengkap** (lihat Aturan ponsel).
- **Warna:** biru sistem untuk aksi, tautan, dan posisi saat ini; warna status (hijau, oranye, merah, nila) hanya bila memang ada status (D-445). Warnanya diambil dari palet warna sistem Apple (Human Interface Guidelines); yang dipakai hanya nilai warnanya, tidak pernah logo, nama, atau aset Apple.
- **Tetap wajib** (D-501): `prefers-reduced-motion` dihormati, kontras WCAG 2.2 AA (juga di atas kaca, gradien, dan gambar), fokus terlihat dan bisa dipakai penuh dengan keyboard, bahasa Indonesia yang lugas (EYD V), keadaan memuat/kosong/galat/berhasil di setiap layar, dan tidak ada informasi yang hanya disampaikan lewat warna. Daftar larangannya ada di skill `sigrak-ui`.

| Tetap dihapus (terlihat di aplikasi lama) | Gantinya |
|---|---|
| Label huruf kapital yang sangat kecil (`text-[9px] uppercase`) | Label dan eyebrow minimal 13 px; huruf kapital hanya lewat CSS pada eyebrow |
| Tombol hanya ikon tanpa nama | Ikon + teks. Ikon saja untuk aksi universal (tutup, cari, menu) dan bilah alat yang padat, selalu dengan `aria-label` dan tooltip |
| Lencana "Kurang 232" di setiap baris | Bilah kemajuan tipis + "Belum lengkap: 232" (D-263). Berwarna hanya bila terlambat |
| Warna sebagai satu-satunya tanda keadaan | Warna + teks atau ikon |
| `user-scalable=no` | Zoom diizinkan (aksesibilitas) |
| Tailwind CDN, pustaka ikon dimuat dari CDN dengan versi terbaru | Tailwind lewat build aplikasi. Ikon dan setiap paket dikunci versinya dan dibundel |

## Pemetaan ke stack

- **Token berupa CSS custom property** di `inertia/css/tokens.css`, satu set untuk terang (`:root`) dan satu untuk gelap (`prefers-color-scheme` pada `:root:not(.light)`, serta `:root.dark`). Token mengikuti kontrak token shadcn/studio, dengan nama yang sama seperti di `vendor/shadcnstudio/ss-themes/*.json`, sehingga komponen dan blok `radix` studio langsung jalan tanpa mengubah kelas (D-495). `inertia/css/app.css` memetakannya ke tema Tailwind (`@theme inline`) dengan pemetaan standar shadcn: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `border-border`, `border-input`, `ring-ring`, `bg-sidebar-accent`, `rounded-md`/`lg`/`xl` dari `--radius`, `shadow-xs`…`shadow-2xl`, ditambah milik SIGRAK: `text-success`, `bg-warning-soft`, `text-info`, `bg-destructive-soft`, `bg-overlay`.
- **Nama yang dipakai:** permukaan `bg-background` (halaman), `bg-card` (kartu, tabel, header, navigasi bawah), `bg-popover` (menu, dialog, sheet), `bg-muted` (isian tenang, hover netral di kartu); teks `text-foreground`, `text-muted-foreground`, `text-primary` (tautan); garis `border` (= `border-border`), `border-input` (tepi isian); pilihan dan hover menu `bg-accent text-accent-foreground`. Tidak ada alias khusus SIGRAK: `text-muted` berarti warna isian muda yang dipakai sebagai teks dan tidak boleh ditulis. Periksa kontras setelah token berubah dengan `node scripts/design-tokens/contrast.mjs`.
- **shadcn/ui (Radix) adalah dasar komponen; shadcn/studio Pro adalah rujukan tampilannya** (D-390, D-494, D-501). Pola tata letak (sidebar, header, tabel, formulir, modal) berupa komponen React dengan tema dari token di bawah; gaya dekoratif studio (gradien, kaca, kotak ikon, komponen beranimasi) dipakai lewat token SIGRAK di bawah.
- **shadcn/studio Pro menggantikan ProUI** sebagai sumber blok dan komponen siap pakai (D-434, D-494). File milik pemilik disimpan utuh di `vendor/shadcnstudio/`, persis seperti diterima; tidak ada registry CLI dan tidak ada kunci lisensi atau email akun di env maupun CI. Yang dipakai hanya varian `radix`, tidak pernah `base`. Komponen atau blok disalin dari `vendor/` ke `inertia/` bila aplikasi memakainya, lalu disesuaikan di sana: token dari `inertia/css/tokens.css`, `ui.md` Fondasi, teks dari `lang/id`, ikon lewat `inertia/components/icon.tsx`. Warna status di file studio (`green-600`, `amber-600`, `sky-600`, `text-white` di atas `bg-destructive`) diganti menjadi `success`, `warning`, `info`, dan `destructive-foreground`. Setiap blok dicatat di `THIRD_PARTY_NOTICES.md` (komponen, tempat dipakai). Nama-nama yang tersedia tercantum di `docs/drafts/shadcn-studio-catalog.md`.
- **Konsol internal (`admin.`)** memakai token yang sama. Konsol ini khusus staf, jadi tidak harus sama persis dengan aplikasi sekolah.
- **Ikon:** Hugeicons Pro (D-402, D-434) dari file berlisensi milik pemilik, dibundel dan di-host sendiri, garis 1,5 px, 20 px (24 px di navigasi bawah). Hanya dua gaya yang disertakan: Rounded Stroke untuk ikon UI biasa (`inertia/icons/hugeicons/rounded-stroke/`) dan Rounded Solid untuk keadaan aktif dan terpilih (`inertia/icons/hugeicons/rounded-solid/`). Komponen tidak pernah mengimpor file SVG secara langsung; setiap ikon diambil lewat `inertia/components/icon.tsx`.
- **Font:** Plus Jakarta Sans, di-host sendiri lewat build (tanpa CDN saat berjalan), dengan `font-variant-numeric: tabular-nums` di tabel.
- **Animasi:** paket `motion` (Motion untuk React, `motion/react`, versinya dikunci), pustaka yang dipakai file studio; satu `MotionConfig` di akar aplikasi (`inertia/components/motion_root.tsx`) yang nilai `reducedMotion`-nya mengikuti sakelar *Animasi* milik pengguna (lihat Sakelar pengguna); durasi, easing, spring, dan varian hanya dari `inertia/lib/motion.ts` dan token animasi (lihat Animasi). Animasi buatan sendiri (peta, kanvas, Motion pada custom property) memeriksa `useReducedMotionPreference()` (`inertia/lib/motion_preference.ts`). Perpindahan halaman memakai View Transitions bawaan peramban lewat Inertia (`inertia/app.tsx`, `inertia/lib/page_transitions.ts`).
- **Perenderan di sisi server** (D-503, UX-12): situs publik (`inertia/pages/public/`), halaman masuk (`auth/`), dan halaman galat (`errors/`) dirender di server lewat SSR Inertia (`SSR_PAGE_FOLDERS` di `config/inertia.ts`, titik masuk `inertia/ssr.tsx` yang hanya memuat folder-folder itu beserta tata letaknya dari `inertia/layouts/guest_layouts.ts`), lalu dihidrasi di peramban; aplikasi setelah masuk tetap dirender di klien (D-389). Kode di halaman-halaman itu tidak merender apa pun dari `window` atau `document` dan tidak menulis state modul saat render; pekerjaan peramban diletakkan di effect, blok berat di `ClientOnly` (lihat Blok khusus klien). Animasi masuk saat digulir memakai `Reveal` (`inertia/components/marketing/parts.tsx`): tersembunyi di HTML server sampai hidrasi selesai, langsung tampil bila JavaScript tidak berjalan (gaya `<noscript>` di `inertia_layout.edge`), dan tidak pernah dipakai pada teks di layar pertama. Pratinjau saat dibagikan berasal dari `PublicHead` (judul, deskripsi, canonical, Open Graph).
- **Dekorasi situs publik** (`inertia/css/marketing.css`): `bg-grid-fade`, `bg-dots-fade`, `.marketing-orb` (bidang warna yang bergeser pelan dari `--primary`, `--info`, dan satu warna kategori), `.marketing-beam` (cahaya yang bergerak di sepanjang tepi kartu, `border-beam` studio), dan `.marketing-shine` (kilau yang melintasi ajakan bertindak utama, `shine` studio); hanya hiasan, berada di belakang konten, diam saat gerak dikurangi, dan disembunyikan dalam mode warna paksa (forced colors).
- **Utilitas tampilan** (`inertia/css/app.css`): `glass`, `glass-strong`, `glass-blur-sm`, `glass-blur-lg`, `overlay-glass`, `bg-gradient-brand`, `bg-gradient-brand-soft`, `bg-gradient-surface`, `bg-gradient-spotlight`, `bg-gradient-chart-1…5`, `text-gradient`; warna `text-category-1…8`, `bg-category-3/14`, `text-category-other`, `bg-glass`, `border-glass-border`; `shadow-glow`; `ease-standard`, `ease-enter`, `ease-exit`, dan durasi sebagai `duration-(--duration-base)`. `motion-safe:` dan `motion-reduce:` dari Tailwind mengikuti sakelar *Animasi* selain pengaturan perangkat.
- **Logo** (`inertia/components/brand/logo.tsx`, D-515, D-516): `LogoLockup` (tanda dan tulisan "sigrak" berhuruf kecil, untuk produk itu sendiri) dan `LogoMark` (tanda isometrik saja, paling kecil 24 px); `Wordmark` di kerangka aplikasi dan kepala situs publik memakainya. Nada tanda berasal dari `--logo-front`, `--logo-side-up`, `--logo-side-down` (terang `#0068DB`, `#0057B8`, `#004A9C`; tema gelap dan bilah samping konsol `#409CFF`, `#2F86E8`, `#1F6CC4`); tulisan mengikuti warna teks. Di bawah 24 px hanya favicon datar yang dipakai. Berkas sumber: `ai/generated/install/img/logo/`.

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
| `--env-staging` (dan `-foreground`) | #FFB800, teks #1C1C1E | #E0A100, teks #000000 | amber, di antara systemOrange dan systemYellow | Hanya untuk bilah staging di konsol staf (D-569), dengan garis miring dan kata "Staging" |

**Warna info:** nila sistem (systemIndigo). Warnanya tenang dan sejuk, jelas berbeda dari biru utama bagi kebanyakan pembaca, dan tetap terpisah dari hijau success bagi buta warna merah-hijau (teal sistem akan terlalu dekat dengan hijau). Nilai bawaan Apple sudah lolos AA di atas putih. Status selalu disertai label teks, jadi tidak ada pembaca yang bergantung pada beda nila dan biru.

**Warna staging:** isian amber, bukan warna status, supaya bilah staging tidak terbaca sebagai peringatan tentang halaman (D-569, `docs/drafts/admin-panel.md` §2). Nilainya diturunkan di sini, bukan diambil dari Apple: rona di antara `--warning` (oranye) dan `--category-3` (kuning), lebih terang daripada `--warning` terang karena dipakai sebagai isian, bukan teks. Kontras teks di atasnya 9,81:1 (terang) dan 9,27:1 (gelap), dihitung manual; `scripts/design-tokens/contrast.mjs` menambahkan pasangan ini saat token dibuat. Garis miring dan kata "Staging" membuatnya tetap jelas tanpa warna (D-263). Menunggu konfirmasi pemilik (D-569).

**Grafik:** lima warna Apple dengan urutan tetap, digeser terang-gelapnya bila perlu, sehingga seri yang bersebelahan tetap terpisah bagi protanopia, deuteranopia, dan tritanopia (OKLab ΔE ≥ 15 terang, ≥ 17 gelap), dua seri mana pun tetap terpisah bagi buta warna merah-hijau (ΔE ≥ 7), dan setiap tanda punya kontras 3:1 terhadap kartu; diperiksa dengan validator palet buta warna. Grafik selalu memakai legenda atau label langsung, tidak pernah hanya warna.

### Warna kategori

Delapan warna kategori untuk jenis templat, mata pelajaran, dan kelompok menu (D-503), dengan token `--category-1…8` ditambah `--category-other` yang netral ("Lainnya"). Warnanya diambil dari rona sistem Apple di luar keluarga warna status (tanpa hijau, oranye, merah, atau nila, agar kategori tidak pernah tampak seperti status), lalu digelapkan di mode terang dan diterangkan di mode gelap sampai masing-masing lolos AA sebagai teks di atas halaman, kartu, popover, dan rona tipisnya sendiri 14 % (kotak ikon dan lencana kategori). Pakai sesuai urutan ini; bila ada lebih dari 8 kategori, 7 kategori pertama tetap memakai warnanya dan sisanya memakai `--category-other`.

| Token | Terang | Gelap | Sumber Apple |
|---|---|---|---|
| `--category-1` | #00659A | #64D2FF | systemCyan (terang: lebih gelap) |
| `--category-2` | #B50067 | #FF78CD | systemPink, digeser ke magenta agar tetap terpisah dari `--destructive` |
| `--category-3` | #865600 | #FFD60A | systemYellow (terang: lebih gelap) |
| `--category-4` | #8F2EBC | #E581FF | systemPurple (lebih gelap / lebih terang) |
| `--category-5` | #006C66 | #63E6E2 | systemMint (terang: lebih gelap) |
| `--category-6` | #785C37 | #C4A57E | systemBrown (lebih gelap / lebih terang) |
| `--category-7` | #00697F | #40C8E0 | systemTeal (terang: lebih gelap) |
| `--category-8` | #0055D8 | #47AFFF | systemBlue (lebih gelap / lebih terang); paling akhir karena dekat dengan `--primary` |
| `--category-other` | #606065 | #AAAAAF | systemGray, "Lainnya" |

Syarat teks AA di mode terang mendorong semua rona ke kecerahan yang sama, jadi beberapa rona tetap berdekatan (OKLab ΔE terkecil sekitar 4, antara `--category-3` dan `--category-6` di mode terang). Hal ini diterima karena D-503 menjadikan ikon dan label sebagai petunjuk utama; warna hanya menguatkan. Cara pakai: `text-category-3` untuk ikon atau label, `bg-category-3/14` untuk isian kotak atau lencana.

**Penanda pemilih konteks (konsol staf, D-569):** pemilih konteks di bilah atas menandai konteks aktif dengan titik warna dan garis 3 px di bawah bilah atas. Warna hanya menguatkan ikon dan nama levelnya (`docs/drafts/admin-panel.md` §5). Menunggu konfirmasi pemilik (D-569).

| Konteks | Token | Ikon |
|---|---|---|
| Nasional | `--primary` | bola dunia |
| Wilayah | `--category-4` | peta |
| Sekolah | `--category-5` | sekolah |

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

Baris tampilan (UX-01) memeriksa warna kategori, teks di atas gradien di setiap titik warna (diambil dalam OKLCH seperti cara peramban menginterpolasinya), dan teks di atas kaca di atas isi putih dan hitam:

| Pasangan | Perlu | Terang | Gelap |
|---|---|---|---|
| `category-1` di atas `background`, `card`, `popover` | 4,5 | 5,67 | 8,11 |
| `category-1` di atas rona tipisnya 14 % di atas `background`, `card`, `popover` | 4,5 | 4,63 | 5,94 |
| `category-2` di atas `background`, `card`, `popover` | 4,5 | 5,95 | 5,83 |
| `category-2` di atas rona tipisnya 14 % di atas `background`, `card`, `popover` | 4,5 | 4,63 | 4,60 |
| `category-3` di atas `background`, `card`, `popover` | 4,5 | 5,62 | 9,87 |
| `category-3` di atas rona tipisnya 14 % di atas `background`, `card`, `popover` | 4,5 | 4,62 | 6,95 |
| `category-4` di atas `background`, `card`, `popover` | 4,5 | 5,73 | 5,91 |
| `category-4` di atas rona tipisnya 14 % di atas `background`, `card`, `popover` | 4,5 | 4,63 | 4,62 |
| `category-5` di atas `background`, `card`, `popover` | 4,5 | 5,66 | 9,24 |
| `category-5` di atas rona tipisnya 14 % di atas `background`, `card`, `popover` | 4,5 | 4,63 | 6,59 |
| `category-6` di atas `background`, `card`, `popover` | 4,5 | 5,58 | 5,97 |
| `category-6` di atas rona tipisnya 14 % di atas `background`, `card`, `popover` | 4,5 | 4,62 | 4,61 |
| `category-7` di atas `background`, `card`, `popover` | 4,5 | 5,66 | 7,01 |
| `category-7` di atas rona tipisnya 14 % di atas `background`, `card`, `popover` | 4,5 | 4,63 | 5,32 |
| `category-8` di atas `background`, `card`, `popover` | 4,5 | 5,72 | 5,89 |
| `category-8` di atas rona tipisnya 14 % di atas `background`, `card`, `popover` | 4,5 | 4,62 | 4,61 |
| `category-other` di atas `background`, `card`, `popover` | 4,5 | 5,58 | 5,99 |
| `category-other` di atas rona tipisnya 14 % di atas `background`, `card`, `popover` | 4,5 | 4,63 | 4,61 |
| `primary-foreground` di atas `gradient-brand` (setiap titik warna) | 4,5 | 5,24 | 7,40 |
| `foreground` di atas `gradient-brand-soft` (setiap titik warna) | 4,5 | 15,01 | 11,79 |
| `gradient-text` (setiap titik warna) di atas `background`, `card` | 4,5 | 4,70 | 6,00 |
| `foreground` di atas `glass` di atas isi putih dan hitam | 4,5 | 8,55 | 4,59 |
| `foreground` di atas `glass-strong` di atas isi putih dan hitam | 4,5 | 14,90 | 12,14 |
| `muted-foreground` di atas `glass-strong` di atas isi putih dan hitam | 4,5 | 5,23 | 4,72 |
| `primary` di atas `glass-strong` di atas isi putih dan hitam | 4,5 | 4,59 | 4,77 |

Aturan:

- Satu warna utama untuk aksi per layar.
- Warna status hanya muncul bila memang ada status (terlambat, gagal, belum lengkap).
- Kategori (jenis templat, mata pelajaran, kelompok menu) memakai salah satu dari 8 warna kategori tetap di kotak ikon atau lencana, dengan warna yang sama untuk kategori yang sama di mana pun dan tidak pernah warna status. Bila ada lebih dari 8 kategori, 7 kategori pertama tetap memakai warnanya dan sisanya netral, dikelompokkan sebagai "Lainnya" (Admin memilih kategori mana yang mendapat warna). Setiap kategori juga punya ikonnya sendiri; ikon dan label menjadi petunjuk utama, warna hanya menguatkan. Label tampil di judul, legenda, dan filter; di daftar yang padat, label menjadi tooltip dan teks pembaca layar (D-503).
- Mode gelap adalah set tersendiri, bukan hasil pembalikan warna.
- Blok studio yang memakai `text-white` di atas sebuah warna diganti dengan token `-foreground` yang sesuai (mode gelap memakai teks hitam di atas warna status yang terang).

## Huruf, jarak, bentuk

- **Skala huruf:** 13 / 15 / 17 / 20 / 24 / 30 px. Teks bacaan 16 px di ponsel. Label minimal 13 px, ketebalan 600, huruf kalimat.
- **Dokumen cetak** memakai font cetak sekolah, Arial (bawaan) atau Times New Roman (D-125). Kop berupa gambar yang diunggah (D-031), jadi font dan logonya mengikuti rancangan sekolah atau guru.
- **Matematika dan Arab:** KaTeX untuk rumus dan pecahan; Noto Naskh Arabic (atau Amiri) untuk teks Arab di materi PAI.
- **Jarak:** kelipatan 4 px.
- **Radius** (skala studio dari `--radius: 0.625rem`): `rounded-sm` 6 px, `rounded-md` 8 px (input, tombol, butir menu), `rounded-lg` 10 px (menu, panel kecil), `rounded-xl` 14 px (kartu, dialog), `rounded-2xl` 16 px (bagian atas bottom sheet), `rounded-full` (chip, avatar).
- **Bayangan:** mengikuti skala elevasi (lihat Elevasi): `shadow-xs` pada kartu diam, input, dan tombol garis tepi, makin tebal saat permukaan naik; cahaya lembut bernuansa biru utama boleh dipakai pada ajakan bertindak utama dan saat fokus pada input hero (D-501).

## Animasi

Satu sistem animasi untuk seluruh aplikasi (D-501), agar semuanya bergerak dengan cara yang sama. Token berupa CSS custom property di `inertia/css/tokens.css` (untuk CSS dan Tailwind) dan nilai yang sama di `inertia/lib/motion.ts` (untuk Motion: `duration`, `ease`, `spring`, `STAGGER`, `staggerDelay()`, `variants` bersama `fadeUp`, `fade`, `scaleIn`, `list` dan `listItem`, `press`, `hoverLift`, `shake`); sebuah uji unit menjaga keduanya tetap sama.

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--duration-instant` | 100 ms | Umpan balik tekan, centang kotak, perubahan warna |
| `--duration-fast` | 160 ms | Arahkan kursor, tooltip, pudar kecil, keluar |
| `--duration-base` | 240 ms | Menu, popover, toast, buka dan tutup |
| `--duration-slow` | 360 ms | Sheet, dialog, isi halaman, elemen bersama |
| `--duration-slower` | 600 ms | Kemunculan hero, grafik yang digambar |
| `--duration-count` | 900 ms | Angka yang menghitung |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Gerak di dalam layar |
| `--ease-enter` | `cubic-bezier(0.05, 0.7, 0.1, 1)` | Sesuatu yang datang |
| `--ease-exit` | `cubic-bezier(0.3, 0, 0.8, 0.15)` | Sesuatu yang pergi (lebih singkat dari datang) |
| `--stagger` | 40 ms, paling banyak 8 butir, sisanya sekaligus | Daftar dan grid yang muncul |

Spring (Motion, `inertia/lib/motion.ts`):

| Spring | Pengaturan | Dipakai untuk |
|---|---|---|
| `snappy` | stiffness 500, damping 35 | Sakelar, penanda tab (`motion-tabs`, `motion-highlight`), melepas hasil seretan |
| `smooth` | stiffness 260, damping 30 | Animasi tata letak, urutan ulang, buka, sheet |
| `gentle` | stiffness 140, damping 22 | Kartu terangkat saat diarahkan, hiasan melayang |
| `bouncy` | stiffness 400, damping 17 | Hanya untuk perayaan (selesai, semua hadir, beruntun) |

- **Transisi halaman:** kunjungan halaman Inertia berjalan di dalam View Transitions API (`inertia/app.tsx`, `inertia/lib/page_transitions.ts`). Tata letak tetap (sidebar, header, navigasi bawah) diam; `[data-page-content]` pergi 16 px ke kiri dalam `--duration-fast` dengan `--ease-exit`, lalu halaman baru datang dari 24 px di kanan dalam `--duration-slow` dengan `--ease-enter`. Saat kembali, arahnya dibalik (`html[data-nav-direction="back"]`): tombol mundur dan maju peramban (Inertia memulihkan halaman itu tanpa transisi, jadi peristiwa riwayatnya diputar ulang di dalam transisi; Navigation API membedakan mundur dari maju) dan tautan yang memanggil `markBackVisit()`, seperti tautan "Kembali" di `PageHeader`. **Elemen bersama** membawa `view-transition-name` dari baris daftar ke header detail (avatar dan nama murid, kartu dokumen): `sharedElementName(kind, id)` dari `inertia/lib/motion.ts` di kedua sisi, `PageHeader titleTransitionName` untuk judul (pertama dipakai di Konsol › Sekolah → sekolah). Kelompok elemen bergerak dalam `--duration-slow` dengan `--ease-standard`. `AnimatePresence` dari Motion dipakai di dalam halaman, bukan untuk menukar halaman utuh.
- **Animasi tata letak:** `layout` dan `layoutId` dari Motion untuk urutan ulang, filter, pengurutan, baris yang dibuka, penanda tab yang berpindah, kartu yang terbuka menjadi sheet. `LayoutGroup` membungkus daftar yang saling terkait.
- **Kemunculan:** isi muncul memudar naik 8 px dengan `--stagger` saat pertama terlihat (`whileInView`, sekali); tidak diulang setiap kali digulir kembali.
- **Angka:** statistik menghitung naik sekali saat pertama terlihat (`--duration-count`, angka tabular); nilai akhirnya sudah ada di DOM sejak awal untuk pembaca layar dan untuk disalin.
- **Animasi umpan balik:** skala 0,97 saat ditekan, terangkat 2 px dengan `gentle` saat diarahkan, getar singkat (3 kali, 4 px) pada isian yang gagal, centang berhasil yang digambar.
- **Animasi dekoratif:** gradien beranimasi, latar studio (berkas cahaya, grid, partikel), animasi dan 3D buatan Codex: di halaman publik, halaman masuk, keadaan kosong, hero dasbor, dan perayaan; tidak pernah di belakang teks atau tabel yang padat; berhenti saat tidak terlihat atau tab tersembunyi.
- **Jangan pernah:** interaksi yang menunggu animasi selesai; animasi keluar lebih dari 200 ms; kedipan lebih dari 3 kali per detik; menganimasikan properti tata letak secara berulang; gerak yang memindahkan benda yang hendak diklik pengguna.

**Gerak dikurangi** (`prefers-reduced-motion: reduce` selama *Animasi* bernilai "Ikuti perangkat", atau *Animasi* diatur ke "Kurangi"; lihat Sakelar pengguna): mode gerak dikurangi milik Motion mematikan animasi transformasi dan tata letak; perpindahan halaman hanya memudar dalam `--duration-fast` tanpa bergeser dan elemen bersama langsung melompat; animasi dan transisi CSS berhenti (`app.css`); skeleton berkilau tetap diam; kemunculan dan urutan langsung tampil; angka langsung menunjukkan nilai akhir; hiasan berulang, paralaks, karusel otomatis, dan latar beranimasi berhenti pada satu bingkai diam; seret dan lepas mendarat tanpa animasi melayang kembali. Perubahan opasitas dan warna sampai `--duration-fast` tetap ada, sehingga perubahan keadaan masih terlihat.

## Sakelar pengguna

Dua sakelar di Akun > Tampilan (D-503), disimpan di server per pengguna bersama pengaturan tampilan lainnya (D-285; tabel `user_settings`, satu baris per pengguna sekolah atau anggota staf, sehingga sakelar berfungsi di app. dan admin.) dan diterapkan sebelum tampilan pertama, sehingga halaman tidak pernah sempat beranimasi lalu berhenti: prop Inertia bersama `display` (`{ motion, keyboardShortcuts }`) ditulis oleh `inertia_layout.edge` sebagai `<html data-motion="device|reduce|full">` di HTML pertama (dengan atau tanpa SSR), dan `inertia/app.tsx` menjaga atribut itu dan `MotionConfig` tetap selaras di setiap kunjungan berikutnya. Baris *Animasi* (`inertia/components/display_settings.tsx`, POST `/akun/tampilan`) menampilkan tiga kartu radio dengan ikon dan petunjuk satu baris; pilihan langsung diterapkan sebagai pratinjau, "Simpan tampilan" menyimpannya, dan bila penyimpanan gagal, pilihan yang tersimpan dikembalikan.

| Sakelar | Pilihan | Efek |
|---|---|---|
| *Animasi* | "Ikuti perangkat" (bawaan), "Kurangi", "Penuh" | "Ikuti perangkat" mengikuti `prefers-reduced-motion` (`MotionConfig reducedMotion="user"`); "Kurangi" selalu memberi tampilan gerak dikurangi (`reducedMotion="always"`), meskipun perangkat mengizinkan gerak; "Penuh" memutar gerak lengkap (`reducedMotion="never"`) meskipun perangkat meminta gerak dikurangi. Pilihan yang sama mengatur CSS (`html[data-motion="reduce"]` di samping media query), blok khusus klien, dan hiasan berulang. Batas kedipan dan aturan "Jangan pernah" di bagian Animasi berlaku untuk setiap pilihan. |
| *Pintasan keyboard* | Aktif (bawaan) / mati | Mati berarti semua pintasan satu tombol dimatikan (WCAG 2.1.4); pintasan `Mod` dan `Esc` tetap berfungsi. Barisnya menampilkan daftar pintasan, yang juga dibuka dengan `?` di mana saja (`interaction-patterns.md`). Disimpan di `user_settings.keyboard_shortcuts` (`display.keyboardShortcuts`); barisnya berupa formulir kecil tersendiri yang langsung tersimpan, dengan tombol "Lihat daftar pintasan" (UX-04). |

## Kaca dan blur

Kaca buram untuk lapisan yang melayang di atas isi yang bergerak (D-501): header lengket, navigasi bawah, bilah aksi massal, bilah alat melayang, palet perintah dan latar sheet, panel hero di atas ilustrasi.

| Token | Terang | Gelap | Dipakai untuk |
|---|---|---|---|
| `--glass` | `--card` 72 % | `--card` 64 % | Isian kaca |
| `--glass-strong` | `--card` 94 % | `--card` 92 % | Kaca yang memuat teks isi, teks sekunder, tautan, atau kontrol |
| `--glass-border` | putih 60 % | putih 10 % | Tepi 1 px yang menangkap cahaya (`border-glass-border`) |
| `--glass-blur-sm` / `--glass-blur` / `--glass-blur-lg` | 8 / 16 / 28 px, `saturate(180%)` | sama | Chip kecil / bilah dan menu / panel besar |
| `--overlay-glass` | hitam 24 % + blur 8 px | hitam 48 % + blur 8 px | Di belakang dialog, sheet, dan palet perintah |

- Teks di atas kaca memenuhi AA terhadap kaca di atas isi paling terang **dan** paling gelap yang bisa bergulir di bawahnya (diperiksa di atas putih dan hitam oleh `contrast.mjs`). `--glass` hanya memuat teks utama (`--foreground`: 8,55 terang, 4,59 gelap) dan ikon; teks sekunder, tautan, dan kontrol memerlukan `--glass-strong`.
- `--glass-strong` semula direncanakan 88 % / 82 %; dengan nilai itu `--muted-foreground` dan `--primary` turun ke 4,0–4,6 (terang) dan 3,4–4,2 (gelap) di atas isi putih atau hitam, jadi nilainya 94 % / 92 % (`--muted-foreground` 5,23 / 4,72, `--primary` 4,59 / 4,77). Blur dan saturasinya tetap terlihat.
- Utilitas `glass` dan `glass-strong` mengatur isian dan blur; header lengket dan navigasi bawah memakai `glass-strong` (kerangka aplikasi UX-03).
- Cadangan: `@supports not (backdrop-filter: blur(1px))` dan `prefers-reduced-transparency: reduce` memakai `--card` yang padat (lapisan latar berubah menjadi `--overlay` yang padat).
- Kaca hanya pada lapisan yang melayang atau lengket, bukan pada permukaan besar yang bergulir atau elemen yang ukurannya dianimasikan.

## Gradien

Gradien lembut yang dibangun hanya dari warna D-495 (D-501), sebagai token di `inertia/css/tokens.css`, diinterpolasi `in oklch` dan mengikuti tema lewat token warna; utilitas `bg-gradient-brand`, `bg-gradient-brand-soft`, `bg-gradient-surface`, `bg-gradient-spotlight`, `bg-gradient-chart-1…5`, dan `text-gradient` (`--primary` polos bila clipping tidak didukung atau dalam mode forced colors):

| Token | Dibangun dari | Dipakai untuk | Teks di atasnya |
|---|---|---|---|
| `--gradient-brand` | `--primary` → `--info` (135°) | Panel hero, kartu fitur utama, orientasi, permukaan perayaan | `--primary-foreground` (putih di terang ≥ 5,24:1, hitam di gelap ≥ 7,40:1 di setiap titik warna) |
| `--gradient-brand-soft` | `--accent` → `--info-soft` | Latar bagian, kartu fitur terpilih, keadaan kosong | `--foreground` |
| `--gradient-surface` | `--card` → `--muted` (180°) | Kartu besar, panel lengket, sel bento | `--foreground` |
| `--gradient-spotlight` | radial `--primary` 14 % → transparan | Cahaya dekoratif di belakang hero, statistik, atau kartu masuk | — |
| `--gradient-chart-1…5` | `--chart-n` 32 % → 0 % (atas ke bawah) | Grafik area dan sparkline | — |
| `--gradient-text` | `--primary` → `--info` | Kata judul di halaman publik, minimal 24 px | Diperiksa terhadap latar di kedua ujung |

- Warna status tidak pernah dijadikan gradien; gradien tidak pernah membawa status.
- Teks di atas gradien diperiksa di setiap titik warna dan di atas hiasan apa pun di belakangnya.
- Gradien beranimasi (pergeseran warna pelan atau sorotan yang bergerak) termasuk animasi dekoratif dan berhenti saat gerak dikurangi.

## Kotak ikon

Ikon boleh berada di dalam kotak atau lingkaran lembut (D-501). Ikonnya Hugeicons Pro lewat `inertia/components/icon.tsx`; ikon diberi `aria-hidden` bila ada label teks di sampingnya.

| Ukuran | Kotak | Ikon | Dipakai untuk |
|---|---|---|---|
| `sm` | 32 px, `rounded-lg` | 16 px | Baris daftar, butir menu, lencana |
| `md` | 40 px, `rounded-xl` | 20 px | Kartu, statistik, baris pengaturan |
| `lg` | 48 px, `rounded-xl` | 24 px | Kartu fitur, keadaan kosong, ubin dasbor |
| `xl` | 64 px, `rounded-2xl` | 32 px | Hero, orientasi, halaman hasil |

| Nada | Gaya | Dipakai untuk |
|---|---|---|
| `neutral` | `bg-muted text-foreground` | Bawaan |
| `primary` | `bg-accent text-accent-foreground` | Aksi, area saat ini, butir terpilih |
| `status` | `bg-*-soft text-*` (success, warning, info, destructive) | Hanya bila menunjukkan status, di samping teks statusnya |
| `category` | isian warna kategori itu (salah satu dari 8 warna kategori, lihat aturan warna) 14 %, ikon dengan warna yang sama | Jenis templat, mata pelajaran, kelompok menu (warna sama untuk kategori yang sama di mana pun) |
| `brand` | isian `--gradient-brand`, ikon `--primary-foreground`, `shadow-md` | Hero dan satu fitur yang perlu diperhatikan |
| `glass` | isian `--glass`, `--glass-border`, blur | Ikon di atas ilustrasi atau gradien |

Lingkaran (`rounded-full`) untuk orang, langkah, dan pengganti avatar; kotak untuk benda dan aksi. Ikon di dalam kotak memenuhi 3:1 terhadap kotaknya (kontras non-teks).

## Eyebrow dan lencana

- **Eyebrow:** baris pendek (paling banyak empat kata) di atas judul yang menyebut area atau langkah ("Langkah 2 dari 4", "Asesmen", "Baru"). 13 px, ketebalan 600, `text-primary` atau `text-muted-foreground`; huruf kapital dengan jarak huruf 0,06 em hanya lewat CSS (`uppercase`), sehingga sumbernya tetap huruf kalimat dan pembaca layar membacanya biasa. Berupa `<p>` sebelum judul di dalam `<hgroup>` atau `<header>` yang sama, tidak pernah bagian dari teks judul.
- **Lencana:** pil (`rounded-full`, 13 px, ketebalan 600) untuk jumlah, "Baru", "Beta", nama paket, dan kategori; lencana status memakai nada status beserta teksnya (D-445). Lencana boleh membawa ikon dan tepi gradien lembut (gaya `border-beam`) untuk fitur baru.
- Keduanya tidak menggantikan judul: judul sendiri tetap menyebut isi bagiannya.

## Elevasi

| Tingkat | Permukaan | Bayangan | Dipakai untuk |
|---|---|---|---|
| 0 | `--background` | tidak ada | Halaman |
| 1 | `--card` | `shadow-xs` | Kartu diam, tabel, input |
| 2 | `--card` | `shadow-md` | Kartu yang diarahkan atau dilewati seretan (terangkat 2 px dengan `gentle`), sorotan bento |
| 3 | `--glass` / `--card` | `shadow-lg` | Header lengket, navigasi bawah, bilah aksi massal, bilah alat melayang |
| 4 | `--popover` | `shadow-lg` | Menu, popover, tooltip, toast, lapisan seretan |
| 5 | `--popover` | `shadow-2xl` + `--overlay-glass` | Dialog, sheet, palet perintah |

Ajakan bertindak utama boleh diberi cahaya lembut (`shadow-glow`: `0 8px 24px -8px` dengan `--primary` 45 %). Mode gelap lebih mengandalkan permukaan yang lebih terang daripada bayangan.

## Tata letak

- **Kerangka aplikasi (UX-03, D-505)** untuk app. dan admin. (`inertia/layouts/app_layout.tsx`, `console_layout.tsx`, bagian-bagiannya di `inertia/components/shell/`):
  - **Sidebar** mulai 1024 px, lebar 256 px (`--sidebar-width`): logo dan nama merek, menu berkelompok dengan judul bagian berhuruf kapital, item aktif di atas `sidebar-accent` dengan bilah `sidebar-primary` 3 px yang bergeser antar-item (Motion `layoutId`, `spring.snappy`) dan ikon Rounded Solid-nya. Sidebar bisa diciutkan menjadi rel ikon 72 px (`--sidebar-width-collapsed`) dengan tombol ciutkan di bagian bawahnya atau `Mod+B` (tidak di dalam kolom teks); nama menu menjadi tooltip di sebelah kanan, judul bagian menjadi garis tipis. Pilihan ini disimpan per orang (`user_settings.sidebar_collapsed`, POST `/akun/tampilan/sidebar`) dan diterapkan secara optimistis. Lebar kolom beranimasi dalam `--duration-base` (tanpa animasi saat gerak dikurangi).
  - **Sidebar konsol** gelap di kedua tema (`.sidebar-console` di `tokens.css`, nilai sidebar gelap) dengan tanda "Konsol tim" di bawah nama; tooltip dan menu yang dibuka dari sidebar ini tetap mengikuti tema halaman.
  - **Header:** lengket, `glass-strong`, 56 px. Di bawah 1024 px berisi merek (konsol: tombol menu yang membuka menu sebagai bottom sheet); mulai 1024 px berisi breadcrumb (`crumbsFor` di `inertia/lib/navigation.ts`: bagian › item menu › judul halaman dari `PageHeader`). Di sebelah kanan ada tombol palet perintah (`PaletteTrigger`, tampil setelah palet UX-04 terdaftar), lonceng notifikasi (app.: Kabar yang belum dibaca dan balasan bantuan, D-505), pengalih peran (≥ 768 px), dan menu akun (avatar inisial bergradien, nama ≥ 640 px).
  - **Navigasi bawah** di bawah 1024 px: bilah `glass-strong` selebar layar di tepi bawah dengan area aman (safe area), paling banyak lima slot (slot kelima "Lainnya" membuka bottom sheet), ikon 24 px dengan label, dan pil slot aktif bergeser antar-item.
  - **Header halaman** (`PageHeader`): tautan kembali opsional, eyebrow opsional (area atau langkah), judul (juga menjadi judul tab dan breadcrumb terakhir), pengantar, dan aksi di kanan (di bawah judul pada ponsel).
  - **Konten** lebarnya paling banyak 1280 px (`max-w-7xl`), padding samping 16 px di ponsel dan 32 px mulai 1024 px; hanya `[data-page-content]` yang bergerak saat halaman berganti.
- **Grid bento** untuk Hari Ini, ringkasan portal, beranda konsol, dan halaman fitur publik: grid 12 kolom dengan sel 1×1, 2×1, 1×2, dan 2×2; sel terpenting paling besar dan paling awal di DOM. Di bawah 640 px grid menjadi satu kolom sesuai urutan DOM; 640–1024 px dua kolom.
- **Statistik:** angka dengan labelnya, perubahan dibanding periode lalu (teks "naik 12 %" plus panah, tidak pernah hanya warna), sparkline opsional (`--gradient-chart-*`), dan kotak ikon. Animasi hitung seperti di Animasi.
- **Layar kerja multipanel** (laptop): daftar di kiri, detail di sheet samping atau panel kanan (bisa diubah ukurannya, `resizable` studio), filter di atas daftar; baris terpilih tetap terlihat.
- **Lebar baca:** teks panjang paling banyak sekitar 75 karakter per baris, rata kiri, juga di layar lebar.

## Komponen

Setiap komponen dimulai dari versi `radix` shadcn/studio Pro-nya (D-494); file studio asalnya dicatat di `THIRD_PARTY_NOTICES.md`. Pola yang melibatkan banyak komponen (palet, tabel, seret dan lepas, simpan otomatis) dirinci di `interaction-patterns.md`.

| Kelompok | Komponen |
|---|---|
| Aksi | Tombol (utama dengan cahaya opsional, sekunder, lembut, garis tepi, hantu, destruktif, memuat; tombol beranimasi studio seperti `shimmer-button` untuk satu ajakan bertindak utama di hero), tombol ikon dengan `aria-label` dan tooltip, grup tombol, tombol terpisah |
| Navigasi | Kerangka aplikasi (`application-shell`, `dashboard-sidebar` studio), sidebar yang bisa diciutkan dengan bagian-bagian, header kaca lengket dengan breadcrumb, navigasi bawah di ponsel, palet perintah (cmdk), tab dengan penanda bergerak (`motion-tabs`), petunjuk pintasan (`kbd`) |
| Formulir | Input, Select, Combobox dan pilihan ganda (pemilih kurikulum), pemilih tanggal dan rentang, Checkbox dan Switch (varian beranimasi studio), kartu Radio (pilihan wizard), Textarea dengan penghitung (catatan opsional untuk AI), input bermasker (NIK, telepon), unggah berkas dengan area lepas (`file-upload` studio), stepper dan formulir bertahap (`multi-step-form` studio), status simpan otomatis |
| Struktur | Grid bento, kartu dengan kotak ikon, Tab, Akordeon, panel yang bisa diubah ukurannya, Sheet samping, Bottom sheet (Vaul), Dialog, Tooltip, Popover, Kartu arahkan (hover card) (lihat aturannya di bawah), Menu konteks |
| Data | Tabel data lanjutan (TanStack Table + Virtual: filter, pengurutan, pilihan ganda dengan bilah massal, tampilan tersimpan, pengaturan kolom, kerapatan, ekspor) dengan daftar kartu di ponsel; grafik (Chart shadcn di atas Recharts, `charts-component` studio; lihat Grafik); statistik dan widget (`statistics-component`, `widgets-component` studio); kanban (`kanban-app` studio); kalender (`event-calendar` studio); lini masa |
| Umpan balik | Toast dengan "Urungkan", galat di tempat dan ringkasan galat, banner, halaman hasil, Keadaan kosong dengan ilustrasi atau kotak ikon, Skeleton (berdenyut, atau berkilau dari `ui/shimmer-skeleton.tsx` studio dengan Motion, diam saat gerak dikurangi), Kemajuan ("Langkah 2 dari 4", cincin), Chip status (teks + warna, lihat Label status) |
| Mesin konten | Galeri templat (bento, kotak ikon kategori), Penyunting bagian dengan simpan otomatis dan "Perbaiki bagian ini", Pembanding revisi (lama/baru) dengan pemulihan, Panel status pembuatan dengan kemajuan langsung |
| Kunci AI | Baris kunci (label, project, 4 karakter terakhir, chip status, waktu cooldown), sheet Tambah kunci dengan hasil uji dan kotak persetujuan multi-kunci |
| Ujian TKA | Kartu sesi, lembar kartu ujian (cetak), panel proktor (token aktif dengan hitung mundur, daftar peserta dengan status), tabel hasil |
| Cetak | Unggah kop dengan pratinjau A4/F4 dan peringatan resolusi, "Buat kop otomatis" (D-284), formulir pengaturan cetak dengan profil margin (D-283) |
| Kebijakan (mulai P5-04, D-358) | Panel Dasar Kebijakan (CP, TP, DPL, prinsip, versi rule set); baris Cek Keselarasan: **blokir** (`--destructive`, tidak bisa disimpan), **peringatan** (`--warning`), **saran** (`--info`), masing-masing dengan ikon dan label teks, tidak pernah hanya warna; tanda "Contoh" pada nilai bawaan yang berupa contoh (D-353) |

Profil margin menurut templat (D-283, dikukuhkan oleh D-445): **Buku administrasi** untuk dokumen berbentuk buku dan Berkas, **Dokumen ajar** untuk RPM, LKPD, dan set soal, **Lembar tunggal** untuk surat dan lembar tunggal.

### Komponen yang sudah dibuat (UX-02)

Letak setiap komponen dari tabel di atas, supaya layar memakai komponen ini dan tidak pernah membuat salinan sendiri. Komponen dasar ada di `inertia/components/ui/` (nama file snake_case), pola di `inertia/components/patterns/`. Semuanya ditampilkan dengan data contoh di galeri komponen `/komponen` (app., hanya di lingkungan pengembangan dan pengujian; tangkapan layar di `docs/screenshots/ux02/`). Teks UI komponen ada di `common.components.*`.

| Komponen | File | Catatan |
|---|---|---|
| Lencana | `ui/badge.tsx` | Solid, sekunder, garis tepi, lembut, nada status (dengan teks), `new` (tepi bergradien merek), `count` |
| Tab | `ui/tabs.tsx` | Radix Tabs dengan penanda Motion `layoutId` (`snappy`); `pill` (tersegmen) atau `line`; 44 px di ponsel |
| Tooltip | `ui/tooltip.tsx` | `Hint` untuk kasus umum; jeda 300 ms; hanya petunjuk singkat dan `kbd` (lihat aturannya di Tooltip, popover, dan kartu arahkan) |
| Popover | `ui/popover.tsx` | `ResponsivePopover` menjadi bottom sheet Vaul di bawah 640 px |
| Kartu arahkan | `ui/hover_card.tsx` | `HoverPreview`: kartu arahkan bila penunjuk bisa mengarahkan, popover saat diketuk |
| Sheet | `ui/sheet.tsx` | Sheet samping di atas Radix Dialog dengan overlay kaca; ponsel memakai `drawer.tsx` |
| Input, textarea | `ui/input.tsx`, `ui/textarea.tsx` | `controlClass` ada di sini (diekspor ulang oleh `form_field.tsx`); textarea membesar sendiri dan menghitung "12 dari 500 karakter" |
| Input bermasker, telepon | `ui/input_mask.tsx`, `ui/phone_input.tsx` | Masker dari `lib/input_mask.ts` (`nik`, `nisn`, `npsn`, `postalCode`, `time`); nomor telepon dikelompokkan `0812-3456-7890` dengan pemformat yang sama seperti di server |
| Select | `ui/select.tsx` | Radix Select, centang pada item yang dipilih |
| Combobox, pilihan ganda, isian otomatis | `ui/combobox.tsx`, `ui/multi_select.tsx`, `ui/autocomplete.tsx` | Satu listbox ARIA (`ui/option_list.tsx`); pencarian mengabaikan huruf besar-kecil dan tanda aksen serta membaca `keywords` (`lib/option_filter.ts`); `name` mengirim input tersembunyi |
| Checkbox, switch, radio | `ui/checkbox.tsx`, `ui/switch.tsx`, `ui/radio_group.tsx` | Varian animasi studio; checkbox tak tentu (indeterminate); `RadioCard` untuk pilihan wizard; area sentuh 44 px |
| Kalender, pemilih tanggal | `ui/calendar.tsx`, `ui/date_picker.tsx` | react-day-picker 10, lokal Indonesia, minggu dimulai Senin; nilai `YYYY-MM-DD`; ditampilkan sebagai "25 November 2026"; sheet di ponsel |
| Kbd | `ui/kbd.tsx` | `Shortcut keys="Mod+S"`: ⌘ di Apple, Ctrl di perangkat lain |
| Avatar | `ui/avatar.tsx` | Cadangan berupa inisial (tanpa foto contoh), `AvatarGroup` dengan "+n" |
| Akordeon, collapsible | `ui/accordion.tsx`, `ui/collapsible.tsx` | Animasi tinggi dalam `--duration-base`; `variant="card"` |
| Menu konteks | `ui/context_menu.tsx` | Gayanya seperti menu dropdown; tidak pernah menjadi satu-satunya jalan ke suatu aksi |
| Area gulir | `ui/scroll_area.tsx` | `focusable` bila tidak ada isi di dalamnya yang bisa mendapat fokus |
| Panel yang bisa diubah ukurannya | `ui/resizable.tsx` | Dibuat sendiri (tanpa paket tambahan): pemisah jendela WAI-ARIA, penunjuk dan tombol panah, ukuran minimum |
| Kemajuan, cincin | `ui/progress.tsx` | `Progress` dan `CircularProgress`, nada status, langsung terisi saat gerak dikurangi |
| Stepper | `ui/stepper.tsx` | Digerakkan data; "Langkah 2 dari 4", `aria-current="step"`, langkah yang selesai bisa diklik |
| Breadcrumb | `ui/breadcrumb.tsx` | `Breadcrumbs` melipat bagian tengah menjadi menu "…"; ponsel menampilkan dua tempat terakhir |
| Pemisah, peringatan | `ui/separator.tsx`, `ui/alert.tsx` | Pemisah dengan label ("atau"); peringatan dengan ikon status, judul, dan aksi |
| Kotak ikon | `patterns/icon_box.tsx` | Ukuran dan nada di `icon_box_tones.ts`; `categoryTone(index, total)` menerapkan aturan 8 warna (D-503) |
| Eyebrow | `patterns/eyebrow.tsx` | `<p>` sebelum judul; huruf kapital hanya lewat CSS |
| Kartu statistik | `patterns/stat_card.tsx` | `CountUp` menghitung sekali saat terlihat; nilai akhir langsung tampil saat gerak dikurangi dan selalu ada di DOM |
| Grid bento | `patterns/bento_grid.tsx` | `BentoGrid` / `BentoCell` (`1x1`, `2x1`, `1x2`, `2x2`; `card`, `gradient`, `brand`); 4 / 2 / 1 kolom |
| Status simpan otomatis | `patterns/autosave_status.tsx` | Hanya tampilan (`dirty`, `saving`, `saved`, `offline`, `error`); logika simpan otomatis datang bersama UX-06 |
| Tabel data | `data_table/data_table.tsx` | UX-05: bilah alat, filter dan cip, urutan ganda, kolom (tampil, urutan dengan seret atau tombol, lebar, sematkan), kerapatan, tampilan tersimpan, keadaan di URL, pilihan dengan bilah kaca tindakan massal, kartu di ponsel; API di `interaction-patterns.md` "Sudah dibangun (UX-05)" |

### Tooltip, popover, dan kartu arahkan

Tiga lapisan melayang dengan tugas berbeda (D-503). Semuanya berada di elevasi 4, boleh memakai token kaca (`--glass-strong` bila memuat teks), menjaga jarak tabrakan 8 px dari tepi layar, dan berpindah sisi atau bergeser alih-alih terpotong.

| Lapisan | Terbuka saat | Isinya | Di ponsel |
|---|---|---|---|
| **Tooltip** (Radix Tooltip) | Diarahkan atau mendapat fokus keyboard, setelah sekitar 300 ms (`delayDuration` 300; berpindah antartooltip langsung membuka yang berikutnya); tertutup dengan `Esc`, saat fokus lepas, atau saat penunjuk pergi | Hanya petunjuk singkat yang tidak penting: nama tombol ikon, label yang terpotong, pintasan dalam `kbd` ("Simpan `Mod+S`") | Tidak tampil (layar sentuh tidak mengenal arahkan), jadi isinya tidak boleh dibutuhkan |
| **Popover** (Radix Popover) | Pemicunya diklik atau diketuk | Isi interaktif atau lebih panjang: formulir kecil, satu filter, rincian, pilihan warna atau tanggal | Bottom sheet (Vaul) bila isinya lebih lebar dari sekitar 320 px; popover kecil tetap popover |
| **Kartu arahkan** (Radix HoverCard) | Diarahkan, hanya di laptop (`(hover: hover) and (pointer: fine)`), dengan jeda yang sama seperti tooltip | Pratinjau kaya dari data yang ditautkan: orang, sekolah, dokumen | Ketukan membuka pratinjau yang sama sebagai popover atau bottom sheet |

- Tooltip tidak pernah memuat kontrol, tautan, atau satu-satunya salinan informasi. Tombol ikon tetap punya `aria-label` sendiri; tooltip dihubungkan dengan `aria-describedby` (Radix melakukannya) dan mengulang atau melengkapinya.
- Popover memindahkan fokus ke dalam dirinya saat terbuka, tertutup dengan `Esc` atau klik di luar, lalu mengembalikan fokus ke pemicunya; pemicunya membawa `aria-expanded` dan `aria-controls`.
- Kartu arahkan adalah jalan pintas, bukan satu-satunya jalan: pemicunya berupa tautan ke data lengkap, dan pengguna pembaca layar serta keyboard mendapat isi yang sama di sana.
- Gerak: memudar dan membesar dari sisi pemicu dalam `--duration-fast` (tooltip) atau `--duration-base` (popover, kartu arahkan); saat gerak dikurangi, hanya memudar.

### Grafik

| Tempat | Pustaka | Catatan |
|---|---|---|
| Dasbor aplikasi, analisis nilai, ringkasan portal, grafik di konten ajar (aplikasi dan klien ujian) | **Recharts** lewat komponen Chart shadcn, seperti yang dipakai blok studio | Standarnya. Warna hanya dari `--chart-1…5` (dan warna kategori untuk kategori); `ChartTooltip`, `ChartLegend`, atau label langsung selalu ada |
| Grafik berat yang tidak tertangani baik oleh Recharts: peta panas kalender, sankey, gauge, ribuan titik | **Apache ECharts** | Diimpor saat dibutuhkan, hanya di halaman yang memerlukannya, sebagai blok khusus klien; temanya dari token yang sama |
| Grafik di PDF yang dihasilkan | **Plotting bawaan Typst** | Digambar di server oleh alur PDF (D-450); tanpa pustaka grafik peramban |

ApexCharts tidak dipakai lagi (D-503). Setiap grafik punya judul, legenda atau label langsung (tidak pernah hanya warna), ringkasan teks atau tabel data untuk pembaca layar, keadaan kosong dan memuat, serta digambar sekali dengan `--duration-slower` (tanpa animasi gambar saat gerak dikurangi).

### Blok khusus klien

3D (three.js, react-three-fiber, cobe), peta MapLibre, dan grafik kanvas (ECharts) tidak pernah dirender di server (D-503). Di bawah SSR Inertia, masing-masing berada di dalam satu pembungkus bersama `ClientOnly` (`inertia/components/client_only.tsx`, UX-12: `load` berupa impor dinamis, `poster`, `aspectRatio`, `needsWebgl`; blok menerima `reducedMotion`, `active`, dan `onFail`; pemakai pertama: globe di hero beranda, `inertia/components/marketing/hero_globe.tsx`):

1. **Poster lebih dulu.** Server dan tampilan pertama menampilkan poster dengan rasio aspek tetap (`aspect-ratio` pada kotaknya): gambar diam dari adegan, peta, atau grafik, atau skeleton dengan bentuk yang sama. Tidak ada pergeseran tata letak saat blok langsung menggantikannya.
2. **Impor saat mendekati layar.** Setelah hidrasi, potongan kode yang berat diimpor dengan `import()` dinamis hanya saat blok mendekati area tampilan (`IntersectionObserver` dengan margin sekitar satu layar), tidak pernah saat halaman dimuat.
3. **Pemeriksaan kemampuan.** 3D dan peta hanya dimulai bila WebGL tersedia (konteks `webgl2`, atau `webgl`, bisa dibuat); bila tidak, poster tetap tampil dengan catatan singkat bila blok itu membawa informasi.
4. **Gerak dikurangi.** Saat gerak dikurangi (lihat Sakelar pengguna), blok menampilkan bingkai diam: tanpa putaran otomatis, tanpa terbang kamera, tanpa globe beranimasi; pengguna tetap boleh menyeret atau memperbesar dengan sengaja.
5. **Galat.** Error boundary di sekitar blok langsung kembali ke poster; konteks WebGL yang hilang juga begitu.
6. **Biaya saat berjalan.** react-three-fiber memakai `frameloop="demand"` (atau menjeda putarannya) dan hanya merender saat ada perubahan; setiap adegan berhenti merender saat di luar layar atau saat tab tersembunyi; rasio piksel perangkat dibatasi (`dpr={[1, 2]}`).
7. **Bersihkan.** Saat dilepas (unmount), geometri, material, tekstur, renderer, dan instans peta dibuang (dispose) sehingga memori GPU dilepas.
8. **Bundel.** Pustaka-pustaka ini tidak masuk bundel SSR dan potongan utama klien (hanya diimpor di dalam potongan yang dimuat saat dibutuhkan); pembungkus `ClientOnly` adalah satu-satunya tempat yang mengimpornya.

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

Laptop dulu untuk pekerjaan rumit, pengalaman lengkap di ponsel (D-501).

- **Laptop dulu** untuk pekerjaan layar besar: jadwal pelajaran, tabel data, penyunting dokumen dan RPM, perencanaan, analisis, impor, dan konsol dirancang pertama pada 1280–1440 px (multipanel, tabel padat, pintasan, sheet samping) dan harus tetap berjalan pada 1024 px.
- **Ponsel lengkap** untuk hal yang memang dikerjakan di ponsel: Hari Ini, Di Kelas (kehadiran, jurnal, catatan), membaca dokumen, persetujuan, Kabar, notifikasi, dan chatbot dirancang untuk ponsel sama cermatnya dengan untuk laptop.
- Penyunting rumit di ponsel terbuka dalam mode baca dengan suntingan sederhana tetap tersedia dan catatan bahwa penyunting lengkap paling nyaman di laptop, pada URL yang sama. Tidak pernah jalan buntu, tata letak rusak, atau fitur yang diam-diam hilang.
- Area sentuh minimal 44 px.
- Di ponsel, lima menu guru berupa navigasi bawah berbahan kaca. Di laptop, urutan yang sama berupa sidebar.
- Tabel berubah menjadi daftar kartu di bawah 640 px; filter terbuka di bottom sheet; pilihan ganda dimulai dari tombol "Pilih".
- Formulir satu kolom, dan tombol aksi utama menempel di bagian bawah layar.
- Wizard menampilkan satu langkah per layar, dengan "Kembali" dan aksi berikutnya selalu terlihat.
- Dialog dan sheet samping menjadi bottom sheet Vaul; setiap gerakan (geser, tekan lama, seret) punya alternatif tombol.
- Layar Di Kelas harus bisa dipakai dengan satu tangan: baris besar dan bawaan "semua hadir".

## Gaya runtime game

Game (Quiz Battle dan game berikutnya) dimainkan anak-anak di proyektor atau ponsel. Game mendapat **gayanya sendiri**, terpisah dari kerangka aplikasi:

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
