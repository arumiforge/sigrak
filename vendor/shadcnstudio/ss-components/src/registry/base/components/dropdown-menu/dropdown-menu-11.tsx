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
        lucide='ChevronsUpIcon'
        tabler='IconChevronsUp'
        hugeicons='ArrowUpDoubleIcon'
        phosphor='CaretDoubleUpIcon'
        remixicon='RiArrowUpDoubleLine'
      />
    ),
    color: '*:[svg]:text-destructive',
    priority: 'Highest'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ChevronUpIcon'
        tabler='IconChevronUp'
        hugeicons='ArrowUp01Icon'
        phosphor='CaretUpIcon'
        remixicon='RiArrowUpSLine'
      />
    ),
    color: '*:[svg]:text-destructive/60',
    priority: 'High'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='EqualIcon'
        tabler='IconEqual'
        hugeicons='EqualSignIcon'
        phosphor='EqualsIcon'
        remixicon='RiEqualLine'
      />
    ),
    color: '*:[svg]:text-amber-600 dark:*:[svg]:text-amber-400',
    priority: 'Medium'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ChevronDownIcon'
        tabler='IconChevronDown'
        hugeicons='ArrowDown01Icon'
        phosphor='CaretDownIcon'
        remixicon='RiArrowDownSLine'
      />
    ),
    color: '*:[svg]:text-green-600/60 dark:*:[svg]:text-green-400/60',
    priority: 'Low'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ChevronsDownIcon'
        tabler='IconChevronsDown'
        hugeicons='ArrowDownDoubleIcon'
        phosphor='CaretDoubleDownIcon'
        remixicon='RiArrowDownDoubleLine'
      />
    ),
    color: '*:[svg]:text-green-600 dark:*:[svg]:text-green-400',
    priority: 'Lowest'
  }
]

const DropdownMenuBorderedMenuDemo = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant='outline'>Bordered Menu</Button>} />
      <DropdownMenuContent className='w-56 shadow-none'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Task priority</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuGroup>
          {listItems.map((item, index) => (
            <DropdownMenuItem key={index}>
              <span className={item.color}>{item.icon}</span>
              {item.priority}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default DropdownMenuBorderedMenuDemo
