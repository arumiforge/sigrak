'use client'

// React Imports
import { useState } from 'react'

// Type Imports
import type {
  Contact,
  ContactSortOrder,
  ContactStatusFilter,
  ContactViewMode
} from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import LeftPanel, {
  type LeftPanelProps
} from '@/components/shadcn-studio/blocks/contact-application-01/content/left-panel'
import ContactSelectionBar from '@/components/shadcn-studio/blocks/contact-application-01/content/contact-selection-bar'
import GridView from '@/components/shadcn-studio/blocks/contact-application-01/content/grid-view'
import ListView from '@/components/shadcn-studio/blocks/contact-application-01/content/list-view'

// Util Imports
import { cn } from '@/lib/utils'

type MidPanelProps = {
  leftPanelProps: Omit<LeftPanelProps, 'onNavigate'>
  sortedContacts: Contact[]
  groupedContacts: [string, Contact[]][]
  visibleContactIds: string[]
  statusFilter: ContactStatusFilter
  searchQuery: string
  sortOrder: ContactSortOrder
  view: ContactViewMode
  selectedContactId: string | null
  isSelectionMode: boolean
  checkedContactIds: string[]
  onSearchQueryChange: (value: string) => void
  onSortOrderChange: (order: ContactSortOrder) => void
  onStatusFilterChange: (filter: ContactStatusFilter) => void
  onViewChange: (view: ContactViewMode) => void
  onSelectContact: (id: string) => void
  onEnterSelectionMode: () => void
  onExitSelectionMode: () => void
  onToggleCheckContact: (id: string) => void
  onToggleCheckAll: (ids: string[]) => void
}

