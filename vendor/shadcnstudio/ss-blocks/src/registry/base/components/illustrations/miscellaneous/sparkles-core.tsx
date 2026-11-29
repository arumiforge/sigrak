'use client'

// React Imports
import { useEffect, useId, useState } from 'react'

// Third-party Imports
import { Particles, initParticlesEngine } from '@tsparticles/react'
import { loadSlim } from '@tsparticles/slim'
import { motion, useAnimation } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

type SparklesCoreProps = {
  id?: string
  className?: string
  background?: string
  minSize?: number
  maxSize?: number
  speed?: number
  particleColor?: string
  particleDensity?: number
}

export const SparklesCore = ({
  id,
  className,
  background = 'transparent',
  minSize = 1,
  maxSize = 3,
  speed = 4,
  particleColor = '#808080',
  particleDensity = 120
}: SparklesCoreProps) => {
  const [isReady, setIsReady] = useState(false)
  const controls = useAnimation()
  const generatedId = useId()

  useEffect(() => {
    initParticlesEngine(async engine => {
      await loadSlim(engine)
    }).then(() => setIsReady(true))
  }, [])

  return (
    <motion.div animate={controls} className={cn('opacity-0', className)}>
      {isReady && (
        <Particles
          id={id ?? generatedId}
          className='size-full'
          particlesLoaded={async container => {
            if (container) controls.start({ opacity: 1, transition: { duration: 1 } })
          }}
          options={{
            background: { color: { value: background } },
            fullScreen: { enable: false, zIndex: 1 },
            fpsLimit: 120,
            detectRetina: true,
            interactivity: {
              events: { onClick: { enable: true, mode: 'push' } },
              modes: { push: { quantity: 4 } }
            },
            particles: {
              color: { value: particleColor },
              move: {
                enable: true,
                direction: 'none',
                outModes: { default: 'out' },
                speed: { min: 0.1, max: 1 }
              },
              number: {
                density: { enable: true, width: 400, height: 400 },
                value: particleDensity
              },
              opacity: {
                value: { min: 0.1, max: 1 },
                animation: { enable: true, speed, sync: false, startValue: 'random' }
              },
              shape: { type: 'circle' },
              size: { value: { min: minSize, max: maxSize } }
            }
          }}
        />
      )}
    </motion.div>
  )
}
