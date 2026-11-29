import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import Logo from '@/components/shadcn-studio/logo'
import AuthLines from '@/assets/svg/auth-lines'
import TwoFactorAuthenticationForm from '@/components/shadcn-studio/blocks/two-factor-authentication-05/two-factor-authentication-form'

const TwoFactorAuthentication = () => {
  return (
    <div className='bg-muted flex h-auto min-h-screen items-center justify-center px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <Card className='relative w-full max-w-md gap-6 overflow-clip pt-12 pb-6'>
        <div className='to-primary/10 pointer-events-none absolute top-0 h-52 w-full rounded-t-xl bg-linear-to-t from-transparent'></div>

        <AuthLines className='pointer-events-none absolute inset-x-0 top-0' />

        <CardHeader className='px-6'>
          <Logo className='justify-center gap-3' />
        </CardHeader>

        <CardContent className='px-6'>
          <div className='mb-6 flex flex-col justify-center text-center'>
            <CardTitle className='mb-2 text-2xl font-semibold'>Two Factor Authentication</CardTitle>
            <CardDescription className='text-base'>
              We sent a verification code to your mobile. Enter the code from the mobile in the field below.{' '}
              <span className='font-semibold'>*******1234</span>
            </CardDescription>
          </div>

          <TwoFactorAuthenticationForm />

          <p className='text-muted-foreground mt-4 text-center text-base'>
            Didn&apos;t get the mail?{' '}
            <a href='#' className='text-card-foreground hover:underline'>
              Resend
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default TwoFactorAuthentication
