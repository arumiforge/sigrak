import OrderSummary from '@/components/shadcn-studio/blocks/order-summary-08/order-summary-08'

const items = [
  {
    id: 'field-shell-jacket',
    brand: 'Halden',
    name: 'Field Shell Jacket',
    variant: 'Olive · M',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/order-summary/image-1.png',
    price: 185,
    quantity: 1
  },
  {
    id: 'compass-down-vest',
    brand: 'Halden',
    name: 'Compass Down Vest',
    variant: 'Slate · M',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/order-summary/image-10.png',
    price: 228,
    quantity: 1
  },
  {
    id: 'linen-field-shirt',
    brand: 'Halden',
    name: 'Linen Field Shirt',
    variant: 'Sand · M',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/order-summary/image-13.png',
    price: 128,
    quantity: 2
  }
]

const OrderSummaryPage = () => {
  return (
    <OrderSummary
      storeName='Halden'
      supportEmail='support@halden.shop'
      orderNumber='HLD-2026-18042'
      receiptNumber='RCT-2026-018042'
      confirmedOn='May 18, 2026'
      customerName='Jordan Reeves'
      customerEmail='jordan@example.com'
      address={['180 Bedford Avenue, Apt 4F', 'Brooklyn, NY 11211', 'United States']}
      payment={{ method: 'Visa', last4: '4242', expires: '04 / 28' }}
      delivery={{
        carrier: 'UPS',
        service: 'Ground',
        estimate: 'May 22 to May 25',
        currentStep: 1,
        steps: ['Confirmed', 'Packed', 'Shipped', 'Delivered']
      }}
      items={items}
      shipping={12}
      promo={{ code: 'WELCOME15', rate: 0.15 }}
      taxRate={0.0825}
    />
  )
}

export default OrderSummaryPage
