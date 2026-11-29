'use client'

// Util Imports
import { cn } from '@/lib/utils'
import { HourHeight, ResizeSnapMinutes } from '@/components/shadcn-studio/blocks/event-calendar-04/event-calendar-04'

export type ResizeEdge = 'top' | 'bottom'

interface ResizeHandleProps {
  edge: ResizeEdge
  onResizeStart: () => void
  onResizeMove: (deltaMinutes: number) => void
  onResizeEnd: (deltaMinutes: number) => void
}

const ResizeHandle = ({ edge, onResizeStart, onResizeMove, onResizeEnd }: ResizeHandleProps) => {
  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const startY = e.clientY

    let lastDeltaMinutes = 0

    onResizeStart()

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const rawDeltaMinutes = ((moveEvent.clientY - startY) / HourHeight) * 60

      lastDeltaMinutes = Math.round(rawDeltaMinutes / ResizeSnapMinutes) * ResizeSnapMinutes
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
      onPointerDown={handlePointerDown}
      onMouseDown={e => e.stopPropagation()}
      onTouchStart={e => e.stopPropagation()}
      onClick={e => e.stopPropagation()}
      className={cn(
        'absolute inset-x-0 z-20 flex h-2.5 cursor-ns-resize touch-none items-center justify-center opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100',
        edge === 'top' ? 'top-0' : 'bottom-0'
      )}
    >
      <span className='bg-foreground/50 h-0.5 w-6 rounded-full' />
    </div>
  )
}

export default ResizeHandle
