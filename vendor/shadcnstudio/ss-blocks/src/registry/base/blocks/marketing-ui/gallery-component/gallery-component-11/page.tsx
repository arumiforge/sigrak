import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Gallery from '@/components/shadcn-studio/blocks/gallery-component-11/gallery-component-11'

const galleryImages = [
  {
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/clinic-gallery-images/clinic-1.png',
    alt: 'Clinic waiting lounge with curved seating and a skincare display shelf'
  },
  {
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/clinic-gallery-images/clinic-2.png',
    alt: 'Clinic reception desk with warm wood paneling and product shelving'
  },
  {
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/clinic-gallery-images/clinic-3.png',
    alt: 'Consultation room with a skin analysis desk and seating'
  },
  {
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/clinic-gallery-images/clinic-4.png',
    alt: 'Treatment room with a spa bed and ambient lighting'
  },
  {
    image:
      'https://cdn.shadcnstudio.com/ss-assets/landing-page/templates-page/pureskin/pure-skin-images/clinic-gallery-images/clinic-5.png',
    alt: 'Clinic product display corner with arched shelving and a lounge chair'
  }
]

const features = [
  {
    icon: (
      <IconPlaceholder
        lucide='SofaIcon'
        tabler='IconSofa'
        hugeicons='Sofa02Icon'
        phosphor='Couch'
        remixicon='RiSofaLine'
        className='text-primary size-9.5 shrink-0'
      />
    ),
    title: 'Comfortable Spaces',
    description: 'Relaxing interiors designed to make every visit feel calm.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ShieldCheckIcon'
        tabler='IconShieldCheck'
        hugeicons='ShieldCheck'
        phosphor='ShieldCheckIcon'
        remixicon='RiShieldCheckLine'
        className='text-primary size-9.5 shrink-0'
      />
    ),
    title: 'Safe & Clean Care',
    description: 'Hygienic treatment rooms with a patient-first care.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='SparklesIcon'
        tabler='IconSparkles'
        hugeicons='SparklesIcon'
        phosphor='SparkleIcon'
        remixicon='RiSparkling2Line'
        className='text-primary size-9.5 shrink-0'
      />
    ),
    title: 'Premium Skin Experience',
    description: 'Warm lighting, soft details, and thoughtful skincare.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='HeadsetIcon'
        tabler='IconHeadset'
        hugeicons='HeadsetIcon'
        phosphor='HeadsetIcon'
        remixicon='RiCustomerServiceLine'
        className='text-primary size-9.5 shrink-0'
      />
    ),
    title: 'Patient-Focused Support',
    description: 'A care team ready to guide you at every step of yours.'
  }
]

const GalleryPage = () => {
  return <Gallery galleryImages={galleryImages} features={features} />
}

export default GalleryPage
