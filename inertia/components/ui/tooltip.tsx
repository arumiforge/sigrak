import * as React from 'react'
import { Tooltip as TooltipPrimitive } from 'radix-ui'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro tooltip (`radix`, D-494; studio variants
 * `components/tooltip/tooltip-NN.tsx`: sides, the arrow, a wider text
 * tooltip, the kbd hint) under the D-503 rules (design system, Tooltips,
 * popovers and hover cards):
 *
 * - only a short, non-essential hint on hover or keyboard focus: the
 *   name of an icon-only button, a truncated label, a shortcut as `kbd`
 *   ("Simpan" + <Kbd>Mod+S</Kbd>); never controls, links or the only
 *   copy of anything, because touch screens never show it;
 * - opens after 300 ms, the next one at once while moving between
 *   triggers (one `TooltipProvider` per area, or the one built into
 *   `Tooltip`); closes on Esc, blur or pointer leave;
 * - an icon-only button keeps its own `aria-label`; Radix links the
 *   tooltip with `aria-describedby`;
 * - elevation 4, 8 px from the viewport edge, flips instead of being
 *   cut off; fades and scales from the trigger side in `--duration-fast`
 *   (a fade only under reduced motion, app.css).
 *
 * The studio's animated avatar tooltip (`ui/motion-tooltip.tsx`) is not a
 * hint tooltip; avatar groups use `AvatarGroup` with names in text.
 */
const TOOLTIP_DELAY = 300

function TooltipProvider({
  delayDuration = TOOLTIP_DELAY,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  )
}

function Tooltip(props: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return (
    <TooltipProvider>
      <TooltipPrimitive.Root data-slot="tooltip" {...props} />
    </TooltipProvider>
  )
}

function TooltipTrigger(props: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  sideOffset = 6,
  arrow = true,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content> & { arrow?: boolean }) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        collisionPadding={8}
        className={cn(
          'z-50 flex w-fit max-w-64 origin-(--radix-tooltip-content-transform-origin) items-center gap-2 rounded-md bg-foreground px-2.5 py-1.5 text-xs font-medium text-pretty text-background shadow-lg',
          'duration-(--duration-fast) animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
          'data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1',
          // A kbd inside the dark tooltip.
          '[&_kbd]:border-background/30 [&_kbd]:bg-background/15 [&_kbd]:text-background',
          className
        )}
        {...props}
      >
        {children}
        {arrow && (
          <TooltipPrimitive.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground" />
        )}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

/**
 * The common case in one line: a hint for `children` (an icon-only
 * button that already has its `aria-label`).
 *
 *   <Hint label={t('common.actions.close')}><Button size="icon" aria-label=…>…</Button></Hint>
 */
function Hint({
  label,
  side,
  children,
}: {
  label: React.ReactNode
  side?: React.ComponentProps<typeof TooltipPrimitive.Content>['side']
  children: React.ReactElement
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider, Hint, TOOLTIP_DELAY }
