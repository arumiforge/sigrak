// Component Imports
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { NumberTicker } from '@/components/ui/number-ticker'
import HeroTestimonialCarousel from './hero-testimonial-carousel'
import { MotionPreset } from '@/components/ui/motion-preset'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type AvatarItem = {
  src: string
  name: string
  fallback: string
}

export type CarouselItems = {
  avatar: string
  name: string
  quote: string
}

const HeroSection = ({ avatars, carouselData }: { avatars: AvatarItem[]; carouselData: CarouselItems[] }) => {
  return (
    <section className='relative flex min-h-screen w-full flex-col justify-center overflow-hidden'>
      <video
        src='https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/hero-section-iamges/hero-video.webm'
        autoPlay
        muted
        loop
        playsInline
        className='absolute inset-0 -z-1 size-full object-cover'
      />
      <div className='text-primary-foreground mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex max-w-lg flex-col gap-4'>
          <MotionPreset
            fade
            blur
            slide={{ direction: 'down', offset: 75 }}
            transition={{ duration: 0.45 }}
            className='flex items-center gap-2.5'
          >
            <AvatarGroup>
              {avatars.map((avatar, i) => {
                return (
                  <Avatar
                    key={i}
                    className='size-8 ring-1! transition-transform duration-300 hover:scale-110 dark:ring-white'
                  >
                    <AvatarImage src={avatar.src} alt={avatar.name} />
                    <AvatarFallback className='text-xs'>{avatar.fallback}</AvatarFallback>
                  </Avatar>
                )
              })}
            </AvatarGroup>
            <div className='text-base font-medium text-white'>
              <NumberTicker value={16} stiffness={100} />
              K+ Happy Clients
            </div>
          </MotionPreset>
          <MotionPreset
            component='h1'
            fade
            blur
            slide={{ direction: 'down', offset: 75 }}
            transition={{ duration: 0.45 }}
            delay={0.2}
            className='text-4xl font-bold text-white md:text-5xl lg:text-6xl'
          >
            Better Skin With PureSkin
          </MotionPreset>
          <MotionPreset
            fade
            blur
            slide={{ direction: 'down', offset: 75 }}
            transition={{ duration: 0.45 }}
            delay={0.3}
            className='text-lg text-white'
          >
            Showcase treatments, build trust, highlight results, and simplify consultation booking.
          </MotionPreset>
          <MotionPreset
            fade
            slide={{ direction: 'down', offset: 75 }}
            transition={{ duration: 0.45 }}
            delay={0.4}
            className='flex flex-wrap items-center gap-4'
          >
            <Button
              render={<a href='#'>Book Appointment</a>}
              nativeButton={false}
              size='lg'
              className='relative overflow-hidden rounded-full border-none bg-[#D17034]! text-white before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] before:bg-size-[250%_250%,100%_100%] before:bg-position-[200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-position-[-100%_0,0_0]'
            />
            <Button
              variant='outline'
              nativeButton={false}
              size='lg'
              render={
                <a href='#'>
                  Explore More
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight02Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                    data-icon='inline-end'
                    className='size-0 opacity-0 transition-all duration-300 group-hover/button:size-4 group-hover/button:opacity-100'
                  />
                </a>
              }
              className='rounded-full border-[#DEC8BC]! text-white! hover:bg-transparent max-lg:bg-white/15 max-lg:backdrop-blur-lg lg:bg-transparent dark:hover:bg-transparent'
            />
          </MotionPreset>
          <HeroTestimonialCarousel carouselData={carouselData} />
        </div>
      </div>
      <div className='absolute -left-20 -z-1 h-full w-full max-w-150 scale-200 rotate-33 bg-linear-to-r from-[#633B2C] to-transparent dark:bg-linear-to-r dark:from-[#0e0705]' />
    </section>
  )
}

export default HeroSection
