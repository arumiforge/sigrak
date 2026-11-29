'use client'

// Component Imports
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
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type ColumnVisibility = { role: boolean; load: boolean }

type Props = {
  columns: ColumnVisibility
  onToggleColumn: (column: keyof ColumnVisibility) => void
}

export function GanttColumnsMenu({ columns, onToggleColumn }: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size='icon-xs' variant='ghost' aria-label='Toggle columns' className='ml-auto shrink-0'>
          <IconPlaceholder
            lucide='Settings2Icon'
            tabler='IconAdjustmentsHorizontal'
            hugeicons='PreferenceHorizontalIcon'
            phosphor='SlidersHorizontalIcon'
            remixicon='RiEqualizerLine'
            className='size-3.5'
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align='end' className='w-40'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Columns</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem checked={columns.role} onCheckedChange={() => onToggleColumn('role')}>
            Role
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={columns.load} onCheckedChange={() => onToggleColumn('load')}>
            Load
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
