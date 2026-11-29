import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/registry/radix/ui/dropdown-menu'

const DropdownMenuItemIconDemo = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='outline'>Menu item with icon</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-56'>
        <DropdownMenuLabel>User Profile</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='UserIcon'
              tabler='IconUser'
              hugeicons='User02Icon'
              phosphor='UserIcon'
              remixicon='RiUserLine'
            />
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='SettingsIcon'
              tabler='IconSettings'
              hugeicons='SettingsIcon'
              phosphor='GearIcon'
              remixicon='RiSettings3Line'
            />
            Settings
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='ReceiptIcon'
              tabler='IconReceipt'
              hugeicons='ReceiptCentIcon'
              phosphor='ReceiptIcon'
              remixicon='RiReceiptLine'
            />
            Billing Plans
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='DollarSignIcon'
              tabler='IconCurrencyDollar'
              hugeicons='Dollar02Icon'
              phosphor='CurrencyDollarIcon'
              remixicon='RiMoneyDollarCircleLine'
            />
            Pricing
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='CircleHelpIcon'
              tabler='IconHelpCircle'
              hugeicons='HelpCircleIcon'
              phosphor='QuestionIcon'
              remixicon='RiQuestionLine'
            />
            FAQ
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default DropdownMenuItemIconDemo
