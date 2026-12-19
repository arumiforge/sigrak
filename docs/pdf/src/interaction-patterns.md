# Pola Interaksi

<p class="source-note">Diterjemahkan dari <code>docs/final/interaction-patterns.md</code> pada 13 Desember 2026. Teks UI berbahasa Indonesia dikutip apa adanya.</p>

- **Status:** final (arahan pemilik D-501, 2026-11-30)
- **Tugas:** RS-34
- **Terakhir diperbarui:** 2026-12-13 (RS-72: sumber palet dan navigasi konsol, D-565, D-569); 2026-11-30 (UX-05: tabel data dibangun, "Sudah dibangun (UX-05)" di bagian Tabel data); 2026-11-30 (UX-04: palet dan pintasan dibangun, D-506); 2026-11-30 (sakelar *Pintasan keyboard*, tooltip dan popover, grafik, D-503)
- **Terkait:** `design-system.md` (tampilan, animasi, token), `docs/fondasi/feedback.md` (tingkat umpan balik), `docs/fondasi/ui.md`, skill `sigrak-ui` dan `sigrak-feedback`

## Tujuan

D-501 menjadikan palet perintah, pintasan keyboard, UI optimistis, simpan otomatis dengan urungkan, tabel data lanjutan, seret dan lepas, serta ubah di tempat sebagai standar di SIGRAK. Dokumen ini menetapkan setiap pola satu kali, agar setiap layar berperilaku sama dan setiap pola dibangun sebagai satu komponen bersama.

Dokumen ini terpisah, bukan bagian dari `design-system.md`, karena isinya kontrak perilaku, bukan tampilan: keadaan, jawaban server, versi data, dan penanganan keyboard yang sama-sama dipakai backend dan frontend, dan setiap bagiannya sesuai dengan satu komponen bersama dalam rencana perombakan (`docs/drafts/ui-overhaul-plan.md`). `design-system.md` tetap menjadi rujukan untuk tampilan dan gerak.

## Pustaka

| Kebutuhan | Pustaka | Keadaan |
|---|---|---|
| Animasi | `motion` (Motion untuk React) | Akan ditambahkan (dipakai 500+ file studio) |
| Palet perintah | `cmdk` | Terpasang (komponen `command` studio, UX-04) |
| Seret dan lepas | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `@dnd-kit/modifiers` | Sudah terpasang (urutan kolom di tabel data, UX-05; dipakai `sortable`, `kanban`, `datatable-drag-and-drop`, `event-calendar`, `gantt-chart` studio) |
| Tabel | `@tanstack/react-table`, `@tanstack/react-virtual` | Sudah terpasang (`inertia/components/data_table/`, UX-05) |
| Sheet dan dialog | Radix (`radix-ui`), `vaul` | Sudah terpasang |
| Toast | `sonner` | Sudah terpasang |
| Grafik | `recharts` lewat komponen Chart shadcn; `echarts` hanya untuk grafik berat, dimuat saat dibutuhkan (lihat Grafik di dokumen sistem desain) | Akan ditambahkan (D-503) |
| Hasil pencarian di palet | TanStack Query (hanya untuk pencarian dan chatbot, D-390) | Terpasang (UX-04) |

Paket baru dikunci versinya secara persis, menunggu satu hari setelah rilis (D-422), dan dicatat di `THIRD_PARTY_NOTICES.md`. Semua paket di atas berlisensi MIT.

## Palet perintah

Dibuka dengan `Mod+K` di mana pun dalam aplikasi dan konsol (dan tombol cari di header pada ponsel). Di admin., grup Cari mencari Sekolah (nama, NPSN), Pengguna, Staf, dan Permintaan bantuan, nanti juga Wilayah dan Usulan perubahan, masing-masing hanya jika staf berhak melihatnya (D-506, D-565). Dibangun di atas `cmdk` dari komponen `command` studio, tampil pada elevasi 5 dengan latar kaca; di ponsel berupa sheet Vaul setinggi layar.

