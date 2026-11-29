'use client'

import type { CSSProperties } from 'react'

import { motion } from 'motion/react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import UserChatConversation, {
  type UserChatMessage
} from '@/components/shadcn-studio/illustrations/chat-illustrations/user-chat-conversation'

import { cn } from '@/lib/utils'

const MESSAGES: UserChatMessage[] = [
  { id: 1, sender: 'them', text: 'Just pushed the new card layout — curious what you think.', time: '9:41 AM' },
  { id: 2, sender: 'me', text: 'Really clean, I like the spacing a lot.', time: '9:42 AM' },
  { id: 3, sender: 'them', text: 'Should we try a softer shadow?', time: '9:43 AM' },
  { id: 4, sender: 'me', text: "Yeah, let's ship it that way.", time: '9:44 AM', read: true }
]

// The chat (h-80) is taller than the fixed-height card slot, so the whole illustration, cursors included,
// is scaled down together. Raise it for a bigger chat, lower it if the chat gets cut off.
const CHAT_SCALE = 0.6

// Background behind the chat: a soft glow in the middle plus a dot pattern, both fading out toward the corners.
const DOT_SIZE = 20
const DOT_COLOR = 'color-mix(in srgb, var(--foreground) 14%, transparent)'
const GLOW_COLOR = 'color-mix(in srgb, var(--primary) 12%, transparent)'
const BG_FADE = 'radial-gradient(ellipse at center, black 45%, transparent 100%)'

const BG_STYLE: CSSProperties = {
  backgroundImage: `radial-gradient(ellipse 55% 50% at 50% 50%, ${GLOW_COLOR}, transparent 100%), radial-gradient(circle, ${DOT_COLOR} 1.2px, transparent 1.3px)`,
  backgroundSize: `100% 100%, ${DOT_SIZE}px ${DOT_SIZE}px`,
  backgroundPosition: 'center',
  maskImage: BG_FADE,
  WebkitMaskImage: BG_FADE
}

const CursorGlyph = ({ className }: { className?: string }) => (
  <svg viewBox='0 0 16 16' fill='currentColor' aria-hidden='true' className={className}>
    <path d='M1.5 1.2 14.4 7.4a.6.6 0 0 1-.1 1.1l-5.6 1.2-2.3 5.4a.6.6 0 0 1-1.1 0L1.1 1.9a.6.6 0 0 1 .4-.7Z' />
  </svg>
)

interface CursorConfig {
  name: string
  style: { top: string; left: string }
  arrowClassName: string
  labelClassName: string
  flipped?: boolean
  xRange: number[]
  yRange: number[]
  duration: number
  delay: number
}

const CURSORS: CursorConfig[] = [
  {
    name: 'Priya',
    style: { top: '38%', left: '6%' },
    arrowClassName: 'text-blue-500',
    labelClassName: 'bg-blue-500',
    flipped: true,
    xRange: [0, 0, 0],
    yRange: [-8, 8, -8],
    duration: 4.2,
    delay: 0
  },
  {
    name: 'Devon',
    style: { top: '58%', left: '76%' },
    arrowClassName: 'text-rose-500',
    labelClassName: 'bg-rose-500',
    xRange: [6, -6, 6],
    yRange: [4, 0, 4],
    duration: 5,
    delay: 0.8
  }
]

const LiveCollaboratorsIllustration = () => (
  <div className='relative inline-flex shrink-0' style={{ scale: CHAT_SCALE, transformOrigin: 'center' }}>
    <UserChatConversation
      contactName='Mariana'
      status='Online'
      instant
      gradient
      showHeader={false}
      showFooter={false}
      messagesHeightClassName='h-80'
      messagesGapClassName='gap-5'
      messages={MESSAGES}
    />

    {CURSORS.map(cursor => (
      <motion.div
        key={cursor.name}
        aria-hidden='true'
        className={cn('pointer-events-none absolute z-20 flex flex-col will-change-transform', {
          'items-end': cursor.flipped,
          'items-start': !cursor.flipped
        })}
        style={cursor.style}
        animate={{ x: cursor.xRange, y: cursor.yRange }}
        transition={{ duration: cursor.duration, delay: cursor.delay, repeat: Infinity, ease: 'easeInOut' }}
      >
        <CursorGlyph
          className={cn('size-4 drop-shadow-sm', cursor.arrowClassName, { '-scale-x-100': cursor.flipped })}
        />
        <span
          className={cn(
            '-mt-1 transform-gpu rounded-full px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap text-white shadow-sm',
            cursor.labelClassName,
            cursor.flipped ? 'mr-3' : 'ml-3'
          )}
        >
          {cursor.name}
        </span>
      </motion.div>
    ))}
  </div>
)

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const illustrationSlot = (
    <div aria-hidden='true' className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3'>
      {/* Background: fills the whole slot and sits behind the chat (the chat is positioned, so it paints on top) */}
      <div className='pointer-events-none absolute inset-0' style={BG_STYLE} />
      <LiveCollaboratorsIllustration />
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
