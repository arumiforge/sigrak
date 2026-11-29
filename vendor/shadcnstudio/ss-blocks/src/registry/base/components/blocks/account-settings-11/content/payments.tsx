'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

type PaymentRowProps = {
  icon: ReactNode
  title: string
  description: string
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
  children?: ReactNode
}

const PaymentRow = ({ icon, title, description, enabled, onEnabledChange, children }: PaymentRowProps) => {
  return (
    <div className='rounded-lg border'>
      <div className='flex items-center justify-between p-4'>
        <div className='flex items-center gap-3'>
          <div className='bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg'>{icon}</div>
          <div>
            <p className='text-sm font-medium'>{title}</p>
            <p className='text-muted-foreground text-sm'>{description}</p>
          </div>
        </div>
        <Switch checked={enabled} onCheckedChange={onEnabledChange} aria-label={`Toggle ${title}`} />
      </div>
      {children && <div className='border-t px-4 pt-3 pb-4'>{children}</div>}
    </div>
  )
}

const Payments = () => {
  const [cashEnabled, setCashEnabled] = useState(true)
  const [cardEnabled, setCardEnabled] = useState(true)
  const [mobileEnabled, setMobileEnabled] = useState(true)
  const [onlineEnabled, setOnlineEnabled] = useState(false)

  return (
    <div className='flex flex-col gap-10'>
      <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
        <div>
          <h3 className='text-base font-semibold'>Payment Methods</h3>
          <p className='text-muted-foreground mt-1 text-sm'>
            Enable the payment methods your restaurant accepts. Only enabled methods appear at checkout.
          </p>
        </div>
        <div className='flex flex-col gap-4 lg:col-span-2'>
          <PaymentRow
            icon={
              <IconPlaceholder
                lucide='DollarSignIcon'
                tabler='IconCurrencyDollar'
                hugeicons='Dollar02Icon'
                phosphor='CurrencyDollarIcon'
                remixicon='RiMoneyDollarCircleLine'
                className='size-5'
              />
            }
            title='Cash'
            description='Accept physical cash payments at the counter.'
            enabled={cashEnabled}
            onEnabledChange={setCashEnabled}
          />

          <PaymentRow
            icon={
              <IconPlaceholder
                lucide='CreditCardIcon'
                tabler='IconCreditCard'
                hugeicons='CreditCardIcon'
                phosphor='CreditCardIcon'
                remixicon='RiBankCardLine'
                className='size-5'
              />
            }
            title='Card (POS Terminal)'
            description='Credit and debit card payments via a connected terminal.'
            enabled={cardEnabled}
            onEnabledChange={setCardEnabled}
          >
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-card-terminal'>Terminal Name / Model</Label>
              <Input id='account-settings-11-card-terminal' placeholder='e.g. Square Terminal 1' />
            </div>
          </PaymentRow>

          <PaymentRow
            icon={
              <IconPlaceholder
                lucide='SmartphoneIcon'
                tabler='IconDeviceMobile'
                hugeicons='SmartPhone01Icon'
                phosphor='DeviceMobileCameraIcon'
                remixicon='RiSmartphoneLine'
                className='size-5'
              />
            }
            title='Venmo / Zelle'
            description='Accept payments via Venmo, Zelle, Cash App, etc.'
            enabled={mobileEnabled}
            onEnabledChange={setMobileEnabled}
          >
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-mobile-handle'>Venmo Handle</Label>
              <Input id='account-settings-11-mobile-handle' placeholder='e.g. @restropos' />
            </div>
          </PaymentRow>

          <PaymentRow
            icon={
              <IconPlaceholder
                lucide='GlobeIcon'
                tabler='IconWorld'
                hugeicons='Globe02Icon'
                phosphor='GlobeIcon'
                remixicon='RiGlobalLine'
                className='size-5'
              />
            }
            title='Online Payment Gateway'
            description='Accept payments via Stripe, Square, or similar gateways.'
            enabled={onlineEnabled}
            onEnabledChange={setOnlineEnabled}
          >
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-gateway'>Gateway Name</Label>
              <Input id='account-settings-11-gateway' placeholder='e.g. Stripe' />
            </div>
          </PaymentRow>

          <div className='flex justify-end'>
            <Button type='button' className='min-w-28' onClick={() => toast.success('Payment settings saved')}>
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Payments
