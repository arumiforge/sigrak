import type { SettingEntry, SettingType } from '../types.js'

/**
 * Content and curriculum (group `content_curriculum`): calendar and
 * school year, timetable, layers and proposals, publishing, AI content
 * (settings-inventory.md).
 * Labels: `resources/lang/id/setting_labels/content_curriculum.json`.
 *
 * Readers: `#calendar/defaults` (calendar and school year),
 * `#timetable/defaults` (timetable), the area proposal and Tahun Ajaran
 * controllers (form defaults) and `#publishing/site` (public cache).
 */

const staff = { staff: 'settings.manage' } as const

/** Global and region values, staff only, Pemilik approves (D-561). */
const regional = {
  levels: ['global', 'region'],
  lockable: true,
  changeBy: staff,
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'content_curriculum',
} as const

/** Global only, staff, not lockable. */
const globalOnly = {
  levels: ['global'],
  lockable: false,
  changeBy: staff,
  ownerOnly: false,
  schoolApproval: 'none',
  preview: 'none',
  group: 'content_curriculum',
} as const

const frameType: SettingType = {
  kind: 'object',
  fields: {
    start: { kind: 'time_of_day' },
    // One row per school day; a weekday left out has no lessons.
    days: {
      kind: 'list',
      of: {
        kind: 'object',
        fields: {
          weekday: { kind: 'weekday' },
          lessons: { kind: 'count' },
          // Upacara before the first lesson; 0 for none.
          ceremony_minutes: { kind: 'count' },
        },
      },
    },
    breaks: {
      kind: 'list',
      of: {
        kind: 'object',
        fields: {
          after_lesson: { kind: 'positive_count' },
          minutes: { kind: 'duration_minutes' },
        },
      },
    },
  },
}

