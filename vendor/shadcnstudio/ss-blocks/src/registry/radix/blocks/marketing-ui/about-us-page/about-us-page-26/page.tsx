import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import AboutUs from '@/components/shadcn-studio/blocks/about-us-page-26/about-us-page-26'

export const missionChecklist = [
  { id: 1, text: 'Clear advice before every treatment.' },
  { id: 2, text: 'Plans shaped around your skin needs.' },
  { id: 3, text: 'Support for healthier skin over time.' }
]

export const differentiators = [
  {
    id: 1,
    icon: (
      <IconPlaceholder
        lucide='MessageCircleMoreIcon'
        tabler='IconMessageDots'
        hugeicons='BubbleChatIcon'
        phosphor='ChatCircleDotsIcon'
        remixicon='RiChat3Line'
        className='text-primary size-10 shrink-0'
      />
    ),
    title: 'Consultation First',
    description: 'We listen, understand, and guide you right.'
  },
  {
    id: 2,
    icon: (
      <IconPlaceholder
        lucide='ClipboardListIcon'
        tabler='IconClipboardList'
        hugeicons='Task01Icon'
        phosphor='ClipboardTextIcon'
        remixicon='RiClipboardLine'
        className='text-primary size-10 shrink-0'
      />
    ),
    title: 'Personalized Plans',
    description: 'Every plan is tailored to your unique skin needs.'
  },
  {
    id: 3,
    icon: (
      <IconPlaceholder
        lucide='StethoscopeIcon'
        tabler='IconStethoscope'
        hugeicons='Stethoscope02Icon'
        phosphor='StethoscopeIcon'
        remixicon='RiStethoscopeLine'
        className='text-primary size-10 shrink-0'
      />
    ),
    title: 'Expert-Led Care',
    description: 'Dermatology expertise you can always trust.'
  },
  {
    id: 4,
    icon: (
      <IconPlaceholder
        lucide='WandSparklesIcon'
        tabler='IconWand'
        hugeicons='WandSparkles'
        phosphor='MagicWandIcon'
        remixicon='RiMagicLine'
        className='text-primary size-10 shrink-0'
      />
    ),
    title: 'Visible Results',
    description: 'Real improvements that build real confidence.'
  }
]

export const doctorProfiles = [
  {
    name: 'Dr. Kevin Mitchell',
    role: 'Founder & Clinical Dermatologist',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/our-story-images/dr-1.png',
    bio: 'Dr. Kevin Mitchell brings years of dermatology experience with a calm, patient-first approach to skin care. He believes every treatment should begin with careful listening, clear explanation, and honest guidance. At PureSkin, his focus is to help patients understand their skin concerns, feel confident about their options, and receive care that is safe, thoughtful, and results-focused.',
    quote: 'Great skin care starts with listening. Our goal is to guide every patient with honesty, comfort, and care.'
  },
  {
    name: 'Dr. Olivia Morgan',
    role: 'Co-Founder & Aesthetic Dermatologist',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/our-story-images/dr-2.png',
    bio: "Dr. Olivia Morgan is passionate about creating skin care experiences that feel personal, comfortable, and easy to understand. With a strong focus on aesthetic dermatology and patient education, she designs treatment plans around each person's skin type, lifestyle, and long-term goals. Her approach combines gentle care, natural-looking results, and continuous support throughout the patient journey.",
    quote: "Every skin journey is personal. We're here to make patients feel understood, cared for, and confident."
  }
]

const AboutUsPage = () => {
  return (
    <AboutUs missionChecklist={missionChecklist} differentiators={differentiators} doctorProfiles={doctorProfiles} />
  )
}

export default AboutUsPage
