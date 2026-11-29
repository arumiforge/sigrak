'use client'

import { useEffect, useState, type CSSProperties } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarBadge, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ShimmerSkeleton } from '@/components/ui/shimmer-skeleton'

import { cn } from '@/lib/utils'

const PROMPT = 'Generate a cozy reading nook, watercolor style'

const TILES = [
  'bg-[linear-gradient(135deg,#f6d9a0,#e8a87c,#c38d6f)]',
  'bg-[linear-gradient(135deg,#a7d8d8,#7fb3b3,#5c8a8a)]'
]

const GENERATE_START_DELAY = 500
const GENERATE_DURATION = 1800
const TILE_STAGGER = 420
const ACTIONS_DELAY = 300
const DONE_HOLD = 2400
const RESET_FADE_DURATION = 450
const LOOP_RESET_DELAY = 700
const ITEM_TRANSITION = { duration: 0.4, ease: 'easeOut' as const }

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

type Phase = 'prompt' | 'generating' | 'revealing' | 'done' | 'resetting'

const ImageGenerationIllustration = () => {
  const [phase, setPhase] = useState<Phase>('prompt')
  const [resolvedCount, setResolvedCount] = useState(0)

  useEffect(() => {
    if (phase === 'prompt') {
      const timer = setTimeout(() => setPhase('generating'), GENERATE_START_DELAY)

      return () => clearTimeout(timer)
    }

    if (phase === 'generating') {
      const timer = setTimeout(() => setPhase('revealing'), GENERATE_DURATION)

      return () => clearTimeout(timer)
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'revealing') return

    if (resolvedCount >= TILES.length) {
      const timer = setTimeout(() => setPhase('done'), ACTIONS_DELAY)

      return () => clearTimeout(timer)
    }

    const timer = setTimeout(() => setResolvedCount(count => count + 1), TILE_STAGGER)

    return () => clearTimeout(timer)
  }, [phase, resolvedCount])

  useEffect(() => {
    if (phase === 'done') {
      const timer = setTimeout(() => setPhase('resetting'), DONE_HOLD)

      return () => clearTimeout(timer)
    }

    if (phase === 'resetting') {
      const timer = setTimeout(() => {
        setResolvedCount(0)
        setPhase('prompt')
      }, RESET_FADE_DURATION + LOOP_RESET_DELAY)

      return () => clearTimeout(timer)
    }
  }, [phase])

  const showGrid = phase === 'generating' || phase === 'revealing' || phase === 'done'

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
            <AvatarFallback className='bg-muted text-muted-foreground'>
              <IconPlaceholder
                lucide='ImageIcon'
                tabler='IconPhoto'
                hugeicons='Image02Icon'
                phosphor='ImageIcon'
                remixicon='RiImageLine'
                className='size-4'
              />
            </AvatarFallback>
            <AvatarBadge className='ring-background bg-primary' />
          </Avatar>
          <div>
            <p className='text-sm font-semibold'>Image Generation</p>
            <p className='text-primary text-xs'>{phase === 'generating' ? 'Generating…' : 'Online'}</p>
          </div>
        </div>

        <div
          className={cn(
            'flex h-52 flex-col justify-end gap-3 overflow-hidden p-4 transition-opacity duration-450',
            phase === 'resetting' && 'opacity-0'
          )}
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={ITEM_TRANSITION}
            className='flex flex-col items-end gap-1'
          >
            <div className='bg-primary text-primary-foreground max-w-[80%] rounded-2xl rounded-br-sm px-3 py-2 text-xs'>
              {PROMPT}
            </div>
          </motion.div>

          {showGrid && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={ITEM_TRANSITION}
              className='flex flex-col gap-1.5'
            >
              {phase === 'generating' && (
                <div className='flex items-center gap-1.5'>
                  <motion.span
                    className='bg-foreground/60 size-1.5 rounded-full'
                    animate={{ scale: [0.75, 1, 0.75], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <span className='text-muted-foreground text-[10px]'>Generating…</span>
                </div>
              )}

              <div className='grid grid-cols-2 gap-2'>
                {TILES.map((gradient, index) => {
                  const resolved = index < resolvedCount

                  return (
                    <div key={index} className='relative aspect-square overflow-hidden rounded-lg'>
                      {!resolved && <ShimmerSkeleton className='absolute inset-0' />}
                      <AnimatePresence>
                        {resolved && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.35, ease: 'easeOut' }}
                            className={cn('absolute inset-0', gradient)}
                          />
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>
            </motion.div>
          )}

          {phase === 'done' && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className='flex items-center gap-1.5'
            >
              <Button variant='outline' size='sm' tabIndex={-1} className='h-6 gap-1 rounded-full px-2 text-[10px]'>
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
              <Button variant='outline' size='sm' tabIndex={-1} className='h-6 gap-1 rounded-full px-2 text-[10px]'>
                <IconPlaceholder
                  lucide='Maximize2Icon'
                  tabler='IconMaximize'
                  hugeicons='Maximize02Icon'
                  phosphor='ArrowsOutSimpleIcon'
                  remixicon='RiExpandDiagonalLine'
                  className='size-2.5'
                />
                Upscale
              </Button>
            </motion.div>
          )}
        </div>

        <div className='flex items-center gap-2 p-3'>
          <Input
            tabIndex={-1}
            placeholder='Describe an image...'
            className='bg-muted h-9 rounded-full border-0 px-4 text-base md:text-base'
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
      <ImageGenerationIllustration />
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
