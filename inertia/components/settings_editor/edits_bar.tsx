import { AnimatePresence, motion } from 'motion/react'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { spring } from '~/lib/motion'
import { cn } from '~/lib/utils'

/**
 * The sticky glass bar of the settings editor (admin-panel.md §7,
 * elevation 3): "N perubahan belum disimpan", "Batal" and "Tinjau
 * perubahan". It is sticky at the end of the page, not fixed to the
 * window, so it stays over the content column whatever the sidebar
 * does; `columnClassName` lines it up with the cards on a laptop (RS-83
 * part b). It sits above the bottom navigation on phones
 * (`--table-bar-offset`, as the table's bulk bar), keeps a visible edge
 * in dark mode, and appears without sliding under reduced motion
 * (MotionConfig).
 */
export function EditsBar({
  count,
  problems,
  sending,
  disabled,
  onCancel,
  onReview,
  className,
  columnClassName,
}: {
  count: number
  /** Fields whose input does not fit its type yet. */
  problems: number
  sending: boolean
  disabled: boolean
  onCancel: () => void
  onReview: () => void
  /** The sticky row (a grid that repeats the page's columns on a laptop). */
  className?: string
  /** The cell the bar centres in (the cards column). */
  columnClassName?: string
}) {
  const t = useT()
  return (
    <div
      className={cn(
        'pointer-events-none sticky z-30 bottom-[calc(var(--table-bar-offset,1.5rem)+env(safe-area-inset-bottom))]',
        className
      )}
    >
      <div className={cn('flex justify-center', columnClassName)}>
        <AnimatePresence>
          {count > 0 && (
            <motion.div
              key="edits-bar"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={spring.smooth}
              className="mt-6 flex w-full justify-center"
            >
              <div
                role="region"
                aria-label={t('settings_editor.bar.label')}
                className="glass-strong pointer-events-auto flex w-full max-w-2xl flex-wrap items-center gap-2 rounded-2xl border border-glass-border p-2 ps-4 shadow-lg dark:border-primary/40"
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
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onCancel}
                    disabled={sending}
                  >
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
      </div>
    </div>
  )
}
