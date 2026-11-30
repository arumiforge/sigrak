import * as React from 'react'
import { Icon } from '~/components/icon'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * Stepper for wizards and multi-step forms, from studio `ui/stepper.tsx`
 * and `components/stepper/stepper-NN.tsx` (`radix`, D-494; built there on
 * @stepperize/react, here as a plain data-driven list): numbered
 * circles joined by a line that fills as steps are done, a tick on done
 * steps, the current step ringed, titles and an optional second line;
 * horizontal on laptops, vertical (or `orientation="vertical"`) where
 * space is short.
 *
 * Accessibility: an ordered list in a `nav`, the current step with
 * `aria-current="step"`, each step's state in words for screen readers
 * ("selesai", "sedang diisi"), and "Langkah 2 dari 4" as visible text
 * above, so the state never rests on colour or the tick alone. With
 * `onStepClick`, done steps become buttons to go back to.
 */
type Step = { id: string; title: React.ReactNode; description?: React.ReactNode }

function Stepper({
  steps,
  current,
  onStepClick,
  orientation = 'horizontal',
  label,
  showCount = true,
  className,
}: {
  steps: readonly Step[]
  /** Index of the current step (0-based); steps before it count as done. */
  current: number
  /** Go back to a done step. */
  onStepClick?: (index: number) => void
  orientation?: 'horizontal' | 'vertical'
  /** Accessible name of the step list, e.g. the wizard's title. */
  label?: string
  /** "Langkah 2 dari 4" above the list. */
  showCount?: boolean
  className?: string
}) {
  const t = useT()
  const vertical = orientation === 'vertical'

  return (
    <nav aria-label={label} data-slot="stepper" className={cn('grid gap-3', className)}>
      {showCount && (
        <p className="text-sm font-semibold text-muted-foreground">
          {t('common.components.step_of', {
            current: Math.min(current + 1, steps.length),
            total: steps.length,
          })}
        </p>
      )}
      <ol className={cn('flex', vertical ? 'flex-col' : 'flex-col sm:flex-row sm:items-start')}>
        {steps.map((step, index) => {
          const done = index < current
          const active = index === current
          const last = index === steps.length - 1
          const clickable = done && onStepClick !== undefined
          const indicator = (
            <span
              className={cn(
                'relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold transition-colors',
                done && 'border-primary bg-primary text-primary-foreground',
                active && 'border-primary bg-card text-primary ring-4 ring-primary/15',
                !done && !active && 'border-input bg-card text-muted-foreground'
              )}
            >
              {done ? <Icon name="check" size={18} /> : index + 1}
            </span>
          )
          const text = (
            <span className="grid min-w-0 gap-0.5 text-start">
              <span
                className={cn('text-sm font-semibold', !done && !active && 'text-muted-foreground')}
              >
                {step.title}
              </span>
              {step.description && (
                <span className="text-xs text-muted-foreground">{step.description}</span>
              )}
              <span className="sr-only">
                {done
                  ? t('common.components.step_done')
                  : active
                    ? t('common.components.step_current')
                    : null}
              </span>
            </span>
          )

          return (
            <li
              key={step.id}
              aria-current={active ? 'step' : undefined}
              className={cn(
                'relative flex gap-3',
                vertical ? 'pb-6 last:pb-0' : 'pb-6 last:pb-0 sm:flex-1 sm:flex-col sm:pb-0',
                !last && !vertical && 'sm:pe-3'
              )}
            >
              {!last && (
                <span
                  aria-hidden
                  className={cn(
                    'absolute overflow-hidden rounded-full bg-border',
                    'start-4.25 top-10 bottom-1 w-0.5',
                    !vertical &&
                      'sm:start-11 sm:end-1 sm:top-4.25 sm:bottom-auto sm:h-0.5 sm:w-auto'
                  )}
                >
                  <span
                    className={cn(
                      'block size-full origin-top bg-primary transition-transform duration-(--duration-slow) ease-standard',
                      !vertical && 'sm:origin-left',
                      done
                        ? 'scale-100'
                        : vertical
                          ? 'scale-y-0'
                          : 'scale-y-0 sm:scale-x-0 sm:scale-y-100'
                    )}
                  />
                </span>
              )}
              {clickable ? (
                <button
                  type="button"
                  onClick={() => onStepClick(index)}
                  className={cn(
                    'flex min-h-11 items-start gap-3 rounded-lg',
                    !vertical && 'sm:flex-col'
                  )}
                >
                  {indicator}
                  {text}
                </button>
              ) : (
                <div className={cn('flex items-start gap-3', !vertical && 'sm:flex-col')}>
                  {indicator}
                  {text}
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export { Stepper, type Step }
