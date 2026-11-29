import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Header from '@/components/shadcn-studio/blocks/hero-section-46/header'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-46/hero-section-46'

const arrowRightIcon = (
  <IconPlaceholder
    lucide='ArrowRightIcon'
    tabler='IconArrowRight'
    hugeicons='ArrowRight02Icon'
    phosphor='ArrowRightIcon'
    remixicon='RiArrowRightLine'
  />
)

const categoriesViewIcon = (
  <IconPlaceholder
    lucide='ChevronRightIcon'
    tabler='IconChevronRight'
    hugeicons='ArrowRight01Icon'
    phosphor='CaretRightIcon'
    remixicon='RiArrowRightSLine'
    className='size-4'
  />
)

const categories = [
  {
    title: 'Development',
    courses: 230,
    workshops: 48,
    icon: (
      <IconPlaceholder
        lucide='CodeIcon'
        tabler='IconCode'
        hugeicons='CodeIcon'
        phosphor='CodeSimpleIcon'
        remixicon='RiCodeLine'
        className='size-7'
      />
    )
  },
  {
    title: 'Marketing',
    courses: 180,
    workshops: 36,
    icon: (
      <IconPlaceholder
        lucide='BriefcaseBusinessIcon'
        tabler='IconBriefcase'
        hugeicons='Briefcase06Icon'
        phosphor='BriefcaseIcon'
        remixicon='RiBriefcaseLine'
        className='size-7'
      />
    )
  },
  {
    title: 'UI/UX',
    courses: 150,
    workshops: 42,
    icon: (
      <IconPlaceholder
        lucide='PencilRulerIcon'
        tabler='IconPencil'
        hugeicons='PencilRulerIcon'
        phosphor='PencilRulerIcon'
        remixicon='RiPencilRulerLine'
        className='size-7'
      />
    )
  },
  {
    title: 'Data Analytics',
    courses: 120,
    workshops: 30,
    icon: (
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='DatabaseIcon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
        className='size-7'
      />
    )
  },
  {
    title: 'Cyber Security',
    courses: 95,
    workshops: 24,
    icon: (
      <IconPlaceholder
        lucide='ShieldCheckIcon'
        tabler='IconShieldCheck'
        hugeicons='ShieldCheck'
        phosphor='ShieldCheckIcon'
        remixicon='RiShieldKeyholeLine'
        className='size-7'
      />
    )
  }
]

const HeroSectionPage = () => {
  return (
    <div>
      <Header />
      <HeroSection arrowRightIcon={arrowRightIcon} categories={categories} categoriesViewIcon={categoriesViewIcon} />
    </div>
  )
}

export default HeroSectionPage
