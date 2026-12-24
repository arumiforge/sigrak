import { useState } from 'react'
import { router } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import { useFormatWhen } from '~/components/configuration/change_list'
import type { IconName } from '~/components/icon'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { IconBox } from '~/components/patterns/icon_box'
import { StatusChip } from '~/components/patterns/status_chip'
import { Button } from '~/components/ui/button'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { transition } from '~/lib/motion'
import { cn } from '~/lib/utils'
import { shownChanges } from './added_roles'
import type { AddedRole } from './types'

/** `RoleChangeView` of app/school_roles/events.ts. */
export type RoleChange = {
  publicId: string
  role: AddedRole
  action: 'grant' | 'remove' | 'ended_with_teacher' | 'bk_password_reset'
  /** Null for a person the school no longer sees. */
  memberName: string | null
  actor: { kind: 'user'; name: string | null } | { kind: 'staff' } | { kind: 'system' }
  createdAt: string
  seen: boolean
}

const MARK_SEEN = '/persetujuan/perubahan-peran/tandai-dibaca'

const actionIcon: Record<RoleChange['action'], IconName> = {
  grant: 'user-add',
  remove: 'minus',
  ended_with_teacher: 'minus',
  bk_password_reset: 'key',
}

/**
 * "Perubahan peran" on the principal's Persetujuan (RS-92 part b1,
 * D-691): who got or lost an added role, and an operator's reset of a
 * Guru BK. Unread rows come first, say "Baru" and count in the header
 * badge until "Tandai sudah dibaca", which marks only what this page
 * showed (`through`). Read rows stay as a short log.
 */
export function RoleChanges({
  changes,
  through,
}: {
  changes: RoleChange[]
  through: string | null
}) {
  const t = useT()
  const when = useFormatWhen()
  const [showAll, setShowAll] = useState(false)
  const [marking, setMarking] = useState(false)
  const unread = changes.filter((change) => !change.seen).length
  const shown = shownChanges(changes, showAll)
  const folded = shownChanges(changes, false).length < changes.length

  const actorOf = ({ actor }: RoleChange) =>
    actor.kind === 'user'
      ? (actor.name ?? t('school_roles.actors.former_user'))
      : t(`school_roles.actors.${actor.kind}`)

  return (
    <section aria-labelledby="role-changes-title" className="space-y-3" data-testid="role-changes">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <h2
            id="role-changes-title"
            className="flex flex-wrap items-center gap-2 text-lg font-bold"
          >
            {t('school_roles.changes.title')}
            {unread > 0 && (
              <StatusChip tone="info">
                {t('school_roles.changes.unread', { count: formatNumber(unread) })}
              </StatusChip>
            )}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('school_roles.changes.intro')}</p>
        </div>
        {unread > 0 && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            loading={marking}
            onClick={() =>
              router.post(MARK_SEEN, through ? { through } : {}, {
                preserveScroll: true,
                onStart: () => setMarking(true),
                onFinish: () => setMarking(false),
              })
            }
            data-testid="mark-role-changes-seen"
          >
            {!marking && <Icon name="check" size={16} />}
            {t(`school_roles.changes.${marking ? 'marking' : 'mark_seen'}`)}
          </Button>
        )}
      </div>

      {changes.length === 0 ? (
        <EmptyState compact icon="access" description={t('school_roles.changes.empty')} />
      ) : (
        <ul className="divide-y rounded-xl border bg-card shadow-xs">
          <AnimatePresence initial={false}>
            {shown.map((change) => (
              <motion.li
                key={change.publicId}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={transition.fade}
                className={cn('flex items-start gap-3 p-4', !change.seen && 'bg-accent/40')}
                data-testid="role-change"
                data-seen={change.seen}
              >
                <IconBox
                  icon={actionIcon[change.action]}
                  size="sm"
                  shape="circle"
                  tone={change.seen ? 'neutral' : 'primary'}
                />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold break-words">
                    {change.memberName ?? t('school_roles.actors.former_user')}
                    {!change.seen && (
                      <StatusChip tone="info">{t('school_roles.changes.new')}</StatusChip>
                    )}
                  </p>
                  <p className="text-sm">
                    {t(`school_roles.events.${change.action}`, {
                      role: t(`school_roles.roles.${change.role}`),
                    })}
                  </p>
                  <p className="mt-0.5 text-sm break-words text-muted-foreground">
                    {t('school_roles.changes.by', { actor: actorOf(change) })} ·{' '}
                    <time dateTime={change.createdAt}>{when(change.createdAt)}</time>
                  </p>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
      {folded && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-expanded={showAll}
          onClick={() => setShowAll((now) => !now)}
          data-testid="role-changes-toggle"
        >
          <Icon name={showAll ? 'chevron-up' : 'chevron-down'} size={16} />
          {showAll
            ? t('school_roles.changes.show_less')
            : t('school_roles.changes.show_all', { count: formatNumber(changes.length) })}
        </Button>
      )}
    </section>
  )
}
