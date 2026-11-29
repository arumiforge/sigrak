'use client'
import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Input } from '@/registry/radix/ui/input'
import { Label } from '@/registry/radix/ui/label'
import { Field, FieldDescription } from '@/registry/radix/ui/field'
import { Button } from '@/registry/radix/ui/button'

const ButtonWithLabel = () => {
  const [isEditing, setIsEditing] = useState(false)
  const [value, setValue] = useState('my-next-app')

  return (
    <Field className='w-full max-w-xs'>
      <Label htmlFor='label-inline-edit' className='gap-2'>
        Project Name
        <Button size='icon-xs' variant='ghost' onClick={() => setIsEditing(!isEditing)}>
          {isEditing ? (
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
              className='size-3.5'
            />
          ) : (
            <IconPlaceholder
              lucide='PencilIcon'
              tabler='IconPencil'
              hugeicons='Edit03Icon'
              phosphor='PencilIcon'
              remixicon='RiPencilLine'
              className='size-3.5'
            />
          )}
        </Button>
      </Label>
      {isEditing ? (
        <Input id='label-inline-edit' value={value} onChange={e => setValue(e.target.value)} autoFocus />
      ) : (
        <FieldDescription>{value}</FieldDescription>
      )}
    </Field>
  )
}

export default ButtonWithLabel
