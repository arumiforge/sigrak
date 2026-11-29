'use client'

// React Imports
import type { CSSProperties, ReactNode } from 'react'

// Third-party Imports
import { useDroppable } from '@dnd-kit/core'

// Util Imports
import { cn } from '@/lib/utils'

interface DroppableColumnProps {
  staffId: string
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

const DroppableColumn = ({ staffId, className, style, children }: DroppableColumnProps) => {
  const { setNodeRef, isOver } = useDroppable({ id: staffId, data: { staffId } })

  return (
    <div ref={setNodeRef} style={style} className={cn(className, isOver && 'bg-accent/50')}>
      {children}
    </div>
  )
}

export default DroppableColumn
