// Component Imports
import MultiView03 from '@/components/shadcn-studio/blocks/multi-view-03/multi-view-03'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Type Imports
import type {
  Coupon,
  CouponCategory,
  CouponIcons,
  CouponOption,
  CouponStatus
} from '@/components/shadcn-studio/blocks/multi-view-03/multi-view-03'

const icons: CouponIcons = {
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
  search: (
    <IconPlaceholder
      lucide='SearchIcon'
      tabler='IconSearch'
      hugeicons='SearchIcon'
      phosphor='MagnifyingGlassIcon'
      remixicon='RiSearchLine'
      className='size-4'
    />
  ),
  star: (
    <IconPlaceholder
      lucide='StarIcon'
      tabler='IconStar'
      hugeicons='StarIcon'
      phosphor='StarIcon'
      remixicon='RiStarLine'
      className='size-4'
    />
  ),
  calendar: (
    <IconPlaceholder
      lucide='CalendarIcon'
      tabler='IconCalendar'
      hugeicons='Calendar04Icon'
      phosphor='CalendarBlankIcon'
      remixicon='RiCalendarLine'
      className='size-4'
    />
  ),
  copy: (
    <IconPlaceholder
      lucide='CopyIcon'
      tabler='IconCopy'
      hugeicons='CopyIcon'
      phosphor='CopyIcon'
      remixicon='RiFileCopyLine'
      className='size-4'
    />
  ),
  edit: (
    <IconPlaceholder
      lucide='PencilIcon'
      tabler='IconPencil'
      hugeicons='Edit03Icon'
      phosphor='PencilSimpleIcon'
      remixicon='RiPencilLine'
      className='size-4'
    />
  ),
  power: (
    <IconPlaceholder
      lucide='PowerIcon'
      tabler='IconPower'
      hugeicons='PowerIcon'
      phosphor='PowerIcon'
      remixicon='RiShutDownLine'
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
      className='size-4'
    />
  ),
  trash: (
    <IconPlaceholder
      lucide='Trash2Icon'
      tabler='IconTrash'
      hugeicons='Delete02Icon'
      phosphor='TrashIcon'
      remixicon='RiDeleteBinLine'
      className='size-4'
    />
  ),
  previous: (
    <IconPlaceholder
      lucide='ChevronLeftIcon'
      tabler='IconChevronLeft'
      hugeicons='ArrowLeft01Icon'
      phosphor='CaretLeftIcon'
      remixicon='RiArrowLeftSLine'
      className='size-4'
    />
  ),
  next: (
    <IconPlaceholder
      lucide='ChevronRightIcon'
      tabler='IconChevronRight'
      hugeicons='ArrowRight01Icon'
      phosphor='CaretRightIcon'
      remixicon='RiArrowRightSLine'
      className='size-4'
    />
  ),
  featured: (
    <IconPlaceholder
      lucide='StarIcon'
      tabler='IconStar'
      hugeicons='StarIcon'
      phosphor='StarIcon'
      remixicon='RiStarLine'
      className='size-3.5 fill-amber-500 text-amber-500'
    />
  )
}

