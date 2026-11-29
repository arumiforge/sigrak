'use client'

import { useEffect, useState, type CSSProperties } from 'react'

import { motion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarBadge, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'

import { cn } from '@/lib/utils'

interface Step {
  label: string
  detail?: string
}

const STEPS: Step[] = [
  {
    label: 'Researching audience & competitors…',
    detail: 'Analyzed 12 competitor campaigns'
  },
  {
    label: 'Drafting campaign copy',
    detail: '3 headline variants'
  },
  {
    label: 'Generating ad creative',
    detail: '4 image concepts'
  }
]

const STEP_INTERVAL = 1800
const SUMMARY_DELAY = 500
const DONE_HOLD = 2400
const RESET_FADE_DURATION = 450
const LOOP_RESET_DELAY = 700
const ITEM_TRANSITION = { duration: 0.3, ease: 'easeOut' as const }

const CHAT_SCALE = 0.65

// Background behind the chat: a soft glow in the middle plus a dot pattern, both fading out toward the corners.
const DOT_SIZE = 20
const DOT_COLOR = 'color-mix(in srgb, var(--foreground) 14%, transparent)'
const GLOW_COLOR = 'color-mix(in srgb, var(--primary) 12%, transparent)'
const BG_FADE = 'radial-gradient(ellipse at center, black 45%, transparent 100%)'

const GRID_STYLE: CSSProperties = {
  backgroundImage: `radial-gradient(ellipse 55% 50% at 50% 50%, ${GLOW_COLOR}, transparent 100%), radial-gradient(circle, ${DOT_COLOR} 1.2px, transparent 1.3px)`,
  backgroundSize: `100% 100%, ${DOT_SIZE}px ${DOT_SIZE}px`,
  backgroundPosition: 'center',
  maskImage: BG_FADE,
  WebkitMaskImage: BG_FADE
}

type Phase = 'running' | 'summary' | 'resetting'

const AgentStepsIllustration = () => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('running')

  useEffect(() => {
    if (phase !== 'running') return

    if (activeIndex >= STEPS.length) {
      const timer = setTimeout(() => setPhase('summary'), SUMMARY_DELAY)

      return () => clearTimeout(timer)
    }

    const timer = setTimeout(() => setActiveIndex(index => index + 1), STEP_INTERVAL)

    return () => clearTimeout(timer)
  }, [phase, activeIndex])

  useEffect(() => {
    if (phase !== 'summary') return

    const timer = setTimeout(() => setPhase('resetting'), DONE_HOLD)

    return () => clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    if (phase !== 'resetting') return

    const timer = setTimeout(() => {
      setActiveIndex(0)
      setPhase('running')
    }, RESET_FADE_DURATION + LOOP_RESET_DELAY)

    return () => clearTimeout(timer)
  }, [phase])

  const condensed = phase !== 'running'

  return (
    <div
      className='relative isolate flex shrink-0 items-center justify-center'
      style={{
        // Layout width is inflated by 1 / scale so the *visual* width after scaling fits the slot...
        width: `calc(100% / ${CHAT_SCALE})`,

        // ...but capped at 20rem, so the chat keeps its current size and the background stays visible around it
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
                lucide='BrainCircuitIcon'
                tabler='IconBrain'
                hugeicons='AiBrain04Icon'
                phosphor='HeadCircuitIcon'
                remixicon='RiBrainLine'
                className='size-4'
              />
            </AvatarFallback>
            <AvatarBadge className='ring-background bg-primary' />
          </Avatar>
          <div>
            <p className='text-sm font-semibold'>Marketing Agent</p>
            <p className='text-primary text-xs'>{phase === 'running' ? 'Working…' : 'Content created'}</p>
          </div>
        </div>

        <div
          className={cn(
            'flex h-52 flex-col gap-3 overflow-hidden p-4 transition-opacity duration-450',
            phase === 'resetting' && 'opacity-0'
          )}
        >
          <div>
            {STEPS.map((step, index) => {
              const isDone = index < activeIndex || phase !== 'running'
              const isCurrent = index === activeIndex && phase === 'running'
              const isPending = !isDone && !isCurrent
              const isLast = index === STEPS.length - 1

              return (
                <div key={step.label} className='flex gap-2.5'>
                  <div className='flex flex-col items-center'>
                    <span
                      className={cn('flex size-5 shrink-0 items-center justify-center rounded-full border', {
                        'border-primary text-primary': isDone || isCurrent,
                        'border-border text-muted-foreground': isPending
                      })}
                    >
                      {isCurrent ? (
                        <Spinner className='size-2.5' />
                      ) : isDone ? (
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='Tick02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className='size-2.5'
                        />
                      ) : index === 0 ? (
                        <IconPlaceholder
                          lucide='SearchIcon'
                          tabler='IconSearch'
                          hugeicons='SearchIcon'
                          phosphor='MagnifyingGlassIcon'
                          remixicon='RiSearchLine'
                          className='size-2.5'
                        />
                      ) : index === 1 ? (
                        <IconPlaceholder
                          lucide='PencilIcon'
                          tabler='IconPencil'
                          hugeicons='PencilEdit02Icon'
                          phosphor='PencilSimpleIcon'
                          remixicon='RiPencilLine'
                          className='size-2.5'
                        />
                      ) : (
                        <IconPlaceholder
                          lucide='ImageIcon'
                          tabler='IconPhoto'
                          hugeicons='Image02Icon'
                          phosphor='ImageIcon'
                          remixicon='RiImageLine'
                          className='size-2.5'
                        />
                      )}
                    </span>
                    {!isLast && (
                      <span
                        className={cn('w-px flex-1', condensed ? 'h-3' : 'h-6', isDone ? 'bg-primary' : 'bg-border')}
                      />
                    )}
                  </div>

                  <motion.div
                    layout='position'
                    transition={ITEM_TRANSITION}
                    className={cn(condensed ? 'pb-1.5' : 'pb-3')}
                  >
                    <p className={cn('text-xs font-medium', { 'text-muted-foreground': isPending })}>{step.label}</p>
                    {step.detail && !isPending && !condensed && (
                      <p className='text-muted-foreground mt-0.5 text-[10px]'>{step.detail}</p>
                    )}
                  </motion.div>
                </div>
              )
            })}
          </div>

          {phase === 'summary' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className='flex flex-col items-start gap-1.5'
            >
              <Badge variant='secondary' className='gap-1 text-[9px]'>
                <IconPlaceholder
                  lucide='CheckCircle2Icon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                  className='size-2.5'
                />
                Content created
              </Badge>
              <div className='bg-muted text-foreground max-w-[90%] rounded-2xl rounded-bl-sm px-3 py-2 text-xs'>
                Drafted a 3-part launch campaign — headlines, captions, and creative — ready to schedule.
              </div>
            </motion.div>
          )}
        </div>

        <div className='flex items-center gap-2 p-3'>
          <Input
            tabIndex={-1}
            placeholder='Ask the agent...'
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
      <div className='pointer-events-none absolute inset-0' style={GRID_STYLE} />
      <AgentStepsIllustration />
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