| Kelompok | Yang ditemukan | Sumber |
|---|---|---|
| Pergi ke | Setiap halaman yang boleh dibuka peran tersebut (menu, pengaturan, halaman portal); di admin. juga "Semua layanan" | Konfigurasi navigasi (`inertia/lib/navigation.ts`), disaring menurut peran |
| Buat | Aksi membuat: Buat RPM, Buat LKPD, Tambah murid, Tambah acara, … | Daftar aksi, disaring menurut izin dan paket (D-500) |
| Cari | Murid, kelas, dokumen, staf, Kabar, entri kalender | Endpoint pencarian di server, dibatasi tenant dan izin; jeda 150 ms |
| Terakhir dibuka | 8 data dan halaman terakhir yang dibuka pengguna ini, lewat palet atau navigasi biasa (D-506) | Disimpan per pengguna di server (`recent_items`, per sekolah di app.); pengguna dapat menghapusnya |
| Bantuan | Minta bantuan dan Pintasan keyboard; artikel Panduan dan "Tanya asisten" (meneruskan pertanyaan ke chatbot, D-393) bergabung setelah fiturnya ada (D-506) | Indeks bantuan |
| Pengaturan (admin.) | Pengaturan menurut label, kunci, sinonim, atau grup: "masa uji coba" membuka pengaturan itu di editor, kolomnya disorot, dalam konteks yang sedang aktif; barisnya menampilkan grup dan asal nilainya ("Ikut Nasional") (D-565) | Registri konfigurasi, disaring menurut wewenang dan cakupan staf |
| Tindakan (admin.) | Tindakan yang dimiliki staf: Matikan fitur…, Ganti konteks…, Buat paket pengaturan, Buka Persetujuan (D-565) | Daftar aksi, disaring menurut wewenang dan cakupan |
| Perintah halaman | Aksi halaman yang sedang dibuka (Ekspor, Pilih semua, Ubah tampilan) | Didaftarkan halaman selama terbuka |

- Hasil hanya menampilkan yang sudah boleh dilihat pengguna; pemeriksaannya di server, tidak pernah di klien. Pengaturan atau tindakan di luar wewenang staf tidak pernah muncul.
- Tindakan tidak pernah langsung menerapkan perubahan dari palet: tindakan membuka Ringkasan perubahan yang sama seperti di halamannya (D-560).
- Pencocokan bersifat luwes: sinonim bahasa Indonesia dan istilah lama menemukan nama baru ("absensi" menemukan Kehadiran, "modul ajar" menemukan RPM), tanpa menampilkan kata terlarang sebagai hasil.
- Setiap hasil menampilkan kotak ikon, kelompok, dan pintasannya (bila ada). Enter membuka; `Mod+Enter` membuka di sheet samping bila tujuannya mendukung.
- Kueri kosong menampilkan Terakhir dibuka dan perintah halaman; bila tidak ada hasil, tampil "Tidak ada hasil untuk …" dan tautan untuk mencari di Panduan.

## Navigasi konsol (admin.)

Konsol staf menambah empat cara untuk menemukan halaman dan mengetahui posisi Anda (D-565, D-569, `docs/drafts/admin-panel.md` §2, §3, §5):

