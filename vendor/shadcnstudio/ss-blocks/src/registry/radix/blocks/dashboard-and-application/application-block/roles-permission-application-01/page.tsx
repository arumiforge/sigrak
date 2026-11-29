// Component Imports
import RolesPermissionApplication01 from '@/components/shadcn-studio/blocks/roles-permission-application-01/roles-permission-application-01'

// Type Imports
import type {
  AppRoleWithUsers,
  PermissionResourceKey,
  ResourcePermissions
} from '@/components/shadcn-studio/blocks/roles-permission-application-01/roles-permission-application-01'

const RESOURCE_KEYS: PermissionResourceKey[] = [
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

const perm = (
  resource: PermissionResourceKey,
  read: boolean,
  write: boolean,
  create: boolean,
  del: boolean
): ResourcePermissions => ({ resource, read, write, create, delete: del })

const roles: AppRoleWithUsers[] = [
  {
    id: 'role-001',
    name: 'Admin',
    users: [
      { id: 'user-1', name: 'Olivia Bennett' },
      { id: 'user-2', name: 'Marcus Reed' }
    ],
    permissions: RESOURCE_KEYS.map(key => perm(key, true, true, true, true))
  },
  {
    id: 'role-002',
    name: 'Manager',
    users: [
      { id: 'user-3', name: 'Priya Sharma' },
      { id: 'user-4', name: 'Daniel Cho' },
      { id: 'user-5', name: 'Grace Fallon' }
    ],
    permissions: RESOURCE_KEYS.map(key => {
      switch (key) {
        case 'dashboard':
          return perm(key, true, false, false, false)
        case 'inquiries':
          return perm(key, true, true, true, false)
        case 'bookings':
          return perm(key, true, true, true, true)
        case 'customers':
          return perm(key, true, true, true, false)
        case 'tour-packages':
          return perm(key, true, true, true, false)
        case 'coupons-promotions':
          return perm(key, true, true, false, false)
        case 'payments-invoices':
          return perm(key, true, false, false, false)
        case 'documents-visa':
          return perm(key, true, true, false, false)
        case 'reviews-ratings':
          return perm(key, true, true, false, false)
      }
    })
  },
  {
    id: 'role-003',
    name: 'Agent',
    users: [
      { id: 'user-6', name: 'Leo Martins' },
      { id: 'user-7', name: 'Hannah Wu' },
      { id: 'user-8', name: 'Samuel Osei' },
      { id: 'user-9', name: 'Ines Alvarez' }
    ],
    permissions: RESOURCE_KEYS.map(key => {
      switch (key) {
        case 'dashboard':
          return perm(key, true, false, false, false)
        case 'inquiries':
          return perm(key, true, true, true, false)
        case 'bookings':
          return perm(key, true, true, true, false)
        case 'customers':
          return perm(key, true, true, false, false)
        case 'tour-packages':
          return perm(key, true, false, false, false)
        case 'coupons-promotions':
          return perm(key, true, false, false, false)
        case 'payments-invoices':
          return perm(key, true, false, false, false)
        case 'documents-visa':
          return perm(key, true, true, false, false)
        case 'reviews-ratings':
          return perm(key, true, false, false, false)
      }
    })
  },
  {
    id: 'role-004',
    name: 'Support',
    users: [
      { id: 'user-10', name: 'Noah Fischer' },
      { id: 'user-11', name: 'Ava Thompson' },
      { id: 'user-12', name: 'Kenji Tanaka' }
    ],
    permissions: RESOURCE_KEYS.map(key => {
      switch (key) {
        case 'dashboard':
          return perm(key, true, false, false, false)
        case 'inquiries':
          return perm(key, true, true, false, false)
        case 'bookings':
          return perm(key, true, false, false, false)
        case 'customers':
          return perm(key, true, true, false, false)
        case 'tour-packages':
          return perm(key, true, false, false, false)
        case 'coupons-promotions':
          return perm(key, false, false, false, false)
        case 'payments-invoices':
          return perm(key, true, false, false, false)
        case 'documents-visa':
          return perm(key, true, true, false, false)
        case 'reviews-ratings':
          return perm(key, true, true, false, false)
      }
    })
  },
  {
    id: 'role-005',
    name: 'Finance',
    users: [
      { id: 'user-13', name: 'Isabelle Moreau' },
      { id: 'user-14', name: 'Tobias Klein' }
    ],
    permissions: RESOURCE_KEYS.map(key => {
      switch (key) {
        case 'dashboard':
          return perm(key, true, false, false, false)
        case 'inquiries':
          return perm(key, false, false, false, false)
        case 'bookings':
          return perm(key, true, false, false, false)
        case 'customers':
          return perm(key, true, false, false, false)
        case 'tour-packages':
          return perm(key, false, false, false, false)
        case 'coupons-promotions':
          return perm(key, true, true, false, false)
        case 'payments-invoices':
          return perm(key, true, true, true, true)
        case 'documents-visa':
          return perm(key, false, false, false, false)
        case 'reviews-ratings':
          return perm(key, false, false, false, false)
      }
    })
  }
]

const RolesPermissionApplication01Page = () => {
  return <RolesPermissionApplication01 roles={roles} />
}

export default RolesPermissionApplication01Page
