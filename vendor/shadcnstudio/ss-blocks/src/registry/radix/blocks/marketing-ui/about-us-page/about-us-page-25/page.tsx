import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import AboutUs from '@/components/shadcn-studio/blocks/about-us-page-25/about-us-page-25'

export const features = [
  {
    id: 1,
    title: 'Expert Dermatology',
    icon: (
      <IconPlaceholder
        lucide='StethoscopeIcon'
        tabler='IconStethoscope'
        hugeicons='Stethoscope02Icon'
        phosphor='StethoscopeIcon'
        remixicon='RiStethoscopeLine'
        className='text-primary size-5'
      />
    )
  },
  {
    id: 2,
    title: 'Personalized Treatments',
    icon: (
      <IconPlaceholder
        lucide='SparklesIcon'
        tabler='IconSparkles'
        hugeicons='SparklesIcon'
        phosphor='SparkleIcon'
        remixicon='RiSparkling2Line'
        className='text-primary size-5'
      />
    )
  },
  {
    id: 3,
    title: 'Visible Results',
    icon: (
      <IconPlaceholder
        lucide='ScanEyeIcon'
        tabler='IconScanEye'
        hugeicons='ScanEyeIcon'
        phosphor='ScanIcon'
        remixicon='RiEyeLine'
        className='text-primary size-5'
      />
    )
  },
  {
    id: 4,
    title: 'Modern Clinic Care',
    icon: (
      <IconPlaceholder
        lucide='Building2Icon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingsIcon'
        remixicon='RiBuilding4Line'
        className='text-primary size-5'
      />
    )
  }
]

export const stats = [
  {
    id: 1,
    value: 16,
    suffix: 'K+',
    title: 'Patients Guided',
    description: 'Personalized skin consultations and plans for real skin concerns.'
  },
  {
    id: 2,
    value: 50,
    suffix: '+',
    title: 'Skin Treatments',
    description: 'Advanced treatments for acne, pigmentation and skin health.'
  },
  {
    id: 3,
    value: 4.5,
    decimalPlaces: 1,
    suffix: '/5',
    icon: '⭐️',
    title: 'Patient Ratings',
    description: 'Trusted for expert care, clear guidance, and visible results.'
  }
]

const AboutUsPage = () => {
  return <AboutUs features={features} stats={stats} />
}

export default AboutUsPage
