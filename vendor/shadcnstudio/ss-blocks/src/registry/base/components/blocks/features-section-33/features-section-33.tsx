// Component Imports
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MotionPreset } from '@/components/ui/motion-preset'
import Workflow from './workflow'
import WebDevelopment from './web-development'
import { Orbiting } from '@/components/ui/orbiting'
import HoverText from './hover-text'
import AnimatedLogo from './animated-logo'

// SVG Imports
import BrandlyLogoText from '@/assets/svg/brandly-logo'
import BrandlyLogo from '@/assets/svg/brandly'

type Item = {
  title: string
  description: string
}

type FeaturesProps = {
  items: Item[]
}

const Features = ({ items = [] }: FeaturesProps) => {
  const [uiUxItem, logoItem, webDevItem, testingItem] = items

  return (
    <section className='bg-card py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='mb-12 flex flex-col items-center gap-4 text-center sm:mb-16 lg:mb-24'>
          <Badge variant='outline' className='border-primary h-auto border text-sm font-normal'>
            What We Do
          </Badge>
          <h2 className='text-2xl font-semibold tracking-tight md:text-3xl lg:text-4xl'>What We Offer</h2>
          <p className='text-muted-foreground text-xl'>
            Discover the impactful SEO campaigns we craft for our clients. From technical audits to content and link
            building, our work helps brands rank higher and grow organic traffic.
          </p>
        </div>
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-5'>
          <Card className='relative border shadow-none ring-0 lg:col-span-2'>
            <MotionPreset
              fade
              slide={{ direction: 'down', offset: 50 }}
              delay={0.1}
              transition={{ duration: 0.45 }}
              className='space-y-4'
            >
              <div className='relative flex justify-center'>
                <Workflow />
                <div className='from-card pointer-events-none absolute inset-x-0 bottom-0 z-1 h-8 bg-linear-to-t to-transparent' />
              </div>
              <CardContent>
                <h2 className='text-2xl font-semibold'>{uiUxItem?.title}</h2>

                <p className='text-muted-foreground text-lg'>{uiUxItem?.description}</p>
              </CardContent>
            </MotionPreset>
          </Card>
          <Card className='from-muted to-card border bg-linear-to-r shadow-none ring-0 lg:col-span-3'>
            <MotionPreset
              fade
              slide={{ direction: 'down', offset: 50 }}
              delay={0.1}
              transition={{ duration: 0.45 }}
              className='grid min-h-75 grid-cols-1 items-center gap-5 px-6 lg:grid-cols-2'
            >
              <div className='relative mx-auto flex w-full max-w-146.5 flex-col gap-5 overflow-hidden'>
                <div className='relative flex items-center justify-center'>
                  <AnimatedLogo width={40} height={54} />
                  <div className='via-primary/30 absolute -bottom-2 mx-auto h-px w-4/5 bg-linear-to-r from-transparent to-transparent' />
                </div>
                <div className='relative flex items-center justify-center'>
                  <HoverText text='Brandly' />
                  <div className='via-primary/30 absolute -bottom-2 mx-auto h-px w-4/5 bg-linear-to-r from-transparent to-transparent' />
                </div>
                <div className='flex items-center justify-center'>
                  <BrandlyLogoText />
                </div>
              </div>
              <div className='space-y-4'>
                <div className='flex items-center gap-2.5'>
                  <h2 className='text-2xl font-semibold'>{logoItem?.title}</h2>
                </div>
                <p className='text-muted-foreground text-lg'>{logoItem?.description}</p>
              </div>
            </MotionPreset>
          </Card>
          <Card className='from-muted to-card border bg-linear-to-l shadow-none ring-0 lg:col-span-3'>
            <CardContent>
              <MotionPreset
                fade
                slide={{ direction: 'down', offset: 50 }}
                delay={0.1}
                transition={{ duration: 0.45 }}
                className='grid min-h-75 grid-cols-1 items-center justify-items-center gap-5 lg:grid-cols-2'
              >
                <div className='relative'>
                  <WebDevelopment />
                  <img
                    src='https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/templates-detail-page/brandly/sarvice-detail-coding-page.png'
                    alt='code image'
                    className='absolute left-1/2 -translate-x-1/2 max-lg:hidden lg:visible lg:top-48 dark:invert'
                  />
                </div>

                <div className='space-y-4'>
                  <h2 className='text-2xl font-semibold'>{webDevItem?.title}</h2>
                  <p className='text-muted-foreground text-lg'>{webDevItem?.description}</p>
                </div>
              </MotionPreset>
            </CardContent>
          </Card>

          <Card className='h-full gap-10 overflow-hidden border shadow-none ring-0 lg:col-span-2'>
            <MotionPreset
              fade
              slide={{ direction: 'down', offset: 50 }}
              delay={0.1}
              transition={{ duration: 0.45 }}
              className='items-center'
            >
              <div className='relative h-55 scale-90 overflow-hidden'>
                <div className='absolute -top-12 left-1/2 flex size-130 -translate-x-1/2 items-center justify-center xl:right-0'>
                  <Orbiting duration={30} radius={200} reverse speed={1.33}>
                    <span className='bg-card grid size-11 place-content-center overflow-hidden rounded-full'>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/figma-icon.png?width=28&format=auto'
                        alt='Figma Logo'
                        className='size-7'
                      />
                    </span>
                    <span className='bg-card grid size-11 place-content-center overflow-hidden rounded-full'>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/claude-icon.png?width=28&format=auto'
                        alt='Claude Logo'
                        className='size-7'
                      />
                    </span>
                    <span className='bg-card grid size-11 place-content-center overflow-hidden rounded-full'>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/figma-icon.png?width=28&format=auto'
                        alt='Figma Logo'
                        className='size-7'
                      />
                    </span>
                    <span className='bg-card grid size-11 place-content-center overflow-hidden rounded-full'>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/claude-icon.png?width=28&format=auto'
                        alt='Claude Logo'
                        className='size-7'
                      />
                    </span>
                  </Orbiting>
                  <Orbiting duration={30} radius={140} speed={1.67}>
                    <span className='bg-card grid size-11 place-content-center overflow-hidden rounded-full'>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/laravel-icon.png?width=28&format=auto'
                        alt='Laravel Logo'
                        className='size-7'
                      />
                    </span>
                    <span className='bg-card grid size-11 place-content-center overflow-hidden rounded-full'>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/remix-icon.png?width=28&format=auto'
                        alt='Remix Logo'
                        className='size-7 dark:invert'
                      />
                    </span>
                    <span className='bg-card grid size-11 place-content-center overflow-hidden rounded-full'>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/laravel-icon.png?width=28&format=auto'
                        alt='Laravel Logo'
                        className='size-7'
                      />
                    </span>
                    <span className='bg-card grid size-11 place-content-center overflow-hidden rounded-full'>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/remix-icon.png?width=28&format=auto'
                        alt='Remix Logo'
                        className='size-7 dark:invert'
                      />
                    </span>
                  </Orbiting>
                  <Orbiting duration={30} radius={80} reverse speed={2}>
                    <span className='bg-card grid size-11 place-content-center overflow-hidden rounded-full'>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/nextjs-logo.png?width=28&format=auto'
                        alt='Next.js Logo'
                        className='size-7 dark:invert'
                      />
                    </span>
                    <span className='bg-card grid size-11 place-content-center overflow-hidden rounded-full'>
                      <img
                        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/nextjs-logo.png?width=28&format=auto'
                        alt='Next.js Logo'
                        className='size-7 dark:invert'
                      />
                    </span>
                  </Orbiting>
                  <span className='absolute top-1/2 left-1/2 z-10 flex size-18 -translate-x-1/2 -translate-y-[calc(50%+1rem)] items-center justify-center rounded-full'>
                    <BrandlyLogo className='size-14' />
                  </span>
                </div>
                <div className='from-card pointer-events-none absolute inset-y-0 left-0 w-30 bg-linear-to-r to-transparent' />
                <div className='from-card pointer-events-none absolute inset-y-0 right-0 w-20 bg-linear-to-l to-transparent' />
                <div className='from-card pointer-events-none absolute inset-x-0 -bottom-1 h-20 bg-linear-to-t to-transparent' />
              </div>
              <CardContent>
                <h2 className='text-2xl font-semibold'>{testingItem?.title}</h2>
                <p className='text-muted-foreground text-lg'>{testingItem?.description}</p>
              </CardContent>
            </MotionPreset>
          </Card>
        </div>
      </div>
    </section>
  )
}

export default Features
