import { randomUUID } from 'node:crypto'
import { applyFromServer } from '#configuration/changes'
import { addTeamKey, setPurposeModels } from '#integrations/ai_models'
import {
  addCount,
  dice,
  insertPlain,
  insertCount,
  insertRows,
  type SeedContext,
} from './context.js'
import type { Dice } from './random.js'
import { staffModel } from './staff.js'

/**
 * What the staff console shows (RS-31): Minta bantuan with replies,
 * notes and unread answers; Bank Masalah through every status with
 * analyses, reports and forum meetings; Bank Praktik Baik; Kabar,
 * Acara, Cerita Sekolah and the legal pages; support sessions; the
 * school IP allowlist; region changes waiting for review; settings and
 * AI integration values; and a long activity log. Written as the owner
 * (bulk), except the settings and AI values, which go through their
 * real functions (encrypted, logged).
 */

const HELP_MESSAGES: Record<string, string[]> = {
  account: [
    'Saya ingin mengganti alamat email akun karena email lama sudah tidak aktif.',
    'Saya lupa kata sandi dan tautan pemulihan belum masuk ke kotak surat.',
    'Nama saya tertulis salah di akun, mohon dibantu memperbaikinya.',
  ],
  school_data: [
    'Jadwal kelas 4 tidak bisa disimpan karena ada guru yang bentrok.',
    'Data kecamatan sekolah kami belum sesuai dengan alamat yang sebenarnya.',
    'Kelas 6B terhapus tidak sengaja. Apakah bisa dikembalikan?',
  ],
  content: [
    'Apakah materi Akidah Akhlak kelas 3 sudah bisa dipakai untuk membuat LKPD?',
    'Capaian pembelajaran Bahasa Jawa belum muncul di daftar mata pelajaran.',
    'Hasil RPM kurang sesuai dengan alokasi waktu di sekolah kami.',
  ],
  ai_key: [
    'Kunci AI saya sudah dimasukkan, tetapi pembuatan RPM berhenti di langkah kedua.',
    'Muncul pesan kuota harian habis padahal baru membuat dua dokumen.',
    'Bagaimana cara menambah kunci cadangan supaya pembuatan tidak berhenti?',
  ],
  exam: [
    'Murid tidak bisa masuk ke ujian dengan kartu yang sudah dicetak.',
    'Waktu ujian latihan TKA selesai lebih cepat dari jadwal.',
  ],
  payment: [
    'Kami ingin tahu cara berlangganan setelah masa uji coba selesai.',
    'Apakah ada potongan harga untuk beberapa sekolah dalam satu gugus?',
  ],
  other: [
    'Tampilan di ponsel saya terpotong di bagian bawah saat mengisi formulir.',
    'Apakah SIGRAK bisa dipakai tanpa internet saat di kelas?',
  ],
}

const PAGES = ['/beranda', '/jadwal', '/kelas', '/kalender', '/coba-ai', '/akun', '/ujian']

const REPLIES = [
  'Terima kasih, kami sedang memeriksanya. Kami kabari lagi setelah selesai.',
  'Sudah kami perbaiki. Silakan coba lagi dan kabari kami bila masih ada kendala.',
  'Mohon kirimkan tangkapan layar pesan yang muncul agar kami bisa memeriksa lebih cepat.',
  'Fitur ini sedang kami siapkan. Kami beri tahu begitu sudah bisa dipakai.',
]

const NOTES = [
  'Sudah dicek di log, kendala dari kuota harian kunci gratis.',
  'Perlu koordinasi dengan tim kurikulum.',
  'Sekolah ini sedang uji coba, prioritaskan.',
]

export async function seedConsoleContent(ctx: SeedContext) {
  const d = dice(ctx, 'console')
  await seedSettings(ctx)
  const helpIds = await seedHelpRequests(ctx, d)
  await seedProblems(ctx, d, helpIds)
  await seedPublishing(ctx, d)
  await seedOperations(ctx, d)
  await seedActivityLog(ctx, d)
  ctx.log('console content ready')
}

