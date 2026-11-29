import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import MarqueeGallery from '@/components/ui/marquee-gallery'

import ForgotPasswordForm from '@/components/shadcn-studio/blocks/forgot-password-07/forgot-password-form'

const galleryImages = [
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-58.png?width=380&format=auto',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-59.png?width=380&format=auto',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-60.png?width=380&format=auto',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-61.png?width=380&format=auto',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-62.png?width=380&format=auto',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-63.png?width=380&format=auto',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-64.png?width=380&format=auto',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-65.png?width=380&format=auto',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-66.png?width=380&format=auto',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-67.png?width=380&format=auto',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-68.png?width=380&format=auto',
  'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-69.png?width=380&format=auto'
]

const ForgotPassword = () => {
  return (
    <div className='h-dvh lg:grid lg:grid-cols-2'>
      <div className='bg-background h-screen p-5 max-lg:hidden'>
        <Card className='bg-primary relative h-full justify-end overflow-hidden border-none pt-0'>
          <CardContent className='relative z-1 flex h-full flex-col justify-end overflow-hidden rounded-2xl px-0 pb-10 xl:pb-16'>
            <MarqueeGallery images={galleryImages} className='absolute inset-0' overlayColor='var(--primary)' />
            <div
              className='pointer-events-none absolute inset-x-0 bottom-0 z-5'
              style={{ height: '95%', background: 'linear-gradient(to top, var(--primary), transparent)' }}
            />
            <div className='text-primary-foreground relative z-10 px-10 xl:px-16'>
              <h1 className='mb-3 text-3xl leading-[1.2] font-bold uppercase xl:mb-6 xl:text-6xl'>
                Your
                <br />
                Journey Isn&apos;t
                <br />
                Lost!
              </h1>
              <p className='text-lg xl:text-xl'>
                Your account will allow you to securely save your progress, customize your preferences, and stay
                connected across all your devices.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className='flex h-full items-center justify-center space-y-6 sm:px-6 md:px-8'>
        <div className='flex w-full max-w-lg flex-col gap-6 p-6'>
          <div className='space-y-3'>
            <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Forgot Password?</h2>
            <p className='text-muted-foreground'>No worries, we&apos;ll send you reset instructions.</p>
          </div>

          <div className='space-y-4'>
            {/* Forgot Password Form */}
            <ForgotPasswordForm />

            <Button variant='ghost' className='group w-full' asChild>
              <a href='#'>
                <IconPlaceholder
                  lucide='ChevronLeftIcon'
                  tabler='IconChevronLeft'
                  hugeicons='ArrowLeft01Icon'
                  phosphor='CaretLeftIcon'
                  remixicon='RiArrowLeftSLine'
                  className='size-5 transition-transform duration-200 group-hover:-translate-x-0.5'
                />
                Back to login
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
