import { AnimatePresence, motion } from 'motion/react'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { spring } from '~/lib/motion'

/**
 * The sticky glass bar of the settings editor (admin-panel.md §7,
 * elevation 3): "N perubahan belum disimpan", "Batal" and "Tinjau
 * perubahan". It sits above the bottom navigation on phones
 * (`--table-bar-offset`, as the table's bulk bar) and appears without
 * sliding under reduced motion (MotionConfig).
 */
export function EditsBar({
  count,
  problems,
  sending,
  disabled,
  onCancel,
  onReview,
}: {
  count: number
  /** Fields whose input does not fit its type yet. */
  problems: number
  sending: boolean
  disabled: boolean
  onCancel: () => void
  onReview: () => void
}) {
  const t = useT()
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          key="edits-bar"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={spring.smooth}
          className="pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 bottom-[calc(var(--table-bar-offset,1.5rem)+env(safe-area-inset-bottom))]"
        >
          <div
            role="region"
            aria-label={t('settings_editor.bar.label')}
            className="glass-strong pointer-events-auto flex w-full max-w-2xl flex-wrap items-center gap-2 rounded-2xl border border-glass-border p-2 ps-4 shadow-lg"
            data-testid="edits-bar"
          >
            <p className="min-w-0 flex-1 basis-44 text-sm font-semibold" aria-live="polite">
              <span className="tabular-nums">
                {t('settings_editor.bar.count', { count: formatNumber(count) })}
              </span>
              {problems > 0 && (
                <span className="block text-xs font-medium text-destructive">
                  {t('settings_editor.bar.problems', { count: formatNumber(problems) })}
                </span>
              )}
            </p>
            <div className="ms-auto flex items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={sending}>
                {t('settings_editor.bar.cancel')}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={onReview}
                disabled={sending || disabled}
                data-testid="review-changes"
              >
                <Icon name={sending ? 'loading' : 'arrow-right'} size={16} />
                {t('settings_editor.bar.review')}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
