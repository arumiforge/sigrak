import { test } from '@japa/runner'
import ace from '@adonisjs/core/services/ace'
import { Secret } from '@adonisjs/core/helpers'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import limiter from '@adonisjs/limiter/services/main'
import env from '#start/env'
import { LayerResolver } from '#layers/resolver/layer_resolver'
import { STAGING_EMAIL_DOMAIN } from '#database/staging/names'
import {
  seedStaging,
  StagingDatabaseNotEmptyException,
  type StagingSeedResult,
} from '#database/staging/staging_seeder'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { checkRows } from '#timetable/rules'
import { loadYearState, ruleRowOf } from '#timetable/year_state'
import { ClassSubjects, schoolPolicyInput } from '../../../app/school_year/class_subjects.js'
import AcademicYear from '../../../app/school_year/models/academic_year.js'
import { PolicyProfileResolver } from '../../../app/curriculum/policy/policy_profile_resolver.js'
import { signIn, inertiaPage } from '#tests/accounts'
import { login } from '#tests/helpers'
import { DEMO_CARD } from '#database/staging/exams_ai'

/**
 * Synthetic staging data (D-497, RS-31): the seeder at the tiny scale
 * fills every area, writes only reserved `.test` addresses, keeps its
 * timetables inside the rules, gives demo logins that open their
 * pages, refuses a database that is not empty, and the command refuses
 * production.
 */

const PASSWORD = 'staging-uji-2026'
const owner = () => db.connection('owner')
const count = async (table: string) =>
  Number(((await owner().from(table).count('* as count').first()) as { count: string }).count)