const categories: CouponCategory[] = [
  {
    value: 'all',
    label: 'All Packages',
    icon: (
      <IconPlaceholder
        lucide='LayoutGridIcon'
        tabler='IconLayoutGrid'
        hugeicons='GridViewIcon'
        phosphor='SquaresFourIcon'
        remixicon='RiLayoutGridLine'
        className='size-4'
      />
    )
  },
  {
    value: 'beach',
    label: 'Beach',
    icon: (
      <IconPlaceholder
        lucide='SunIcon'
        tabler='IconSun'
        hugeicons='Sun03Icon'
        phosphor='SunIcon'
        remixicon='RiSunLine'
        className='size-4'
      />
    )
  },
  {
    value: 'adventure',
    label: 'Adventure',
    icon: (
      <IconPlaceholder
        lucide='NavigationIcon'
        tabler='IconNavigation'
        hugeicons='NavigationIcon'
        phosphor='NavigationArrowIcon'
        remixicon='RiNavigationLine'
        className='size-4'
      />
    )
  },
  {
    value: 'cultural',
    label: 'Cultural',
    icon: (
      <IconPlaceholder
        lucide='LandmarkIcon'
        tabler='IconBuildingBank'
        hugeicons='LandmarkIcon'
        phosphor='BankIcon'
        remixicon='RiBankLine'
        className='size-4'
      />
    )
  },
  {
    value: 'honeymoon',
    label: 'Honeymoon',
    icon: (
      <IconPlaceholder
        lucide='HeartIcon'
        tabler='IconHeart'
        hugeicons='FavouriteIcon'
        phosphor='HeartIcon'
        remixicon='RiHeartLine'
        className='size-4'
      />
    )
  },
  {
    value: 'wildlife',
    label: 'Wildlife',
    icon: (
      <IconPlaceholder
        lucide='LeafIcon'
        tabler='IconLeaf'
        hugeicons='Leaf01Icon'
        phosphor='LeafIcon'
        remixicon='RiLeafLine'
        className='size-4'
      />
    )
  }
]

const statuses: CouponStatus[] = [
  { value: 'all', label: 'All Statuses', dotClassName: '', className: '' },
  {
    value: 'active',
    label: 'Active',
    dotClassName: 'bg-green-600 dark:bg-green-400',
    className: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400'
  },
  {
    value: 'inactive',
    label: 'Inactive',
    dotClassName: 'bg-amber-600 dark:bg-amber-400',
    className: 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
  },
  {
    value: 'expired',
    label: 'Expired',
    dotClassName: 'bg-destructive',
    className: 'bg-destructive/10 text-destructive'
  }
]

const discountTypes: CouponOption[] = [
  { value: 'all', label: 'All Types' },
  { value: 'percentage', label: 'Percentage' },
  { value: 'fixed', label: 'Fixed' }
]

const sortOptions: CouponOption[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'discount', label: 'Highest Discount' },
  { value: 'ending-soon', label: 'Ending Soon' }
]

const pageSizes: CouponOption[] = [10, 20, 25, 30, 40, 50].map(size => ({ value: String(size), label: String(size) }))

