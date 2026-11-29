'use client'

// React Imports
import { useEffect, useState } from 'react'

// Third-party Imports
import { motion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

const TYPING_DELAY = 60
const HOLD_DELAY = 1400
const SWITCH_DELAY = 500

const TypewriterText = ({ sequence, className }: { sequence: string[]; className?: string }) => {
  const [display, setDisplay] = useState('')
  const sequenceKey = sequence.join('\n')

  useEffect(() => {
    const messages = sequenceKey.split('\n')
    let messageIndex = 0
    let charIndex = 0
    let isDeleting = false
    let timer: ReturnType<typeof setTimeout>

    const tick = () => {
      const current = messages[messageIndex]

      if (!isDeleting) {
        charIndex += 1
        setDisplay(current.slice(0, charIndex))

        if (charIndex >= current.length) {
          timer = setTimeout(() => {
            isDeleting = true
            tick()
          }, HOLD_DELAY)

          return
        }
      } else {
        charIndex -= 1
        setDisplay(current.slice(0, charIndex))

        if (charIndex <= 0) {
          isDeleting = false
          messageIndex = (messageIndex + 1) % messages.length
          timer = setTimeout(tick, SWITCH_DELAY)

          return
        }
      }

      timer = setTimeout(tick, TYPING_DELAY)
    }

    timer = setTimeout(tick, TYPING_DELAY)

    return () => clearTimeout(timer)
  }, [sequenceKey])

  return (
    <span className={cn('inline-flex items-center', className)}>
      {display}
      <motion.span
        aria-hidden='true'
        animate={{ opacity: [1, 1, 0, 0] }}
        transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
        className='bg-foreground ml-1 inline-block h-[0.9em] w-0.5'
      />
    </span>
  )
}

export default TypewriterText
