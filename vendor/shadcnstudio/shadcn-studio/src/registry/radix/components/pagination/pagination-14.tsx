import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from '@/registry/radix/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/registry/radix/ui/select'

const PaginationWithSelectDemo = () => {
  return (
    <Pagination>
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

        <PaginationItem>
          <Select defaultValue={String(1)} aria-label='Select page'>
            <SelectTrigger id='select-page' className='w-fit whitespace-nowrap' aria-label='Select page'>
              <SelectValue placeholder='Select page' />
            </SelectTrigger>
            <SelectContent className='p-1'>
              {Array.from({ length: 10 }, (_, i) => i + 1).map(page => (
                <SelectItem key={page} value={String(page)}>
                  Page {page}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
  )
}

export default PaginationWithSelectDemo