test.group('Staging seed (RS-31)', (group) => {
  let result: StagingSeedResult

  group.setup(async () => {
    const cleanup = await testUtils.db('owner').truncate()
    PolicyProfileResolver.clearCache()
    await LayerResolver.clearCache()
    result = await seedStaging({ scale: 'tiny', seed: 2026, password: PASSWORD })
    return cleanup
  })
  group.each.setup(() => limiter.clear(['memory']))
  group.each.timeout(180_000)

  test('every area has rows, and the counts match the database', async ({ assert }) => {
    const counts = new Map(result.counts)
    const tables: [string, string][] = [
      ['schools', 'schools'],
      ['academic_years', 'academic years'],
      ['classes', 'classes'],
      ['teaching_assignments', 'teaching assignments'],
      ['timetable_slots', 'timetable slots'],
      ['supervisor_assignments', 'supervisor assignments'],
      ['invitations', 'invitations (open or expired)'],
      ['exam_sessions', 'exam sessions'],
      ['exam_participants', 'exam participants (exam cards)'],
      ['ai_credentials', 'teacher AI keys'],
      ['generations', 'generations'],
      ['generation_steps', 'generation steps'],
      ['ai_usage_logs', 'AI usage log rows'],
      ['help_requests', 'help requests'],
      ['help_request_notes', 'help request notes'],
      ['problems', 'problems (Bank Masalah)'],
      ['problem_analyses', 'problem analyses'],
      ['forum_meetings', 'forum meetings'],
      ['good_practices', 'good practices (Bank Praktik Baik)'],
      ['announcements', 'announcements (Kabar)'],
      ['events', 'events (Acara)'],
      ['stories', 'stories (Cerita Sekolah)'],
      ['legal_documents', 'legal documents'],
      ['support_sessions', 'support sessions'],
      ['ip_allowlist_entries', 'IP allowlist entries'],
      ['region_change_reviews', 'region change reviews'],
      ['staff_users', 'staff accounts'],
    ]
    for (const [table, area] of tables) {
      const rows = await count(table)
      assert.isAbove(rows, 0, `${table} is empty`)
      assert.equal(rows, counts.get(area), `${table} does not match "${area}"`)
    }
    assert.equal(counts.get('schools'), 6)
    // Every state of a school, and things waiting for someone.
    for (const area of ['schools (full)', 'schools (partial)', 'schools (empty)']) {
      assert.isAbove(counts.get(area) ?? 0, 0, area)
    }
    assert.isAbove(await count('layer_proposals'), 0)
    const where = async (table: string, apply: (query: any) => void) => {
      const query = owner().from(table)
      apply(query)
      return Number(((await query.count('* as count').first()) as { count: string }).count)
    }
    // Unread notices and answers, and approvals still waiting.
    assert.isAbove(await where('layer_notices', (q) => q.whereNull('read_at')), 0)
    assert.isAbove(await where('help_requests', (q) => q.whereNotNull('sender_unread_at')), 0)
    assert.isAbove(await where('supervisor_assignments', (q) => q.where('status', 'requested')), 0)
    assert.isAbove(await where('layer_proposals', (q) => q.where('status', 'submitted')), 0)
  })

  test('only reserved .test addresses; NPSN and NIP marked as fake', async ({ assert }) => {
    const suffix = `@${STAGING_EMAIL_DOMAIN}`
    for (const table of ['users', 'staff_users', 'invitations', 'email_confirmation_tokens']) {
      const outside = await owner()
        .from(table)
        .whereRaw('lower(email) NOT LIKE ?', [`%${suffix}`])
        .count('* as count')
        .first()
      assert.equal(
        Number((outside as { count: string }).count),
        0,
        `${table} has a real-looking address`
      )
    }
    const npsn = await owner()
      .from('schools')
      .whereNotNull('npsn')
      .whereRaw("npsn NOT LIKE '99%'")
      .count('* as c')
      .first()
    assert.equal(Number((npsn as { c: string }).c), 0)
    const nip = await owner()
      .from('users')
      .whereNotNull('nip')
      .whereRaw('substr(nip, 13, 2) <> ?', ['00'])
      .count('* as c')
      .first()
    assert.equal(Number((nip as { c: string }).c), 0)
    // Every school name says it is an example.
    const real = await owner()
      .from('schools')
      .whereRaw("name NOT LIKE '%Contoh%'")
      .count('* as c')
      .first()
    assert.equal(Number((real as { c: string }).c), 0)
  })

  test('saved timetables pass the timetable rules', async ({ assert }) => {
    const drafts = (await owner()
      .from('timetable_drafts')
      .where('status', 'saved')
      .select('school_id', 'academic_year_id')) as { school_id: number; academic_year_id: number }[]
    assert.isAbove(drafts.length, 0)
    for (const draft of drafts) {
      const violations = await SchoolContext.runFor(Number(draft.school_id), () =>
        tenantTransaction(async () => {
          const year = await AcademicYear.findOrFail(draft.academic_year_id)
          const deps = {
            classSubjects: new ClassSubjects(),
            school: await schoolPolicyInput(Number(draft.school_id)),
          }
          const state = await loadYearState(deps, year)
          return checkRows(state.slots.map(ruleRowOf), state.context)
        })
      )
      assert.deepEqual(
        violations.map((v) => v.rule),
        []
      )
    }
  })

  test('demo logins open their pages', async ({ client, assert }) => {
    const logins = new Set(result.demo.map((account) => account.login))
    assert.includeMembers(
      [...logins],
      [
        `demo.operator@${STAGING_EMAIL_DOMAIN}`,
        `demo.tim-dukungan@${STAGING_EMAIL_DOMAIN}`,
        `demo.tim-penjualan-kudus@${STAGING_EMAIL_DOMAIN}`,
      ]
    )
    // Every staff role has a demo login.
    const roles = await owner()
      .from('staff_role_assignments as a')
      .join('staff_users as s', 's.id', 'a.staff_user_id')
      .whereLike('s.email', 'demo.%')
      .distinct('a.role')
    assert.lengthOf(roles, 12)

    const operator = await signIn(client, 'app', `demo.operator@${STAGING_EMAIL_DOMAIN}`, PASSWORD)
    for (const path of [
      '/kelas',
      '/jadwal',
      '/tahun-ajaran',
      '/guru',
      '/kalender',
      '/ekstrakurikuler',
      '/usulan',
      '/paket-daerah',
      '/bantuan-saya',
      '/kabar',
      '/akun',
    ]) {
      const page = await inertiaPage(client, operator, path)
      assert.equal(page.status(), 200, `app.${path}`)
    }
    const teacher = await signIn(client, 'app', `demo.guru-kelas@${STAGING_EMAIL_DOMAIN}`, PASSWORD)
    const mine = await inertiaPage(client, teacher, '/kelas-saya/jadwal')
    assert.equal(mine.status(), 200)

    const support = await signIn(
      client,
      'admin',
      `demo.tim-dukungan@${STAGING_EMAIL_DOMAIN}`,
      PASSWORD
    )
    for (const path of [
      '/sekolah',
      '/pengguna',
      '/bantuan',
      '/bank-masalah',
      '/bank-praktik-baik',
      '/forum',
      '/sesi-bantuan',
      '/usulan-wilayah',
      '/perubahan-wilayah',
      '/daftar-ip-sekolah',
    ]) {
      const page = await inertiaPage(client, support, path)
      assert.oneOf(page.status(), [200, 403], `admin.${path}`)
    }
    const marketing = await signIn(
      client,
      'admin',
      `demo.tim-pemasaran@${STAGING_EMAIL_DOMAIN}`,
      PASSWORD
    )
    for (const path of ['/kabar', '/acara', '/cerita-sekolah']) {
      const page = await inertiaPage(client, marketing, path)
      assert.equal(page.status(), 200, `admin.${path}`)
    }
  })

  test('the demo exam card signs in on ujian.', async ({ client, assert }) => {
    const { response } = await login(client, 'exam', { username: DEMO_CARD, password: PASSWORD })
    assert.equal(response.header('location'), '/')
  })

  test('a database that already has schools is refused', async ({ assert }) => {
    await assert.rejects(
      () => seedStaging({ scale: 'tiny', seed: 1, password: PASSWORD, skipReference: true }),
      StagingDatabaseNotEmptyException
    )
  })

  test('the command refuses production and runs nothing', async ({ assert, cleanup }) => {
    ace.ui.switchMode('raw')
    cleanup(() => ace.ui.switchMode('normal'))
    const previous = env.get('APP_ENV')
    const previousPassword = env.get('STAGING_DEMO_PASSWORD')
    cleanup(() => {
      env.set('APP_ENV', previous as never)
      env.set('STAGING_DEMO_PASSWORD', previousPassword as never)
    })
    const schools = await count('schools')

    env.set('APP_ENV', 'production')
    const refused = await ace.exec('staging:seed', ['--scale', 'tiny'])
    assert.equal(refused.exitCode, 1)
    refused.assertLogMatches(/never runs in production/)
    assert.equal(await count('schools'), schools)

    // Allowed environment, but the database is not empty.
    env.set('APP_ENV', 'test')
    env.set('STAGING_DEMO_PASSWORD', new Secret(PASSWORD) as never)
    const notEmpty = await ace.exec('staging:seed', ['--scale', 'tiny'])
    assert.equal(notEmpty.exitCode, 1)
    notEmpty.assertLogMatches(/empty database only/)
    assert.equal(await count('schools'), schools)
  })
})
