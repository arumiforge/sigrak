import * as React from 'react'
import { Separator as SeparatorPrimitive } from 'radix-ui'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro separator (`radix`, D-494; studio variants
 * `components/separator/separator-NN.tsx`: vertical, with a label in the
 * middle). Decorative by default (hidden from screen readers); pass
 * `decorative={false}` when it really separates groups. With `label` it
 * becomes a line with a short text in the middle ("atau").
 */
function Separator({
  className,
  orientation = 'horizontal',
  decorative = true,
  label,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root> & { label?: React.ReactNode }) {
  if (label) {
    return (
      <div
        data-slot="separator-with-label"
        className={cn('flex items-center gap-3 text-xs text-muted-foreground', className)}
      >
        <span aria-hidden className="h-px flex-1 bg-border" />
        <span>{label}</span>
        <span aria-hidden className="h-px flex-1 bg-border" />
      </div>
    )
  }
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        'shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
        className
      )}
      {...props}
    />
  )
}

export { Separator }
