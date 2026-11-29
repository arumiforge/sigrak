'use client'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { MotionPreset } from '@/components/ui/motion-preset'

const HeroSection = () => {
  return (
    <section className='bg-muted -mt-16 flex min-h-screen w-full pt-16'>
      <div className='mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='relative flex h-full items-start'>
          {/* Hero Content */}
          <div className='z-1 flex w-full flex-col items-center gap-7 py-32 max-lg:text-center lg:items-start lg:py-12'>
            <MotionPreset
              fade
              slide
              transition={{ duration: 0.5 }}
              className='flex items-center gap-4 rounded-md border px-4 py-2.5'
            >
              <p className='font-semibold uppercase'>Compatible With:</p>

              <a href='#'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/tailwind-logo.png'
                  alt='TailwindCSS Logo'
                  className='w-7'
                />
              </a>
              <a href='#'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/nextjs-logo.png'
                  alt='Next.js logo'
                  className='w-5.5'
                />
              </a>
              <a href='#'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/shadcn-logo.png'
                  alt='Shadcn logo'
                  className='w-5.5'
                />
              </a>

              <Tooltip>
                <TooltipTrigger asChild>
                  <a href='#'>
                    <IconPlaceholder
                      lucide='SquarePlusIcon'
                      tabler='IconSquarePlus'
                      hugeicons='AddSquareIcon'
                      phosphor='PlusSquareIcon'
                      remixicon='RiAddBoxLine'
                    />
                  </a>
                </TooltipTrigger>
                <TooltipContent>Integrate with all your framework</TooltipContent>
              </Tooltip>
            </MotionPreset>

            <MotionPreset
              component='h1'
              fade
              slide
              delay={0.3}
              transition={{ duration: 0.5 }}
              className='max-w-xl text-3xl leading-[1.29167] font-bold text-pretty sm:text-4xl lg:text-5xl'
            >
              The{' '}
              <div className='animate-flip text-muted-foreground relative -mb-px inline-block h-7.5 w-36.5 origin-center transform-3d sm:h-9 sm:w-43.5 lg:h-12 lg:w-58'>
                <div className='absolute flex h-full origin-center transform-[rotateX(0deg)_translateZ(20px)] backface-hidden'>
                  Easiest
                </div>
                <div className='absolute flex h-full origin-center transform-[rotateX(-120deg)_translateZ(20px)] backface-hidden'>
                  Effortless
                </div>
                <div className='absolute flex h-full origin-center transform-[rotateX(-240deg)_translateZ(20px)] backface-hidden'>
                  Seamless
                </div>
              </div>
              <br />
              Component Library for Shadcn UI
            </MotionPreset>

            <MotionPreset
              component='p'
              fade
              slide
              delay={0.6}
              transition={{ duration: 0.5 }}
              className='text-muted-foreground max-w-xl text-lg'
            >
              An open-source collection of copy-and-paste shadcn components, blocks, and templates - paired with a
              powerful theme generator to craft, customize, and ship faster.
            </MotionPreset>

            <MotionPreset
              fade
              slide
              delay={0.9}
              transition={{ duration: 0.5 }}
              className='flex flex-wrap justify-center gap-4'
            >
              <Button size='lg' asChild>
                <a href='#'>Get Started</a>
              </Button>
              <Button
                size='lg'
                className='bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer font-mono'
                onClick={() => {
                  navigator.clipboard.writeText('npx shadcn@latest add hero-section-09')
                }}
              >
                npx shadcn@latest add hero-section-09
              </Button>
            </MotionPreset>
          </div>

          {/* Hero Image */}
          <MotionPreset
            fade
            slide={{ direction: 'right' }}
            delay={1.2}
            transition={{ duration: 0.5 }}
            className='absolute right-0 shrink-0 max-lg:hidden lg:max-[1100px]:top-10 lg:max-xl:translate-x-40 xl:top-0 xl:w-[87.4%]'
          >
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-20.png'
              alt='Mobile screen'
              className='dark:hidden'
            />
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-20-dark.png'
              alt='Mobile screen'
              className='hidden dark:inline-block'
            />
          </MotionPreset>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
