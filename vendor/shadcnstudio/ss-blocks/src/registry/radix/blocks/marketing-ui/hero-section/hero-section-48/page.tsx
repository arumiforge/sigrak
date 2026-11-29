import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import HeroSection from '@/components/shadcn-studio/blocks/hero-section-48/hero-section-48'
import DribbbleIcon from '@/assets/svg/dribbble-icon'
import HeatPixelMark from '@/assets/svg/heat-pixel-mark'
import InstagramIcon from '@/assets/svg/instagram-icon'
import LinkedinIcon from '@/assets/svg/linkedin-icon'
import X from '@/assets/svg/x'

const headline = [[{ text: 'We fire ideas' }], [{ text: 'until they ' }, { text: 'glow', pixel: true }, { text: '.' }]]

const navLinks = [
  { label: 'Index', href: '#home', spell: 'KILN' },
  { label: 'Work', href: '#work', spell: 'WORK' },
  { label: 'Reel.mp4', href: '#reel', spell: 'REEL' },
  { label: 'About', href: '#about', spell: 'ABOUT' },
  { label: 'Journal', href: '#journal', spell: 'JOURNAL' }
]

const socials = [
  { label: 'LinkedIn', href: '#', icon: <LinkedinIcon className='size-4' /> },
  { label: 'Instagram', href: '#', icon: <InstagramIcon className='size-4' /> },
  { label: 'X', href: '#', icon: <X className='size-4' /> },
  { label: 'Dribbble', href: '#', icon: <DribbbleIcon className='size-4' /> }
]

const info = {
  label: 'Info.exe',
  brand: 'kiln',
  statement:
    'is a small design & technology studio. We fire ideas until they hold their shape, then ship them as identities, websites and products.',
  width: 420
}

const work = {
  label: 'Latest work',
  intro: 'Three recent things out of the kiln.',
  width: 320,
  items: [
    { title: 'Roastery rebrand', kind: 'Identity', year: '2026', href: '#work' },
    { title: 'Banking app launch', kind: 'Product', year: '2026', href: '#work' },
    { title: 'Museum wayfinding', kind: 'Spatial · Web', year: '2025', href: '#work' }
  ]
}

const slots = { open: 2, note: 'replies within a day' }

const action = { label: 'Contact us', href: '#contact' }

const services = {
  label: 'What we do',
  status: 'Taking briefs',
  items: [
    { name: 'Identity', line: 'Names, marks and brand systems that hold up at every size.', href: '#services' },
    { name: 'Websites', line: 'Designed and built in-house, launched in weeks not quarters.', href: '#services' },
    { name: 'Products', line: 'Apps, dashboards and tools people actually enjoy using.', href: '#services' },
    { name: 'Motion', line: 'Launch films and interface motion that make it feel alive.', href: '#services' }
  ],
  footer: { note: '6–12 week projects', link: { label: 'How we work', href: '#about' } }
}

const voices = {
  label: 'What clients say',
  people: [
    {
      face: 0,
      name: 'Theo Marsh',
      role: 'Founder · Roastery rebrand',
      quote: 'They turned a napkin sketch into a brand our regulars spot from across the street.'
    },
    {
      face: 1,
      name: 'Idris Okafor',
      role: 'Head of product · Banking app',
      quote: 'Calm under deadline, obsessive about detail. Our launch felt finished on day one.'
    },
    {
      face: 2,
      name: 'Jonas Weller',
      role: 'Curator · Museum wayfinding',
      quote: 'Visitors stopped asking for directions. That was the whole brief, and they nailed it.'
    },
    {
      face: 3,
      name: 'Ana Ruiz',
      role: 'Co-founder · Skincare label',
      quote: 'Our packaging finally looks like the product feels. Sell-through doubled in the first season.'
    },
    {
      face: 4,
      name: 'Malik Brandt',
      role: 'CTO · Logistics platform',
      quote: 'Designers who read the codebase. Every screen they handed over shipped exactly as drawn.'
    }
  ]
}

const icons = {
  eye: (
    <IconPlaceholder
      lucide='EyeIcon'
      tabler='IconEye'
      hugeicons='ViewIcon'
      phosphor='EyeIcon'
      remixicon='RiEyeLine'
      className='size-3.5'
      strokeWidth={1.75}
    />
  ),
  eyeOff: (
    <IconPlaceholder
      lucide='EyeClosedIcon'
      tabler='IconEyeClosed'
      hugeicons='ViewOffIcon'
      phosphor='EyeClosedIcon'
      remixicon='RiEyeCloseLine'
      className='size-3.5'
      strokeWidth={1.75}
    />
  ),
  arrowUpRight: (
    <IconPlaceholder
      lucide='ArrowUpRightIcon'
      tabler='IconArrowUpRight'
      hugeicons='ArrowUpRight01Icon'
      phosphor='ArrowUpRightIcon'
      remixicon='RiArrowRightUpLine'
      className='size-4'
    />
  ),
  minus: (
    <IconPlaceholder
      lucide='MinusIcon'
      tabler='IconMinus'
      hugeicons='MinusSignIcon'
      phosphor='MinusIcon'
      remixicon='RiSubtractLine'
      className='size-3'
      strokeWidth={2.5}
    />
  ),
  plus: (
    <IconPlaceholder
      lucide='PlusIcon'
      tabler='IconPlus'
      hugeicons='PlusSignIcon'
      phosphor='PlusIcon'
      remixicon='RiAddLine'
      className='size-3'
      strokeWidth={2.5}
    />
  ),
  play: (
    <IconPlaceholder
      lucide='PlayIcon'
      tabler='IconPlayerPlay'
      hugeicons='PlayIcon'
      phosphor='PlayIcon'
      remixicon='RiPlayLine'
      className='size-2.5 translate-x-px fill-current'
      strokeWidth={0}
    />
  ),
  pause: (
    <IconPlaceholder
      lucide='PauseIcon'
      tabler='IconPlayerPause'
      hugeicons='PauseIcon'
      phosphor='PauseIcon'
      remixicon='RiPauseLine'
      className='size-2.5 fill-current'
      strokeWidth={0}
    />
  )
}

const HeroSectionPage = () => {
  return (
    <HeroSection
      headline={headline}
      marquee='KILN'
      navLinks={navLinks}
      socials={socials}
      info={info}
      work={work}
      slots={slots}
      action={action}
      services={services}
      voices={voices}
      mark={<HeatPixelMark className='text-foreground size-3' />}
      icons={icons}
    />
  )
}

export default HeroSectionPage
