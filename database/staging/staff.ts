import { randomBytes } from 'node:crypto'
import hash from '@adonisjs/core/services/hash'
import StaffUser from '#models/staff_user'
import type { StaffRole } from '#staff/roles'
import { addCount, dice, insertRows, type SeedContext } from './context.js'
import { demoEmail, personName, syntheticEmail } from './names.js'
import { tokenHash } from './schools.js'

/**
 * Tim SIGRAK accounts (RS-31, D-338, D-339): one documented demo login
 * for every role and every kind of scope (none, levels and fields, a
 * province, a kabupaten, named schools, an empty required area), plus
 * colleagues in random roles, one disabled account, one waiting for its
 * set-password link and one with two roles. Pemilik and Admin enrol
 * 2FA at their first sign-in (D-343).
 */

interface StaffPlan {
  key: string
  role: StaffRole
  label: string
  scope: string
  regionIds?: number[]
  schoolIds?: number[]
  levels?: string[]
  fields?: string[]
}

export async function seedStaff(ctx: SeedContext) {
  const d = dice(ctx, 'staff')
  const region = async (code: string) =>
    (await ctx.owner
      .from('regions')
      .where('kemendagri_code', code)
      .select('id', 'name')
      .first()) as { id: number; name: string } | undefined
  const jateng = await region('33')
  const kudus = await region('33.19')
  const outsideKudus = ctx.schools.filter((s) => s.regencyCode !== '33.19').slice(0, 3)
  const someDistrict = ctx.schools.find((s) => s.districtId !== null && s.regencyCode !== '33.19')

  const plans: StaffPlan[] = [
    { key: 'pemilik', role: 'owner', label: 'Pemilik', scope: 'semua sekolah' },
    { key: 'admin', role: 'admin', label: 'Admin', scope: 'semua sekolah' },
    {
      key: 'validator',
      role: 'validator',
      label: 'Tim Validasi',
      scope: 'semua jenjang dan bidang',
    },
    {
      key: 'validator-mi-agama',
      role: 'validator',
      label: 'Tim Validasi',
      scope: 'MI, bidang Pendidikan Agama Islam',
      levels: ['mi'],
      fields: ['islamic'],
    },
    { key: 'konten', role: 'content', label: 'Tim Konten', scope: 'semua jenjang' },
    { key: 'kurikulum', role: 'curriculum', label: 'Tim Kurikulum', scope: 'SD', levels: ['sd'] },
    { key: 'dukungan', role: 'support', label: 'Dukungan', scope: 'semua sekolah' },
    {
      key: 'dukungan-jateng',
      role: 'support',
      label: 'Dukungan',
      scope: 'Provinsi Jawa Tengah',
      regionIds: jateng ? [jateng.id] : [],
    },
    {
      key: 'pemasaran',
      role: 'marketing',
      label: 'Pemasaran',
      scope: 'Provinsi Jawa Tengah',
      regionIds: jateng ? [jateng.id] : [],
    },
    {
      key: 'penjualan-kudus',
      role: 'sales',
      label: 'Penjualan',
      scope: 'Kabupaten Kudus',
      regionIds: kudus ? [kudus.id] : [],
    },
    {
      key: 'penjualan-sekolah',
      role: 'sales',
      label: 'Penjualan',
      scope: `${outsideKudus.length} sekolah yang disebut satu per satu`,
      schoolIds: outsideKudus.map((s) => s.id),
    },
    {
      key: 'penjualan-tanpa-wilayah',
      role: 'sales',
      label: 'Penjualan',
      scope: 'belum diberi wilayah (tidak melihat sekolah mana pun)',
    },
    {
      key: 'korwil-jateng',
      role: 'regional_lead',
      label: 'Koordinator wilayah',
      scope: 'Provinsi Jawa Tengah',
      regionIds: jateng ? [jateng.id] : [],
    },
    {
      key: 'korwil-kecamatan',
      role: 'regional_lead',
      label: 'Koordinator wilayah',
      scope: 'satu kecamatan dan satu sekolah di luar kecamatan itu',
      regionIds: someDistrict?.districtId ? [someDistrict.districtId] : [],
      schoolIds: ctx.schools[0] ? [ctx.schools[0].id] : [],
    },
    { key: 'keuangan', role: 'finance', label: 'Keuangan', scope: 'semua sekolah' },
    { key: 'teknisi', role: 'engineer', label: 'Teknisi', scope: 'semua sekolah' },
    { key: 'peneliti', role: 'researcher', label: 'Peneliti', scope: 'semua jenjang' },
  ]

  const now = ctx.now.toJSDate()
  const created = ctx.now.minus({ days: 200 }).toJSDate()
  const people = plans.map(() => personName(d))
  const ids = await insertRows(
    ctx.owner,
    'staff_users',
    plans.map((plan, index) => ({
      name: people[index].name,
      email: demoEmail(`tim-${plan.key}`),
      password: ctx.passwordHash,
      created_at: created,
      updated_at: created,
    }))
  )
  const ownerId = ids[0]
  await insertRows(
    ctx.owner,
    'staff_role_assignments',
    plans.map((plan, index) => ({
      staff_user_id: ids[index],
      role: plan.role,
      region_ids: plan.regionIds ?? [],
      school_ids: plan.schoolIds ?? [],
      levels: plan.levels ?? [],
      fields: plan.fields ?? [],
      created_by_staff_id: index === 0 ? null : ownerId,
      created_at: created,
      updated_at: created,
    }))
  )
  plans.forEach((plan, index) => {
    const entry = {
      id: ids[index],
      key: plan.key,
      name: people[index].name,
      email: demoEmail(`tim-${plan.key}`),
      roles: [plan.role],
    }
    ctx.staff.set(plan.key, entry)
    // Short keys the other steps use.
    if (!ctx.staff.has(plan.role)) ctx.staff.set(plan.role, entry)
    ctx.demo.push({ area: 'admin', role: plan.label, scope: plan.scope, login: entry.email })
  })

  // Colleagues in random roles with plain scopes.
  const roles: StaffRole[] = [
    'support',
    'support',
    'content',
    'validator',
    'sales',
    'marketing',
    'researcher',
    'engineer',
  ]
  const extraPeople = Array.from({ length: ctx.scale.extraStaff }, () => personName(d))
  const extraRoles = extraPeople.map(() => d.pick(roles))
  // A password nobody knows, as createStaff sets before the link is used.
  const unusable = await hash.make(randomBytes(32).toString('base64url'))
  const extraIds = await insertRows(
    ctx.owner,
    'staff_users',
    extraPeople.map((person, index) => ({
      name: person.name,
      email: syntheticEmail(person.handle, 700000 + index),
      // The second one is disabled; the third still waits for its set-password link.
      password: index === 2 ? unusable : ctx.passwordHash,
      disabled_at: index === 1 ? ctx.now.minus({ days: 15 }).toJSDate() : null,
      created_at: created,
      updated_at: created,
    }))
  )
  const regencyIds = [...new Set(ctx.schools.map((s) => s.regencyId))]
  const extraAssignments = extraIds.map((id, index) => ({
    staff_user_id: id,
    role: extraRoles[index],
    region_ids: ['sales', 'marketing'].includes(extraRoles[index]) ? [d.pick(regencyIds)] : [],
    school_ids: [],
    levels: [],
    fields: [],
    created_by_staff_id: ownerId,
    created_at: created,
    updated_at: created,
  }))
  // The fourth colleague also holds Peneliti (two roles).
  if (extraIds[3] && extraRoles[3] !== 'researcher') {
    extraAssignments.push({ ...extraAssignments[3], role: 'researcher', region_ids: [] })
  }
  await insertRows(ctx.owner, 'staff_role_assignments', extraAssignments)
  if (extraIds[2]) {
    await insertRows(ctx.owner, 'staff_password_tokens', [
      {
        staff_user_id: extraIds[2],
        token_hash: tokenHash(),
        expires_at: ctx.now.plus({ days: 5 }).toJSDate(),
        created_at: now,
      },
    ])
  }

  // What creating them would have logged (staff_accounts.createStaff).
  const logRows = [...ids.slice(1), ...extraIds].flatMap((id, index) => [
    {
      staff_user_id: ownerId,
      action: 'staff.create',
      subject_type: 'staff',
      subject_id: String(id),
      changes: JSON.stringify({ via: 'staging_seed' }),
      created_at: ctx.now.minus({ days: 200 - Math.min(index, 150) }).toJSDate(),
    },
  ])
  await insertRows(ctx.owner, 'staff_activity_logs', logRows)

  addCount(ctx, 'staff accounts', ids.length + extraIds.length)
  addCount(ctx, 'staff demo accounts', ids.length)
  addCount(ctx, 'staff activity log rows', logRows.length)
  ctx.log(`staff ready (${ids.length + extraIds.length} accounts)`)
}

/** The staff model of a seeded key (for the real functions that take one). */
export async function staffModel(ctx: SeedContext, key: string) {
  const entry = ctx.staff.get(key)
  if (!entry) throw new Error(`No staged staff member "${key}"`)
  return StaffUser.findOrFail(entry.id)
}
