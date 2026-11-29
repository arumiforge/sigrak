'use client'

import { useMemo, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { cn } from '@/lib/utils'

type FoodType = 'veg' | 'non-veg' | 'egg'

export type MenuItem = {
  id: string
  name: string
  price: number
  category: string
  foodType: FoodType
  image: number
}

const FOOD_TYPE_LABELS: Record<FoodType, string> = {
  veg: 'Veg',
  'non-veg': 'Non-Veg',
  egg: 'Egg'
}

const FOOD_TYPE_COLORS: Record<FoodType, string> = {
  veg: 'text-green-600',
  'non-veg': 'text-red-600',
  egg: 'text-amber-600'
}

const FOOD_TYPES: FoodType[] = ['veg', 'non-veg', 'egg']

const CATEGORIES = ['All', 'Pizza', 'Burgers', 'Salads', 'Soups', 'Desserts', 'Drinks']

const SquareDotIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns='http://www.w3.org/2000/svg'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth={3}
    strokeLinecap='round'
    strokeLinejoin='round'
    className={className}
  >
    <rect width='18' height='18' x='3' y='3' rx='2' />
    <circle cx='12' cy='12' r='1' />
  </svg>
)

const menuItems: MenuItem[] = [
  { id: '1', name: 'Margherita Pizza', price: 2.96, category: 'Pizza', foodType: 'veg', image: 1 },
  { id: '2', name: 'Pepperoni Pizza', price: 3.56, category: 'Pizza', foodType: 'non-veg', image: 2 },
  { id: '3', name: 'BBQ Chicken Pizza', price: 3.92, category: 'Pizza', foodType: 'non-veg', image: 3 },
  { id: '4', name: 'Veggie Supreme', price: 3.32, category: 'Pizza', foodType: 'veg', image: 4 },
  { id: '5', name: 'Mushroom Truffle Pizza', price: 3.72, category: 'Pizza', foodType: 'veg', image: 23 },
  { id: '6', name: 'Classic Beef Burger', price: 2.96, category: 'Burgers', foodType: 'non-veg', image: 5 },
  { id: '7', name: 'Crispy Chicken Burger', price: 2.61, category: 'Burgers', foodType: 'non-veg', image: 6 },
  { id: '8', name: 'Garden Veggie Burger', price: 2.25, category: 'Burgers', foodType: 'veg', image: 7 },
  { id: '9', name: 'Double Smash Burger', price: 3.92, category: 'Burgers', foodType: 'non-veg', image: 8 },
  { id: '10', name: 'Egg Burji Burger', price: 2.78, category: 'Burgers', foodType: 'egg', image: 24 },
  { id: '11', name: 'Paneer Tikka Burger', price: 2.49, category: 'Burgers', foodType: 'veg', image: 25 },
  { id: '12', name: 'Caesar Salad', price: 2.25, category: 'Salads', foodType: 'veg', image: 9 },
  { id: '13', name: 'Garden Fresh Salad', price: 2.01, category: 'Salads', foodType: 'veg', image: 10 },
  { id: '14', name: 'Greek Salad', price: 2.49, category: 'Salads', foodType: 'veg', image: 11 },
  { id: '15', name: 'Egg Protein Bowl', price: 2.37, category: 'Salads', foodType: 'egg', image: 26 },
  { id: '16', name: 'Tomato Basil Soup', price: 1.77, category: 'Soups', foodType: 'veg', image: 12 },
  { id: '17', name: 'Cream of Mushroom', price: 2.01, category: 'Soups', foodType: 'veg', image: 13 },
  { id: '18', name: 'Chicken Clear Soup', price: 2.13, category: 'Soups', foodType: 'non-veg', image: 14 },
  { id: '19', name: 'Lemon Coriander Soup', price: 1.89, category: 'Soups', foodType: 'veg', image: 27 },
  { id: '20', name: 'Egg Drop Soup', price: 2.25, category: 'Soups', foodType: 'egg', image: 28 },
  { id: '21', name: 'Chocolate Brownie', price: 1.77, category: 'Desserts', foodType: 'veg', image: 15 },
  { id: '22', name: 'Vanilla Ice Cream', price: 1.42, category: 'Desserts', foodType: 'veg', image: 16 },
  { id: '23', name: 'NY Cheesecake', price: 2.01, category: 'Desserts', foodType: 'veg', image: 17 },
  { id: '24', name: 'Tiramisu', price: 2.25, category: 'Desserts', foodType: 'egg', image: 29 },
  { id: '25', name: 'Gulab Jamun', price: 1.54, category: 'Desserts', foodType: 'veg', image: 30 },
  { id: '26', name: 'Coca Cola', price: 1.06, category: 'Drinks', foodType: 'veg', image: 18 },
  { id: '27', name: 'Fresh Lemonade', price: 1.18, category: 'Drinks', foodType: 'veg', image: 19 },
  { id: '28', name: 'Iced Tea', price: 1.06, category: 'Drinks', foodType: 'veg', image: 20 },
  { id: '29', name: 'Mango Smoothie', price: 1.65, category: 'Drinks', foodType: 'veg', image: 21 },
  { id: '30', name: 'Cold Coffee', price: 1.42, category: 'Drinks', foodType: 'veg', image: 31 },
  { id: '31', name: 'Strawberry Milkshake', price: 1.77, category: 'Drinks', foodType: 'veg', image: 32 }
]

