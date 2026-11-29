// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

// Util Imports
import { cn } from '@/lib/utils'

type SectionProps = {
  title: string
  description: string
  icon?: ReactNode
  action?: ReactNode
  children: ReactNode
}

type PanelProps = {
  title: string
  description?: string
  badge?: ReactNode
  action?: ReactNode
  children?: ReactNode
}

type RowProps = {
  label: string
  tip?: string
  children: ReactNode
}

export const HintTip = ({ text }: { text: string }) => (
  <Tooltip>
    <TooltipTrigger
      type='button'
      aria-label={text}
      className='text-muted-foreground hover:text-foreground focus-visible:outline-ring inline-flex shrink-0 rounded-full focus-visible:outline-2'
    >
      <InfoGlyph className='size-3.5' />
    </TooltipTrigger>
    <TooltipContent className='max-w-56'>{text}</TooltipContent>
  </Tooltip>
)

export const FormSection = ({ title, description, icon, action, children }: SectionProps) => (
  <Card className='bg-muted/50 gap-0 py-0'>
    <CardHeader className='gap-0! px-4 py-3!'>
      <div className='flex items-center gap-2.5'>
        {icon && (
          <span className='bg-background text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-md border'>
            {icon}
          </span>
        )}
        <div className='space-y-0.5'>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
      </div>
      {action && <CardAction className='flex items-center gap-2 self-center'>{action}</CardAction>}
    </CardHeader>
    <CardContent className='gap-0! space-y-3 px-3 pb-3'>{children}</CardContent>
  </Card>
)

export const DetailPanel = ({ title, description, badge, action, children }: PanelProps) => (
  <Card className='gap-0 py-0 shadow-none'>
    <CardHeader className={cn('gap-0! px-4 py-3! max-sm:grid-cols-1!', children && 'border-b')}>
      <div className='space-y-0.5'>
        <CardTitle className='text-sm'>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </div>
      {(badge || action) && (
        <CardAction className='flex flex-wrap items-center gap-1.5 self-center max-sm:col-start-1 max-sm:row-span-1 max-sm:row-start-auto max-sm:mt-2 max-sm:justify-self-start'>
          {badge}
          {action}
        </CardAction>
      )}
    </CardHeader>
    {children && <CardContent className='gap-0! divide-y p-0'>{children}</CardContent>}
  </Card>
)

export const DetailRow = ({ label, tip, children }: RowProps) => (
  <div className='grid items-start gap-0.5 px-4 py-3 text-sm sm:grid-cols-2 sm:gap-6'>
    <div className='text-muted-foreground flex items-center gap-1.5'>
      {label}
      {tip && <HintTip text={tip} />}
    </div>
    <div className='min-w-0 leading-5'>{children}</div>
  </div>
)
type IconProps = { className?: string }

export const PencilGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='PencilIcon'
    tabler='IconPencil'
    hugeicons='Edit03Icon'
    phosphor='PencilIcon'
    remixicon='RiPencilLine'
    className={className}
  />
)

export const PlusGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='PlusIcon'
    tabler='IconPlus'
    hugeicons='PlusSignIcon'
    phosphor='PlusIcon'
    remixicon='RiAddLine'
    className={className}
  />
)

export const StarGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='StarIcon'
    tabler='IconStar'
    hugeicons='StarIcon'
    phosphor='StarIcon'
    remixicon='RiStarLine'
    className={className}
  />
)

export const TagGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='TagIcon'
    tabler='IconTag'
    hugeicons='Tag01Icon'
    phosphor='TagIcon'
    remixicon='RiPriceTag3Line'
    className={className}
  />
)

export const CheckCircleGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='CircleCheckIcon'
    tabler='IconCircleCheck'
    hugeicons='CheckmarkCircle02Icon'
    phosphor='CheckCircleIcon'
    remixicon='RiCheckboxCircleLine'
    className={className}
  />
)

export const TruckGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='TruckIcon'
    tabler='IconTruck'
    hugeicons='TruckIcon'
    phosphor='TruckIcon'
    remixicon='RiTruckLine'
    className={className}
  />
)

export const ClockGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='ClockIcon'
    tabler='IconClock'
    hugeicons='Clock01Icon'
    phosphor='ClockIcon'
    remixicon='RiTimeLine'
    className={className}
  />
)

export const ReturnGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='Undo2Icon'
    tabler='IconArrowBackUp'
    hugeicons='Undo03Icon'
    phosphor='ArrowUUpLeftIcon'
    remixicon='RiArrowGoBackLine'
    className={className}
  />
)

export const StoreGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='StoreIcon'
    tabler='IconBuildingStore'
    hugeicons='Store01Icon'
    phosphor='StorefrontIcon'
    remixicon='RiStore2Line'
    className={className}
  />
)

export const GlobeGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='GlobeIcon'
    tabler='IconWorld'
    hugeicons='Globe02Icon'
    phosphor='GlobeIcon'
    remixicon='RiGlobalLine'
    className={className}
  />
)

export const PackageGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='PackageIcon'
    tabler='IconPackage'
    hugeicons='PackageIcon'
    phosphor='PackageIcon'
    remixicon='RiBox3Line'
    className={className}
  />
)

export const ResetGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='RotateCcwIcon'
    tabler='IconRotate2'
    hugeicons='RefreshIcon'
    phosphor='ArrowCounterClockwiseIcon'
    remixicon='RiResetLeftLine'
    className={className}
  />
)

export const SlidersGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='SlidersHorizontalIcon'
    tabler='IconAdjustmentsHorizontal'
    hugeicons='SlidersHorizontalIcon'
    phosphor='SlidersHorizontalIcon'
    remixicon='RiEqualizerLine'
    className={className}
  />
)

export const InfoGlyph = ({ className = 'size-4' }: IconProps) => (
  <IconPlaceholder
    lucide='InfoIcon'
    tabler='IconInfoCircle'
    hugeicons='InformationCircleIcon'
    phosphor='InfoIcon'
    remixicon='RiInformationLine'
    className={className}
  />
)
