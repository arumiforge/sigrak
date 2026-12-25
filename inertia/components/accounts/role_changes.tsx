import { useRef, useState } from 'react'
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
import { ROLE_CHANGES_LIMIT, shownChanges, unreadIdsOf } from './added_roles'
import type { AddedRole } from './types'

/**
 * One role change or password reset as Log pengaturan gets it
 * (app/school_roles/events.ts): no read state.
 */
export type LoggedRoleChange = {
  publicId: string
  /** Null for `password_reset`, which is about the account and not a role. */
  role: AddedRole | null
  action: 'grant' | 'remove' | 'ended_with_teacher' | 'password_reset' | 'bk_password_reset'
  /** Null for a person the school no longer sees. */
  memberName: string | null
  actor: { kind: 'user'; name: string | null } | { kind: 'staff' } | { kind: 'system' }
  createdAt: string
}

/** The same row on Persetujuan, with whether the principal has read it. */
export type RoleChange = LoggedRoleChange & { seen: boolean }

const MARK_SEEN = '/persetujuan/perubahan-peran/tandai-dibaca'

const actionIcon: Record<RoleChange['action'], IconName> = {
  grant: 'user-add',
  remove: 'minus',
  ended_with_teacher: 'minus',
  password_reset: 'key',
  bk_password_reset: 'key',
}

/**
 * "Perubahan peran dan kata sandi" on the principal's Persetujuan
 * (RS-92 part b, D-691, D-693): who got or lost an added role, every
 * password reset by the operator, and Tim SIGRAK's reset of a Guru BK.
 * Rows are deleted 30 days after they were written. Unread rows come
 * first and say "Baru". `unread` is the school's total, the same number
 * the header badge counts; the page lists at most 100 rows, so a line
 * says how many unread ones are not listed yet. "Tandai sudah dibaca"
 * sends the ids of the unread rows on screen, and only those are marked.
 * Read rows stay as a short log until they are deleted.
 */
export function RoleChanges({ changes, unread }: { changes: RoleChange[]; unread: number }) {
  const t = useT()
  const [marking, setMarking] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const ids = unreadIdsOf(changes)
  const notListed = Math.max(0, unread - ids.length)

  return (
    <section aria-labelledby="role-changes-title" className="space-y-3" data-testid="role-changes">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <h2
            id="role-changes-title"
            ref={heading}
            tabIndex={-1}
            className="flex flex-wrap items-center gap-2 rounded-sm text-lg font-bold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {t('school_roles.changes.title')}
            {unread > 0 && (
              <StatusChip tone="info">
                {t('school_roles.changes.unread', { count: formatNumber(unread) })}
              </StatusChip>
            )}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('school_roles.changes.intro')} {t('school_roles.changes.kept_unread')}
          </p>
        </div>
        {ids.length > 0 && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            loading={marking}
            onClick={() =>
              router.post(
                MARK_SEEN,
                { ids },
                {
                  preserveScroll: true,
                  onStart: () => setMarking(true),
                  // The button goes away: keep the keyboard at this list.
                  onSuccess: () => heading.current?.focus({ preventScroll: true }),
                  onFinish: () => setMarking(false),
                }
              )
            }
            data-testid="mark-role-changes-seen"
          >
            {!marking && <Icon name="check" size={16} />}
            {t(`school_roles.changes.${marking ? 'marking' : 'mark_seen'}`)}
          </Button>
        )}
      </div>
      {notListed > 0 && (
        <p className="text-sm" data-testid="role-changes-not-listed">
          {t('school_roles.changes.not_listed', { count: formatNumber(notListed) })}
        </p>
      )}
      <RoleChangeList changes={changes} />
    </section>
  )
}

/**
 * The same rows on Log pengaturan, for the operator and the principal
 * (D-691, D-693): newest first and read only, so no row says "Baru" and nothing
 * can be marked. A full list says that it holds only the latest ones.
 */
export function RoleChangeLog({ changes }: { changes: LoggedRoleChange[] }) {
  const t = useT()
  return (
    <section
      aria-labelledby="role-change-log-title"
      className="space-y-3"
      data-testid="role-change-log"
    >
      <div>
        <h2 id="role-change-log-title" className="text-lg font-bold">
          {t('school_roles.changes.title')}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('school_roles.changes.intro')} {t('school_roles.changes.kept')}
        </p>
        {changes.length >= ROLE_CHANGES_LIMIT && (
          <p className="mt-1 text-sm" data-testid="role-change-log-limit">
            {t('school_roles.changes.latest_only', { count: formatNumber(changes.length) })}
          </p>
        )}
      </div>
      <RoleChangeList changes={changes.map((change) => ({ ...change, seen: true }))} />
    </section>
  )
}

/** The rows, with the read ones folded after the first few, or the empty state. */
function RoleChangeList({ changes }: { changes: RoleChange[] }) {
  const t = useT()
  const when = useFormatWhen()
  const [showAll, setShowAll] = useState(false)
  const shown = shownChanges(changes, showAll)
  const folded = shownChanges(changes, false).length < changes.length

  const actorOf = ({ actor }: RoleChange) =>
    actor.kind === 'user'
      ? (actor.name ?? t('school_roles.actors.former_user'))
      : t(`school_roles.actors.${actor.kind}`)

  return (
    <>
      {changes.length === 0 ? (
        <EmptyState compact icon="access" description={t('school_roles.changes.empty')} />
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-xs">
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
                    {t(
                      `school_roles.events.${change.action}`,
                      change.role ? { role: t(`school_roles.roles.${change.role}`) } : {}
                    )}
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
    </>
  )
}
