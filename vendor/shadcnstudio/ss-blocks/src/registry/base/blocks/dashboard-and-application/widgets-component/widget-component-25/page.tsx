import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import TopCategoriesCard from '@/components/shadcn-studio/blocks/widget-component-25/widget-component-25'

const categories = [
  {
    id: 'bills',
    label: 'Bills',
    amount: '$260.29',
    percentage: 100,
    icon: (
      <IconPlaceholder
        lucide='ReceiptTextIcon'
        tabler='IconReceipt'
        hugeicons='ReceiptTextIcon'
        phosphor='ReceiptIcon'
        remixicon='RiReceiptLine'
        className='text-foreground size-5'
      />
    )
  },
  {
    id: 'shopping',
    label: 'Shopping',
    amount: '$238.84',
    percentage: 92,
    icon: (
      <IconPlaceholder
        lucide='ShoppingBagIcon'
        tabler='IconShoppingBag'
        hugeicons='ShoppingBag03Icon'
        phosphor='ShoppingBagOpenIcon'
        remixicon='RiShoppingBag3Line'
        className='text-foreground size-5'
      />
    )
  },
  {
    id: 'food',
    label: 'Food',
    amount: '$213.05',
    percentage: 82,
    icon: (
      <IconPlaceholder
        lucide='CoffeeIcon'
        tabler='IconCoffee'
        hugeicons='Coffee03Icon'
        phosphor='CoffeeIcon'
        remixicon='RiCupLine'
        className='text-foreground size-5'
      />
    )
  },
  {
    id: 'transport',
    label: 'Transport',
    amount: '$109.27',
    percentage: 42,
    icon: (
      <IconPlaceholder
        lucide='CarIcon'
        tabler='IconCar'
        hugeicons='Car03Icon'
        phosphor='CarProfileIcon'
        remixicon='RiCarLine'
        className='text-foreground size-5'
      />
    )
  },
  {
    id: 'entertainment',
    label: 'Entertainment',
    amount: '$72.17',
    percentage: 28,
    icon: (
      <IconPlaceholder
        lucide='TicketIcon'
        tabler='IconTicket'
        hugeicons='TicketIcon'
        phosphor='TicketIcon'
        remixicon='RiTicketLine'
        className='text-foreground size-5'
      />
    )
  },
  {
    id: 'miscellaneous',
    label: 'Miscellaneous',
    amount: '$65.21',
    percentage: 25,
    icon: (
      <IconPlaceholder
        lucide='MoreHorizontalIcon'
        tabler='IconDots'
        hugeicons='MoreHorizontalIcon'
        phosphor='DotsThreeIcon'
        remixicon='RiMoreLine'
        className='text-foreground size-5'
      />
    )
  }
]

const WidgetCardPreview = () => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-16'>
      <div className='flex justify-center'>
        <TopCategoriesCard
          title='Top Categories'
          description='Ranked by amount spent this month'
          categories={categories}
          className='w-full max-w-150'
        />
      </div>
    </div>
  )
}

export default WidgetCardPreview
