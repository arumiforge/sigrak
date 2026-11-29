import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { BorderBeam } from '@/components/ui/border-beam'
import { Button } from '@/components/ui/button'

import Logo from '@/components/shadcn-studio/logo'
import AuthFullBackgroundShape from '@/assets/svg/auth-full-background-shape'
import ResetPasswordForm from '@/components/shadcn-studio/blocks/reset-password-02/reset-password-form'

const ResetPassword = () => {
  return (
    <div className='h-dvh lg:grid lg:grid-cols-6'>
      {/* Dashboard Preview */}
      <div className='max-lg:hidden lg:col-span-3 xl:col-span-4'>
        <div className='bg-muted relative z-1 flex h-full items-center justify-center px-6'>
          <div className='outline-border relative shrink rounded-[20px] p-2.5 outline-2 -outline-offset-2'>
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/auth/image-1.png'
              className='max-h-111 w-full rounded-lg object-contain dark:hidden'
              alt='Dashboards'
            />
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/auth/image-1-dark.png'
              className='hidden max-h-111 w-full rounded-lg object-contain dark:inline-block'
              alt='Dashboards'
            />

            <BorderBeam duration={8} borderWidth={2} size={100} />
          </div>

          <div className='absolute -z-1'>
            <AuthFullBackgroundShape />
          </div>
        </div>
      </div>

      {/* ResetPassword Form */}
      <div className='flex h-full flex-col items-center justify-center py-10 sm:px-5 lg:col-span-3 xl:col-span-2'>
        <div className='w-full max-w-md px-6'>
          <a href='#' className='text-muted-foreground group mb-12 flex items-center gap-2 sm:mb-16 lg:mb-24'>
            <IconPlaceholder
              lucide='ChevronLeftIcon'
              tabler='IconChevronLeft'
              hugeicons='ArrowLeft01Icon'
              phosphor='CaretLeftIcon'
              remixicon='RiArrowLeftSLine'
              className='transition-transform duration-200 group-hover:-translate-x-0.5'
            />
            <p>Back to the website</p>
          </a>

          <div className='flex flex-col gap-6'>
            <Logo className='gap-3' />

            <div>
              <h2 className='mb-2 text-2xl font-semibold'>Reset Password</h2>
              <p className='text-muted-foreground'>
                Please enter your current password and choose a new password to update your account security.
              </p>
            </div>

            <div className='space-y-4'>
              {/* Form */}
              <ResetPasswordForm />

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
    </div>
  )
}

export default ResetPassword
