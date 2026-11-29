'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

// Type Imports
import type { Opportunity, OpportunityIcons } from '@/components/shadcn-studio/blocks/multi-view-01/multi-view-01'

// Local Imports
import OpportunityRowActions from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunity-row-actions'
import {
  formatCompactCurrency,
  formatDate,
  nameTintFor
} from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunity-meta'

type OpportunitiesTableProps = {
  opportunities: Opportunity[]
  icons: OpportunityIcons
  onDeleteOpportunity: (id: string) => void
  onOpenOpportunity: (id: string) => void
}

const CELL_BORDER = 'border-r last:border-r-0'

const COLUMN_WIDTHS = {
  name: 'w-44',
  amount: 'w-22',
  createdBy: 'w-36',
  closeDate: 'w-28',
  company: 'w-36',
  contact: 'w-36'
} as const

const OpportunitiesTable = ({
  opportunities,
  icons,
  onDeleteOpportunity,
  onOpenOpportunity
}: OpportunitiesTableProps) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const allSelected = opportunities.length > 0 && selectedIds.size === opportunities.length
  const someSelected = selectedIds.size > 0 && !allSelected

  const toggleAll = (checked: boolean) => setSelectedIds(checked ? new Set(opportunities.map(o => o.id)) : new Set())

  const toggleOne = (id: string, checked: boolean) =>
    setSelectedIds(previous => {
      const next = new Set(previous)

      if (checked) next.add(id)
      else next.delete(id)

      return next
    })

  const deleteSelected = () => {
    selectedIds.forEach(id => onDeleteOpportunity(id))
    setSelectedIds(new Set())
  }

  return (
    <div className='overflow-hidden rounded-lg border'>
      {selectedIds.size > 0 ? (
        <div className='flex items-center justify-between gap-2 border-b px-3 py-2'>
          <div className='flex items-center gap-2'>
            <Button
              variant='ghost'
              size='icon-sm'
              type='button'
              aria-label='Clear selection'
              onClick={() => setSelectedIds(new Set())}
            >
              {icons.clear}
            </Button>
            <span className='text-sm font-medium'>{selectedIds.size} selected</span>
          </div>

          <div className='flex items-center gap-2'>
            <Button variant='outline' size='sm' type='button'>
              {icons.export}
              Export
            </Button>
            <Button
              variant='outline'
              size='sm'
              type='button'
              className='text-destructive hover:text-destructive'
              onClick={deleteSelected}
            >
              {icons.delete}
              Delete
            </Button>
          </div>
        </div>
      ) : null}

      <Table className='table-fixed'>
        <TableHeader>
          <TableRow>
            <TableHead className={`w-8 ${CELL_BORDER}`}>
              <div className='flex items-center justify-center'>
                <Checkbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  onCheckedChange={value => toggleAll(!!value)}
                  aria-label='Select all'
                />
              </div>
            </TableHead>
            <TableHead className={`${COLUMN_WIDTHS.name} ${CELL_BORDER}`}>
              <span className='flex items-center justify-center gap-1.5'>
                {icons.columnName}
                Name
              </span>
            </TableHead>
            <TableHead className={`${COLUMN_WIDTHS.amount} ${CELL_BORDER}`}>
              <span className='flex items-center gap-1.5'>
                {icons.columnAmount}
                Amount
              </span>
            </TableHead>
            <TableHead className={`${COLUMN_WIDTHS.createdBy} ${CELL_BORDER}`}>
              <span className='flex items-center gap-1.5'>
                {icons.columnCreatedBy}
                Created by
              </span>
            </TableHead>
            <TableHead className={`${COLUMN_WIDTHS.closeDate} ${CELL_BORDER}`}>
              <span className='flex items-center gap-1.5'>
                {icons.columnCloseDate}
                Close date
              </span>
            </TableHead>
            <TableHead className={`${COLUMN_WIDTHS.company} ${CELL_BORDER}`}>
              <span className='flex items-center gap-1.5'>
                {icons.columnCompany}
                Company
              </span>
            </TableHead>
            <TableHead className={`${COLUMN_WIDTHS.contact} ${CELL_BORDER}`}>
              <span className='flex items-center gap-1.5'>
                {icons.columnContact}
                Point of Contact
              </span>
            </TableHead>
            <TableHead className='w-8'>
              <span className='sr-only'>Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {opportunities.map(opportunity => (
            <TableRow
              key={opportunity.id}
              data-state={selectedIds.has(opportunity.id) ? 'selected' : undefined}
              className='group/row hover:bg-muted cursor-pointer'
              onClick={() => onOpenOpportunity(opportunity.id)}
            >
              <TableCell className={CELL_BORDER} onClick={event => event.stopPropagation()}>
                <div className='flex items-center justify-center'>
                  <Checkbox
                    checked={selectedIds.has(opportunity.id)}
                    onCheckedChange={value => toggleOne(opportunity.id, !!value)}
                    aria-label={`Select ${opportunity.name}`}
                  />
                </div>
              </TableCell>

              <TableCell className={`${COLUMN_WIDTHS.name} ${CELL_BORDER}`}>
                <div className='flex min-w-0 items-center gap-2'>
                  <span
                    aria-hidden='true'
                    className={`flex size-5 shrink-0 items-center justify-center rounded-sm text-[10px] font-semibold uppercase ${nameTintFor(opportunity.id)}`}
                  >
                    {opportunity.name.slice(0, 1)}
                  </span>
                  <span className='min-w-0 truncate font-medium'>{opportunity.name}</span>
                  <span className='text-muted-foreground ml-auto shrink-0 opacity-0 transition-opacity group-hover/row:opacity-100'>
                    {icons.externalLink}
                  </span>
                </div>
              </TableCell>

              <TableCell
                className={`truncate tabular-nums ${COLUMN_WIDTHS.amount} ${CELL_BORDER}`}
                title={formatCompactCurrency(opportunity.amount)}
              >
                {formatCompactCurrency(opportunity.amount)}
              </TableCell>

              <TableCell className={`${COLUMN_WIDTHS.createdBy} ${CELL_BORDER}`}>
                <div className='flex items-center gap-2'>
                  <Avatar className='size-6'>
                    <AvatarImage
                      src={`${opportunity.createdByAvatar}?width=48&format=auto`}
                      alt={opportunity.createdByName}
                      loading='lazy'
                    />
                    <AvatarFallback className='text-[10px]'>{opportunity.createdByName.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <span className='truncate'>{opportunity.createdByName}</span>
                </div>
              </TableCell>

              <TableCell className={`${COLUMN_WIDTHS.closeDate} ${CELL_BORDER}`}>
                {opportunity.closeDate ? (
                  <span className='text-muted-foreground whitespace-nowrap'>{formatDate(opportunity.closeDate)}</span>
                ) : (
                  <span className='text-muted-foreground'>-</span>
                )}
              </TableCell>

              <TableCell className={`${COLUMN_WIDTHS.company} ${CELL_BORDER}`}>
                {opportunity.companyName ? (
                  <a href='#' className='flex min-w-0 items-center gap-2 hover:underline'>
                    <img
                      src={`${opportunity.companyLogo}?width=48&format=auto`}
                      alt={opportunity.companyName}
                      loading='lazy'
                      className='size-4 shrink-0 object-contain'
                    />
                    <span className='truncate'>{opportunity.companyName}</span>
                  </a>
                ) : (
                  <span className='text-muted-foreground'>-</span>
                )}
              </TableCell>

              <TableCell className={`${COLUMN_WIDTHS.contact} ${CELL_BORDER}`}>
                {opportunity.contactName ? (
                  <a href='#' className='flex min-w-0 items-center gap-2 hover:underline'>
                    <Avatar className='size-5'>
                      <AvatarImage
                        src={`${opportunity.contactAvatar}?width=40&format=auto`}
                        alt={opportunity.contactName}
                        loading='lazy'
                      />
                      <AvatarFallback className='text-[9px]'>{opportunity.contactName.slice(0, 2)}</AvatarFallback>
                    </Avatar>
                    <span className='truncate'>{opportunity.contactName}</span>
                  </a>
                ) : (
                  <span className='text-muted-foreground'>-</span>
                )}
              </TableCell>

              <TableCell onClick={event => event.stopPropagation()}>
                <div className='flex items-center justify-center'>
                  <OpportunityRowActions
                    opportunityName={opportunity.name}
                    icons={icons}
                    onOpen={() => onOpenOpportunity(opportunity.id)}
                    onDelete={() => onDeleteOpportunity(opportunity.id)}
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export default OpportunitiesTable
