import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

import Logo from '@/components/shadcn-studio/logo'

import GithubIcon from '@/assets/svg/github-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'
import YoutubeIcon from '@/assets/svg/youtube-icon'

const Footer = () => {
  return (
    <footer>
      <div className='mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:gap-8 sm:px-6 sm:py-16 md:py-24 lg:grid-cols-5 lg:px-8'>
        <div className='flex flex-col items-start gap-4 lg:col-span-2'>
          <a href='#'>
            <Logo className='gap-3' />
          </a>
          <p className='text-muted-foreground text-balance'>
            An open-source collection of copy-and-paste shadcn/ui components, blocks, and templates - paired with a
            powerful Shadcn theme generator to craft, customize, and ship faster.
          </p>
          <div className='flex items-center gap-4'>
            <a href='#' target='#'>
              <GithubIcon className='size-5' />
            </a>
            <a href='#' target='#'>
              <InstagramIcon className='size-5 text-sky-600 dark:text-sky-400' />
            </a>
            <a href='#' target='#'>
              <TwitterIcon className='size-5 text-amber-600 dark:text-amber-400' />
            </a>
            <a href='#' target='#'>
              <YoutubeIcon className='text-destructive size-5' />
            </a>
          </div>
          <Separator className='w-35!' />
          <a href='#' className='link-animated'>
            Roadmap
          </a>
          <a href='#' className='link-animated'>
            Changelog
          </a>
        </div>

        <div className='flex flex-col gap-5'>
          <div className='text-lg font-medium'>Resources</div>
          <ul className='text-muted-foreground space-y-3'>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Shadcn studio PRO
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Shadcn studio Figma
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Shadcn studio Blocks
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Shadcn studio Templates
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Shadcn studio Builder
              </a>
            </li>
          </ul>
        </div>

        <div className='flex flex-col gap-5'>
          <div className='text-lg font-medium'>Help and Support</div>
          <ul className='text-muted-foreground space-y-3'>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Support
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Affiliation Program
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                FAQs
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Discord Community
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Blog
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                About Us
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Contact Us
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Hire Us
              </a>
            </li>
          </ul>
        </div>

        <div className='flex flex-col gap-5'>
          <div className='text-lg font-medium'>Legal</div>
          <ul className='text-muted-foreground space-y-3'>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                License
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Privacy policy
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Terms & Condition
              </a>
            </li>
            <li>
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Brand Guideline
              </a>
            </li>
          </ul>
        </div>
      </div>

      <Separator />

      <div className='mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-4 py-6 max-sm:flex-col sm:items-center sm:px-6 lg:px-8'>
        <p className='text-lg font-semibold'>Our Products:</p>
        <div className='flex w-fit gap-x-5 gap-y-3 max-sm:flex-col'>
          <a href='https://themeselection.com' target='_blank'>
            <img
              src='https://cdn.shadcnstudio.com/ts-assets/themeselection/logo/logo.png'
              alt='themeselection logo'
              className='h-7.5'
            />
          </a>
          <Separator orientation='vertical' className='h-7! max-sm:hidden' />
          <a href='https://pixinvent.com' target='_blank'>
            <img
              src='https://cdn.shadcnstudio.com/ts-assets/pixinvent/logo/logo.png'
              alt='pixinvent logo'
              className='h-7.5'
            />
          </a>
          <Separator orientation='vertical' className='h-7! max-sm:hidden' />
          <a href='https://demos.themeselection.com/jetship-laravel-starter-kit/' target='_blank'>
            <img
              src='https://ts-assets.b-cdn.net/ts-assets/jetship/jetship-laravel-boilerplate/logo/logo.png'
              alt='jetship logo'
              className='h-7.5'
            />
          </a>
        </div>
      </div>

      <Separator />

      <div className='mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 sm:px-6 lg:px-8'>
        <p className='font-medium'>
          {`©${new Date().getFullYear()}`}{' '}
          <a href='#' className='link-animated'>
            shadcn/studio
          </a>
          , Made with ❤️ for better web.
        </p>

        <div className='flex flex-wrap items-center gap-4'>
          <Badge variant='outline' className='h-auto text-base font-normal [&>svg]:size-4.5!'>
            <IconPlaceholder
              lucide='ShieldCheckIcon'
              tabler='IconShieldCheck'
              hugeicons='ShieldCheck'
              phosphor='ShieldCheckIcon'
              remixicon='RiShieldKeyholeLine'
              className='text-green-600'
            />{' '}
            <span>Secure Payment</span>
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
      </div>
    </footer>
  )
}

export default Footer