const MidPanel = ({
  leftPanelProps,
  sortedContacts,
  groupedContacts,
  visibleContactIds,
  statusFilter,
  searchQuery,
  sortOrder,
  view,
  selectedContactId,
  isSelectionMode,
  checkedContactIds,
  onSearchQueryChange,
  onSortOrderChange,
  onStatusFilterChange,
  onViewChange,
  onSelectContact,
  onEnterSelectionMode,
  onExitSelectionMode,
  onToggleCheckContact,
  onToggleCheckAll
}: MidPanelProps) => {
  const [isNavSheetOpen, setIsNavSheetOpen] = useState(false)

  const visibleCount = sortedContacts.length

  return (
    <div className='flex h-full min-h-0 flex-col gap-4 py-4'>
      <div className='flex items-center gap-2 px-4'>
        <Sheet open={isNavSheetOpen} onOpenChange={setIsNavSheetOpen}>
          <SheetTrigger
            render={
              <Button
                variant='outline'
                size='icon'
                className='shrink-0 rounded-full md:hidden'
                aria-label='Open navigation'
              />
            }
          >
            <IconPlaceholder
              lucide='MenuIcon'
              tabler='IconMenu2'
              hugeicons='Menu01Icon'
              phosphor='ListIcon'
              remixicon='RiMenuLine'
              className='size-4'
            />
          </SheetTrigger>
          <SheetContent side='left' className='max-w-80! gap-0 p-0'>
            <SheetTitle className='sr-only'>Contacts</SheetTitle>
            <SheetDescription className='sr-only'>
              Browse contacts, favourites, spam, blocked, and labels, or create a new contact.
            </SheetDescription>
            <LeftPanel {...leftPanelProps} onNavigate={() => setIsNavSheetOpen(false)} />
          </SheetContent>
        </Sheet>

        <div className='flex-1 shrink-0 space-y-2'>
          <Label htmlFor='searchContact' className='sr-only'>
            Search Contact
          </Label>
          <InputGroup>
            <InputGroupAddon>
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='SearchIcon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
                className='size-4'
              />
            </InputGroupAddon>
            <InputGroupInput
              id='searchContact'
              placeholder='Search Contact'
              value={searchQuery}
              onChange={event => onSearchQueryChange(event.target.value)}
            />
          </InputGroup>
        </div>

        <Button
          variant='outline'
          size='icon'
          className='shrink-0 rounded-full'
          title={sortOrder === 'asc' ? 'Sorted A-Z' : 'Sorted Z-A'}
          onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
        >
          <IconPlaceholder
            lucide='ArrowUpDownIcon'
            tabler='IconArrowsDownUp'
            hugeicons='ArrowDownUp'
            phosphor='ArrowsDownUpIcon'
            remixicon='RiArrowUpDownLine'
            className='size-4'
          />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant='outline'
                size='icon'
                className='shrink-0 rounded-full'
                title={`Filter: ${statusFilter === 'all' ? 'All statuses' : statusFilter}`}
              />
            }
          >
            <IconPlaceholder
              lucide='FunnelIcon'
              tabler='IconFilter'
              hugeicons='FilterIcon'
              phosphor='FunnelIcon'
              remixicon='RiFilterLine'
              className='size-4'
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuRadioGroup
              value={statusFilter}
              onValueChange={value => onStatusFilterChange(value as ContactStatusFilter)}
            >
              <DropdownMenuRadioItem value='all'>All</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value='active'>Active</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value='inactive'>Inactive</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant='outline'
          size='icon'
          className='hidden shrink-0 rounded-full sm:inline-flex'
          onClick={() => onViewChange(view === 'grid' ? 'list' : 'grid')}
        >
          {view === 'grid' ? (
            <IconPlaceholder
              lucide='LayoutGridIcon'
              tabler='IconLayoutGrid'
              hugeicons='GridViewIcon'
              phosphor='SquaresFourIcon'
              remixicon='RiFunctionLine'
            />
          ) : (
            <IconPlaceholder
              lucide='ListIcon'
              tabler='IconList'
              hugeicons='LeftToRightListBulletIcon'
              phosphor='ListIcon'
              remixicon='RiListUnordered'
            />
          )}
        </Button>

        <Button
          variant={isSelectionMode ? 'secondary' : 'outline'}
          size='icon'
          className='shrink-0 rounded-full'
          title={isSelectionMode ? 'Exit selection' : 'Select contacts'}
          aria-label={isSelectionMode ? 'Exit selection' : 'Select contacts'}
          onClick={() => (isSelectionMode ? onExitSelectionMode() : onEnterSelectionMode())}
        >
          <IconPlaceholder
            lucide='SquareCheckBigIcon'
            tabler='IconCheckbox'
            hugeicons='CheckmarkSquare04Icon'
            phosphor='CheckSquareIcon'
            remixicon='RiCheckboxLine'
          />
        </Button>
      </div>

      {isSelectionMode && visibleCount > 0 && (
        <ContactSelectionBar
          visibleContactIds={visibleContactIds}
          checkedContactIds={checkedContactIds}
          onToggleCheckAll={onToggleCheckAll}
          onExitSelectionMode={onExitSelectionMode}
        />
      )}

      <ScrollArea className='min-h-0 flex-1 px-4'>
        {visibleCount === 0 ? (
          <p className='text-muted-foreground text-center text-sm'>No contacts found.</p>
        ) : (
          <>
            {view === 'grid' && (
              <GridView
                contacts={sortedContacts}
                selectedContactId={selectedContactId}
                isSelectionMode={isSelectionMode}
                checkedContactIds={checkedContactIds}
                onSelectContact={onSelectContact}
                onToggleCheckContact={onToggleCheckContact}
              />
            )}
            <ListView
              groupedContacts={groupedContacts}
              selectedContactId={selectedContactId}
              isSelectionMode={isSelectionMode}
              checkedContactIds={checkedContactIds}
              onSelectContact={onSelectContact}
              onToggleCheckContact={onToggleCheckContact}
              className={cn(view === 'grid' && 'sm:hidden')}
            />
          </>
        )}
      </ScrollArea>
    </div>
  )
}

export default MidPanel
