'use client'

import { useMemo, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button, buttonVariants } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'
import LanguageDropdown from '@/components/shadcn-studio/blocks/dropdown-language'
import ActivityDialog from '@/components/shadcn-studio/blocks/dialog-activity'
import NotificationDropdown from '@/components/shadcn-studio/blocks/dropdown-notification'
import PosMenu, { type MenuItem } from '@/components/shadcn-studio/blocks/widget-pos-menu'
import PosCart, { type CartItem } from '@/components/shadcn-studio/blocks/widget-pos-cart'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'

import LogoSvg from '@/assets/svg/logo'

const navItems = [
  {
    icon: (
      <IconPlaceholder
        lucide='ShoppingBagIcon'
        tabler='IconShoppingBag'
        hugeicons='ShoppingBag03Icon'
        phosphor='ShoppingBagOpenIcon'
        remixicon='RiShoppingBag3Line'
        className='size-3.5'
      />
    ),
    label: 'Orders',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='MonitorIcon'
        tabler='IconDeviceDesktop'
        hugeicons='ComputerIcon'
        phosphor='MonitorIcon'
        remixicon='RiComputerLine'
        className='size-3.5'
      />
    ),
    label: 'Kitchen',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CalendarDaysIcon'
        tabler='IconCalendarWeek'
        hugeicons='Calendar03Icon'
        phosphor='CalendarDotsIcon'
        remixicon='RiCalendar2Line'
        className='size-3.5'
      />
    ),
    label: 'Reservations',
    href: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LayoutGridIcon'
        tabler='IconLayoutGrid'
        hugeicons='GridViewIcon'
        phosphor='GridFourIcon'
        remixicon='RiLayoutGridLine'
        className='size-3.5'
      />
    ),
    label: 'Floor Plan',
    href: '#'
  }
]

const DashboardShell = () => {
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)

  const quantities = useMemo(() => Object.fromEntries(cart.map(c => [c.item.id, c.quantity])), [cart])
  const cartCount = useMemo(() => cart.reduce((sum, c) => sum + c.quantity, 0), [cart])

  const handleAdd = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.item.id === item.id)

      if (!existing) return [...prev, { item, quantity: 1 }]

      return prev.map(c => (c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c))
    })
  }

  const handleDecrement = (item: MenuItem) => {
    setCart(prev =>
      prev.flatMap(c => {
        if (c.item.id !== item.id) return [c]
        if (c.quantity <= 1) return []

        return [{ ...c, quantity: c.quantity - 1 }]
      })
    )
  }

  const handleRemove = (id: string) => {
    setCart(prev => prev.filter(c => c.item.id !== id))
  }

  return (
    <div className='flex h-dvh w-full flex-col overflow-hidden'>
      <header className='bg-card sticky top-0 z-50 flex h-14 shrink-0 items-center border-b px-4 sm:px-6'>
        <div className='flex flex-1 items-center justify-between gap-4'>
          <div className='flex items-center gap-2 sm:gap-4'>
            <a href='#' className='flex items-center gap-2.5'>
              <LogoSvg className='size-8' />
              <span className='text-lg font-bold'>RetroPOS</span>
            </a>
            <nav className='hidden items-center gap-0.5 md:flex'>
              {navItems.map(item => (
                <a
                  key={item.label}
                  href={item.href}
                  className={cn(buttonVariants({ variant: 'ghost' }), 'gap-1.5 text-base')}
                >
                  {item.icon}
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
          <div className='flex items-center gap-1.5'>
            <LanguageDropdown
              trigger={
                <Button variant='ghost' size='icon-lg'>
                  <IconPlaceholder
                    lucide='LanguagesIcon'
                    tabler='IconLanguage'
                    hugeicons='LanguageCircleIcon'
                    phosphor='TranslateIcon'
                    remixicon='RiTranslate2'
                  />
                </Button>
              }
            />
            <ActivityDialog
              trigger={
                <Button variant='ghost' size='icon-lg'>
                  <IconPlaceholder
                    lucide='ActivityIcon'
                    tabler='IconActivity'
                    hugeicons='WaveTriangleIcon'
                    phosphor='Pulse'
                    remixicon='RiPulseLine'
                  />
                </Button>
              }
            />
            <NotificationDropdown
              trigger={
                <Button variant='ghost' size='icon-lg' className='relative'>
                  <IconPlaceholder
                    lucide='BellIcon'
                    tabler='IconBell'
                    hugeicons='Notification01Icon'
                    phosphor='BellIcon'
                    remixicon='RiNotificationLine'
                  />
                  <span className='bg-destructive absolute top-[14%] right-[23%] size-2 rounded-full' />
                </Button>
              }
            />
            <ProfileDropdown
              trigger={
                <Button
                  variant='ghost'
                  size='icon'
                  className='relative size-9 rounded-full border-0 p-0! hover:bg-transparent focus:bg-transparent focus-visible:ring-0 aria-expanded:bg-transparent'
                >
                  <Avatar className='after:rounded-[inherit]'>
                    <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png' />
                    <AvatarFallback>JD</AvatarFallback>
                  </Avatar>
                  <span className='border-card absolute right-0 bottom-0 block size-2.5 rounded-full border-2 bg-green-600' />
                </Button>
              }
            />
          </div>
        </div>
      </header>
      <main className='bg-muted flex min-h-0 flex-1 gap-3 overflow-hidden p-3'>
        <PosMenu
          className='min-h-0 flex-1'
          quantities={quantities}
          onAdd={handleAdd}
          onDecrement={handleDecrement}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
        />
        <PosCart
          className='hidden min-h-0 xl:flex xl:w-80 xl:shrink-0'
          items={cart}
          onIncrement={handleAdd}
          onDecrement={handleDecrement}
          onRemove={handleRemove}
          onClear={() => setCart([])}
        />
      </main>

      <Sheet open={cartOpen} onOpenChange={setCartOpen}>
        <SheetContent side='right' showCloseButton={false} className='flex w-full flex-col gap-0 p-0 sm:max-w-sm'>
          <SheetTitle className='sr-only'>Cart</SheetTitle>
          <PosCart
            className='min-h-0 flex-1 rounded-none border-0'
            items={cart}
            onIncrement={handleAdd}
            onDecrement={handleDecrement}
            onRemove={handleRemove}
            onClear={() => setCart([])}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default DashboardShell
