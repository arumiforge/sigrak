import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

import Logo from '@/components/shadcn-studio/logo'
import AuthLines from '@/assets/svg/auth-lines'
import RegisterForm from '@/components/shadcn-studio/blocks/register-05/register-form'

const Register = () => {
  return (
    <div className='bg-muted flex h-auto min-h-screen items-center justify-center px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <Card className='relative w-full max-w-md overflow-hidden pt-12 pb-6'>
        <div className='to-primary/10 pointer-events-none absolute top-0 h-52 w-full rounded-t-xl bg-linear-to-t from-transparent'></div>

        <AuthLines className='pointer-events-none absolute inset-x-0 top-0' />

        <CardHeader className='justify-center gap-6 px-6 text-center'>
          <Logo className='justify-center gap-3' />

          <div>
            <CardTitle className='mb-2 text-2xl'>Sign Up to Shadcn Studio</CardTitle>
            <CardDescription className='text-base'>Please enter your details to sign up</CardDescription>
          </div>
        </CardHeader>

        <CardContent className='px-6'>
          <div className='mb-6 flex items-center gap-2.5'>
            <Button variant='outline' className='grow' asChild>
              <a href='#' aria-label='Sign in with Google'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png'
                  alt=''
                  className='size-5'
                />
              </a>
            </Button>
            <Button variant='outline' className='grow' asChild>
              <a href='#' aria-label='Sign in with Facebook'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/facebook-icon.png'
                  alt=''
                  className='size-5'
                />
              </a>
            </Button>
            <Button variant='outline' className='grow' asChild>
              <a href='#' aria-label='Sign in with GitHub'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png'
                  alt=''
                  className='size-5 dark:invert'
                />
              </a>
            </Button>
          </div>

          <div className='mb-4 flex items-center gap-4'>
            <Separator className='flex-1' />
            <p className='text-base'>or</p>
            <Separator className='flex-1' />
          </div>

          <RegisterForm />

          <p className='text-muted-foreground mt-4 text-center'>
            Already have an account?{' '}
            <a href='#' className='text-card-foreground hover:underline'>
              Log in
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default Register
