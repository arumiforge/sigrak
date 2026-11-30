import { AnimatePresence, motion } from 'motion/react'
import { Icon, type IconName } from '~/components/icon'
import { formatTime } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { cn } from '~/lib/utils'

/**
 * Autosave status in an editor header (interaction-patterns.md,
 * Autosave; feedback tier 0): "Menyimpan…", "Tersimpan 07.30",
 * "Belum tersimpan — koneksi terputus. Perubahan tersimpan di perangkat
 * ini.", or a failed save with "Coba lagi". Read out politely
 * (`aria-live="polite"`), never a toast per save. Each state has its own
 * icon and words; the colour only adds to them. The state machine
 * (debounce, blur, Mod+S, leave-page flush) comes with UX-06; this is
 * only what it shows.
 */
export type AutosaveState = 'idle' | 'dirty' | 'saving' | 'saved' | 'offline' | 'error'

const stateIcon: Record<Exclude<AutosaveState, 'idle'>, IconName> = {
  dirty: 'cloud-upload',
  saving: 'loading',
  saved: 'check',
  offline: 'offline',
  error: 'warning',
}

export function AutosaveStatus({
  state,
  savedAt,
  onRetry,
  className,
}: {
  state: AutosaveState
  /** When the last save finished (shown as 07.30 in WIB). */
  savedAt?: Date | string | null
  /** "Coba lagi" after a failed save. */
  onRetry?: () => void
  className?: string
}) {
  const t = useT()
  const text =
    state === 'saving'
      ? t('common.components.autosave.saving')
      : state === 'saved'
        ? savedAt
          ? t('common.components.autosave.saved_at', { time: formatTime(savedAt) })
          : t('common.components.autosave.saved')
        : state === 'dirty'
          ? t('common.components.autosave.unsaved')
          : state === 'offline'
            ? t('common.components.autosave.offline')
            : state === 'error'
              ? t('common.components.autosave.error')
              : ''

  return (
    <div
      data-slot="autosave-status"
      data-state={state}
      role="status"
      aria-live="polite"
      className={cn(
        'inline-flex min-h-8 items-center gap-2 text-xs font-medium',
        state === 'error'
          ? 'text-destructive'
          : state === 'offline'
            ? 'text-warning'
            : 'text-muted-foreground',
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {state !== 'idle' && (
          <motion.span
            key={state}
            className="inline-flex items-center gap-1.5"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={variants.fade}
          >
            <Icon
              name={stateIcon[state]}
              size={16}
              className={state === 'saved' ? 'text-success' : undefined}
            />
            <span>{text}</span>
          </motion.span>
        )}
      </AnimatePresence>
      {state === 'error' && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="relative min-h-8 rounded-md px-2 font-semibold text-primary underline-offset-4 after:absolute after:-inset-y-1.5 hover:underline"
        >
          {t('common.components.autosave.retry')}
        </button>
      )}
    </div>
  )
}
