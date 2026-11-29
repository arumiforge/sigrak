'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  renewalStatusOptions,
  sortOptionLabels,
  type RenewalSortOption,
  type RenewalStatus
} from '@/components/shadcn-studio/blocks/kanban-app-05/content/renewal-configs'

const sortOptions = Object.keys(sortOptionLabels) as RenewalSortOption[]

interface BoardHeaderProps {
  statusFilter: Set<RenewalStatus>
  onToggleStatus: (status: RenewalStatus) => void
  sortBy: RenewalSortOption | null
  onSortByChange: (value: RenewalSortOption | null) => void
  onAddRenewal: () => void
}

export function BoardHeader({ statusFilter, onToggleStatus, sortBy, onSortByChange, onAddRenewal }: BoardHeaderProps) {
  // Vars
  const filterActive = statusFilter.size > 0

  return (
    <div className='flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between 2xl:px-6'>
      <div className='flex flex-col'>
        <h2 className='truncate text-base font-semibold'>Renewals Risk Board</h2>
        <span className='text-muted-foreground text-sm'>
          Track renewal health, ARR, and days remaining across every account.
        </span>
      </div>

      <div className='flex shrink-0 items-center gap-1.5'>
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
                Filters
                {filterActive && <span className='bg-primary absolute -top-1 -right-1 size-2 rounded-full' />}
              </Button>
            }
          />
          <DropdownMenuContent align='end' className='w-30'>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Status</DropdownMenuLabel>
              {renewalStatusOptions.map(option => (
                <DropdownMenuCheckboxItem
                  key={option.value}
                  checked={statusFilter.has(option.value)}
                  onCheckedChange={() => onToggleStatus(option.value)}
                  onSelect={event => event.preventDefault()}
                >
                  {option.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button size='sm' variant='outline'>
                <IconPlaceholder
                  lucide='ArrowUpDownIcon'
                  tabler='IconArrowsDownUp'
                  hugeicons='ArrowUpDownIcon'
                  phosphor='ArrowsDownUpIcon'
                  remixicon='RiArrowUpDownLine'
                  className='size-3.5'
                />
                Sort
              </Button>
            }
          />
          <DropdownMenuContent align='end' className='w-50'>
            <DropdownMenuRadioGroup
              value={sortBy ?? ''}
              onValueChange={value => onSortByChange(value ? (value as RenewalSortOption) : null)}
            >
              {sortOptions.map(option => (
                <DropdownMenuRadioItem key={option} value={option}>
                  {sortOptionLabels[option]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled={!sortBy} onClick={() => onSortByChange(null)}>
              Clear sort
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button size='sm' onClick={onAddRenewal}>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-3.5'
          />
          New renewal
        </Button>
      </div>
    </div>
  )
}
