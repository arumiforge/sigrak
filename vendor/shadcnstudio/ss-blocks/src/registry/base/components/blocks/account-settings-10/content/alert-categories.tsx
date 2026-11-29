'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import type {
  Channel,
  Channels
} from '@/components/shadcn-studio/blocks/account-settings-10/content/notification-channels'

type AlertPriority = 'high' | 'medium' | 'low'
type AlertTeam = 'dispatch' | 'warehouse' | 'fleet' | 'compliance'

type AlertCategory = {
  id: string
  label: string
  description: string
  icon: ReactNode
  inApp: boolean
  email: boolean
  sms: boolean
  priority: AlertPriority
  team: AlertTeam
}

const PRIORITY_OPTIONS: { value: AlertPriority; label: string }[] = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' }
]

const TEAM_OPTIONS: { value: AlertTeam; label: string }[] = [
  { value: 'dispatch', label: 'Dispatch' },
  { value: 'warehouse', label: 'Warehouse' },
  { value: 'fleet', label: 'Fleet' },
  { value: 'compliance', label: 'Compliance' }
]

const CHANNEL_COLUMNS: { key: Channel; label: string }[] = [
  { key: 'inApp', label: 'In-App' },
  { key: 'email', label: 'Email' },
  { key: 'sms', label: 'SMS' }
]

const initialCategories: AlertCategory[] = [
  {
    id: 'shipment-delays',
    label: 'Shipment Delays',
    description: 'A shipment falls behind its promised delivery window.',
    icon: (
      <IconPlaceholder
        lucide='TruckIcon'
        tabler='IconTruck'
        hugeicons='TruckIcon'
        phosphor='TruckIcon'
        remixicon='RiTruckLine'
        className='text-muted-foreground size-4.5'
      />
    ),
    inApp: true,
    email: true,
    sms: true,
    priority: 'high',
    team: 'dispatch'
  },
  {
    id: 'failed-deliveries',
    label: 'Failed Deliveries',
    description: 'A delivery attempt fails or a shipment is returned.',
    icon: (
      <IconPlaceholder
        lucide='PackageIcon'
        tabler='IconPackage'
        hugeicons='PackageIcon'
        phosphor='PackageIcon'
        remixicon='RiBox3Line'
        className='text-muted-foreground size-4.5'
      />
    ),
    inApp: true,
    email: true,
    sms: true,
    priority: 'high',
    team: 'dispatch'
  },
  {
    id: 'low-stock-alerts',
    label: 'Low Stock Alerts',
    description: 'On-hand quantity drops below a product reorder point.',
    icon: (
      <IconPlaceholder
        lucide='PackageOpenIcon'
        tabler='IconPackage'
        hugeicons='PackageOpenIcon'
        phosphor='PackageIcon'
        remixicon='RiBox3Line'
        className='text-muted-foreground size-4.5'
      />
    ),
    inApp: true,
    email: true,
    sms: false,
    priority: 'medium',
    team: 'warehouse'
  },
  {
    id: 'purchase-order-receipts',
    label: 'Purchase Order Receipts',
    description: 'A purchase order is partially or fully received.',
    icon: (
      <IconPlaceholder
        lucide='ClipboardCheckIcon'
        tabler='IconClipboardCheck'
        hugeicons='TaskDone01Icon'
        phosphor='ClipboardTextIcon'
        remixicon='RiSurveyLine'
        className='text-muted-foreground size-4.5'
      />
    ),
    inApp: true,
    email: true,
    sms: false,
    priority: 'medium',
    team: 'warehouse'
  },
  {
    id: 'transfer-completed',
    label: 'Transfer Completed',
    description: 'A stock transfer is received at its destination warehouse.',
    icon: (
      <IconPlaceholder
        lucide='ArrowLeftRightIcon'
        tabler='IconArrowsLeftRight'
        hugeicons='ArrowLeftRightIcon'
        phosphor='ArrowsLeftRight'
        remixicon='RiArrowLeftRightLine'
        className='text-muted-foreground size-4.5'
      />
    ),
    inApp: true,
    email: false,
    sms: false,
    priority: 'low',
    team: 'warehouse'
  },
  {
    id: 'route-delays',
    label: 'Route Delays',
    description: 'A dispatched route slips behind its planned schedule.',
    icon: (
      <IconPlaceholder
        lucide='MapPinIcon'
        tabler='IconMapPin'
        hugeicons='Location01Icon'
        phosphor='MapPinIcon'
        remixicon='RiMapPinLine'
        className='text-muted-foreground size-4.5'
      />
    ),
    inApp: true,
    email: true,
    sms: true,
    priority: 'high',
    team: 'dispatch'
  },
  {
    id: 'vehicle-maintenance-due',
    label: 'Vehicle Maintenance Due',
    description: 'A vehicle reaches its next service date or mileage.',
    icon: (
      <IconPlaceholder
        lucide='WrenchIcon'
        tabler='IconTool'
        hugeicons='Wrench01Icon'
        phosphor='WrenchIcon'
        remixicon='RiWrenchLine'
        className='text-muted-foreground size-4.5'
      />
    ),
    inApp: true,
    email: true,
    sms: false,
    priority: 'medium',
    team: 'fleet'
  },
  {
    id: 'driver-license-expiry',
    label: 'Driver License Expiry',
    description: 'A driver licence or medical certificate is close to expiring.',
    icon: (
      <IconPlaceholder
        lucide='BadgeCheckIcon'
        tabler='IconRosetteDiscountCheck'
        hugeicons='CheckmarkBadge02Icon'
        phosphor='SealCheckIcon'
        remixicon='RiVerifiedBadgeLine'
        className='text-muted-foreground size-4.5'
      />
    ),
    inApp: true,
    email: true,
    sms: true,
    priority: 'high',
    team: 'compliance'
  },
  {
    id: 'warehouse-capacity-warning',
    label: 'Warehouse Capacity Warning',
    description: 'A warehouse crosses its utilisation threshold.',
    icon: (
      <IconPlaceholder
        lucide='BuildingIcon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingIcon'
        remixicon='RiBuilding4Line'
        className='text-muted-foreground size-4.5'
      />
    ),
    inApp: true,
    email: true,
    sms: false,
    priority: 'medium',
    team: 'warehouse'
  }
]

