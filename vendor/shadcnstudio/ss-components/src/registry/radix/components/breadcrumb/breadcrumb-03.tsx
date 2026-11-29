import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/registry/radix/ui/breadcrumb'

const BreadcrumbChevronsSeparatorDemo = () => {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href='#'>
            <IconPlaceholder
              lucide='HomeIcon'
              tabler='IconHome'
              hugeicons='Home03Icon'
              phosphor='HouseIcon'
              remixicon='RiHome4Line'
              className='size-4'
            />
            <span className='sr-only'>Home</span>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <IconPlaceholder
            lucide='ChevronsRightIcon'
            tabler='IconChevronsRight'
            hugeicons='ArrowRightDoubleIcon'
            phosphor='CaretDoubleRightIcon'
            remixicon='RiArrowRightDoubleLine'
          />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href='#' className='flex items-center gap-1'>
            <IconPlaceholder
              lucide='FolderIcon'
              tabler='IconFolder'
              hugeicons='Folder01Icon'
              phosphor='FolderIcon'
              remixicon='RiFolderLine'
              className='size-4'
            />
            Documents
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <IconPlaceholder
            lucide='ChevronsRightIcon'
            tabler='IconChevronsRight'
            hugeicons='ArrowRightDoubleIcon'
            phosphor='CaretDoubleRightIcon'
            remixicon='RiArrowRightDoubleLine'
          />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage className='flex items-center gap-1'>
            <IconPlaceholder
              lucide='FileIcon'
              tabler='IconFile'
              hugeicons='FileEmpty02Icon'
              phosphor='FileIcon'
              remixicon='RiFile3Line'
              className='inline size-4'
            />
            Add Document
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export default BreadcrumbChevronsSeparatorDemo
