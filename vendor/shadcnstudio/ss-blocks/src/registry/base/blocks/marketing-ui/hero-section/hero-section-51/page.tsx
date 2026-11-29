import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-51/hero-section-51'

const categoryIcons = {
  power: (
    <IconPlaceholder
      lucide='DrillIcon'
      tabler='IconBolt'
      hugeicons='DrillIcon'
      phosphor='LightningIcon'
      remixicon='RiFlashlightLine'
      aria-hidden
      className='size-[17px]'
      strokeWidth={1.75}
    />
  ),
  hand: (
    <IconPlaceholder
      lucide='HammerIcon'
      tabler='IconHammer'
      hugeicons='Hammer'
      phosphor='HammerIcon'
      remixicon='RiHammerLine'
      aria-hidden
      className='size-[17px]'
      strokeWidth={1.75}
    />
  ),
  measuring: (
    <IconPlaceholder
      lucide='RulerIcon'
      tabler='IconRulerMeasure'
      hugeicons='RulerIcon'
      phosphor='RulerIcon'
      remixicon='RiRulerLine'
      aria-hidden
      className='size-[17px]'
      strokeWidth={1.75}
    />
  ),
  clamps: (
    <IconPlaceholder
      lucide='WrenchIcon'
      tabler='IconTool'
      hugeicons='Wrench01Icon'
      phosphor='WrenchIcon'
      remixicon='RiWrenchLine'
      aria-hidden
      className='size-[17px]'
      strokeWidth={1.75}
    />
  ),
  safety: (
    <IconPlaceholder
      lucide='GlassesIcon'
      tabler='IconStereoGlasses'
      hugeicons='GlassesIcon'
      phosphor='EyeglassesIcon'
      remixicon='RiGlasses2Line'
      aria-hidden
      className='size-[17px]'
      strokeWidth={1.75}
    />
  )
}

const projectIcons = {
  all: (
    <IconPlaceholder
      lucide='LayoutGridIcon'
      tabler='IconLayoutGrid'
      hugeicons='GridViewIcon'
      phosphor='SquaresFourIcon'
      remixicon='RiFunctionLine'
      aria-hidden
      className='relative size-4'
      strokeWidth={1.9}
    />
  ),
  shelf: (
    <IconPlaceholder
      lucide='PanelTopIcon'
      tabler='IconLayoutNavbar'
      hugeicons='LayoutTopIcon'
      phosphor='LayoutIcon'
      remixicon='RiLayoutTopLine'
      aria-hidden
      className='relative size-4'
      strokeWidth={1.9}
    />
  ),
  clamp: (
    <IconPlaceholder
      lucide='WrenchIcon'
      tabler='IconTool'
      hugeicons='Wrench01Icon'
      phosphor='WrenchIcon'
      remixicon='RiWrenchLine'
      aria-hidden
      className='relative size-4'
      strokeWidth={1.9}
    />
  ),
  cut: (
    <IconPlaceholder
      lucide='ScissorsIcon'
      tabler='IconScissors'
      hugeicons='ScissorIcon'
      phosphor='ScissorsIcon'
      remixicon='RiScissorsLine'
      aria-hidden
      className='relative size-4'
      strokeWidth={1.9}
    />
  ),
  starter: (
    <IconPlaceholder
      lucide='LibraryIcon'
      tabler='IconBooks'
      hugeicons='LibraryIcon'
      phosphor='BooksIcon'
      remixicon='RiBook2Line'
      aria-hidden
      className='relative size-4'
      strokeWidth={1.9}
    />
  )
}

const trustIcons = [
  <IconPlaceholder
    key='badge'
    lucide='BadgeCheckIcon'
    tabler='IconRosetteDiscountCheck'
    hugeicons='CheckmarkBadge02Icon'
    phosphor='SealCheckIcon'
    remixicon='RiVerifiedBadgeLine'
    aria-hidden
    className='text-primary size-[15px]'
    strokeWidth={1.75}
  />,
  <IconPlaceholder
    key='shield'
    lucide='ShieldCheckIcon'
    tabler='IconShieldCheck'
    hugeicons='ShieldCheck'
    phosphor='ShieldCheckIcon'
    remixicon='RiShieldKeyholeLine'
    aria-hidden
    className='text-primary size-[15px]'
    strokeWidth={1.75}
  />,
  <IconPlaceholder
    key='headphones'
    lucide='HeadphonesIcon'
    tabler='IconHeadphones'
    hugeicons='HeadphonesIcon'
    phosphor='HeadphonesIcon'
    remixicon='RiHeadphoneLine'
    aria-hidden
    className='text-primary size-[15px]'
    strokeWidth={1.75}
  />
]

const HeroSectionPage = () => {
  return (
    <div className='[--background:#141414] [--border:rgba(255,255,255,0.18)] [--card:#1d1c1b] [--fg-deep:#f26a33] [--foreground:#f5f3ef] [--muted-foreground:#aaa7a3] [--primary-foreground:#141414] [--primary:#ff814d]'>
      <HeroSection categoryIcons={categoryIcons} projectIcons={projectIcons} trustIcons={trustIcons} />
    </div>
  )
}

export default HeroSectionPage
