import StaffUser from '#models/staff_user'
import { calendarMatchKey } from '#calendar/keys'
import { EXTRACURRICULAR_BASE_CODE } from '#layers/domains/extracurricular_import'
import { PackageChoices } from '#layers/package_choices'
import { AreaProposals, SchoolProposals } from '#layers/proposals'
import { LayerResolver } from '#layers/resolver/layer_resolver'
import { SCHOOL_LEVELS } from '#levels/school_levels'
import { loadStaffAccess } from '#staff/access'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import {
  addCount,
  dice,
  insertCount,
  insertRows,
  type SeedContext,
  type SeededSchool,
} from './context.js'
import type { Dice } from './random.js'

/**
 * School calendars and the layer model (RS-31, D-466, D-380): each full
 * or partial school's own events in its school calendar package (as
 * the demo seeder writes them); teachers' proposals for their school,
 * pending, approved and rejected; kecamatan agreements proposed by Tim
 * SIGRAK (approved, returned, waiting) and followed by schools. The
 * proposals go through the real functions, so their rules, notices
 * and activity log fill as in the app.
 */

type EventPlan = {
  kind: 'exam' | 'school_event' | 'no_lessons' | 'note'
  examType?: 'sts' | 'sas' | 'other'
  title: string
  starts: [number, number, number]
  ends: [number, number, number]
}

/** Events of a school year starting in July of `y`; months are 1-based, `y + 1` for the even semester. */
function schoolEvents(): ((y: number) => EventPlan)[] {
  return [
    (y) => ({
      kind: 'school_event',
      title: 'Masa Pengenalan Lingkungan Sekolah',
      starts: [y, 7, 13],
      ends: [y, 7, 15],
    }),
    (y) => ({
      kind: 'exam',
      examType: 'sts',
      title: 'Sumatif Tengah Semester Gasal',
      starts: [y, 9, 21],
      ends: [y, 9, 26],
    }),
    (y) => ({
      kind: 'school_event',
      title: 'Rapat Komite Sekolah',
      starts: [y, 10, 3],
      ends: [y, 10, 3],
    }),
    (y) => ({
      kind: 'school_event',
      title: 'Pentas Seni dan Gelar Karya',
      starts: [y, 11, 21],
      ends: [y, 11, 21],
    }),
    (y) => ({
      kind: 'exam',
      examType: 'sas',
      title: 'Sumatif Akhir Semester Gasal',
      starts: [y, 12, 7],
      ends: [y, 12, 12],
    }),
    (y) => ({
      kind: 'no_lessons',
      title: 'Pembagian Rapor Semester Gasal',
      starts: [y, 12, 19],
      ends: [y, 12, 19],
    }),
    (y) => ({
      kind: 'exam',
      examType: 'other',
      title: 'Latihan TKA Kelas 6',
      starts: [y + 1, 2, 9],
      ends: [y + 1, 2, 11],
    }),
    (y) => ({
      kind: 'exam',
      examType: 'sts',
      title: 'Sumatif Tengah Semester Genap',
      starts: [y + 1, 3, 15],
      ends: [y + 1, 3, 20],
    }),
    (y) => ({
      kind: 'note',
      title: 'Kunjungan pengawas',
      starts: [y + 1, 4, 14],
      ends: [y + 1, 4, 14],
    }),
    (y) => ({
      kind: 'exam',
      examType: 'sas',
      title: 'Sumatif Akhir Tahun',
      starts: [y + 1, 6, 1],
      ends: [y + 1, 6, 6],
    }),
  ]
}

const iso = ([year, month, day]: [number, number, number]) =>
  `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`

export async function seedSchoolCalendars(ctx: SeedContext) {
  const d = dice(ctx, 'calendar')
  const current = ctx.schoolYears.find((year) => year.current)!
  const now = ctx.now.toJSDate()
  let packages = 0
  let items = 0
  for (const school of ctx.schools) {
    if (school.state === 'empty') continue
    const count = school.state === 'full' ? d.int(5, 10) : d.int(0, 3)
    if (count === 0) continue
    const [packageId] = await insertRows(ctx.owner, 'layer_packages', [
      {
        code: `SCHOOL-${school.id}-CALENDAR-${current.name.replace('/', '-')}`,
        domain: 'calendar',
        layer: 'school',
        school_id: school.id,
        line: 'all',
        kind: 'school',
        levels: [...SCHOOL_LEVELS],
        name: 'Perubahan sekolah',
        status: 'active',
        applies_from_school_year: current.name,
        version: 1,
        created_at: now,
        updated_at: now,
      },
    ])
    packages++
    const plans = d.sample(schoolEvents(), count).map((plan) => plan(current.startYear))
    const rows = plans.map((event, index) => {
      const itemKey = `CAL-SCH-STG${String(index + 1).padStart(2, '0')}`
      const startsOn = iso(event.starts)
      const endsOn = iso(event.ends)
      return {
        package_id: packageId,
        item_key: itemKey,
        shape: 'list',
        force: 'free',
        origin: 'school',
        match_key: calendarMatchKey({
          itemKey,
          kind: event.kind,
          startsOn,
          endsOn,
          title: event.title,
        }),
        revision: 1,
        status: 'active',
        kind: event.kind,
        exam_type: event.examType ?? null,
        title: event.title,
        starts_on: startsOn,
        ends_on: endsOn,
        created_at: now,
        updated_at: now,
      }
    })
    items += await insertCount(ctx.owner, 'calendar_items', rows)
  }
  addCount(ctx, 'school calendar packages', packages)
  addCount(ctx, 'school calendar events', items)
  await LayerResolver.clearCache()
}

