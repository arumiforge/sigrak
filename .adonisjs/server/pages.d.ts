import '@adonisjs/inertia/types'

import type React from 'react'
import type { Prettify } from '@adonisjs/core/types/common'

type ExtractProps<T> =
  T extends React.FC<infer Props>
    ? Prettify<Omit<Props, 'children'>>
    : T extends React.Component<infer Props>
      ? Prettify<Omit<Props, 'children'>>
      : never

declare module '@adonisjs/inertia/types' {
  export interface InertiaPages {
    'accounts/account': ExtractProps<(typeof import('../../inertia/pages/accounts/account.tsx'))['default']>
    'accounts/switch_role': ExtractProps<(typeof import('../../inertia/pages/accounts/switch_role.tsx'))['default']>
    'accounts/teachers': ExtractProps<(typeof import('../../inertia/pages/accounts/teachers.tsx'))['default']>
    'admin/calendar': ExtractProps<(typeof import('../../inertia/pages/admin/calendar.tsx'))['default']>
    'admin/home': ExtractProps<(typeof import('../../inertia/pages/admin/home.tsx'))['default']>
    'admin/layers/area_proposals': ExtractProps<(typeof import('../../inertia/pages/admin/layers/area_proposals.tsx'))['default']>
    'admin/region_changes': ExtractProps<(typeof import('../../inertia/pages/admin/region_changes.tsx'))['default']>
    'admin/school_directory': ExtractProps<(typeof import('../../inertia/pages/admin/school_directory.tsx'))['default']>
    'announcements/index': ExtractProps<(typeof import('../../inertia/pages/announcements/index.tsx'))['default']>
    'announcements/show': ExtractProps<(typeof import('../../inertia/pages/announcements/show.tsx'))['default']>
    'auth/confirm_email': ExtractProps<(typeof import('../../inertia/pages/auth/confirm_email.tsx'))['default']>
    'auth/early_access_apply': ExtractProps<(typeof import('../../inertia/pages/auth/early_access_apply.tsx'))['default']>
    'auth/early_access_invitation': ExtractProps<(typeof import('../../inertia/pages/auth/early_access_invitation.tsx'))['default']>
    'auth/early_access_sent': ExtractProps<(typeof import('../../inertia/pages/auth/early_access_sent.tsx'))['default']>
    'auth/first_password': ExtractProps<(typeof import('../../inertia/pages/auth/first_password.tsx'))['default']>
    'auth/forgot_password': ExtractProps<(typeof import('../../inertia/pages/auth/forgot_password.tsx'))['default']>
    'auth/invitation': ExtractProps<(typeof import('../../inertia/pages/auth/invitation.tsx'))['default']>
    'auth/login': ExtractProps<(typeof import('../../inertia/pages/auth/login.tsx'))['default']>
    'auth/reset_password': ExtractProps<(typeof import('../../inertia/pages/auth/reset_password.tsx'))['default']>
    'auth/sign_up': ExtractProps<(typeof import('../../inertia/pages/auth/sign_up.tsx'))['default']>
    'auth/two_factor_challenge': ExtractProps<(typeof import('../../inertia/pages/auth/two_factor_challenge.tsx'))['default']>
    'console/access_matrix': ExtractProps<(typeof import('../../inertia/pages/console/access_matrix.tsx'))['default']>
    'console/account': ExtractProps<(typeof import('../../inertia/pages/console/account.tsx'))['default']>
    'console/activity_log': ExtractProps<(typeof import('../../inertia/pages/console/activity_log.tsx'))['default']>
    'console/ai_models': ExtractProps<(typeof import('../../inertia/pages/console/ai_models.tsx'))['default']>
    'console/announcement_form': ExtractProps<(typeof import('../../inertia/pages/console/announcement_form.tsx'))['default']>
    'console/announcements': ExtractProps<(typeof import('../../inertia/pages/console/announcements.tsx'))['default']>
    'console/approval': ExtractProps<(typeof import('../../inertia/pages/console/approval.tsx'))['default']>
    'console/approvals': ExtractProps<(typeof import('../../inertia/pages/console/approvals.tsx'))['default']>
    'console/community_links': ExtractProps<(typeof import('../../inertia/pages/console/community_links.tsx'))['default']>
    'console/contact_message': ExtractProps<(typeof import('../../inertia/pages/console/contact_message.tsx'))['default']>
    'console/contact_messages': ExtractProps<(typeof import('../../inertia/pages/console/contact_messages.tsx'))['default']>
    'console/curriculum/compare': ExtractProps<(typeof import('../../inertia/pages/console/curriculum/compare.tsx'))['default']>
    'console/curriculum/impact': ExtractProps<(typeof import('../../inertia/pages/console/curriculum/impact.tsx'))['default']>
    'console/curriculum/version': ExtractProps<(typeof import('../../inertia/pages/console/curriculum/version.tsx'))['default']>
    'console/curriculum/versions': ExtractProps<(typeof import('../../inertia/pages/console/curriculum/versions.tsx'))['default']>
    'console/early_access_application': ExtractProps<(typeof import('../../inertia/pages/console/early_access_application.tsx'))['default']>
    'console/early_access_invitations': ExtractProps<(typeof import('../../inertia/pages/console/early_access_invitations.tsx'))['default']>
    'console/early_access': ExtractProps<(typeof import('../../inertia/pages/console/early_access.tsx'))['default']>
    'console/event_form': ExtractProps<(typeof import('../../inertia/pages/console/event_form.tsx'))['default']>
    'console/events': ExtractProps<(typeof import('../../inertia/pages/console/events.tsx'))['default']>
    'console/feature': ExtractProps<(typeof import('../../inertia/pages/console/feature.tsx'))['default']>
    'console/features': ExtractProps<(typeof import('../../inertia/pages/console/features.tsx'))['default']>
    'console/forum_meeting': ExtractProps<(typeof import('../../inertia/pages/console/forum_meeting.tsx'))['default']>
    'console/forum_meetings': ExtractProps<(typeof import('../../inertia/pages/console/forum_meetings.tsx'))['default']>
    'console/good_practices': ExtractProps<(typeof import('../../inertia/pages/console/good_practices.tsx'))['default']>
    'console/help_request': ExtractProps<(typeof import('../../inertia/pages/console/help_request.tsx'))['default']>
    'console/help_requests': ExtractProps<(typeof import('../../inertia/pages/console/help_requests.tsx'))['default']>
    'console/integrations': ExtractProps<(typeof import('../../inertia/pages/console/integrations.tsx'))['default']>
    'console/ip_allowlist': ExtractProps<(typeof import('../../inertia/pages/console/ip_allowlist.tsx'))['default']>
    'console/legal_document_form': ExtractProps<(typeof import('../../inertia/pages/console/legal_document_form.tsx'))['default']>
    'console/legal_pages': ExtractProps<(typeof import('../../inertia/pages/console/legal_pages.tsx'))['default']>
    'console/map_trial': ExtractProps<(typeof import('../../inertia/pages/console/map_trial.tsx'))['default']>
    'console/problem': ExtractProps<(typeof import('../../inertia/pages/console/problem.tsx'))['default']>
    'console/problems': ExtractProps<(typeof import('../../inertia/pages/console/problems.tsx'))['default']>
    'console/school': ExtractProps<(typeof import('../../inertia/pages/console/school.tsx'))['default']>
    'console/schools': ExtractProps<(typeof import('../../inertia/pages/console/schools.tsx'))['default']>
    'console/setting_change_summary': ExtractProps<(typeof import('../../inertia/pages/console/setting_change_summary.tsx'))['default']>
    'console/setting_history': ExtractProps<(typeof import('../../inertia/pages/console/setting_history.tsx'))['default']>
    'console/setting_packages': ExtractProps<(typeof import('../../inertia/pages/console/setting_packages.tsx'))['default']>
    'console/settings': ExtractProps<(typeof import('../../inertia/pages/console/settings.tsx'))['default']>
    'console/staff_member': ExtractProps<(typeof import('../../inertia/pages/console/staff_member.tsx'))['default']>
    'console/staff': ExtractProps<(typeof import('../../inertia/pages/console/staff.tsx'))['default']>
    'console/stories': ExtractProps<(typeof import('../../inertia/pages/console/stories.tsx'))['default']>
    'console/story_form': ExtractProps<(typeof import('../../inertia/pages/console/story_form.tsx'))['default']>
    'console/support_sessions': ExtractProps<(typeof import('../../inertia/pages/console/support_sessions.tsx'))['default']>
    'console/support_view': ExtractProps<(typeof import('../../inertia/pages/console/support_view.tsx'))['default']>
    'console/system_health': ExtractProps<(typeof import('../../inertia/pages/console/system_health.tsx'))['default']>
    'console/template_edit': ExtractProps<(typeof import('../../inertia/pages/console/template_edit.tsx'))['default']>
    'console/templates': ExtractProps<(typeof import('../../inertia/pages/console/templates.tsx'))['default']>
    'console/texts': ExtractProps<(typeof import('../../inertia/pages/console/texts.tsx'))['default']>
    'console/two_factor_setup': ExtractProps<(typeof import('../../inertia/pages/console/two_factor_setup.tsx'))['default']>
    'console/users': ExtractProps<(typeof import('../../inertia/pages/console/users.tsx'))['default']>
    'dev/components': ExtractProps<(typeof import('../../inertia/pages/dev/components.tsx'))['default']>
    'errors/error': ExtractProps<(typeof import('../../inertia/pages/errors/error.tsx'))['default']>
    'exam/home': ExtractProps<(typeof import('../../inertia/pages/exam/home.tsx'))['default']>
    'help/ask': ExtractProps<(typeof import('../../inertia/pages/help/ask.tsx'))['default']>
    'help/mine': ExtractProps<(typeof import('../../inertia/pages/help/mine.tsx'))['default']>
    'help/request': ExtractProps<(typeof import('../../inertia/pages/help/request.tsx'))['default']>
    'public/about': ExtractProps<(typeof import('../../inertia/pages/public/about.tsx'))['default']>
    'public/ai_policy': ExtractProps<(typeof import('../../inertia/pages/public/ai_policy.tsx'))['default']>
    'public/announcements': ExtractProps<(typeof import('../../inertia/pages/public/announcements.tsx'))['default']>
    'public/article': ExtractProps<(typeof import('../../inertia/pages/public/article.tsx'))['default']>
    'public/contact': ExtractProps<(typeof import('../../inertia/pages/public/contact.tsx'))['default']>
    'public/demo': ExtractProps<(typeof import('../../inertia/pages/public/demo.tsx'))['default']>
    'public/events': ExtractProps<(typeof import('../../inertia/pages/public/events.tsx'))['default']>
    'public/features': ExtractProps<(typeof import('../../inertia/pages/public/features.tsx'))['default']>
    'public/for_operators': ExtractProps<(typeof import('../../inertia/pages/public/for_operators.tsx'))['default']>
    'public/for_principals': ExtractProps<(typeof import('../../inertia/pages/public/for_principals.tsx'))['default']>
    'public/for_supervisors': ExtractProps<(typeof import('../../inertia/pages/public/for_supervisors.tsx'))['default']>
    'public/for_teachers': ExtractProps<(typeof import('../../inertia/pages/public/for_teachers.tsx'))['default']>
    'public/help': ExtractProps<(typeof import('../../inertia/pages/public/help.tsx'))['default']>
    'public/home': ExtractProps<(typeof import('../../inertia/pages/public/home.tsx'))['default']>
    'public/legal': ExtractProps<(typeof import('../../inertia/pages/public/legal.tsx'))['default']>
    'public/level_madrasah': ExtractProps<(typeof import('../../inertia/pages/public/level_madrasah.tsx'))['default']>
    'public/level_sd': ExtractProps<(typeof import('../../inertia/pages/public/level_sd.tsx'))['default']>
    'public/not_found': ExtractProps<(typeof import('../../inertia/pages/public/not_found.tsx'))['default']>
    'public/pricing_calculator': ExtractProps<(typeof import('../../inertia/pages/public/pricing_calculator.tsx'))['default']>
    'public/pricing': ExtractProps<(typeof import('../../inertia/pages/public/pricing.tsx'))['default']>
    'public/security': ExtractProps<(typeof import('../../inertia/pages/public/security.tsx'))['default']>
    'public/stories': ExtractProps<(typeof import('../../inertia/pages/public/stories.tsx'))['default']>
    'school_year/academic_year_edit': ExtractProps<(typeof import('../../inertia/pages/school_year/academic_year_edit.tsx'))['default']>
    'school_year/academic_years': ExtractProps<(typeof import('../../inertia/pages/school_year/academic_years.tsx'))['default']>
    'school_year/class': ExtractProps<(typeof import('../../inertia/pages/school_year/class.tsx'))['default']>
    'school_year/classes': ExtractProps<(typeof import('../../inertia/pages/school_year/classes.tsx'))['default']>
    'school/ai_demo': ExtractProps<(typeof import('../../inertia/pages/school/ai_demo.tsx'))['default']>
    'school/approvals': ExtractProps<(typeof import('../../inertia/pages/school/approvals.tsx'))['default']>
    'school/calendar': ExtractProps<(typeof import('../../inertia/pages/school/calendar.tsx'))['default']>
    'school/layers/extracurriculars': ExtractProps<(typeof import('../../inertia/pages/school/layers/extracurriculars.tsx'))['default']>
    'school/layers/packages': ExtractProps<(typeof import('../../inertia/pages/school/layers/packages.tsx'))['default']>
    'school/layers/proposals': ExtractProps<(typeof import('../../inertia/pages/school/layers/proposals.tsx'))['default']>
    'school/school_roles': ExtractProps<(typeof import('../../inertia/pages/school/school_roles.tsx'))['default']>
    'school/setting_change_summary': ExtractProps<(typeof import('../../inertia/pages/school/setting_change_summary.tsx'))['default']>
    'school/setting_log': ExtractProps<(typeof import('../../inertia/pages/school/setting_log.tsx'))['default']>
    'school/settings_print': ExtractProps<(typeof import('../../inertia/pages/school/settings_print.tsx'))['default']>
    'school/settings': ExtractProps<(typeof import('../../inertia/pages/school/settings.tsx'))['default']>
    'students/import': ExtractProps<(typeof import('../../inertia/pages/students/import.tsx'))['default']>
    'timetable/class': ExtractProps<(typeof import('../../inertia/pages/timetable/class.tsx'))['default']>
    'timetable/compose': ExtractProps<(typeof import('../../inertia/pages/timetable/compose.tsx'))['default']>
    'timetable/draft': ExtractProps<(typeof import('../../inertia/pages/timetable/draft.tsx'))['default']>
    'timetable/index': ExtractProps<(typeof import('../../inertia/pages/timetable/index.tsx'))['default']>
    'timetable/mine': ExtractProps<(typeof import('../../inertia/pages/timetable/mine.tsx'))['default']>
  }
}
