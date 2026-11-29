'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Field, FieldDescription, FieldLabel } from '@/registry/radix/ui/field'
import { Progress } from '@/registry/radix/ui/progress'
import { Slider } from '@/registry/radix/ui/slider'

const ProgressStorageDemo = () => {
  const [value, setValue] = useState([65])

  return (
    <div className='bg-card w-full max-w-sm rounded-xl p-6 shadow-sm'>
      <Field className='gap-4'>
        <div className='flex items-center gap-3'>
          <div className='bg-primary/10 text-primary flex size-10 items-center justify-center rounded-lg'>
            <IconPlaceholder
              lucide='HardDriveIcon'
              tabler='IconDeviceFloppy'
              hugeicons='HardDriveIcon'
              phosphor='HardDriveIcon'
              remixicon='RiHardDriveLine'
              className='size-5'
            />
          </div>
          <div className='flex flex-col justify-center gap-0.5'>
            <FieldLabel className='text-base'>System Storage</FieldLabel>
            <FieldDescription>Local Disk (C:)</FieldDescription>
          </div>
        </div>

        <div className='space-y-2'>
          <div className='flex items-center justify-between'>
            <span className='text-sm font-medium'>Usage</span>
            <span className='text-sm font-medium'>{value[0]}%</span>
          </div>
          <Progress value={value[0]} className='h-1.5' />
        </div>

        <div className='space-y-2'>
          <p className='text-foreground text-sm font-medium'>Adjust Simulated Capacity</p>
          <Slider value={value} onValueChange={setValue} min={0} max={100} step={1} />
        </div>
      </Field>
    </div>
  )
}

export default ProgressStorageDemo
