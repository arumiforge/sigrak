import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

import Logo from '@/components/shadcn-studio/logo'
import AuthLines from '@/assets/svg/auth-lines'
import ForgotPasswordForm from '@/components/shadcn-studio/blocks/forgot-password-05/forgot-password-form'

const ForgotPassword = () => {
  return (
    <div className='bg-muted flex h-auto min-h-screen items-center justify-center px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <Card className='relative w-full max-w-md gap-6 overflow-hidden pt-12 pb-6'>
        <div className='to-primary/10 pointer-events-none absolute top-0 h-52 w-full rounded-t-xl bg-linear-to-t from-transparent'></div>

        <AuthLines className='pointer-events-none absolute inset-x-0 top-0' />

        <CardHeader className='justify-center gap-6 px-6 text-center'>
          <Logo className='justify-center gap-3' />

          <div>
            <CardTitle className='mb-2 text-2xl font-semibold'>Forgot Password?</CardTitle>
            <CardDescription className='text-base'>
              Enter your email and we&apos;ll send you instructions to reset your password
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className='space-y-3 px-6'>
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
        </CardContent>
      </Card>
    </div>
  )
}

export default ForgotPassword
