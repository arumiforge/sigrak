'use client'

import { Fragment, useEffect, useState } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

import {
  ComposerGradient,
  ModelSelector
} from '@/components/shadcn-studio/illustrations/chat-illustrations/ai-composer'

import { cn } from '@/lib/utils'

const PROMPTS = [
  'Review this contract and flag any risky clauses before we sign',
  'Refactor this function to handle edge cases without breaking existing tests',
  'Outline a research plan for evaluating three vendor proposals',
  'Summarize this research paper and highlight the methodology weaknesses'
]

const MODELS = [
  { value: 'claude-opus-4.5', label: 'Claude Opus 4.5', description: 'Most capable for deep work' },
  { value: 'claude-sonnet-4.5', label: 'Claude Sonnet 4.5', description: 'Balanced speed and intelligence' },
  { value: 'claude-haiku-4.5', label: 'Claude Haiku 4.5', description: 'Fastest for quick answers' }
]

const BLINK_DURATION = 650

// Slightly smaller than full size, so the backdrop and the ComposerGradient glow have room above and below the composer.
const CHAT_SCALE = 0.85

// The text reveal runs on plain CSS animations (one fade per character, staggered with animation-delay), so it is
// handled by the browser and doesn't depend on JS-driven per-character animations. Everything lives in this file.
const REVEAL_STYLES = `
@keyframes composer-char-in { from { opacity: 0 } to { opacity: 1 } }
.composer-char { opacity: 0; animation-name: composer-char-in; animation-timing-function: ease-out; animation-fill-mode: both; }
@media (prefers-reduced-motion: reduce) { .composer-char { animation: none; opacity: 1; } }
`

interface CharRevealTextProps {
  text: string
  staggerMs: number
  charDurationMs: number
}

const CharRevealText = ({ text, staggerMs, charDurationMs }: CharRevealTextProps) => {
  const words = text.split(' ')
  let charIndex = 0

  return (
    <>
      {words.map((word, wordIndex) => {
        const wordStart = charIndex

        charIndex += word.length + 1

        return (
          <Fragment key={wordIndex}>
            {/* Each word stays in one piece, so a line can only wrap between words */}
            <span className='inline-block whitespace-nowrap'>
              {word.split('').map((char, index) => (
                <span
                  key={index}
                  className='composer-char'
                  style={{
                    animationDelay: `${(wordStart + index) * staggerMs}ms`,
                    animationDuration: `${charDurationMs}ms`
                  }}
                >
                  {char}
                </span>
              ))}
            </span>
            {wordIndex < words.length - 1 && ' '}
          </Fragment>
        )
      })}
    </>
  )
}

interface PromptTextProps {
  text: string
  phase: 'revealing' | 'holding' | 'fading' | 'paused'
  staggerMs: number
  charDurationMs: number
  className?: string
}

const PromptText = ({ text, phase, staggerMs, charDurationMs, className }: PromptTextProps) => (
  <div className={cn('h-20 transform-gpu overflow-hidden text-xs leading-relaxed antialiased', className)}>
    <style>{REVEAL_STYLES}</style>
    {/* key={text} remounts the characters for every new prompt, which restarts the CSS animations */}
    <div
      key={text}
      className={cn(
        'transition-opacity duration-400',
        phase === 'fading' || phase === 'paused' ? 'opacity-0' : 'opacity-100'
      )}
    >
      <CharRevealText text={text} staggerMs={staggerMs} charDurationMs={charDurationMs} />
    </div>
  </div>
)

const usePlaceholderCycle = (prompts: string[]) => {
  const [promptIndex, setPromptIndex] = useState(0)
  const [phase, setPhase] = useState<'revealing' | 'holding' | 'fading' | 'paused'>('revealing')

  const prompt = prompts[promptIndex] ?? ''
  const revealMs = prompt.length * 22 + 380

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>

    if (phase === 'revealing') {
      timer = setTimeout(() => setPhase('holding'), revealMs)
    } else if (phase === 'holding') {
      timer = setTimeout(() => setPhase('fading'), 1800)
    } else if (phase === 'fading') {
      timer = setTimeout(() => setPhase('paused'), 350)
    } else if (phase === 'paused') {
      timer = setTimeout(() => {
        setPromptIndex(current => (current + 1) % prompts.length)
        setPhase('revealing')
      }, 350)
    }

    return () => clearTimeout(timer)
  }, [phase, revealMs, prompts.length])

  return {
    text: prompt,
    promptIndex,
    phase,
    staggerMs: 22,
    charDurationMs: 380
  }
}

