'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { motion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarBadge, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

import { cn } from '@/lib/utils'

interface TerminalLine {
  text: string
  type: 'command' | 'info' | 'success' | 'error'
}

const LINES: TerminalLine[] = [
  { text: '$ agent run deploy', type: 'command' },
  { text: '→ Building project...', type: 'info' },
  { text: '✓ Build succeeded', type: 'success' },
  { text: '→ Running migrations...', type: 'info' },
  { text: '✗ Migration failed: timeout', type: 'error' },
  { text: '→ Retrying (1/3)...', type: 'info' },
  { text: '✓ Migration complete', type: 'success' },
  { text: '✓ Deploy finished in 12.4s', type: 'success' }
]

const LINE_INTERVAL = 480
const DONE_HOLD = 2200
const LOOP_RESET_DELAY = 900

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

const LINE_STYLE: Record<TerminalLine['type'], string> = {
  command: 'text-neutral-300',
  info: 'text-neutral-400',
  success: 'text-emerald-400',
  error: 'text-red-400'
}

const TerminalIllustration = () => {
  const [visibleCount, setVisibleCount] = useState(0)
  const [resetting, setResetting] = useState(false)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (resetting) return

    if (visibleCount >= LINES.length) {
      const timer = setTimeout(() => setResetting(true), DONE_HOLD)

      return () => clearTimeout(timer)
    }

    const timer = setTimeout(() => setVisibleCount(count => count + 1), LINE_INTERVAL)

    return () => clearTimeout(timer)
  }, [resetting, visibleCount])

  useEffect(() => {
    if (!resetting) return

    const timer = setTimeout(() => {
      setVisibleCount(0)
      setResetting(false)
    }, LOOP_RESET_DELAY)

    return () => clearTimeout(timer)
  }, [resetting])

  useEffect(() => {
    const el = bodyRef.current

    if (el) el.scrollTo({ top: el.scrollHeight })
  }, [visibleCount])

  return (
    <div
      className='relative isolate flex shrink-0 items-center justify-center'
      style={{
        // Layout width is inflated by 1 / scale so the *visual* width after scaling fits the slot...
        width: `calc(100% / ${CHAT_SCALE})`,

        // ...but capped at 20rem, so the chat keeps its size and the background stays visible around it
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
          <Avatar className='ring-border ring-2'>
            <AvatarFallback className='bg-foreground text-background'>
              <IconPlaceholder
                lucide='TerminalIcon'
                tabler='IconTerminal2'
                hugeicons='SourceCodeIcon'
                phosphor='TerminalWindowIcon'
                remixicon='RiTerminalBoxLine'
                className='size-4'
              />
            </AvatarFallback>
            <AvatarBadge className='ring-background bg-primary' />
          </Avatar>
          <div>
            <p className='text-sm font-semibold'>Terminal</p>
            <p className='text-primary text-xs'>{visibleCount >= LINES.length ? 'Done' : 'Running…'}</p>
          </div>
        </div>

        <div
          ref={bodyRef}
          className={cn(
            'h-52 overflow-hidden bg-[#1e1e1e] p-3 font-mono text-[10px] leading-relaxed transition-opacity duration-500',
            { 'opacity-0': resetting }
          )}
        >
          {LINES.slice(0, visibleCount).map((line, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className={cn('whitespace-pre-wrap', LINE_STYLE[line.type])}
            >
              {line.text}
            </motion.div>
          ))}
          <span className='inline-flex items-center gap-1 text-neutral-500'>
            agent@project:~$
            <motion.span
              aria-hidden='true'
              className='inline-block h-2.5 w-1.5 bg-neutral-400'
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            />
          </span>
        </div>

        <div className='flex items-center gap-2 p-3'>
          <Input
            tabIndex={-1}
            placeholder='agent@project:~$'
            className='bg-muted h-9 rounded-full border-0 px-4 font-mono text-base md:text-base'
          />
          <Button
            size='icon'
            tabIndex={-1}
            className='bg-primary text-primary-foreground hover:bg-primary/90 size-9 shrink-0 rounded-full'
          >
            <IconPlaceholder
              lucide='ArrowUpIcon'
              tabler='IconArrowUp'
              hugeicons='ArrowUp02Icon'
              phosphor='ArrowUpIcon'
              remixicon='RiArrowUpLine'
              className='size-4'
            />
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
      <TerminalIllustration />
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
