import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

import Logo from '@/components/shadcn-studio/logo'

const MegaFooter = () => {
  return (
    <footer>
      <div className='mx-auto grid max-w-7xl grid-cols-1 sm:grid-cols-2 md:grid-cols-3'>
        <Card className='bg-background rounded-none shadow-none ring-0 max-sm:border-b sm:border-r'>
          <CardContent>
            <div className='item-center flex justify-center'>
              <Avatar className='size-13 after:border-none'>
                <AvatarFallback className='bg-muted text-foreground'>
                  <IconPlaceholder
                    lucide='TruckIcon'
                    tabler='IconTruck'
                    hugeicons='TruckIcon'
                    phosphor='TruckIcon'
                    remixicon='RiTruckLine'
                    className='size-7'
                  />
                </AvatarFallback>
              </Avatar>
            </div>
          </CardContent>
          <CardContent>
            <div className='flex flex-col items-center gap-4'>
              <h6 className='text-xl font-semibold'>Free delivery</h6>
              <p className='text-center text-base'>
                Get your orders delivered to your doorstep for free. Shop with us and enjoy Your hassle-free shipping on
                every purchase
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className='bg-background rounded-none shadow-none ring-0 max-sm:border-b sm:border-r'>
          <CardContent>
            <div className='item-center flex justify-center'>
              <Avatar className='size-13 after:border-none'>
                <AvatarFallback className='bg-muted text-foreground'>
                  <IconPlaceholder
                    lucide='WalletIcon'
                    tabler='IconWallet'
                    hugeicons='WalletIcon'
                    phosphor='WalletIcon'
                    remixicon='RiWalletLine'
                    className='size-7'
                  />
                </AvatarFallback>
              </Avatar>
            </div>
          </CardContent>
          <CardContent>
            <div className='flex flex-col items-center gap-4'>
              <h6 className='text-xl font-semibold'>Online Payment</h6>
              <p className='text-center text-base'>
                Experience hassle-free online payments with secure and convenient options. Pay quickly and effortlessly
                with your method
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className='bg-background rounded-none shadow-none ring-0'>
          <CardContent>
            <div className='item-center flex justify-center'>
              <Avatar className='size-13 after:border-none'>
                <AvatarFallback className='bg-muted text-foreground'>
                  <IconPlaceholder
                    lucide='RefreshCcwIcon'
                    tabler='IconRefresh'
                    hugeicons='Refresh03Icon'
                    phosphor='ArrowsCounterClockwiseIcon'
                    remixicon='RiResetLeftLine'
                    className='size-7'
                  />
                </AvatarFallback>
              </Avatar>
            </div>
          </CardContent>
          <CardContent>
            <div className='flex flex-col items-center gap-4'>
              <h6 className='text-xl font-semibold'>Easy Return</h6>
              <p className='text-center text-base'>
                Enjoy easy returns within 30 days of purchase. Use our prepaid label or visit any store for a quick
                refund or exchange!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
      <Separator />
      <div className='mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:grid-cols-2 sm:px-6 sm:py-16 md:py-24 lg:grid-cols-4 lg:px-8'>
        <div className='flex flex-col gap-8'>
          <a href='#'>
            <Logo className='gap-3' />
          </a>
          <div className='space-y-3'>
            <div className='flex items-start gap-2'>
              <IconPlaceholder
                lucide='MapPinIcon'
                tabler='IconMapPin'
                hugeicons='Location01Icon'
                phosphor='MapPinIcon'
                remixicon='RiMapPinLine'
                className='size-5 shrink-0'
              />
              <span>Shop 009A, Level 4, Block A Demo Park, Ottawa</span>
            </div>
            <div className='flex items-center gap-2'>
              <IconPlaceholder
                lucide='PhoneCallIcon'
                tabler='IconPhoneCall'
                hugeicons='Calling02Icon'
                phosphor='PhoneCallIcon'
                remixicon='RiPhoneLine'
                className='size-5 shrink-0'
              />
              <span>+1-613-598-6981</span>
            </div>
            <div className='flex items-center gap-2'>
              <IconPlaceholder
                lucide='MailIcon'
                tabler='IconMail'
                hugeicons='MailIcon'
                phosphor='EnvelopeIcon'
                remixicon='RiMailLine'
                className='size-5 shrink-0'
              />
              <span>johndoe@gmail.com</span>
            </div>
          </div>
        </div>
        <div className='flex flex-col gap-5'>
          <div className='text-xl font-semibold'>My Account</div>
          <ul className='text-muted-foreground **:[a:hover]:text-primary space-y-3'>
            <li>
              <a href='#'>My Profile</a>
            </li>
            <li>
              <a href='#'>My Order History</a>
            </li>
            <li>
              <a href='#'>Order Tracking</a>
            </li>
            <li>
              <a href='#'>Shopping Cart</a>
            </li>
          </ul>
        </div>
        <div className='flex flex-col gap-5'>
          <div className='text-xl font-semibold'>Shop Departments</div>
          <ul className='text-muted-foreground **:[a:hover]:text-primary space-y-3'>
            <li>
              <a href='#'>Computer & Accessories</a>
            </li>
            <li>
              <a href='#'>Smartphones & Tablets</a>
            </li>
            <li>
              <a href='#'>TV, Video & Audio</a>
            </li>
            <li>
              <a href='#'>Cameras, Photo & Video</a>
            </li>
          </ul>
        </div>
        <div className='flex flex-col gap-4'>
          <div className='text-xl font-semibold'>Download App</div>
          <div className='flex flex-col items-center gap-6'>
            <Button
              render={<a href='#' className='flex h-16 w-full max-w-87 items-center gap-4' />}
              nativeButton={false}
              className='bg-card-foreground hover:bg-card-foreground! rounded-sm px-6 py-3'
            >
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/apple-icon.png'
                className='size-8.5 invert dark:invert-0'
                alt='App Store'
              />
              <div>
                <div className='text-card text-xs font-normal'>Download on the</div>
                <div className='text-card text-base font-medium'>App Store</div>
              </div>
            </Button>
            <Button
              render={<a href='#' className='flex h-16 w-full max-w-87 items-center gap-4' />}
              nativeButton={false}
              className='bg-card-foreground hover:bg-card-foreground! rounded-sm px-6 py-3'
            >
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-play-icon.png'
                className='size-7.5'
                alt='Google Play Store'
              />
              <div>
                <div className='text-card text-xs font-normal'>Download on the</div>
                <div className='text-card text-base font-medium'>Google Play</div>
              </div>
            </Button>
          </div>
        </div>
      </div>
      <Separator />
      <div className='mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-4 px-4 py-6 sm:px-6 lg:px-8'>
        <Badge variant='outline' className='h-auto py-1 text-base font-normal [&>svg]:size-5!'>
          <IconPlaceholder
            lucide='ShieldCheckIcon'
            tabler='IconShieldCheckFilled'
            hugeicons='ShieldCheck'
            phosphor='ShieldCheckIcon'
            remixicon='RiShieldKeyholeLine'
            className='shrink-0 fill-green-600 text-white'
          />{' '}
          Secure Payment
        </Badge>
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/lemon-squeezy.png'
          alt='Lemon Squeezy'
          className='h-6 dark:hidden'
        />
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/lemon-squeezy-white.png'
          alt='Lemon Squeezy'
          className='hidden h-6 dark:inline-block'
        />
        <img src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/visa.png' alt='Visa' className='h-5' />
        <img src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/paypal.png' alt='Paypal' className='h-5' />
        <img src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/master.png' alt='Mastercard' className='h-5' />
      </div>
      <Separator />
      <div className='mx-auto flex max-w-7xl justify-center px-4 py-6 sm:px-6 lg:px-8'>
        <p className='text-center font-medium text-balance'>
          {`©${new Date().getFullYear()}`} <a href='#'>shadcn/studio</a>, Made with ❤️ for better web.
        </p>
      </div>
    </footer>
  )
}

export default MegaFooter
