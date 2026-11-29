import ContactUs from '@/components/shadcn-studio/blocks/contact-us-page-08/contact-us-page-08'

import GithubIcon from '@/assets/svg/github-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'
import YoutubeIcon from '@/assets/svg/youtube-icon'

// Navigation links data
const topNavLinks = [
  { label: 'Products', href: '#' },
  { label: 'About', href: '#' },
  { label: 'Contact', href: '#' },
  { label: 'Login', href: '#' }
]

// Footer navigation data
const footerNavigation = [
  { label: 'Home', href: '#' },
  { label: 'Products', href: '#' },
  { label: 'Pricing', href: '#' },
  { label: 'About us', href: '#' },
  { label: 'Contact Us', href: '#' },
  { label: 'Blog', href: '#' },
  { label: 'Privacy Policy', href: '#' },
  { label: 'Careers', href: '#' },
  { label: 'Press', href: '#' }
]

// Social media data
const socialMedia = [
  {
    icon: <GithubIcon />,
    href: '#',
    avatarClasses: 'bg-primary text-primary-foreground'
  },
  {
    icon: <InstagramIcon />,
    href: '#',
    avatarClasses: 'bg-sky-600 text-white dark:bg-sky-400'
  },
  {
    icon: <TwitterIcon />,
    href: '#',
    avatarClasses: 'bg-amber-600 text-white dark:bg-amber-400'
  },
  {
    icon: <YoutubeIcon />,
    href: '#',
    avatarClasses: 'bg-destructive text-white'
  }
]

const ContactUsPage = () => {
  return <ContactUs topNavLinks={topNavLinks} footerNavigation={footerNavigation} socialMedia={socialMedia} />
}

export default ContactUsPage
