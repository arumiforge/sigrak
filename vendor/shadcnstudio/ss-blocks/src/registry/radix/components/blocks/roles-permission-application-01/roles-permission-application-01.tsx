'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { Card, CardContent } from '@/components/ui/card'
import PermissionsTable from '@/components/shadcn-studio/blocks/roles-permission-application-01/content/permissions-table'
import RolesGrid from '@/components/shadcn-studio/blocks/roles-permission-application-01/content/roles-grid'

export type PermissionAction = 'read' | 'write' | 'create' | 'delete'

export const PERMISSION_ACTIONS: PermissionAction[] = ['read', 'write', 'create', 'delete']

export type PermissionResourceKey =
  | 'dashboard'
  | 'inquiries'
  | 'bookings'
  | 'customers'
  | 'tour-packages'
  | 'coupons-promotions'
  | 'payments-invoices'
  | 'documents-visa'
  | 'reviews-ratings'

export const PERMISSION_RESOURCES: { key: PermissionResourceKey; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'inquiries', label: 'Inquiries' },
  { key: 'bookings', label: 'Bookings' },
  { key: 'customers', label: 'Customers' },
  { key: 'tour-packages', label: 'Tour Packages' },
  { key: 'coupons-promotions', label: 'Coupons & Promotions' },
  { key: 'payments-invoices', label: 'Payments & Invoices' },
  { key: 'documents-visa', label: 'Documents & Visa' },
  { key: 'reviews-ratings', label: 'Reviews & Ratings' }
]

export type ResourcePermissions = {
  resource: PermissionResourceKey
  read: boolean
  write: boolean
  create: boolean
  delete: boolean
}

export type AppRole = {
  id: string
  name: string
  permissions: ResourcePermissions[]
}

export type RoleUser = {
  id: string
  name: string
}

export type AppRoleWithUsers = AppRole & {
  users: RoleUser[]
}

type RolesPermissionApplication01Props = {
  roles: AppRoleWithUsers[]
}

const RolesPermissionApplication01 = ({ roles: initialRoles }: RolesPermissionApplication01Props) => {
  const [roles, setRoles] = useState(initialRoles)

  const handlePermissionChange = (
    roleId: string,
    resource: PermissionResourceKey,
    action: PermissionAction,
    value: boolean
  ) => {
    setRoles(prev =>
      prev.map(role =>
        role.id === roleId
          ? {
              ...role,
              permissions: role.permissions.map(perm =>
                perm.resource === resource ? { ...perm, [action]: value } : perm
              )
            }
          : role
      )
    )
  }

  return (
    <section className='p-3 2xl:py-16'>
      <div className='mx-auto max-w-7xl 2xl:px-6'>
        <div className='flex flex-col space-y-6'>
          <div>
            <h1 className='text-2xl font-semibold'>Roles & Permissions</h1>
            <p className='text-muted-foreground text-sm'>
              Control what each team role can see and do across bookings, packages, finances and support.
            </p>
          </div>

          <RolesGrid roles={roles} />

          <Card className='min-w-0 shrink-0 gap-0 p-0'>
            <CardContent className='max -h-[60vh] overflow-y-auto p-0'>
              <PermissionsTable
                roles={roles}
                resources={PERMISSION_RESOURCES}
                onPermissionChange={handlePermissionChange}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

export default RolesPermissionApplication01
