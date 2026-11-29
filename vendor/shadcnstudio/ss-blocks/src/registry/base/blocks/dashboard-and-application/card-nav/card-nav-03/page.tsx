import PaymentCard, { type TabItem, type CardNumber } from '@/components/shadcn-studio/blocks/card-nav-03/card-nav-03'

const tabs: TabItem[] = [
  {
    name: 'Virtual',
    value: 'home',
    imageUrl: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/card-nav/image-11.png',
    imageDarkUrl: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/card-nav/image-11-dark.png'
  },
  {
    name: 'Physical',
    value: 'profile',
    imageUrl: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/card-nav/image-12.png'
  }
]

const cardDetails: CardNumber[] = [
  { label: 'Card Number', value: '****1234' },
  { label: 'Expiry Date', value: '06/27' },
  { label: 'CVC', value: '****' },
  { label: 'Spending Limit', value: 'US$12,000.00' }
]

const WidgetCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-center'>
          <PaymentCard tabs={tabs} cardDetails={cardDetails} className='w-full gap-2 overflow-hidden py-0' />
        </div>
      </div>
    </div>
  )
}

export default WidgetCardPreview
