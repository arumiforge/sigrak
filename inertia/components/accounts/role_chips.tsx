import { StatusChip } from '~/components/patterns/status_chip'
import { useT } from '~/lib/i18n'
import type { AddedRoleState } from './types'

/**
 * The added roles a teacher holds (D-690) as chips. A role whose switch
 * is off for the school keeps its chip and says "Nonaktif" in words, with
 * a dashed line; "Atur peran" explains what that means.
 */
export function RoleChips({ roles }: { roles: AddedRoleState[] }) {
  const t = useT()
  if (roles.length === 0) {
    return <span className="text-muted-foreground">{t('school_roles.manage.none')}</span>
  }
  return (
    <ul className="flex flex-wrap gap-1.5" data-testid="role-chips">
      {roles.map(({ role, available }) => (
        <li key={role} className="max-w-full">
          {available ? (
            <StatusChip tone="primary">{t(`school_roles.roles.${role}`)}</StatusChip>
          ) : (
            <StatusChip tone="neutral" className="border-dashed">
              {t(`school_roles.roles.${role}`)} · {t('school_roles.inactive')}
            </StatusChip>
          )}
        </li>
      ))}
    </ul>
  )
}