/** Trial default, AI models per purpose and Tim SIGRAK's test keys (invented values, D-482). */
async function seedSettings(ctx: SeedContext) {
  const owner = await staffModel(ctx, 'pemilik')
  await applyFromServer(owner, [
    { key: 'trial.default_days', target: { level: 'global' }, value: 14 },
    // Each school's own length is the school level of the same setting (D-571).
    ...ctx.schools
      .filter((school) => school.trialDays !== null)
      .map((school) => ({
        key: 'trial.default_days',
        target: { level: 'school' as const, schoolId: school.id },
        value: school.trialDays,
      })),
  ])
  await setPurposeModels(owner, 'document_short', ['gemini-2.5-flash', 'gemini-2.5-flash-lite'])
  await setPurposeModels(owner, 'document_long', ['gemini-2.5-pro', 'gemini-2.5-flash'])
  await addTeamKey(owner, {
    provider: 'gemini',
    label: 'Gemini uji staging (contoh, tidak aktif)',
    secret: `contoh-kunci-tim-${ctx.seed}-1`,
    baseUrl: null,
  })
  await addTeamKey(owner, {
    provider: 'gemini',
    label: 'Gemini uji cadangan (contoh, tidak aktif)',
    secret: `contoh-kunci-tim-${ctx.seed}-2`,
    baseUrl: null,
  })
  addCount(ctx, 'app settings', 1)
  addCount(ctx, 'AI purpose model lists', 2)
  addCount(ctx, 'integration settings (Tim SIGRAK test keys)', 1)
}

async function seedHelpRequests(ctx: SeedContext, d: Dice) {
  const supports = [...ctx.staff.values()].filter((s) => s.roles.includes('support'))
  const senders = ctx.schools.flatMap((school) =>
    school.members.map((member) => ({ school, member }))
  )
  const rows: Record<string, unknown>[] = []
  const meta: { status: string; at: Date; replied: boolean; assignee: number | null }[] = []
  for (let n = 0; n < ctx.scale.helpRequests; n++) {
    // The demo SD's operator sends the first few, so the demo login has some.
    const { school, member } =
      n < 3
        ? {
            school: ctx.schools[0],
            member: ctx.schools[0].members.find((m) => m.role === 'operator')!,
          }
        : d.pick(senders)
    const category = d.weighted([
      ['ai_key', 25],
      ['school_data', 20],
      ['content', 20],
      ['account', 15],
      ['exam', 8],
      ['payment', 6],
      ['other', 6],
    ] as const)
    const age = d.int(0, 120)
    const at = ctx.now.minus({ days: age, hours: d.int(0, 10) })
    const status =
      n === 0
        ? 'new'
        : age < 3
          ? d.weighted([
              ['new', 6],
              ['in_progress', 3],
              ['done', 1],
            ] as const)
          : d.weighted([
              ['new', 1],
              ['in_progress', 2],
              ['done', 7],
            ] as const)
    const replied = status !== 'new' || d.chance(0.1)
    const assignee =
      status === 'new' && d.chance(0.6) ? null : supports.length > 0 ? d.pick(supports).id : null
    rows.push({
      public_id: randomUUID(),
      school_id: school.id,
      user_id: member.userId,
      membership_role: member.role,
      category,
      message: d.pick(HELP_MESSAGES[category]),
      page_url: d.pick(PAGES),
      status,
      status_changed_at: at.plus({ hours: status === 'new' ? 0 : d.int(1, 48) }).toJSDate(),
      assignee_staff_id: assignee,
      // A reply the sender has not read yet.
      sender_unread_at: replied && d.chance(0.35) ? at.plus({ hours: 6 }).toJSDate() : null,
      created_at: at.toJSDate(),
      updated_at: at.toJSDate(),
    })
    meta.push({ status, at: at.toJSDate(), replied, assignee })
  }
  const ids = await insertRows(ctx.owner, 'help_requests', rows)
  const notes: Record<string, unknown>[] = []
  ids.forEach((id, index) => {
    const { status, at, replied, assignee } = meta[index]
    const staffId = assignee ?? (supports[0]?.id || null)
    if (replied) {
      notes.push({
        help_request_id: id,
        staff_user_id: staffId,
        kind: 'reply',
        body: d.pick(REPLIES),
        status: null,
        emailed: true,
        created_at: at,
      })
    }
    if (d.chance(0.3)) {
      notes.push({
        help_request_id: id,
        staff_user_id: staffId,
        kind: 'note',
        body: d.pick(NOTES),
        status: null,
        emailed: false,
        created_at: at,
      })
    }
    if (status !== 'new') {
      notes.push({
        help_request_id: id,
        staff_user_id: staffId,
        kind: 'status',
        body: null,
        status,
        emailed: false,
        created_at: at,
      })
    }
  })
  await insertRows(ctx.owner, 'help_request_notes', notes)
  addCount(ctx, 'help requests', ids.length)
  for (const status of ['new', 'in_progress', 'done']) {
    addCount(ctx, `help requests (${status})`, meta.filter((m) => m.status === status).length)
  }
  addCount(
    ctx,
    'help requests (new, older than 3 days: overdue)',
    meta.filter((m) => m.status === 'new' && m.at < ctx.now.minus({ days: 3 }).toJSDate()).length
  )
  addCount(ctx, 'help request notes', notes.length)
  return ids
}

