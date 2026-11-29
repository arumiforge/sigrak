import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

import Logo from '@/assets/svg/logo'
import AuthLines from '@/assets/svg/auth-lines'

const VerifyEmail = () => {
  return (
    <div className='bg-muted flex h-auto min-h-screen items-center justify-center px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <Card className='relative w-full max-w-md gap-6 overflow-hidden pt-12 pb-6'>
        <div className='to-primary/10 pointer-events-none absolute top-0 h-52 w-full rounded-t-xl bg-linear-to-t from-transparent'></div>

        <AuthLines className='pointer-events-none absolute inset-x-0 top-0' />

        <CardHeader className='justify-center gap-6 px-6 text-center'>
          <div className='flex items-center justify-center'>
            <div className='bg-background rounded-md border p-2'>
              <Logo className='size-8' />
            </div>
          </div>

          <div>
            <CardTitle className='mb-2 text-2xl font-semibold'>Verify your email</CardTitle>
            <CardDescription className='text-base'>
              An activation link has been sent to your email address: hello@example.com. Please check your inbox and
              click on the link to complete the activation process.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className='space-y-4 px-6'>
          <Button className='w-full' render={<a href='#' />} nativeButton={false}>
            Skip for now
          </Button>

          <p className='text-muted-foreground text-center text-base'>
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

export default VerifyEmail
