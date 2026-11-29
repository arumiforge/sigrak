'use client'

import { useState, type MouseEvent, type ReactNode } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'

type HoverViewCursorProps = {
  children: ReactNode
  label?: string
  size?: number
  className?: string
  cursorClassName?: string
}

const ENTRY_OFFSET = 60

const HoverViewCursor = ({ children, label = 'View', size = 85, className, cursorClassName }: HoverViewCursorProps) => {
  const [isHovering, setIsHovering] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [entryPosition, setEntryPosition] = useState({ x: 0, y: 0 })

  const getRelativePosition = (event: MouseEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()

    return { x: event.clientX - bounds.left - size / 2, y: event.clientY - bounds.top - size / 2, bounds }
  }

  const handleMouseEnter = (event: MouseEvent<HTMLDivElement>) => {
    const { x, y, bounds } = getRelativePosition(event)

    const distanceToEdge = {
      top: event.clientY - bounds.top,
      bottom: bounds.bottom - event.clientY,
      left: event.clientX - bounds.left,
      right: bounds.right - event.clientX
    }

    const nearestEdge = (Object.keys(distanceToEdge) as (keyof typeof distanceToEdge)[]).reduce((a, b) =>
      distanceToEdge[a] < distanceToEdge[b] ? a : b
    )

    const offset = {
      top: { x: 0, y: -ENTRY_OFFSET },
      bottom: { x: 0, y: ENTRY_OFFSET },
      left: { x: -ENTRY_OFFSET, y: 0 },
      right: { x: ENTRY_OFFSET, y: 0 }
    }[nearestEdge]

    setEntryPosition({ x: x + offset.x, y: y + offset.y })
    setPosition({ x, y })
    setIsHovering(true)
  }

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const { x, y } = getRelativePosition(event)

    setPosition({ x, y })
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden',
        isHovering && 'cursor-none [&_a]:cursor-none! [&_button]:cursor-none!',
        className
      )}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setIsHovering(false)}
      onMouseMove={handleMouseMove}
    >
      {children}

      <AnimatePresence>
        {isHovering && (
          <motion.div
            initial={{ opacity: 0, scale: 0.4, x: entryPosition.x, y: entryPosition.y }}
            animate={{ opacity: 1, scale: 1, x: position.x, y: position.y }}
            exit={{ opacity: 0, scale: 0.4 }}
            transition={{
              opacity: { duration: 0.35, ease: 'easeOut' },
              scale: { duration: 0.35, ease: 'easeOut' },
              x: { type: 'spring', stiffness: 200, damping: 24, mass: 0.5 },
              y: { type: 'spring', stiffness: 200, damping: 24, mass: 0.5 }
            }}
            style={{ width: size, height: size }}
            className={cn(
              'border-border/40 bg-card/30 text-card-foreground pointer-events-none absolute top-0 left-0 z-10 flex flex-col items-center justify-center gap-1 rounded-full border text-base font-semibold tracking-wide uppercase shadow-lg backdrop-blur-md',
              cursorClassName
            )}
          >
            <span>{label}</span>
            <IconPlaceholder
              lucide='ScanEyeIcon'
              tabler='IconScanEye'
              hugeicons='ScanEyeIcon'
              phosphor='ScanIcon'
              remixicon='RiEyeLine'
              className='size-6'
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default HoverViewCursor
