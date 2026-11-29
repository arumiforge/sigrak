// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

// SVG Imports
import FacebookIcon from '@/assets/svg/facebook-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import YoutubeIcon from '@/assets/svg/youtube-icon'

const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className='p-4 sm:p-6'>
      <div className='relative overflow-hidden rounded-4xl py-8 sm:py-16'>
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/footer-images/footer-1.png'
          alt='footer-image'
          aria-hidden='true'
          loading='lazy'
          className='animate-img-scale absolute inset-0 -z-1 size-full object-cover object-left'
        />
        <div className='relative z-1 mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6 lg:px-8'>
          <div className='flex flex-col gap-6'>
            <a href='#' className='text-2xl font-semibold text-[#D17034]! md:text-3xl lg:text-4xl'>
              PureSkin
            </a>
            <p className='max-w-md text-lg font-medium text-[#747474]'>
              A modern dermatology clinic focused on expert guidance, personalized treatments, and natural-looking skin
              results.
            </p>
            <Button
              render={<a href='#' />}
              nativeButton={false}
              size='lg'
              className='relative self-start overflow-hidden rounded-full border-none bg-[#D17034]! text-white before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.5)_50%,transparent_75%,transparent_100%)] before:bg-size-[250%_250%,100%_100%] before:bg-position-[200%_0,0_0] before:bg-no-repeat before:transition-[background-position_0s_ease] before:duration-1000 hover:before:bg-position-[-100%_0,0_0]'
            >
              Book Appointment
            </Button>
          </div>

          <div className='flex flex-wrap gap-5 max-sm:flex-col md:gap-10 lg:gap-20'>
            <div className='space-y-4'>
              <p className='font-semibold text-black'>Quick links</p>
              <ul className='space-y-2 text-sm text-[#747474]'>
                <li>
                  <a href='#' className='transition-colors duration-300 hover:text-black'>
                    Home
                  </a>
                </li>
                <li>
                  <a href='#' className='transition-colors duration-300 hover:text-black'>
                    About
                  </a>
                </li>
                <li>
                  <a href='#' className='transition-colors duration-300 hover:text-black'>
                    Insights
                  </a>
                </li>
                <li>
                  <a href='#' className='transition-colors duration-300 hover:text-black'>
                    Book Appointment
                  </a>
                </li>
                <li>
                  <a href='#' className='transition-colors duration-300 hover:text-black'>
                    404 Page
                  </a>
                </li>
              </ul>
            </div>

            <div className='space-y-4'>
              <p className='font-semibold text-black'>Services</p>
              <ul className='space-y-2 text-sm text-[#747474]'>
                <li>
                  <a href='#' className='transition-colors duration-300 hover:text-black'>
                    Acne Treatment
                  </a>
                </li>
                <li>
                  <a href='#' className='transition-colors duration-300 hover:text-black'>
                    Pigmentation Therapy
                  </a>
                </li>
                <li>
                  <a href='#' className='transition-colors duration-300 hover:text-black'>
                    Skin Glow Therapy
                  </a>
                </li>
                <li>
                  <a href='#' className='transition-colors duration-300 hover:text-black'>
                    Anti-Aging Care
                  </a>
                </li>
                <li>
                  <a href='#' className='transition-colors duration-300 hover:text-black'>
                    Laser Skin Treatment
                  </a>
                </li>
                <li>
                  <a href='#' className='transition-colors duration-300 hover:text-black'>
                    Hydration Facial
                  </a>
                </li>
              </ul>
            </div>

            <div className='space-y-4'>
              <p className='font-semibold text-black'>Social</p>
              <ul className='space-y-2 text-sm text-[#747474]'>
                <li>
                  <a href='#' className='flex items-center gap-2.5'>
                    <Avatar className='after:rounded-lg after:border-amber-600/10'>
                      <AvatarFallback className='rounded-lg bg-amber-600/10 text-amber-600'>
                        <InstagramIcon className='size-4' />
                      </AvatarFallback>
                    </Avatar>
                    Instagram
                  </a>
                </li>
                <li>
                  <a href='#' className='flex items-center gap-2.5'>
                    <Avatar className='after:rounded-lg after:border-amber-600/10'>
                      <AvatarFallback className='rounded-lg bg-amber-600/10 text-amber-600'>
                        <FacebookIcon className='size-4' />
                      </AvatarFallback>
                    </Avatar>
                    Facebook
                  </a>
                </li>
                <li>
                  <a href='#' className='flex items-center gap-2.5'>
                    <Avatar className='after:rounded-lg after:border-amber-600/10'>
                      <AvatarFallback className='rounded-lg bg-amber-600/10 text-amber-600'>
                        <YoutubeIcon className='size-4' />
                      </AvatarFallback>
                    </Avatar>
                    Youtube
                  </a>
                </li>
              </ul>
            </div>

            <div className='space-y-4'>
              <p className='font-semibold text-black'>Get in touch</p>
              <ul className='space-y-2 text-sm text-[#747474]'>
                <li className='flex items-center gap-2.5'>
                  <Avatar className='after:rounded-lg after:border-amber-600/10'>
                    <AvatarFallback className='rounded-lg bg-amber-600/10 text-amber-600'>
                      <IconPlaceholder
                        lucide='MapPinIcon'
                        tabler='IconMapPin'
                        hugeicons='MapPinIcon'
                        phosphor='MapPinIcon'
                        remixicon='RiMapPinLine'
                        className='size-4'
                      />
                    </AvatarFallback>
                  </Avatar>
                  <span>
                    123, Corporate Street, <br /> New York 10001
                  </span>
                </li>
                <li className='flex items-center gap-2.5'>
                  <Avatar className='after:rounded-lg after:border-amber-600/10'>
                    <AvatarFallback className='rounded-lg bg-amber-600/10 text-amber-600'>
                      <IconPlaceholder
                        lucide='PhoneIcon'
                        tabler='IconPhone'
                        hugeicons='Call02Icon'
                        phosphor='PhoneIcon'
                        remixicon='RiPhoneLine'
                        className='size-4'
                      />
                    </AvatarFallback>
                  </Avatar>
                  <span>+1 (123) 123-456</span>
                </li>
                <li className='flex items-center gap-2.5'>
                  <Avatar className='after:rounded-lg after:border-amber-600/10'>
                    <AvatarFallback className='rounded-lg bg-amber-600/10 text-amber-600'>
                      <IconPlaceholder
                        lucide='MailIcon'
                        tabler='IconMail'
                        hugeicons='MailIcon'
                        phosphor='EnvelopeIcon'
                        remixicon='RiMailLine'
                        className='size-4'
                      />
                    </AvatarFallback>
                  </Avatar>
                  <span>pureskin@gmail.com</span>
                </li>
              </ul>
            </div>
          </div>

          <div className='flex items-center justify-between gap-3 max-sm:flex-col max-sm:items-start'>
            <p className='text-[#747474]'>
              Design by{' '}
              <strong className='text-black'>
                <a href='#' rel='noopener noreferrer'>
                  shadcn-studio
                </a>
              </strong>
            </p>
            <p className='text-[#747474]'>
              &copy; {currentYear}{' '}
              <a href='#' className='transition-colors duration-300 hover:text-black'>
                PureSkin
              </a>
              . All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
