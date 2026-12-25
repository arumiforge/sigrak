import type { SettingEntry } from '../types.js'

/**
 * Pupil data (group `schools_users`; attendance design §12.2, D-614,
 * D-685). Labels: `resources/lang/id/setting_labels/students.json`.
 * The switches `features.student_photos` and
 * `features.student_custom_columns` (§12.3) are feature entries in
 * `../features/entries.ts`.
 */
export const studentsEntries: SettingEntry[] = [
  {
    // D-614: how many custom columns a school may keep (unarchived), checked in
    // app/students/custom_fields.ts. Tim SIGRAK sets the school value, not the school.
    key: 'students.custom_columns.max',
    type: { kind: 'count' },
    default: 5,
    levels: ['global', 'school'],
    lockable: true,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'schools_users',
  },
  {
    // D-687: the most data rows one pupil import file may hold, checked in
    // app/students/import.ts. Tim SIGRAK sets the school value, not the school.
    key: 'students.import.max_rows',
    type: { kind: 'positive_count' },
    default: 2000,
    levels: ['global', 'school'],
    lockable: true,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'schools_users',
  },
  {
    // D-696: how many years a pupil who left is kept before the record may be
    // deleted (app/students/pupil_state.ts). Nothing is deleted by itself.
    key: 'students.retention.left_years',
    type: { kind: 'positive_count' },
    default: 5,
    levels: ['global', 'school'],
    lockable: true,
    changeBy: { staff: 'settings.manage', school: 'operator' },
    ownerOnly: false,
    schoolApproval: 'principal',
    preview: 'none',
    group: 'schools_users',
  },
  {
    // D-696: how many years a row of the change log is kept, checked daily in
    // app/students/log_retention.ts; the database refuses less than one year.
    key: 'students.retention.log_years',
    type: { kind: 'positive_count' },
    default: 2,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'schools_users',
  },
]
