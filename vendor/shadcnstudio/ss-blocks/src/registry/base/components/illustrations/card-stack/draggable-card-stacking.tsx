'use client'

import * as React from 'react'

import { motion, useMotionValue, useTransform } from 'motion/react'
import type { DragHandler, TargetAndTransition } from 'motion/react'

import { IllustrationsBackground } from '@/components/shadcn-studio/illustrations/illustrations-background'

import { cn } from '@/lib/utils'

export interface CardStackItem {
  id: string | number
  content: React.ReactNode
  className?: string
}

export type CardStackLayout = 'fan' | 'stack'

export interface CardStackLayoutOptions {
  rotate?: number
  offsetX?: number
  offsetY?: number
  scale?: number
  opacity?: number
  jitter?: number
}

export interface CardStackLayoutArgs {
  index: number
  depth: number
  count: number
  random: number
  options: Required<CardStackLayoutOptions>
}

export type CardStackLayoutResolver = (args: CardStackLayoutArgs) => TargetAndTransition

export interface CardStackControls {
  sendToBack: (id: CardStackItem['id']) => void
  sendToFront: () => void
}

const CardStackContext = React.createContext<CardStackControls | null>(null)

// Lets a card's own content (e.g. a "Back" button) drive the stack order from inside
// `card.content`, which renders as a descendant of the provider despite being built outside it.
export const useCardStack = () => {
  const context = React.useContext(CardStackContext)

  if (!context) throw new Error('useCardStack must be used within a DraggableCardStacking')

  return context
}

export interface DraggableCardStackingProps extends React.HTMLAttributes<HTMLDivElement> {
  cards?: CardStackItem[]
  layout?: CardStackLayout | CardStackLayoutResolver
  layoutOptions?: CardStackLayoutOptions
  sensitivity?: number
  tilt?: number
  perspective?: number
  transformOrigin?: React.CSSProperties['transformOrigin']
  sendToBackOnClick?: boolean
  animationConfig?: { stiffness?: number; damping?: number }
  background?: 'ripple' | 'gradient' | 'particles' | 'grid' | 'none'
  cardClassName?: string
  isometric?: boolean
  drag?: boolean
}

const hashId = (id: CardStackItem['id']) => {
  const text = String(id)
  let hash = 2166136261

  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }

  return hash >>> 0
}

// Seeded off the card id rather than Math.random(): a random value would differ between the SSR
// markup and the hydrated transform, and would re-roll on every reorder, jittering the whole deck.
const seededSigned = (id: CardStackItem['id']) => {
  let state = hashId(id) + 0x6d2b79f5

  state = Math.imul(state ^ (state >>> 15), state | 1)
  state ^= state + Math.imul(state ^ (state >>> 7), state | 61)

  return (((state ^ (state >>> 14)) >>> 0) / 4294967296) * 2 - 1
}

const linearDepth: CardStackLayoutResolver = ({ depth, random, options }) => ({
  rotateZ: depth * options.rotate + random * options.jitter,
  x: depth * options.offsetX,
  y: depth * options.offsetY,
  scale: 1 - depth * options.scale,
  opacity: 1 - depth * options.opacity
})

const layoutMap: Record<
  CardStackLayout,
  { defaults: Required<CardStackLayoutOptions>; transform: CardStackLayoutResolver }
> = {
  fan: {
    defaults: { rotate: 3, offsetX: 0, offsetY: 0, scale: 0, opacity: 0, jitter: 0 },
    transform: linearDepth
  },
  stack: {
    defaults: { rotate: 0, offsetX: 0, offsetY: -16, scale: 0.05, opacity: 0.15, jitter: 0 },
    transform: linearDepth
  }
}

// Moves the dragged/clicked card to index 0 — index 0 is the back of this stack, since rotation
// grows with depth from the front (last index) to the back (index 0).
const reorderToFront = (items: CardStackItem[], id: CardStackItem['id']) => {
  const index = items.findIndex(item => item.id === id)

  if (index < 0) return items

  return [items[index], ...items.slice(0, index), ...items.slice(index + 1)]
}

interface DraggableCardProps {
  children: React.ReactNode
  sensitivity: number
  tilt: number
  drag: boolean
  onRelease: () => void
}

const DraggableCard = ({ children, sensitivity, tilt, drag, onRelease }: DraggableCardProps) => {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useTransform(y, [-100, 100], [tilt, -tilt])
  const rotateY = useTransform(x, [-100, 100], [-tilt, tilt])

  const handleDragEnd: DragHandler = (_event, info) => {
    if (Math.abs(info.offset.x) > sensitivity || Math.abs(info.offset.y) > sensitivity) {
      onRelease()
    }
  }

  return (
    <motion.div
      drag={drag}
      dragConstraints={{ top: 0, right: 0, bottom: 0, left: 0 }}
      dragElastic={0.6}
      onDragEnd={handleDragEnd}
      style={{ x, y, rotateX, rotateY }}
      className={cn('col-start-1 row-start-1 transform-3d', drag && 'cursor-grab active:cursor-grabbing')}
    >
      {children}
    </motion.div>
  )
}

const DraggableCardStacking = (props: DraggableCardStackingProps) => {
  const {
    cards = [],
    layout = 'fan',
    layoutOptions,
    sensitivity = 200,
    tilt = 60,
    perspective = 600,
    transformOrigin = 'center center',
    sendToBackOnClick = false,
    animationConfig,
    background = 'none',
    cardClassName,
    isometric = false,
    drag = true,
    className,
    ...rest
  } = props

  const [order, setOrder] = React.useState(cards)

  const sendToBack = (id: CardStackItem['id']) => setOrder(prev => reorderToFront(prev, id))

  // Reverses one sendToBack step: the item currently at the back (index 0) becomes the front card.
  const sendToFront = () => setOrder(prev => (prev.length > 1 ? [...prev.slice(1), prev[0]] : prev))

  const preset = typeof layout === 'function' ? undefined : layoutMap[layout]
  const resolveTransform = preset?.transform ?? (layout as CardStackLayoutResolver)
  const options = { ...(preset?.defaults ?? layoutMap.fan.defaults), ...layoutOptions }

  return (
    <CardStackContext.Provider value={{ sendToBack, sendToFront }}>
      <div
        style={{ perspective, ...(isometric && { transform: 'rotateX(45deg) rotateZ(-45deg)' }) }}
        className={cn('relative grid place-items-center', className)}
        {...rest}
      >
        <IllustrationsBackground background={background} />
        {order.map((card, index) => (
          <DraggableCard
            key={card.id}
            sensitivity={sensitivity}
            tilt={tilt}
            drag={drag}
            onRelease={() => sendToBack(card.id)}
          >
            <motion.div
              initial={false}
              animate={resolveTransform({
                index,
                depth: order.length - index - 1,
                count: order.length,
                random: seededSigned(card.id),
                options
              })}
              transition={{ type: 'spring', stiffness: 260, damping: 20, ...animationConfig }}
              onClick={sendToBackOnClick ? () => sendToBack(card.id) : undefined}
              style={{ transformOrigin }}
              className={cn(cardClassName, card.className)}
            >
              {card.content}
            </motion.div>
          </DraggableCard>
        ))}
      </div>
    </CardStackContext.Provider>
  )
}

export default DraggableCardStacking
