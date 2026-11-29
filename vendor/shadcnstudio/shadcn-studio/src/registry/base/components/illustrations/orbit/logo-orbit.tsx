import * as React from 'react'

import { IllustrationsBackground } from '@/registry/base/components/illustrations/illustrations-background'
import { Orbiting } from '@/registry/base/ui/orbiting'

import { cn } from '@/registry/base/lib/utils'

type LogoProps = string

export interface RingConfig {
  ringSize?: number
  logoSize?: number
  logos?: LogoProps[]
  duration?: number
  reverse?: boolean
  dashed?: boolean
}

export interface LogoOrbitProps extends React.HTMLAttributes<HTMLDivElement> {
  orbitData?: RingConfig[]
  background?: 'ripple' | 'gradient' | 'particles' | 'grid' | 'none'
  isometric?: boolean
  trigger?: 'default' | 'orbit' | 'hover'
  children?: React.ReactElement
}

const LogoOrbit = (props: LogoOrbitProps) => {
  const {
    orbitData: logoConfig,
    isometric = false,
    trigger = 'default',
    background = 'none',
    children,
    className,
    ...rest
  } = props

  const outerRing = logoConfig?.reduce<RingConfig | undefined>(
    (max, ring) => ((ring.ringSize ?? 0) > (max?.ringSize ?? 0) ? ring : max),
    undefined
  )

  const containerSize = Math.max(124, (outerRing?.ringSize ?? 0) + (outerRing?.logoSize ?? 32))

  return (
    <div
      style={{
        height: containerSize,
        width: containerSize,
        ...(isometric && { transform: 'rotateX(45deg) rotateZ(-45deg)' })
      }}
      className={cn('group relative flex flex-col items-center justify-center', className)}
      {...rest}
    >
      <IllustrationsBackground background={background} />
      {logoConfig?.map((ring, index) => (
        <Orbiting
          key={index}
          radius={(ring.ringSize ?? 100) / 2}
          duration={ring.duration}
          strokeWidth={1}
          dashed={ring.dashed}
          startingAngle={45}
          reverse={ring.reverse}
          className={cn({
            paused: trigger === 'default',
            'paused group-hover:running': trigger === 'hover'
          })}
        >
          {ring.logos?.map((logo, logoIndex) => (
            <span
              key={logoIndex}
              style={{
                height: ring.logoSize ?? 32,
                width: ring.logoSize ?? 32
              }}
              className='bg-background grid place-content-center rounded-full border p-2 shadow-sm'
            >
              <img src={logo} alt={`Logo ${logoIndex}`} className='dark:invert' />
            </span>
          ))}
        </Orbiting>
      ))}
      {children}
    </div>
  )
}

export default LogoOrbit
