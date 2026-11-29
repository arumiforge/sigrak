import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/registry/base/ui/label'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink
} from '@/registry/base/ui/pagination'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/registry/base/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/registry/base/ui/tooltip'

const pages = [1, 2, 3]

const TablePaginationDemo = () => {
  const id = useId()

  const selectItems = [
    { label: '10', value: '10' },
    { label: '25', value: '25' },
    { label: '50', value: '50' }
  ]

  return (
    <div className='flex w-full flex-wrap items-center justify-between gap-6 max-sm:justify-center'>
      <div className='flex shrink-0 items-center gap-3'>
        <Label htmlFor={id}>Rows per page</Label>
        <Select items={selectItems} defaultValue='10'>
          <SelectTrigger id={id} className='w-fit whitespace-nowrap'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className='[&_*[role=option]]:pr-8 [&_*[role=option]]:pl-2 [&_*[role=option]>span]:right-2 [&_*[role=option]>span]:left-auto'>
            <SelectGroup>
              {selectItems.map(item => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div className='text-muted-foreground flex grow items-center justify-end whitespace-nowrap max-sm:justify-center'>
        <p className='text-muted-foreground text-sm whitespace-nowrap' aria-live='polite'>
          Showing <span className='text-foreground'>1</span> to <span className='text-foreground'>10</span> of{' '}
          <span className='text-foreground'>100</span> products
        </p>
      </div>
      <Pagination className='w-fit max-sm:mx-0'>
        <PaginationContent>
          <PaginationItem>
            <PaginationLink href='#' aria-label='Go to first page' size='icon' className='rounded-full'>
              <IconPlaceholder
                lucide='ChevronFirstIcon'
                tabler='IconChevronLeftPipe'
                hugeicons='ArrowLeft03Icon'
                phosphor='CaretLineLeftIcon'
                remixicon='RiSkipLeftLine'
                className='size-4'
              />
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href='#' aria-label='Go to previous page' size='icon' className='rounded-full'>
              <IconPlaceholder
                lucide='ChevronLeftIcon'
                tabler='IconChevronLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='CaretLeftIcon'
                remixicon='RiArrowLeftSLine'
                className='size-4'
              />
            </PaginationLink>
          </PaginationItem>
          {pages.map(page => (
            <PaginationItem key={page}>
              <PaginationLink href={`#${page}`} isActive={page === 2} className='rounded-full'>
                {page}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <span tabIndex={0}>
                      <PaginationEllipsis />
                    </span>
                  }
                />
                <TooltipContent>
                  <p>2 other pages</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href='#' aria-label='Go to next page' size='icon' className='rounded-full'>
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                className='size-4'
              />
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href='#' aria-label='Go to last page' size='icon' className='rounded-full'>
              <IconPlaceholder
                lucide='ChevronLastIcon'
                tabler='IconChevronRightPipe'
                hugeicons='ArrowRight03Icon'
                phosphor='CaretLineRightIcon'
                remixicon='RiSkipRightLine'
                className='size-4'
              />
            </PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}

export default TablePaginationDemo
