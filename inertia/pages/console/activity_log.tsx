import {
  ActivityFilters,
  ActivityViews,
  type FilterOption,
} from '~/components/activity/activity_filters'
import { ActivityLog } from '~/components/activity/activity_log'
import { PageHeader } from '~/components/patterns/page_header'
import { actionText } from '~/components/staff/action_label'
import {
  activeLogFilterCount,
  activityPageOf,
  LOG_PATH,
  logFiltersOf,
  logHref,
  type ActivityPage,
} from '~/lib/console_resource'
import { useT } from '~/lib/i18n'

type Props = {
  /** The filters in force (part c contract), with the chosen school's name for its field. */
  filters: {
    staff: number | null
    action: string
    from: string
    to: string
    school: number | null
    schoolName?: string | null
    type: string
    context: string
  }
  activity: ActivityPage
  staffOptions: { id: number; name: string }[]
  /** Kinds of change: keys (worded by `staff.audit.actions`) or value and label pairs. */
  actions: (string | FilterOption)[]
  types?: FilterOption[]
}

/**
 * Konsol /log-aktivitas (R2-01, admin-panel.md §10, D-591): every
 * logged change, newest first, filtered on the server by staff, kind
 * of change, WIB dates, school, data type and level (Nasional,
 * Wilayah, Sekolah), with saved views. A row opens its detail on the
 * side (a bottom sheet on phones): old and new values, who approved,
 * the usulan, and "Pulihkan" where a value can come back. Ability
 * `audit.view`; read-only apart from restore, which goes through the
 * Ringkasan perubahan.
 */
export default function ConsoleActivityLog({
  filters: rawFilters,
  activity: rawActivity,
  staffOptions,
  actions,
  types = [],
}: Props) {
  const t = useT()
  const filters = logFiltersOf(rawFilters)
  const schoolName =
    filters.school !== null && typeof rawFilters?.schoolName === 'string'
      ? rawFilters.schoolName
      : null
  const activity = activityPageOf(rawActivity)
  const actionOptions = actions.map((action) =>
    typeof action === 'string' ? { value: action, label: actionText(t, action) } : action
  )

  return (
    <>
      <PageHeader
        title={t('staff.audit.title')}
        description={t('staff.audit.intro')}
        actions={<ActivityViews filters={filters} />}
      />
      <ActivityFilters
        key={logHref(filters)}
        filters={filters}
        schoolName={schoolName}
        staffOptions={staffOptions}
        actionOptions={actionOptions}
        typeOptions={types}
      />
      <ActivityLog
        activity={activity}
        pageHref={(page) => logHref(filters, page)}
        caption={t('staff.audit.title')}
        filtered={activeLogFilterCount(filters) > 0}
        clearHref={LOG_PATH}
        showPlace
        typeLabels={Object.fromEntries(types.map((type) => [type.value, type.label]))}
      />
    </>
  )
}