- **"Semua layanan":** tombol di bagian atas sidebar dan perintah di palet. Tombol ini membuka panel lebar (desktop) atau sheet setinggi layar (ponsel). Kolom pencarian langsung aktif, lalu tampil setiap layanan yang boleh dibuka staf, dikelompokkan per kolom grup, masing-masing dengan kotak ikon, nama, dan deskripsi satu baris. Pencarian juga mencocokkan kata kunci palet. `Esc` menutupnya.
- **Favorit:** bintang di setiap layanan dalam "Semua layanan" ("Sematkan ke favorit" / "Lepas dari favorit"). Layanan yang disematkan tampil di bawah "Favorit" di sidebar, sesuai urutan yang diseret orang itu; dengan keyboard, pakai "Naikkan" dan "Turunkan" di menu item. Disimpan per orang di `user_settings` (D-569). Bila kosong: "Sematkan layanan yang sering Anda buka dari Semua layanan."
- **Breadcrumb:** grup › layanan › data › tab di bawah bilah atas; di ponsel hanya tautan induk ("‹ Sakelar fitur").
- **Pemilih konteks:** di bilah atas, selalu menampilkan konteks aktif (tingkat nasional, sebuah wilayah, atau sebuah sekolah) dengan ikon, penanda warna, dan nama lengkap (lihat `design-system.md`, bagian Warna kategori). Setiap halaman mengikutinya; halaman tanpa level menampilkan "Sama untuk semua konteks". Konteks menjadi bagian URL (`?konteks=wilayah-3319`, `?konteks=sekolah-…`), sehingga tautan dan tombol kembali tetap membawanya, dan konteks terakhir diingat per orang (D-569). Mengganti konteks saat ada perubahan yang belum disimpan akan meminta konfirmasi dulu.

## Pintasan keyboard

`Mod` berarti `Ctrl` di Windows, Linux, dan ChromeOS, serta `⌘` di macOS dan iPadOS; petunjuknya menampilkan tombol yang tepat lewat komponen `kbd`.

| Pintasan | Aksi | Tempat |
|---|---|---|
| `Mod+K` | Palet perintah | Di mana pun |
| `?` | Lembar pintasan untuk halaman ini | Di mana pun |
| `G` lalu `H` / `D` / `B` / `A` / `K` | Hari Ini / Di Kelas / Buat / Asesmen / Kelas Saya (urutan untuk portal dan konsol tercantum di lembar pintasan). Sampai menu itu ada (R5), `G` lalu satu huruf membuka menu yang sudah ada sesuai peran atau hak akses; H, D, B, A, K tetap dipesan di app. (D-506, hurufnya di `inertia/lib/nav_shortcuts.ts`) | Di mana pun |
| `/` | Fokus ke kolom cari atau filter halaman | Halaman dengan daftar |
| `C` | Aksi membuat utama halaman | Halaman yang punya |
| `Mod+S` | Simpan sekarang (formulir dengan simpan otomatis langsung menyimpan; mencegah dialog simpan peramban) | Formulir dan penyunting |
| `Mod+Enter` | Kirim formulir atau pesan chat | Formulir, chat |
| `Mod+Z` / `Mod+Shift+Z` | Urungkan / ulangi di penyunting; di luar kolom teks, `Mod+Z` menjalankan "Urungkan" yang sedang tampil | Penyunting, setelah aksi yang bisa diurungkan |
| `Esc` | Menutup lapisan teratas (menu, sheet, dialog, palet) atau membatalkan suntingan | Di mana pun |
| `J` / `K` atau `↓` / `↑` | Memindahkan fokus baris | Tabel data, daftar |
| `X` | Memilih atau batal memilih baris yang difokus; `Shift+X` atau Shift+klik memilih rentang | Tabel data |
| `Mod+A` | Memilih semua baris di halaman (saat tabel difokus) | Tabel data |
| `Enter` / `F2` | Membuka baris / menyunting sel yang difokus | Tabel data |
| `Delete` | Mengarsipkan atau menghapus baris terpilih (dengan urungkan, atau dialog tingkat 4 bila tidak bisa diurungkan) | Tabel data, kanban |

Aturan:

