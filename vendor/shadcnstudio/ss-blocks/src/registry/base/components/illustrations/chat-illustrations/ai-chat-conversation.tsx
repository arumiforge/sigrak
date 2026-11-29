'use client'

import { useEffect, useState } from 'react'

import { motion } from 'motion/react'

interface StreamingTextProps {
  text: string
}

export const StreamingText = ({ text }: StreamingTextProps) => (
  <>
    {text.split('').map((char, index) => (
      <motion.span
        key={index}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        {char}
      </motion.span>
    ))}
  </>
)

interface UseStreamingTextOptions {
  active?: boolean
  charsPerTick?: number
  intervalMs?: number
  startDelay?: number
}

export const useStreamingText = (text: string, options: UseStreamingTextOptions = {}) => {
  const { active = true, charsPerTick = 1, intervalMs = 30, startDelay = 0 } = options

  const [length, setLength] = useState(0)

  useEffect(() => {
    if (!active) {
      setLength(0)

      return
    }

    let tickTimer: ReturnType<typeof setTimeout>
    let cancelled = false

    let current = 0

    const startTimer = setTimeout(() => {
      const tick = () => {
        if (cancelled) return

        current = Math.min(current + charsPerTick, text.length)
        setLength(current)

        if (current < text.length) tickTimer = setTimeout(tick, intervalMs)
      }

      tick()
    }, startDelay)

    return () => {
      cancelled = true
      clearTimeout(startTimer)
      clearTimeout(tickTimer)
    }
  }, [active, text, charsPerTick, intervalMs, startDelay])

  return {
    text: text.slice(0, length),
    isStreaming: active && length < text.length,
    isDone: length >= text.length
  }
}

interface UseLineRevealOptions {
  active?: boolean
  intervalMs?: number
  startDelay?: number
}

export const useLineReveal = <T,>(lines: T[], options: UseLineRevealOptions = {}) => {
  const { active = true, intervalMs = 450, startDelay = 0 } = options

  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!active) {
      setCount(0)

      return
    }

    let tickTimer: ReturnType<typeof setTimeout>
    let cancelled = false

    let current = 0

    const startTimer = setTimeout(() => {
      const tick = () => {
        if (cancelled) return

        current = Math.min(current + 1, lines.length)
        setCount(current)

        if (current < lines.length) tickTimer = setTimeout(tick, intervalMs)
      }

      tick()
    }, startDelay)

    return () => {
      cancelled = true
      clearTimeout(startTimer)
      clearTimeout(tickTimer)
    }
  }, [active, lines, intervalMs, startDelay])

  return {
    visible: lines.slice(0, count),
    isDone: count >= lines.length
  }
}
