import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import ContactUs from '@/registry/radix/components/blocks/contact-us-page-01/contact-us-page-01'

const contactInfo = [
  {
    title: 'Office Hours',
    icon: (
      <IconPlaceholder
        lucide='Clock8Icon'
        tabler='IconClockHour8'
        hugeicons='Clock8'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
      />
    ),
    description: 'Monday-Friday\n8:00 am to 5:00 pm'
  },
  {
    title: 'Our Address',
    icon: (
      <IconPlaceholder
        lucide='MapPinIcon'
        tabler='IconMapPin'
        hugeicons='Location01Icon'
        phosphor='MapPinIcon'
        remixicon='RiMapPinLine'
      />
    ),
    description: '802 Perston Rd,Maine\n96812, USA'
  },
  {
    title: 'Office 2',
    icon: (
      <IconPlaceholder
        lucide='BriefcaseBusinessIcon'
        tabler='IconBriefcase'
        hugeicons='Briefcase06Icon'
        phosphor='BriefcaseIcon'
        remixicon='RiBriefcaseLine'
      />
    ),
    description: '802 Perston Rd,Maine\n96812, USA'
  },
  {
    title: 'Get in Touch',
    icon: (
      <IconPlaceholder
        lucide='PhoneIcon'
        tabler='IconPhone'
        hugeicons='Call02Icon'
        phosphor='PhoneIcon'
        remixicon='RiPhoneLine'
      />
    ),
    description: '+1-316-888-9685\n+1-316-477-0169'
  }
]

const ContactUsPage = () => {
  return <ContactUs contactInfo={contactInfo} />
}

export default ContactUsPage
