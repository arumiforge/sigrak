'use client'

import type { ReactElement } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { motion } from 'motion/react'

import { Carousel, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { MotionPreset } from '@/components/ui/motion-preset'

import { cn } from '@/lib/utils'

type GalleryImage = {
  image: string
  alt: string
}

type GalleryFeature = {
  icon: ReactElement
  title: string
  description: string
}

const CARD_ASPECT = 0.75 // width / height
const PERSPECTIVE_RATIO = 2800 / 356 // perspective distance relative to card width, matched to the reference fan
const BASE_CARD_WIDTH = 356 // card width the reference's exact transform values below were measured at

// Exact per-offset transform values measured from the reference clinic-gallery fan (devtools computed style)
const CARD_TRANSFORMS: Record<
  number,
  { x: number; y: number; z: number; scale: number; rotateX: number; rotateY: number; rotateZ: number }
> = {
  [-2]: { x: -462, y: -90, z: -399, scale: 0.94, rotateX: 16, rotateY: 48, rotateZ: -6 },
  [-1]: { x: -231, y: -45, z: -174.5, scale: 1, rotateX: 8, rotateY: 24, rotateZ: -3 },
  [0]: { x: 0, y: 0, z: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0 },
  [1]: { x: 231, y: -23, z: -174.5, scale: 1, rotateX: -8, rotateY: -24, rotateZ: 3 },
  [2]: { x: 462, y: -46, z: -399, scale: 0.94, rotateX: -16, rotateY: -48, rotateZ: 6 }
}

const SPRING = { type: 'spring' as const, stiffness: 260, damping: 26, mass: 0.9 }
const AUTO_ROTATE_DELAY = 3500

function getCardTransform(offset: number, cardWidth: number, isMobile: boolean) {
  // Phone screens show a plain single-slide carousel — no fan, each slide parked exactly one
  // card-width away so changing the active slide reads as a classic horizontal slide
  if (isMobile) {
    return {
      x: offset * cardWidth,
      y: 0,
      z: 0,
      scale: 1,
      rotateX: 0,
      rotateY: 0,
      rotateZ: 0,
      opacity: 1,
      filter: 'none',
      zIndex: offset === 0 ? 20 : 0
    }
  }

  const t = CARD_TRANSFORMS[offset] ?? CARD_TRANSFORMS[Math.sign(offset) * 2]
  const scaleRatio = cardWidth / BASE_CARD_WIDTH
  const isCenter = offset === 0

  return {
    x: t.x * scaleRatio,
    y: t.y * scaleRatio,
    z: t.z * scaleRatio,
    scale: t.scale,
    rotateX: t.rotateX,
    rotateY: t.rotateY,
    rotateZ: t.rotateZ,
    opacity: isCenter ? 1 : 0.85,

    // Every non-center card is evenly dulled so the active card reads as clearly highlighted
    filter: isCenter ? 'brightness(1) saturate(1)' : 'brightness(0.9) saturate(0.9)',
    zIndex: 20 - Math.abs(offset)
  }
}

const Gallery = ({ galleryImages, features }: { galleryImages: GalleryImage[]; features: GalleryFeature[] }) => {
  const total = galleryImages.length
  const [active, setActive] = useState(0)
  const [containerWidth, setContainerWidth] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const cardWidth = isMobile ? containerWidth : Math.min(Math.max(containerWidth * 0.3, 150), 356)
  const cardHeight = cardWidth / CARD_ASPECT

  // Outer cards drift upward as they fan out — reserve headroom so they never clip (not needed for the flat mobile slide)
  const topOffset = isMobile ? 0 : Math.abs((CARD_TRANSFORMS[2].y * cardWidth) / BASE_CARD_WIDTH) * 1.2
  const containerHeight = cardHeight + topOffset

  const go = useCallback((dir: 1 | -1) => setActive(i => (i + dir + total) % total), [total])

  // Track available width so the fan scales to its container instead of a fixed pixel size
  useEffect(() => {
    const el = containerRef.current

    if (!el) return

    const observer = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width))

    observer.observe(el)

    return () => observer.disconnect()
  }, [])

  // Phone screens get a plain single-slide carousel instead of the fan
  useEffect(() => {
    const mql = window.matchMedia('(max-width: 639px)')
    const update = () => setIsMobile(mql.matches)

    update()
    mql.addEventListener('change', update)

    return () => mql.removeEventListener('change', update)
  }, [])

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'ArrowRight') go(1)
    }

    window.addEventListener('keydown', handler)

    return () => window.removeEventListener('keydown', handler)
  }, [go])

  // Auto-rotate — re-armed on every change (auto or manual) so it always waits a full delay before advancing again
  useEffect(() => {
    const id = setTimeout(() => go(1), AUTO_ROTATE_DELAY)

    return () => clearTimeout(id)
  }, [active, go])

  return (
    <section className='overflow-x-clip py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Header */}
        <div>
          <MotionPreset
            fade
            slide={{ direction: 'down', offset: 50 }}
            blur
            transition={{ duration: 0.5 }}
            className='mb-12 space-y-4 text-center sm:mb-16 lg:mb-24'
          >
            <div className='flex flex-col items-center gap-4 text-center'>
              <span className='text-muted-foreground inline-flex w-fit shrink-0 items-center justify-center gap-2 text-base whitespace-nowrap uppercase'>
                <span className='bg-primary size-4 rounded-full' aria-hidden='true' />
                Clinic Gallery
              </span>
              <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
                A Calm Clinic Space Designed Around Your Comfort
              </h2>
              <p className='text-muted-foreground text-lg'>
                Explore our warm, modern clinic environment designed to make every visit feel comfortable.
              </p>
            </div>
          </MotionPreset>
        </div>

        {/* Fan Gallery Carousel */}
        <MotionPreset fade blur slide={{ direction: 'down', offset: 50 }} delay={0.9} transition={{ duration: 0.5 }}>
          <Carousel className='w-full pb-8 select-none sm:pb-12 lg:pb-16'>
            <div
              ref={containerRef}
              className='relative w-full'
              style={{
                height: containerHeight || 320,
                perspective: cardWidth * PERSPECTIVE_RATIO || 2800,
                transformStyle: 'preserve-3d',
                overflow: isMobile ? 'hidden' : 'visible'
              }}
            >
              {galleryImages.map((slide, i) => {
                // Shortest signed offset around the loop
                const raw = (i - active + total) % total
                const offset = raw > total / 2 ? raw - total : raw

                const { x, y, z, scale, rotateX, rotateY, rotateZ, opacity, filter, zIndex } = getCardTransform(
                  offset,
                  cardWidth,
                  isMobile
                )

                return (
                  <motion.div
                    key={slide.image}
                    className={cn(
                      'absolute left-1/2 -translate-x-1/2 cursor-pointer overflow-hidden rounded-2xl transition-shadow duration-300 md:shadow-xl',
                      offset === 0 ? 'ring-background ring-2' : 'ring-background ring-0'
                    )}
                    style={{ top: topOffset, width: cardWidth, height: cardHeight, zIndex }}
                    animate={{ x, y, z, scale, rotateX, rotateY, rotateZ, opacity, filter }}
                    transition={SPRING}
                    onClick={() => setActive(i)}
                    aria-label={`View ${slide.alt}`}
                  >
                    <img src={slide.image} alt={slide.alt} className='size-full object-cover' draggable={false} />
                    <div
                      aria-hidden='true'
                      className='pointer-events-none absolute inset-0 bg-linear-[115deg] from-[color-mix(in_oklch,var(--primary-foreground)_18%,transparent)] via-transparent via-42% to-[#0000001f]'
                    />
                    <div
                      aria-hidden='true'
                      className='pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-linear-to-t from-[#00000042] to-[#00000000]'
                    />
                  </motion.div>
                )
              })}

              <CarouselPrevious size='icon' className='left-0 z-30 lg:left-5' onClick={() => go(-1)} disabled={false} />
              <CarouselNext size='icon' className='right-0 z-30 lg:right-5' onClick={() => go(1)} disabled={false} />
            </div>
          </Carousel>
        </MotionPreset>

        {/* Feature Highlights */}
        <MotionPreset fade blur slide={{ direction: 'down', offset: 50 }} delay={1.2} transition={{ duration: 0.5 }}>
          <div className='grid grid-cols-1 gap-6 p-6 md:grid-cols-2 xl:grid-cols-4'>
            {features.map((feature, index) => (
              <div
                key={index}
                className='flex gap-3 px-2 max-sm:border-b max-sm:pb-4 max-sm:last:border-b-0 md:border-r md:even:border-r-0 xl:last:border-r-0! xl:even:border-r'
              >
                {feature.icon}
                <div className='space-y-1.5'>
                  <h3 className='text-base font-medium'>{feature.title}</h3>
                  <p className='text-muted-foreground text-sm'>{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </MotionPreset>
      </div>
    </section>
  )
}

export default Gallery
