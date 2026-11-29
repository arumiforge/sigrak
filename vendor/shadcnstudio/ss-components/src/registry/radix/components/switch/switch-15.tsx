import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/registry/radix/ui/label'
import { Switch } from '@/registry/radix/ui/switch'

const SwitchCardDemo = () => {
  const id = useId()

  return (
    <div className='border-input has-data-checked:border-primary/50 relative flex w-full items-start gap-2 rounded-md border p-4 shadow-xs outline-none'>
      <Switch id={id} size='sm' className='order-1' aria-describedby={`${id}-description`} />
      <div className='flex grow items-center gap-3'>
        <IconPlaceholder
          lucide='DatabaseIcon'
          tabler='IconDatabase'
          hugeicons='DatabaseIcon'
          phosphor='DatabaseIcon'
          remixicon='RiDatabase2Line'
          className='size-6'
        />
        <div className='grid grow gap-2'>
          <Label htmlFor={id}>Backup</Label>
          <p id={`${id}-description`} className='text-muted-foreground text-xs'>
            Backup every file from your project.
          </p>
        </div>
      </div>
    </div>
  )
}

export default SwitchCardDemo