function inSchool<T>(school: SeededSchool, userId: number, work: () => Promise<T>) {
  return SchoolContext.runFor(school.id, () => tenantTransaction(work), userId)
}

const NEW_EXTRACURRICULARS = [
  { label: 'Robotik Sederhana', category: 'science_technology' },
  { label: 'Hadroh', category: 'arts_culture' },
  { label: 'Tenis Meja', category: 'sports' },
  { label: 'Karawitan', category: 'arts_culture' },
  { label: 'Dokter Kecil', category: 'health' },
  { label: 'Pencak Silat', category: 'martial_arts' },
  { label: 'Jurnalistik Cilik', category: 'arts_culture' },
  { label: 'Catur', category: 'sports' },
] as const

export async function seedLayerProposals(ctx: SeedContext) {
  const d = dice(ctx, 'layers')
  const current = ctx.schoolYears.find((year) => year.current)!
  const hideable = (await ctx.owner
    .from('catalog_items as i')
    .join('layer_packages as p', 'p.id', 'i.package_id')
    .where('p.code', EXTRACURRICULAR_BASE_CODE)
    .whereNull('i.group_key')
    .whereNot('i.status', 'retired')
    .orderBy('i.item_key')
    .select('i.item_key', 'i.label')) as { item_key: string; label: string }[]

  let submitted = 0
  let approved = 0
  let rejected = 0
  for (const school of ctx.schools) {
    if (school.state === 'empty' || !d.chance(school === ctx.schools[0] ? 1 : 0.45)) continue
    const teachers = school.members.filter((m) => m.role === 'teacher')
    const operator = school.members.find((m) => m.role === 'operator')
    if (teachers.length === 0 || !operator) continue
    const proposals = school === ctx.schools[0] ? 3 : d.int(1, 2)
    for (let n = 0; n < proposals; n++) {
      const proposer = d.pick(teachers)
      const hide = hideable.length > 0 && d.chance(0.3)
      const target = hide ? d.pick(hideable) : null
      const extra = d.pick(NEW_EXTRACURRICULARS)
      let publicId: string
      try {
        publicId = await inSchool(school, proposer.userId, () =>
          SchoolProposals.propose(
            { schoolId: school.id, userId: proposer.userId },
            hide
              ? {
                  domain: 'extracurricular',
                  schoolYear: current.name,
                  action: 'hide',
                  itemKey: target!.item_key,
                  reason: `Belum ada pelatih ${target!.label.toLowerCase()} tahun ini.`,
                }
              : {
                  domain: 'extracurricular',
                  schoolYear: current.name,
                  action: 'add',
                  item: { label: extra.label, category: extra.category },
                  reason: 'Banyak murid berminat dan ada guru yang bisa membina.',
                }
          )
        )
      } catch {
        // Already proposed or hidden at this school: the rules said no, as they would in the app.
        continue
      }
      // The demo school keeps its proposals waiting for the operator.
      const outcome =
        school === ctx.schools[0]
          ? 'wait'
          : d.weighted([
              ['wait', 5],
              ['approve', 3],
              ['reject', 1],
            ] as const)
      if (outcome === 'approve') {
        await inSchool(school, operator.userId, () =>
          SchoolProposals.approve(
            { schoolId: school.id, userId: operator.userId },
            publicId,
            'Setuju, silakan dijalankan.'
          )
        )
        approved++
      } else if (outcome === 'reject') {
        await inSchool(school, operator.userId, () =>
          SchoolProposals.reject(
            { schoolId: school.id, userId: operator.userId },
            publicId,
            'Belum bisa tahun ini karena jadwal sore sudah penuh.'
          )
        )
        rejected++
      } else {
        submitted++
      }
    }
  }
  addCount(ctx, 'school proposals (waiting)', submitted)
  addCount(ctx, 'school proposals (approved)', approved)
  addCount(ctx, 'school proposals (rejected)', rejected)

  await seedAreaAgreements(ctx, d, current.name)
  await LayerResolver.clearCache()
}