- Pintasan satu tombol tidak pernah aktif saat fokus ada di kolom teks, `contenteditable`, atau selama komposisi IME.
- **Sakelar *Pintasan keyboard*** di Akun > Tampilan (aktif secara bawaan, D-503) mematikan semua pintasan satu tombol (WCAG 2.1.4); pintasan `Mod` dan `Esc` tetap berfungsi. Baris sakelar ini menampilkan daftar lengkap pintasan, yaitu lembar yang sama dengan yang dibuka `?` di mana saja; saat sakelar mati, lembar itu tetap bisa dibuka dari menu bantuan dan palet perintah ("Pintasan keyboard") (lihat Sakelar pengguna di dokumen sistem desain).
- Jangan pernah memakai tombol yang dibutuhkan peramban, sistem operasi, atau pembaca layar (`Mod+T/W/N/L/R/D/F/P`, `Alt+huruf`, `F6`, `Tab`). `Mod+P` tetap untuk mencetak lewat peramban.
- Setiap pintasan punya kontrol terlihat yang melakukan hal yang sama; tooltip menyebut pintasannya sebagai `kbd`, tetapi tooltip tidak pernah menjadi satu-satunya tempat pintasan itu dicantumkan (lihat aturan tooltip di dokumen sistem desain).
- Pintasan dideklarasikan dalam satu daftar (`inertia/lib/shortcuts.ts`, dibangun bersama palet), yang juga mengisi lembar `?` dan memeriksa bentrok selama pengembangan.

## Pembaruan optimistis

Dengan kunjungan optimistis Inertia (`optimistic` pada kunjungan `router`; helper SIGRAK `postWithUndo` di `inertia/components/patterns/undo.ts`), halaman langsung menampilkan hasilnya dan server mengonfirmasi sesudahnya.

**Boleh** bila jawaban server bisa ditebak dan perubahannya bisa dibalik: sakelar, tanda kehadiran, perubahan status, ganti nama dan suntingan isian sederhana, urutan ulang dan pindah, arsip dan pulihkan, tandai sudah dibaca, tambah ke atau keluarkan dari daftar, hasil seret dan lepas.

**Tidak boleh** (tunggu server, tampilkan kemajuan): apa pun yang tidak bisa dibalik atau merusak (hapus permanen, menerbitkan hasil, mengirim ke orang tua atau semua staf), pembayaran dan perubahan paket, pembuatan dengan AI, apa pun yang berdampak di luar SIGRAK (email, WhatsApp, ekspor), aksi yang hasilnya dihitung server (nilai, peringkat, pemeriksaan bentrok antarsekolah), serta masuk dan pengaturan keamanan.

**Pembatalan otomatis:** bila server menolak, Inertia mengembalikan props sebelumnya; butir tersebut menampilkan alasannya dan "Coba lagi" di tempat, atau toast bila butirnya tidak terlihat (pemetaan umpan balik di `docs/fondasi/feedback.md`). Isian pengguna tetap disimpan.

**Urutan:** penulisan ke data yang sama berjalan satu per satu sesuai urutan; suntingan yang lebih baru pada isian yang sama menggantikan yang masih antre.

**Bentrok:** setiap data yang bisa disunting lebih dari satu orang membawa versi (`updated_at` atau nomor versi) yang dikirim kembali oleh klien. Bila tidak cocok, server menjawab 409 dengan data terkini; klien memuat ulang data itu saja (partial reload) dan menampilkan banner di atasnya: "Data ini baru saja diubah oleh {nama}." dengan "Lihat perubahan". Isian tunggal yang hanya dimiliki satu orang boleh memakai "penulisan terakhir yang berlaku".

## Simpan otomatis, draf, dan urungkan

**Tempat:** penyunting dan formulir panjang (bagian RPM dan LKPD, butir Bank Soal, jurnal, catatan, surat, formulir pengaturan yang panjang, wizard). Formulir pendek dan pengaturan berisiko tinggi (keamanan, peran, pembayaran, paket) tetap memakai tombol simpan.