const ComposerIllustration = () => {
  const { text, promptIndex, phase, staggerMs, charDurationMs } = usePlaceholderCycle(PROMPTS)

  const showDocChip = promptIndex === 0 && (phase === 'holding' || phase === 'fading')

  const [isBlinking, setIsBlinking] = useState(false)

  useEffect(() => {
    setIsBlinking(true)
    const timer = setTimeout(() => setIsBlinking(false), BLINK_DURATION)

    return () => clearTimeout(timer)
  }, [promptIndex])

  return (
    <div
      className='relative isolate flex shrink-0 items-center justify-center'
      style={{
        // Layout width is inflated by 1 / scale, so after scaling the composer is as wide as the slot,
        // which is the same width as the title and description below it (minus the slot's p-2 on each side).
        width: `calc(100% / ${CHAT_SCALE})`,
        scale: CHAT_SCALE,
        transformOrigin: 'center'
      }}
    >
      <div
        aria-hidden='true'
        className='border-foreground/10 bg-muted/40 absolute -inset-1.5 -z-10 rounded-3xl border backdrop-blur-sm'
      />

      <ComposerGradient />

      <div className='bg-card relative h-52 w-full divide-y overflow-hidden rounded-2xl border shadow-md'>
        <div className='flex flex-col gap-2 p-4'>
          <PromptText text={text} phase={phase} staggerMs={staggerMs} charDurationMs={charDurationMs} />

          <div className='h-7'>
            <AnimatePresence>
              {showDocChip && (
                <motion.div
                  key='doc-chip'
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25 }}
                >
                  <Badge variant='secondary' className='gap-1.5 rounded-lg px-2 py-1 text-[10px]'>
                    <IconPlaceholder
                      lucide='FileTextIcon'
                      tabler='IconFileText'
                      hugeicons='File02Icon'
                      phosphor='FileTextIcon'
                      remixicon='RiFileTextLine'
                      className='size-2.5'
                    />
                    requirements.docx
                    <IconPlaceholder
                      lucide='XIcon'
                      tabler='IconX'
                      hugeicons='Cancel01Icon'
                      phosphor='XIcon'
                      remixicon='RiCloseLine'
                      className='size-2.5 opacity-60'
                    />
                  </Badge>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className='flex items-center justify-between gap-2 p-3'>
          <ModelSelector models={MODELS} defaultValue='claude-opus-4.5' />

          <div className='flex items-center gap-1.5'>
            <div className='relative'>
              <AnimatePresence>
                {isBlinking && (
                  <motion.span
                    aria-hidden='true'
                    className='bg-primary/40 absolute inset-0 rounded-full'
                    initial={{ scale: 1, opacity: 0.6 }}
                    animate={{ scale: 1.5, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: BLINK_DURATION / 1000, ease: 'easeOut' }}
                  />
                )}
              </AnimatePresence>
              <Button
                variant={isBlinking ? 'secondary' : 'ghost'}
                size='icon'
                tabIndex={-1}
                className={cn('relative size-7 rounded-full', isBlinking ? 'text-primary' : 'text-muted-foreground')}
              >
                <IconPlaceholder
                  lucide='BrainIcon'
                  tabler='IconBrain'
                  hugeicons='AiBrain01Icon'
                  phosphor='BrainIcon'
                  remixicon='RiBrainLine'
                  className='size-3.5'
                />
              </Button>
            </div>
            <Button variant='ghost' size='icon' tabIndex={-1} className='text-muted-foreground size-7 rounded-full'>
              <IconPlaceholder
                lucide='WrenchIcon'
                tabler='IconTool'
                hugeicons='Wrench01Icon'
                phosphor='WrenchIcon'
                remixicon='RiWrenchLine'
                className='size-3.5'
              />
            </Button>
            <Button variant='ghost' size='icon' tabIndex={-1} className='text-muted-foreground size-7 rounded-full'>
              <IconPlaceholder
                lucide='PaperclipIcon'
                tabler='IconPaperclip'
                hugeicons='AttachmentIcon'
                phosphor='PaperclipIcon'
                remixicon='RiAttachment2'
                className='size-3.5'
              />
            </Button>
            <Button
              size='icon'
              tabIndex={-1}
              className='bg-primary text-primary-foreground hover:bg-primary/90 size-8 shrink-0 rounded-full'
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
    <div aria-hidden='true' className='flex min-h-0 flex-1 items-center justify-center overflow-hidden p-2'>
      <ComposerIllustration />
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
