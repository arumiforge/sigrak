import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { settings } from '#configuration/settings'
import { ConflictChecker } from '#calendar/conflict_checker'
import { checkHolidayFile, isOfficialUrl } from '#calendar/data_files'
import { calendarDefaults } from '#calendar/defaults'
import { BUILT_IN_CALENDAR_DEFAULTS, frameOf } from '#calendar/frame'
import type { CalendarValue } from '#calendar/types'
import type { ResolvedItem } from '#layers/resolver/resolve_core'
import { nextSchoolYearStart } from '#regions/effective_dates'
import { suggestedDates, today } from '#school_year/academic_years'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { generateDraft, type GeneratorInput } from '#timetable/draft_generator'
import { defaultTimetableSettings, generatorRules } from '#timetable/defaults'
import { createSchool } from '#tests/helpers'
import { visitPublic } from '#tests/publishing'
import { setGlobalSetting } from '#tests/settings'

/**
 * Content and curriculum settings (RS-73 part e): the calendar and
 * school-year fallbacks, the timetable values and the public cache are
 * read from the registry, and a school's or its area's value wins over
 * the global one.
 */

async function setScoped(
  key: string,
  scope: { level: 'regency'; regionId: number } | { level: 'school'; schoolId: number },
  value: unknown
) {
  await db
    .connection('owner')
    .table('setting_values')
    .insert({
      key,
      level: scope.level,
      region_id: scope.level === 'regency' ? scope.regionId : null,
      school_id: scope.level === 'school' ? scope.schoolId : null,
      value: JSON.stringify(value),
      created_at: new Date(),
      updated_at: new Date(),
    })
  settings.clearCache()
}

function inSchool<T>(schoolId: number, work: () => Promise<T>) {
  return SchoolContext.runFor(schoolId, () => tenantTransaction(work))
}

