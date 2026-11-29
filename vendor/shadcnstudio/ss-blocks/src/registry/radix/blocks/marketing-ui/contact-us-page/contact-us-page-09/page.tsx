import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import ContactUs from '@/components/shadcn-studio/blocks/contact-us-page-09/contact-us-page-09'

import GithubIcon from '@/assets/svg/github-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'
import YoutubeIcon from '@/assets/svg/youtube-icon'

// Contact information data
const contactInfo = [
  {
    icon: (
      <IconPlaceholder
        lucide='PhoneIcon'
        tabler='IconPhone'
        hugeicons='Call02Icon'
        phosphor='PhoneIcon'
        remixicon='RiPhoneLine'
      />
    ),
    type: 'phone',
    value: '+1-316-555-1258',
    href: 'tel:+1-316-555-1258'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='MailIcon'
        tabler='IconMail'
        hugeicons='MailIcon'
        phosphor='EnvelopeIcon'
        remixicon='RiMailLine'
      />
    ),
    type: 'email',
    value: 'hadams@hotmail.com',
    href: 'mailto:hadams@hotmail.com'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='MapPinIcon'
        tabler='IconMapPin'
        hugeicons='Location01Icon'
        phosphor='MapPinIcon'
        remixicon='RiMapPinLine'
      />
    ),
    type: 'address',
    value: '802 Pension Rd, Maine 96812, USA',
    href: null
  }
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
  return <ContactUs contactInfo={contactInfo} socialMedia={socialMedia} />
}

export default ContactUsPage
