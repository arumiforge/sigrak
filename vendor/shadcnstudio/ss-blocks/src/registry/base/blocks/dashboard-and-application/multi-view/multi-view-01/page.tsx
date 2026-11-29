// Component Imports
import MultiView01 from '@/components/shadcn-studio/blocks/multi-view-01/multi-view-01'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Type Imports
import type { Opportunity, OpportunityIcons } from '@/components/shadcn-studio/blocks/multi-view-01/multi-view-01'

const icons: OpportunityIcons = {
  target: (
    <IconPlaceholder
      lucide='TargetIcon'
      tabler='IconTarget'
      hugeicons='TargetIcon'
      phosphor='TargetIcon'
      remixicon='RiFocus3Line'
      className='text-muted-foreground size-4.5'
    />
  ),
  viewTable: (
    <IconPlaceholder
      lucide='Table2Icon'
      tabler='IconTable'
      hugeicons='Layout03Icon'
      phosphor='TableIcon'
      remixicon='RiTableLine'
      className='size-3.5'
    />
  ),
  viewKanban: (
    <IconPlaceholder
      lucide='LayoutGridIcon'
      tabler='IconLayoutGrid'
      hugeicons='GridViewIcon'
      phosphor='SquaresFourIcon'
      remixicon='RiFunctionLine'
      className='size-3.5'
    />
  ),
  viewCalendar: (
    <IconPlaceholder
      lucide='CalendarIcon'
      tabler='IconCalendar'
      hugeicons='Calendar04Icon'
      phosphor='CalendarBlankIcon'
      remixicon='RiCalendarLine'
      className='size-3.5'
    />
  ),
  plus: (
    <IconPlaceholder
      lucide='PlusIcon'
      tabler='IconPlus'
      hugeicons='PlusSignIcon'
      phosphor='PlusIcon'
      remixicon='RiAddLine'
      className='size-4'
    />
  ),
  columnName: (
    <IconPlaceholder
      lucide='TargetIcon'
      tabler='IconTarget'
      hugeicons='TargetIcon'
      phosphor='TargetIcon'
      remixicon='RiFocus3Line'
      className='size-3.5 shrink-0 opacity-60'
    />
  ),
  columnAmount: (
    <IconPlaceholder
      lucide='DollarSignIcon'
      tabler='IconCurrencyDollar'
      hugeicons='Dollar02Icon'
      phosphor='CurrencyDollarIcon'
      remixicon='RiMoneyDollarCircleLine'
      className='size-3.5 shrink-0 opacity-60'
    />
  ),
  columnCreatedBy: (
    <IconPlaceholder
      lucide='UserPlusIcon'
      tabler='IconUserPlus'
      hugeicons='UserAdd02Icon'
      phosphor='UserPlusIcon'
      remixicon='RiUserAddLine'
      className='size-3.5 shrink-0 opacity-60'
    />
  ),
  columnCloseDate: (
    <IconPlaceholder
      lucide='CalendarIcon'
      tabler='IconCalendar'
      hugeicons='Calendar04Icon'
      phosphor='CalendarBlankIcon'
      remixicon='RiCalendarLine'
      className='size-3.5 shrink-0 opacity-60'
    />
  ),
  columnCompany: (
    <IconPlaceholder
      lucide='BuildingIcon'
      tabler='IconBuilding'
      hugeicons='Building02Icon'
      phosphor='BuildingIcon'
      remixicon='RiBuilding4Line'
      className='size-3.5 shrink-0 opacity-60'
    />
  ),
  columnContact: (
    <IconPlaceholder
      lucide='UserRoundIcon'
      tabler='IconUserCircle'
      hugeicons='UserCircleIcon'
      phosphor='UserCircleIcon'
      remixicon='RiUserLine'
      className='size-3.5 shrink-0 opacity-60'
    />
  ),
  clear: (
    <IconPlaceholder
      lucide='XIcon'
      tabler='IconX'
      hugeicons='Cancel01Icon'
      phosphor='XIcon'
      remixicon='RiCloseLine'
      className='size-4'
    />
  ),
  export: (
    <IconPlaceholder
      lucide='DownloadIcon'
      tabler='IconDownload'
      hugeicons='Download01Icon'
      phosphor='DownloadSimpleIcon'
      remixicon='RiDownload2Line'
      className='size-4'
    />
  ),
  delete: (
    <IconPlaceholder
      lucide='Trash2Icon'
      tabler='IconTrash'
      hugeicons='Delete02Icon'
      phosphor='TrashIcon'
      remixicon='RiDeleteBinLine'
      className='size-4'
    />
  ),
  externalLink: (
    <IconPlaceholder
      lucide='ExternalLinkIcon'
      tabler='IconExternalLink'
      hugeicons='LinkSquare02Icon'
      phosphor='ArrowSquareOutIcon'
      remixicon='RiExternalLinkLine'
      className='size-4'
    />
  ),
  more: (
    <IconPlaceholder
      lucide='EllipsisVerticalIcon'
      tabler='IconDotsVertical'
      hugeicons='MoreVerticalCircle01Icon'
      phosphor='DotsThreeVerticalIcon'
      remixicon='RiMore2Line'
      className='size-3.5'
    />
  ),
  edit: (
    <IconPlaceholder
      lucide='PencilIcon'
      tabler='IconPencil'
      hugeicons='Edit03Icon'
      phosphor='PencilIcon'
      remixicon='RiPencilLine'
      className='size-4'
    />
  ),
  outcome: (
    <IconPlaceholder
      lucide='FlagIcon'
      tabler='IconFlag'
      hugeicons='FlagIcon'
      phosphor='FlagIcon'
      remixicon='RiFlagLine'
      className='size-3.5'
    />
  ),
  probability: (
    <IconPlaceholder
      lucide='PercentIcon'
      tabler='IconPercentage'
      hugeicons='PercentIcon'
      phosphor='PercentIcon'
      remixicon='RiPercentLine'
      className='size-3.5'
    />
  ),
  source: (
    <IconPlaceholder
      lucide='Share2Icon'
      tabler='IconShare3'
      hugeicons='ShareIcon'
      phosphor='ShareNetworkIcon'
      remixicon='RiShareForwardLine'
      className='size-3.5'
    />
  ),
  dragHandle: (
    <IconPlaceholder
      lucide='GripVerticalIcon'
      tabler='IconGripVertical'
      hugeicons='DragDropVerticalIcon'
      phosphor='DotsSixVerticalIcon'
      remixicon='RiDraggable'
      className='size-3.5'
    />
  ),
  chevronLeft: (
    <IconPlaceholder
      lucide='ChevronLeftIcon'
      tabler='IconChevronLeft'
      hugeicons='ArrowLeft01Icon'
      phosphor='CaretLeftIcon'
      remixicon='RiArrowLeftSLine'
      className='size-4'
    />
  ),
  chevronRight: (
    <IconPlaceholder
      lucide='ChevronRightIcon'
      tabler='IconChevronRight'
      hugeicons='ArrowRight01Icon'
      phosphor='CaretRightIcon'
      remixicon='RiArrowRightSLine'
      className='size-4'
    />
  )
}

