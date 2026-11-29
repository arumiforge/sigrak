'use client'

// React Imports
import { useEffect } from 'react'

// Third-party Imports
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

// Type Imports
import type {
  AppRole,
  PermissionResourceKey,
  ResourcePermissions
} from '@/components/shadcn-studio/blocks/roles-permission-application-01/roles-permission-application-01'

// Component Imports
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import RolePermissionsFields from '@/components/shadcn-studio/blocks/roles-permission-application-01/content/role-permissions-fields'

const RESOURCE_KEYS: [PermissionResourceKey, ...PermissionResourceKey[]] = [
  'dashboard',
  'inquiries',
  'bookings',
  'customers',
  'tour-packages',
  'coupons-promotions',
  'payments-invoices',
  'documents-visa',
  'reviews-ratings'
]

const resourcePermissionsSchema = z.object({
  resource: z.enum(RESOURCE_KEYS),
  read: z.boolean(),
  write: z.boolean(),
  create: z.boolean(),
  delete: z.boolean()
})

const roleFormSchema = z.object({
  name: z.string().min(2, 'Role name must be at least 2 characters'),
  permissions: z.array(resourcePermissionsSchema)
})

export type RoleFormValues = z.infer<typeof roleFormSchema>

const buildDefaultPermissions = (): ResourcePermissions[] =>
  RESOURCE_KEYS.map(key => ({ resource: key, read: false, write: false, create: false, delete: false }))

const DEFAULT_VALUES: RoleFormValues = {
  name: '',
  permissions: buildDefaultPermissions()
}

const buildDefaultValues = (role: AppRole): RoleFormValues => ({
  name: role.name,
  permissions: role.permissions
})

type RoleFormDialogProps = {
  role?: AppRole
  open: boolean
  onOpenChange: (open: boolean) => void
}

const RoleFormDialog = ({ role, open, onOpenChange }: RoleFormDialogProps) => {
  const isEditing = !!role

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: role ? buildDefaultValues(role) : DEFAULT_VALUES
  })

  useEffect(() => {
    if (open) reset(role ? buildDefaultValues(role) : DEFAULT_VALUES)
  }, [open, role, reset])

  const onSubmit = () => {
    toast.success(isEditing ? 'Role updated' : 'Role created')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Role' : 'Add New Role'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the role name and its resource permissions.'
              : 'Create a new role and configure its permissions.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className='flex min-w-0 flex-col gap-6'>
          <Controller
            control={control}
            name='name'
            render={({ field }) => (
              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor='name'>Role Name</FieldLabel>
                <Input id='name' placeholder='e.g. Finance Manager' {...field} />
                <FieldError errors={[errors.name]} />
              </Field>
            )}
          />

          <div className='flex flex-col gap-3'>
            <p className='text-sm font-medium'>Role Permissions</p>
            <div className='overflow-x-auto rounded-lg border'>
              <RolePermissionsFields control={control} watch={watch} />
            </div>
          </div>

          <DialogFooter>
            <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type='submit' disabled={isSubmitting}>
              {isEditing ? 'Save Changes' : 'Create Role'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default RoleFormDialog
