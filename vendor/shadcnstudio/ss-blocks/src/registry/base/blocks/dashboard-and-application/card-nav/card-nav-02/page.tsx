'use client'
import PaymentMethod, {
  type TabItem,
  type RadioGroupItem
} from '@/components/shadcn-studio/blocks/card-nav-02/card-nav-02'

const tabs: TabItem[] = [
  {
    name: 'Credit Card',
    value: 'credit'
  },
  {
    name: 'PayPal',
    value: 'paypal'
  }
]

const radioGroupData: RadioGroupItem[] = [
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/card-nav/image-01.png',
    name: 'Sneha Dutta',
    email: 'snehadutta@gmail.com'
  },
  {
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/card-nav/image-02.png',
    name: 'Sneha’s studio',
    email: 'snehaxstudio@gmail.com'
  }
]

const cardNav = () => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-16'>
      <PaymentMethod tabs={tabs} radioGroupData={radioGroupData} />
    </div>
  )
}

export default cardNav
