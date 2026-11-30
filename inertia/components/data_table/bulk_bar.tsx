import { AnimatePresence, motion } from 'motion/react'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { spring } from '~/lib/motion'
import { cn } from '~/lib/utils'
import type { BulkAction } from './types'

/**
 * The glass bar at the bottom while rows are selected
 * (interaction-patterns.md, Bulk actions; elevation 3): the count, the
 * actions and "Batal pilih". It sits above the bottom navigation on
 * phones (`--table-bar-offset`, set by the app layout). Under reduced
 * motion it appears without sliding.
 */
export function BulkBar<Row>({
  count,
  actions,
  busy,
  onAction,
  onClear,
}: {
  count: number
  actions: BulkAction<Row>[]
  busy: string | null
  onAction: (action: BulkAction<Row>) => void
  onClear: () => void
}) {
  const t = useT()
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          key="bulk-bar"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={spring.smooth}
          className="pointer-events-none fixed inset-x-0 z-30 flex justify-center px-4 bottom-[calc(var(--table-bar-offset,1.5rem)+env(safe-area-inset-bottom))]"
        >
          <div
            role="toolbar"
            aria-label={t('table.bulk.label')}
            className="glass-strong pointer-events-auto flex max-w-full items-center gap-1 rounded-2xl sm:gap-2 border border-glass-border p-2 shadow-lg"
            data-testid="bulk-bar"
          >
            <span className="px-2 text-sm font-semibold tabular-nums">
              {t('table.selection.selected', { count: formatNumber(count) })}
            </span>
            {actions.map((action) => (
              <Button
                key={action.id}
                type="button"
                size="sm"
                variant={action.destructive ? 'destructive-soft' : 'secondary'}
                disabled={busy !== null}
                onClick={() => onAction(action)}
                className={cn(busy === action.id && 'cursor-progress')}
              >
                {action.icon && (
                  <Icon name={busy === action.id ? 'loading' : action.icon} size={16} />
                )}
                {action.label}
              </Button>
            ))}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onClear}
              aria-label={t('table.selection.clear')}
            >
              <Icon name="close" size={16} />
              <span className="hidden sm:inline">{t('table.selection.clear')}</span>
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
