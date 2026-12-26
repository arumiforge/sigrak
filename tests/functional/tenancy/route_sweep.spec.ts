import { test } from '@japa/runner'
import router from '@adonisjs/core/services/router'
import { hosts } from '#config/hosts'
import type School from '#models/school'
import type User from '#models/user'
import type SchoolMembership from '#models/school_membership'
import Student from '#models/student'
import { sendHelpRequest } from '#help/help_requests'
import db from '@adonisjs/lucid/services/db'
import { documentDefaultHashOf, LETTERHEAD_KEY } from '#configuration/templates/documents'
import { checkLetterhead, storeLetterhead } from '#services/documents/letterhead'
import { cookieOf, signIn } from '#tests/accounts'
import { createSchool, visit } from '#tests/helpers'
import { pngImage } from '#tests/documents'
import { asSchool, createMember } from '#tests/tenancy'
import { prepareMovement } from '../../../app/students/movements.js'
import TimetableDraft from '../../../app/timetable/models/timetable_draft.js'
import { createClass, createYear, useCurriculum } from '../school_year/fixtures.js'

/**
 * Route sweep (R3-12): every registered GET route on app. with a route
 * parameter is called by an operator of school A with the id of a
 * record of school B, and must answer 403 or 404, never 200 with B's
 * data. The same route with A's own record must answer 200, so a 404
 * for a wrong id format or a missing role does not pass as isolation.
 *
 * New routes are covered automatically: a parameterised app. GET route
 * whose parameter is neither in SCHOOL_OWNED nor allowlisted in
 * NOT_SCHOOL_OWNED (with a reason) fails the test.
 */

interface World {
  school: School
  user: User
  membership: SchoolMembership
  ids: Record<string, string>
}

/** Route parameter → the public id of a school-owned record in `world`. */
const SCHOOL_OWNED: Record<string, (world: World) => string> = {
  academicYear: (world) => world.ids.academicYear,
  class: (world) => world.ids.class,
  draft: (world) => world.ids.draft,
  helpRequest: (world) => world.ids.helpRequest,
  sha256: (world) => world.ids.letterhead,
  student: (world) => world.ids.student,
  movement: (world) => world.ids.movement,
}

/** Routes whose page opens only with a query. */
const QUERY: Record<string, string> = { 'app.students.movements.create': '?jenis=masuk' }

/** App routes with parameters that do not name a school-owned record. */
const NOT_SCHOOL_OWNED: Record<string, string> = {
  'app.announcements.show':
    'Kabar are Tim SIGRAK posts addressed by slug; their targeting is tested in publishing/announcements.spec.ts',
  'app.password.reset': 'a mailed secret token of one account, not a record id',
  'app.invitations.show':
    'a mailed secret token that names its own school (invitation_school_id); tested in accounts/invitations.spec.ts',
  'app.email_confirmation.show': 'a mailed secret token of one account, not a record id',
  'app.invitations.usernames':
    'the username check of a WhatsApp invitation link (D-688): the secret token names its own school; tested in accounts/school_accounts.spec.ts',
  'app.early_access.invitation':
    'an early-access link token (RS-32), no school yet; tested in early_access/invitations.spec.ts',
  'app.early_access.npsn':
    'public NPSN directory lookup for the early-access form (reference data, no school rows)',
  'app.files.public':
    'files of the public disk (Kabar images, no personal data), served on sigrak.com without sign-in too',
}

const PARAM = /:(\w+)\??/g

function appGetRoutes() {
  return Object.entries(router.toJSON())
    .filter(([domain]) => domain === hosts.app)
    .flatMap(([, routes]) => routes)
    .filter((route) => route.methods.includes('GET'))
    .map((route) => ({
      name: route.name ?? route.pattern,
      pattern: route.pattern,
      params: [...route.pattern.matchAll(PARAM)].map((match) => match[1]),
    }))
    .filter((route) => route.params.length > 0 || route.pattern.includes('*'))
}

let shade = 0x10

