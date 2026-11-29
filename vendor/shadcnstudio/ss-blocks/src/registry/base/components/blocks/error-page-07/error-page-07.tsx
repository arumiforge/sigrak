import { Button } from '@/components/ui/button'
import NotFoundSvg from '@/assets/svg/pureskin-error-svg'

const Error = () => {
  return (
    <div className='flex min-h-screen items-center justify-center px-6'>
      <div className='space-y-16 text-center'>
        <NotFoundSvg className='mx-auto h-auto w-full' />
        <div className='space-y-4'>
          <h2 className='text-2xl font-semibold tracking-tight md:text-3xl lg:text-4xl'>Oops! Something went wrong</h2>
          <p className='text-muted-foreground text-lg'>
            The page you&apos;re looking for isn&apos;t found, we suggest you back to home.
          </p>
          <Button
            render={<a href='#' />}
            nativeButton={false}
            size='lg'
            className='relative self-start overflow-hidden rounded-full border-none bg-[#D17034]! text-white before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] before:bg-size-[250%_250%,100%_100%] before:bg-position-[200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-position-[-100%_0,0_0]'
          >
            Back To Home Page
          </Button>
        </div>
      </div>
    </div>
  )
}

export default Error
