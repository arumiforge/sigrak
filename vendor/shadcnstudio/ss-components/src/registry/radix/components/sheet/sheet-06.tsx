import type { ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/registry/radix/ui/collapsible'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/registry/radix/ui/sheet'

type NavigationItem = {
  name: string
  icon: ReactElement
} & (
  | {
      type: 'page'
      children?: never
    }
  | {
      type: 'category'
      children: NavigationItem[]
    }
)

const navigationMenu: NavigationItem[] = [
  {
    name: 'Dashboard',
    icon: (
      <IconPlaceholder
        lucide='HomeIcon'
        tabler='IconHome'
        hugeicons='Home03Icon'
        phosphor='HouseIcon'
        remixicon='RiHome4Line'
      />
    ),
    type: 'page'
  },
  {
    name: 'Layouts',
    icon: (
      <IconPlaceholder
        lucide='LayoutPanelTopIcon'
        tabler='IconLayout'
        hugeicons='LayoutPanelTop'
        phosphor='LayoutIcon'
        remixicon='RiLayoutTopLine'
      />
    ),
    type: 'category',
    children: [
      {
        name: 'Content Navbar',
        icon: (
          <IconPlaceholder
            lucide='LayoutPanelTopIcon'
            tabler='IconLayout'
            hugeicons='LayoutPanelTop'
            phosphor='LayoutIcon'
            remixicon='RiLayoutTopLine'
          />
        ),
        type: 'page'
      },
      {
        name: 'Horizontal',
        icon: (
          <IconPlaceholder
            lucide='LayoutPanelTopIcon'
            tabler='IconLayout'
            hugeicons='LayoutPanelTop'
            phosphor='LayoutIcon'
            remixicon='RiLayoutTopLine'
          />
        ),
        type: 'page'
      },
      {
        name: 'Without Menu',
        icon: (
          <IconPlaceholder
            lucide='LayoutPanelTopIcon'
            tabler='IconLayout'
            hugeicons='LayoutPanelTop'
            phosphor='LayoutIcon'
            remixicon='RiLayoutTopLine'
          />
        ),
        type: 'page'
      }
    ]
  },
  {
    name: 'Front Pages',
    icon: (
      <IconPlaceholder
        lucide='PanelTopIcon'
        tabler='IconLayoutNavbar'
        hugeicons='LayoutTopIcon'
        phosphor='LayoutIcon'
        remixicon='RiLayoutTopLine'
      />
    ),
    type: 'category',
    children: [
      {
        name: 'Landing Page',
        icon: (
          <IconPlaceholder
            lucide='PanelTopIcon'
            tabler='IconLayoutNavbar'
            hugeicons='LayoutTopIcon'
            phosphor='LayoutIcon'
            remixicon='RiLayoutTopLine'
          />
        ),
        type: 'page'
      },
      {
        name: 'Pricing Page',
        icon: (
          <IconPlaceholder
            lucide='PanelTopIcon'
            tabler='IconLayoutNavbar'
            hugeicons='LayoutTopIcon'
            phosphor='LayoutIcon'
            remixicon='RiLayoutTopLine'
          />
        ),
        type: 'page'
      },
      {
        name: 'Checkout Page',
        icon: (
          <IconPlaceholder
            lucide='PanelTopIcon'
            tabler='IconLayoutNavbar'
            hugeicons='LayoutTopIcon'
            phosphor='LayoutIcon'
            remixicon='RiLayoutTopLine'
          />
        ),
        type: 'page'
      }
    ]
  },
  {
    name: 'Chat',
    icon: (
      <IconPlaceholder
        lucide='MessageSquareTextIcon'
        tabler='IconMessage'
        hugeicons='Chat01Icon'
        phosphor='ChatTextIcon'
        remixicon='RiMessageLine'
      />
    ),
    type: 'page'
  },
  {
    name: 'Email',
    icon: (
      <IconPlaceholder
        lucide='MailIcon'
        tabler='IconMail'
        hugeicons='MailIcon'
        phosphor='EnvelopeIcon'
        remixicon='RiMailLine'
      />
    ),
    type: 'page'
  },
  {
    name: 'Calendar',
    icon: (
      <IconPlaceholder
        lucide='CalendarDaysIcon'
        tabler='IconCalendarWeek'
        hugeicons='Calendar03Icon'
        phosphor='CalendarDotsIcon'
        remixicon='RiCalendar2Line'
      />
    ),
    type: 'page'
  },
  {
    name: 'Ecommerce',
    icon: (
      <IconPlaceholder
        lucide='ShoppingCartIcon'
        tabler='IconShoppingCart'
        hugeicons='ShoppingCart01Icon'
        phosphor='ShoppingCartSimpleIcon'
        remixicon='RiShoppingCartLine'
      />
    ),
    type: 'category',
    children: [
      {
        name: 'Products',
        icon: (
          <IconPlaceholder
            lucide='ShoppingCartIcon'
            tabler='IconShoppingCart'
            hugeicons='ShoppingCart01Icon'
            phosphor='ShoppingCartSimpleIcon'
            remixicon='RiShoppingCartLine'
          />
        ),
        type: 'page'
      },
      {
        name: 'Categories',
        icon: (
          <IconPlaceholder
            lucide='ShoppingCartIcon'
            tabler='IconShoppingCart'
            hugeicons='ShoppingCart01Icon'
            phosphor='ShoppingCartSimpleIcon'
            remixicon='RiShoppingCartLine'
          />
        ),
        type: 'page'
      },
      {
        name: 'Shopping & Delivery',
        icon: (
          <IconPlaceholder
            lucide='ShoppingCartIcon'
            tabler='IconShoppingCart'
            hugeicons='ShoppingCart01Icon'
            phosphor='ShoppingCartSimpleIcon'
            remixicon='RiShoppingCartLine'
          />
        ),
        type: 'page'
      },
      {
        name: 'Location',
        icon: (
          <IconPlaceholder
            lucide='ShoppingCartIcon'
            tabler='IconShoppingCart'
            hugeicons='ShoppingCart01Icon'
            phosphor='ShoppingCartSimpleIcon'
            remixicon='RiShoppingCartLine'
          />
        ),
        type: 'page'
      }
    ]
  },
  {
    name: 'Sign In',
    icon: (
      <IconPlaceholder
        lucide='LogInIcon'
        tabler='IconLogin'
        hugeicons='LoginIcon'
        phosphor='SignInIcon'
        remixicon='RiLoginBoxLine'
      />
    ),
    type: 'page'
  },
  {
    name: 'Sign Out',
    icon: (
      <IconPlaceholder
        lucide='LogOutIcon'
        tabler='IconLogout'
        hugeicons='LogoutIcon'
        phosphor='SignOutIcon'
        remixicon='RiLogoutBoxLine'
      />
    ),
    type: 'page'
  },
  {
    name: 'Support',
    icon: (
      <IconPlaceholder
        lucide='HeadsetIcon'
        tabler='IconHeadset'
        hugeicons='HeadsetIcon'
        phosphor='HeadsetIcon'
        remixicon='RiCustomerServiceLine'
      />
    ),
    type: 'page'
  },
  {
    name: 'Documentation',
    icon: (
      <IconPlaceholder
        lucide='BookTextIcon'
        tabler='IconBook2'
        hugeicons='Book02Icon'
        phosphor='NotebookIcon'
        remixicon='RiBook2Line'
      />
    ),
    type: 'page'
  }
]

const NavigationMenu = ({ item, level }: { level: number; item: NavigationItem }) => {
  if (item.type === 'page') {
    return (
      <div
        className='focus-visible:ring-ring/50 flex items-center gap-2 rounded-lg p-1 outline-none focus-visible:ring-3'
        style={{ paddingLeft: `${level === 0 ? 0.25 : 1.75}rem` }}
      >
        {level === 0 ? (
          <span className='*:size-4 *:shrink-0'>{item.icon}</span>
        ) : (
          <span className='border-primary block size-2 rounded-full border'></span>
        )}
        <span className='text-sm'>{item.name}</span>
      </div>
    )
  }

  return (
    <Collapsible className='flex flex-col gap-1.5' style={{ paddingLeft: `${level === 0 ? 0 : 1.5}rem` }}>
      <CollapsibleTrigger className='focus-visible:ring-ring/50 flex items-center gap-2 rounded-lg p-1 outline-none focus-visible:ring-3'>
        {level === 0 ? (
          <span className='*:size-4 *:shrink-0'>{item.icon}</span>
        ) : (
          <span className='border-primary block size-2 rounded-full border'></span>
        )}
        <span className='flex-1 text-start text-sm'>{item.name}</span>
        <IconPlaceholder
          lucide='ChevronRightIcon'
          tabler='IconChevronRight'
          hugeicons='ArrowRight01Icon'
          phosphor='CaretRightIcon'
          remixicon='RiArrowRightSLine'
          className='size-4 shrink-0 transition-transform in-data-closed:rotate-0 in-data-open:rotate-90'
        />
      </CollapsibleTrigger>
      <CollapsibleContent className='data-open:animate-collapsible-down data-closed:animate-collapsible-up flex flex-col gap-1.5 overflow-hidden transition-all duration-300'>
        {item.children.map(item => (
          <NavigationMenu key={item.name} item={item} level={level + 1} />
        ))}
      </CollapsibleContent>
    </Collapsible>
  )
}

const SheetWithNavigationMenuDemo = () => {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant='outline'>Navigation Menu</Button>
      </SheetTrigger>
      <SheetContent side='left' className='data-[side=left]:w-75'>
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <div className='flex flex-col gap-2.5 p-4 pt-0'>
          {navigationMenu.map(item => (
            <NavigationMenu key={item.name} item={item} level={0} />
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default SheetWithNavigationMenuDemo
