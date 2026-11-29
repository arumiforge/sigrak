'use client'

// React Imports
import { useId } from 'react'

// Third-party Imports
import { motion, useReducedMotion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

const thinkingDots = [
  { cx: 91, cy: 106, delay: 0 },
  { cx: 110, cy: 101, delay: 0.2 },
  { cx: 127, cy: 91, delay: 0.4 }
]

export type AgentThinkingOrbProps = {
  className?: string
}

const AgentThinkingOrb = ({ className }: AgentThinkingOrbProps) => {
  const id = useId().replace(/:/g, '')
  const reduceMotion = useReducedMotion()

  const gradientIds = {
    sphere: `sphere-${id}`,
    ring: `ring-${id}`,
    ringSoft: `ring-soft-${id}`,
    glass: `glass-${id}`,
    glow: `glow-${id}`,
    blur: `blur-${id}`
  }

  return (
    <motion.div
      aria-hidden
      className={cn('relative isolate aspect-square size-28 shrink-0 overflow-visible', className)}
      animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
    >
      <motion.div
        className='absolute inset-[18%] rounded-full blur-2xl'
        style={{ background: 'color-mix(in oklab, var(--primary) 55%, transparent)' }}
        animate={reduceMotion ? undefined : { scale: [0.9, 1.15, 0.9], opacity: [0.35, 0.65, 0.35] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      <svg viewBox='0 0 220 220' fill='none' className='relative size-full overflow-visible'>
        <defs>
          <radialGradient
            id={gradientIds.sphere}
            cx='0'
            cy='0'
            r='1'
            gradientUnits='userSpaceOnUse'
            gradientTransform='translate(88 78) rotate(47) scale(108)'
          >
            <stop stopColor='color-mix(in oklab, var(--primary) 12%, white)' />
            <stop offset='0.4' stopColor='color-mix(in oklab, var(--primary) 55%, white)' />
            <stop offset='0.75' stopColor='var(--primary)' />
            <stop offset='1' stopColor='color-mix(in oklab, var(--primary) 78%, black)' />
          </radialGradient>

          <linearGradient id={gradientIds.ring} x1='37' y1='42' x2='184' y2='178' gradientUnits='userSpaceOnUse'>
            <stop stopColor='color-mix(in oklab, var(--primary) 35%, white)' />
            <stop offset='0.5' stopColor='var(--primary)' />
            <stop offset='1' stopColor='color-mix(in oklab, var(--primary) 70%, black)' />
          </linearGradient>

          <linearGradient id={gradientIds.ringSoft} x1='182' y1='40' x2='42' y2='180' gradientUnits='userSpaceOnUse'>
            <stop stopColor='color-mix(in oklab, var(--primary) 20%, white)' />
            <stop offset='1' stopColor='color-mix(in oklab, var(--primary) 60%, white)' />
          </linearGradient>

          <linearGradient id={gradientIds.glass} x1='70' y1='64' x2='152' y2='160' gradientUnits='userSpaceOnUse'>
            <stop stopColor='white' stopOpacity='0.65' />
            <stop offset='1' stopColor='white' stopOpacity='0.05' />
          </linearGradient>

          <filter id={gradientIds.glow} x='-70%' y='-70%' width='240%' height='240%'>
            <feDropShadow dx='0' dy='0' stdDeviation='5' floodColor='var(--primary)' floodOpacity='0.45' />
            <feDropShadow dx='0' dy='5' stdDeviation='10' floodColor='var(--primary)' floodOpacity='0.25' />
          </filter>

          <filter id={gradientIds.blur}>
            <feGaussianBlur stdDeviation='5' />
          </filter>
        </defs>

        <motion.g
          style={{ transformOrigin: '110px 110px' }}
          animate={reduceMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
        >
          <circle cx={110} cy={110} r={82} stroke={`url(#${gradientIds.ringSoft})`} strokeWidth={0.8} opacity={0.25} />
        </motion.g>

        <motion.g
          style={{ transformOrigin: '110px 110px' }}
          animate={reduceMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        >
          <ellipse
            cx={110}
            cy={110}
            rx={88}
            ry={51}
            transform='rotate(-12 110 110)'
            stroke={`url(#${gradientIds.ring})`}
            strokeWidth={1.5}
            opacity={0.7}
          />
          <ellipse
            cx={110}
            cy={110}
            rx={80}
            ry={42}
            transform='rotate(24 110 110)'
            stroke={`url(#${gradientIds.ringSoft})`}
            strokeWidth={0.9}
            opacity={0.45}
          />
        </motion.g>

        <motion.g
          style={{ transformOrigin: '110px 110px' }}
          animate={reduceMotion ? undefined : { rotate: -360 }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        >
          <ellipse
            cx={110}
            cy={110}
            rx={55}
            ry={87}
            transform='rotate(32 110 110)'
            stroke={`url(#${gradientIds.ring})`}
            strokeWidth={1.25}
            opacity={0.5}
          />
          <ellipse
            cx={110}
            cy={110}
            rx={67}
            ry={81}
            transform='rotate(-27 110 110)'
            stroke={`url(#${gradientIds.ringSoft})`}
            strokeWidth={0.8}
            opacity={0.32}
          />
        </motion.g>

        <motion.g
          style={{ transformOrigin: '110px 110px' }}
          animate={reduceMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
        >
          <circle cx={190} cy={110} r={3} fill='var(--primary)' opacity={0.85} />
          <circle cx={190} cy={110} r={7} fill='var(--primary)' opacity={0.16} filter={`url(#${gradientIds.blur})`} />
        </motion.g>

        <motion.g
          style={{ transformOrigin: '110px 110px' }}
          animate={reduceMotion ? undefined : { scale: [0.945, 1.055, 0.945], opacity: [0.08, 0.18, 0.08] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx={110} cy={110} r={55} fill='var(--primary)' filter={`url(#${gradientIds.blur})`} />
        </motion.g>

        <g filter={`url(#${gradientIds.glow})`}>
          <circle
            cx={110}
            cy={110}
            r={47}
            fill={`url(#${gradientIds.sphere})`}
            stroke='color-mix(in oklab, var(--primary) 30%, white)'
            strokeWidth={1.8}
            strokeOpacity={0.8}
          />

          <circle cx={110} cy={110} r={44} fill={`url(#${gradientIds.glass})`} />

          <ellipse
            cx={87}
            cy={79}
            rx={18}
            ry={9}
            fill='white'
            fillOpacity={0.35}
            transform='rotate(-32 87 79)'
            filter={`url(#${gradientIds.blur})`}
          />

          {thinkingDots.map(dot => (
            <motion.g
              key={dot.cx}
              style={{ transformOrigin: `${dot.cx}px ${dot.cy}px` }}
              initial={{ y: 0, opacity: 0.3 }}
              animate={reduceMotion ? undefined : { y: [2, -3, 2], opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2.2, delay: dot.delay, repeat: Infinity, ease: 'easeInOut' }}
            >
              <circle cx={dot.cx} cy={dot.cy} r={2.2} fill='white' />
            </motion.g>
          ))}
        </g>
      </svg>

      <motion.div
        className='absolute bottom-[8%] left-1/2 h-[5%] w-[42%] -translate-x-1/2 rounded-full blur-md'
        style={{ background: 'color-mix(in oklab, var(--primary) 60%, transparent)' }}
        animate={reduceMotion ? undefined : { scaleX: [0.85, 1.12, 0.85], opacity: [0.2, 0.45, 0.2] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      />
    </motion.div>
  )
}

export default AgentThinkingOrb
