# Research manuscripts and data (risetsigrak at 41f31f9)

The owner's research archive: the `research/` folder of the repository `arumiforge/risetsigrak` at commit `41f31f9` (2026-12-02). It came in the research pack `sigrak-riset.zip`, received on 2026-12-13 (RS-64). Only `research/` was copied; the pack's guide-site code, scripts, migrations, workflows, `docs/` and `_konteks/` summaries were left out. The files are in Indonesian. They are inputs, not current guidance: where they disagree with `docs/final/`, `docs/drafts/` or the decisions, the project docs win. How the pack is adopted: [`research-pack-adoption.md`](../../drafts/research-pack-adoption.md).

## Edited under D-551 and D-550

The research on other platforms is idea research, and SIGRAK keeps no references to competitor products (D-550). So the copy was edited once, on 2026-12-13 (D-551):

- **Names replaced.** Every product that competes directly with SIGRAK (school administration and attendance, teacher journals, counselling apps, school suites, IFP content and game portals, AI lesson and module generators) is named by a neutral label: its kind plus a letter, such as *Platform administrasi sekolah A*, *Aplikasi jurnal guru B*, *Platform game IFP C* or *Penyedia konten IFP D*. The same letter means the same product in every file. General tools teachers use (quiz, activity, simulation, coding, 3D and reading apps, class platforms) keep their names (D-550); links to them that were removed earlier are not restored. No key from labels to real names is kept anywhere. Device and print vendors in the attendance chapter are described without names.
- **Links removed.** Links to competitor and commercial platforms, their app-store pages, social media and vendor listings were removed; in Markdown the link text stays as plain text. Files named after a product were renamed (`platforms/profil-platform-administrasi-a.md`, `profil-aplikasi-jurnal-b.md`, `profil-penyedia-belajar-c.md`, `profil-platform-game-c.md`) and the links to them updated. Three diagram images of the guide site, never part of the pack, became text.
- **Kept.** Official government, academic, journal and legal links, school pages and news about schools, government programmes and portals (Rumah Pendidikan, Ruang GTK, ARKAS, e-Rapor, RDM, Dapodik, SIPLah, Kemendikdasmen and Kemenag sites), and general tools (Excel, Google Sheets, WhatsApp, Word, PDF, Canva).

Nothing else was changed: findings, figures, prices, dates and claim labels are as received.

## Folders

| Folder | Files | What it holds |
|---|---|---|
| `chapters/` | 14 | Research chapters (tahap 0–11, 17): product and buyers, market and competitors, gaps to test, teacher decisions in class, local studies, rules and authority, feature adaptation and pilot, literacy and culture, sports and competitions, flow maps, school attendance systems; plus the research history |
| `catalog/` | 7 | IFP (interactive flat panel) game catalogue: the 83 titles of one IFP game platform, two game analyses, games against curriculum and assessment, the design from game score to learning evidence, the joint IFP activity library, a comparison of seven IFP sources |
| `platforms/` | 5 | Map of the public sites used, and profiles of a school administration platform, a teacher journal app, an online learning provider and its IFP game platform |
| `curriculum/` | 5 | KSP/KOSP and Kurikulum Madrasah 2026, applied KOSP practice in 2026, an index of official KOSP documents, KSP innovations, the proposed KSP/KOM design in SIGRAK |
| `fieldwork/` | 9 | Field instruments: field research guide, note sheet, task observation, interview guides by role (teacher, operator, pengawas, leadership) and by theme. Blank instruments only; no respondent answers |
| `data/` | 3 | `kasus-kosp-2026.json` (38 KOSP practices from public school and ministry reports), `rincian-permainan.json` (83 game profiles), `pustaka-ifp.json` (IFP library, see below) |
| `notes/` | 1 | `V-01-persiapan-mengajar.txt`: the opened lesson-preparation interview, still waiting for an incident |

## Claim labels

Claims in this research carry one of four labels:

- **sumber**: stated by an official document, public data or a provider's page.
- **praktik**: documented school or platform practice, including the product owner's own claims.
- **rancangan**: a proposal by SIGRAK or the researcher, not built or tested yet.
- **perlu validasi**: not proven. These claims are not rules: build them as settings at most, never as fixed behaviour.

## pustaka-ifp.json

About 1 MB, so read it with a script, not whole. It holds:

- `sumber`: the seven IFP sources, keyed `c` to `i`, each with its label only.
- `konsep[]`: 120 activity concepts (`id`, `nama`, `jenis`, `alur`, `ilustrasi`, `bukti`, `alih`).
- `rujukan[]`: 1,447 third-party materials, each with `konsep` (a concept `id`), `nama`, `bentuk`, `mapel`, `jenjang`, `catatan`, and `sumber[]` entries (`id`, `label`, `nama`, `status`) without links. `profil_permainan` points to an `id` in `rincian-permainan.json`.

For example, count the materials per concept:

```sh
python3 -I -c "import json, collections; d = json.load(open('data/pustaka-ifp.json', encoding='utf-8')); print(collections.Counter(r['konsep'] for r in d['rujukan']).most_common(10))"
```

## Use of third-party material (D-550)

Ideas and mechanics from other games, platforms and studies may be used in SIGRAK, but only in SIGRAK's own form: text rewritten in SIGRAK's own words, with new names, art and assets, and no reference to the platform they came from.

## Integrity

`SHA256SUMS` lists the SHA-256 of the 44 files as edited, with paths relative to this folder (this README and `SHA256SUMS` itself are not in it). Check with `sha256sum -c SHA256SUMS` from this folder.
