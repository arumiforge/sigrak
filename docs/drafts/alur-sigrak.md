# Alur SIGRAK — positioning and adoption plan

- **Status:** draft (RS-49), decisions accepted 2026-12-08 (D-526…D-535)
- **Sources:** [`Blueprint_Arsitektur_Operating_Framework_Guru.md`](../sources/Blueprint_Arsitektur_Operating_Framework_Guru.md) (owner's blueprint), [`Konteks_SIGRAK_untuk_Agen.md`](../sources/Konteks_SIGRAK_untuk_Agen.md) (research digest from `arumiforge/risetsigrak` at `41f31f9`)
- **Wording rule (D-526):** this file and every file it leads to describe SIGRAK without programming terms or software metaphors. Only the blueprint source uses them.

## 1. The new position in one screen

| Item | Before | Now |
|---|---|---|
| Category | AI-assisted platform for teaching content, joined with teacher administration | **Kerangka kerja sekolah**: "Kerangka kerja guru dan sekolah: satu alur dari rencana, kelas, asesmen, sampai supervisi." (D-526) |
| Tagline | "Kerja guru, lebih sigrak." | "Alur kerja guru, dari kelas sampai laporan." (D-527) |
| Promise | "Bahan ajar siap pakai dan administrasi beres, tanpa menulis prompt." | "Administrasi lahir dari mengajar, bukan dari formulir." (D-527) |
| AI content | One of two pillars | The tool of the Perencanaan stage (D-527); D-024 rules stay |
| Flow name | — | **Alur SIGRAK**: Perencanaan · Pembelajaran di Kelas · Asesmen · Refleksi & Tindak Lanjut (D-528) |
| Teacher menu | Hari Ini · Di Kelas · Buat · Asesmen · Kelas Saya | Rencana · Di Kelas · Asesmen · Refleksi · Kelas Saya; Hari Ini is the home page (D-529) |
| Policy stance | D-352 "Berpijak pada kebijakan, leluasa berinovasi" | Unchanged; SIGRAK is the working layer on top of the national curriculum |

Why: the research found that competitors are strong in single modules (free journals, free lesson generators) and that no one carries one piece of work across roles. The measures of the Kudus pilot (re-entry, tool switches, active time across roles) measure a flow, not a generator.

## 2. What the blueprint adds, and what SIGRAK already had

| Blueprint idea | Already in SIGRAK | What changes |
|---|---|---|
| Working layer, not policy layer | D-352, D-353 | Named in the category (D-526) |
| Local adaptation (region, school, calendar, local content) | D-456 layers, Profil Jenjang (D-356), versioned rule sets (D-354) | Foundations stay inside the school layer (D-534) |
| Record once, read by many | Principle 4, D-267 journal from RPM | Built as domain events (D-535) |
| Lesson completed → teacher, principal, pengawas | Journal, Pantau, Sekolah Binaan | Per-teacher figures visible to principal and pengawas, with an audit log (D-531) |
| Formative check → understanding map | Assessment per TP (P5-08 plan) | Evidence statuses and map (D-532) |
| Pupil flagged for support | Pusat Tindak Lanjut | Moves to the Refleksi menu (D-529); BK rules stay |
| Official way out of the plan | `partial` outcome (D-267), schedule shifts | "Ubah rencana" with status, tags and automatic shift with undo (D-530) |
| Supervision as coaching on evidence | Supervision instruments (D-221), Berkas Administrasi | Evidence first, Berkas filled from the flow (D-533) |
| Offline schools and multigrade classes | Di Kelas offline (principle 5) | Offline for journal and plan changes; multigrade in the first release (D-534) |
| Three laws and guardrails | Seven principles | Laws and guardrails as a required checklist (D-528) |

Not taken: PAUD–SMA/SMK scope (D-520 stays), LMS integration, a Dinas role (D-531), a foundation layer (D-534), any change to the R5 build order (D-534).

## 3. Rules that still bind the new position

From the research's "rules that must not be broken" (source, section *Aturan*):

- **No claims before the pilot.** Copy names how SIGRAK works ("catat sekali", "administrasi lahir dari mengajar"), never time saved or e-Rapor/RDM compatibility, until a format version passes and the pilot thresholds are met (rules 3, 5).
- **Empty is not zero; absent is not unable** (rule 2, D-532).
- **Pupil data stays protected:** BK out of supervision and AI, small groups "<5", pengawas never see pupil-level data (rules 7, 8, D-531).
- **AI only drafts** and the teacher checks (rule 9, D-527).
- **Offline and paper stay equal paths** (rule 10, D-534).
- **Teacher data is personal data.** Per-teacher figures and plan-change notes shown to principal and pengawas need a stated basis in the privacy policy and school agreement, and every opening is logged (D-531). The copy around them shows plan changes as teaching decisions, not faults.

## 4. Files the decisions touch

| Area | Files | Task |
|---|---|---|
| Product docs | `docs/final/product-concept.md` (summary, category, principles, vision and mission, brand, roles' menus, feature status), `docs/final/developer-handbook.md` (lines on D-017), `docs/final/design-system.md` (voice, terms), `docs/final/interaction-patterns.md` (navigation), PDFs in `docs/pdf/src/` | RS-50 |
| Checklist | `.github/` PR template (new), `sigrak-ui` skill checklist | RS-50 |
| Domain | `docs/final/data-model.md` (`meetings.status` `changed`, plan changes and tags, evidence statuses, multigrade sessions, access audit), `docs/final/content-engine.md` (journal outcomes, shifts), new `docs/drafts/event-flow.md` | RS-51 |
| Public site and copy | `resources/lang/id/marketing.json`, `resources/lang/id/auth.json`, `inertia/pages/public/home.tsx`, `features.tsx`, `inertia/components/marketing/footer.tsx`, `inertia/layouts/auth_layout.tsx`, `tests/unit/translations.spec.ts` (drop the "prompt" and brand-line exceptions), `docs/drafts/marketing-site/` (sitemap, beranda, README Q3), Codex brief for a four-stage scene if needed | RS-52 |
| App navigation | `inertia/lib/navigation.ts` (menu comment and future teacher menu) | RS-52 |
| Deferred designs | P4-06 (assessment), P4-07 (class), P4-08 (supervision), `docs/drafts/teacher-supervision-instruments.md` | RS-53 |
| Legal and privacy | legal drafts of RS-06, school agreement, `docs/final/research-digest.md` gaps | RS-54 |

## 5. Plan in stages

| Stage | Task | Content | Depends on |
|---|---|---|---|
| 0 | RS-49 | Interview, decisions D-526…D-535, this draft, sources stored | — |
| 1 | RS-50 | Rewrite the product docs and the developer handbook; PR template and `sigrak-ui` checklist with the laws and guardrails; Indonesian PDFs | RS-49 |
| 2 | RS-51 | Event catalogue with readers and access, plan-change model, evidence statuses, multigrade sessions, access audit; feeds RS-45 where columns change | RS-49 (parallel with RS-50) |
| 3 | RS-52 | Public site, sign-in panel and translation test on the new line and four stages; Panduan structure by stage | RS-50 |
| 3 | RS-53 | Fold D-529…D-534 into the deferred designs P4-06, P4-07, P4-08 | RS-51 |
| 3 | RS-54 | Privacy and agreement text for per-teacher visibility and the access log | RS-49 |
| 4 | R5 slices | Build in D-392 order on the event catalogue; every PR passes the D-528 checklist | RS-51, RS-45 |
| 5 | Pilot | Instrument re-entry, tool switches, time to ready, plans carried out, evidence coverage; claims enter the copy only after the thresholds | R5 |

## 6. Plain terms (UI and public copy)

| Idea | UI wording |
|---|---|
| The flow | Alur SIGRAK |
| Way out of the plan | Ubah rencana hari ini · status "Rencana diubah" |
| Plan-change tags | Dinamika sosial-emosional · Eksplorasi bermakna · Kendala infrastruktur · Penguatan prasyarat · Kegiatan sekolah mendadak · Lainnya |
| Evidence statuses | Mandiri · Dengan bantuan · Perlu penguatan · Belum teramati · Absen |
| Understanding map | Peta pemahaman |
| Stage menu items | Rencana · Di Kelas · Asesmen · Refleksi |

## 7. Open points

- Whether "Rencana" as a menu name clashes with "RPM" (Rencana Pembelajaran) in the teacher's head; check in the first usability round.
- The tagline has no "sigrak" word any more; the logo brief (check mark and step forward) still fits and is not reopened.
- PDKI check of the name (D-438) is unaffected.
