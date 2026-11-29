import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Header from '@/components/shadcn-studio/blocks/hero-section-36/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-36/hero-section-36'
import type { Navigation } from '@/components/shadcn-studio/blocks/hero-navigation-01'

import FramerIcon from '@/assets/svg/framer-icon'

const navigationData: Navigation[] = [
  {
    title: 'Portfolio',
    href: '#'
  },
  {
    title: 'Services',
    contentClassName: '!w-141 grid-cols-2',
    splitItems: true,
    items: [
      {
        type: 'section',
        title: 'Product & UX Strategy',
        items: [
          {
            title: 'UI/UX Design',
            href: '#',
            description: 'Design intuitive digital experiences for web & mobile products.',
            icon: (
              <IconPlaceholder
                lucide='PaletteIcon'
                tabler='IconPalette'
                hugeicons='PaintBoardIcon'
                phosphor='PaletteIcon'
                remixicon='RiPaletteLine'
                className='size-4.5!'
              />
            )
          },
          {
            title: 'Logo & Brand Identity',
            href: '#',
            description: 'Create memorable brand visuals that strengthen recognition.',
            icon: (
              <IconPlaceholder
                lucide='PenToolIcon'
                tabler='IconBallpen'
                hugeicons='PenTool03Icon'
                phosphor='PenNibIcon'
                remixicon='RiPenNibLine'
                className='size-4.5!'
              />
            )
          },
          {
            title: 'Wireframing & Prototyping',
            href: '#',
            description: 'Test ideas fast with interactive prototypes.',
            icon: (
              <IconPlaceholder
                lucide='FrameIcon'
                tabler='IconFrame'
                hugeicons='GridIcon'
                phosphor='HashStraightIcon'
                remixicon='RiArtboard2Line'
                className='size-4.5!'
              />
            )
          }
        ]
      },
      {
        type: 'section',
        title: 'Interface & Delivery',
        items: [
          {
            title: 'Framer Website Development',
            href: '#',
            description: 'From Figma to fully-animated no-code websites.',
            icon: <FramerIcon className='size-4.5!' />
          },
          {
            title: 'Landing Page Design',
            href: '#',
            description: 'High-impact pages that convert visitors into customers.',
            icon: (
              <IconPlaceholder
                lucide='PanelTopIcon'
                tabler='IconLayoutNavbar'
                hugeicons='LayoutTopIcon'
                phosphor='LayoutIcon'
                remixicon='RiLayoutTopLine'
                className='size-4.5!'
              />
            )
          },
          {
            title: 'Mobile App UI Design',
            href: '#',
            description: 'Pixel-perfect app experiences for iOS & Android.',
            icon: (
              <IconPlaceholder
                lucide='TabletSmartphoneIcon'
                tabler='IconDevices'
                hugeicons='LaptopPhoneSyncIcon'
                phosphor='DevicesIcon'
                remixicon='RiDeviceLine'
                className='size-4.5!'
              />
            )
          }
        ]
      }
    ]
  },
  {
    title: 'About',
    href: '#'
  },
  {
    title: 'Projects',
    href: '#'
  },
  {
    title: 'Testimonials',
    href: '#'
  }
]

const avatars = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    fallback: 'OS',
    name: 'Olivia Sparks'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-6.png',
    fallback: 'HL',
    name: 'Howard Lloyd'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png',
    fallback: 'HR',
    name: 'Hallie Richards'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png',
    fallback: 'JW',
    name: 'Jenny Wilson'
  }
]

const HeroSectionPage = () => {
  return (
    <>
      {/* Header Section */}
      <Header navigationData={navigationData} />

      {/* Main Content */}
      <main className='flex flex-col'>
        <HeroSection avatars={avatars} />
      </main>
    </>
  )
}

export default HeroSectionPage
