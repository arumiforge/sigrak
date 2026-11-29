'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'

const TAX_RATE_OPTIONS = [
  { value: '0', label: '0%' },
  { value: '6', label: '6%' },
  { value: '8', label: '8%' },
  { value: '10', label: '10%' }
]

const TaxBilling = () => {
  const [taxRate, setTaxRate] = useState('8')
  const [showTaxBreakdown, setShowTaxBreakdown] = useState(true)
  const [serviceChargeEnabled, setServiceChargeEnabled] = useState(false)

  return (
    <div className='flex flex-col gap-10'>
      <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
        <div>
          <h3 className='text-base font-semibold'>Tax Configuration</h3>
          <p className='text-muted-foreground mt-1 text-sm'>Tax details applied to all dine-in and takeaway orders.</p>
        </div>
        <div className='flex flex-col gap-5 lg:col-span-2'>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-tax-id'>Tax ID (EIN)</Label>
              <Input id='account-settings-11-tax-id' placeholder='52-1234567' />
            </div>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-tax-rate'>Tax Rate</Label>
              <Select items={TAX_RATE_OPTIONS} value={taxRate} onValueChange={value => value && setTaxRate(value)}>
                <SelectTrigger id='account-settings-11-tax-rate' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Tax Rate</SelectLabel>
                    {TAX_RATE_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='flex items-center justify-between rounded-lg border p-4'>
            <div>
              <p className='text-sm font-medium'>Show Tax Breakdown on Receipt</p>
              <p className='text-muted-foreground text-sm'>
                Display a separate line for state and local tax on invoices.
              </p>
            </div>
            <Switch checked={showTaxBreakdown} onCheckedChange={setShowTaxBreakdown} />
          </div>
        </div>
      </div>

      <Separator />

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
        <div>
          <h3 className='text-base font-semibold'>Service Charge</h3>
          <p className='text-muted-foreground mt-1 text-sm'>
            Optional service charge added automatically to dine-in bills.
          </p>
        </div>
        <div className='flex flex-col gap-5 lg:col-span-2'>
          <div className='flex items-center justify-between rounded-lg border p-4'>
            <div>
              <p className='text-sm font-medium'>Enable Service Charge</p>
              <p className='text-muted-foreground text-sm'>Automatically add service charge to dine-in orders.</p>
            </div>
            <Switch checked={serviceChargeEnabled} onCheckedChange={setServiceChargeEnabled} />
          </div>

          <div className='flex flex-col gap-1.5'>
            <Label htmlFor='account-settings-11-service-charge'>Service Charge (%)</Label>
            <Input
              id='account-settings-11-service-charge'
              type='number'
              min={0}
              max={30}
              placeholder='10'
              disabled={!serviceChargeEnabled}
              className='max-w-40'
            />
          </div>
        </div>
      </div>

      <Separator />

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
        <div>
          <h3 className='text-base font-semibold'>Invoice Settings</h3>
          <p className='text-muted-foreground mt-1 text-sm'>Control how invoice numbers are generated for billing.</p>
        </div>
        <div className='flex flex-col gap-5 lg:col-span-2'>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-invoice-prefix'>Invoice Prefix</Label>
              <Input id='account-settings-11-invoice-prefix' placeholder='INV' />
            </div>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='account-settings-11-invoice-start'>Starting Invoice Number</Label>
              <Input id='account-settings-11-invoice-start' type='number' min={1} placeholder='100001' />
            </div>
          </div>

          <div className='flex justify-end'>
            <Button type='button' className='min-w-28' onClick={() => toast.success('Tax & billing settings saved')}>
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaxBilling
