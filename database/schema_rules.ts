import { type SchemaRules } from '@adonisjs/lucid/types/schema_generator'

/**
 * Rules for the generated database/schema.ts. bigint ids are parsed as
 * numbers (see config/database.ts); they stay far below 2^53.
 */
export default {
  types: {
    bigint: { tsType: 'number', decorators: [{ name: '@column' }] },
  },
  primaryKey: (_table, primaryKeys, columns) =>
    primaryKeys[0]
      ? {
          columnName: primaryKeys[0],
          columnInfo: {
            // Text keys (school_levels.code, curriculum_phases.code) stay strings.
            tsType: /char|text/.test(columns[primaryKeys[0]]?.type ?? '') ? 'string' : 'number',
            decorators: [{ name: '@column', args: { isPrimary: true } }],
          },
        }
      : undefined,
  columns: {
    password: { tsType: 'string', decorators: [{ name: '@column', args: { serializeAs: null } }] },
    joint_leave_school_days: { tsType: 'string[]', decorators: [{ name: '@column' }] },
    meta: { tsType: 'Record<string, unknown>', decorators: [{ name: '@column' }] },
    specification: { tsType: 'Record<string, unknown>', decorators: [{ name: '@column' }] },
    error_meta: { tsType: 'Record<string, unknown>', decorators: [{ name: '@column' }] },
    output: { tsType: 'Record<string, unknown>', decorators: [{ name: '@column' }] },
    secret: { tsType: 'string', decorators: [{ name: '@column', args: { serializeAs: null } }] },
    token_hash: {
      tsType: 'string',
      decorators: [{ name: '@column', args: { serializeAs: null } }],
    },
    value: { tsType: 'unknown', decorators: [{ name: '@column' }] },
    changes: { tsType: 'Record<string, unknown>', decorators: [{ name: '@column' }] },
    // Staff scopes (D-338): bigint[] arrives as strings; StaffRoleAssignment converts them.
    region_ids: { tsType: 'number[]', decorators: [{ name: '@column' }] },
    school_ids: { tsType: 'number[]', decorators: [{ name: '@column' }] },
    levels: { tsType: 'string[]', decorators: [{ name: '@column' }] },
    fields: { tsType: 'string[]', decorators: [{ name: '@column' }] },
    // Curriculum console (R2-08): staff who imported into a version; CurriculumVersion converts them.
    imported_by_ids: { tsType: 'number[]', decorators: [{ name: '@column' }] },
    // Data review portions (RS-62): bigint[] arrives as strings; the model converts it.
    prepared_by_ids: { tsType: 'number[]', decorators: [{ name: '@column' }] },
    used_by_levels: { tsType: 'string[]', decorators: [{ name: '@column' }] },
    version_codes: { tsType: 'string[]', decorators: [{ name: '@column' }] },
    // Kabar targets (D-319, R2-05): bigint[] arrives as strings; Announcement converts them.
    target_region_ids: { tsType: 'number[]', decorators: [{ name: '@column' }] },
    target_school_ids: { tsType: 'number[]', decorators: [{ name: '@column' }] },
    target_levels: { tsType: 'string[]', decorators: [{ name: '@column' }] },
    target_roles: { tsType: 'string[]', decorators: [{ name: '@column' }] },
    // Saved table views (UX-05): the checked view JSON; app/table_views/view_state.ts reads it.
    state: { tsType: 'Record<string, unknown>', decorators: [{ name: '@column' }] },
  },
  tables: {
    // Data review verdicts (RS-62): `{ version, items }`, checked by the data review service.
    data_reviews: {
      columns: {
        checklist: { tsType: 'Record<string, unknown>', decorators: [{ name: '@column' }] },
      },
    },
    // Feature switches (RS-74): `state` is a plain varchar `on` / `off`, not the view JSON above.
    feature_targets: {
      columns: {
        state: { tsType: `'on' | 'off'`, decorators: [{ name: '@column' }] },
      },
    },
    // Pupil records (RS-91, D-685): religion (D-036), the parent's number (D-608), the
    // address and the birth date never leave through serialize(); presenters pick fields.
    students: {
      columns: {
        parent_whatsapp: {
          tsType: 'string',
          decorators: [{ name: '@column', args: { serializeAs: null } }],
        },
        religion: {
          tsType: 'string',
          decorators: [{ name: '@column', args: { serializeAs: null } }],
        },
        address: {
          tsType: 'string',
          decorators: [{ name: '@column', args: { serializeAs: null } }],
        },
        birth_date: {
          tsType: 'DateTime',
          imports: [{ source: 'luxon', namedImports: ['DateTime'] }],
          decorators: [{ name: '@column.date', args: { serializeAs: null } }],
        },
      },
    },
    // Custom pupil columns (RS-91): the value is plain text, not the settings JSON above.
    student_custom_values: {
      columns: {
        value: { tsType: 'string', decorators: [{ name: '@column' }] },
      },
    },
    student_custom_fields: {
      columns: {
        choices: { tsType: 'string[]', decorators: [{ name: '@column' }] },
      },
    },
  },
} satisfies SchemaRules
