'use client'

// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

type Role = {
  id: string
  name: string
  users: number
  permissions: {
    read: number
    write: number
    create: number
    delete: number
    total: number
  }
}

type StatisticsRolesPermissionsProps = {
  roles: Role[]
  icons: {
    more: ReactNode
    edit: ReactNode
    delete: ReactNode
    plus: ReactNode
  }
}

const PERMISSION_LABELS = ['Read', 'Write', 'Create', 'Delete'] as const

const StatisticsRolesPermissions = ({ roles, icons }: StatisticsRolesPermissionsProps) => {
  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
      {roles.map(role => (
        <Card key={role.id}>
          <CardContent className='flex flex-col gap-3'>
            {/* Role Header */}
            <div className='flex justify-between gap-2'>
              <div className='min-w-0'>
                <h4 className='text-base leading-tight font-medium'>{role.name}</h4>

                <p className='text-muted-foreground mt-0.5 text-xs'>{role.users} users</p>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant='ghost'
                      size='icon'
                      className='size-8 shrink-0'
                      aria-label={`More options for ${role.name}`}
                    >
                      {icons.more}
                    </Button>
                  }
                />

                <DropdownMenuContent align='end'>
                  <DropdownMenuItem className='gap-2'>
                    {icons.edit}
                    <span>Edit Role</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem variant='destructive' className='gap-2'>
                    {icons.delete}
                    <span>Delete Role</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Permissions */}
            <div className='bg-muted/50 flex items-center justify-between rounded-md px-3 py-2'>
              {PERMISSION_LABELS.map(permission => {
                const value = role.permissions[permission.toLowerCase() as keyof Omit<Role['permissions'], 'total'>]

                return (
                  <div key={permission} className='flex flex-col items-center gap-0.5'>
                    <span className='text-foreground text-sm font-semibold'>{value}</span>

                    <span className='text-muted-foreground text-xs'>{permission}</span>
                  </div>
                )
              })}

              <div className='bg-border h-6 w-px' />

              <div className='flex flex-col items-center gap-0.5'>
                <span className='text-foreground text-sm font-semibold'>{role.permissions.total}</span>

                <span className='text-muted-foreground text-xs'>Total</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Add New Role */}
      <Card className='items-center justify-center'>
        <CardContent className='flex flex-col items-center justify-center gap-4'>
          <div className='text-center'>
            <p className='text-lg font-medium'>Add New Role</p>

            <p className='text-muted-foreground mt-1 text-sm'>Add a role, if it does not exist.</p>
          </div>

          <Button variant='outline'>
            {icons.plus}
            Add New Role
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default StatisticsRolesPermissions
