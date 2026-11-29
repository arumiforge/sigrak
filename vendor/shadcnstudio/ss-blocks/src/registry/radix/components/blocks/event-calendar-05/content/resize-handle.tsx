'use client'

// Util Imports
import { cn } from '@/lib/utils'
import { WeekCellsHeight } from '@/components/shadcn-studio/blocks/event-calendar-05/event-calendar-05'

const RESIZE_SNAP_MINUTES = 15

interface ResizeHandleProps {
  edge: 'top' | 'bottom'
  onResizeStart: () => void
  onResizeMove: (deltaMinutes: number) => void
  onResizeEnd: (deltaMinutes: number) => void
}

export function ResizeHandle({ edge, onResizeStart, onResizeMove, onResizeEnd }: ResizeHandleProps) {
  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const startY = e.clientY

    let lastDeltaMinutes = 0

    onResizeStart()

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const deltaY = moveEvent.clientY - startY
      const rawDeltaMinutes = (deltaY / WeekCellsHeight) * 60

      lastDeltaMinutes = Math.round(rawDeltaMinutes / RESIZE_SNAP_MINUTES) * RESIZE_SNAP_MINUTES
      onResizeMove(lastDeltaMinutes)
    }

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      onResizeEnd(lastDeltaMinutes)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
  }

  return (
    <div
      data-resize-handle
      onPointerDown={handlePointerDown}
      onClick={e => e.stopPropagation()}
      className={cn(
        'absolute inset-x-0 z-20 flex h-2.5 touch-none items-center justify-center opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100',
        edge === 'top' ? '-top-1 cursor-ns-resize' : '-bottom-1 cursor-ns-resize'
      )}
    >
      <span className='bg-foreground/60 h-0.5 w-6 rounded-full' />
    </div>
  )
}
