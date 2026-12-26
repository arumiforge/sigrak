import type { IconName } from '~/components/icon'
import type { StatusTone } from '~/components/patterns/status_chip'
import { formatDate, parseDate, toIsoDate } from '~/lib/dates'
import { formatTime, toJakartaDate } from '~/lib/format'
import { useT } from '~/lib/i18n'

/** What the pupil page and the three draft pages share (RS-91 part c1, D-695). */

export type Kind = 'enter' | 'leave' | 'move' | 'wrong_input' | 'delete'
export type Status = 'draft' | 'submitted' | 'returned' | 'applied'
export type MovementReason =
  | 'transferred_out'
  | 'left'
  | 'deceased'
  | 'other'
  | 'retention_over'
  | 'wrong_input'
  | 'parent_request'
  | 'never_placed'

/** The first enrolment that has not started, which a leaving before the first day cancels. */
export type PlannedStart = {
  className: string
  /** `YYYY-MM-DD` */
  startsOn: string
}

export type MovementItem = {
  publicId: string
  kind: Kind
  status: Status
  pupil: { publicId: string; name: string; nis: string | null }
  fromClass: string | null
  toClass: string | null
  /** `YYYY-MM-DD` */
  effectiveOn: string | null
  reason: MovementReason | null
  /** ISO time */
  updatedAt: string
}

export const PUPILS = '/murid'
export const DRAFTS = '/murid/draf'
/** The longest note the server takes. */
export const NOTE_MAX = 500

const KIND_QUERY: Record<Kind, string> = {
  enter: 'masuk',
  leave: 'keluar',
  move: 'pindah',
  wrong_input: 'salah-input',
  delete: 'hapus',
}

export const pupilPath = (publicId: string) => `${PUPILS}/${publicId}`
export const draftPath = (publicId: string) => `${DRAFTS}/${publicId}`
export const newDraftPath = (pupil: string, kind: Kind) =>
  `${PUPILS}/${pupil}/draf/buat?jenis=${KIND_QUERY[kind]}`

export const kindIcon: Record<Kind, IconName> = {
  enter: 'user-add',
  leave: 'logout',
  move: 'switch',
  wrong_input: 'undo',
  delete: 'delete',
}

export const statusLook: Record<Status, { tone: StatusTone; icon: IconName }> = {
  draft: { tone: 'neutral', icon: 'edit' },
  submitted: { tone: 'info', icon: 'info' },
  returned: { tone: 'warning', icon: 'warning' },
  applied: { tone: 'success', icon: 'success' },
}

const dayBefore = (iso: string) => {
  const date = parseDate(iso)
  date.setUTCDate(date.getUTCDate() - 1)
  return toIsoDate(date)
}

/** "26 Desember 2026 pukul 10.30" of an ISO time. */
export function useWhen() {
  const t = useT()
  return (iso: string) =>
    t('students.movements.when', {
      date: formatDate(toJakartaDate(iso)),
      time: formatTime(iso),
    })
}

/**
 * What setting a draft does, in sentences with their dates: under the
 * form, on the draft's page and in the confirmation. Empty while the
 * form still misses the class or the date.
 */
export function useOutcome() {
  const t = useT()
  return (draft: {
    kind: Kind
    fromClass: string | null
    toClass: string | null
    effectiveOn: string | null
    /** `leave` before the first day. */
    planned: PlannedStart | null
  }): string[] => {
    const { kind, fromClass, toClass, effectiveOn, planned } = draft
    if (kind === 'wrong_input') return [t('students.movements.effects.wrong_input')]
    if (kind === 'delete') {
      return [t('students.movements.effects.delete'), t('students.movements.effects.delete_final')]
    }
    if (kind === 'leave' && planned) {
      return [
        t('students.movements.effects.leave_planned', {
          class: planned.className,
          date: formatDate(planned.startsOn),
        }),
        t('students.movements.effects.leave_planned_rest'),
      ]
    }
    if (!effectiveOn) return []
    const date = formatDate(effectiveOn)
    if (kind === 'leave') return [t('students.movements.effects.leave', { date })]
    if (!toClass) return []
    const lines = [t(`students.movements.effects.${kind}`, { class: toClass, date })]
    if (kind === 'move' && fromClass) {
      lines.push(
        t('students.movements.effects.move_from', {
          from: fromClass,
          date: formatDate(dayBefore(effectiveOn)),
        })
      )
    }
    return lines
  }
}
