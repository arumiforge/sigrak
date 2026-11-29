'use client'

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
  COMPANY_INDUSTRY_OPTIONS,
  SORT_OPTION_LABELS,
  formatNumber,
  type CompanyIcpFilter,
  type CompanyIndustry,
  type CompanySortOption
} from '@/components/shadcn-studio/blocks/kanban-app-02/content/company-configs'

const SORT_OPTIONS = Object.keys(SORT_OPTION_LABELS) as CompanySortOption[]

interface BoardHeaderProps {
  count: number
  industryFilter: Set<CompanyIndustry>
  onToggleIndustry: (industry: CompanyIndustry) => void
  icpFilter: CompanyIcpFilter
  onIcpFilterChange: (value: CompanyIcpFilter) => void
  sortBy: CompanySortOption | null
  onSortByChange: (value: CompanySortOption | null) => void
  onAddCompany: () => void
}

export function BoardHeader({
  count,
  industryFilter,
  onToggleIndustry,
  icpFilter,
  onIcpFilterChange,
  sortBy,
  onSortByChange,
  onAddCompany
}: BoardHeaderProps) {
  const filterActive = industryFilter.size > 0 || icpFilter !== 'all'

  return (
    <div className='flex h-14 shrink-0 items-center gap-2 border-b px-3 2xl:px-6'>
      <IconPlaceholder
        lucide='Building2Icon'
        tabler='IconBuilding'
        hugeicons='Building02Icon'
        phosphor='BuildingsIcon'
        remixicon='RiBuilding3Line'
        className='text-muted-foreground size-4'
      />
      <span className='text-sm font-medium'>By Status</span>
      <span className='text-muted-foreground text-sm tabular-nums'>· {formatNumber(count)}</span>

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
          <DropdownMenuContent align='end' className='w-56'>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Industry</DropdownMenuLabel>
              {COMPANY_INDUSTRY_OPTIONS.map(option => (
                <DropdownMenuCheckboxItem
                  key={option.value}
                  checked={industryFilter.has(option.value)}
                  onCheckedChange={() => onToggleIndustry(option.value)}
                  onSelect={event => event.preventDefault()}
                >
                  {option.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>ICP</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={icpFilter}
                onValueChange={value => onIcpFilterChange(value as CompanyIcpFilter)}
              >
                <DropdownMenuRadioItem value='all'>All companies</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value='icp'>ICP only</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value='non-icp'>Non-ICP</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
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
          <DropdownMenuContent align='end' className='w-55'>
            <DropdownMenuRadioGroup
              value={sortBy ?? ''}
              onValueChange={value => onSortByChange(value ? (value as CompanySortOption) : null)}
            >
              {SORT_OPTIONS.map(option => (
                <DropdownMenuRadioItem key={option} value={option}>
                  {SORT_OPTION_LABELS[option]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled={!sortBy} onClick={() => onSortByChange(null)}>
              Clear sort
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button size='sm' onClick={onAddCompany}>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-3.5'
          />
          <span className='max-sm:hidden'>New company</span>
        </Button>
      </div>
    </div>
  )
}
