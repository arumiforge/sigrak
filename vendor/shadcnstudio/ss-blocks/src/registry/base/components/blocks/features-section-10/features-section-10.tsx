import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardContent, CardTitle } from '@/components/ui/card'

const Features = () => {
  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Header */}
        <div className='mb-12 space-y-4 sm:mb-16 lg:mb-24'>
          <Badge className='h-auto text-sm font-normal' variant='outline'>
            Build intuitive Dashboards with ease
          </Badge>
          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
            Developed from scratch for seamless online functionality
          </h2>
          <p className='text-muted-foreground text-xl'>
            Using technology to make finance simpler, smarter and more rewarding.
          </p>
          <div className='flex flex-wrap items-center gap-4'>
            <Button size='lg' render={<a href='#' />} nativeButton={false}>
              Get Started
            </Button>
            <Button
              className='bg-primary/10 text-primary hover:bg-primary/20 focus-visible:ring-primary/20 dark:focus-visible:ring-primary/40'
              size='lg'
              render={<a href='#' />}
              nativeButton={false}
            >
              Learn more
            </Button>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className='flex gap-6 max-lg:flex-col'>
          {/* Card 1 */}
          <Card className='hover:bg-muted hover:ring-primary flex-1 transition-all duration-500 hover:flex-2'>
            <CardContent className='flex'>
              <div className='space-y-6'>
                <Avatar size='lg' className='shadow-sm after:border-0'>
                  <AvatarFallback className='bg-card text-primary'>
                    <IconPlaceholder
                      lucide='CreditCardIcon'
                      tabler='IconCreditCard'
                      hugeicons='CreditCardIcon'
                      phosphor='CreditCardIcon'
                      remixicon='RiBankCardLine'
                      className='size-5'
                    />
                  </AvatarFallback>
                </Avatar>
                <div className='space-y-2'>
                  <CardTitle className='text-primary line-clamp-2 text-lg font-semibold'>
                    Effortless connectivity for all your systems.
                  </CardTitle>
                  <CardDescription className='line-clamp-2'>
                    Sync data from multiple sources for accuracy in your system.
                  </CardDescription>
                </div>
                <Button
                  className='group text-primary group-hover/card:bg-primary [a]:hover:bg-primary group-hover/card:text-primary-foreground border-primary rounded-full border bg-transparent transition-all duration-300 group-hover:border-0'
                  size='lg'
                  render={<a href='#' />}
                  nativeButton={false}
                >
                  View more
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight02Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                    className='transition-transform duration-200 group-hover:translate-x-0.5'
                  />
                </Button>
              </div>
              <div>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/features/image-7.png'
                  alt='Effortless connectivity for all your systems'
                  className='mx-auto hidden w-40 shrink-0 object-contain sm:size-56 sm:group-hover/card:inline dark:invert'
                />
              </div>
            </CardContent>
          </Card>

          {/* Card 2 */}
          <Card className='flex-1 ring-amber-600/30 transition-all duration-500 hover:flex-2 hover:bg-amber-600/10 hover:ring-amber-600 dark:ring-amber-400/30 dark:hover:bg-amber-400/10 dark:hover:ring-amber-400'>
            <CardContent className='flex'>
              <div className='space-y-6'>
                <Avatar size='lg' className='shadow-sm after:border-0'>
                  <AvatarFallback className='bg-card text-amber-600 dark:text-amber-400'>
                    <IconPlaceholder
                      lucide='ClockIcon'
                      tabler='IconClock'
                      hugeicons='Clock01Icon'
                      phosphor='ClockIcon'
                      remixicon='RiTimeLine'
                      className='size-5'
                    />
                  </AvatarFallback>
                </Avatar>
                <div className='space-y-2'>
                  <CardTitle className='line-clamp-2 text-lg font-semibold text-amber-600 dark:text-amber-400'>
                    Automate repetitive tasks with good precision.
                  </CardTitle>
                  <CardDescription className='line-clamp-2'>
                    Use AI for routine tasks and boost your efficiency and focus.
                  </CardDescription>
                </div>
                <Button
                  className='group rounded-full border border-amber-600 bg-transparent text-amber-600 transition-all duration-300 group-hover:border-0 group-hover/card:bg-amber-600 group-hover/card:text-white dark:border-amber-400 dark:text-amber-400 dark:group-hover/card:bg-amber-400 dark:group-hover/card:text-white [a]:hover:bg-amber-600 dark:[a]:hover:bg-amber-400'
                  size='lg'
                  render={<a href='#' />}
                  nativeButton={false}
                >
                  View more
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight02Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                    className='transition-transform duration-200 group-hover:translate-x-0.5'
                  />
                </Button>
              </div>
              <div className='dark:hidden'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/features/image-14.png'
                  alt='Automate repetitive tasks with precision.'
                  className='mx-auto hidden w-40 shrink-0 object-contain sm:size-56 sm:group-hover/card:inline'
                />
              </div>
              <div className='hidden dark:inline-block'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/features/image-14-dark.png'
                  alt='Automate repetitive tasks with precision.'
                  className='mx-auto hidden w-40 shrink-0 object-contain sm:size-56 sm:group-hover/card:inline'
                />
              </div>
            </CardContent>
          </Card>

          {/* Card 3 */}
          <Card className='flex-1 ring-sky-600/30 transition-all duration-500 hover:flex-2 hover:bg-sky-600/10 hover:ring-sky-600 dark:ring-sky-400/30 dark:hover:bg-sky-400/10 dark:hover:ring-sky-400'>
            <CardContent className='flex'>
              <div className='space-y-6'>
                <Avatar size='lg' className='shadow-sm after:border-0'>
                  <AvatarFallback className='bg-card text-sky-600 dark:text-sky-400'>
                    <IconPlaceholder
                      lucide='CheckSquareIcon'
                      tabler='IconCheckbox'
                      hugeicons='CheckmarkSquare04Icon'
                      phosphor='CheckSquareIcon'
                      remixicon='RiCheckboxLine'
                      className='size-5'
                    />
                  </AvatarFallback>
                </Avatar>
                <div className='space-y-2'>
                  <CardTitle className='line-clamp-2 text-lg font-semibold text-sky-600 dark:text-sky-400'>
                    Uncover deeper insights with powerful AI.
                  </CardTitle>
                  <CardDescription className='line-clamp-2'>
                    Use advanced machine learning algorithms to drive smarter decisions.
                  </CardDescription>
                </div>
                <Button
                  className='group rounded-full border border-sky-600 bg-transparent text-sky-600 transition-all duration-300 group-hover:border-0 group-hover/card:bg-sky-600 group-hover/card:text-white dark:border-sky-400 dark:text-sky-400 dark:group-hover/card:bg-sky-400 dark:group-hover/card:text-white [a]:hover:bg-sky-600 dark:[a]:hover:bg-sky-400'
                  size='lg'
                  render={<a href='#' />}
                  nativeButton={false}
                >
                  View more
                  <IconPlaceholder
                    lucide='ArrowRightIcon'
                    tabler='IconArrowRight'
                    hugeicons='ArrowRight02Icon'
                    phosphor='ArrowRightIcon'
                    remixicon='RiArrowRightLine'
                    className='transition-transform duration-200 group-hover:translate-x-0.5'
                  />
                </Button>
              </div>
              <div className='dark:hidden'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/features/image-13.png'
                  alt='Uncover deeper insights with powerful AI.'
                  className='mx-auto hidden w-40 shrink-0 object-contain sm:size-56 sm:group-hover/card:inline'
                />
              </div>
              <div className='hidden dark:inline-block'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/features/image-13-dark.png'
                  alt='Uncover deeper insights with powerful AI.'
                  className='mx-auto hidden w-40 shrink-0 object-contain sm:size-56 sm:group-hover/card:inline'
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

export default Features
