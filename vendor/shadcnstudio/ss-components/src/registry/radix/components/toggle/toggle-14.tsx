'use client'

import { useState } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Toggle } from '@/registry/radix/ui/toggle'

const iconVariants = {
  initial: { opacity: 0, rotate: -90, scale: 0.5 },
  animate: {
    opacity: 1,
    rotate: 0,
    scale: 1,
    transition: { type: 'spring' as const, stiffness: 200, damping: 15 }
  },
  exit: {
    opacity: 0,
    rotate: 90,
    scale: 0.5,
    transition: { duration: 0.15, ease: 'easeIn' as const }
  }
}

const MotionThemeToggle = () => {
  const [isDark, setIsDark] = useState(false)

  return (
    <Toggle
      aria-label='theme toggle'
      pressed={isDark}
      onPressedChange={setIsDark}
      className='bg-transparent hover:bg-transparent data-[state=on]:bg-transparent'
    >
      <AnimatePresence mode='wait' initial={false}>
        <motion.span
          key={isDark ? 'moon' : 'sun'}
          variants={iconVariants}
          initial='initial'
          animate='animate'
          exit='exit'
          className='flex items-center justify-center'
        >
          {isDark ? (
            <IconPlaceholder
              lucide='MoonIcon'
              tabler='IconMoon'
              hugeicons='Moon02Icon'
              phosphor='MoonIcon'
              remixicon='RiMoonLine'
              className='size-6'
            />
          ) : (
            <IconPlaceholder
              lucide='SunIcon'
              tabler='IconSun'
              hugeicons='Sun03Icon'
              phosphor='SunIcon'
              remixicon='RiSunLine'
              className='size-6'
            />
          )}
        </motion.span>
      </AnimatePresence>
    </Toggle>
  )
}

export default MotionThemeToggle
