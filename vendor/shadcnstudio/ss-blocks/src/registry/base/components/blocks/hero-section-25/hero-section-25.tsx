'use client'
import { useRef } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import { AnimatedBeam } from '@/components/ui/animated-beam'

import LogoVector from '@/assets/svg/logo-vector'
import FigmaIcon from '@/assets/svg/figma-icon'

const HeroSection = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const iconRef1 = useRef<HTMLDivElement>(null)
  const iconRef2 = useRef<HTMLDivElement>(null)
  const iconRef3 = useRef<HTMLDivElement>(null)
  const iconRef4 = useRef<HTMLDivElement>(null)
  const iconRef5 = useRef<HTMLDivElement>(null)
  const iconRef6 = useRef<HTMLDivElement>(null)
  const iconRef7 = useRef<HTMLDivElement>(null)
  const spanRef1 = useRef<HTMLSpanElement>(null)
  const spanRef2 = useRef<HTMLSpanElement>(null)
  const spanRef3 = useRef<HTMLSpanElement>(null)
  const spanRef4 = useRef<HTMLSpanElement>(null)
  const spanRef5 = useRef<HTMLSpanElement>(null)
  const spanRef6 = useRef<HTMLSpanElement>(null)
  const spanRef7 = useRef<HTMLSpanElement>(null)
  const spanRef8 = useRef<HTMLSpanElement>(null)

  return (
    <section className='flex-1 overflow-hidden py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto flex max-w-7xl flex-col items-center gap-8 px-4 sm:gap-16 sm:px-6 lg:gap-24 lg:px-8'>
        {/* Hero Content */}
        <div className='flex flex-col items-center gap-4 text-center'>
          <Badge variant='outline' className='h-auto text-sm'>
            Best UI kit
          </Badge>

          <h1 className='text-2xl font-semibold sm:text-3xl lg:text-5xl lg:font-bold'>
            Launch Stunning Websites <span className='underline underline-offset-3'>Effortlessly</span>
          </h1>

          <p className='text-muted-foreground max-w-4xl text-xl'>
            Build beautiful, functional websites in record time with our premium UI kits.{' '}
            <br className='max-lg:hidden' /> Enjoy ready-to-use elements for a seamless user experience.
          </p>

          <div className='flex flex-wrap items-center gap-4'>
            <Button
              size='lg'
              className='group relative w-fit overflow-hidden before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] before:bg-size-[250%_250%,100%_100%] before:bg-position-[200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-position-[-100%_0,0_0] dark:before:bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.2)_50%,transparent_75%,transparent_100%)]'
              render={<a href='#' />}
              nativeButton={false}
            >
              Get started{' '}
              <IconPlaceholder
                lucide='ArrowRightIcon'
                tabler='IconArrowRight'
                hugeicons='ArrowRight02Icon'
                phosphor='ArrowRightIcon'
                remixicon='RiArrowRightLine'
                className='transition-transform duration-200 group-hover:translate-x-0.5'
              />
            </Button>
            <Button
              size='lg'
              className='bg-primary/10 hover:bg-primary/20 [a]:hover:bg-primary/20 text-primary'
              render={<a href='#' />}
              nativeButton={false}
            >
              Learn more
            </Button>
          </div>
        </div>
        <div ref={containerRef} className='relative flex w-full flex-col items-center'>
          <div className='flex w-full max-w-4xl items-center justify-between max-md:hidden'>
            <div className='flex items-center gap-30'>
              <div
                ref={iconRef1}
                className='bg-background flex size-12 items-center justify-center rounded-xl border-[1.5px] shadow-md lg:size-15'
              >
                <IconPlaceholder
                  lucide='BotMessageSquareIcon'
                  tabler='IconMessage'
                  hugeicons='BotMessageSquare'
                  phosphor='ChatDotsIcon'
                  remixicon='RiChatSmileLine'
                  className='size-7 stroke-1 lg:size-10'
                />
              </div>
              <span ref={spanRef1} className='size-0.5 max-md:hidden'></span>
            </div>
            <div className='flex items-center gap-30'>
              <span ref={spanRef2} className='size-0.5 max-md:hidden'></span>
              <div
                ref={iconRef2}
                className='bg-background flex size-12 items-center justify-center rounded-xl border-[1.5px] shadow-md lg:size-15'
              >
                <IconPlaceholder
                  lucide='CodeXmlIcon'
                  tabler='IconCode'
                  hugeicons='SourceCodeIcon'
                  phosphor='Code'
                  remixicon='RiCodeSSlashLine'
                  className='size-7 stroke-1 lg:size-8'
                />
              </div>
            </div>
          </div>
          <div className='flex w-full items-center justify-between py-2.5'>
            <div
              ref={iconRef3}
              className='bg-background flex size-15 shrink-0 items-center justify-center rounded-xl border-[1.5px] shadow-xl md:size-18 lg:size-23'
            >
              <FigmaIcon className='size-8 stroke-1 md:size-10 lg:size-13' />
            </div>
            <div className='flex items-center justify-between md:w-full md:max-w-70 lg:max-w-100'>
              <div className='flex w-full max-w-20 justify-between max-md:hidden'>
                <span ref={spanRef3} className='size-0.5'></span>
                <span ref={spanRef4} className='size-0.5'></span>
              </div>
              <div ref={iconRef4} className='bg-background flex items-center justify-center rounded-xl border p-2'>
                <div className='bg-secondary flex size-16 items-center justify-center rounded-xl border-[1.5px] shadow-xl md:size-23'>
                  <div className='flex size-10 items-center justify-center rounded-xl bg-black md:size-16'>
                    <LogoVector className='size-10 text-white md:size-16' />
                  </div>
                </div>
              </div>
              <div className='flex w-full max-w-20 justify-between max-md:hidden'>
                <span ref={spanRef5} className='size-0.5'></span>
                <span ref={spanRef6} className='size-0.5'></span>
              </div>
            </div>
            <div
              ref={iconRef5}
              className='bg-background flex size-15 shrink-0 items-center justify-center rounded-xl border-[1.5px] shadow-xl md:size-18 lg:size-23'
            >
              <IconPlaceholder
                lucide='LayoutDashboardIcon'
                tabler='IconLayoutDashboard'
                hugeicons='DashboardSquare02Icon'
                phosphor='SquaresFourIcon'
                remixicon='RiDashboardLine'
                className='size-8 stroke-1 md:size-10 lg:size-13'
              />
            </div>
          </div>
          <div className='flex w-full max-w-4xl items-center justify-between max-md:hidden'>
            <div className='flex items-center gap-30'>
              <div
                ref={iconRef6}
                className='bg-background flex size-12 items-center justify-center rounded-xl border-[1.5px] shadow-md lg:size-15'
              >
                <IconPlaceholder
                  lucide='PaletteIcon'
                  tabler='IconPalette'
                  hugeicons='PaintBoardIcon'
                  phosphor='PaletteIcon'
                  remixicon='RiPaletteLine'
                  className='size-6 stroke-1 lg:size-8'
                />
              </div>
              <span ref={spanRef7} className='size-0.5 max-md:hidden'></span>
            </div>
            <div className='flex items-center gap-30'>
              <span ref={spanRef8} className='size-0.5 max-md:hidden'></span>
              <div
                ref={iconRef7}
                className='bg-background flex size-12 items-center justify-center rounded-xl border-[1.5px] shadow-md lg:size-15'
              >
                <IconPlaceholder
                  lucide='DatabaseIcon'
                  tabler='IconDatabase'
                  hugeicons='DatabaseIcon'
                  phosphor='DatabaseIcon'
                  remixicon='RiDatabase2Line'
                  className='size-7 stroke-1 lg:size-11'
                />
              </div>
            </div>
          </div>

          <AnimatedBeam
            containerRef={containerRef}
            fromRef={iconRef1}
            toRef={spanRef1}
            gradientStartColor='var(--primary)'
            duration={4.5}
            className='-z-1 max-md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={spanRef1}
            toRef={spanRef3}
            gradientStartColor='var(--primary)'
            duration={4.5}
            curvature={-45}
            className='-z-1 max-md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={iconRef2}
            toRef={spanRef2}
            gradientStartColor='var(--primary)'
            duration={4.5}
            className='-z-1 max-md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={spanRef2}
            toRef={spanRef6}
            gradientStartColor='var(--primary)'
            duration={4.5}
            curvature={-45}
            className='-z-1 max-md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={iconRef6}
            toRef={spanRef7}
            gradientStartColor='var(--primary)'
            duration={4.5}
            className='-z-1 max-md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={spanRef7}
            toRef={spanRef4}
            gradientStartColor='var(--primary)'
            duration={4.5}
            curvature={40}
            className='-z-1 max-md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={iconRef7}
            toRef={spanRef8}
            gradientStartColor='var(--primary)'
            duration={4.5}
            className='-z-1 max-md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={spanRef8}
            toRef={spanRef5}
            gradientStartColor='var(--primary)'
            duration={4.5}
            curvature={40}
            className='-z-1 max-md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={iconRef3}
            toRef={spanRef3}
            gradientStartColor='var(--primary)'
            duration={4.5}
            className='-z-1 max-md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={spanRef3}
            toRef={spanRef4}
            gradientStartColor='var(--primary)'
            duration={4.5}
            className='-z-1 max-md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={spanRef4}
            toRef={iconRef4}
            gradientStartColor='var(--primary)'
            duration={4.5}
            className='-z-1 max-md:hidden'
          />

          <AnimatedBeam
            containerRef={containerRef}
            fromRef={iconRef4}
            toRef={spanRef5}
            gradientStartColor='var(--primary)'
            duration={4.5}
            className='-z-1 max-md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={spanRef5}
            toRef={spanRef6}
            gradientStartColor='var(--primary)'
            duration={4.5}
            className='-z-1 max-md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={spanRef6}
            toRef={iconRef5}
            gradientStartColor='var(--primary)'
            duration={4.5}
            className='-z-1 max-md:hidden'
          />

          {/* Smaller screen */}

          <AnimatedBeam
            containerRef={containerRef}
            fromRef={iconRef3}
            toRef={iconRef4}
            gradientStartColor='var(--primary)'
            duration={4.5}
            className='-z-1 md:hidden'
          />
          <AnimatedBeam
            containerRef={containerRef}
            fromRef={iconRef4}
            toRef={iconRef5}
            gradientStartColor='var(--primary)'
            duration={4.5}
            className='-z-1 md:hidden'
          />
        </div>
      </div>
    </section>
  )
}

export default HeroSection
