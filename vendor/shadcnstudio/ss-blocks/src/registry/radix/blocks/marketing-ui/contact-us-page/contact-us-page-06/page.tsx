import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import ContactUs from '@/components/shadcn-studio/blocks/contact-us-page-06/contact-us-page-06'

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
    title: 'Call us today',
    description: '+1-316-555-1258'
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
    title: 'Send an Email',
    description: 'johndoe@gmail.com'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='GlobeIcon'
        tabler='IconWorld'
        hugeicons='Globe02Icon'
        phosphor='GlobeIcon'
        remixicon='RiGlobalLine'
      />
    ),
    title: 'Visit Our HQ',
    description: 'La défense, Paris'
  }
]

const ContactUsPage = () => {
  return <ContactUs contactInfo={contactInfo} />
}

export default ContactUsPage
