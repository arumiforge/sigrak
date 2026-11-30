import * as React from 'react'
import { Icon } from '~/components/icon'
import { useT } from '~/lib/i18n'
import { resizeSizes } from '~/lib/panel_sizes'
import { cn } from '~/lib/utils'

/**
 * Resizable panes for multi-pane work screens on laptops (design system,
 * Layouts: list on the left, detail on the right; studio
 * `components/resizable/resizable-NN.tsx`, `radix`, D-494, which uses
 * react-resizable-panels; SIGRAK keeps its look with a small built-in
 * version instead of another package). Two or more panels share the
 * space in percent; a handle between two panels moves with the pointer
 * or with the arrow keys (10 % with Shift, Home/End to the limits). The
 * handle is a WAI-ARIA window splitter: `role="separator"` with the
 * left panel's size as its value, focusable, 44 px wide to grab.
 *
 *   <ResizablePanelGroup defaultSizes={[35, 65]} minSizes={[25, 40]}>
 *     <ResizablePanel>…</ResizablePanel>
 *     <ResizableHandle />
 *     <ResizablePanel>…</ResizablePanel>
 *   </ResizablePanelGroup>
 */
type Direction = 'horizontal' | 'vertical'

type GroupContext = {
  direction: Direction
  sizes: number[]
  minSizes: number[]
  resize: (handle: number, delta: number) => void
  setEdge: (handle: number, edge: 'min' | 'max') => void
  groupRef: React.RefObject<HTMLDivElement | null>
}

const ResizableContext = React.createContext<GroupContext | null>(null)

function useGroup() {
  const context = React.useContext(ResizableContext)
  if (!context) throw new Error('Resizable parts must sit inside ResizablePanelGroup')
  return context
}

function ResizablePanelGroup({
  direction = 'horizontal',
  defaultSizes,
  minSizes = [],
  onSizesChange,
  className,
  children,
}: {
  direction?: Direction
  /** Start sizes in percent, one per panel, adding up to 100. */
  defaultSizes: number[]
  /** Smallest sizes in percent, one per panel. */
  minSizes?: number[]
  onSizesChange?: (sizes: number[]) => void
  className?: string
  children: React.ReactNode
}) {
  const [sizes, setSizes] = React.useState(defaultSizes)
  const groupRef = React.useRef<HTMLDivElement>(null)

  const changed = React.useRef(false)
  React.useEffect(() => {
    if (changed.current) onSizesChange?.(sizes)
  }, [sizes, onSizesChange])

  const update = (change: (current: number[]) => number[]) => {
    changed.current = true
    setSizes(change)
  }

  const context: GroupContext = {
    direction,
    sizes,
    minSizes,
    groupRef,
    resize: (handle, delta) => update((current) => resizeSizes(current, minSizes, handle, delta)),
    setEdge: (handle, edge) =>
      update((current) => resizeSizes(current, minSizes, handle, edge === 'min' ? -100 : 100)),
  }

  return (
    <ResizableContext.Provider value={context}>
      <div
        ref={groupRef}
        data-slot="resizable-panel-group"
        data-direction={direction}
        className={cn(
          'flex size-full overflow-hidden',
          direction === 'vertical' ? 'flex-col' : 'flex-row',
          className
        )}
      >
        {numberParts(children)}
      </div>
    </ResizableContext.Provider>
  )
}

/** Gives each panel and handle its position (set by the group). */
function numberParts(children: React.ReactNode) {
  let panel = 0
  let handle = 0
  return React.Children.map(children, (child) => {
    if (!React.isValidElement<{ index?: number }>(child)) return child
    if (child.type === ResizablePanel) return React.cloneElement(child, { index: panel++ })
    if (child.type === ResizableHandle) return React.cloneElement(child, { index: handle++ })
    return child
  })
}

function ResizablePanel({
  className,
  index = 0,
  ...props
}: React.ComponentProps<'div'> & { /** Set by the group. */ index?: number }) {
  const { sizes } = useGroup()
  return (
    <div
      data-slot="resizable-panel"
      style={{ flexBasis: `${sizes[index] ?? 0}%` }}
      className={cn('min-h-0 min-w-0 shrink grow-0 overflow-auto', className)}
      {...props}
    />
  )
}

function ResizableHandle({
  withHandle = true,
  index = 0,
  className,
}: {
  withHandle?: boolean
  /** Set by the group. */
  index?: number
  className?: string
}) {
  const t = useT()
  const { direction, sizes, minSizes, resize, setEdge, groupRef } = useGroup()
  const horizontal = direction === 'horizontal'
  const dragStart = React.useRef<{ position: number } | null>(null)

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStart.current = { position: horizontal ? event.clientX : event.clientY }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const start = dragStart.current
    const group = groupRef.current
    if (!start || !group) return
    const length = horizontal ? group.offsetWidth : group.offsetHeight
    if (length === 0) return
    const position = horizontal ? event.clientX : event.clientY
    const delta = ((position - start.position) / length) * 100
    if (Math.abs(delta) < 0.1) return
    resize(index, delta)
    dragStart.current = { position }
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    dragStart.current = null
    event.currentTarget.releasePointerCapture(event.pointerId)
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 10 : 2
    const back = horizontal ? 'ArrowLeft' : 'ArrowUp'
    const forward = horizontal ? 'ArrowRight' : 'ArrowDown'
    if (event.key === back) resize(index, -step)
    else if (event.key === forward) resize(index, step)
    else if (event.key === 'Home') setEdge(index, 'min')
    else if (event.key === 'End') setEdge(index, 'max')
    else return
    event.preventDefault()
  }

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation={horizontal ? 'vertical' : 'horizontal'}
      aria-valuenow={Math.round(sizes[index] ?? 0)}
      aria-valuemin={minSizes[index] ?? 0}
      aria-valuemax={100 - (minSizes[index + 1] ?? 0)}
      aria-label={t('common.components.resize')}
      data-slot="resizable-handle"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onKeyDown={onKeyDown}
      className={cn(
        'group/handle relative flex shrink-0 touch-none items-center justify-center bg-border outline-offset-0 select-none',
        horizontal ? 'w-px cursor-col-resize' : 'h-px cursor-row-resize',
        // A 44 px grab area around the 1 px line.
        horizontal
          ? 'after:absolute after:inset-y-0 after:-inset-x-5.5'
          : 'after:absolute after:inset-x-0 after:-inset-y-5.5',
        'hover:bg-primary focus-visible:bg-primary',
        className
      )}
    >
      {withHandle && (
        <span
          className={cn(
            'z-10 flex items-center justify-center rounded-sm border bg-card text-muted-foreground shadow-xs group-hover/handle:text-foreground',
            horizontal ? 'h-6 w-3.5' : 'h-3.5 w-6 rotate-90'
          )}
        >
          <Icon name="drag-handle" size={12} />
        </span>
      )}
    </div>
  )
}

export { ResizablePanelGroup, ResizablePanel, ResizableHandle }