- **Kapan:** 1 detik setelah perubahan terakhir, saat fokus pindah, saat `Mod+S`, saat tab disembunyikan, dan sebelum kunjungan Inertia meninggalkan halaman.
- **Ke mana:** draf di server (keadaan draf pada data itu atau baris draf, menurut fiturnya) plus salinan lokal di perangkat (IndexedDB, per pengguna dan per data) agar tidak ada yang hilang saat luring. Isian sensitif (kata sandi, NIK, KK) tidak pernah masuk salinan lokal (`web-baseline.md` §10).
- **Validasi:** draf tetap tersimpan walau belum lengkap; validasi penuh berjalan saat "Kirim", "Sahkan", atau "Terbitkan".
- **Status** di header penyunting, tingkat 0 dengan `aria-live="polite"`: "Menyimpan…", "Tersimpan 07.30", "Belum tersimpan — koneksi terputus. Perubahan tersimpan di perangkat ini." Tidak pernah toast untuk setiap simpanan.
- **Pemulihan:** membuka data yang salinan lokalnya lebih baru daripada draf server menawarkan "Pulihkan perubahan dari perangkat ini?" dengan kedua pilihan.
- **Urungkan:** di dalam penyunting, `Mod+Z` dan `Mod+Shift+Z` menelusuri riwayat di memori selama sesi; antarsesi, Riwayat menampilkan versi tersimpan dengan pembanding dan pemulihan. Untuk aksi (arsip, pindah, perubahan massal): toast tingkat 2 dengan "Urungkan" (minimal 10 detik), `Mod+Z` selama toast itu tampil, lalu Riwayat atau Sampah sesudahnya. Server menjaga aksi semacam ini tetap bisa diurungkan (hapus lunak atau penerapan tertunda).

## Tabel data

Satu komponen bersama, `DataTable` di `inertia/components/data_table/` (TanStack Table + Virtual; menggantikan `inertia/components/patterns/data_table.tsx` di UX-05), dimulai dari blok `datatable-*` studio.

| Fitur | Perilaku |
|---|---|
| Sumber data | Di klien sampai sekitar 5.000 baris; di atas itu halaman, pengurutan, dan filter di server lewat partial reload Inertia. Keadaan tabel (filter, urutan, halaman, tampilan) ada di query URL, sehingga tautan menghasilkan tampilan yang sama |
| Cari dan filter | Kolom cari (`/` memfokuskannya) dan filter kolom menurut jenisnya: teks, pilihan tunggal dan ganda, rentang tanggal, rentang angka, ya/tidak. Filter aktif tampil sebagai chip yang bisa dihapus, dengan "Hapus semua filter" |
| Pengurutan | Klik header untuk mengurutkan; Shift+klik menambah urutan kedua; `aria-sort` pada header |
| Pilihan ganda | Kolom kotak centang, rentang dengan Shift, "Pilih semua di halaman ini", lalu "Pilih semua 1.234 murid" untuk setiap baris yang cocok. Jumlah pilihan diumumkan |
| Aksi massal | Bilah kaca (elevasi 3) di bawah dengan jumlah dan aksi; aksi yang bisa dibalik berjalan optimistis dengan satu toast urungkan; yang tidak bisa dibalik membuka dialog tingkat 4 yang menyebut jumlahnya |
| Tampilan tersimpan | Per pengguna dan tabel: nama, filter, urutan, kolom, susunan, kerapatan; satu tampilan bawaan; disimpan di server (tabel `table_views`, ditambahkan oleh tugas tabel). Tampilan bawaan per tabel ("Semua", "Perlu tindak lanjut") |
| Kolom | Tampilkan atau sembunyikan, susun ulang dengan seret (dnd-kit) atau "Geser ke kiri/kanan", ubah lebar, sematkan kolom pertama; disimpan di tampilan |
| Kerapatan | Lapang, Sedang, Rapat (tinggi baris 56 / 44 / 36 px); Rapat hanya dengan mouse atau trackpad, layar sentuh tetap 44 px |
| Ekspor | "Ekspor" mengirim filter dan kolom yang terlihat ke pekerjaan ekspor di `worker-exports` (Excel atau CSV dengan judul kolom bahasa Indonesia, D-150; PDF dengan Typst, D-450) dan diakhiri dengan toast dan entri Kabar; tidak pernah pustaka spreadsheet di klien |
| Aksi baris | Menu di ujung baris dan menu konteks (klik kanan); ubah di tempat per kolom (lihat di bawah) |
| Rincian dan pengelompokan | Baris bisa dibuka menjadi rincian (animasi tata letak) dan dikelompokkan menurut kolom beserta jumlahnya, dari blok `datatable-expansion` dan `datatable-grouping` studio |
| Keadaan | Baris skeleton saat memuat, keadaan kosong yang menjelaskan langkah berikutnya, "Tidak ada yang cocok dengan filter ini" dengan "Hapus filter", galat dengan coba lagi |
| Ponsel | Daftar kartu di bawah 640 px (seperti sekarang), filter dan pilihan tampilan di bottom sheet, pilihan ganda dari tombol "Pilih" |
| Kinerja | Baris divirtualisasi di atas 60; pengurutan dan filter 5.000 baris tetap dalam target INP di laptop rujukan |
| Aksesibilitas | `<table>` sungguhan dengan header; `role="grid"` hanya setelah perpindahan sel demi sel dengan keyboard tersedia; `aria-rowcount` dan `aria-rowindex` bersama virtualisasi |

