import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import BookAppointment from '@/components/shadcn-studio/blocks/contact-us-page-18/contact-us-page-18'

const consultationBenefits = [
  {
    id: 1,
    title: 'Expert Dermatologists',
    description: 'Experienced skin specialists',
    icon: (
      <IconPlaceholder
        lucide='UserCheckIcon'
        tabler='IconUserCheck'
        hugeicons='UserCheck01Icon'
        phosphor='UserCheckIcon'
        remixicon='RiUserFollowLine'
        className='size-10 shrink-0'
      />
    )
  },
  {
    id: 2,
    title: 'Advanced Technology',
    description: 'Effective treatment solutions',
    icon: (
      <IconPlaceholder
        lucide='ScanLineIcon'
        tabler='IconLineScan'
        hugeicons='ScanLine'
        phosphor='ScanIcon'
        remixicon='RiQrScanLine'
        className='size-10 shrink-0'
      />
    )
  },
  {
    id: 3,
    title: 'Personalized Care',
    description: 'Tailored to your skin concern',
    icon: (
      <IconPlaceholder
        lucide='HandHeartIcon'
        tabler='IconHeartHandshake'
        hugeicons='HealtcareIcon'
        phosphor='HandHeartIcon'
        remixicon='RiHandHeartLine'
        className='size-10 shrink-0'
      />
    )
  },
  {
    id: 4,
    title: 'Patient Satisfaction',
    description: 'Your comfort & results matter',
    icon: (
      <IconPlaceholder
        lucide='SmileIcon'
        tabler='IconMoodSmile'
        hugeicons='SmileIcon'
        phosphor='SmileyIcon'
        remixicon='RiEmotionLine'
        className='size-10 shrink-0'
      />
    )
  }
]

const ContactUsPage = () => {
  return <BookAppointment consultationBenefits={consultationBenefits} />
}

export default ContactUsPage
