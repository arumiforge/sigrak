import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { defaultTextOf, hashOf, texts } from '#configuration/texts'
import type School from '#models/school'
import { createSchool } from '#tests/helpers'
import { inertiaPage, signIn } from '#tests/accounts'
import { createTeacher, createYear, useCurriculum } from '../school_year/fixtures.js'

/**
 * A school's own term (RS-75, D-581) on a real page: Kelas Saya › Jadwal
 * names the homeroom teacher with the school's term; another school's
 * page keeps the default.
 */
const TERM = 'common.terms.homeroom_teacher.sd'

function currentStartYear() {
  const today = new Date()
  return today.getMonth() >= 6 ? today.getFullYear() : today.getFullYear() - 1
}

async function teacherPage(client: Parameters<typeof signIn>[0], school: School) {
  await createYear(school, currentStartYear())
  const teacher = await createTeacher(school)
  const session = await signIn(client, 'app', teacher.user.email)
  return inertiaPage(client, session, '/kelas-saya/jadwal')
}

test.group('Timetable | school terms on Kelas Saya › Jadwal', (group) => {
  useCurriculum(group)
  group.each.setup(() => {
    texts.clearCache()
    return async () => {
      await db.connection('owner').from('text_overrides').delete()
      texts.clearCache()
    }
  })

  test('the school’s homeroom teacher term shows for its members, not for another school', async ({
    client,
    assert,
  }) => {
    const schoolA = await createSchool('SD Istilah Jadwal A')
    const schoolB = await createSchool('SD Istilah Jadwal B')
    const defaultTerm = defaultTextOf(TERM)!
    await db
      .connection('owner')
      .table('text_overrides')
      .insert({
        lang_key: TERM,
        school_id: schoolA.id,
        value: 'Guru pendamping rombel',
        default_hash: hashOf(defaultTerm),
        created_at: new Date(),
        updated_at: new Date(),
      })
    texts.clearCache()

    const pageA = await teacherPage(client, schoolA)
    assert.equal(pageA.status(), 200)
    assert.equal(
      (pageA.inertiaProps as any).levelTerms.homeroomTeacherTerm,
      'Guru pendamping rombel'
    )

    const pageB = await teacherPage(client, schoolB)
    assert.equal(pageB.status(), 200)
    assert.equal((pageB.inertiaProps as any).levelTerms.homeroomTeacherTerm, defaultTerm)
    assert.notInclude(JSON.stringify(pageB.inertiaProps), 'Guru pendamping rombel')
  })
})