**Sudah dibangun (UX-05).** `DataTable` tetap menerima `rows`, `columns`, `getRowId`, dan `caption`; kolom bisa menambahkan `value` (urutan, pencarian, filter), `filter` (`text`, `select`, `multi`, `date`, `number`, `boolean`, dengan `options`), `filterValue` (beberapa nilai, misalnya peran), `hidden`, `hideable`, dan `size`. `id` (kunci tabel, `console_staff`) menyalakan bilah alat, keadaan di URL, dan tampilan tersimpan; `builtInViews` menambah tampilan sesudah "Semua"; `bulkActions` menambah kolom pilih dan bilah kaca (`optimistic: 'hide'` dengan `undo`, atau `confirm` untuk dialog tingkat 4; `run` mengembalikan promise, `postAsPromise` membungkus POST Inertia); `rowMenu` menambah menu baris dan menu klik kanan; `renderExpanded` menambah baris yang bisa dibuka; `loading` dan `error` menampilkan kerangka dan keadaan coba lagi. Kunci URL: `cari`, `urut` (`nama,-status`), `filter` (JSON), `kolom` (kolom yang tampil sesuai urutan, hanya bila berubah), `kerapatan` (`lapang`, `sedang`, `rapat`), dan `tampilan`, dengan `urlPrefix` bila dua tabel ada di satu halaman. Tampilan tersimpan ada di `table_views` (per orang dan tabel, per sekolah di app., keamanan tingkat baris seperti `recent_items`) lewat `GET/POST /tampilan-tabel`, `POST /tampilan-tabel/{id}`, dan `POST /tampilan-tabel/{id}/hapus`. Tombol baris (`J`/`K`, panah, `X`, `Shift+X`, `Mod+A`, `Enter`, `Delete`, `Esc` membatalkan pilihan) bekerja saat sebuah baris terfokus dan tercantum di lembar `?` selama ada tabel di halaman. Belum dibangun: penomoran halaman di server untuk tabel di atas sekitar 5.000 baris (halaman yang sudah berhalaman tetap memakai filter dan halamannya sendiri), pengelompokan, penyuntingan sel di tempat (belum ada halaman yang memerlukannya), dan "Ekspor" (tersembunyi sampai alur kerja ekspor ada).

## Seret dan lepas

`@dnd-kit` (pustaka yang dipakai file `sortable`, `kanban`, `datatable-drag-and-drop`, `event-calendar`, dan `gantt-chart` studio). Melepas berkas ke area unggah memakai event lepas bawaan peramban.

**Penggunaan:** penyunting jadwal pelajaran (jam pelajaran antarslot), papan kanban (Pusat Tindak Lanjut, permintaan bantuan, perencanaan), urutan ulang (bagian RPM, soal dalam satu set, butir menu, kolom tabel), entri kalender antarhari.