test.group('Configuration | content and curriculum settings', (group) => {
  group.each.setup(async () => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })

  test('the school-year fallback follows the console, and the area wins', async ({ assert }) => {
    const school = await createSchool('SD Uji Kalender')
    await setGlobalSetting('school_year.default_start', '07-15')
    await setGlobalSetting('calendar.default_school_days_per_week', 5)
    await setScoped(
      'school_year.even_semester_default_start',
      { level: 'regency', regionId: school.regionId! },
      '01-05'
    )

    const global = await calendarDefaults()
    assert.equal(global.evenSemesterStart, '01-01')
    const own = await inSchool(school.id, () => calendarDefaults({ schoolId: school.id }))
    assert.deepEqual(own, {
      yearStart: '07-15',
      evenSemesterStart: '01-05',
      schoolDaysPerWeek: 5,
      examOnHoliday: 'warning',
    })

    const frame = frameOf([], null, '2026/2027', own)
    assert.equal(frame.startsOn, '2026-07-15')
    assert.equal(frame.endsOn, '2027-07-14')
    assert.equal(frame.evenSemesterStartsOn, '2027-01-05')
    assert.equal(frame.schoolDaysPerWeek, 5)

    const suggestion = suggestedDates(null, today(), own)
    assert.equal(suggestion.startsOn.toFormat('MM-dd'), '07-15')
    assert.equal(suggestion.endsOn.toFormat('MM-dd'), '07-14')
    assert.equal(nextSchoolYearStart('2027-07-10', own.yearStart), '2027-07-15')
  })

  test('an exam on a national holiday warns unless the console says error', ({ assert }) => {
    const holiday = {
      itemKey: 'HOLIDAY-2026-08-17',
      value: {
        kind: 'national_holiday',
        title: 'Hari Kemerdekaan',
        startsOn: '2026-08-17',
        endsOn: '2026-08-17',
        classId: null,
      },
    } as unknown as ResolvedItem<CalendarValue>
    const frame = frameOf([], null, '2026/2027')
    const event = {
      kind: 'exam' as const,
      examType: 'sts' as const,
      startsOn: '2026-08-17',
      endsOn: '2026-08-17',
      classId: null,
    }
    const warned = ConflictChecker.checkEvent(event, {
      frame,
      items: [holiday],
      examOnHoliday: BUILT_IN_CALENDAR_DEFAULTS.examOnHoliday,
    })
    assert.equal(BUILT_IN_CALENDAR_DEFAULTS.examOnHoliday, 'warning')
    assert.lengthOf(warned.errors, 0)
    assert.include(
      warned.warnings.map((issue) => issue.key),
      'calendar.warnings.exam_on_holiday'
    )
    const unset = ConflictChecker.checkEvent(event, { frame, items: [holiday] })
    assert.lengthOf(unset.errors, 0, 'no setting passed: a warning')
    assert.include(
      unset.warnings.map((issue) => issue.key),
      'calendar.warnings.exam_on_holiday'
    )
    const refused = ConflictChecker.checkEvent(event, {
      frame,
      items: [holiday],
      examOnHoliday: 'error',
    })
    assert.deepEqual(
      refused.errors.map((issue) => issue.key),
      ['calendar.errors.exam_on_holiday']
    )
    const jointLeave = {
      itemKey: 'CB-2026-08-18',
      value: {
        ...holiday.value,
        kind: 'joint_leave',
        title: 'Cuti bersama',
        startsOn: '2026-08-18',
        endsOn: '2026-08-18',
      },
    } as unknown as ResolvedItem<CalendarValue>
    const onLeave = ConflictChecker.checkEvent(
      { ...event, startsOn: '2026-08-18', endsOn: '2026-08-18' },
      { frame, items: [jointLeave], examOnHoliday: 'warning' }
    )
    assert.deepEqual(
      onLeave.errors.map((issue) => issue.key),
      ['calendar.errors.exam_on_joint_leave']
    )
  })

  test('official evidence hosts come from the list', ({ assert }) => {
    assert.isTrue(isOfficialUrl('https://jdih.kemendikdasmen.go.id/skb'))
    assert.isTrue(isOfficialUrl('https://go.id'))
    assert.isFalse(isOfficialUrl('http://setkab.go.id/'))
    assert.isFalse(isOfficialUrl('https://go.id.example.com/'))
    assert.isFalse(isOfficialUrl('https://go.id@example.com/'))
    assert.isTrue(isOfficialUrl('https://data.example.org/a', ['example.org']))
    assert.isFalse(isOfficialUrl('https://setkab.go.id/', ['example.org']))

    const file = {
      check: {
        checked_on: '2026-01-05',
        method: 'online',
        sources: [{ url: 'https://data.example.org/skb', title: 'SKB 1497 Tahun 2025' }],
      },
      academic_years: [],
    }
    const codes = (hosts?: string[]) =>
      checkHolidayFile(file as never, hosts).problems.map((problem) => problem.key)
    assert.include(codes(), 'no_official_source')
    assert.notInclude(codes(['example.org']), 'no_official_source')
  })

  test('a school timetable value wins over the global one', async ({ assert }) => {
    const school = await createSchool('SD Uji Jadwal')
    const other = await createSchool('SD Uji Jadwal Lain')
    await setGlobalSetting('timetable.pjok_latest_end', '09:30')
    await setGlobalSetting('timetable.core_subjects', ['MTK'])
    await setScoped(
      'timetable.max_consecutive_jp',
      { level: 'school', schoolId: school.id },
      { default: 3, by_subject: { PJOK: 4 } }
    )

    const own = await inSchool(school.id, () => generatorRules())
    assert.deepEqual(own, {
      maxConsecutive: { default: 3, bySubject: { PJOK: 4 } },
      pjokLatestEnd: 9 * 60 + 30,
      coreSubjects: ['MTK'],
    })
    const theirs = await inSchool(other.id, () => generatorRules())
    assert.deepEqual(theirs.maxConsecutive, { default: 2, bySubject: { PJOK: 3 } })

    await setGlobalSetting('timetable.default_frame', {
      start: '06:45',
      days: [{ weekday: 1, lessons: 4, ceremony_minutes: 0 }],
      breaks: [],
    })
    const { frame } = await inSchool(school.id, () => defaultTimetableSettings())
    assert.deepEqual(frame.days[0], {
      weekday: 1,
      startsAt: 6 * 60 + 45,
      lessons: 4,
      opening: null,
    })
    assert.equal(frame.days[1].lessons, 0)
  })

  test('the generator uses the thresholds it is given', ({ assert }) => {
    const input: GeneratorInput = {
      seed: 7,
      attempts: 5,
      frame: {
        days: [{ weekday: 1, startsAt: 7 * 60, lessons: 4, opening: null }],
        breaks: [],
      },
      preferences: {
        maxConsecutive: true,
        pjokMorning: false,
        coreEarly: false,
        spreadWeek: false,
        noSplitBreak: false,
      },
      classes: [
        {
          id: 1,
          subjects: [{ subjectId: 1, code: 'IPAS', religion: null, teacherId: 1, allocation: 4 }],
          locked: [],
        },
      ],
      busy: [],
    }
    // Four JP of one subject in a day: over the default limit of 2.
    assert.isAbove(generateDraft(input).penalty, 0)
    const relaxed = generateDraft({
      ...input,
      rules: {
        maxConsecutive: { default: 2, bySubject: { IPAS: 4 } },
        pjokLatestEnd: 600,
        coreSubjects: [],
      },
    })
    assert.equal(relaxed.penalty, 0)
  })

  test('public pages and the sitemap use the console cache lengths', async ({ client, assert }) => {
    await setGlobalSetting('publishing.public_cache_seconds', { pages: 120, sitemap: 900 })
    const page = await visitPublic(client, '/')
    assert.equal(page.header('cache-control'), 'public, max-age=120')
    const sitemap = await visitPublic(client, '/sitemap.xml')
    assert.equal(sitemap.header('cache-control'), 'public, max-age=900')
  })
})
