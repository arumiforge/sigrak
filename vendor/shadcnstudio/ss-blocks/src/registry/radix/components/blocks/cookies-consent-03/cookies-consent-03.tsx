import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const CookiesConsent = () => {
  return (
    <div className='bg-muted min-h-screen'>
      <Card className='fixed shadow-none max-md:top-1/2 max-md:-translate-y-1/2 max-sm:mx-4 sm:max-md:left-1/2 sm:max-md:-translate-x-1/2 md:right-10 md:bottom-10 md:max-w-xl'>
        <CardHeader>
          <CardTitle className='text-2xl'>Allow use of cookies ?</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className='space-y-3'>
            <li className='flex gap-4 p-2'>
              <IconPlaceholder
                lucide='CookieIcon'
                tabler='IconCookie'
                hugeicons='CookieIcon'
                phosphor='CookieIcon'
                remixicon='RiCookieLine'
                className='size-6 shrink-0'
              />
              <span className='text-muted-foreground text-base font-medium'>
                Provide and improve content on HTML stream Products
              </span>
            </li>
            <li className='flex gap-4 p-2'>
              <IconPlaceholder
                lucide='ShieldCheckIcon'
                tabler='IconShieldCheck'
                hugeicons='ShieldCheck'
                phosphor='ShieldCheckIcon'
                remixicon='RiShieldKeyholeLine'
                className='size-6 shrink-0'
              />
              <span className='text-muted-foreground text-base font-medium'>
                Provide a safer experience by using information that we receive from cookies.
              </span>
            </li>
            <li className='flex gap-4 p-2'>
              <IconPlaceholder
                lucide='LockKeyholeIcon'
                tabler='IconLock'
                hugeicons='SquareLock02Icon'
                phosphor='LockKeyIcon'
                remixicon='RiLockLine'
                className='size-6 shrink-0'
              />
              <span className='text-muted-foreground text-base font-medium'>
                Provide and improve HTML Stream products for people who have an account.
              </span>
            </li>
          </ul>
        </CardContent>
        <CardContent>
          <p className='text-muted-foreground text-base'>
            You can allow the use of all cookies, just essential cookies or you can choose more options below. you can
            learn more about cookies and how we use them, and review or change your choice at any time in our{' '}
            <a href='#' className='text-primary underline'>
              Cookies Policy
            </a>
            .
          </p>
        </CardContent>
        <CardContent className='flex gap-4'>
          <Button size='lg' className='flex-1'>
            Allow
          </Button>
          <Button
            size='lg'
            className='bg-primary/10 text-primary hover:bg-primary/20 focus-visible:ring-primary/20 dark:focus-visible:ring-primary/40 flex-1'
          >
            Decline
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default CookiesConsent
