import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/registry/base/ui/dropdown-menu'

const listItems = [
  {
    icon: (
      <IconPlaceholder
        lucide='Heading1Icon'
        tabler='IconH1'
        hugeicons='Heading1'
        phosphor='TextHOneIcon'
        remixicon='RiH1'
      />
    ),
    property: 'Heading 1',
    description: 'big section or hero heading'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='Heading2Icon'
        tabler='IconH2'
        hugeicons='Heading2'
        phosphor='TextHTwoIcon'
        remixicon='RiH2'
      />
    ),
    property: 'Heading 2',
    description: 'Sub section heading'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='AlignJustifyIcon'
        tabler='IconAlignJustified'
        hugeicons='TextAlignJustifyCenterIcon'
        phosphor='TextAlignJustifyIcon'
        remixicon='RiAlignJustify'
      />
    ),
    property: 'Align justify',
    description: 'text will fill all area'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TextSearchIcon'
        tabler='IconListSearch'
        hugeicons='SearchList01Icon'
        phosphor='ListMagnifyingGlassIcon'
        remixicon='RiMenuSearchLine'
      />
    ),
    property: 'Text search',
    description: 'find any text'
  }
]

const DropdownMenuEditMenuDemo = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant='ghost' size='icon' className='rounded-full'>
            <IconPlaceholder
              lucide='PencilIcon'
              tabler='IconPencil'
              hugeicons='Edit03Icon'
              phosphor='PencilIcon'
              remixicon='RiPencilLine'
            />
            <span className='sr-only'>Edit menu</span>
          </Button>
        }
      />
      <DropdownMenuContent className='w-56'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Edit text</DropdownMenuLabel>
          {listItems.map((item, index) => (
            <DropdownMenuItem key={index}>
              <span className='flex items-center justify-center rounded-md border p-2'>{item.icon}</span>
              <div className='flex flex-col'>
                <span className='text-popover-foreground'>{item.property}</span>
                <span className='text-muted-foreground text-xs'>{item.description}</span>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default DropdownMenuEditMenuDemo
