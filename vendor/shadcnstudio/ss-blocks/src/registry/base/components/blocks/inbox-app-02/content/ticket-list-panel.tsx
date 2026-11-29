'use client'

// React Imports
import { useMemo, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import TicketListItem from '@/components/shadcn-studio/blocks/inbox-app-02/content/ticket-list-item'

// Type Imports
import type { Requester, Ticket, TicketStatus } from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'

// Util Imports
import { matchesTicketQuery, ticketStatusOptions } from '@/components/shadcn-studio/blocks/inbox-app-02/inbox-app-02'
import { cn } from '@/lib/utils'

type StatusFilter = 'all' | TicketStatus

type TicketListPanelProps = {
  tickets: Ticket[]
  requesters: Requester[]
  selectedId: string | null
  onSelect: (id: string) => void
}

const TicketListPanel = ({ tickets, requesters, selectedId, onSelect }: TicketListPanelProps) => {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')

  const statusFilters: { label: string; value: StatusFilter }[] = [
    { label: 'All tickets', value: 'all' },
    ...ticketStatusOptions
  ]

  const filtered = useMemo(
    () =>
      tickets
        .filter(ticket => {
          if (status !== 'all' && ticket.status !== status) return false

          return matchesTicketQuery(
            ticket,
            requesters.find(r => r.id === ticket.requesterId),
            search
          )
        })
        .sort((a, b) => b.number - a.number),
    [tickets, requesters, search, status]
  )

  return (
    <div className='flex h-full min-h-0 w-full flex-col'>
      <div className='flex h-14 shrink-0 items-center justify-between gap-2 border-b px-4'>
        <h2 className='text-sm font-semibold'>All tickets</h2>
        <span className='text-muted-foreground text-xs tabular-nums'>{filtered.length}</span>
      </div>

      <div className='flex items-center gap-2 border-b p-3'>
        <InputGroup className='flex-1'>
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
            placeholder='Search tickets'
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </InputGroup>

        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger
              render={
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant='outline'
                      size='icon'
                      aria-label='Filter tickets by status'
                      className={cn('shrink-0', status !== 'all' && 'border-primary text-primary')}
                    >
                      <IconPlaceholder
                        lucide='ListFilterIcon'
                        tabler='IconFilter'
                        hugeicons='FilterIcon'
                        phosphor='FunnelIcon'
                        remixicon='RiFilterLine'
                        className='size-4'
                      />
                    </Button>
                  }
                />
              }
            />
            <TooltipContent>Filter by status</TooltipContent>
          </Tooltip>
          <DropdownMenuContent align='end'>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={status} onValueChange={value => setStatus(value as StatusFilter)}>
                {statusFilters.map(item => (
                  <DropdownMenuRadioItem key={item.value} value={item.value}>
                    {item.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ScrollArea className='min-h-0 flex-1'>
        {filtered.length === 0 ? (
          <p className='text-muted-foreground p-6 text-center text-sm'>No tickets match your filters.</p>
        ) : (
          <ul className='space-y-1 p-3'>
            {filtered.map(ticket => (
              <TicketListItem
                key={ticket.id}
                ticket={ticket}
                requester={requesters.find(r => r.id === ticket.requesterId)}
                isActive={ticket.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </ul>
        )}
      </ScrollArea>
    </div>
  )
}

export default TicketListPanel
