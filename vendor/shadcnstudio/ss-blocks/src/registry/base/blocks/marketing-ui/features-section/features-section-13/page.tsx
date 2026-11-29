import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Features from '@/components/shadcn-studio/blocks/features-section-13/features-section-13'

import CodepenIcon from '@/assets/svg/codepen-icon'

const featuresList = [
  {
    icon: (
      <IconPlaceholder
        lucide='ComponentIcon'
        tabler='IconComponents'
        hugeicons='ComponentIcon'
        phosphor='DiamondsFourIcon'
        remixicon='RiFunctionLine'
      />
    ),
    title: 'Unlimited Components:',
    description: 'Access a rich library of reusable components, designed for speed, scalability, and clarity.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='BlocksIcon'
        tabler='IconBlocks'
        hugeicons='BlockGameIcon'
        phosphor='SquaresFourIcon'
        remixicon='RiGalleryView2'
      />
    ),
    title: 'Smart Building Blocks:',
    description: 'Drag, drop, and customize essential UI elements to build faster with total design control.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LayoutDashboardIcon'
        tabler='IconLayoutDashboard'
        hugeicons='DashboardSquare02Icon'
        phosphor='SquaresFourIcon'
        remixicon='RiDashboardLine'
      />
    ),
    title: 'Flexible Layout System:',
    description: 'Adapt your designs to any screen size with responsive, modular layout blocks that just work.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='BriefcaseBusinessIcon'
        tabler='IconBriefcase'
        hugeicons='Briefcase06Icon'
        phosphor='BriefcaseIcon'
        remixicon='RiBriefcaseLine'
      />
    ),
    title: 'Complete UI Toolkit:',
    description: 'Everything you need to craft interfaces fast, consistent, and production-ready from day one.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='PencilRulerIcon'
        tabler='IconPencil'
        hugeicons='PencilRulerIcon'
        phosphor='PencilRulerIcon'
        remixicon='RiPencilRulerLine'
      />
    ),
    title: 'Design for Creators:',
    description: 'Beautifully designed components tailored for modern, creative-first brands and products.'
  },
  {
    icon: <CodepenIcon />,
    title: 'Effortless Prototyping:',
    description: 'Turn your ideas into high-fidelity, interactive designs — seamlessly and without code.'
  }
]

const FeaturesPage = () => {
  return <Features featuresList={featuresList} />
}

export default FeaturesPage
