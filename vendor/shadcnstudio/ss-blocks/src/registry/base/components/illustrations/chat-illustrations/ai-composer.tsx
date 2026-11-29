'use client'

import { useState, useEffect } from 'react'

import { motion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import { cn } from '@/lib/utils'

const GRADIENT_BG = 'bg-[linear-gradient(90deg,#ff4242,#a1ff42,#42a1ff,#42d0ff,#a142ff)]'

export const ComposerGradient = () => (
  <>
    <div
      aria-hidden='true'
      className={cn(
        'absolute inset-x-[2px] -bottom-[2px] -z-10 h-[26px] w-full rounded-full opacity-[0.38] blur-[17px]',
        GRADIENT_BG
      )}
    />
    <div
      aria-hidden='true'
      className={cn(
        'absolute inset-x-3 bottom-px -z-10 h-2.5 w-full rounded-full opacity-[0.26] blur-[9px]',
        GRADIENT_BG
      )}
    />
  </>
)

interface BlurRevealTextProps {
  text: string
  staggerMs: number
  charDurationMs: number
}

const BlurRevealText = ({ text, staggerMs, charDurationMs }: BlurRevealTextProps) => (
  <>
    {text.split('').map((char, index) => (
      <motion.span
        key={index}
        initial={{ opacity: 0, filter: 'blur(6px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: charDurationMs / 1000, delay: (index * staggerMs) / 1000, ease: 'easeOut' }}
      >
        {char}
      </motion.span>
    ))}
  </>
)

interface PromptTextProps {
  text: string
  phase: 'revealing' | 'holding' | 'fading' | 'paused'
  staggerMs: number
  charDurationMs: number
  className?: string
}

export const PromptText = ({ text, phase, staggerMs, charDurationMs, className }: PromptTextProps) => (
  <div className={cn('h-20 overflow-hidden text-xs leading-relaxed', className)}>
    <motion.div
      key={text}
      animate={{ opacity: phase === 'fading' || phase === 'paused' ? 0 : 1 }}
      transition={{ duration: 0.4 }}
    >
      <BlurRevealText text={text} staggerMs={staggerMs} charDurationMs={charDurationMs} />
    </motion.div>
  </div>
)

export interface ModelOption {
  value: string
  label: string
  description: string
}

interface ModelSelectorProps {
  models: ModelOption[]
  defaultValue: string
}

export const ModelSelector = ({ models, defaultValue }: ModelSelectorProps) => {
  const [selected, setSelected] = useState(defaultValue)

  const selectedLabel = models.find(model => model.value === selected)?.label

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant='outline' size='sm' className='h-7 gap-1 rounded-full px-2.5 text-[10px] font-normal' />
        }
      >
        {selectedLabel}
        <IconPlaceholder
          lucide='ChevronDownIcon'
          tabler='IconChevronDown'
          hugeicons='ArrowDown01Icon'
          phosphor='CaretDownIcon'
          remixicon='RiArrowDownSLine'
          className='size-2.5'
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-52 data-closed:animate-none data-closed:duration-0'>
        <DropdownMenuRadioGroup value={selected} onValueChange={setSelected}>
          {models.map(model => (
            <DropdownMenuRadioItem key={model.value} value={model.value} closeOnClick>
              <span className='flex flex-col'>
                <span className='text-xs font-medium'>{model.label}</span>
                <span className='text-muted-foreground text-[10px]'>{model.description}</span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface UsePlaceholderCycleOptions {
  active?: boolean
  staggerMs?: number
  charDurationMs?: number
  holdMs?: number
  fadeMs?: number
  pauseMs?: number
}

type PlaceholderPhase = 'revealing' | 'holding' | 'fading' | 'paused'

export const usePlaceholderCycle = (prompts: string[], options: UsePlaceholderCycleOptions = {}) => {
  const { active = true, staggerMs = 22, charDurationMs = 380, holdMs = 1800, fadeMs = 350, pauseMs = 350 } = options

  const [promptIndex, setPromptIndex] = useState(0)
  const [phase, setPhase] = useState<PlaceholderPhase>('revealing')

  const prompt = prompts[promptIndex] ?? ''
  const revealMs = prompt.length * staggerMs + charDurationMs

  useEffect(() => {
    if (!active) return

    let timer: ReturnType<typeof setTimeout>

    if (phase === 'revealing') {
      timer = setTimeout(() => setPhase('holding'), revealMs)
    } else if (phase === 'holding') {
      timer = setTimeout(() => setPhase('fading'), holdMs)
    } else if (phase === 'fading') {
      timer = setTimeout(() => setPhase('paused'), fadeMs)
    } else if (phase === 'paused') {
      timer = setTimeout(() => {
        setPromptIndex(current => (current + 1) % prompts.length)
        setPhase('revealing')
      }, pauseMs)
    }

    return () => clearTimeout(timer)
  }, [active, phase, revealMs, holdMs, fadeMs, pauseMs, prompts.length])

  return {
    text: prompt,
    promptIndex,
    phase,
    staggerMs,
    charDurationMs
  }
}
