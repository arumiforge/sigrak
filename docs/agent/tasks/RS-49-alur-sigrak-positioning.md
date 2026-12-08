# RS-49 — Positioning interview: Alur SIGRAK

- **Phase:** R (side task)
- **Status:** review
- **Owner:** igi/dazzling-babbage-jid65k
- **Depends on:** —
- **Can run in parallel with:** RS-45, RS-46

## Goal

Turn the owner's blueprint (a school working framework) and the research digest from `arumiforge/risetsigrak` into decisions on SIGRAK's position, then plan the follow-up work in stages.

## Read first

- `docs/sources/Blueprint_Arsitektur_Operating_Framework_Guru.md`
- `docs/sources/Konteks_SIGRAK_untuk_Agen.md` (sections *Inti*, *Aturan*, *Model domain*, *Daftar status*)
- `docs/final/product-concept.md` (*Positioning and principles*, *Brand*)

## Output

- `docs/sources/` (both files, as received)
- `docs/agent/DECISIONS.md` D-526…D-535
- `docs/drafts/alur-sigrak.md`
- `docs/agent/PROGRESS.md` tasks RS-50…RS-54

## Done when

- [x] Owner interview held (five rounds, 2026-12-08)
- [x] Decisions recorded; D-017 and D-021 marked superseded
- [x] Draft with mapping, binding rules, touched files and staged plan
- [x] Follow-up tasks listed

## Result

Owner's answers: public "kerangka kerja" without programming terms anywhere (blueprint source excepted); promise "Administrasi lahir dari mengajar, bukan dari formulir."; tagline "Alur kerja guru, dari kelas sampai laporan."; AI content becomes the Perencanaan tool; flow named Alur SIGRAK with noun stage labels; menu Rencana · Di Kelas · Asesmen · Refleksi · Kelas Saya with Hari Ini as home; "Ubah rencana" with fixed plus school tags and automatic shift with undo; principal and pengawas see per-teacher figures and plan changes (pengawas only for approved sekolah binaan, every opening logged); evidence statuses with a configurable "Mandiri konsisten"; Berkas Administrasi filled from the flow; offline and multigrade in the first release; no foundation layer, no Dinas role; R5 order unchanged; public site changed now.

Flagged to the owner: per-teacher visibility for pengawas without the school's permission departs from the research proposal and needs a stated UU PDP basis (RS-54). The flow name follows D-469 capitals ("Alur SIGRAK").
