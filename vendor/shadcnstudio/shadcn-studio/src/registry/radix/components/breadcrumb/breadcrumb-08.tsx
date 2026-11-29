import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/registry/radix/ui/breadcrumb'

const BreadcrumbOutlineDemo = () => {
  return (
    <Breadcrumb>
      <BreadcrumbList className='min-h-8 rounded-md border px-3 py-0.5'>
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
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href='#'>Documents</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Add Document</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export default BreadcrumbOutlineDemo
