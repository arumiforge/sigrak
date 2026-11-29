'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import EditUserSheet from '@/components/shadcn-studio/blocks/user-view-application-01/content/edit-user-sheet'
import UserViewLeftPanel from '@/components/shadcn-studio/blocks/user-view-application-01/content/user-view-left-panel'
import UserViewTabs from '@/components/shadcn-studio/blocks/user-view-application-01/content/user-view-tabs'

export type UserRole = 'Admin' | 'Editor' | 'Subscriber' | 'Maintainer' | 'Guest'
export type UserPlan = 'Basic' | 'Team' | 'Enterprise'
export type UserStatus = 'Active' | 'Pending' | 'Suspended' | 'Inactive'
export type UserBilling = 'Auto Debit' | 'Manual' | 'Credit Card'

export type UserProjectTeamMember = {
  avatar?: string
  initials: string
}

export type UserProject = {
  id: string
  name: string
  type: string
  logo?: string
  leader: string
  team: UserProjectTeamMember[]
  teamExtraCount?: number
  progress: number
  updatedAt?: string
}

export type ActivityFileType = 'pdf' | 'image' | 'doc' | 'excel'

export type ActivityPerson = {
  name: string
  role?: string
  avatar?: string
  initials: string
}

export type UserActivityItem = {
  id: string
  description: string
  detail?: string
  timestamp: string
  attachment?: {
    name: string
    fileType: ActivityFileType
  }
  person?: ActivityPerson
  teamMembers?: ActivityPerson[]
  teamExtraCount?: number
}

export type UserBillingPlan = {
  name: string
  price: number
  period: 'month' | 'year'
  isPopular?: boolean
  features: string[]
  daysUsed: number
  totalDays: number
}

export type InvoiceStatus = 'paid' | 'pending' | 'cancelled' | 'draft'

export type UserInvoice = {
  id: string
  number: string
  status: InvoiceStatus
  total: number
  issuedDate: string
}

export type SocialPlatform =
  | 'twitter'
  | 'linkedin'
  | 'github'
  | 'instagram'
  | 'dribbble'
  | 'behance'
  | 'skype'
  | 'website'
  | 'facebook'

export type UserSocialLink = {
  platform: SocialPlatform
  url: string
}

export type UserRecentDevice = {
  id: string
  browser: string
  device: string
  location: string
  lastActive: string
  isCurrentDevice?: boolean
}

export type UserNotificationSetting = {
  id: string
  title: string
  description: string
  email: boolean
  browser: boolean
  app: boolean
}

export type AppUser = {
  id: string
  name: string
  email: string
  avatar?: string
  role: UserRole
  plan: UserPlan
  status: UserStatus
  billing: UserBilling
  company?: string
  country?: string
  contact?: string
  joinedDate: string
  username?: string
  billingEmail?: string
  taxId?: string
  language?: string
  tasksDone?: number
  projectsDone?: number
  projects?: UserProject[]
  activityLog?: UserActivityItem[]
  billingPlan?: UserBillingPlan
  invoices?: UserInvoice[]
  socialLinks?: UserSocialLink[]
  recentDevices?: UserRecentDevice[]
  twoFactorEnabled?: boolean
  notificationSettings?: UserNotificationSetting[]
}

export type UserFormData = Pick<
  AppUser,
  'name' | 'email' | 'contact' | 'company' | 'country' | 'role' | 'plan' | 'status'
>

export const getInitialsFromName = (name: string): string =>
  name
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

type UserViewApplication01Props = {
  user: AppUser
}

const UserViewApplication01 = ({ user: initialUser }: UserViewApplication01Props) => {
  const [user, setUser] = useState(initialUser)
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false)

  const handleToggleSuspend = () => {
    setUser(prev => ({ ...prev, status: prev.status === 'Suspended' ? 'Active' : 'Suspended' }))
  }

  return (
    <section className='p-3 2xl:py-16'>
      <div className='mx-auto min-h-screen max-w-7xl 2xl:px-6'>
        <div className='flex flex-col space-y-6'>
          <div className='relative grid grid-cols-1 gap-6 lg:grid-cols-[350px_minmax(0,1fr)]'>
            <UserViewLeftPanel
              user={user}
              onEdit={() => setIsEditSheetOpen(true)}
              onToggleSuspend={handleToggleSuspend}
            />
            <UserViewTabs user={user} />
          </div>

          <EditUserSheet open={isEditSheetOpen} user={user} onOpenChange={setIsEditSheetOpen} />
        </div>
      </div>
    </section>
  )
}

export default UserViewApplication01
