import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Icon, type IconName } from '~/components/icon'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro alert (`radix`, D-494; studio variants
 * `components/alert/alert-NN.tsx`: soft status tones with an icon, a
 * title and text, actions under the text, a close button) on the SIGRAK
 * tokens: the in-page banner of feedback tier 3 (`sigrak-feedback`,
 * docs/fondasi/feedback.md). Status colours become the status tokens;
 * each tone has its own icon and the title says the state in words, so
 * colour is never the only cue. `role="alert"` only for something that
 * just went wrong; page states use the default `role="status"` or none.
 */
const alertVariants = cva(
  [
    'relative grid w-full grid-cols-[0_1fr] items-start gap-y-1 rounded-xl border px-4 py-3.5 text-sm',
    'has-[>svg]:grid-cols-[1.25rem_1fr] has-[>svg]:gap-x-3 [&>svg]:mt-0.5 [&>svg]:text-current',
  ].join(' '),
  {
    variants: {
      variant: {
        default: 'bg-card text-card-foreground',
        info: 'border-info/30 bg-info-soft text-foreground [&>svg]:text-info',
        success: 'border-success/30 bg-success-soft text-foreground [&>svg]:text-success',
        warning: 'border-warning/35 bg-warning-soft text-foreground [&>svg]:text-warning',
        destructive:
          'border-destructive/30 bg-destructive-soft text-foreground [&>svg]:text-destructive',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

const variantIcon: Record<string, IconName> = {
  default: 'info',
  info: 'info',
  success: 'success',
  warning: 'warning',
  destructive: 'error',
}

function Alert({
  className,
  variant = 'default',
  icon,
  children,
  ...props
}: React.ComponentProps<'div'> &
  VariantProps<typeof alertVariants> & {
    /** The tone's icon (default), another icon, or none (`false`). */
    icon?: IconName | false
  }) {
  const iconName = icon === false ? null : (icon ?? variantIcon[variant ?? 'default'])
  return (
    <div
      data-slot="alert"
      data-variant={variant}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      {iconName && <Icon name={iconName} />}
      {children}
    </div>
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-title"
      className={cn('col-start-2 min-h-5 font-semibold', className)}
      {...props}
    />
  )
}

function AlertDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        'col-start-2 grid justify-items-start gap-1 text-foreground/85 [&_p]:leading-relaxed',
        className
      )}
      {...props}
    />
  )
}

/** Buttons under the text ("Coba lagi", "Lihat detail"). */
function AlertActions({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-actions"
      className={cn('col-start-2 mt-2 flex flex-wrap gap-2', className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertActions }
