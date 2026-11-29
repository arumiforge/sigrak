# RS-33 — Plan: buyers, unclaimed workspaces, claims, access by plan (D-500)

Status: planned · Owner decisions: D-500 (with D-157, D-498)

Build after RS-32 (early access) is merged, because both touch sign-up. Each task gets its own task file when claimed.

| ID | Task | Depends on |
|---|---|---|
| B-01 | Data model: school `claim_status` (unclaimed/claimed), class `created_by` and per-class membership for unclaimed workspaces, RLS and policies for "only your own classes" | — |
| B-02 | Teacher sign-up picks a school by NPSN; creates or joins the unclaimed workspace; academic year and calendar from the regional layers | B-01 |
| B-03 | Classes and pupil lists in unclaimed workspaces (guru kelas and guru mapel), invite a colleague into a class | B-01, pupils table |
| B-04 | "Jadi guru kelas" request and approval; ownership of the pupil list moves; guru mapel keeps the assignment | B-03 |
| B-05 | Claim flow: application with NPSN and proof upload, console verification (Admin/Penjualan), notifications to existing teachers | B-01 |
| B-06 | Operator tools after a claim: see all classes, merge duplicate classes and pupils, Dapodik matching by NISN/name | B-05 |
| B-07 | Subscriptions and entitlements: plans per person (Sigrak Guru, Sigrak Pengawas) and per school (Sigrak Sekolah, later collective licences), basic access for unpaid teachers in a paid school, pengawas free at ≥ N subscribed schools (console setting, default 5), manual payment confirmation (D-108-style) | — |
| B-08 | Pengawas without school on SIGRAK: supervision instruments and visit notes from the directory, linked when the school joins | B-07 |
| B-09 | SMP/MTs: plain refusal with an SMP/MTs waiting list in sign-up and early access | — |
| B-10 | Staging seed (RS-31) extended for unclaimed workspaces, claims and plans | B-01…B-07 |
