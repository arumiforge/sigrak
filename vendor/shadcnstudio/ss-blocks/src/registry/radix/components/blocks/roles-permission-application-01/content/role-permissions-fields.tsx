'use client'

// React Imports
import { useMemo } from 'react'

// Third-party Imports
import { useFieldArray } from 'react-hook-form'
import type { Control, UseFormWatch } from 'react-hook-form'

// Type Imports
import type {
  PermissionAction,
  PermissionResourceKey
} from '@/components/shadcn-studio/blocks/roles-permission-application-01/roles-permission-application-01'
import {
  PERMISSION_ACTIONS,
  PERMISSION_RESOURCES
} from '@/components/shadcn-studio/blocks/roles-permission-application-01/roles-permission-application-01'
import type { RoleFormValues } from '@/components/shadcn-studio/blocks/roles-permission-application-01/content/role-form-dialog'

// Component Imports
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type RolePermissionsFieldsProps = {
  control: Control<RoleFormValues>
  watch: UseFormWatch<RoleFormValues>
}

const RolePermissionsFields = ({ control, watch }: RolePermissionsFieldsProps) => {
  const RESOURCE_LABELS = useMemo(
    () =>
      Object.fromEntries(PERMISSION_RESOURCES.map(resource => [resource.key, resource.label])) as Record<
        PermissionResourceKey,
        string
      >,
    []
  )

  const { fields, update, replace } = useFieldArray({ control, name: 'permissions' })
  const currentPermissions = watch('permissions') ?? []

  const allGlobalSelected =
    currentPermissions.length > 0 && currentPermissions.every(perm => PERMISSION_ACTIONS.every(action => perm[action]))

  const someGlobalSelected =
    currentPermissions.some(perm => PERMISSION_ACTIONS.some(action => perm[action])) && !allGlobalSelected

  const handleGlobalSelectAll = (checked: boolean) => {
    replace(
      currentPermissions.map(perm => ({ ...perm, read: checked, write: checked, create: checked, delete: checked }))
    )
  }

  const handleRowSelectAll = (index: number, checked: boolean) => {
    const perm = currentPermissions[index]

    if (!perm) return
    update(index, { ...perm, read: checked, write: checked, create: checked, delete: checked })
  }

  const handlePermissionChange = (index: number, action: PermissionAction, checked: boolean) => {
    const perm = currentPermissions[index]

    if (!perm) return
    update(index, { ...perm, [action]: checked })
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className='w-48 p-3'>Resource</TableHead>
          <TableHead className='p-3!'>
            <Checkbox
              checked={allGlobalSelected ? true : someGlobalSelected ? 'indeterminate' : false}
              onCheckedChange={value => handleGlobalSelectAll(value === true)}
              aria-label='Select all permissions'
              className='mx-auto'
            />
          </TableHead>
          {PERMISSION_ACTIONS.map(action => (
            <TableHead key={action} className='p-3 text-center capitalize'>
              {action}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {fields.map((field, index) => {
          const perm = currentPermissions[index]

          if (!perm) return null

          const allForRow = PERMISSION_ACTIONS.every(action => perm[action])
          const someForRow = PERMISSION_ACTIONS.some(action => perm[action]) && !allForRow

          return (
            <TableRow key={field.id}>
              <TableCell className='p-3 font-medium'>{RESOURCE_LABELS[perm.resource]}</TableCell>
              <TableCell className='p-3!'>
                <Checkbox
                  checked={allForRow ? true : someForRow ? 'indeterminate' : false}
                  onCheckedChange={value => handleRowSelectAll(index, value === true)}
                  aria-label={`Select all for ${RESOURCE_LABELS[perm.resource]}`}
                  className='mx-auto'
                />
              </TableCell>
              {PERMISSION_ACTIONS.map(action => (
                <TableCell key={action} className='p-3'>
                  <Checkbox
                    checked={perm[action]}
                    onCheckedChange={value => handlePermissionChange(index, action, value === true)}
                    aria-label={`${RESOURCE_LABELS[perm.resource]} ${action}`}
                    className='mx-auto'
                  />
                </TableCell>
              ))}
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

export default RolePermissionsFields
