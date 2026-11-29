import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle
} from '@/components/ui/navigation-menu'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb'
import { cn } from '@/lib/utils'

import FavoritesDropdown from '@/components/shadcn-studio/blocks/dropdown-favorites'
import CartDropdown from '@/components/shadcn-studio/blocks/dropdown-cart'
import ProfileDropdown from '@/components/shadcn-studio/blocks/dropdown-profile'
import MenuSheet from '@/components/shadcn-studio/blocks/menu-sheet'
import type { NavigationSection } from '@/components/shadcn-studio/blocks/menu-sheet'

import LogoSvg from '@/assets/svg/logo'
import FacebookIcon from '@/assets/svg/facebook-icon'
import GithubIcon from '@/assets/svg/github-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'

const navigationData: NavigationSection[] = [
  {
    title: 'Dashboard',
    icon: (
      <IconPlaceholder
        lucide='ChartColumnStackedIcon'
        tabler='IconChartBar'
        hugeicons='ChartColumnStackedIcon'
        phosphor='ChartBar'
        remixicon='RiStackedChartLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    href: '#'
  },
  {
    title: 'Products',
    icon: (
      <IconPlaceholder
        lucide='BoxIcon'
        tabler='IconBox'
        hugeicons='Blockchain01Icon'
        phosphor='CubeIcon'
        remixicon='RiBox3Line'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      {
        title: 'All Products',
        href: '#'
      },
      {
        title: 'New Product',
        href: '#'
      },
      {
        title: 'Categories',
        href: '#'
      },
      {
        title: 'Inventory',
        href: '#'
      },
      {
        title: 'Tags',
        href: '#'
      },
      {
        title: 'Product Settings',
        href: '#'
      }
    ]
  },
  {
    title: 'Orders',
    icon: (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      {
        title: 'All Orders',
        href: '#'
      },
      {
        title: 'Pending Orders',
        href: '#'
      },
      {
        title: 'Completed Orders',
        href: '#'
      },
      {
        title: 'Cancelled Orders',
        href: '#'
      },
      {
        title: 'Order Settings',
        href: '#'
      }
    ]
  },
  {
    title: 'Customers',
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      {
        title: 'Customers List',
        href: '#'
      },
      {
        title: 'Segments',
        href: '#'
      },
      {
        title: 'Loyalty Program',
        href: '#'
      },
      {
        title: 'Customer Feedback',
        href: '#'
      },
      {
        title: 'Customer Settings',
        href: '#'
      }
    ]
  },
  {
    title: 'More',
    icon: (
      <IconPlaceholder
        lucide='EllipsisIcon'
        tabler='IconDots'
        hugeicons='MoreHorizontalIcon'
        phosphor='DotsThreeIcon'
        remixicon='RiMoreLine'
        className='text-foreground size-4 shrink-0'
      />
    ),
    items: [
      {
        title: 'Reviews',
        href: '#'
      },
      {
        title: 'Referrals',
        href: '#'
      },
      {
        title: 'Settings',
        href: '#'
      }
    ]
  }
]

const favoritesData = [
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/image-8.png',
    title: 'Black T-Shirt',
    subtitle: 'Liverpool FC',
    price: '$149',
    oldPrice: '$199'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/image-7.png',
    title: 'Shoes',
    subtitle: 'Nike',
    price: '$329',
    oldPrice: '$399'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/image-6.png',
    title: 'Watch 9',
    subtitle: 'Apple',
    price: '$499',
    oldPrice: '$599'
  }
]

const cartData = [
  {
    companySrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/image-1.png',
    companyName: 'Nike',
    freeShipping: true,
    discount: 15,
    productSrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/image-2.png',
    productName: 'Regular Fit Jacket',
    oldPrice: 129,
    price: 99,
    color: 'Black',
    size: 'M',
    rating: 4.5,
    quantity: 1
  },
  {
    companySrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/image-4.png',
    companyName: 'Ferrari',
    freeShipping: true,
    discount: 5,
    productSrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dropdown/image-5.png',
    productName: 'Ferrari Motorsport Cap',
    oldPrice: 70,
    price: 59,
    color: 'Red',
    size: 'S',
    rating: 4.5,
    quantity: 1
  }
]

