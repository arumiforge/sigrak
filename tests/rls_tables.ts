/**
 * Every table with row-level security (R3-12). The static guard
 * (`tests/unit/tenancy_static_guard.spec.ts`) checks app code against
 * this list; `tests/functional/tenancy/rls_coverage.spec.ts` fails when
 * it differs from the database, so a migration that turns RLS on for a
 * new table adds the table here.
 */
export const RLS_TABLES = [
  'academic_years',
  'ai_usage_logs',
  'calendar_items',
  'calendar_snapshots',
  'catalog_items',
  'classes',
  'config_versions',
  'exam_participants',
  'exam_sessions',
  'feature_targets',
  'forum_decisions',
  'forum_meetings',
  'generation_steps',
  'generations',
  'good_practices',
  'help_request_notes',
  'help_requests',
  'invitations',
  'layer_hides',
  'layer_notices',
  'layer_packages',
  'layer_proposals',
  'problem_analyses',
  'problem_reports',
  'problems',
  'recent_items',
  'region_change_reviews',
  'school_memberships',
  'school_package_choices',
  'setting_change_items',
  'setting_change_requests',
  'setting_packages',
  'setting_values',
  'supervisor_assignments',
  'support_sessions',
  'table_views',
  'teaching_assignments',
  'timetable_drafts',
  'timetable_settings',
  'timetable_slots',
] as const
