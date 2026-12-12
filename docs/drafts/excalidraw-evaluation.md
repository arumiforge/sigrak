# Excalidraw evaluation (RS-64)

Should SIGRAK add [Excalidraw](https://github.com/excalidraw/excalidraw) (`@excalidraw/excalidraw`), where and how? One reader checked primary sources (npm registry, the 0.18.1 tarball, the changelog, the SDK docs) and SIGRAK's docs and config; one verifier re-checked every claim. Checked 2026-12-13.

## Recommendation

**Adopt later, with conditions; not now.**

- Phase R keeps the feature freeze (D-406). Drawing belongs to the R5 Game kelas slice (`ifp-classroom.md` §9 step 1) at the earliest.
- The only decided drawing feature is the IFP *papan kosong* helper (blank board with grid and lined backgrounds, `ifp-classroom.md` §3.2, Sigrak Guru per D-175). For that, a small board built by SIGRAK on [perfect-freehand](https://github.com/steveruizok/perfect-freehand) (MIT, the stroke library Excalidraw itself uses) fits the IFP rules better: 80 px touch targets, 2–4 team zones, no long-press or right-click, a few KB, older Android WebViews on the Kemendikdasmen unit (D-179).
- Excalidraw is the right candidate for a **Peta konsep** board (ideas joined by labelled arrows) in the class *Merefleksi* step and on the teacher's laptop. Anchors: `ifp-classroom.md` §2 use 5 ("mood/reflection board, mind map"), §1.1 (the mind-mapping board of an IFP content provider) and the research concept *peta-ide* ("Rangkai Ide dalam Peta Konsep"). It is not a decided feature, so the owner decides first (CONTEXT: do not invent features).
- Excalidraw's next release breaks the 0.18 API (`exportScene`, `onExcalidrawAPI`, history and rough.js split out) and adds sticky notes and flowchart navigation, which suit *peta-ide*. Wait for its first patch release (x.1) per D-412.
- Do not use it for LKPD blocks (the renderer draws them from data, D-030, `lkpd-exploration.md` C6), photo annotation, org charts or floor plans. Teacher diagrams on a laptop already have a no-build path: "Buka di Canva".

## Facts

| Item | Finding |
|---|---|
| Licence | MIT, no key or watermark (Excalidraw+ is a separate hosted product) |
| Version | Stable 0.18.1 (2026-04-20, a Mermaid XSS fix); `next` prereleases almost daily (latest 2026-12-12); still 0.x |
| React | Peer range `^17.0.2 \|\| ^18.2.0 \|\| ^19.0.0`: fits SIGRAK's React 19 |
| Build | ESM only, CSS imported separately, client-only (no SSR; SIGRAK's app has none, D-389) |
| Size | About 330 KB gzip JS+CSS for the editor, plus a locale chunk and fonts (Excalifont 84 KB, Virgil 60 KB, Nunito 72 KB …; Xiaolai CJK 13 MB); the package is 46.8 MB unpacked |
| Dependencies | `@excalidraw/mermaid-to-excalidraw` pulls in `mermaid` ^11 (d3, cytoscape, elkjs, katex, dompurify) even when text-to-diagram is hidden; Vite will likely emit a lazy Mermaid chunk, and `pnpm audit --prod` covers it |
| Fonts | Self-hosted by copying `dist/prod/fonts` and setting `window.EXCALIDRAW_ASSET_PATH`; the bundle **always** appends an esm.sh fallback URL, so any missing font file (for example Xiaolai, if dropped) causes a CSP-blocked request |
| CSP (`config/shield.ts`) | `font-src 'self'`, `worker-src 'self'`, no `wasm-unsafe-eval`. The WASM font-subset worker runs only for SVG export with inlined fonts; PNG export or `skipInliningFonts` avoids it. Typst previews in the browser (D-450) will need `wasm-unsafe-eval` anyway |
| Third-party hosts | Only optional features (embeddables, public library site, Mermaid docs, esm.sh fallback); all can be switched off |
| Indonesian | `id-ID` locale about 91 % translated; the rest falls back to English; not checked against EYD V (D-471) |
| Export | `exportToBlob`, `exportToSvg`, `exportToCanvas`, `exportToClipboard`, in the browser only |
| PDF | PNG into Typst is safe; SVG needs a spike (Typst resolves text with its own fonts and does not support `@font-face`) |
| Collaboration | Not in the package: `excalidraw-room` is a Socket.IO relay with keys in the URL fragment; persistence needs a backend |
| Touch and pen | Pen mode with palm rejection; whether it copes with 2–4 hands at once and with the IFP's WebView is a spike question |
| Alternatives | tldraw: production licence key, editor stops without it, price not public: **reject**. Konva: base for IFP manipulatives. Fabric.js: photo annotation, if ever approved. Paper, whiteboard, sticky notes stay the no-device path in run sheets |

## Use cases

| Use case | Anchor in SIGRAK | Fit |
|---|---|---|
| Peta konsep board in *Merefleksi* (class) and on the teacher's laptop | `ifp-classroom.md` §2 use 5, §1.1; research *peta-ide* | Strong on the laptop, medium on the IFP; needs an owner decision |
| *Papan kosong* helper on the IFP | `ifp-classroom.md` §3.2, D-175 | Medium for Excalidraw (small toolbar, no team zones); own board preferred |
| Photo annotation of class work | D-532, D-347, D-484 | Weak: personal data; Fabric.js fits better |
| LKPD blocks | D-030, `lkpd-exploration.md` C6 | None: breaks "the renderer draws, AI fills" |
| Org chart, floor plan, seating | none | None: not a documented feature |
| Sketches in RPM | none (the research's "sketsa alat peraga" is interview evidence, not a request) | None |

## Integration sketch (if approved)

1. **Loading.** Pin exactly; one adapter module (`inertia/components/papan/`) for load, save, export and tools, so the API break touches one file. `React.lazy` inside the shared ClientOnly wrapper; CSS imported in the lazy module; keep Excalidraw's dist out of the React Compiler step.
2. **Assets and CSP.** A build step copies the fonts to `public/assets/excalidraw/<version>/fonts/` (immutable cache, `docs/fondasi/assets.md`), Xiaolai included or the CJK case handled; `EXCALIDRAW_ASSET_PATH` set before the import. Export PNG (or SVG with `skipInliningFonts`), so no `wasm-unsafe-eval` for Excalidraw. Switch off embeddables (`validateEmbeddable={false}`), the library browser, Mermaid/text-to-diagram, collaboration and the file menu; SIGRAK's own *Simpan* and *Ekspor* buttons. `langCode="id-ID"`, theme from SIGRAK.
3. **Data.** Table `drawings` (tenant `school_id` under RLS with `SET LOCAL`, D-398, D-429; `created_by`, `context_type` + `context_id` such as a meeting; `scene jsonb` with a whitelisted `appState`; `scene_version` for optimistic locking; `library_version`; `preview_file_id`). Size limit (1–2 MB), shape validated on the server, `restore()` on load. Images never as data URLs in `jsonb`: through the safe-upload pipeline into IDCloudHost (D-484), mapped in `drawing_files`.
4. **Export.** On save the browser makes a 2× PNG, uploads it as the preview; `worker-exports` puts it into Typst PDFs with an Indonesian caption and alt text (D-450).
5. **IFP and privacy.** In a present-only session (D-173) the board keeps nothing on the panel; the paired phone can send "Simpan ke pertemuan hari ini". No pupil names, roster or photos on the board, no AI. Whether helpers ship in the offline weekly bundle (Game kelas, D-181) is undecided: the board itself is Sigrak Guru (D-175).
6. **Collaboration.** None. If ever needed: SIGRAK's own Transmit channel with `reconcileElements`, never `excalidraw-room`, Firebase or share links (D-010).
7. **Checks.** Japa tests for tenancy, ownership, size limit and the file pipeline; a spike on the real IFP unit (WebView version, pen and fingers, two hands, toolbar size, 4K); 360 and 1280 px; light and dark; reduced motion; zero CSP violations; complete and EYD-checked Indonesian strings (fixes sent upstream).

## Owner questions

Asked in Indonesian with the recommended option first (`sigrak-interview`):

1. **Papan kosong di alat bantu kelas IFP (D-175):** (a) *Rekomendasi:* papan coret sederhana buatan SIGRAK — tombol besar, bisa dibagi 2–4 zona tim, latar kisi dan bergaris, ringan; (b) Excalidraw penuh walau lebih berat dan tombolnya kecil di IFP; (c) keduanya: papan sederhana di IFP, Excalidraw untuk guru di laptop.
2. **Fitur baru Peta konsep** (menulis gagasan lalu menghubungkannya dengan panah berlabel): (a) *Rekomendasi:* ya, dibangun di R5 bersama atau sesudah inti Game kelas, dipakai di langkah Merefleksi di kelas (IFP) dan di laptop guru; (b) ya, segera setelah pembekuan fitur selesai; (c) tidak, cukup kertas, papan tulis, dan catatan tempel.
3. **Apakah gambar di papan disimpan?** (a) *Rekomendasi:* di IFP tidak disimpan; guru bisa menekan "Simpan ke pertemuan hari ini" dari ponselnya; (b) selalu tersimpan otomatis; (c) tidak pernah disimpan.
4. **Bolehkah guru menempelkan foto ke papan?** (a) *Rekomendasi:* belum boleh — hanya coretan, bentuk, dan tulisan, agar tidak ada data pribadi murid; (b) boleh, disimpan di IDCloudHost dengan aturan unggah aman dan masa simpan yang jelas.
5. **Perlukah hasil papan masuk ke PDF?** (a) *Rekomendasi:* ya, sebagai gambar PNG di lampiran jurnal pertemuan, dengan keterangan berbahasa Indonesia; (b) cukup diunduh sebagai gambar; (c) tidak perlu.
6. **Paket untuk Peta konsep:** (a) *Rekomendasi:* Sigrak Guru, seperti alat bantu kelas lain (D-175); (b) add-on Game kelas. Terpisah: apakah alat bantu kelas ikut paket luring mingguan (D-181)?
7. **Kapan Excalidraw dipasang kalau disetujui?** (a) *Rekomendasi:* tunggu rilis stabil berikutnya setelah perbaikan pertamanya (x.1, D-412), lalu uji di unit IFP Kemendikdasmen di sekolah percontohan; (b) pakai 0.18.1 sekarang dan pindahkan kode saat versi baru keluar.
8. **Terjemahan Indonesia bawaan baru sekitar 91 %:** (a) *Rekomendasi:* tim SIGRAK melengkapi dan merapikan sesuai EYD V, lalu mengirim perbaikannya ke proyek Excalidraw; (b) sembunyikan menu yang belum diterjemahkan.
9. **Menggambar bersama secara langsung?** (a) *Rekomendasi:* tidak; satu papan dipegang satu guru; (b) nanti, lewat server SIGRAK sendiri tanpa tautan publik.
