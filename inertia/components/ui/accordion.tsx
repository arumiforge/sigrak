import * as React from 'react'
import { Accordion as AccordionPrimitive } from 'radix-ui'
import { Icon } from '~/components/icon'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro accordion (`radix`, D-494; studio variants
 * `components/accordion/accordion-NN.tsx`: plain, boxed cards, icons
 * before the title, a second line) on the SIGRAK tokens. Rows are at
 * least 44 px, the chevron turns, the panel opens with the height
 * animation in `--duration-base` (instant under reduced motion). Arrow
 * keys, Home and End move between headers (Radix). `variant="card"`
 * gives each item its own card (FAQ, settings groups).
 */
function Accordion({
  className,
  variant = 'plain',
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root> & { variant?: 'plain' | 'card' }) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-variant={variant}
      className={cn(
        'group/accordion w-full',
        variant === 'card' && 'grid content-start gap-2',
        className
      )}
      {...props}
    />
  )
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(
        'border-b last:border-b-0',
        'group-data-[variant=card]/accordion:rounded-xl group-data-[variant=card]/accordion:border group-data-[variant=card]/accordion:bg-card group-data-[variant=card]/accordion:px-4 group-data-[variant=card]/accordion:shadow-xs',
        className
      )}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          'flex min-h-11 flex-1 items-center justify-between gap-4 rounded-md py-3 text-start font-semibold transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-55',
          '[&[data-state=open]>svg]:rotate-180',
          className
        )}
        {...props}
      >
        {children}
        <Icon
          name="chevron-down"
          size={18}
          className="text-muted-foreground transition-transform duration-(--duration-base)"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden text-sm duration-(--duration-base) data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
      {...props}
    >
      <div className={cn('pb-4 text-muted-foreground', className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
