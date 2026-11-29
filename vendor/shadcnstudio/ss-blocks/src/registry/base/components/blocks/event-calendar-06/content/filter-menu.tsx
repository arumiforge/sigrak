// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

interface FilterMenuOption<T extends string> {
  value: T
  label: string
  indicator: ReactNode
}

interface FilterMenuProps<T extends string> {
  label: string
  icon: ReactNode
  options: FilterMenuOption<T>[]
  selected: Set<T>
  onToggle: (value: T) => void
  onSelectAll: () => void
  onClear: () => void
}

const FilterMenu = <T extends string>({
  label,
  icon,
  options,
  selected,
  onToggle,
  onSelectAll,
  onClear
}: FilterMenuProps<T>) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant='outline' size='sm'>
            {icon}
            <span>{label}</span>
            <Badge variant='secondary' className='px-1.5 py-0 text-xs'>
              {selected.size}
            </Badge>
          </Button>
        }
      />
      <DropdownMenuContent align='end' className='w-52'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>{label}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {options.map(option => (
            <DropdownMenuCheckboxItem
              key={option.value}
              checked={selected.has(option.value)}
              onCheckedChange={() => onToggle(option.value)}
            >
              {option.indicator}
              <span>{option.label}</span>
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <div className='flex items-center gap-1 p-1'>
          <Button variant='ghost' size='sm' className='flex-1' onClick={onSelectAll}>
            Select All
          </Button>
          <Button variant='ghost' size='sm' className='flex-1' onClick={onClear}>
            Reset
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default FilterMenu
