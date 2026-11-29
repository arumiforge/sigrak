import type { ReactNode } from 'react'
import { Icon, type IconName } from '~/components/icon'
import { cn } from '~/lib/utils'

/**
 * Status chip: a text label plus a colour, never colour alone (design
 * system, Status labels; D-263, D-445). Tones follow the status tokens;
 * `neutral` is the grey of "Belum dimulai", "Terkirim", "Baru"; `primary`
 * marks the current or selected thing ("Sedang dipakai"). Tone names are
 * the token names (D-495): the soft tint behind, the status colour as text.
 *
 *   Lengkap → success · Belum lengkap: n → warning when late · Perlu RPM → destructive
 *   Dibaca, Diproses → info · Disahkan → success · Berubah setelah disahkan → warning
 */
export type StatusTone = 'success' | 'warning' | 'destructive' | 'info' | 'neutral' | 'primary'

export const statusToneClass: Record<StatusTone, string> = {
  success: 'border-success/30 bg-success-soft text-success',
  warning: 'border-warning/35 bg-warning-soft text-warning',
  destructive: 'border-destructive/30 bg-destructive-soft text-destructive',
  info: 'border-info/30 bg-info-soft text-info',
  neutral: 'border-border bg-card text-muted-foreground',
  primary: 'border-primary/30 bg-accent text-primary',
}

const toneIcon: Partial<Record<StatusTone, IconName>> = {
  success: 'success',
  warning: 'warning',
  destructive: 'error',
  info: 'info',
}

export function StatusChip({
  tone = 'neutral',
  children,
  icon,
  className,
}: {
  tone?: StatusTone
  children: ReactNode
  /** Show the tone's icon too (true), a given icon, or none (default). */
  icon?: boolean | IconName
  className?: string
}) {
  const iconName = icon === true ? toneIcon[tone] : icon || undefined
  return (
    <span
      data-tone={tone}
      className={cn(
        'inline-flex min-h-7 max-w-full items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs leading-tight font-semibold',
        statusToneClass[tone],
        className
      )}
    >
      {iconName && <Icon name={iconName} size={14} />}
      <span className="break-words">{children}</span>
    </span>
  )
}
