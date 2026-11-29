import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

import Logo from '@/components/shadcn-studio/logo'
import AuthLines from '@/assets/svg/auth-lines'
import LoginForm from '@/components/shadcn-studio/blocks/login-page-05/login-form'

const Login = () => {
  return (
    <div className='bg-muted flex h-auto min-h-screen items-center justify-center px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <Card className='relative w-full max-w-md gap-6 overflow-hidden pt-12 pb-6'>
        <div className='to-primary/10 pointer-events-none absolute top-0 h-52 w-full rounded-t-xl bg-linear-to-t from-transparent'></div>

        <AuthLines className='pointer-events-none absolute inset-x-0 top-0' />

        <CardHeader className='justify-center gap-6 text-center'>
          <Logo className='justify-center gap-3' />

          <div>
            <CardTitle className='mb-2 text-2xl'>Welcome Back</CardTitle>
            <CardDescription className='text-base'>Please enter your details to sign in</CardDescription>
          </div>
        </CardHeader>

        <CardContent className='px-6'>
          <div className='mb-6 flex items-center gap-2.5'>
            <Button variant='outline' className='grow' asChild>
              <a href='#'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png'
                  alt='google icon'
                  className='size-5'
                />
              </a>
            </Button>
            <Button variant='outline' className='grow' asChild>
              <a href='#'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/facebook-icon.png'
                  alt='facebook icon'
                  className='size-5'
                />
              </a>
            </Button>
            <Button variant='outline' className='grow' asChild>
              <a href='#'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png'
                  alt='github icon'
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

          <LoginForm />

          <p className='text-muted-foreground mt-4 text-center text-base'>
            New on our platform?{' '}
            <a href='#' className='text-card-foreground hover:underline'>
              Create an account
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default Login
