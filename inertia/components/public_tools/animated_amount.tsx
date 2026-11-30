import { useEffect, useRef, useState } from 'react'
import { countUpValue, COUNT_DURATION_MS } from '~/lib/count_up'
import { formatCurrency } from '~/lib/format'
import { useReducedMotionPreference } from '~/lib/motion_preference'
import { cn } from '~/lib/utils'

/**
 * A rupiah amount that counts from its last value to the new one when
 * it changes (design system, Motion → Numbers: `--duration-count`,
 * ease-out, tabular figures). The server and the first paint show the
 * final value; under reduced motion it changes at once. The final value
 * is always in the DOM for screen readers; the counting copy is hidden.
 */
export function AnimatedAmount({ value, className }: { value: number; className?: string }) {
  const reduced = useReducedMotionPreference()
  const [shown, setShown] = useState(value)
  const from = useRef(value)

  useEffect(() => {
    if (reduced || from.current === value) {
      from.current = value
      setShown(value)
      return
    }
    const start = from.current
    const started = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const elapsed = now - started
      const next = countUpValue({ from: start, to: value, elapsed })
      from.current = next
      setShown(next)
      if (elapsed < COUNT_DURATION_MS) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, reduced])

  return (
    <span data-slot="amount" className={cn('tabular-nums', className)}>
      <span className="sr-only">{formatCurrency(value)}</span>
      <span aria-hidden>{formatCurrency(shown)}</span>
    </span>
  )
}