export const contentCurriculumEntries: SettingEntry[] = [
  /* Calendar and school year -------------------------------------------- */
  {
    key: 'school_year.default_start',
    type: { kind: 'month_day' },
    // D-259: 1 July when no academic year or FRAME item gives the first day.
    default: '07-01',
    ...regional,
  },
  {
    key: 'school_year.even_semester_default_start',
    type: { kind: 'month_day' },
    // D-259: semester 2 from 1 January in the same fallback.
    default: '01-01',
    ...regional,
  },
  {
    key: 'calendar.default_school_days_per_week',
    type: { kind: 'enum', values: [5, 6] },
    // D-323: a 6-day week without a `FRAME-school_days_per_week` item.
    default: 6,
    ...regional,
  },
  {
    key: 'calendar.exam_on_national_holiday',
    type: { kind: 'enum', values: ['error', 'warning'] },
    // D-260, D-574: an STS or SAS on a national holiday warns by default;
    // `error` refuses it. Joint leave is always refused (conflict_checker.ts).
    default: 'warning',
    ...regional,
  },
  {
    key: 'calendar.official_source_hosts',
    type: { kind: 'non_empty_list', of: { kind: 'text' } },
    // D-254: evidence must sit on a government site (`go.id` and its subdomains).
    default: ['go.id'],
    levels: ['global'],
    lockable: true,
    changeBy: {},
    ownerOnly: true,
    schoolApproval: 'none',
    preview: 'none',
    group: 'content_curriculum',
  },
  {
    key: 'school_year.copy_classes_default',
    type: { kind: 'boolean' },
    // D-242: "Salin kelas" is ticked for a new year.
    default: true,
    levels: ['global', 'school'],
    lockable: false,
    changeBy: { ...staff, school: 'operator' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'content_curriculum',
  },

  /* Timetable ------------------------------------------------------------ */
  {
    key: 'timetable.default_frame',
    type: frameType,
    // D-262: from 07.00, Mon–Thu 7 lessons, Fri 5, Sat 6, Upacara 35 minutes
    // on Monday, breaks of 15 minutes after lessons 3 and 6.
    default: {
      start: '07:00',
      days: [
        { weekday: 1, lessons: 7, ceremony_minutes: 35 },
        { weekday: 2, lessons: 7, ceremony_minutes: 0 },
        { weekday: 3, lessons: 7, ceremony_minutes: 0 },
        { weekday: 4, lessons: 7, ceremony_minutes: 0 },
        { weekday: 5, lessons: 5, ceremony_minutes: 0 },
        { weekday: 6, lessons: 6, ceremony_minutes: 0 },
      ],
      breaks: [
        { after_lesson: 3, minutes: 15 },
        { after_lesson: 6, minutes: 15 },
      ],
    },
    ...regional,
  },
  {
    key: 'timetable.default_preferences',
    type: {
      kind: 'object',
      fields: {
        max_consecutive: { kind: 'boolean' },
        pjok_morning: { kind: 'boolean' },
        core_early: { kind: 'boolean' },
        spread_week: { kind: 'boolean' },
        no_split_break: { kind: 'boolean' },
      },
    },
    // D-262: every soft preference on until the operator saves their own.
    default: {
      max_consecutive: true,
      pjok_morning: true,
      core_early: true,
      spread_week: true,
      no_split_break: true,
    },
    ...regional,
    lockable: false,
  },
  {
    key: 'timetable.max_consecutive_jp',
    type: {
      kind: 'object',
      fields: {
        default: { kind: 'positive_count' },
        by_subject: {
          kind: 'map',
          key: { kind: 'ref', to: 'subject' },
          of: { kind: 'positive_count' },
        },
      },
    },
    // D-262: at most 2 JP of a subject in a row, PJOK 3.
    default: { default: 2, by_subject: { PJOK: 3 } },
    ...regional,
    levels: ['global', 'region', 'school'],
    changeBy: { ...staff, school: 'operator' },
  },
  {
    key: 'timetable.pjok_latest_end',
    type: { kind: 'time_of_day' },
    // D-262: "PJOK pagi" wants PJOK over by 10.00.
    default: '10:00',
    ...regional,
    levels: ['global', 'region', 'school'],
    changeBy: { ...staff, school: 'operator' },
  },
  {
    key: 'timetable.core_subjects',
    type: { kind: 'list', of: { kind: 'ref', to: 'subject' } },
    // D-262: "Mapel inti pagi" names Matematika and Bahasa Indonesia.
    default: ['MTK', 'BIN'],
    ...regional,
    levels: ['global', 'school'],
    changeBy: { ...staff, school: 'operator' },
  },
  {
    key: 'timetable.weekdays',
    type: { kind: 'non_empty_list', of: { kind: 'weekday' } },
    // D-262: lessons Monday to Saturday.
    default: [1, 2, 3, 4, 5, 6],
    ...regional,
    levels: ['global', 'region', 'school'],
    changeBy: { ...staff, school: 'operator' },
    schoolApproval: 'principal',
  },
  {
    key: 'timetable.opening_minutes',
    type: { kind: 'duration_minutes' },
    // D-262: a new opening row lasts 30 minutes.
    default: 30,
    levels: ['global', 'school'],
    lockable: false,
    changeBy: { ...staff, school: 'operator' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'content_curriculum',
  },
  {
    key: 'timetable.kept_drafts',
    type: { kind: 'positive_count' },
    // D-381: ten drafts per school; older ones are deleted.
    default: 10,
    ...globalOnly,
  },
  {
    key: 'timetable.compose.default_scope',
    type: { kind: 'enum', values: ['all', 'one'] },
    // D-262: a new draft covers every class.
    default: 'all',
    ...globalOnly,
  },

  /* Layers and proposals -------------------------------------------------- */
  {
    key: 'layers.area_proposal.defaults',
    type: {
      kind: 'object',
      fields: {
        kind: { kind: 'enum', values: ['official', 'local_agreement'] },
        line: { kind: 'enum', values: ['all', 'kemendikdasmen', 'kemenag'] },
      },
    },
    // D-456, D-466: a new area package starts as a local agreement for both lines.
    default: { kind: 'local_agreement', line: 'all' },
    ...globalOnly,
  },

  /* Publishing ------------------------------------------------------------ */
  {
    key: 'limits.contact_per_ip',
    type: {
      kind: 'object',
      fields: { requests: { kind: 'positive_count' }, window: { kind: 'duration_minutes' } },
    },
    // D-479: a loose flood brake; schools share one IP. 30 per 10 minutes.
    default: { requests: 30, window: 10 },
    ...globalOnly,
  },
  {
    key: 'limits.contact_per_address',
    type: {
      kind: 'object',
      fields: { requests: { kind: 'positive_count' }, window: { kind: 'duration_minutes' } },
    },
    // D-479: the real limit, per email or WhatsApp number. 3 per hour.
    default: { requests: 3, window: 60 },
    ...globalOnly,
  },
  {
    key: 'limits.console_bulk_per_staff',
    type: { kind: 'positive_count' },
    // D-510: bulk actions (undo included) per staff member per minute.
    default: 30,
    ...globalOnly,
  },
  {
    key: 'publishing.public_cache_seconds',
    type: {
      kind: 'object',
      fields: {
        pages: { kind: 'duration_seconds' },
        sitemap: { kind: 'duration_seconds' },
      },
    },
    // D-503, D-507: public pages five minutes, sitemap.xml one hour at the edge.
    default: { pages: 300, sitemap: 3600 },
    ...globalOnly,
  },
]