const FoodTypeBadge = ({ foodType }: { foodType: FoodType }) => (
  <Badge variant='outline' className='gap-1.5 text-xs font-normal'>
    <SquareDotIcon className={cn('size-3', FOOD_TYPE_COLORS[foodType])} />
    {FOOD_TYPE_LABELS[foodType]}
  </Badge>
)

const MenuItemCard = ({
  item,
  quantity,
  onAdd,
  onDecrement
}: {
  item: MenuItem
  quantity: number
  onAdd: (item: MenuItem) => void
  onDecrement: (item: MenuItem) => void
}) => {
  return (
    <Card
      className='hover:ring-primary group bg-card cursor-pointer gap-3 rounded-xl pt-0 pb-2 shadow-none transition-all hover:ring-1'
      onClick={() => onAdd(item)}
    >
      <CardContent className='relative flex h-30 items-center justify-center px-0'>
        <img
          src={`https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-shell/item-${item.image}.png?height=112&format=auto`}
          alt={item.name}
          loading='lazy'
          className='h-30 w-30 rounded-t-xl object-contain'
        />
        {quantity > 0 && <Badge className='absolute top-2 left-2 rounded-full px-2'>{quantity}</Badge>}
      </CardContent>
      <CardHeader className='px-3'>
        <FoodTypeBadge foodType={item.foodType} />
        <CardTitle className='text-sm'>{item.name}</CardTitle>
        <div className='flex items-center justify-between gap-1'>
          <span className='text-primary text-sm font-semibold tabular-nums'>${item.price.toFixed(2)}</span>
          <div className='opacity-0 transition-opacity duration-200 group-hover:opacity-100'>
            {quantity === 0 ? (
              <Button
                size='icon-sm'
                className='size-7 shrink-0 rounded-full'
                onClick={e => {
                  e.stopPropagation()
                  onAdd(item)
                }}
                aria-label={`Add ${item.name}`}
              >
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-3.5'
                />
              </Button>
            ) : (
              <div className='flex items-center gap-0.5'>
                <Button
                  variant='outline'
                  size='icon-sm'
                  className='size-7 shrink-0 rounded-full'
                  onClick={e => {
                    e.stopPropagation()
                    onDecrement(item)
                  }}
                  aria-label='Decrease quantity'
                >
                  <IconPlaceholder
                    lucide='MinusIcon'
                    tabler='IconMinus'
                    hugeicons='MinusSignIcon'
                    phosphor='MinusIcon'
                    remixicon='RiSubtractLine'
                    className='size-3.5'
                  />
                </Button>
                <span className='w-6 text-center text-sm font-semibold tabular-nums'>{quantity}</span>
                <Button
                  size='icon-sm'
                  className='size-7 shrink-0 rounded-full'
                  onClick={e => {
                    e.stopPropagation()
                    onAdd(item)
                  }}
                  aria-label='Increase quantity'
                >
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-3.5'
                  />
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardHeader>
    </Card>
  )
}

const PosMenu = ({
  className,
  quantities,
  onAdd,
  onDecrement,
  cartCount,
  onOpenCart
}: {
  className?: string
  quantities: Record<string, number>
  onAdd: (item: MenuItem) => void
  onDecrement: (item: MenuItem) => void
  cartCount: number
  onOpenCart: () => void
}) => {
  const [search, setSearch] = useState('')
  const [activeTypes, setActiveTypes] = useState<Set<FoodType>>(new Set())
  const [activeCategory, setActiveCategory] = useState('All')

  const filtered = useMemo(() => {
    let items = activeCategory === 'All' ? menuItems : menuItems.filter(item => item.category === activeCategory)

    if (activeTypes.size > 0) {
      items = items.filter(item => activeTypes.has(item.foodType))
    }

    if (search.trim()) {
      const query = search.toLowerCase()

      items = items.filter(item => item.name.toLowerCase().includes(query))
    }

    return items
  }, [activeCategory, activeTypes, search])

  const toggleType = (type: FoodType) => {
    setActiveTypes(prev => {
      const next = new Set(prev)

      if (next.has(type)) next.delete(type)
      else next.add(type)

      return next
    })
  }

  return (
    <div className={cn('bg-card @container flex h-full flex-col overflow-hidden rounded-xl border', className)}>
      <div className='shrink-0 border-b p-3'>
        <div className='flex flex-wrap items-center gap-2'>
          <InputGroup className='input-sm w-full max-w-56 rounded-full'>
            <InputGroupAddon>
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='SearchIcon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
                className='size-4'
              />
            </InputGroupAddon>
            <InputGroupInput placeholder='Search items...' value={search} onChange={e => setSearch(e.target.value)} />
          </InputGroup>

          <div className='flex flex-wrap items-center gap-2'>
            {FOOD_TYPES.map(type => (
              <Button
                key={type}
                variant={activeTypes.has(type) ? 'secondary' : 'outline'}
                size='sm'
                className={cn(
                  'h-7 gap-1.5 rounded-full px-3 text-xs',
                  activeTypes.has(type) && 'bg-primary/10 text-primary hover:bg-primary/10'
                )}
                onClick={() => toggleType(type)}
              >
                <SquareDotIcon className={cn('size-3', FOOD_TYPE_COLORS[type])} />
                {FOOD_TYPE_LABELS[type]}
              </Button>
            ))}
            {activeTypes.size > 0 && (
              <Button
                variant='secondary'
                size='sm'
                className='text-muted-foreground h-7 rounded-full px-2 text-xs'
                onClick={() => setActiveTypes(new Set())}
              >
                Clear
              </Button>
            )}

            <Button
              variant='outline'
              size='icon'
              className='relative shrink-0 rounded-full xl:hidden'
              onClick={onOpenCart}
              aria-label='Open cart'
            >
              <IconPlaceholder
                lucide='ShoppingCartIcon'
                tabler='IconShoppingCart'
                hugeicons='ShoppingCart01Icon'
                phosphor='ShoppingCartSimpleIcon'
                remixicon='RiShoppingCartLine'
                className='size-4'
              />
              {cartCount > 0 && (
                <span className='bg-primary text-primary-foreground absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full text-xs font-bold tabular-nums'>
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className='shrink-0 overflow-x-auto border-b px-3 py-2'>
        <Tabs value={activeCategory} onValueChange={value => setActiveCategory(value as string)}>
          <TabsList>
            {CATEGORIES.map(category => (
              <TabsTrigger key={category} value={category} className='px-3 text-xs'>
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className='flex-1 overflow-y-auto p-3'>
        {filtered.length === 0 ? (
          <div className='text-muted-foreground flex h-48 flex-col items-center justify-center gap-2'>
            <span className='text-4xl'>🍽️</span>
            <p className='text-sm'>No items found</p>
          </div>
        ) : (
          <div className='grid grid-cols-2 gap-3 @sm:grid-cols-3 @lg:grid-cols-4 @3xl:grid-cols-5 @5xl:grid-cols-6'>
            {filtered.map(item => (
              <MenuItemCard
                key={item.id}
                item={item}
                quantity={quantities[item.id] ?? 0}
                onAdd={onAdd}
                onDecrement={onDecrement}
              />
            ))}
          </div>
        )}
      </div>

      <div className='text-muted-foreground shrink-0 border-t px-4 py-2 text-xs'>
        {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
      </div>
    </div>
  )
}

export default PosMenu