type AlertCategoriesProps = {
  channels: Channels
}

const AlertCategories = ({ channels }: AlertCategoriesProps) => {
  const [categories, setCategories] = useState(initialCategories)

  const updateCategory = (id: string, patch: Partial<AlertCategory>) =>
    setCategories(prev => prev.map(category => (category.id === id ? { ...category, ...patch } : category)))

  return (
    <Card className='gap-0 py-0 shadow-none'>
      <CardHeader className='px-6 py-5'>
        <div className='flex items-start gap-3'>
          <span className='bg-muted flex size-9 shrink-0 items-center justify-center rounded-lg'>
            <IconPlaceholder
              lucide='BellRingIcon'
              tabler='IconBellRinging'
              hugeicons='BellDotIcon'
              phosphor='BellRingingIcon'
              remixicon='RiNotification2Line'
              className='size-4.5'
            />
          </span>
          <div className='min-w-0'>
            <CardTitle className='text-base font-semibold'>Alert Categories</CardTitle>
            <p className='text-muted-foreground text-sm'>
              Choose how each type of alert reaches you and how urgent it is.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className='overflow-x-auto border-t p-0'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='min-w-72'>Alert Category</TableHead>
              {CHANNEL_COLUMNS.map(column => (
                <TableHead key={column.key} className='text-center'>
                  {column.label}
                </TableHead>
              ))}
              <TableHead className='w-32'>Priority</TableHead>
              <TableHead className='w-36'>Notify Team</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map(category => (
              <TableRow key={category.id}>
                <TableCell>
                  <div className='flex items-center gap-3'>
                    <span className='bg-card flex size-9 shrink-0 items-center justify-center rounded-lg border'>
                      {category.icon}
                    </span>
                    <div className='min-w-0'>
                      <p className='font-medium'>{category.label}</p>
                      <p className='text-muted-foreground text-xs'>{category.description}</p>
                    </div>
                  </div>
                </TableCell>

                {CHANNEL_COLUMNS.map(column => (
                  <TableCell key={column.key}>
                    <div className='flex justify-center'>
                      <Switch
                        checked={category[column.key]}
                        disabled={!channels[column.key]}
                        onCheckedChange={value => updateCategory(category.id, { [column.key]: value })}
                        aria-label={`${column.label} notifications for ${category.label}`}
                      />
                    </div>
                  </TableCell>
                ))}

                <TableCell>
                  <Select
                    items={PRIORITY_OPTIONS}
                    value={category.priority}
                    onValueChange={value => value && updateCategory(category.id, { priority: value as AlertPriority })}
                  >
                    <SelectTrigger className='w-32' aria-label={`Priority for ${category.label}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {PRIORITY_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </TableCell>

                <TableCell>
                  <Select
                    items={TEAM_OPTIONS}
                    value={category.team}
                    onValueChange={value => value && updateCategory(category.id, { team: value as AlertTeam })}
                  >
                    <SelectTrigger className='w-36' aria-label={`Notify team for ${category.label}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {TEAM_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

export default AlertCategories
