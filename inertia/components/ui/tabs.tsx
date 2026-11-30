import * as React from 'react'
import { LayoutGroup, motion } from 'motion/react'
import { Tabs as TabsPrimitive } from 'radix-ui'
import { spring, variants } from '~/lib/motion'
import { cn } from '~/lib/utils'

/**
 * Tabs with a moving indicator (design system, Navigation: `motion-tabs`).
 * The look and motion come from studio `ui/motion-tabs.tsx` and
 * `ui/motion-highlight.tsx` (`radix`, D-494): a segmented list on a muted
 * track whose active pill slides to the chosen tab with the `snappy`
 * spring. The behaviour stays on the Radix Tabs primitive instead of the
 * studio's hand-made buttons, so the arrow keys, Home/End,
 * `aria-selected` and `aria-controls` work (WCAG 2.2). Panels fade up
 * on change; under reduced motion MotionConfig drops the movement.
 *
 * Variants: `pill` (default, segmented) and `line` (an underline that
 * slides, for page sections). Triggers are 44 px tall on phones.
 */
type TabsVariant = 'pill' | 'line'

const TabsContext = React.createContext<{ value: string | undefined; variant: TabsVariant }>({
  value: undefined,
  variant: 'pill',
})

function Tabs({
  className,
  value: valueProp,
  defaultValue,
  onValueChange,
  variant = 'pill',
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root> & { variant?: TabsVariant }) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const value = valueProp ?? uncontrolled
  const id = React.useId()

  return (
    <TabsContext.Provider value={{ value, variant }}>
      <LayoutGroup id={id}>
        <TabsPrimitive.Root
          data-slot="tabs"
          data-variant={variant}
          value={value}
          onValueChange={(next) => {
            if (valueProp === undefined) setUncontrolled(next)
            onValueChange?.(next)
          }}
          className={cn('flex flex-col gap-3', className)}
          {...props}
        />
      </LayoutGroup>
    </TabsContext.Provider>
  )
}

function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  const { variant } = React.useContext(TabsContext)
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        'inline-flex w-fit max-w-full items-center overflow-x-auto text-muted-foreground',
        variant === 'pill' ? 'gap-1 rounded-lg bg-muted p-1' : 'gap-4 border-b',
        className
      )}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  children,
  value,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const context = React.useContext(TabsContext)
  const active = context.value === value

  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      value={value}
      className={cn(
        'relative inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 text-sm font-semibold whitespace-nowrap',
        'transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-55',
        'data-[state=active]:text-foreground',
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
        context.variant === 'pill' ? 'rounded-md px-3 md:min-h-9' : 'px-1 pb-2.5 md:min-h-10',
        className
      )}
      {...props}
    >
      {active && (
        <motion.span
          layoutId="tabs-indicator"
          aria-hidden
          transition={spring.snappy}
          className={cn(
            'absolute',
            context.variant === 'pill'
              ? 'inset-0 rounded-md bg-card shadow-sm'
              : 'inset-x-0 -bottom-px h-0.5 rounded-full bg-primary'
          )}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </TabsPrimitive.Trigger>
  )
}

function TabsContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn('rounded-md', className)}
      {...props}
    >
      <motion.div initial="hidden" animate="visible" variants={variants.fadeUp}>
        {children}
      </motion.div>
    </TabsPrimitive.Content>
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
