import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut
} from '@/registry/radix/ui/command'

const CommandDemo = () => {
  return (
    <Command className='max-w-sm rounded-lg border'>
      <CommandInput placeholder='Type a command or search...' />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading='Suggestions'>
          <CommandItem>
            <IconPlaceholder
              lucide='CalendarIcon'
              tabler='IconCalendar'
              hugeicons='Calendar04Icon'
              phosphor='CalendarBlankIcon'
              remixicon='RiCalendarLine'
            />
            <span>Calendar</span>
          </CommandItem>
          <CommandItem>
            <IconPlaceholder
              lucide='SmileIcon'
              tabler='IconMoodSmile'
              hugeicons='SmileIcon'
              phosphor='SmileyIcon'
              remixicon='RiEmotionLine'
            />
            <span>Search Emoji</span>
          </CommandItem>
          <CommandItem disabled>
            <IconPlaceholder
              lucide='CalculatorIcon'
              tabler='IconCalculator'
              hugeicons='Calculator01Icon'
              phosphor='CalculatorIcon'
              remixicon='RiCalculatorLine'
            />
            <span>Calculator</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading='Settings'>
          <CommandItem>
            <IconPlaceholder
              lucide='UserIcon'
              tabler='IconUser'
              hugeicons='User02Icon'
              phosphor='UserIcon'
              remixicon='RiUserLine'
            />
            <span>Profile</span>
            <CommandShortcut>⌘P</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <IconPlaceholder
              lucide='CreditCardIcon'
              tabler='IconCreditCard'
              hugeicons='CreditCardIcon'
              phosphor='CreditCardIcon'
              remixicon='RiBankCardLine'
            />
            <span>Billing</span>
            <CommandShortcut>⌘B</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <IconPlaceholder
              lucide='SettingsIcon'
              tabler='IconSettings'
              hugeicons='SettingsIcon'
              phosphor='GearIcon'
              remixicon='RiSettings3Line'
            />
            <span>Settings</span>
            <CommandShortcut>⌘S</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

export default CommandDemo
