'use client'

// React Imports
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

// Third-party Imports
import Autoplay from 'embla-carousel-autoplay'
import { AnimatePresence, motion } from 'motion/react'

// Component Imports
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel'
import { Button } from '@/components/ui/button'
import { MotionPreset } from '@/components/ui/motion-preset'
import Categories from './categories'

type HeroSectionProps = {
  arrowRightIcon: ReactNode
  categories: { title: string; courses: number; workshops: number; icon: ReactNode }[]
  categoriesViewIcon: ReactNode
}

const timerDigits = (value: number) =>
  String(value)
    .padStart(2, '0')
    .split('')
    .map((digit, index) => (
      <span key={index} className='relative inline-block h-[1.5em] w-[0.6em] overflow-hidden align-middle'>
        <AnimatePresence mode='wait'>
          <motion.span
            key={digit}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className='absolute inset-0 flex items-center justify-center'
          >
            {digit}
          </motion.span>
        </AnimatePresence>
      </span>
    ))

const HeroSection = ({ arrowRightIcon, categories, categoriesViewIcon }: HeroSectionProps) => {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)

  const [timer, setTimer] = useState({
    days: 1,
    hours: 11,
    minutes: 43,
    seconds: 6
  })

  useEffect(() => {
    const timing = setInterval(() => {
      setTimer(prev => {
        let { days, hours, minutes, seconds } = prev

        if (days === 0 && hours === 0 && minutes === 0 && seconds === 0) {
          return { days: 1, hours: 11, minutes: 43, seconds: 6 }
        }

        if (seconds > 0) {
          seconds--
        } else if (minutes > 0) {
          minutes--
          seconds = 59
        } else if (hours > 0) {
          hours--
          minutes = 59
          seconds = 59
        } else if (days > 0) {
          days--
          hours = 23
          minutes = 59
          seconds = 59
        }

        return { days, hours, minutes, seconds }
      })
    }, 1000)

    return () => clearInterval(timing)
  }, [])

  useEffect(() => {
    if (!api) return

    const updateCurrent = () => {
      setCurrent(api.selectedScrollSnap())
    }

    updateCurrent()

    api.on('select', updateCurrent)

    return () => {
      api.off('select', updateCurrent)
    }
  }, [api])

  return (
    <section className='pt-8 pb-8 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-24'>
      <div className='mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'>
        <MotionPreset fade slide={{ direction: 'down', offset: 40 }} transition={{ duration: 0.5, ease: 'easeOut' }}>
          <Carousel
            setApi={setApi}
            opts={{ loop: true }}
            plugins={[Autoplay({ delay: 2000, stopOnInteraction: true })]}
            className='relative'
          >
            <CarouselContent>
              {/* Card 1 */}
              <CarouselItem>
                <div className='bg-primary/15 flex h-full justify-center overflow-hidden rounded-lg lg:max-h-105'>
                  <div className='grid w-full items-center gap-10 overflow-hidden px-6 pt-10 lg:grid-cols-2 lg:px-8 lg:pt-0'>
                    <MotionPreset
                      fade
                      slide={{ direction: 'left', offset: 40 }}
                      delay={0.2}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                      className='flex flex-col gap-4'
                    >
                      <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
                        Empowering Learners to Shape the Future
                      </h2>
                      <p className='text-muted-foreground text-base font-normal'>
                        Take your skills to the next level with industry-leading courses designed to help you succeed.
                        Whether you&apos;re looking to start a new career or level up in your current field, we have the
                        resources to get you there.
                      </p>
                      <Button asChild size='lg' className='group w-fit'>
                        <a href='#'>
                          Explore marketing courses
                          <span className='transition-transform duration-300 group-hover:translate-x-0.5'>
                            {arrowRightIcon}
                          </span>
                        </a>
                      </Button>
                    </MotionPreset>

                    <div className='relative ms-auto me-auto flex min-h-80 w-full items-end justify-center max-sm:min-h-70 md:mt-6 lg:ms-0 lg:me-2.25 lg:justify-end lg:max-xl:origin-bottom-right lg:max-xl:scale-85'>
                      {/* Back polygon */}
                      <MotionPreset
                        fade
                        delay={0.5}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className='bg-primary/10 absolute -right-29 -bottom-46 size-96 rotate-42 md:right-4 md:-bottom-24 lg:-right-30 lg:-bottom-23'
                      />

                      {/* Front polygon */}
                      <MotionPreset
                        fade
                        delay={0.5}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className='bg-primary/20 absolute -bottom-53 -left-17 size-96 rotate-42 md:-bottom-30 md:left-20 lg:-left-1 xl:-bottom-30 xl:left-20'
                      />

                      <MotionPreset
                        component='img'
                        fade
                        slide={{ direction: 'right', offset: 40 }}
                        delay={0.2}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        motionProps={{
                          src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/hero-section/hero-2.png',
                          alt: 'Digital marketing course preview',
                          fetchPriority: 'high'
                        }}
                        className='relative z-10 max-h-105 max-w-full object-contain max-md:max-h-80 md:w-auto'
                      />

                      {/* Floating card */}
                      <MotionPreset
                        fade
                        delay={0.5}
                        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.2 }}
                        className='bg-card absolute top-18 left-16 z-20 hidden rounded-lg border border-white/70 px-4 py-2 shadow-md md:block lg:-left-5 xl:left-21'
                      >
                        <h3 className='text-lg font-semibold'>Digital Marketing</h3>

                        <p className='text-muted-foreground flex items-center gap-2 text-xs'>
                          230 courses
                          <span className='bg-muted-foreground inline-block rounded-full p-0.5' />
                          1000+ Students
                        </p>
                      </MotionPreset>
                    </div>
                  </div>
                </div>
              </CarouselItem>

              {/* Card 2 */}
              <CarouselItem>
                <div className='flex h-full justify-center overflow-hidden rounded-lg bg-green-600/10 lg:max-h-105 dark:bg-green-400/10'>
                  <div className='grid w-full items-center gap-10 overflow-hidden px-6 pt-10 lg:grid-cols-2 lg:px-8 lg:pt-0'>
                    <MotionPreset
                      fade
                      slide={{ direction: 'left', offset: 40 }}
                      delay={0.2}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                      className='flex flex-col gap-4'
                    >
                      <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
                        Hurry! Limited Time Offer on All Courses!
                      </h2>
                      <p className='text-muted-foreground text-base font-normal'>
                        Time is running out! Our biggest sale of the year is here, and you don&apos;t want to miss it.
                        For a limited time only, all of our top-rated courses are available at unbeatable prices.
                      </p>
                      <Button asChild size='lg' className='group w-fit'>
                        <a href='#'>
                          Explore all courses
                          <span className='transition-transform duration-300 group-hover:translate-x-0.5'>
                            {arrowRightIcon}
                          </span>
                        </a>
                      </Button>
                    </MotionPreset>

                    <div className='relative ms-auto me-auto flex min-h-80 w-full items-end justify-center max-sm:top-5 max-sm:min-h-70 md:mt-6 md:justify-end md:max-xl:origin-bottom-right md:max-xl:scale-85 lg:ms-0 lg:me-2.25'>
                      {/* Back rectangle */}
                      <MotionPreset
                        fade
                        delay={0.5}
                        transition={{ duration: 0.2 }}
                        className='absolute -right-5 -bottom-23 z-0 size-96 -rotate-10 border border-green-400 p-2 md:right-20 lg:-right-5 lg:-bottom-23 dark:border-green-400/10'
                      >
                        <div className='h-full bg-green-600/10 dark:bg-green-400/10' />
                      </MotionPreset>

                      {/* Front rectangle */}
                      <MotionPreset
                        fade
                        delay={0.5}
                        transition={{ duration: 0.2 }}
                        className='absolute -right-50 -bottom-12 z-0 size-96 rotate-10 border border-green-400 p-2 md:-right-21 lg:-right-50 lg:-bottom-12 dark:border-green-400/10'
                      >
                        <div className='h-full bg-green-600/10 dark:bg-green-400/10' />
                      </MotionPreset>

                      <MotionPreset
                        component='img'
                        fade
                        slide={{ direction: 'right', offset: 40 }}
                        delay={0.2}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        motionProps={{
                          src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/hero-section/hero-3.png',
                          alt: 'Limited time course offer preview',
                          loading: 'lazy'
                        }}
                        className='relative -right-8 z-10 max-h-105 max-w-full object-contain max-md:max-h-90 md:-bottom-6 md:w-auto lg:bottom-2'
                      />

                      {/* Offer countdown card */}
                      <MotionPreset
                        fade
                        delay={0.5}
                        transition={{ duration: 0.2 }}
                        className='bg-card absolute top-18 left-16 z-20 hidden rounded-lg border border-white/70 px-4 py-2 shadow-md md:block lg:-left-12 xl:left-16'
                      >
                        <p className='pb-1 text-xs'>Offer expires in:</p>

                        <div className='flex gap-4'>
                          <div className='flex flex-col items-center'>
                            <span className='w-fit rounded-md bg-gray-100 px-3 py-2 text-center dark:bg-gray-400/10'>
                              {timerDigits(timer.days)}
                            </span>
                            <p className='text-xs'>Days</p>
                          </div>

                          <div className='flex flex-col items-center'>
                            <span className='w-fit rounded-md bg-gray-100 px-3 py-2 text-center dark:bg-gray-400/10'>
                              {timerDigits(timer.hours)}
                            </span>
                            <p className='text-xs'>Hours</p>
                          </div>

                          <div className='flex flex-col items-center'>
                            <span className='w-fit rounded-md bg-gray-100 px-3 py-2 text-center dark:bg-gray-400/10'>
                              {timerDigits(timer.minutes)}
                            </span>
                            <p className='text-xs'>Minutes</p>
                          </div>

                          <div className='flex flex-col items-center'>
                            <span className='w-fit rounded-md bg-gray-100 px-3 py-2 text-center dark:bg-gray-400/10'>
                              {timerDigits(timer.seconds)}
                            </span>
                            <p className='text-xs'>Seconds</p>
                          </div>
                        </div>
                      </MotionPreset>
                    </div>
                  </div>
                </div>
              </CarouselItem>

              {/* Card 3 */}
              <CarouselItem>
                <div className='flex h-full justify-center overflow-hidden rounded-lg bg-amber-600/10 lg:h-105 dark:bg-amber-400/10'>
                  <div className='grid w-full items-center gap-10 overflow-hidden px-6 pt-10 lg:grid-cols-2 lg:px-8 lg:pt-0'>
                    <MotionPreset
                      fade
                      slide={{ direction: 'left', offset: 40 }}
                      delay={0.2}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                      className='flex flex-col gap-4'
                    >
                      <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
                        Become a UI Design Pro Enroll in Our Courses
                      </h2>
                      <p className='text-muted-foreground text-base font-normal'>
                        Unlock your creativity and become a UI design expert with our comprehensive courses! Whether
                        you&apos;re a beginner or looking to refine your skills, our hands-on lessons cover everything
                        from design principles to the latest tools and trends.
                      </p>
                      <Button asChild size='lg' className='group w-fit'>
                        <a href='#'>
                          Explore design courses
                          <span className='transition-transform duration-300 group-hover:translate-x-0.5'>
                            {arrowRightIcon}
                          </span>
                        </a>
                      </Button>
                    </MotionPreset>

                    <div className='relative flex min-h-85 w-full items-end justify-center max-sm:min-h-75 md:mt-6 md:h-full lg:ms-0 lg:me-2.25 lg:max-xl:origin-bottom-right lg:max-xl:scale-85'>
                      {/* Background circles */}
                      <MotionPreset
                        fade
                        delay={0.5}
                        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.1 }}
                        className='absolute top-4 left-1/2 size-70 -translate-x-1/2 rounded-full bg-amber-600/20 sm:top-5 sm:size-80 md:top-7 md:left-35 md:size-100 md:translate-x-0 lg:top-13 lg:left-8 xl:left-22 dark:bg-amber-400/20'
                      />

                      <MotionPreset
                        fade
                        delay={0.5}
                        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.1 }}
                        className='absolute top-12 left-1/2 size-52 -translate-x-1/2 rounded-full bg-amber-600/30 sm:top-14 sm:size-60 md:top-19 md:left-45 md:size-80 md:translate-x-0 lg:top-25 lg:left-18 xl:left-32 dark:bg-amber-400/30'
                      />

                      <MotionPreset
                        fade
                        delay={0.5}
                        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.1 }}
                        className='absolute top-22 left-1/2 size-36 -translate-x-1/2 rounded-full bg-amber-600/40 sm:top-25 sm:size-40 md:top-32 md:left-55 md:size-60 md:translate-x-0 lg:top-38 lg:left-28 xl:left-42 dark:bg-amber-400/40'
                      />

                      {/* Main image */}
                      <MotionPreset
                        component='img'
                        fade
                        slide={{ direction: 'right', offset: 40 }}
                        delay={0.2}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        motionProps={{
                          src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/hero-section/hero-1.png',
                          alt: 'UI design course preview',
                          loading: 'lazy'
                        }}
                        className='relative z-10 max-h-90 max-w-full object-contain max-md:max-h-75 max-sm:max-h-65 md:w-auto'
                      />

                      {/* Figma */}
                      <MotionPreset
                        component='img'
                        fade
                        delay={0.5}
                        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.2 }}
                        className='absolute bottom-48 left-4 z-10 hidden size-14 md:bottom-63 md:left-33 md:block md:size-17.75 lg:bottom-65 lg:left-9 xl:left-19'
                        motionProps={{
                          src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/hero-section/figma.png',
                          alt: 'Figma',
                          loading: 'lazy'
                        }}
                      />

                      {/* Photoshop */}
                      <MotionPreset
                        component='img'
                        fade
                        delay={0.5}
                        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.2 }}
                        className='absolute right-4 bottom-52 z-10 hidden size-14 md:right-38 md:bottom-71 md:block md:size-17.75 lg:right-16 lg:bottom-77 xl:right-28'
                        motionProps={{
                          src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/hero-section/photoshop.png',
                          alt: 'Photoshop',
                          loading: 'lazy'
                        }}
                      />

                      {/* Diamond */}
                      <MotionPreset
                        component='img'
                        fade
                        delay={0.5}
                        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.2 }}
                        className='absolute right-2 bottom-16 z-10 hidden size-14 md:right-25 md:bottom-28 md:block md:size-17.75 lg:-right-8 lg:bottom-28 xl:right-4'
                        motionProps={{
                          src: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/skillsphere/images/hero-section/daimond.png',
                          alt: 'Diamond',
                          loading: 'lazy'
                        }}
                      />

                      {/* Floating card */}
                      <MotionPreset
                        fade
                        delay={0.5}
                        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.2 }}
                        className='bg-card absolute bottom-3 left-1/2 z-20 hidden -translate-x-1/2 rounded-lg border border-white/70 px-3 py-1.5 whitespace-nowrap shadow-md md:bottom-12 md:left-10 md:block md:translate-x-0 md:px-4 md:py-2'
                      >
                        <h3 className='text-lg font-semibold'>UI Designer</h3>

                        <p className='text-muted-foreground flex items-center gap-2 text-xs'>
                          21 courses
                          <span className='bg-muted-foreground inline-block rounded-full p-0.5' />
                          1500+ Students
                        </p>
                      </MotionPreset>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            </CarouselContent>

            {/* Carousel Pagination */}
            <div className='absolute inset-x-0 bottom-6 flex justify-center gap-2 sm:bottom-8 lg:bottom-12'>
              {[0, 1, 2].map(index => (
                <button
                  key={index}
                  type='button'
                  onClick={() => api?.scrollTo(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  className={`size-2.5 rounded-full transition-all duration-300 ${
                    current === index ? 'bg-primary' : 'bg-primary/30'
                  }`}
                />
              ))}
            </div>
          </Carousel>
        </MotionPreset>

        <Categories categories={categories} viewCoursesIcon={categoriesViewIcon} />
      </div>
    </section>
  )
}

export default HeroSection