const PROBLEM_TITLES = [
  'Pembuatan RPM berhenti saat kuota kunci AI habis',
  'Operator kesulitan membagi jam pelajaran PJOK',
  'Guru MI ingin contoh LKPD Fikih yang siap pakai',
  'Kalender sekolah belum memuat libur daerah',
  'Pesan kesalahan jadwal kurang jelas bagi operator',
  'Guru kelas rendah butuh soal bergambar',
  'Sekolah dengan satu IP sering terblokir saat ujian',
  'Murid kesulitan membaca soal panjang di ponsel',
  'Alokasi JP muatan lokal berbeda antarkabupaten',
  'Guru ingin mengunduh RPM dalam format Word',
]

const ROOT_CAUSES = [
  'Pesan kendala tidak membedakan kuota harian yang habis dari kunci yang salah.',
  'Panduan belum menjelaskan langkah ini dengan contoh dari sekolah.',
  'Data kurikulum daerah belum masuk ke lapisan kabupaten.',
]

async function seedProblems(ctx: SeedContext, d: Dice, helpIds: number[]) {
  const support = ctx.staff.get('dukungan')?.id ?? null
  const researcher = ctx.staff.get('peneliti')?.id ?? null
  const owner = ctx.staff.get('pemilik')?.id ?? null
  const statuses = [
    'new',
    'triaged',
    'analysed',
    'decided',
    'in_progress',
    'released',
    'closed',
  ] as const
  const regionIds = [...new Set(ctx.schools.map((s) => s.regencyId))]
  const rows = Array.from({ length: ctx.scale.problems }, (_, n) => {
    const status = statuses[n % statuses.length]
    const at = ctx.now.minus({ days: d.int(1, 150) })
    return {
      title: `${PROBLEM_TITLES[n % PROBLEM_TITLES.length]}${n >= PROBLEM_TITLES.length ? ` (${Math.floor(n / PROBLEM_TITLES.length) + 1})` : ''}`,
      description:
        'Dicatat dari laporan sekolah dan catatan kunjungan lapangan Tim SIGRAK (data contoh).',
      source: d.pick(['help_request', 'field_note', 'webinar', 'other'] as const),
      region_id: d.chance(0.6) ? d.pick(regionIds) : null,
      level: d.pick(['sd', 'mi', null] as const),
      status,
      status_changed_at: at.plus({ days: 2 }).toJSDate(),
      release_note: status === 'released' ? 'Sudah diperbaiki pada rilis terbaru.' : null,
      recorded_by_staff_id: support,
      created_at: at.toJSDate(),
      updated_at: at.toJSDate(),
    }
  })
  const ids = await insertRows(ctx.owner, 'problems', rows)
  const analysed = ids.filter((_, n) => statuses.indexOf(rows[n].status) >= 2)
  await insertRows(
    ctx.owner,
    'problem_analyses',
    analysed.map((problemId) => ({
      problem_id: problemId,
      root_cause: d.pick(ROOT_CAUSES),
      regulations: null,
      evidence_links: ['https://contoh.sigrak.test/catatan/analisis'],
      author_staff_id: researcher,
      credited_staff_ids: researcher ? [researcher] : [],
      credited_names: researcher ? [] : ['Tim SIGRAK'],
      created_at: ctx.now.toJSDate(),
      updated_at: ctx.now.toJSDate(),
    }))
  )
  // Help requests linked to problems (one problem each).
  const linked = helpIds.slice(0, Math.min(helpIds.length, Math.ceil(ids.length / 2)))
  await insertRows(
    ctx.owner,
    'problem_reports',
    linked.map((helpId, index) => ({
      problem_id: ids[index % ids.length],
      help_request_id: helpId,
      linked_by_staff_id: support,
      notified_at: null,
      created_at: ctx.now.toJSDate(),
    }))
  )

  // Forum: two meetings held with decisions, one planned with an agenda.
  const meetings = await insertRows(ctx.owner, 'forum_meetings', [
    {
      held_on: ctx.now.minus({ days: 42 }).toISODate(),
      status: 'held',
      notes: 'Rapat bulanan Bank Masalah (contoh).',
      held_at: ctx.now.minus({ days: 42 }).toJSDate(),
      created_by_staff_id: owner,
      created_at: ctx.now.minus({ days: 50 }).toJSDate(),
      updated_at: ctx.now.minus({ days: 42 }).toJSDate(),
    },
    {
      held_on: ctx.now.minus({ days: 12 }).toISODate(),
      status: 'held',
      notes: 'Rapat bulanan Bank Masalah (contoh).',
      held_at: ctx.now.minus({ days: 12 }).toJSDate(),
      created_by_staff_id: owner,
      created_at: ctx.now.minus({ days: 20 }).toJSDate(),
      updated_at: ctx.now.minus({ days: 12 }).toJSDate(),
    },
    {
      held_on: ctx.now.plus({ days: 9 }).toISODate(),
      status: 'planned',
      notes: null,
      held_at: null,
      created_by_staff_id: owner,
      created_at: ctx.now.minus({ days: 2 }).toJSDate(),
      updated_at: ctx.now.minus({ days: 2 }).toJSDate(),
    },
  ])
  const decisions: Record<string, unknown>[] = []
  analysed.slice(0, 9).forEach((problemId, index) => {
    const meetingIndex = index % 3
    const decided = meetingIndex < 2
    decisions.push({
      meeting_id: meetings[meetingIndex],
      problem_id: problemId,
      position: index + 1,
      outcome: decided ? d.pick(['go', 'decline', 'defer'] as const) : null,
      note: decided ? 'Diputuskan dalam rapat (contoh).' : null,
      added_by_staff_id: owner,
      decided_by_staff_id: decided ? owner : null,
      decided_at: decided ? ctx.now.minus({ days: meetingIndex === 0 ? 42 : 12 }).toJSDate() : null,
      created_at: ctx.now.minus({ days: 50 }).toJSDate(),
    })
  })
  await insertRows(ctx.owner, 'forum_decisions', decisions)

  const practices = Array.from({ length: ctx.scale.goodPractices }, (_, n) => ({
    title: d.pick([
      'Pojok baca kelas rendah dengan buku buatan murid',
      'Pembelajaran pecahan dengan kertas lipat',
      'Literasi pagi lima belas menit',
      'Kebun sekolah sebagai sumber belajar IPAS',
      'Permainan tradisional untuk PJOK kelas 2',
      'Jurnal refleksi murid setiap Jumat',
    ]),
    summary: 'Praktik baik dari sekolah contoh yang bisa ditiru guru lain (data contoh).',
    type: d.pick(['practice', 'classroom_research', 'thesis', 'seminar', 'webinar'] as const),
    authors: ['Guru Sekolah Contoh'],
    link: d.chance(0.5) ? `https://contoh.sigrak.test/praktik/${n + 1}` : null,
    level: d.pick(['sd', 'mi', null] as const),
    year: d.int(2023, 2026),
    problem_id: d.chance(0.3) ? d.pick(ids) : null,
    added_by_staff_id: researcher,
    created_at: ctx.now.minus({ days: d.int(1, 200) }).toJSDate(),
    updated_at: ctx.now.toJSDate(),
  }))
  await insertRows(ctx.owner, 'good_practices', practices)

  addCount(ctx, 'problems (Bank Masalah)', ids.length)
  addCount(ctx, 'problem analyses', analysed.length)
  addCount(ctx, 'problem reports (linked help requests)', linked.length)
  addCount(ctx, 'forum meetings', meetings.length)
  addCount(ctx, 'forum decisions', decisions.length)
  addCount(ctx, 'good practices (Bank Praktik Baik)', practices.length)
}

