'use client'

import { useState, type ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarFallback } from '@/registry/base/ui/avatar'
import { Button } from '@/registry/base/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/registry/base/ui/dialog'
import { Label } from '@/registry/base/ui/label'
import { RadioGroup, RadioGroupItem } from '@/registry/base/ui/radio-group'

import { cn } from '@/registry/base/lib/utils'

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  className?: string
  data: {
    id: string
    title: string
    price: number
    description: string
    features: string[]
  }[]
}

const PlanDialog = ({ defaultOpen = false, trigger, data, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  const [plan, setPlan] = useState('1')

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} onClick={() => setOpen(true)} />
      <DialogContent className={cn('sm:max-w-155 [&>[data-slot=dialog-close]>svg]:size-5', className)}>
        <DialogHeader className='flex-row items-center gap-4'>
          <Avatar className='size-11 rounded-md after:rounded-md'>
            <AvatarFallback className='shrink-0 rounded-md border bg-transparent'>
              <IconPlaceholder
                lucide='DollarSignIcon'
                tabler='IconCurrencyDollar'
                hugeicons='Dollar02Icon'
                phosphor='CurrencyDollarIcon'
                remixicon='RiMoneyDollarCircleLine'
                className='size-6'
              />
            </AvatarFallback>
          </Avatar>
          <div className='space-y-1'>
            <DialogTitle className='m-0 text-lg'>Select Plan</DialogTitle>
            <DialogDescription>Simple and flexible per-user pricing</DialogDescription>
          </div>
        </DialogHeader>

        {/* Plan selection */}
        <RadioGroup className='w-full gap-6 sm:grid-cols-2' value={plan} onValueChange={setPlan}>
          {data.map(planData => (
            <div
              key={planData.id}
              className='border-input has-data-checked:border-primary relative flex w-full flex-col gap-4 rounded-md border px-5 py-6 outline-none'
            >
              <div className='flex flex-col gap-1'>
                <div className='flex items-center justify-between gap-2'>
                  <Label htmlFor={planData.id} className='text-base after:absolute after:inset-0'>
                    {planData.title}
                  </Label>
                  <RadioGroupItem
                    value={planData.id}
                    id={planData.id}
                    className='size-5 [&_[data-slot=radio-group-indicator]>span]:size-2.5'
                    aria-label={`plan-radio-${planData.title.toLowerCase().replace(/\s+/g, '-')}`}
                  />
                </div>
                <p>
                  <span className='text-2xl font-medium'>${planData.price}</span>
                  <span className='text-muted-foreground text-xl'>/user</span>
                </p>
                <p className='text-muted-foreground text-sm'>{planData.description}</p>
              </div>

              <div className='flex flex-col gap-2.5'>
                {planData.features.map((feature, index) => (
                  <div key={index} className='flex items-center gap-2'>
                    <IconPlaceholder
                      lucide='CircleCheckIcon'
                      tabler='IconCircleCheck'
                      hugeicons='CheckmarkCircle02Icon'
                      phosphor='CheckCircleIcon'
                      remixicon='RiCheckboxCircleLine'
                      className='size-5 shrink-0'
                    />
                    <span className='text-sm'>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </RadioGroup>

        <div className='flex flex-col-reverse gap-4 max-sm:flex-col sm:flex-row sm:justify-between'>
          <Button size='lg' className='bg-primary/10 text-primary hover:bg-primary/20'>
            <IconPlaceholder
              lucide='MessageSquareTextIcon'
              tabler='IconMessage'
              hugeicons='Chat01Icon'
              phosphor='ChatTextIcon'
              remixicon='RiMessageLine'
            />
            Chat with us
          </Button>
          <div className='flex justify-between gap-4'>
            <DialogClose render={<Button variant='outline' size='lg' />}>Cancel</DialogClose>
            <Button size='lg'>Purchase now</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default PlanDialog
