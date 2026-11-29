// Component Imports
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// SVG Imports
import BrandlyLogoText from '@/assets/svg/brandly-logo'
import GithubIcon from '@/assets/svg/github-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'
import YoutubeIcon from '@/assets/svg/youtube-icon'
import BrandlyText from '@/assets/svg/brandly-text'

const Footer = () => {
  return (
    <footer className='bg-card p-4 sm:p-6'>
      <div className='dark:bg-background bg-muted rounded-4xl py-8 sm:py-16'>
        <div className='mx-auto flex max-w-7xl flex-col gap-16 px-4 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8'>
          <div>
            <div className='max-md:hidden'>
              <BrandlyText />
            </div>
            <div className='grid grid-cols-6 gap-6'>
              <div className='col-span-full flex flex-col items-start gap-4 lg:col-span-2'>
                <a href='#'>
                  <BrandlyLogoText />
                </a>
                <p className='text-muted-foreground'>
                  Shadcn studio is an open-source Tailwind CSS components library with UI examples, blocks, templates,
                  plugins, and a Figma design system.
                </p>
                <div className='flex items-center gap-4'>
                  <a href='#' target='_blank' rel='noopener noreferrer' aria-label='GitHub'>
                    <GithubIcon className='text-primary size-5' />
                  </a>
                  <a href='#' target='_blank' rel='noopener noreferrer' aria-label='Instagram'>
                    <InstagramIcon className='size-5 text-sky-600 dark:text-sky-400' />
                  </a>
                  <a href='#' target='_blank' rel='noopener noreferrer' aria-label='Twitter'>
                    <TwitterIcon className='size-5 text-amber-600 dark:text-amber-400' />
                  </a>
                  <a href='#' target='_blank' rel='noopener noreferrer' aria-label='YouTube'>
                    <YoutubeIcon className='text-destructive size-5' />
                  </a>
                </div>
              </div>
              <div className='col-span-full grid grid-cols-2 gap-6 sm:grid-cols-4 lg:col-span-4 lg:gap-8'>
                <div className='flex flex-col gap-5'>
                  <div className='text-lg font-medium'>Company</div>
                  <ul className='text-muted-foreground space-y-3'>
                    <li>
                      <a href='#' className='hover:text-foreground transition-colors duration-300'>
                        Home
                      </a>
                    </li>
                    <li>
                      <a href='#' className='hover:text-foreground transition-colors duration-300'>
                        Services
                      </a>
                    </li>
                    <li>
                      <a href='#' className='hover:text-foreground transition-colors duration-300'>
                        Projects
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
                  </ul>
                </div>
                <div className='flex flex-col gap-5'>
                  <div className='text-lg font-medium'>Other Pages</div>
                  <ul className='text-muted-foreground space-y-3'>
                    <li>
                      <a href='#' className='hover:text-foreground transition-colors duration-300'>
                        Blog
                      </a>
                    </li>
                    <li>
                      <a href='#' className='hover:text-foreground transition-colors duration-300'>
                        Careers
                      </a>
                    </li>
                    <li>
                      <a href='#' className='hover:text-foreground transition-colors duration-300'>
                        Team
                      </a>
                    </li>
                    <li>
                      <a href='#' className='hover:text-foreground transition-colors duration-300'>
                        Privacy Policy
                      </a>
                    </li>
                    <li>
                      <a href='#' className='hover:text-foreground transition-colors duration-300'>
                        Terms & Conditions
                      </a>
                    </li>
                  </ul>
                </div>
                <div className='col-span-full flex flex-col gap-5 sm:col-span-2'>
                  <div>
                    <p className='mb-3 text-lg font-medium'>Subscribe to newsletter</p>
                    <div className='flex gap-2'>
                      <Input type='email' placeholder='Your email...' />
                      <Button size='icon' type='submit' aria-label='Subscribe'>
                        <IconPlaceholder
                          lucide='ArrowRightIcon'
                          tabler='IconArrowRight'
                          hugeicons='ArrowRight02Icon'
                          phosphor='ArrowRightIcon'
                          remixicon='RiArrowRightLine'
                        />
                      </Button>
                    </div>
                  </div>
                  <Separator />
                  <div className='flex flex-wrap gap-4'>
                    <img
                      src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/bestofjs-logo-bw.png'
                      alt='bestofjs'
                      className='h-5 dark:invert'
                    />
                    <img
                      src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/product-hunt-logo-bw.png'
                      alt='producthunt'
                      className='h-5 dark:invert'
                    />
                    <img
                      src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/reddit-logo-bw.png'
                      alt='reddit'
                      className='h-5 dark:invert'
                    />
                    <img
                      src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/medium-logo-bw.png'
                      alt='medium'
                      className='h-5 dark:invert'
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
