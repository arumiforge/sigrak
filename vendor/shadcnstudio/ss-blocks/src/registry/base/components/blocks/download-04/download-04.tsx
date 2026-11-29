import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'

const Download = () => {
  return (
    <section className='bg-background py-8 sm:py-16 lg:py-24'>
      <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='grid gap-8 lg:grid-cols-6'>
          <div className='flex flex-col justify-between gap-6 lg:col-span-3 xl:col-span-2'>
            <div className='space-y-4'>
              <h2 className='text-2xl font-semibold md:text-3xl xl:text-4xl'>
                Download the app for a faster experience
              </h2>
              <p className='text-muted-foreground sm:text-xl'>fast and minimal, work without distractions.</p>
              <Button size='lg' className='group'>
                Download for MacOS
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  className='size-4 transition-transform duration-200 group-hover:translate-x-0.5'
                />
              </Button>
            </div>
            <div>
              <p className='text-muted-foreground mb-0.75'>Compatible with macOS 10.13 and later.</p>
              <p className='text-muted-foreground'>
                Version 2.2.0 -{' '}
                <a href='#' className='text-foreground font-medium hover:underline hover:underline-offset-2'>
                  View Release Notes
                </a>
              </p>
            </div>
          </div>
          <div className='rounded-lg md:rounded-xl lg:col-span-3 xl:col-span-4'>
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/download/image-07.png'
              alt='Download App'
              className='w-full rounded-lg border object-cover md:rounded-xl dark:hidden'
            />
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/download/image-08.png'
              alt='Download App'
              className='hidden w-full rounded-lg border object-cover md:rounded-xl dark:block'
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Download