/** An active letterhead version of `school` (a stored PNG); returns its sha256. */
async function activeLetterhead(school: School) {
  const bytes = pngImage(2400, 400, (shade += 0x10))
  const file = await storeLetterhead(school.id, bytes, checkLetterhead(bytes).facts)
  await db
    .connection('owner')
    .table('template_versions')
    .insert({
      template_kind: 'document',
      template_key: LETTERHEAD_KEY,
      school_id: school.id,
      version: 1,
      body: JSON.stringify({ file }),
      status: 'active',
      default_hash: documentDefaultHashOf(LETTERHEAD_KEY),
      created_at: new Date(),
      updated_at: new Date(),
    })
  return file.sha256
}

/** A school with an operator and one record behind every parameter. */
async function createWorld(name: string): Promise<World> {
  const school = await createSchool(name)
  const { user, membership } = await createMember(school, 'operator')
  const year = await createYear(school)
  const schoolClass = await createClass(school, year)
  const draft = await asSchool(school, () =>
    TimetableDraft.create({
      academicYearId: year.id,
      classIds: [schoolClass.id],
      seed: 1,
      status: 'queued',
    })
  )
  const student = await asSchool(school, () =>
    Student.create({ name: `Pesan rahasia ${name}`, gender: 'p' })
  )
  // Another pupil's draft: `student` has none open, so its new draft's form opens.
  const drafted = await asSchool(school, () =>
    Student.create({ name: `Pesan rahasia ${name}`, gender: 'l' })
  )
  const movement = await asSchool(
    school,
    () =>
      prepareMovement(drafted.publicId, {
        kind: 'delete',
        reason: 'never_placed',
        note: `Pesan rahasia ${name}`,
        submit: false,
      }),
    user.id
  )
  const help = await sendHelpRequest(
    user,
    {
      id: membership.id,
      publicId: membership.publicId,
      schoolId: school.id,
      userId: user.id,
      role: 'operator',
    },
    { category: 'other', message: `Pesan rahasia ${name}`, pageUrl: null }
  )
  const letterhead = await activeLetterhead(school)
  return {
    school,
    user,
    membership,
    ids: {
      letterhead,
      academicYear: year.publicId,
      class: schoolClass.publicId,
      draft: draft.publicId,
      helpRequest: help.publicId,
      student: student.publicId,
      movement: movement.publicId,
    },
  }
}

function pathFor(route: { name: string; pattern: string }, world: World) {
  const path = route.pattern.replace(PARAM, (_match, param: string) => SCHOOL_OWNED[param](world))
  return `${path}${QUERY[route.name] ?? ''}`
}

test.group('Tenancy | route sweep over app.', (group) => {
  useCurriculum(group)

  test('every parameterised GET route is classified', ({ assert }) => {
    const routes = appGetRoutes()
    assert.isAbove(routes.length, 0)
    const unknown = routes.filter(
      (route) =>
        !(route.name in NOT_SCHOOL_OWNED) &&
        (route.pattern.includes('*') || route.params.some((param) => !(param in SCHOOL_OWNED)))
    )
    assert.deepEqual(
      unknown.map((route) => `${route.name} ${route.pattern}`),
      [],
      'classify the parameter in SCHOOL_OWNED or allowlist the route with a reason'
    )
    // No stale allowlist entries.
    const names = new Set(routes.map((route) => route.name))
    for (const name of Object.keys(NOT_SCHOOL_OWNED)) {
      assert.isTrue(names.has(name), `${name} is allowlisted but no longer registered`)
    }
  })

  test('school A gets 403 or 404 for every school-owned record of school B', async ({
    client,
    assert,
  }) => {
    const a = await createWorld('SD Sapu A')
    const b = await createWorld('SD Sapu B')
    const session = await signIn(client, 'app', a.user.email)
    const routes = appGetRoutes().filter((route) => !(route.name in NOT_SCHOOL_OWNED))
    assert.isAbove(routes.length, 0)

    for (const route of routes) {
      const own = await visit(client, 'app', pathFor(route, a), cookieOf(session))
      assert.equal(own.status(), 200, `${route.name}: own record should open (control)`)

      const other = await visit(client, 'app', pathFor(route, b), cookieOf(session))
      assert.include(
        [403, 404],
        other.status(),
        `${route.name} ${pathFor(route, b)}: school B's record answered ${other.status()}`
      )
      assert.notInclude(other.text(), 'Pesan rahasia SD Sapu B', route.name)
    }
  }).timeout(60_000)
})
