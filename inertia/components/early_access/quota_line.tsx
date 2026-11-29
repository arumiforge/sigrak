import { StatusChip } from '~/components/patterns/status_chip'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

export type QuotaUsage = Record<
  'school' | 'teacher',
  { used: number; quota: number; full: boolean }
>

/** "Kuota sekolah: 12 dari 20 terpakai" for both kinds, with "Penuh" when full (RS-32). */
export function QuotaLine({ quota, className }: { quota: QuotaUsage; className?: string }) {
  const t = useT()
  return (
    <ul className={cn('flex flex-wrap gap-x-6 gap-y-2 text-sm', className)} data-testid="quota">
      {(['school', 'teacher'] as const).map((kind) => (
        <li key={kind} className="flex items-center gap-2">
          <span>
            {t(`early_access.console.quota_${kind}`, {
              used: quota[kind].used,
              quota: quota[kind].quota,
            })}
          </span>
          {quota[kind].full && (
            <StatusChip tone="warning">{t('early_access.console.quota_full_badge')}</StatusChip>
          )}
        </li>
      ))}
    </ul>
  )
}