const AVATAR = (id: number) => `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${id}.png`

const LOGO = {
  airbnb: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/airbnb-icon-circle.png',
  anthropic: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/claude-icon.png',
  stripe: 'https://cdn.shadcnstudio.com/ss-assets/landing-page/footer-logo/stripe.png',
  figma: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/figma-icon.png',
  notion: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/notion-icon.png',
  google: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png',
  meta: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/meta-icon.png',
  microsoft: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/microsoft-icon.png',
  amazon: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/amazon-logo.png',
  apple: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/apple-icon.png',
  github: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png',
  dropbox: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/dropbox-icon-circle.png'
} as const

const opportunities: Opportunity[] = [
  {
    id: 'opportunity-1',
    name: 'Enterprise plan upgrade',
    amount: 42000,
    createdByName: 'Riley Patel',
    createdByAvatar: AVATAR(2),
    closeDate: '2026-08-20',
    companyName: 'Airbnb',
    companyLogo: LOGO.airbnb,
    contactName: 'Ada Lovelace',
    contactAvatar: AVATAR(1),
    stage: 'proposal'
  },
  {
    id: 'opportunity-2',
    name: 'Platform expansion',
    amount: 96000,
    createdByName: 'Alex Morgan',
    createdByAvatar: AVATAR(4),
    closeDate: '2026-10-25',
    companyName: 'Anthropic',
    companyLogo: LOGO.anthropic,
    contactName: 'Brian Chen',
    contactAvatar: AVATAR(3),
    stage: 'proposal'
  },
  {
    id: 'opportunity-3',
    name: 'Payments team rollout',
    amount: 58000,
    createdByName: 'Alex Morgan',
    createdByAvatar: AVATAR(4),
    closeDate: '2026-09-08',
    companyName: 'Stripe',
    companyLogo: LOGO.stripe,
    contactName: 'Carla Diaz',
    contactAvatar: AVATAR(5),
    stage: 'new'
  },
  {
    id: 'opportunity-4',
    name: 'Design ops renewal',
    amount: 21000,
    createdByName: 'Jamie Chen',
    createdByAvatar: AVATAR(7),
    closeDate: '2026-09-18',
    companyName: 'Figma',
    companyLogo: LOGO.figma,
    contactName: 'David Kim',
    contactAvatar: AVATAR(6),
    stage: 'meeting'
  },
  {
    id: 'opportunity-5',
    name: 'Workspace pilot',
    amount: 12000,
    createdByName: 'Elena Novak',
    createdByAvatar: AVATAR(8),
    closeDate: '2026-11-05',
    companyName: 'Notion',
    companyLogo: LOGO.notion,
    contactName: 'Elena Novak',
    contactAvatar: AVATAR(8),
    stage: 'new'
  },
  {
    id: 'opportunity-6',
    name: 'Multi-region deployment',
    amount: 154000,
    createdByName: 'Alex Morgan',
    createdByAvatar: AVATAR(4),
    closeDate: '2026-08-05',
    companyName: 'Google',
    companyLogo: LOGO.google,
    contactName: 'Frank Obi',
    contactAvatar: AVATAR(1),
    stage: 'proposal'
  },
  {
    id: 'opportunity-7',
    name: 'Ads team seats',
    amount: 38000,
    createdByName: 'Sam Rivera',
    createdByAvatar: AVATAR(3),
    closeDate: '2026-09-22',
    companyName: 'Meta',
    companyLogo: LOGO.meta,
    contactName: 'Grace Park',
    contactAvatar: AVATAR(2),
    stage: 'screening'
  },
  {
    id: 'opportunity-8',
    name: 'Enterprise agreement',
    amount: 220000,
    createdByName: 'Riley Patel',
    createdByAvatar: AVATAR(2),
    closeDate: '2026-10-12',
    companyName: 'Microsoft',
    companyLogo: LOGO.microsoft,
    contactName: 'Henry Ford',
    contactAvatar: AVATAR(5),
    stage: 'meeting'
  },
  {
    id: 'opportunity-9',
    name: 'Fulfilment network rollout',
    amount: 310000,
    createdByName: 'Isla Rossi',
    createdByAvatar: AVATAR(6),
    closeDate: '2026-09-10',
    companyName: 'Amazon',
    companyLogo: LOGO.amazon,
    contactName: 'Isla Rossi',
    contactAvatar: AVATAR(6),
    stage: 'proposal'
  },
  {
    id: 'opportunity-10',
    name: 'Device fleet licence',
    amount: 87000,
    createdByName: 'Jamie Chen',
    createdByAvatar: AVATAR(7),
    closeDate: '2026-09-16',
    companyName: 'Apple',
    companyLogo: LOGO.apple,
    contactName: 'Jack Ryan',
    contactAvatar: AVATAR(7),
    stage: 'customer'
  },
  {
    id: 'opportunity-11',
    name: 'Developer platform contract',
    amount: 45000,
    createdByName: 'Riley Patel',
    createdByAvatar: AVATAR(2),
    closeDate: '2026-09-19',
    companyName: 'GitHub',
    companyLogo: LOGO.github,
    contactName: 'Kira Sato',
    contactAvatar: AVATAR(8),
    stage: 'customer'
  },
  {
    id: 'opportunity-12',
    name: 'Storage tier configuration',
    amount: 19000,
    createdByName: 'Liam Walsh',
    createdByAvatar: AVATAR(1),
    closeDate: '2026-07-24',
    companyName: 'Dropbox',
    companyLogo: LOGO.dropbox,
    contactName: 'Liam Walsh',
    contactAvatar: AVATAR(1),
    stage: 'screening'
  }
]

const MultiView01Page = () => {
  return <MultiView01 opportunities={opportunities} icons={icons} />
}

export default MultiView01Page