/**
 * Kecamatan agreements: one approved and followed by the schools of
 * that kecamatan, one returned to the proposer, one waiting.
 */
async function seedAreaAgreements(ctx: SeedContext, d: Dice, schoolYear: string) {
  const proposer = ctx.staff.get('support')
  const approver = ctx.staff.get('admin')
  if (!proposer || !approver) return
  const proposerModel = await StaffUser.findOrFail(proposer.id)
  const approverModel = await StaffUser.findOrFail(approver.id)
  await loadStaffAccess(proposerModel)
  await loadStaffAccess(approverModel)

  // The kecamatan with the most schools that have an operator comes first (it gets the agreement).
  const eligible = ctx.schools.filter(
    (s) =>
      s.districtId !== null && s.state !== 'empty' && s.members.some((m) => m.role === 'operator')
  )
  const perDistrict = new Map<number, number>()
  for (const school of eligible) {
    perDistrict.set(school.districtId!, (perDistrict.get(school.districtId!) ?? 0) + 1)
  }
  const districts = [...perDistrict.entries()]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .map(([id]) => id)
  const names = (await ctx.owner.from('regions').whereIn('id', districts).select('id', 'name')) as {
    id: number
    name: string
  }[]
  const nameOf = (id: number) => names.find((row) => Number(row.id) === id)?.name ?? 'Kecamatan'
  const [first, second, third] = districts
  let approved = 0
  let followed = 0
  let waiting = 0

  if (first) {
    const id = await AreaProposals.propose(proposerModel, {
      domain: 'extracurricular',
      regionId: first,
      action: 'create_package',
      payload: {
        kind: 'local_agreement',
        name: `Kesepakatan KKKS ${nameOf(first)} ${schoolYear}`,
        line: 'all',
        levels: ['sd', 'mi'],
        applies_from_school_year: schoolYear,
      },
      evidence: { document_title: `Notulen rapat KKKS ${nameOf(first)} (contoh)`, pages: [1, 2] },
    })
    const { packageId } = await AreaProposals.approve(approverModel, id, {
      evidenceChecked: true,
      fromServer: true,
    })
    approved++
    const pkg = (await ctx.owner.from('layer_packages').where('id', packageId!).first()) as {
      public_id: string
    }
    const addId = await AreaProposals.propose(proposerModel, {
      domain: 'extracurricular',
      regionId: first,
      action: 'add',
      packagePublicId: pkg.public_id,
      payload: { item: { label: 'Lomba Kentongan Antarsekolah', category: 'arts_culture' } },
    })
    await AreaProposals.approve(approverModel, addId, { evidenceChecked: false, fromServer: true })
    approved++
    for (const school of ctx.schools.filter((s) => s.districtId === first && s.state !== 'empty')) {
      const operator = school.members.find((m) => m.role === 'operator')
      if (!operator || (followed > 0 && !d.chance(0.8))) continue
      await inSchool(school, operator.userId, () =>
        PackageChoices.choose(
          { schoolId: school.id, userId: operator.userId },
          pkg.public_id,
          schoolYear
        )
      )
      followed++
    }
  }
  if (second) {
    const id = await AreaProposals.propose(proposerModel, {
      domain: 'extracurricular',
      regionId: second,
      action: 'create_package',
      payload: {
        kind: 'local_agreement',
        name: `Kesepakatan K3S ${nameOf(second)} ${schoolYear}`,
        line: 'all',
        levels: ['sd', 'mi'],
        applies_from_school_year: schoolYear,
      },
      evidence: { document_title: `Surat kesepakatan K3S ${nameOf(second)} (contoh)` },
    })
    await AreaProposals.return(approverModel, id, 'Lampirkan halaman tanda tangan peserta rapat.')
    waiting++
  }
  if (third) {
    await AreaProposals.propose(proposerModel, {
      domain: 'extracurricular',
      regionId: third,
      action: 'create_package',
      payload: {
        kind: 'local_agreement',
        name: `Kesepakatan Gugus ${nameOf(third)} ${schoolYear}`,
        line: 'all',
        levels: ['sd', 'mi'],
        applies_from_school_year: schoolYear,
      },
      evidence: { document_title: `Notulen rapat gugus ${nameOf(third)} (contoh)` },
    })
    waiting++
  }
  addCount(ctx, 'area proposals (approved)', approved)
  addCount(ctx, 'area proposals (returned or waiting)', waiting)
  addCount(ctx, 'schools following a kecamatan agreement', followed)
}
