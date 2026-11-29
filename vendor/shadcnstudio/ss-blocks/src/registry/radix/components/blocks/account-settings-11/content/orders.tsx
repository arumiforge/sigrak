'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'

const Orders = () => {
  const [dineInEnabled, setDineInEnabled] = useState(true)
  const [takeawayEnabled, setTakeawayEnabled] = useState(true)
  const [deliveryEnabled, setDeliveryEnabled] = useState(false)
  const [autoAcceptOrders, setAutoAcceptOrders] = useState(false)
  const [allowTablePreOrdering, setAllowTablePreOrdering] = useState(true)

  return (
    <div className='flex flex-col gap-10'>
      <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
        <div>
          <h3 className='text-base font-semibold'>Order Types</h3>
          <p className='text-muted-foreground mt-1 text-sm'>
            Choose which order types are available to your customers.
          </p>
        </div>
        <div className='flex flex-col gap-4 lg:col-span-2'>
          <div className='flex items-center justify-between rounded-lg border p-4'>
            <div>
              <p className='text-sm font-medium'>Dine-In</p>
              <p className='text-muted-foreground text-sm'>Customers order and eat at a table inside the restaurant.</p>
            </div>
            <Switch checked={dineInEnabled} onCheckedChange={setDineInEnabled} />
          </div>
          <div className='flex items-center justify-between rounded-lg border p-4'>
            <div>
              <p className='text-sm font-medium'>Takeaway</p>
              <p className='text-muted-foreground text-sm'>Customers pick up their order to eat elsewhere.</p>
            </div>
            <Switch checked={takeawayEnabled} onCheckedChange={setTakeawayEnabled} />
          </div>
          <div className='flex items-center justify-between rounded-lg border p-4'>
            <div>
              <p className='text-sm font-medium'>Delivery</p>
              <p className='text-muted-foreground text-sm'>Orders are delivered to the customer&apos;s address.</p>
            </div>
            <Switch checked={deliveryEnabled} onCheckedChange={setDeliveryEnabled} />
          </div>
        </div>
      </div>

      <Separator />

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
        <div>
          <h3 className='text-base font-semibold'>Order Processing</h3>
          <p className='text-muted-foreground mt-1 text-sm'>Configure how orders are handled after they are placed.</p>
        </div>
        <div className='flex flex-col gap-5 lg:col-span-2'>
          <div className='flex items-center justify-between rounded-lg border p-4'>
            <div>
              <p className='text-sm font-medium'>Auto-Accept Orders</p>
              <p className='text-muted-foreground text-sm'>
                New orders are automatically accepted without manual confirmation.
              </p>
            </div>
            <Switch checked={autoAcceptOrders} onCheckedChange={setAutoAcceptOrders} />
          </div>

          <div className='flex items-center justify-between rounded-lg border p-4'>
            <div>
              <p className='text-sm font-medium'>Allow Table Pre-Ordering</p>
              <p className='text-muted-foreground text-sm'>
                Guests can place an order while seated before a waiter visits.
              </p>
            </div>
            <Switch checked={allowTablePreOrdering} onCheckedChange={setAllowTablePreOrdering} />
          </div>

          <div className='flex flex-col gap-1.5'>
            <Label htmlFor='account-settings-11-prep-time'>Default Preparation Time (minutes)</Label>
            <Input
              id='account-settings-11-prep-time'
              type='number'
              min={1}
              max={120}
              placeholder='20'
              className='max-w-40'
            />
            <p className='text-muted-foreground text-xs'>Used as estimated time when no kitchen timer is set.</p>
          </div>
        </div>
      </div>

      <Separator />

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
        <div>
          <h3 className='text-base font-semibold'>Delivery Settings</h3>
          <p className='text-muted-foreground mt-1 text-sm'>
            Settings that apply only when delivery orders are enabled.
          </p>
        </div>
        <div className='flex flex-col gap-5 lg:col-span-2'>
          <div className='flex flex-col gap-1.5'>
            <Label htmlFor='account-settings-11-min-delivery-order'>Minimum Order Value for Delivery ($)</Label>
            <Input
              id='account-settings-11-min-delivery-order'
              type='number'
              min={0}
              step={5}
              placeholder='30'
              className='max-w-48'
            />
          </div>

          <div className='flex justify-end'>
            <Button type='button' className='min-w-28' onClick={() => toast.success('Order settings saved')}>
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Orders
