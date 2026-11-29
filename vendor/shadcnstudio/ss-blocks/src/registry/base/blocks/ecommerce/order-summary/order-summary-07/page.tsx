import OrderSummary from '@/components/shadcn-studio/blocks/order-summary-07/order-summary-07'

const items = [
  {
    id: 'ultra-smartwatch',
    brand: 'Lumen',
    name: 'Ultra Smartwatch',
    variant: 'Midnight · 49mm',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/order-summary/image-14.png',
    price: 399,
    quantity: 1,
    rating: 5
  },
  {
    id: 'braided-solo-loop',
    brand: 'Lumen',
    name: 'Braided Solo Loop Band',
    variant: 'Lake Green · Size 6',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/order-summary/image-13.png',
    price: 99,
    quantity: 1,
    rating: 0
  },
  {
    id: 'usb-c-power-adapter',
    brand: 'Lumen',
    name: '20W USB-C Power Adapter',
    variant: 'White · USB-C',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/order-summary/image-15.png',
    price: 19,
    quantity: 2,
    rating: 3
  }
]

const tracking = [
  {
    id: 'ordered',
    title: 'Order placed',
    time: 'Oct 6, 11:05 AM',
    description: 'Payment confirmed with Mastercard •••• 8317'
  },
  {
    id: 'shipped',
    title: 'Shipped',
    time: 'Oct 7, 3:40 PM',
    description: 'Picked up by FedEx Ground, Memphis TN'
  },
  {
    id: 'out',
    title: 'Out for delivery',
    time: 'Oct 10, 7:30 AM',
    description: 'On the vehicle for delivery in Seattle, WA'
  },
  {
    id: 'delivered',
    title: 'Delivered',
    time: 'Oct 10, 12:52 PM',
    description: 'Handed to resident at the front desk'
  }
]

const OrderSummaryPage = () => {
  return (
    <OrderSummary
      orderNumber='LMN-2026-45118'
      deliveredOn='Oct 10, 2026'
      destination='Seattle, WA'
      customerEmail='noah.bennett@example.com'
      paymentLabel='Mastercard •••• 8317'
      items={items}
      shipping={0}
      promo={{ code: 'LOYALTY20', rate: 0.2 }}
      taxRate={0.101}
      carrier='FedEx Ground'
      trackingNumber='7712 4455 9187'
      tracking={tracking}
    />
  )
}

export default OrderSummaryPage
