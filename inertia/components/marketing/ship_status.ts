/**
 * Which features named on the public site have shipped
 * (docs/drafts/marketing-site/README.md "Before launch: ship check"):
 * a claim whose slice has not shipped carries "Segera hadir". Since
 * RS-74 (D-577) the answer is the `site.shipped` setting, changed on
 * Sakelar fitur > Situs publik and sent in the `site` prop (`useShipped`
 * of site.ts); this list is the type of its keys and the fallback for a
 * feature the prop does not name. State on
 * 2026-11-30: slice 1 (foundation: accounts and invitations, school
 * year, classes, timetable, calendar, curriculum) is in; the content
 * core and later slices are not.
 */
export const shipped = {
  // Buat (slice 2–4)
  rpm: false,
  cocurricular: false,
  question_bank: false,
  worksheet: false,
  quiz: false,
  tka_package: false,
  instruments: false,
  curriculum: true,
  fix_part: false,
  policy: false,
  // Di Kelas (slice 5)
  attendance: false,
  journal: false,
  notes: false,
  observation: false,
  offline_rpm: false,
  // Asesmen (slice 6)
  plan: false,
  scores: false,
  scan: false,
  analysis: false,
  report: false,
  tka: false,
  // Kelas Saya
  pupils: false,
  timetable: true,
  duty: false,
  extracurricular: false,
  finance: false,
  inventory: false,
  parents: false,
  // Portals (slice 7; the operator's start-of-year work is slice 1)
  principal: false,
  operator: true,
  supervisor: false,
  // Dokumen dan cetak (slice 2)
  letterhead: false,
  paper: false,
  download: false,
  my_documents: false,
  admin_files: false,
} as const

export type ShippedFeature = keyof typeof shipped