- **Keyboard:** sensor keyboard: `Space` mengangkat, panah memindahkan, `Space` melepas, `Esc` membatalkan; pengumuman dan petunjuk berbahasa Indonesia lewat `announcements` dan `screenReaderInstructions` dnd-kit.
- **Cara tanpa menyeret** (WCAG 2.5.7): setiap butir yang bisa diseret juga punya "Pindahkan ke…" di menunya, dan daftar punya tombol naik dan turun.
- **Sentuh:** tekan 200 ms dengan toleransi 5 px sebelum seretan dimulai, agar gulir tetap berjalan; gulir otomatis di dekat tepi.
- **Tampilan:** lapisan seretan pada elevasi 4 dengan sedikit miring, target lepas disorot dengan tepi dan teks ("Lepas di sini"), bukan hanya warna; spring `snappy` saat dilepas.
- **Aturan:** pelepasan yang tidak sah (bentrok di jadwal) kembali ke tempat semula dan menyebut alasannya di dekat target; pelepasan yang sah bersifat optimistis dengan toast urungkan; bentrok data mengikuti Pembaruan optimistis.
- **Gerak dikurangi:** tanpa animasi melayang kembali atau miring; butir langsung tampil di tempat barunya.

## Ubah di tempat

Untuk nilai tunggal yang sederhana: nama, judul, angka, tanggal, pilihan status, catatan pendek. Teks yang lebih panjang atau isian yang perlu konteks membuka sheet samping.

- Nilai yang bisa diubah menampilkan ikon pensil dan tooltip "Ubah" saat diarahkan dan difokus; di layar sentuh, ketukan membuka suntingan. Hanya isian yang boleh diubah pengguna yang menampilkannya.
- `Enter`, `F2`, atau klik memulai suntingan; `Enter` menyimpan, `Esc` membatalkan, `Tab` menyimpan dan pindah ke isian berikutnya, pindah fokus menyimpan.
- Validasi langsung tampil di bawah isian; penyimpanan bersifat optimistis dengan status tingkat 0 "Tersimpan"; penolakan dikembalikan dengan alasannya di tempat.

## Sheet, dialog, dan halaman

| Penggunaan | Laptop | Ponsel |
|---|---|---|
| Konfirmasi aksi yang tidak bisa dibalik (tingkat 4) | Dialog di tengah | Bottom sheet (`feedback.md`) |
| Tugas singkat yang menghalangi (satu sampai tiga isian, satu pilihan) | Dialog di tengah | Bottom sheet |
| Rincian atau suntingan cepat sambil daftar tetap terlihat | Sheet samping di kanan, 420–640 px, bisa diubah lebarnya | Bottom sheet setinggi layar |
| Filter dan pengaturan tampilan | Langsung di atas tabel; popover untuk satu filter | Bottom sheet |
| Pemilih, menu kecil, pratinjau saat diarahkan | Popover, dropdown, kartu arahkan (lihat aturannya di dokumen sistem desain) | Bottom sheet (untuk popover yang lebih lebar dari sekitar 320 px) atau pemilih layar penuh; kartu arahkan terbuka saat diketuk |
| Formulir panjang, alur bertahap, penyunting, apa pun yang berakhir dengan hasil | Halaman penuh dengan URL sendiri | Halaman penuh |
| Palet perintah | Dialog di sepertiga atas | Sheet setinggi layar |

- Sheet yang menampilkan satu data punya URL (`?murid=123`), sehingga tombol Kembali menutupnya dan tautannya bisa dibagikan.
- Paling banyak satu sheet dan satu dialog terbuka sekaligus; dialog boleh terbuka di atas sheet, tidak sebaliknya.
- Fokus pindah ke dalam lapisan dan kembali ke pemicunya saat ditutup; `Esc` menutup lapisan teratas.

## Toast dan umpan balik

Toast dan umpan balik lainnya mengikuti `docs/fondasi/feedback.md` dan skill `sigrak-feedback`: satu komponen per kejadian, toast urungkan ("Urungkan") untuk aksi yang bisa dibalik, galat di tempat dengan ringkasan untuk formulir, dialog hanya untuk aksi yang tidak bisa dibalik, banner untuk keadaan halaman, halaman hasil di akhir alur panjang. Pemetaan untuk perubahan optimistis, simpan otomatis, bentrok, dan urungkan ada di bagiannya, "SIGRAK: optimistic changes, autosave and undo".
