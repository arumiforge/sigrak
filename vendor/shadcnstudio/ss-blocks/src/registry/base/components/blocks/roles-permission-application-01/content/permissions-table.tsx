'use client'

// Type Imports
import type {
  AppRoleWithUsers,
  PermissionAction,
  PermissionResourceKey
} from '@/components/shadcn-studio/blocks/roles-permission-application-01/roles-permission-application-01'

// Component Imports
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Utils Imports
import { cn } from '@/lib/utils'

type PermissionsTableProps = {
  roles: AppRoleWithUsers[]
  resources: { key: PermissionResourceKey; label: string }[]
  onPermissionChange: (
    roleId: string,
    resource: PermissionResourceKey,
    action: PermissionAction,
    value: boolean
  ) => void
}

type IconComponent = React.ComponentType<{ className?: string }>

const DashboardIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='LayoutDashboardIcon'
    tabler='IconLayoutDashboard'
    hugeicons='DashboardSquare02Icon'
    phosphor='SquaresFourIcon'
    remixicon='RiDashboardLine'
    className={className}
  />
)

const InquiriesIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='MessageCircleQuestionIcon'
    tabler='IconMessageCircleQuestion'
    hugeicons='BubbleChatQuestionIcon'
    phosphor='ChatCircleDotsIcon'
    remixicon='RiChatSearchLine'
    className={className}
  />
)

const BookingsIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='CalendarCheckIcon'
    tabler='IconCalendarCheck'
    hugeicons='Appointment02Icon'
    phosphor='CalendarCheckIcon'
    remixicon='RiCalendarCheckLine'
    className={className}
  />
)

const CustomersIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='UsersIcon'
    tabler='IconUsers'
    hugeicons='UserMultiple03Icon'
    phosphor='UsersIcon'
    remixicon='RiGroupLine'
    className={className}
  />
)

const TourPackagesIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='PackageIcon'
    tabler='IconPackage'
    hugeicons='PackageIcon'
    phosphor='PackageIcon'
    remixicon='RiBox3Line'
    className={className}
  />
)

const CouponsPromotionsIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='TicketIcon'
    tabler='IconTicket'
    hugeicons='TicketIcon'
    phosphor='TicketIcon'
    remixicon='RiCoupon2Line'
    className={className}
  />
)

const PaymentsInvoicesIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='CreditCardIcon'
    tabler='IconCreditCard'
    hugeicons='CreditCardIcon'
    phosphor='CreditCardIcon'
    remixicon='RiBankCardLine'
    className={className}
  />
)

const DocumentsVisaIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='FileTextIcon'
    tabler='IconFileText'
    hugeicons='File02Icon'
    phosphor='FileTextIcon'
    remixicon='RiFileTextLine'
    className={className}
  />
)

const ReviewsRatingsIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='StarIcon'
    tabler='IconStar'
    hugeicons='StarIcon'
    phosphor='StarIcon'
    remixicon='RiStarLine'
    className={className}
  />
)

const RESOURCE_ICONS: Record<PermissionResourceKey, IconComponent> = {
  dashboard: DashboardIcon,
  inquiries: InquiriesIcon,
  bookings: BookingsIcon,
  customers: CustomersIcon,
  'tour-packages': TourPackagesIcon,
  'coupons-promotions': CouponsPromotionsIcon,
  'payments-invoices': PaymentsInvoicesIcon,
  'documents-visa': DocumentsVisaIcon,
  'reviews-ratings': ReviewsRatingsIcon
}

const ReadIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='EyeIcon'
    tabler='IconEye'
    hugeicons='ViewIcon'
    phosphor='EyeIcon'
    remixicon='RiEyeLine'
    className={className}
  />
)

const WriteIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='PencilLineIcon'
    tabler='IconPencil'
    hugeicons='PencilEdit02Icon'
    phosphor='PencilLineIcon'
    remixicon='RiPencilLine'
    className={className}
  />
)

const CreateIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='PlusIcon'
    tabler='IconPlus'
    hugeicons='PlusSignIcon'
    phosphor='PlusIcon'
    remixicon='RiAddLine'
    className={className}
  />
)

const DeleteIcon: IconComponent = ({ className }) => (
  <IconPlaceholder
    lucide='Trash2Icon'
    tabler='IconTrash'
    hugeicons='Delete02Icon'
    phosphor='TrashIcon'
    remixicon='RiDeleteBinLine'
    className={className}
  />
)

const ACTIONS: { key: PermissionAction; Icon: IconComponent; label: string }[] = [
  { key: 'read', Icon: ReadIcon, label: 'Read' },
  { key: 'write', Icon: WriteIcon, label: 'Write' },
  { key: 'create', Icon: CreateIcon, label: 'Create' },
  { key: 'delete', Icon: DeleteIcon, label: 'Delete' }
]

type PermissionChipProps = {
  Icon: IconComponent
  label: string
  allowed: boolean
  onChange: (value: boolean) => void
}

const PermissionChip = ({ Icon, label, allowed, onChange }: PermissionChipProps) => {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type='button'
            onClick={() => onChange(!allowed)}
            aria-label={`Toggle ${label}`}
            variant={allowed ? 'default' : 'outline'}
            size='icon-sm'
            className={cn(
              'text-muted-foreground hover:text-foreground',
              allowed && 'bg-primary/10 text-primary hover:bg-primary/20'
            )}
          />
        }
      >
        <Icon className='size-3' />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

const PermissionsTable = ({ roles, resources, onPermissionChange }: PermissionsTableProps) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className='p-4 font-semibold'>Resource</TableHead>
          {roles.map(role => (
            <TableHead key={role.id} className='p-4'>
              <span className='block font-semibold'>{role.name}</span>
              <span className='text-muted-foreground block text-xs font-normal'>
                {role.users.length} {role.users.length === 1 ? 'user' : 'users'}
              </span>
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {resources.map(resource => {
          const ResourceIcon = RESOURCE_ICONS[resource.key]

          return (
            <TableRow key={resource.key}>
              <TableCell className='p-4 font-medium'>
                <div className='flex items-center gap-2'>
                  <ResourceIcon className='text-muted-foreground size-4' />
                  {resource.label}
                </div>
              </TableCell>
              {roles.map(role => {
                const perm = role.permissions.find(p => p.resource === resource.key)

                return (
                  <TableCell key={role.id} className='px-4'>
                    <div className='flex gap-1'>
                      {ACTIONS.map(({ key, Icon, label }) => (
                        <PermissionChip
                          key={key}
                          Icon={Icon}
                          label={label}
                          allowed={perm?.[key] ?? false}
                          onChange={val => onPermissionChange(role.id, resource.key, key, val)}
                        />
                      ))}
                    </div>
                  </TableCell>
                )
              })}
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

export default PermissionsTable
