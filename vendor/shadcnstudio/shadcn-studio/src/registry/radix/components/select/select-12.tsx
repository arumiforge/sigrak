import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/registry/radix/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/registry/radix/ui/select'

const SelectWithIconDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Select with icon</Label>
      <Select defaultValue='god of wars'>
        <SelectTrigger id={id} className='relative w-full pl-9'>
          <div className='text-muted-foreground/80 pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center pl-3 group-has-[select[disabled]]:opacity-50'>
            <IconPlaceholder
              lucide='FilmIcon'
              tabler='IconMovie'
              hugeicons='Film02Icon'
              phosphor='FilmStripIcon'
              remixicon='RiFilmLine'
              size={16}
              aria-hidden='true'
            />
          </div>
          <SelectValue placeholder='Select time' />
        </SelectTrigger>
        <SelectContent position='popper' className='p-1'>
          <SelectItem value='god of wars'>God of Wars</SelectItem>
          <SelectItem value='ghost rider'>Ghost Rider</SelectItem>
          <SelectItem value='the cloth'>The Cloth</SelectItem>
          <SelectItem value='the possession'>The Possession</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

export default SelectWithIconDemo
