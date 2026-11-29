'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  dealSourceOptions,
  type DealOutcomeFilter,
  type DealSource
} from '@/components/shadcn-studio/blocks/kanban-app-04/content/deal-configs'

interface BoardHeaderProps {
  count: number
  sourceFilter: Set<DealSource>
  onToggleSource: (source: DealSource) => void
  outcomeFilter: DealOutcomeFilter
  onOutcomeFilterChange: (value: DealOutcomeFilter) => void
  onAddDeal: () => void
}

export function BoardHeader({
  count,
  sourceFilter,
  onToggleSource,
  outcomeFilter,
  onOutcomeFilterChange,
  onAddDeal
}: BoardHeaderProps) {
  // Vars
  const filterActive = sourceFilter.size > 0 || outcomeFilter !== 'all'

  return (
    <div className='flex h-14 shrink-0 items-center gap-2 px-3 2xl:px-6'>
      <IconPlaceholder
        lucide='TargetIcon'
        tabler='IconTarget'
        hugeicons='TargetIcon'
        phosphor='TargetIcon'
        remixicon='RiFocus3Line'
        className='text-muted-foreground size-4'
      />
      <span className='text-sm font-medium'>All Deals</span>
      <span className='text-muted-foreground text-sm tabular-nums'>· {count}</span>

      <div className='ml-auto flex items-center gap-1.5'>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button size='sm' variant='outline' className='relative'>
                <IconPlaceholder
                  lucide='ListFilterIcon'
                  tabler='IconFilter'
                  hugeicons='FilterIcon'
                  phosphor='FunnelIcon'
                  remixicon='RiFilterLine'
                  className='size-3.5'
                />
                Filter
                {filterActive && <span className='bg-primary absolute -top-1 -right-1 size-2 rounded-full' />}
              </Button>
            }
          />
          <DropdownMenuContent align='end' className='w-35'>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Source</DropdownMenuLabel>
              {dealSourceOptions.map(option => (
                <DropdownMenuCheckboxItem
                  key={option.value}
                  checked={sourceFilter.has(option.value)}
                  onCheckedChange={() => onToggleSource(option.value)}
                  onSelect={event => event.preventDefault()}
                >
                  {option.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Outcome</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={outcomeFilter}
                onValueChange={value => onOutcomeFilterChange(value as DealOutcomeFilter)}
              >
                <DropdownMenuRadioItem value='all'>All deals</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value='open'>Open</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value='won'>Won</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value='lost'>Lost</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button size='sm' onClick={onAddDeal}>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-3.5'
          />
          <span className='max-sm:hidden'>New deal</span>
        </Button>
      </div>
    </div>
  )
}
