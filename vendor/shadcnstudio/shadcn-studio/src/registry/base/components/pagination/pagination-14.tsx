import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from '@/registry/base/ui/pagination'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/registry/base/ui/select'

const pageItems = Array.from({ length: 10 }, (_, i) => ({
  label: `Page ${i + 1}`,
  value: String(i + 1)
}))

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
          <Select items={pageItems} defaultValue={String(1)} aria-label='Select page'>
            <SelectTrigger id='select-page' className='w-fit whitespace-nowrap' aria-label='Select page'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {pageItems.map(item => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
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
