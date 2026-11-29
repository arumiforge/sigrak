'use client'

import { useRef, useState } from 'react'

import Autoplay from 'embla-carousel-autoplay'

import { Card, CardContent } from '@/components/ui/card'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { MotionPreset } from '@/components/ui/motion-preset'

import { cn } from '@/lib/utils'

type TeamMember = {
  img: string
  name: string
  role: string
  description: string
}[]

const Team = ({ teamMembers }: { teamMembers: TeamMember }) => {
  const [hoverImage, setHoverImage] = useState<number | null>(null)
  const [autoplay] = useState(() => Autoplay({ delay: 2500, stopOnInteraction: false }))
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const setHoverImageDebounced = (index: number | null) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
    hoverTimeoutRef.current = setTimeout(() => setHoverImage(index), 100)
  }

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl space-y-12 px-4 sm:space-y-16 sm:px-6 lg:px-8'>
        <MotionPreset fade blur slide={{ direction: 'down', offset: 50 }} transition={{ duration: 0.5 }}>
          <div className='flex flex-col items-center gap-4 text-center'>
            <span className='text-muted-foreground inline-flex w-fit shrink-0 items-center justify-center gap-2 text-base whitespace-nowrap uppercase'>
              <span className='bg-primary size-4 rounded-full' aria-hidden='true' />
              our team
            </span>
            <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>The Experts Behind Your Skin Journey</h2>
            <p className='text-muted-foreground text-lg'>
              Meet the PureSkin team combining dermatology expertise and patient-focused care at every step.
            </p>
          </div>
        </MotionPreset>
        <Card className='bg-primary/10 mx-auto max-w-248 shadow-none ring-0'>
          <CardContent
            className='hidden h-70 flex-row gap-4 sm:h-100 md:flex lg:h-135.5'
            onMouseLeave={() => setHoverImageDebounced(null)}
          >
            {teamMembers.map((member, index) => {
              const isActive = hoverImage === index

              return (
                <MotionPreset
                  key={member.name}
                  fade
                  blur
                  slide={{ direction: 'down', offset: 100 }}
                  transition={{ duration: 0.5 }}
                  delay={index * 0.15}
                  className={cn(
                    'relative flex h-full shrink-0 basis-0 transform-gpu cursor-pointer items-center justify-center overflow-hidden rounded-lg transition-[flex-grow] duration-1000 ease-in-out will-change-[flex-grow]',
                    'max-w-52.5 sm:max-w-75 lg:max-w-[25.40625rem]',
                    isActive ? 'grow-4' : 'grow'
                  )}
                  motionProps={{ onMouseEnter: () => setHoverImageDebounced(index) }}
                >
                  <div className='h-full w-[52vw] max-w-152 shrink-0 overflow-hidden'>
                    <img
                      src={member.img}
                      alt={`${member.name} - ${member.role}`}
                      className='size-full object-contain'
                    />
                  </div>
                  <div
                    className={cn(
                      'absolute inset-x-0 bottom-0 h-40 rounded-b-lg mask-[linear-gradient(to_top,black_40%,transparent)] backdrop-blur-md transition-opacity duration-500 ease-out sm:h-58',
                      isActive ? 'opacity-100 delay-500' : 'opacity-0'
                    )}
                  />

                  <div
                    className={cn(
                      'bg-card absolute inset-x-3 bottom-0 rounded-lg p-4 shadow-lg transition-transform duration-350 ease-out',
                      isActive ? '-translate-y-3 delay-800' : 'pointer-events-none translate-y-full'
                    )}
                  >
                    <p className='text-card-foreground text-sm font-semibold sm:text-base'>
                      {member.name} — {member.role}
                    </p>

                    <p className='text-muted-foreground mt-1 hidden text-sm sm:block'>{member.description}</p>
                  </div>
                </MotionPreset>
              )
            })}
          </CardContent>

          <CardContent className='md:hidden'>
            <MotionPreset fade blur slide={{ direction: 'down', offset: 75 }} transition={{ duration: 0.5 }}>
              <Carousel
                opts={{ loop: true }}
                plugins={[autoplay]}
                onMouseEnter={autoplay.stop}
                onMouseLeave={() => autoplay.reset()}
              >
                <CarouselContent>
                  {teamMembers.map(member => (
                    <CarouselItem key={member.name} className='basis-full'>
                      <div className='relative overflow-hidden rounded-lg'>
                        <img
                          src={member.img}
                          alt={`${member.name} - ${member.role}`}
                          className='aspect-3/4 w-full object-cover'
                        />
                        <div className='bg-card absolute inset-x-3 bottom-3 rounded-lg p-3 shadow-lg'>
                          <p className='text-card-foreground text-sm font-semibold'>
                            {member.name} — {member.role}
                          </p>
                          <p className='text-muted-foreground mt-1 text-sm'>{member.description}</p>
                        </div>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </MotionPreset>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export default Team