const coupons: Coupon[] = [
  {
    id: 'coupon-001',
    code: 'SUMMER20',
    title: 'Beach Escape Sale',
    description: 'Seasonal discount on sun-soaked beach getaways.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/multi-view/image-3.png',
    category: 'beach',
    discountType: 'percentage',
    discountValue: 20,
    usageLimit: 500,
    usedCount: 342,
    validFrom: '2026-06-01',
    validUntil: '2026-09-30',
    createdAt: '2026-05-20',
    status: 'active',
    isActive: true,
    isFeatured: true
  },
  {
    id: 'coupon-002',
    code: 'MONSOON10',
    title: 'Coastal Monsoon Sale',
    description: 'Extra savings on beach resorts during monsoon season.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/multi-view/image-3.png',
    category: 'beach',
    discountType: 'percentage',
    discountValue: 10,
    usageLimit: 300,
    usedCount: 128,
    validFrom: '2026-07-01',
    validUntil: '2026-09-15',
    createdAt: '2026-06-15',
    status: 'expired',
    isActive: true,
    isFeatured: true
  },
  {
    id: 'coupon-003',
    code: 'FIRST15',
    title: 'Adventure Starter Bonus',
    description: 'Welcome discount for first-time adventure trekkers.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/multi-view/image-2.png',
    category: 'adventure',
    discountType: 'percentage',
    discountValue: 15,
    usageLimit: 1000,
    usedCount: 456,
    validFrom: '2026-01-01',
    validUntil: '2026-12-31',
    createdAt: '2025-12-20',
    status: 'active',
    isActive: true,
    isFeatured: true
  },
  {
    id: 'coupon-004',
    code: 'ANNI30',
    title: 'Honeymoon Anniversary Sale',
    description: 'Once-a-year anniversary discount on honeymoon getaways worldwide.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/multi-view/image-1.png',
    category: 'honeymoon',
    discountType: 'percentage',
    discountValue: 30,
    usageLimit: 400,
    usedCount: 200,
    validFrom: '2026-06-15',
    validUntil: '2026-12-31',
    createdAt: '2026-03-15',
    status: 'active',
    isActive: true,
    isFeatured: true
  },
  {
    id: 'coupon-005',
    code: 'SAFARI12',
    title: 'Safari Season Special',
    description: 'Discount on African safari tour packages.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/multi-view/image-3.png',
    category: 'wildlife',
    discountType: 'percentage',
    discountValue: 12,
    usageLimit: 150,
    usedCount: 89,
    validFrom: '2026-05-01',
    validUntil: '2026-08-31',
    createdAt: '2026-04-18',
    status: 'expired',
    isActive: true,
    isFeatured: false
  },
  {
    id: 'coupon-008',
    code: 'WINTER25',
    title: 'Winter Adventure Deal',
    description: 'Winter season discount on adventure expeditions — window has closed.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/multi-view/image-1.png',
    category: 'adventure',
    discountType: 'percentage',
    discountValue: 25,
    usageLimit: 300,
    usedCount: 178,
    validFrom: '2025-12-01',
    validUntil: '2026-02-28',
    createdAt: '2025-11-15',
    status: 'expired',
    isActive: true,
    isFeatured: false
  },
  {
    id: 'coupon-009',
    code: 'HONEYMOON100',
    title: 'Honeymoon Special',
    description: 'Flat discount for honeymoon package bookings.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/multi-view/image-2.png',
    category: 'honeymoon',
    discountType: 'fixed',
    discountValue: 100,
    usageLimit: 100,
    usedCount: 45,
    validFrom: '2026-06-01',
    validUntil: '2026-12-31',
    createdAt: '2026-05-25',
    status: 'active',
    isActive: true,
    isFeatured: false
  },
  {
    id: 'coupon-010',
    code: 'FLASH5',
    title: 'Cultural Flash Sale',
    description: 'One-week flash sale on cultural heritage tours — already ended.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/multi-view/image-2.png',
    category: 'cultural',
    discountType: 'percentage',
    discountValue: 5,
    usageLimit: 5000,
    usedCount: 4890,
    validFrom: '2026-07-20',
    validUntil: '2026-07-27',
    createdAt: '2026-07-15',
    status: 'expired',
    isActive: true,
    isFeatured: false
  },
  {
    id: 'coupon-011',
    code: 'LOYALTY20',
    title: 'Wildlife Loyalty Rewards',
    description: 'Paused while the wildlife loyalty program is being redesigned.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/multi-view/image-3.png',
    category: 'wildlife',
    discountType: 'fixed',
    discountValue: 20,
    usageLimit: 600,
    usedCount: 12,
    validFrom: '2026-08-01',
    validUntil: '2026-11-30',
    createdAt: '2026-07-25',
    status: 'inactive',
    isActive: false,
    isFeatured: false
  },
  {
    id: 'coupon-012',
    code: 'STUDENT15',
    title: 'Cultural Explorer Discount',
    description: 'Discount for verified student travelers exploring cultural landmarks.',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/multi-view/image-1.png',
    category: 'cultural',
    discountType: 'percentage',
    discountValue: 15,
    usageLimit: 350,
    usedCount: 0,
    validFrom: '2026-09-01',
    validUntil: '2027-01-31',
    createdAt: '2026-08-01',
    status: 'active',
    isActive: true,
    isFeatured: false
  }
]

const MultiView03Page = () => (
  <MultiView03
    coupons={coupons}
    categories={categories}
    statuses={statuses}
    discountTypes={discountTypes}
    sortOptions={sortOptions}
    pageSizes={pageSizes}
    icons={icons}
    featuredLimit={4}
  />
)

export default MultiView03Page