async function seedPublishing(ctx: SeedContext, d: Dice) {
  const owner = ctx.staff.get('pemilik')?.id ?? null
  const marketing = ctx.staff.get('pemasaran')?.id ?? owner
  const kudus = ctx.schools[0]?.regencyId
  const at = (days: number) => ctx.now.plus({ days }).toJSDate()
  const announcement = (values: Record<string, unknown>, n: number) => ({
    slug: `kabar-contoh-${n}`,
    summary: null,
    kind: 'general',
    status: 'published',
    show_in_app: true,
    show_public: false,
    target_region_ids: [],
    target_school_ids: [],
    target_levels: [],
    target_roles: [],
    starts_at: null,
    ends_at: null,
    published_at: at(-n * 4),
    created_by_staff_id: marketing,
    updated_by_staff_id: marketing,
    created_at: at(-n * 4 - 1),
    updated_at: at(-n * 4),
    ...values,
  })
  const rows = [
    announcement(
      {
        title: 'Jadwal pemeliharaan server Sabtu malam',
        kind: 'maintenance',
        body: 'SIGRAK tidak bisa dibuka sekitar satu jam pada **Sabtu pukul 22.00 WIB**.',
        starts_at: at(-1),
        ends_at: at(5),
      },
      1
    ),
    announcement(
      {
        title: 'Pelatihan menyusun LKPD untuk guru di Kudus',
        kind: 'event',
        body: 'Pelatihan daring gratis untuk guru SD dan MI.',
        target_region_ids: kudus ? [kudus] : [],
        target_roles: ['teacher'],
      },
      2
    ),
    announcement(
      {
        title: 'Mata pelajaran Bahasa Jawa sudah tersedia',
        kind: 'curriculum',
        body: 'Capaian pembelajaran Bahasa Jawa kini bisa dipakai di Jawa Tengah.',
      },
      3
    ),
    announcement(
      {
        title: 'Tips memakai kunci AI cadangan',
        body: 'Tambahkan kunci cadangan agar pembuatan tidak berhenti saat kuota habis.',
        target_roles: ['teacher'],
      },
      4
    ),
    announcement(
      {
        title: 'Kabar untuk operator MI',
        body: 'Mapel Kemenag sudah lengkap untuk kelas 1–6.',
        target_levels: ['mi'],
        target_roles: ['operator'],
      },
      5
    ),
    announcement(
      {
        title: 'Pengumuman lama yang sudah berakhir',
        body: 'Masa pendaftaran pelatihan sudah ditutup.',
        starts_at: at(-60),
        ends_at: at(-30),
      },
      6
    ),
    announcement(
      {
        title: 'Fitur Bank Soal segera hadir',
        body: 'Draf pengumuman untuk sigrak.com.',
        status: 'draft',
        published_at: null,
        show_in_app: false,
        show_public: true,
      },
      7
    ),
    announcement(
      {
        title: 'Kabar terjadwal minggu depan',
        body: 'Pengumuman ini baru tampil minggu depan.',
        starts_at: at(7),
        ends_at: at(21),
      },
      8
    ),
  ]
  const announcementIds = await insertRows(ctx.owner, 'announcements', rows)
  // Some teachers have read the first announcements; the rest stay unread.
  const readers = [...new Set(ctx.schools.flatMap((s) => s.members.map((m) => m.userId)))]
  const reads: Record<string, unknown>[] = []
  for (const announcementId of announcementIds.slice(0, 3)) {
    for (const userId of readers) {
      if (d.chance(0.4))
        reads.push({
          announcement_id: announcementId,
          user_id: userId,
          read_at: ctx.now.minus({ days: d.int(0, 5) }).toJSDate(),
        })
    }
  }
  await insertPlain(ctx.owner, 'announcement_reads', reads)

  const events = [
    {
      title: 'Webinar Pembelajaran Mendalam di Kelas Rendah',
      days: 12,
      status: 'published',
      online: true,
    },
    {
      title: 'Temu Operator Sekolah se-Kabupaten Kudus',
      days: 25,
      status: 'published',
      online: false,
    },
    { title: 'Kelas Daring Menyusun Soal TKA', days: -20, status: 'published', online: true },
    { title: 'Lokakarya Kalender Pendidikan', days: 40, status: 'draft', online: false },
  ].map((event, n) => ({
    slug: `acara-contoh-${n + 1}`,
    title: event.title,
    summary: 'Acara Tim SIGRAK untuk guru dan operator (data contoh).',
    body: 'Acara terbuka untuk guru SD dan MI.',
    starts_at: ctx.now.plus({ days: event.days }).set({ hour: 6, minute: 0 }).toJSDate(),
    ends_at: ctx.now.plus({ days: event.days }).set({ hour: 8, minute: 0 }).toJSDate(),
    place: event.online ? null : 'Aula Kantor Contoh',
    online_url: event.online ? 'https://contoh.sigrak.test/webinar' : null,
    registration_url: 'https://contoh.sigrak.test/daftar',
    status: event.status,
    published_at: event.status === 'published' ? ctx.now.minus({ days: 5 }).toJSDate() : null,
    created_by_staff_id: marketing,
    updated_by_staff_id: marketing,
    created_at: ctx.now.minus({ days: 6 }).toJSDate(),
    updated_at: ctx.now.minus({ days: 5 }).toJSDate(),
  }))
  await insertRows(ctx.owner, 'events', events)

  const stories = ctx.schools.slice(0, 3).map((school, n) => ({
    slug: `cerita-contoh-${n + 1}`,
    title: `Guru ${school.name} menyiapkan RPM lebih cepat`,
    summary: 'Cerita guru yang memakai SIGRAK untuk menyiapkan pembelajaran (data contoh).',
    body: 'Guru di sekolah ini memakai SIGRAK sejak awal tahun ajaran untuk menyusun RPM dan LKPD.',
    school_name: school.name,
    consent_note: 'Kepala sekolah setuju nama sekolah ditampilkan (surat persetujuan contoh).',
    consent_on: ctx.now.minus({ days: 10 + n }).toISODate(),
    status: n === 2 ? 'draft' : 'published',
    published_at: n === 2 ? null : ctx.now.minus({ days: 8 }).toJSDate(),
    created_by_staff_id: marketing,
    updated_by_staff_id: marketing,
    created_at: ctx.now.minus({ days: 9 }).toJSDate(),
    updated_at: ctx.now.minus({ days: 8 }).toJSDate(),
  }))
  await insertRows(ctx.owner, 'stories', stories)

  const legal = [
    { key: 'terms', version: 1, title: 'Syarat dan Ketentuan', status: 'published' },
    { key: 'privacy', version: 1, title: 'Kebijakan Privasi', status: 'published' },
    { key: 'student_data', version: 1, title: 'Perjanjian Data Murid', status: 'published' },
    { key: 'terms', version: 2, title: 'Syarat dan Ketentuan', status: 'draft' },
  ].map((doc) => ({
    ...doc,
    effective_on: ctx.now.minus({ days: doc.status === 'draft' ? -30 : 90 }).toISODate(),
    change_note: doc.version > 1 ? 'Draf perubahan (contoh).' : null,
    body: 'Teks contoh untuk staging. Teks resmi diisi Tim SIGRAK di konsol.',
    published_at: doc.status === 'published' ? ctx.now.minus({ days: 90 }).toJSDate() : null,
    published_by_staff_id: doc.status === 'published' ? owner : null,
    created_by_staff_id: owner,
    created_at: ctx.now.minus({ days: 95 }).toJSDate(),
    updated_at: ctx.now.minus({ days: 90 }).toJSDate(),
  }))
  await insertRows(ctx.owner, 'legal_documents', legal)

  addCount(ctx, 'announcements (Kabar)', announcementIds.length)
  addCount(ctx, 'announcement reads', reads.length)
  addCount(ctx, 'events (Acara)', events.length)
  addCount(ctx, 'stories (Cerita Sekolah)', stories.length)
  addCount(ctx, 'legal documents', legal.length)
}

