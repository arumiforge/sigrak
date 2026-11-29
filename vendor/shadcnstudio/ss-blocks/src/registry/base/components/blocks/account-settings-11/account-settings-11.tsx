'use client'

import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import Orders from '@/components/shadcn-studio/blocks/account-settings-11/content/orders'
import OperatingHours from '@/components/shadcn-studio/blocks/account-settings-11/content/operating-hours'
import Payments from '@/components/shadcn-studio/blocks/account-settings-11/content/payments'
import Profile from '@/components/shadcn-studio/blocks/account-settings-11/content/profile'
import TaxBilling from '@/components/shadcn-studio/blocks/account-settings-11/content/tax-billing'

const TABS: { value: string; label: string; icon: ReactNode }[] = [
  {
    value: 'profile',
    label: 'Profile',
    icon: (
      <IconPlaceholder
        lucide='StoreIcon'
        tabler='IconBuildingStore'
        hugeicons='Store01Icon'
        phosphor='StorefrontIcon'
        remixicon='RiStore2Line'
        className='size-4'
      />
    )
  },
  {
    value: 'tax-billing',
    label: 'Tax & Billing',
    icon: (
      <IconPlaceholder
        lucide='PercentIcon'
        tabler='IconCirclePercentage'
        hugeicons='PercentIcon'
        phosphor='PercentIcon'
        remixicon='RiDiscountPercentLine'
        className='size-4'
      />
    )
  },
  {
    value: 'orders',
    label: 'Orders',
    icon: (
      <IconPlaceholder
        lucide='ShoppingBagIcon'
        tabler='IconShoppingBag'
        hugeicons='ShoppingBag03Icon'
        phosphor='ShoppingBagOpenIcon'
        remixicon='RiShoppingBag3Line'
        className='size-4'
      />
    )
  },
  {
    value: 'payments',
    label: 'Payments',
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
        className='size-4'
      />
    )
  },
  {
    value: 'operating-hours',
    label: 'Operating Hours',
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
        className='size-4'
      />
    )
  }
]

const AccountSettings = () => {
  return (
    <section className='py-3'>
      <div className='mx-auto flex max-w-7xl flex-col gap-6'>
        <div>
          <h1 className='text-xl font-semibold'>Store Settings</h1>
          <p className='text-muted-foreground text-sm'>
            Manage your restaurant profile, taxes, order types, payment methods, and operating hours.
          </p>
        </div>

        <Tabs defaultValue='profile' className='gap-6'>
          <div className='overflow-x-auto'>
            <TabsList
              variant='line'
              className='h-fit w-max min-w-full justify-start gap-0 rounded-none border-b p-0 sm:w-full'
            >
              {TABS.map(tab => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className='flex-0 gap-2 rounded-none border-0 px-4 group-data-[orientation=horizontal]/tabs:after:-bottom-px'
                >
                  {tab.icon}
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value='profile'>
            <Profile />
          </TabsContent>
          <TabsContent value='tax-billing'>
            <TaxBilling />
          </TabsContent>
          <TabsContent value='orders'>
            <Orders />
          </TabsContent>
          <TabsContent value='payments'>
            <Payments />
          </TabsContent>
          <TabsContent value='operating-hours'>
            <OperatingHours />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  )
}

export default AccountSettings
