import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
}

const listItems = [
  {
    icon: (
      <IconPlaceholder
        lucide='BanknoteIcon'
        tabler='IconCashBanknote'
        hugeicons='Money01Icon'
        phosphor='MoneyIcon'
        remixicon='RiCashLine'
      />
    ),
    report: 'deposit'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CircleDollarSignIcon'
        tabler='IconCoin'
        hugeicons='DollarCircleIcon'
        phosphor='CurrencyCircleDollar'
        remixicon='RiMoneyDollarCircleLine'
      />
    ),
    report: 'withdraw'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='HandCoinsIcon'
        tabler='IconCoins'
        hugeicons='HandCoinsIcon'
        phosphor='HandCoinsIcon'
        remixicon='RiHandCoinLine'
      />
    ),
    report: 'payment info'
  }
]

const BalanceDropdown = ({ defaultOpen, align, trigger }: Props) => {
  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className='w-60' align={align || 'end'}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='text-muted-foreground text-sm font-normal uppercase'>
            Your Balance
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuGroup className='space-y-0.5'>
          {listItems.map((item, index) => (
            <DropdownMenuItem
              key={index}
              className="gap-2 px-4 py-2.5 text-base capitalize [&_svg:not([class*='size-'])]:size-5"
            >
              {item.icon}
              <span>{item.report}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default BalanceDropdown
