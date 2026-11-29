import BentoGrid from '@/components/shadcn-studio/blocks/bento-grid-25/bento-grid-25'
import type {
  StatBadge,
  SkinConcern,
  JourneyStep
} from '@/components/shadcn-studio/blocks/bento-grid-25/bento-grid-25'

const stats: StatBadge[] = [
  { id: 1, label: '7+ Branches' },
  { id: 2, label: '10+ Years' },
  { id: 3, label: '5+ Doctors' },
  { id: 4, label: '15+ Treatments' }
]

const concerns: SkinConcern[] = [
  {
    id: 1,
    title: 'Acne',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/feature-section-images/skin-concern-1.png'
  },
  {
    id: 2,
    title: 'Aging',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/feature-section-images/skin-concern-3.png'
  },
  {
    id: 3,
    title: 'Pigmentation',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/feature-section-images/skin-concern-2.png'
  },
  {
    id: 4,
    title: 'Dark Spots',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/feature-section-images/skin-concern-4.png'
  },
  {
    id: 5,
    title: 'Dull Skin',
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/feature-section-images/skin-concern-5.png'
  }
]

const journeySteps: JourneyStep[] = [
  { id: 1, title: 'Free consultation', description: 'Understand your concern and skin type' },
  { id: 2, title: 'Custom treatment plan', description: 'Tailored to your concern, not generic' },
  { id: 3, title: 'Expert treatment', description: 'Performed by certified dermatologists' }
]

const BentoGridPage = () => {
  return <BentoGrid stats={stats} concerns={concerns} journeySteps={journeySteps} />
}

export default BentoGridPage
