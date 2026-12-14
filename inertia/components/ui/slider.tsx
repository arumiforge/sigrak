import * as React from 'react'
import { Slider as SliderPrimitive } from 'radix-ui'
import { cn } from '~/lib/utils'

/**
 * Slider (shadcn/ui `slider`, the base of studio `slider-01`, `radix`,
 * D-494). SIGRAK changes: tokens (the track is `--input`, 3:1 against
 * the card; the range is `--primary`), the global focus outline on the
 * thumb, a 44 px hit area around the thumb (`after:` layer) and no
 * transition on the thumb, so it follows the pointer under every motion
 * setting. Arrow keys move one step, Page Up/Down ten, Home/End to the
 * ends (Radix). Always with a visible label, and with a number field
 * next to it when the exact value matters.
 */
function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbLabel,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  /** The accessible name of the thumb (the role="slider" element), e.g. the field's label. */
  thumbLabel?: string
}) {
  const values = React.useMemo(
    () => (Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min]),
    [value, defaultValue, min]
  )

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        'relative flex w-full touch-none items-center select-none data-[disabled]:opacity-55',
        'min-h-11',
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative h-2 w-full grow overflow-hidden rounded-full bg-input"
      >
        <SliderPrimitive.Range data-slot="slider-range" className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      {values.map((_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          aria-label={thumbLabel}
          className={cn(
            'relative block size-5 shrink-0 rounded-full border-2 border-primary bg-card shadow-sm',
            'after:absolute after:-inset-3 hover:ring-4 hover:ring-primary/15',
            'data-[disabled]:pointer-events-none'
          )}
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
