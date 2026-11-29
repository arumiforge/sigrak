import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Textarea } from '@/registry/radix/ui/textarea'
import { Label } from '@/registry/radix/ui/label'

const TextareaStartIconDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Textarea with start icon</Label>
      <div className='relative'>
        <div className='text-muted-foreground pointer-events-none absolute top-2.5 left-0 flex items-center justify-center pl-3 peer-disabled:opacity-50'>
          <IconPlaceholder
            lucide='HomeIcon'
            tabler='IconHome'
            hugeicons='Home03Icon'
            phosphor='HouseIcon'
            remixicon='RiHome4Line'
            className='size-4'
          />
          <span className='sr-only'>Address</span>
        </div>
        <Textarea id={id} placeholder='Address' className='peer pl-9' />
      </div>
    </div>
  )
}

export default TextareaStartIconDemo
