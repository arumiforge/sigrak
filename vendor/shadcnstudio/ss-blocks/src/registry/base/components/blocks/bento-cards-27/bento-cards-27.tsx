'use client'

import { useEffect, useState, type CSSProperties } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

import { useStreamingText } from '@/components/shadcn-studio/illustrations/chat-illustrations/ai-chat-conversation'

import { cn } from '@/lib/utils'

const PROMPT = 'Explain quantum entanglement simply'

const REPLY = 'Two particles become linked, so measuring one instantly reveals the other, however far apart.'

const TYPING_PRE_DELAY = 1300
const DONE_HOLD = 2400
const RESET_FADE_DURATION = 450
const LOOP_RESET_DELAY = 700
const ITEM_TRANSITION = { duration: 0.4, ease: 'easeOut' as const }

// Same scale as the other chat cards.
const CHAT_SCALE = 0.65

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

type Phase = 'thinking' | 'streaming' | 'done' | 'resetting'

const StreamingChatIllustration = () => {
  const [phase, setPhase] = useState<Phase>('thinking')

  const { text, isDone } = useStreamingText(REPLY, {
    active: phase === 'streaming' || phase === 'done'
  })

  useEffect(() => {
    if (phase === 'thinking') {
      const timer = setTimeout(() => setPhase('streaming'), TYPING_PRE_DELAY)

      return () => clearTimeout(timer)
    }

    if (phase === 'streaming' && isDone) {
      const timer = setTimeout(() => setPhase('done'), 150)

      return () => clearTimeout(timer)
    }

    if (phase === 'done') {
      const timer = setTimeout(() => setPhase('resetting'), DONE_HOLD)

      return () => clearTimeout(timer)
    }

    if (phase === 'resetting') {
      const timer = setTimeout(() => setPhase('thinking'), RESET_FADE_DURATION + LOOP_RESET_DELAY)

      return () => clearTimeout(timer)
    }
  }, [phase, isDone])

  return (
    <div
      className='relative isolate flex shrink-0 items-center justify-center'
      style={{
        // Layout width is inflated by 1 / scale so the *visual* width after scaling fits the slot...
        width: `calc(100% / ${CHAT_SCALE})`,

        // ...but capped at 20rem, so the chat card has the same width as the other chat cards
        maxWidth: '20rem',
        scale: CHAT_SCALE,
        transformOrigin: 'center'
      }}
    >
      <div
        aria-hidden='true'
        className='border-foreground/10 bg-muted/40 absolute -inset-1.5 -z-10 rounded-3xl border backdrop-blur-sm'
      />

      <div className='bg-card relative w-full divide-y overflow-hidden rounded-2xl border shadow-md'>
        <div className='flex items-center gap-3 px-4 py-3'>
          <Avatar className='ring-border shrink-0 items-center justify-center ring-2'>
            <AvatarImage
              src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/codex-icon.png?width=72&format=auto'
              alt='ChatGPT'
              loading='lazy'
              className='size-6.5 rounded-full'
            />
            <AvatarFallback className='bg-foreground text-background'>
              <IconPlaceholder
                lucide='BotIcon'
                tabler='IconBotId'
                hugeicons='BotIcon'
                phosphor='RobotIcon'
                remixicon='RiRobot2Line'
                className='size-4'
              />
            </AvatarFallback>
            <AvatarBadge className='ring-background bg-primary' />
          </Avatar>
          <div>
            <p className='text-sm font-semibold'>ChatGPT</p>
            <p className='text-primary text-xs'>{phase === 'streaming' ? 'Answering…' : 'Online'}</p>
          </div>
        </div>

        <div
          className={cn(
            'flex h-52 flex-col justify-end gap-2 overflow-hidden p-2.5 transition-opacity duration-450',
            phase === 'resetting' && 'opacity-0'
          )}
        >
          <AnimatePresence initial={false}>
            {phase !== 'resetting' && (
              <motion.div
                key='prompt'
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={ITEM_TRANSITION}
                className='flex flex-col items-end gap-1'
              >
                <div className='bg-primary text-primary-foreground max-w-[80%] rounded-2xl rounded-br-sm px-3 py-2 text-[13px] leading-snug'>
                  {PROMPT}
                </div>
              </motion.div>
            )}

            {phase === 'thinking' && (
              <motion.div
                key='thinking'
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={ITEM_TRANSITION}
                className='flex items-start px-1 py-2'
              >
                <motion.span
                  className='bg-foreground/60 size-2.5 rounded-full'
                  animate={{ scale: [0.75, 1, 0.75], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                />
              </motion.div>
            )}

            {(phase === 'streaming' || phase === 'done') && (
              <motion.div
                key='reply'
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={ITEM_TRANSITION}
                className='flex flex-col items-start gap-1.5'
              >
                <div className='bg-muted text-foreground max-w-[90%] rounded-2xl rounded-bl-sm px-3 py-2 text-[13px] leading-snug'>
                  {text}
                  {phase === 'streaming' && (
                    <motion.span
                      aria-hidden='true'
                      className='bg-foreground/70 ml-0.5 inline-block h-2.5 w-0.5 translate-y-0.5'
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  )}
                </div>

                {phase === 'done' && (
                  <Button variant='outline' size='sm' className='h-6 gap-1 rounded-full px-2 text-[11px]' tabIndex={-1}>
                    <IconPlaceholder
                      lucide='RefreshCwIcon'
                      tabler='IconRefresh'
                      hugeicons='Refresh04Icon'
                      phosphor='ArrowsClockwiseIcon'
                      remixicon='RiRefreshLine'
                      className='size-2.5'
                    />
                    Regenerate
                  </Button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className='flex items-center gap-2 p-3'>
          <Input
            tabIndex={-1}
            placeholder='Message ChatGPT...'
            className='bg-muted h-9 rounded-full border-0 px-4 text-base md:text-base'
          />
          <Button
            size='icon'
            tabIndex={-1}
            className={cn('size-9 shrink-0 rounded-full transition-colors', {
              'bg-foreground text-background hover:bg-foreground/90': phase === 'streaming',
              'bg-primary text-primary-foreground hover:bg-primary/90': phase !== 'streaming'
            })}
          >
            {phase === 'streaming' ? (
              <IconPlaceholder
                lucide='SquareIcon'
                tabler='IconSquareFilled'
                hugeicons='SquareIcon'
                phosphor='StopIcon'
                remixicon='RiStopFill'
                className='size-3.5'
              />
            ) : (
              <IconPlaceholder
                lucide='ArrowUpIcon'
                tabler='IconArrowUp'
                hugeicons='ArrowUp02Icon'
                phosphor='ArrowUpIcon'
                remixicon='RiArrowUpLine'
                className='size-4'
              />
            )}
          </Button>
        </div>
      </div>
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
    <div aria-hidden='true' className='relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-2'>
      {/* Background: fills the whole slot and sits behind the chat (the chat is positioned, so it paints on top) */}
      <div className='pointer-events-none absolute inset-0' style={BG_STYLE} />
      <StreamingChatIllustration />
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
