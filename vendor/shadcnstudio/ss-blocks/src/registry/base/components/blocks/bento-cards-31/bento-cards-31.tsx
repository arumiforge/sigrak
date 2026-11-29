'use client'

import { useEffect, useState } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import { cn } from '@/lib/utils'

interface ChatTurn {
  sender: 'ai' | 'user'
  text: string
  time: string
}

const TURNS: ChatTurn[] = [
  { sender: 'ai', text: 'Hello! You can refer to me as ChatGPT. How can I assist you today?', time: '0.87s' },
  { sender: 'user', text: "I'd like to know what Vercel is", time: '9:41 AM' },
  {
    sender: 'ai',
    text: 'Vercel provides the developer experience and infrastructure to build, scale, and secure a faster, more personalized web.',
    time: '1.32s'
  },
  { sender: 'user', text: 'Does it support Next.js out of the box?', time: '9:42 AM' },
  {
    sender: 'ai',
    text: 'Yes — Vercel is built by the Next.js team, so every push gets a zero-config deployment with its own preview URL.',
    time: '1.05s'
  }
]

const TURN_INTERVAL = 1400
const DONE_HOLD = 1200
const RESET_FADE_DURATION = 550
const ITEM_TRANSITION = { duration: 0.4, ease: 'easeOut' as const }

const MAX_VISIBLE_TURNS = 3

// The thread is h-72 (18rem) tall, so 0.75 keeps it inside the fixed-height card.
const CHAT_SCALE = 0.75

const TimeLabel = ({ time }: { time: string }) => (
  <div className='text-muted-foreground flex items-center gap-1 text-xs'>
    <IconPlaceholder
      lucide='ClockIcon'
      tabler='IconClock'
      hugeicons='Clock01Icon'
      phosphor='ClockIcon'
      remixicon='RiTimeLine'
      className='size-2.5'
    />
    {time}
  </div>
)

type Phase = 'active' | 'fading'

const GrowingThreadIllustration = () => {
  const [visibleCount, setVisibleCount] = useState(1)
  const [phase, setPhase] = useState<Phase>('active')
  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    if (phase === 'fading') {
      const timer = setTimeout(() => {
        setCycle(value => value + 1)
        setVisibleCount(1)
        setPhase('active')
      }, RESET_FADE_DURATION)

      return () => clearTimeout(timer)
    }

    const isLastTurn = visibleCount >= TURNS.length

    const timer = setTimeout(
      () => {
        if (isLastTurn) {
          setPhase('fading')
        } else {
          setVisibleCount(count => count + 1)
        }
      },
      isLastTurn ? DONE_HOLD : TURN_INTERVAL
    )

    return () => clearTimeout(timer)
  }, [phase, visibleCount])

  const visibleTurns = TURNS.slice(0, visibleCount).slice(-MAX_VISIBLE_TURNS)

  return (
    <div
      className={cn(
        'relative flex h-72 shrink-0 flex-col justify-end gap-3 overflow-hidden transition-opacity duration-450',
        phase === 'fading' && 'opacity-0'
      )}
      style={{
        // Layout width is inflated by 1 / scale, so after scaling the thread is exactly as wide as the slot,
        // which is the same width as the title and description below it.
        width: `calc(100% / ${CHAT_SCALE})`,
        scale: CHAT_SCALE,
        transformOrigin: 'center'
      }}
    >
      <AnimatePresence key={cycle} initial={false}>
        {visibleTurns.map((turn, index) => (
          <motion.div
            key={visibleCount - visibleTurns.length + index}
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={ITEM_TRANSITION}
            className={cn('flex flex-col gap-1', turn.sender === 'user' ? 'items-end' : 'items-start')}
          >
            <TimeLabel time={turn.time} />
            <div
              className={cn('max-w-[80%] rounded-2xl px-3.5 py-2 text-[15px] leading-snug', {
                'bg-secondary text-secondary-foreground rounded-br-sm': turn.sender === 'user',
                'bg-primary text-primary-foreground rounded-bl-sm': turn.sender === 'ai'
              })}
            >
              {turn.text}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const illustrationSlot = (
    <div aria-hidden='true' className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <GrowingThreadIllustration />
    </div>
  )

  return (
    <Card className={cn('size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustrationSlot}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustrationSlot}
      </CardContent>
    </Card>
  )
}

export default BentoCard
