'use client'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Type imports
import type { CTAData } from '@/registry/radix/blocks/marketing-ui/cta-section/cta-section-16/page'

// Component imports
import { Card, CardContent } from '@/components/ui/card'
import { Marquee } from '@/components/ui/marquee'
import { Button } from '@/components/ui/button'
import { MotionPreset } from '@/components/ui/motion-preset'

const CtaCard = ({ image, title }: CTAData) => {
  return (
    <Card className='relative min-h-75 w-75 shadow-none'>
      <img src={image} alt={title} className='block h-full w-auto object-cover' />

      <CardContent className='bg-card absolute bottom-0 p-6'>
        <h3 className='pb-2 text-lg font-medium'>{title}</h3>

        <Button
          variant='secondary'
          tabIndex={-1}
          className='bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground w-full'
        >
          View more
        </Button>
      </CardContent>
    </Card>
  )
}

const CTA = ({ ctaData }: { ctaData: CTAData[] }) => {
  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='relative overflow-hidden rounded-3xl shadow-md'>
          {/* Fade Effect */}
          <div className='from-background absolute inset-y-0 right-0 z-1 w-4 bg-linear-to-l to-transparent max-lg:hidden' />
          <div className='from-background dark:from-background/80 absolute inset-x-0 top-0 z-1 h-4 bg-linear-to-b to-transparent max-lg:hidden' />
          <div className='from-background dark:from-background/80 absolute inset-x-0 bottom-0 z-1 h-4 bg-linear-to-t to-transparent max-lg:hidden' />

          <div className='bg-background grid lg:grid-cols-2 lg:gap-20 xl:max-h-95'>
            {/* Left: Content Panel */}
            <div className='flex items-center p-8 md:p-12 lg:p-16 xl:max-h-95'>
              <div className='space-y-6 md:max-w-xl lg:max-w-4xl'>
                <MotionPreset
                  component='h2'
                  className='text-2xl font-semibold md:text-3xl lg:text-4xl'
                  fade
                  blur
                  slide
                  transition={{ duration: 0.5 }}
                >
                  Explore our all courses and get increase your knowledge
                </MotionPreset>

                <MotionPreset
                  component='p'
                  className='text-lg'
                  fade
                  blur
                  slide
                  delay={0.3}
                  transition={{ duration: 0.5 }}
                >
                  Become part of a thriving community where 5,482 developers come together to share knowledge,
                  collaborate on projects, and grow their skills.
                </MotionPreset>

                <MotionPreset fade blur slide delay={0.6} transition={{ duration: 0.5 }}>
                  <Button className='group w-fit cursor-pointer' asChild>
                    <a href='#'>
                      Explore All Courses
                      <IconPlaceholder
                        lucide='ArrowRightIcon'
                        tabler='IconArrowRight'
                        hugeicons='ArrowRight02Icon'
                        phosphor='ArrowRightIcon'
                        remixicon='RiArrowRightLine'
                        className='ml-2 size-4 transition-transform duration-300 group-hover:translate-x-0.5'
                      />
                    </a>
                  </Button>
                </MotionPreset>
              </div>
            </div>

            {/* Right: Content Panel */}
            <div className='relative col-span-1 overflow-hidden lg:overflow-visible'>
              {/* Responsive: Fade Effect */}
              <div className='from-background absolute inset-x-0 top-0 z-1 h-5 bg-linear-to-b to-transparent lg:hidden' />
              <div className='from-background absolute inset-x-0 bottom-0 z-1 h-5 bg-linear-to-t to-transparent lg:hidden' />

              <div className='flex h-full max-h-95 sm:rotate-z-16 sm:max-lg:ml-25 md:max-h-121 xl:max-h-95'>
                <div className='-mt-10 w-full'>
                  <Marquee pauseOnHover vertical duration={25} gap={1.5} className='mx-auto w-full px-1 max-sm:w-77'>
                    {ctaData.slice(0, 3).map((item, index) => (
                      <CtaCard key={index} {...item} />
                    ))}
                  </Marquee>
                </div>

                <div className='-mt-20 w-full max-sm:hidden'>
                  <Marquee pauseOnHover vertical duration={25} gap={1.5} reverse>
                    {ctaData.slice(3, 6).map((item, index) => (
                      <CtaCard key={index} {...item} />
                    ))}
                  </Marquee>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CTA
