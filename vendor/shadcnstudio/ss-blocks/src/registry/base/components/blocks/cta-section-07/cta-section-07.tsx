import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const features = [
  'Easy-to-use components',
  'Theming options for customization',
  'Responsive design',
  'Cross-browser compatibility',
  'Comprehensive documentation',
  'Accessibility compliance',
  'Regular updates and improvements',
  'Performance optimization'
]

const CTASection = () => {
  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <Card className='rounded-[24px] py-8 ring-0 sm:py-12 lg:py-16'>
          <CardContent className='flex flex-col items-center justify-between gap-8 px-8 sm:gap-16 sm:px-12 lg:px-16 xl:flex-row'>
            <div className='flex grow flex-col gap-8'>
              <h2 className='text-foreground text-2xl font-semibold md:text-3xl lg:text-4xl xl:max-w-md'>
                Are you ready to enhance your user interface
              </h2>
              <div className='grid gap-x-4 gap-y-2 md:grid-cols-2'>
                {features.map((feature, index) => (
                  <div key={index} className='flex items-center gap-3 py-1'>
                    <div className='bg-primary flex size-5 items-center justify-center rounded-full p-0.5'>
                      <IconPlaceholder
                        lucide='CheckIcon'
                        tabler='IconCheck'
                        hugeicons='Tick02Icon'
                        phosphor='CheckIcon'
                        remixicon='RiCheckLine'
                        className='text-primary-foreground'
                      />
                    </div>
                    <span className='text-base font-medium'>{feature}</span>
                  </div>
                ))}
              </div>
              <div className='grid gap-4 md:grid-cols-2'>
                <Button size='lg' render={<a href='#' />}>
                  Explore Components
                </Button>
                <Button
                  size='lg'
                  className='bg-primary/10 text-primary hover:bg-primary/20 focus-visible:ring-primary/20 dark:focus-visible:ring-primary/40'
                  render={<a href='#' />}
                >
                  View Documentation
                </Button>
              </div>
            </div>
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/cta/image-5.png'
              alt='UI Enhancement'
              className='max-h-82 rounded-xl dark:hidden'
            />
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/cta/image-5-dark.png'
              alt='UI Enhancement'
              className='hidden max-h-82 rounded-xl dark:inline-block'
            />
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export default CTASection
