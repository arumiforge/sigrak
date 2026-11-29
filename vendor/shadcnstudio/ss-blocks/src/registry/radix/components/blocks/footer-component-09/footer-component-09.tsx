import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import HoverText from '@/components/shadcn-studio/blocks/footer-component-09/hover-text'

// SVG Imports
import LogoSvg from '@/assets/svg/logo'
import InstagramIcon from '@/assets/svg/instagram-icon'

const Footer = () => {
  return (
    <footer className='bg-muted relative overflow-hidden'>
      <div className='mx-auto flex max-w-7xl flex-col gap-4 px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8'>
        <div className='text-muted-foreground space-y-8'>
          <div className='flex justify-between gap-8 max-lg:flex-col'>
            <div className='space-y-3'>
              <a href='#' className='text-foreground block'>
                <div className='flex items-center gap-4'>
                  <LogoSvg className='size-10' />
                  <span className='text-2xl font-semibold'>Swipe</span>
                </div>
              </a>
              <p className='max-w-lg'>
                Track every expense effortlessly, set and manage your financial goals, and unlock instant, personalized
                insights that empower you to take control of your money and make smarter, more confident financial
                decisions.
              </p>
            </div>

            <div className='flex gap-20 max-sm:flex-col max-sm:gap-8'>
              <div className='flex flex-col gap-5'>
                <h3 className='text-foreground text-lg font-medium'>Company</h3>
                <div className='flex flex-col gap-3'>
                  <a href='#' className='hover:text-foreground transition-colors duration-300'>
                    Features
                  </a>
                  <a href='#' className='hover:text-foreground transition-colors duration-300'>
                    Benefits
                  </a>
                  <a href='#' className='hover:text-foreground transition-colors duration-300'>
                    Testimonials
                  </a>
                  <a href='#' className='hover:text-foreground transition-colors duration-300'>
                    Pricing
                  </a>
                  <a href='#' className='hover:text-foreground transition-colors duration-300'>
                    Blog
                  </a>
                </div>
              </div>

              <div className='flex flex-col gap-5'>
                <h3 className='text-foreground text-lg font-medium'>Help</h3>
                <div className='flex flex-col gap-3'>
                  <a href='#' className='hover:text-foreground transition-colors duration-300'>
                    Customer Support
                  </a>
                  <a href='#' className='hover:text-foreground transition-colors duration-300'>
                    Terms & Conditions
                  </a>
                  <a href='#' className='hover:text-foreground transition-colors duration-300'>
                    Privacy Policy
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className='flex items-center justify-between gap-3'>
            <span className='text-sm'>
              © {new Date().getFullYear()}{' '}
              <a href='#' className='hover:text-foreground transition-colors duration-300'>
                Swipe
              </a>
              , Made with for a better finance.
            </span>
            <div className='flex items-center gap-4'>
              <a href='#' className='hover:text-foreground transition-colors duration-300' aria-label='Instagram'>
                <InstagramIcon className='size-5' />
              </a>
              <a href='#' className='hover:text-foreground transition-colors duration-300' aria-label='Email'>
                <IconPlaceholder
                  lucide='MailIcon'
                  tabler='IconMail'
                  hugeicons='MailIcon'
                  phosphor='EnvelopeIcon'
                  remixicon='RiMailLine'
                  className='size-5'
                />
              </a>
            </div>
          </div>
        </div>

        <div className='-mb-10 pt-10 sm:px-16 md:-mb-22 lg:px-24'>
          <HoverText text='Swipe' />
        </div>
      </div>
    </footer>
  )
}

export default Footer
