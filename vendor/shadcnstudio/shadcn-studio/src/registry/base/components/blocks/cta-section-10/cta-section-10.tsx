import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import { Card, CardContent } from '@/registry/base/ui/card'

const CTASection = () => {
  return (
    <section className='bg-primary py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-5xl px-4 sm:px-6 lg:px-8'>
        <Card className='bg-primary rounded-none border-0 shadow-none'>
          <CardContent className='flex justify-between gap-6 max-lg:flex-col md:px-8 lg:items-center'>
            <div className='space-y-4'>
              <h2 className='text-primary-foreground text-2xl font-semibold md:text-3xl lg:text-4xl'>
                Ready to Dive Deeper?
              </h2>
              <p className='text-muted-foreground text-lg md:text-xl'>
                Everything from setup to advanced features is covered in our docs.
              </p>
            </div>
            <div>
              <Button
                size='lg'
                variant='secondary'
                className='shrink-0'
                render={<a href='#' className='inline-flex items-center gap-2' />}
                nativeButton={false}
              >
                View Docs
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  className='size-5'
                />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export default CTASection
