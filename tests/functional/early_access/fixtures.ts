import type { Group } from '@japa/runner/core'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import AppSetting from '#models/app_setting'
import EarlyAccessApplication, { type EarlyAccessKind } from '#models/early_access_application'
import { clearRegencyOptions } from '#early_access/regions'
import { QUOTA_KEYS } from '#early_access/settings'
import Region from '#models/region'
import { seedRegionList } from '#regions/region_list'
import { testRegions } from '#tests/helpers'
import { fakeMail } from '#tests/accounts'
import { turnstileSeams } from '#integrations/turnstile'

/**
 * Shared set-up for the early-access tests (RS-32): a clean database,
 * limits and the fake mailer per test; helpers to turn early access on,
 * set a quota, add a directory school and a pending application.
 */
export function earlyAccessGroup(group: Group) {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.setup(() => fakeMail().restore)
  group.each.setup(() => clearRegencyOptions())
  group.each.setup(() => turnstileSeams.restore)
}

/** Turns Turnstile on as if env held test keys (restored after each test by the group). */
export function turnstileOn() {
  turnstileSeams.env({ enabled: true, siteKey: 'test-site-key', secretKey: 'test-secret-key' })
}

/** A second kabupaten in Jawa Tengah (Kabupaten Lain, Kecamatan Lain), for region limits. */
export async function otherRegency() {
  await testRegions()
  await seedRegionList(db.connection('owner'), {
    kemendagriCode: '33',
    dapodikCode: '030000',
    name: 'Jawa Tengah',
    children: [
      {
        kemendagriCode: '33.98',
        name: 'Lain',
        regencyKind: 'kabupaten',
        children: [{ kemendagriCode: '33.98.01', name: 'Lain' }],
      },
    ],
  })
  clearRegencyOptions()
  return {
    regency: await Region.findByOrFail('kemendagriCode', '33.98'),
    district: await Region.findByOrFail('kemendagriCode', '33.98.01'),
  }
}

async function setSetting(key: string, value: unknown) {
  await db.connection('owner').rawQuery(
    `INSERT INTO app_settings (key, value, created_at, updated_at) VALUES (?, ?::jsonb, now(), now())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, JSON.stringify(value)]
  )
}

export async function turnEarlyAccess(on: boolean) {
  await setSetting('early_access.enabled', on)
}

export async function setQuota(kind: EarlyAccessKind, value: number) {
  await setSetting(QUOTA_KEYS[kind], value)
}

export async function settingValue(key: string) {
  const row = await AppSetting.findBy('key', key)
  return row?.value
}

/** A school of the NPSN directory in Kabupaten Uji (Kecamatan Uji), or in the given place. */
export async function directorySchool(
  npsn = '20399001',
  name = 'SD Negeri Uji 1',
  where?: { regency: Region; district: Region }
) {
  const uji = await testRegions()
  const province = uji.province
  const regency = where?.regency ?? uji.regency
  const district = where?.district ?? uji.district
  await db.connection('owner').table('school_directory_entries').insert({
    npsn,
    name,
    level: 'sd',
    address: 'Jalan Pendidikan 1',
    district_name: 'Uji',
    regency_name: 'Uji',
    province_name: 'Jawa Tengah',
    region_id: regency.id,
    district_id: district.id,
    source_url: 'https://referensi.example/uji',
    fetched_on: '2026-06-15',
    created_at: new Date(),
    updated_at: new Date(),
  })
  return { npsn, name, regency, district, province }
}

/** A pending application, as if it came through the form. */
export async function pendingApplication(
  kind: EarlyAccessKind,
  overrides: Partial<EarlyAccessApplication> = {}
) {
  const { regency, district } = await testRegions()
  return EarlyAccessApplication.create({
    kind,
    status: 'pending',
    applicantName: kind === 'school' ? 'Bu Operator' : 'Pak Guru',
    email: kind === 'school' ? 'operator@uji.test' : 'guru.mandiri@uji.test',
    whatsapp: '+6281200000001',
    // Since D-502 a teacher names the school they teach at, too.
    schoolName: kind === 'school' ? 'SD Negeri Uji 2' : 'SD Negeri Uji 3',
    npsn: kind === 'school' ? '20399002' : '20399003',
    level: 'sd',
    regionId: regency.id,
    districtId: district.id,
    fromDirectory: false,
    message: null,
    ...overrides,
  })
}

/** Moves a decision into the past (retention tests). */
export async function decidedDaysAgo(application: EarlyAccessApplication, days: number) {
  await db
    .connection('owner')
    .from('early_access_applications')
    .where('id', application.id)
    .update({ decided_at: DateTime.now().minus({ days }).toJSDate() })
}