const ApplicationShell = () => {
  return (
    <div className='bg-muted flex min-h-dvh flex-col'>
      <header className='bg-card sticky top-0 z-50 border-b'>
        <div className='mx-auto flex max-w-384 items-center justify-between gap-6 px-4 py-3 sm:px-6'>
          <div className='flex items-center gap-4'>
            <MenuSheet
              logoName='eCommerce'
              navigationData={navigationData}
              trigger={
                <Button variant='outline' size='icon-lg' className='inline-flex xl:hidden'>
                  <IconPlaceholder
                    lucide='MenuIcon'
                    tabler='IconMenu2'
                    hugeicons='Menu01Icon'
                    phosphor='ListIcon'
                    remixicon='RiMenuLine'
                  />
                  <span className='sr-only'>Menu</span>
                </Button>
              }
            />
            <a href='#'>
              <div className='flex items-center'>
                <LogoSvg className='size-8.5' />
                <span className='ml-2.5 hidden text-xl font-semibold sm:block'>eCommerce</span>
              </div>
            </a>
          </div>
          <NavigationMenu viewport={false} className='hidden max-w-full xl:block'>
            <NavigationMenuList className='flex-wrap justify-start gap-1.5'>
              {navigationData.map(navItem => {
                if (navItem.href) {
                  // Root link item
                  return (
                    <NavigationMenuItem key={navItem.title}>
                      <NavigationMenuLink
                        href={navItem.href}
                        className={cn(navigationMenuTriggerStyle(), 'flex flex-row items-center gap-1.5')}
                      >
                        {navItem.icon}
                        {navItem.title}
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                  )
                }

                // Section with dropdown
                return (
                  <NavigationMenuItem key={navItem.title}>
                    <NavigationMenuTrigger className='gap-1.5'>
                      {navItem.icon}
                      {navItem.title}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className='data-[motion=from-start]:slide-in-from-left-30! data-[motion=to-start]:slide-out-to-left-30! data-[motion=from-end]:slide-in-from-right-30! data-[motion=to-end]:slide-out-to-right-30! absolute w-auto'>
                      <ul className='grid w-38 gap-4'>
                        <li>
                          {navItem.items?.map(item => (
                            <NavigationMenuLink key={item.title} href={item.href}>
                              {item.title}
                            </NavigationMenuLink>
                          ))}
                        </li>
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                )
              })}
            </NavigationMenuList>
          </NavigationMenu>
          <div className='flex items-center gap-1.5'>
            <FavoritesDropdown
              data={favoritesData}
              trigger={
                <Button variant='ghost' size='icon-lg'>
                  <IconPlaceholder
                    lucide='HeartIcon'
                    tabler='IconHeart'
                    hugeicons='FavouriteIcon'
                    phosphor='HeartIcon'
                    remixicon='RiHeartFill'
                  />
                </Button>
              }
            />
            <CartDropdown
              data={cartData}
              trigger={
                <Button variant='ghost' size='icon-lg'>
                  <IconPlaceholder
                    lucide='ShoppingCartIcon'
                    tabler='IconShoppingCart'
                    hugeicons='ShoppingCart01Icon'
                    phosphor='ShoppingCartSimpleIcon'
                    remixicon='RiShoppingCartLine'
                  />
                </Button>
              }
            />
            <ProfileDropdown
              trigger={
                <Button size='icon-lg' variant='ghost' className='h-full p-0'>
                  <Avatar className='size-[inherit] rounded-[inherit] after:rounded-[inherit]'>
                    <AvatarImage
                      src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-1.png'
                      className='rounded-[inherit]'
                    />
                    <AvatarFallback className='rounded-[inherit]'>JD</AvatarFallback>
                  </Avatar>
                </Button>
              }
            />
          </div>
        </div>
      </header>
      <main className='before:bg-primary relative z-1 size-full flex-1 before:absolute before:inset-x-0 before:top-0 before:-z-1 before:h-105'>
        <div className='mx-auto size-full max-w-384 px-4 pb-6 sm:px-6'>
          <div className='text-primary-foreground border-b-primary-foreground/20 border-b py-4'>
            <Breadcrumb className='overflow-x-auto'>
              <BreadcrumbList className='flex-nowrap text-inherit *:whitespace-nowrap'>
                <BreadcrumbItem>
                  <BreadcrumbLink href='#' className='hover:text-primary-foreground'>
                    <IconPlaceholder
                      lucide='HomeIcon'
                      tabler='IconHome'
                      hugeicons='Home03Icon'
                      phosphor='HouseIcon'
                      remixicon='RiHome4Line'
                      className='size-4.5'
                    />
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbLink href='#' className='hover:text-primary-foreground'>
                    Dashboards
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbPage className='text-inherit'>eCommerce</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className='text-primary-foreground flex justify-between gap-6 py-6 max-sm:flex-col'>
            <div className='flex items-center gap-2'>
              <Avatar className='size-9.5 rounded-md after:rounded-md'>
                <AvatarFallback className='bg-primary-foreground text-primary rounded-md'>
                  <IconPlaceholder
                    lucide='ChartPieIcon'
                    tabler='IconChartPie2'
                    hugeicons='PieChartIcon'
                    phosphor='ChartPieIcon'
                    remixicon='RiPieChartLine'
                    className='size-5'
                  />
                </AvatarFallback>
              </Avatar>
              <div className='flex flex-col items-start'>
                <p className='font-medium'>eCommerce Dashboard</p>
                <p className='text-sm'>Earning reports</p>
              </div>
            </div>
            <div className='flex items-center max-sm:justify-between sm:gap-10'>
              <div className='flex flex-col items-center'>
                <p className='font-medium'>$23k</p>
                <p className='text-sm'>Sales</p>
              </div>
              <div className='flex flex-col items-center'>
                <p className='font-medium'>8.51k</p>
                <p className='text-sm'>Customers</p>
              </div>
              <div className='flex flex-col items-center'>
                <p className='font-medium'>2.5k</p>
                <p className='text-sm'>Products</p>
              </div>
              <div className='flex flex-col items-center'>
                <p className='font-medium'>1.2k</p>
                <p className='text-sm'>Revenue</p>
              </div>
            </div>
          </div>
          <Card className='h-250'>
            <CardContent className='h-full'>
              <div className='h-full rounded-md border bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_1px,var(--card)_2px,var(--card)_15px)]' />
            </CardContent>
          </Card>
        </div>
      </main>
      <footer>
        <div className='mx-auto flex size-full max-w-384 items-center justify-between gap-3 px-4 py-4 max-md:flex-col sm:px-6'>
          <p className='text-muted-foreground text-center text-sm text-balance'>
            {`©${new Date().getFullYear()}`}{' '}
            <a href='#' className='text-primary'>
              shadcn/studio
            </a>
          </p>
          <div className='text-muted-foreground *:hover:text-primary flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm whitespace-nowrap'>
            <a href='#'>All Products</a>
            <a href='#'>Countries</a>
            <a href='#'>License</a>
            <a href='#'>FAQ</a>
            <a href='#'>Support</a>
          </div>
          <div className='text-muted-foreground *:hover:text-primary flex items-center gap-5'>
            <a href='#'>
              <FacebookIcon className='size-4' />
            </a>
            <a href='#'>
              <InstagramIcon className='size-4' />
            </a>
            <a href='#'>
              <GithubIcon className='size-4' />
            </a>
            <a href='#'>
              <TwitterIcon className='size-4' />
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default ApplicationShell
