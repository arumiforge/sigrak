import * as React from 'react'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro input (`radix`, D-494; studio variants
 * `components/input/input-NN.tsx`: leading and trailing icons or text,
 * the invalid state, read-only, the file input) on the SIGRAK tokens:
 * 44 px tall, 8 px radius, `shadow-xs`, the field edge at 3:1
 * (`border-input`) and a soft ring around the global focus outline.
 *
 * Never placeholder-only: put it in a `FormField` (patterns/form_field.tsx)
 * or give it a visible `<label>`. Indonesian keyboards: pass `inputMode`
 * (`numeric` for NIK, `tel` for phone, `decimal` for scores).
 */

/** The look of every text input, select trigger and textarea. */
export const controlClass = cn(
  'block min-h-11 w-full rounded-md border border-input bg-card px-3 text-base text-foreground shadow-xs outline-none',
  'transition-colors placeholder:text-muted-foreground hover:border-foreground/70',
  'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25',
  'disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70',
  '[&[readonly]]:bg-muted/60 [&[readonly]]:hover:border-input',
  'aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/20'
)

function Input({ className, type = 'text', ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        controlClass,
        'h-11',
        'file:me-3 file:h-full file:border-0 file:bg-transparent file:text-sm file:font-semibold file:text-foreground',
        className
      )}
      {...props}
    />
  )
}

/**
 * An input with an icon or text before or after it (studio input-04…-09):
 * the adornments are decorative or buttons with their own names.
 */
function InputGroup({
  start,
  end,
  className,
  children,
}: {
  start?: React.ReactNode
  end?: React.ReactNode
  className?: string
  /** The `Input`; it gets room for the adornments. */
  children: React.ReactElement<{ className?: string }>
}) {
  return (
    <div data-slot="input-group" className={cn('relative', className)}>
      {start && (
        <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-muted-foreground has-[button]:pointer-events-auto">
          {start}
        </div>
      )}
      {React.cloneElement(children, {
        className: cn(children.props.className, start && 'ps-10', end && 'pe-12'),
      })}
      {end && (
        <div className="absolute inset-y-0 end-0 flex items-center text-muted-foreground">
          {end}
        </div>
      )}
    </div>
  )
}

export { Input, InputGroup }