async function seedOperations(ctx: SeedContext, d: Dice) {
  const support = ctx.staff.get('dukungan')
  const engineer = ctx.staff.get('teknisi')?.id ?? null
  // Support sessions: ended ones, and one open on the demo SD.
  const sessions: Record<string, unknown>[] = []
  for (let n = 0; n < Math.min(10, ctx.schools.length); n++) {
    const start = ctx.now.minus({ days: d.int(2, 90) })
    sessions.push({
      staff_user_id: support?.id,
      school_id: d.pick(ctx.schools).id,
      started_at: start.toJSDate(),
      ended_at: start.plus({ minutes: d.int(5, 40) }).toJSDate(),
    })
  }
  if (support && ctx.schools[0]) {
    sessions.push({
      staff_user_id: support.id,
      school_id: ctx.schools[0].id,
      started_at: ctx.now.minus({ minutes: 20 }).toJSDate(),
      ended_at: null,
    })
  }
  await insertRows(
    ctx.owner,
    'support_sessions',
    sessions.filter((s) => s.staff_user_id)
  )

  // School IP allowlist: documentation addresses only (RFC 5737).
  const allowlist = [
    {
      cidr: '203.0.113.10/32',
      days: 90,
      removed: false,
      reason: 'Terblokir saat latihan TKA, dilaporkan lewat Minta bantuan.',
    },
    {
      cidr: '198.51.100.0/28',
      days: 30,
      removed: false,
      reason: 'Lab komputer memakai beberapa IP dari penyedia yang sama.',
    },
    {
      cidr: '192.0.2.44/32',
      days: -5,
      removed: false,
      reason: 'Ujian sekolah bulan lalu (sudah lewat).',
    },
    { cidr: '203.0.113.77/32', days: 20, removed: true, reason: 'Salah alamat, sudah dihapus.' },
  ].map((entry, n) => ({
    cidr: entry.cidr,
    school_name: ctx.schools[n % ctx.schools.length].name,
    reason: entry.reason,
    ends_on: ctx.now.plus({ days: entry.days }).toISODate(),
    created_by_staff_id: support?.id ?? engineer,
    removed_at: entry.removed ? ctx.now.minus({ days: 1 }).toJSDate() : null,
    removed_by_staff_id: entry.removed ? engineer : null,
    created_at: ctx.now.minus({ days: 10 }).toJSDate(),
    updated_at: ctx.now.minus({ days: 1 }).toJSDate(),
  }))
  await insertRows(ctx.owner, 'ip_allowlist_entries', allowlist)

  // Region changes waiting for review: a school whose kecamatan moved (another kecamatan of its regency).
  const reviews: Record<string, unknown>[] = []
  const candidates = ctx.schools.filter((s) => s.districtId !== null).slice(0, 6)
  for (const [n, school] of candidates.entries()) {
    const other = (await ctx.owner
      .from('regions')
      .where('parent_id', school.regencyId)
      .where('level', 'district')
      .whereNot('id', school.districtId!)
      .orderBy('kemendagri_code')
      .select('id')
      .first()) as { id: number } | undefined
    if (!other) continue
    const status = n < 3 ? 'pending' : n < 5 ? 'rejected' : 'superseded'
    reviews.push({
      public_id: randomUUID(),
      school_id: school.id,
      directory_entry_id: null,
      from_region_id: school.regencyId,
      from_district_id: school.districtId,
      to_region_id: school.regencyId,
      to_district_id: other.id,
      status,
      detected_at: ctx.now.minus({ days: n + 1 }).toJSDate(),
      decided_by_staff_id: status === 'rejected' ? (support?.id ?? null) : null,
      decided_at: status === 'rejected' ? ctx.now.toJSDate() : null,
      note: status === 'rejected' ? 'Alamat sekolah tetap, data pusat yang keliru.' : null,
      created_at: ctx.now.minus({ days: n + 1 }).toJSDate(),
      updated_at: ctx.now.toJSDate(),
    })
  }
  await insertRows(ctx.owner, 'region_change_reviews', reviews)

  addCount(ctx, 'support sessions', sessions.length)
  addCount(ctx, 'IP allowlist entries', allowlist.length)
  addCount(ctx, 'region change reviews', reviews.length)
  addCount(
    ctx,
    'region change reviews (pending)',
    reviews.filter((r) => r.status === 'pending').length
  )
}

const LOG_ACTIONS: [string, string][] = [
  ['help_request.reply', 'help_request'],
  ['help_request.status', 'help_request'],
  ['help_request.assign', 'help_request'],
  ['help_request.note', 'help_request'],
  ['support_session.start', 'support_session'],
  ['support_session.end', 'support_session'],
  ['invitation.create', 'invitation'],
  ['invitation.resend', 'invitation'],
  ['problem.update', 'problem'],
  ['forum_meeting.create', 'forum_meeting'],
  ['setting.updated', 'setting'],
  ['ai_model.updated', 'ai_model'],
]

/** A long, filterable log over the last months (staff, actions, days). */
async function seedActivityLog(ctx: SeedContext, d: Dice) {
  const staff = [...ctx.staff.values()].filter(
    (entry, index, all) => all.findIndex((e) => e.id === entry.id) === index
  )
  const rows = Array.from({ length: ctx.scale.activityLogs }, () => {
    const [action, subject] = d.pick(LOG_ACTIONS)
    return {
      staff_user_id: d.pick(staff).id,
      action,
      subject_type: subject,
      subject_id: String(d.int(1, 500)),
      changes: JSON.stringify({ via: 'staging_seed' }),
      created_at: ctx.now.minus({ days: d.int(0, 120), minutes: d.int(0, 900) }).toJSDate(),
    }
  })
  addCount(
    ctx,
    'staff activity log rows',
    await insertCount(ctx.owner, 'staff_activity_logs', rows)
  )
}
