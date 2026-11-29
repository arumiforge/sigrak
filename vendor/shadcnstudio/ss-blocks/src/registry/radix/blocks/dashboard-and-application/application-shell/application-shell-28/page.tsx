'use client'

// React Imports
import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'

// Third-party Imports
import { motion } from 'motion/react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { Marquee } from '@/components/ui/marquee'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/motion-toggle-group'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar
} from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'

import LogoSvg from '@/assets/svg/logo'

/* -------------------------------------------------------------------------------------------------
 * Formatting helpers
 * -----------------------------------------------------------------------------------------------*/

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

const formatCurrency = (value: number) => currencyFormatter.format(value)
const formatPercent = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`

/* -------------------------------------------------------------------------------------------------
 * Navigation data
 * -----------------------------------------------------------------------------------------------*/

type SubNavItem = { id: string; label: string; href: string }

type NavItem = {
  id: string
  label: string
  href: string
  icon: ReactElement
  items?: SubNavItem[]
}

const TRADING_NAV: NavItem[] = [
  {
    id: 'explore',
    label: 'Explore',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='ChartLineIcon'
        tabler='IconChartLine'
        hugeicons='ChartLineData01Icon'
        phosphor='ChartLineIcon'
        remixicon='RiLineChartLine'
      />
    )
  },
  {
    id: 'holdings',
    label: 'Holdings',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='BriefcaseIcon'
        tabler='IconBriefcase'
        hugeicons='Briefcase06Icon'
        phosphor='BriefcaseIcon'
        remixicon='RiBriefcase3Line'
      />
    )
  },
  {
    id: 'positions',
    label: 'Positions',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='LayersIcon'
        tabler='IconStack'
        hugeicons='Layers01Icon'
        phosphor='StackIcon'
        remixicon='RiStackLine'
      />
    ),
    items: [
      { id: 'open-positions', label: 'Open Positions', href: '#' },
      { id: 'closed-positions', label: 'Closed Positions', href: '#' }
    ]
  },
  {
    id: 'orders',
    label: 'Orders',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='ListChecksIcon'
        tabler='IconListCheck'
        hugeicons='ListChecks'
        phosphor='ListChecksIcon'
        remixicon='RiListCheck'
      />
    )
  },
  {
    id: 'watchlist',
    label: 'Watchlist',
    href: '#',
    icon: (
      <IconPlaceholder
        lucide='StarIcon'
        tabler='IconStar'
        hugeicons='StarIcon'
        phosphor='StarIcon'
        remixicon='RiStarLine'
      />
    )
  }
]

/* -------------------------------------------------------------------------------------------------
 * Breadcrumb switcher data
 * -----------------------------------------------------------------------------------------------*/

const BREADCRUMB_LEVEL_1_OPTIONS = ['Markets', 'Portfolio', 'Analytics'] as const
const BREADCRUMB_LEVEL_2_OPTIONS = ['Explore', 'Holdings', 'Positions'] as const
const BREADCRUMB_LEVEL_3_OPTIONS = ['Overview', 'Activity', 'Details'] as const

const BreadcrumbSwitcher = ({
  value,
  options,
  onChange,
  createLabel
}: {
  value: string
  options: readonly string[]
  onChange: (value: string) => void
  createLabel?: string
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger className='hover:text-foreground flex max-w-full min-w-0 items-center gap-1 outline-none'>
      <span className='truncate'>{value}</span>
      <IconPlaceholder
        lucide='ChevronsUpDownIcon'
        tabler='IconSelector'
        hugeicons='UnfoldMoreIcon'
        phosphor='CaretUpDownIcon'
        remixicon='RiExpandUpDownLine'
        className='size-3.5 shrink-0'
      />
    </DropdownMenuTrigger>
    <DropdownMenuContent align='start' className='w-44'>
      <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
        {options.map(option => (
          <DropdownMenuRadioItem key={option} value={option}>
            {option}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
      {createLabel && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
            />
            {createLabel}
          </DropdownMenuItem>
        </>
      )}
    </DropdownMenuContent>
  </DropdownMenu>
)

/* -------------------------------------------------------------------------------------------------
 * Market data
 * -----------------------------------------------------------------------------------------------*/

type QuoteSeed = { symbol: string; price: number; changePercent: number }

const TICKER_SEED: QuoteSeed[] = [
  { symbol: 'NIFTY 50', price: 22780.25, changePercent: -1.56 },
  { symbol: 'SENSEX', price: 72771.72, changePercent: -1.52 },
  { symbol: 'BANK NIFTY', price: 54471.65, changePercent: -1.99 },
  { symbol: 'AAPL', price: 227.41, changePercent: 0.81 },
  { symbol: 'TSLA', price: 421.35, changePercent: 1.46 },
  { symbol: 'NVDA', price: 183.72, changePercent: -1.15 }
]

type WatchlistSeed = QuoteSeed & { name: string }

const WATCHLIST_SEED: WatchlistSeed[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 227.41, changePercent: 0.81 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 183.72, changePercent: -1.15 },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 421.35, changePercent: 1.46 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', price: 512.08, changePercent: -0.25 }
]

const PORTFOLIO_SUMMARY = {
  totalValue: 128430.55,
  todayChange: 1842.3,
  todayChangePercent: 1.46,
  overallChange: 18230.12,
  overallChangePercent: 16.55,
  investedAmount: 110200.43,
  availableCash: 12450.0
}

const ACCOUNT = {
  name: 'Alex Morgan',
  type: 'Individual Brokerage',
  accountNumber: '•••• 4821',
  portfolioValue: 128430.55,
  buyingPower: 12450.0
}

function useFluctuatingQuotes<T extends QuoteSeed>(seed: T[], intervalMs = 2600) {
  const [quotes, setQuotes] = useState(seed)

  useEffect(() => {
    const timer = setInterval(() => {
      setQuotes(prev =>
        prev.map(quote => {
          const drift = (Math.random() - 0.5) * (quote.price * 0.004)
          const price = Math.max(0, quote.price + drift)
          const changePercent = quote.changePercent + (Math.random() - 0.5) * 0.12

          return { ...quote, price, changePercent }
        })
      )
    }, intervalMs)

    return () => clearInterval(timer)
  }, [intervalMs])

  return quotes
}

const PriceChange = ({ value, className }: { value: number; className?: string }) => {
  const isUp = value >= 0

  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-xs font-medium tabular-nums',
        isUp ? 'text-green-600 dark:text-green-400' : 'text-destructive',
        className
      )}
    >
      {isUp ? (
        <IconPlaceholder
          lucide='ArrowUpRightIcon'
          tabler='IconArrowUpRight'
          hugeicons='ArrowUpRight01Icon'
          phosphor='ArrowUpRightIcon'
          remixicon='RiArrowRightUpLine'
          className='size-3'
        />
      ) : (
        <IconPlaceholder
          lucide='ArrowDownRightIcon'
          tabler='IconArrowDownRight'
          hugeicons='ArrowDownRight01Icon'
          phosphor='ArrowDownRightIcon'
          remixicon='RiArrowRightDownLongLine'
          className='size-3'
        />
      )}
      {formatPercent(value)}
    </span>
  )
}

const StockTicker = ({ quotes, className }: { quotes: QuoteSeed[]; className?: string }) => (
  <div
    className={cn(
      'relative min-w-0 overflow-hidden mask-[linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]',
      className
    )}
  >
    <Marquee pauseOnHover duration={32} gap={2} className='p-0'>
      {quotes.map((quote, index) => (
        <div key={`${quote.symbol}-${index}`} className='flex shrink-0 items-center gap-2 text-sm whitespace-nowrap'>
          <span className='font-semibold'>{quote.symbol}</span>
          <span className='text-muted-foreground tabular-nums'>{formatCurrency(quote.price)}</span>
          <PriceChange value={quote.changePercent} />
        </div>
      ))}
    </Marquee>
  </div>
)

/* -------------------------------------------------------------------------------------------------
 * Stacked cards
 * -----------------------------------------------------------------------------------------------*/

type StackCardId = 'portfolio' | 'stocks' | 'orders'

const STOCK_STACK_CLASSES = 'h-[196px] w-full gap-2 overflow-hidden py-3 shadow-md'

const YourStocksCard = ({ quotes }: { quotes: WatchlistSeed[] }) => (
  <Card className={STOCK_STACK_CLASSES}>
    <CardHeader className='px-3'>
      <CardTitle className='text-sm font-semibold'>Your Stocks</CardTitle>
    </CardHeader>
    <CardContent className='flex flex-col gap-2 overflow-hidden px-3'>
      {quotes.map(stock => (
        <div key={stock.symbol} className='flex items-center justify-between text-sm'>
          <div className='flex flex-col leading-tight'>
            <span className='font-semibold'>{stock.symbol}</span>
            <span className='text-muted-foreground text-xs'>{stock.name}</span>
          </div>
          <div className='flex flex-col items-end leading-tight'>
            <span className='font-medium tabular-nums'>{formatCurrency(stock.price)}</span>
            <PriceChange value={stock.changePercent} />
          </div>
        </div>
      ))}
    </CardContent>
  </Card>
)

const TotalPortfolioCard = () => (
  <Card className={STOCK_STACK_CLASSES}>
    <CardHeader className='px-3'>
      <CardTitle className='text-sm font-semibold'>Total Portfolio</CardTitle>
    </CardHeader>
    <CardContent className='flex flex-col gap-3 px-3'>
      <div className='flex flex-col gap-0.5'>
        <span className='text-2xl font-semibold tabular-nums'>{formatCurrency(PORTFOLIO_SUMMARY.totalValue)}</span>
        <div className='flex items-center gap-2 text-xs'>
          <span className='text-muted-foreground'>Today</span>
          <PriceChange value={PORTFOLIO_SUMMARY.todayChangePercent} />
          <span className='text-muted-foreground'>{formatCurrency(PORTFOLIO_SUMMARY.todayChange)}</span>
        </div>
      </div>
      <div className='flex items-center gap-2 text-xs'>
        <span className='text-muted-foreground'>Overall</span>
        <PriceChange value={PORTFOLIO_SUMMARY.overallChangePercent} />
        <span className='text-muted-foreground'>{formatCurrency(PORTFOLIO_SUMMARY.overallChange)}</span>
      </div>
      <Separator />
      <div className='flex items-center justify-between text-xs'>
        <span className='text-muted-foreground'>
          Invested{' '}
          <span className='text-foreground font-medium'>{formatCurrency(PORTFOLIO_SUMMARY.investedAmount)}</span>
        </span>
        <span className='text-muted-foreground'>
          Cash <span className='text-foreground font-medium'>{formatCurrency(PORTFOLIO_SUMMARY.availableCash)}</span>
        </span>
      </div>
    </CardContent>
  </Card>
)

const OrdersCard = () => (
  <Card className={STOCK_STACK_CLASSES}>
    <CardHeader className='px-3'>
      <CardTitle className='text-sm font-semibold'>Orders</CardTitle>
    </CardHeader>
    <CardContent className='flex flex-1 flex-col items-center justify-center gap-2 px-3 text-center'>
      <IconPlaceholder
        lucide='WalletIcon'
        tabler='IconWallet'
        hugeicons='WalletIcon'
        phosphor='WalletIcon'
        remixicon='RiWallet3Line'
        className='text-muted-foreground size-6'
      />
      <p className='text-muted-foreground text-xs'>No active orders</p>
      <Button size='sm' variant='outline' className='h-7' asChild>
        <a href='#'>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-3.5'
          />
          Add Order
        </a>
      </Button>
    </CardContent>
  </Card>
)

const STACK_CARD_COMPONENTS: Record<StackCardId, (props: { quotes: WatchlistSeed[] }) => ReactElement> = {
  stocks: ({ quotes }) => <YourStocksCard quotes={quotes} />,
  portfolio: () => <TotalPortfolioCard />,
  orders: () => <OrdersCard />
}

const STACK_ORDER: StackCardId[] = ['portfolio', 'stocks', 'orders']
const STACK_AUTOPLAY_INTERVAL = 3500

const StockCardStack = ({ quotes }: { quotes: WatchlistSeed[] }) => {
  const [cardOrder, setCardOrder] = useState<StackCardId[]>(STACK_ORDER)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (isPaused) return

    const timer = setTimeout(() => {
      setCardOrder(order => [...order.slice(1), order[0]])
    }, STACK_AUTOPLAY_INTERVAL)

    return () => clearTimeout(timer)
  }, [cardOrder, isPaused])

  return (
    <div
      className='relative h-[216px] group-data-[collapsible=icon]:hidden'
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {cardOrder.map((id, depth) => {
        const StackCard = STACK_CARD_COMPONENTS[id]

        return (
          <motion.div
            key={id}
            animate={{
              y: depth * 10,
              scale: 1 - depth * 0.04,
              opacity: 1 - depth * 0.15,
              zIndex: cardOrder.length - depth
            }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className='absolute inset-x-0 top-0'
          >
            <StackCard quotes={quotes} />
          </motion.div>
        )
      })}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Account dropdown
 * -----------------------------------------------------------------------------------------------*/

const AccountMenu = () => {
  const { isMobile } = useSidebar()
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'system'>('light')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          size='lg'
          className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!'
        >
          <Avatar className='shrink-0'>
            <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png' alt='' />
            <AvatarFallback className='text-sm font-medium'>AP</AvatarFallback>
          </Avatar>
          <div className='grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden'>
            <span className='truncate font-medium'>{ACCOUNT.name}</span>
            <span className='text-muted-foreground truncate text-xs'>{ACCOUNT.type}</span>
          </div>
          <IconPlaceholder
            lucide='ChevronsUpDownIcon'
            tabler='IconSelector'
            hugeicons='UnfoldMoreIcon'
            phosphor='CaretUpDownIcon'
            remixicon='RiExpandUpDownLine'
            className='ml-auto size-4 group-data-[collapsible=icon]:hidden'
          />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={isMobile ? 'bottom' : 'right'}
        align='end'
        sideOffset={isMobile ? 8 : 16}
        className='w-64'
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className='font-normal'>
            <div className='flex flex-col gap-0.5'>
              <span className='text-foreground font-medium'>{ACCOUNT.name}</span>
              <span className='text-muted-foreground text-xs'>
                {ACCOUNT.type} · {ACCOUNT.accountNumber}
              </span>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <div className='grid grid-cols-2 gap-2 px-2 py-1.5'>
          <div className='flex flex-col gap-0.5'>
            <span className='text-muted-foreground text-[11px]'>Portfolio Value</span>
            <span className='text-sm font-semibold tabular-nums'>{formatCurrency(ACCOUNT.portfolioValue)}</span>
          </div>
          <div className='flex flex-col gap-0.5'>
            <span className='text-muted-foreground text-[11px]'>Buying Power</span>
            <span className='text-sm font-semibold tabular-nums'>{formatCurrency(ACCOUNT.buyingPower)}</span>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='UserIcon'
              tabler='IconUser'
              hugeicons='User02Icon'
              phosphor='UserIcon'
              remixicon='RiUserLine'
              className='size-4'
            />
            Profile
            <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='ReceiptTextIcon'
              tabler='IconReceipt'
              hugeicons='ReceiptTextIcon'
              phosphor='ReceiptIcon'
              remixicon='RiReceiptLine'
              className='size-4'
            />
            Statements
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='SettingsIcon'
              tabler='IconSettings'
              hugeicons='SettingsIcon'
              phosphor='GearIcon'
              remixicon='RiSettings3Line'
              className='size-4'
            />
            Account Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <div className='flex items-center justify-between gap-2 px-2 py-1.5 select-none'>
          <span className='text-sm'>Theme</span>
          <ToggleGroup
            type='single'
            defaultValue={themeMode}
            className='bg-primary/10 overflow-hidden rounded-full p-0.5'
          >
            <ToggleGroupItem
              value='light'
              aria-label='Toggle light'
              className='h-6 min-w-6 px-1!'
              buttonProps={{
                className:
                  'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
              }}
              onClick={() => setThemeMode('light')}
            >
              <IconPlaceholder
                lucide='SunMediumIcon'
                tabler='IconSunLow'
                hugeicons='Sun01Icon'
                phosphor='SunDimIcon'
                remixicon='RiSunLine'
                className='text-primary size-3.5'
              />
            </ToggleGroupItem>
            <ToggleGroupItem
              value='dark'
              aria-label='Toggle dark'
              className='h-6 min-w-6 px-1!'
              buttonProps={{
                className:
                  'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
              }}
              onClick={() => setThemeMode('dark')}
            >
              <IconPlaceholder
                lucide='MoonIcon'
                tabler='IconMoon'
                hugeicons='Moon02Icon'
                phosphor='MoonIcon'
                remixicon='RiMoonLine'
                className='text-primary size-3.5'
              />
            </ToggleGroupItem>
            <ToggleGroupItem
              value='system'
              aria-label='Toggle system'
              className='h-6 min-w-6 px-1!'
              buttonProps={{
                className:
                  'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full'
              }}
              onClick={() => setThemeMode('system')}
            >
              <IconPlaceholder
                lucide='LaptopMinimalIcon'
                tabler='IconDeviceLaptop'
                hugeicons='LaptopIcon'
                phosphor='LaptopIcon'
                remixicon='RiMacbookLine'
                className='text-primary size-3.5'
              />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem variant='destructive'>
            <IconPlaceholder
              lucide='LogOutIcon'
              tabler='IconLogout'
              hugeicons='LogoutIcon'
              phosphor='SignOutIcon'
              remixicon='RiLogoutBoxLine'
              className='size-4'
            />
            Sign Out
            <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Application shell
 * -----------------------------------------------------------------------------------------------*/

const ApplicationShell = () => {
  const [activeItemId, setActiveItemId] = useState('explore')
  const [level1, setLevel1] = useState<string>(BREADCRUMB_LEVEL_1_OPTIONS[0])
  const [level2, setLevel2] = useState<string>(BREADCRUMB_LEVEL_2_OPTIONS[0])
  const [level3, setLevel3] = useState<string>(BREADCRUMB_LEVEL_3_OPTIONS[0])

  const tickerQuotes = useFluctuatingQuotes(TICKER_SEED)
  const watchlistQuotes = useFluctuatingQuotes(WATCHLIST_SEED, 3200)

  return (
    <div className='bg-background flex h-dvh w-full flex-col overflow-hidden'>
      <SidebarProvider className='flex min-h-0 w-full flex-1 flex-col'>
        <header className='bg-background relative z-20 flex h-14 shrink-0 items-center gap-3 border-b px-4 sm:px-6'>
          <SidebarTrigger className='md:hidden [&_svg]:size-5!' />
          <div className='flex shrink-0 items-center gap-2'>
            <LogoSvg className='size-7 shrink-0' />
            <span className='hidden text-base font-semibold sm:inline'>TradeDesk</span>
          </div>
          <Separator orientation='vertical' className='hidden h-4! data-vertical:self-center sm:block' />
          <Breadcrumb className='min-w-0'>
            <BreadcrumbList className='flex-nowrap'>
              <BreadcrumbItem className='max-w-24 min-w-0 sm:max-w-none'>
                <BreadcrumbSwitcher
                  value={level1}
                  options={BREADCRUMB_LEVEL_1_OPTIONS}
                  onChange={setLevel1}
                  createLabel='Create new area'
                />
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem className='max-w-24 min-w-0 sm:max-w-none'>
                <BreadcrumbSwitcher
                  value={level2}
                  options={BREADCRUMB_LEVEL_2_OPTIONS}
                  onChange={setLevel2}
                  createLabel='Add view'
                />
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem className='max-w-24 min-w-0 sm:max-w-none'>
                <BreadcrumbSwitcher value={level3} options={BREADCRUMB_LEVEL_3_OPTIONS} onChange={setLevel3} />
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <StockTicker quotes={tickerQuotes} className='hidden lg:ml-auto lg:block lg:min-w-0 lg:flex-1' />

          <Badge
            variant='outline'
            className='ml-auto hidden shrink-0 items-center gap-1.5 border-green-600/30 bg-green-600/10 text-green-700 sm:inline-flex lg:ml-0 dark:border-green-400/30 dark:bg-green-400/10 dark:text-green-400'
          >
            <span className='size-1.5 rounded-full bg-green-600 dark:bg-green-400' aria-hidden='true' />
            Market Open
          </Badge>
        </header>

        <div className='flex min-h-0 flex-1'>
          <Sidebar collapsible='icon' className='pt-14'>
            <SidebarHeader className='gap-2 px-2 py-3'>
              <div className='flex items-center gap-2 group-data-[collapsible=icon]:hidden'>
                <InputGroup className='input-sm min-w-0 flex-1'>
                  <InputGroupAddon>
                    <IconPlaceholder
                      lucide='SearchIcon'
                      tabler='IconSearch'
                      hugeicons='SearchIcon'
                      phosphor='MagnifyingGlassIcon'
                      remixicon='RiSearchLine'
                    />
                  </InputGroupAddon>
                  <InputGroupInput placeholder='Search stocks, ETFs...' />
                  <InputGroupAddon align='inline-end'>
                    <Kbd>⌘K</Kbd>
                  </InputGroupAddon>
                </InputGroup>
                <SidebarTrigger className='shrink-0 [&_svg]:size-4!' />
              </div>
              <Button
                variant='ghost'
                size='icon-sm'
                aria-label='Search'
                className='hidden w-full group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center'
              >
                <IconPlaceholder
                  lucide='SearchIcon'
                  tabler='IconSearch'
                  hugeicons='SearchIcon'
                  phosphor='MagnifyingGlassIcon'
                  remixicon='RiSearchLine'
                />
              </Button>
              <SidebarTrigger className='hidden group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:justify-center [&_svg]:size-4!' />
            </SidebarHeader>

            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>Trading</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {TRADING_NAV.map(item => {
                      const isChildActive = item.items?.some(subItem => subItem.id === activeItemId) ?? false

                      return item.items ? (
                        <Collapsible key={item.id} defaultOpen className='group/collapsible'>
                          <SidebarMenuItem>
                            <CollapsibleTrigger asChild>
                              <SidebarMenuButton
                                isActive={activeItemId === item.id || isChildActive}
                                tooltip={item.label}
                                className='data-active:bg-background data-active:text-foreground data-active:border data-active:shadow-sm'
                              >
                                {item.icon}
                                <span>{item.label}</span>
                                <IconPlaceholder
                                  lucide='ChevronRightIcon'
                                  tabler='IconChevronRight'
                                  hugeicons='ArrowRight01Icon'
                                  phosphor='CaretRightIcon'
                                  remixicon='RiArrowRightSLine'
                                  className='ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90'
                                />
                              </SidebarMenuButton>
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                              <SidebarMenuSub>
                                {item.items.map(subItem => (
                                  <SidebarMenuSubItem key={subItem.id}>
                                    <SidebarMenuSubButton
                                      asChild
                                      isActive={activeItemId === subItem.id}
                                      onClick={() => setActiveItemId(subItem.id)}
                                      className='data-active:bg-background data-active:text-foreground data-active:border data-active:shadow-sm'
                                    >
                                      <a href={subItem.href}>{subItem.label}</a>
                                    </SidebarMenuSubButton>
                                  </SidebarMenuSubItem>
                                ))}
                              </SidebarMenuSub>
                            </CollapsibleContent>
                          </SidebarMenuItem>
                        </Collapsible>
                      ) : (
                        <SidebarMenuItem key={item.id}>
                          <SidebarMenuButton
                            isActive={activeItemId === item.id}
                            tooltip={item.label}
                            onClick={() => setActiveItemId(item.id)}
                            className='data-active:bg-background data-active:text-foreground data-active:border data-active:shadow-sm'
                            asChild
                          >
                            <a href={item.href}>
                              {item.icon}
                              <span>{item.label}</span>
                            </a>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className='gap-3 p-3 group-data-[collapsible=icon]:p-2'>
              <StockCardStack quotes={watchlistQuotes} />
              <AccountMenu />
            </SidebarFooter>
          </Sidebar>

          <div className='flex min-w-0 flex-1 flex-col overflow-hidden'>
            <div className='border-b px-4 py-2 sm:px-6 lg:hidden'>
              <StockTicker quotes={tickerQuotes} />
            </div>

            <div className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
              <main className='min-w-0 flex-1 overflow-x-hidden p-4'>
                <div className='mx-auto w-full'>
                  <Card className='h-250'>
                    <CardContent className='h-full'>
                      <div className='h-full rounded-md border bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_1px,var(--card)_2px,var(--card)_15px)]' />
                    </CardContent>
                  </Card>
                </div>
              </main>
              <footer className='flex items-center justify-between gap-3 px-4 py-3 max-lg:flex-col sm:px-6 lg:gap-6'>
                <p className='text-muted-foreground text-sm text-balance max-lg:text-center'>
                  {`©${new Date().getFullYear()}`}{' '}
                  <a href='#' className='text-primary'>
                    shadcn/studio
                  </a>
                  , Made for better web design
                </p>
                <div className='text-muted-foreground *:hover:text-primary flex items-center gap-3 text-sm whitespace-nowrap max-sm:flex-wrap max-sm:justify-center sm:gap-4'>
                  <a href='#'>Market Data</a>
                  <a href='#'>Fees</a>
                  <a href='#'>Support</a>
                  <a href='#'>Contact</a>
                </div>
              </footer>
            </div>
          </div>
        </div>
      </SidebarProvider>
    </div>
  )
}

export default ApplicationShell
