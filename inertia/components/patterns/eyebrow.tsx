import type { ReactNode } from 'react'
import { Icon, type IconName } from '~/components/icon'
import { cn } from '~/lib/utils'

/**
 * Eyebrow: a short line (at most four words) above a heading that names
 * the area or step ("Langkah 2 dari 4", "Asesmen", "Baru"); design
 * system, Eyebrows and badges. 13 px, weight 600, uppercase with
 * 0.06 em tracking through CSS only, so the copy stays in sentence case
 * and screen readers read it normally. A `<p>` before the heading inside
 * the same `<hgroup>` or `<header>`, never part of the heading itself:
 *
 *   <hgroup><Eyebrow>Asesmen</Eyebrow><h2>Nilai kelas 4A</h2></hgroup>
 */
export function Eyebrow({
  children,
  tone = 'primary',
  icon,
  className,
}: {
  children: ReactNode
  tone?: 'primary' | 'muted'
  icon?: IconName
  className?: string
}) {
  return (
    <p
      data-slot="eyebrow"
      className={cn(
        'mb-1 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.06em] uppercase',
        tone === 'primary' ? 'text-primary' : 'text-muted-foreground',
        className
      )}
    >
      {icon && <Icon name={icon} size={14} />}
      {children}
    </p>
  )
}
