import * as React from 'react'
import { useInView } from 'motion/react'
import { Icon, type IconName } from '~/components/icon'
import { IconBox } from '~/components/patterns/icon_box'
import type { IconBoxTone } from '~/components/patterns/icon_box_tones'
import { countUpStart, countUpValue, COUNT_DURATION_MS } from '~/lib/count_up'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useReducedMotionPreference } from '~/lib/motion_preference'
import { cn } from '~/lib/utils'

/**
 * A number counting up from 0 once it first comes into view
 * (`--duration-count`, ease-out, tabular figures). Under reduced motion
 * (the *Animasi* switch or the device, D-503) it shows the final value
 * at once. The final value is always in the DOM as text for screen
 * readers and copying; the counting copy is hidden from them.
 */
export function CountUp({
  value,
  decimals = 0,
  format = (number) => formatNumber(number, { decimals }),
  className,
}: {
  value: number
  decimals?: number
  format?: (value: number) => string
  className?: string
}) {
  const reduced = useReducedMotionPreference()
  const ref = React.useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const [shown, setShown] = React.useState(() => countUpStart(value, reduced))

  React.useEffect(() => {
    if (!inView || reduced) return
    let frame = 0
    const started = performance.now()
    const tick = (now: number) => {
      const elapsed = now - started
      setShown(countUpValue({ to: value, elapsed, decimals }))
      if (elapsed < COUNT_DURATION_MS) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, reduced, value, decimals])

  return (
    <span ref={ref} data-slot="count-up" className={cn('tabular-nums', className)}>
      <span className="sr-only">{format(value)}</span>
      <span aria-hidden>{format(reduced ? value : shown)}</span>
    </span>
  )
}

type Trend = {
  direction: 'up' | 'down' | 'flat'
  /** The change as text, e.g. "12 %" or "3 kelas". */
  value: string
  /** Whether this direction is good news (colours the trend; the words carry it anyway). */
  good?: boolean
  /** What it is compared with, e.g. "dari minggu lalu". */
  context?: string
}

/**
 * Stat card (design system, Layouts → Stats; studio
 * `statistics-component`): an icon box, the label, the counting number,
 * the change against the last period as words with an arrow ("naik 12 %
 * dari minggu lalu", never colour alone), an optional hint and an
 * optional sparkline or progress under it (`children`). Real numbers
 * only; with no data show an empty state instead.
 */
export function StatCard({
  label,
  value,
  decimals,
  format,
  unit,
  icon,
  tone = 'primary',
  trend,
  hint,
  className,
  children,
}: {
  label: string
  value: number
  decimals?: number
  format?: (value: number) => string
  /** After the number, smaller: "kelas", "%". */
  unit?: string
  icon?: IconName
  tone?: IconBoxTone
  trend?: Trend
  hint?: React.ReactNode
  className?: string
  children?: React.ReactNode
}) {
  const t = useT()
  const trendText = trend
    ? trend.direction === 'flat'
      ? t('common.components.trend_flat')
      : t(
          trend.direction === 'up' ? 'common.components.trend_up' : 'common.components.trend_down',
          {
            value: trend.value,
          }
        )
    : null
  const trendTone =
    trend?.good === undefined || trend.direction === 'flat'
      ? 'text-muted-foreground'
      : trend.good
        ? 'text-success'
        : 'text-destructive'

  return (
    <article
      data-slot="stat-card"
      className={cn(
        'flex flex-col gap-3 rounded-xl border bg-card p-5 text-card-foreground shadow-xs',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold text-muted-foreground">{label}</h3>
        {icon && <IconBox icon={icon} tone={tone} size="md" />}
      </div>
      <p className="flex items-baseline gap-1.5">
        <CountUp
          value={value}
          decimals={decimals}
          format={format}
          className="text-3xl leading-none font-bold"
        />
        {unit && <span className="text-sm font-semibold text-muted-foreground">{unit}</span>}
      </p>
      {(trend || hint) && (
        <div className="grid gap-0.5 text-xs">
          {trend && (
            <p className={cn('inline-flex items-center gap-1 font-semibold', trendTone)}>
              {trend.direction !== 'flat' && (
                <Icon name={trend.direction === 'up' ? 'arrow-up' : 'arrow-down'} size={14} />
              )}
              <span>
                {trendText}
                {trend.context && (
                  <span className="font-normal text-muted-foreground"> {trend.context}</span>
                )}
              </span>
            </p>
          )}
          {hint && <p className="text-muted-foreground">{hint}</p>}
        </div>
      )}
      {children}
    </article>
  )
}
