import OrderSummary from '@/components/shadcn-studio/blocks/order-summary-06/order-summary-06'

const items = [
  {
    id: 'ultra-smartwatch',
    brand: 'Lumen',
    name: 'Ultra Smartwatch',
    variant: 'Midnight · 49mm',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/order-summary/image-14.png',
    price: 399,
    quantity: 1
  },
  {
    id: 'braided-solo-loop',
    brand: 'Lumen',
    name: 'Braided Solo Loop Band',
    variant: 'Lake Green · Size 6',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/order-summary/image-13.png',
    price: 99,
    quantity: 1
  },
  {
    id: 'usb-c-power-adapter',
    brand: 'Lumen',
    name: '20W USB-C Power Adapter',
    variant: 'White · USB-C',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/order-summary/image-15.png',
    price: 19,
    quantity: 2
  }
]

const OrderSummaryPage = () => {
  return (
    <OrderSummary
      orderNumber='LMN-2026-47391'
      receiptNumber='RCT-2026-094837'
      date='Oct 9, 2026'
      customerName='Amelia Carter'
      customerEmail='amelia.carter@example.com'
      address={{
        street: '42 Maple Street, Suite 5B',
        city: 'Austin, TX 78701',
        country: 'United States'
      }}
      payment={{ method: 'Mastercard', last4: '8317', expires: '11 / 27', chargedAt: 'Oct 9, 2026 at 4:18 PM' }}
      items={items}
      shipping={9.5}
      promo={{ code: 'SPRING10', rate: 0.1 }}
      taxRate={0.0825}
      delivery={{
        carrier: 'FedEx Ground',
        service: 'Standard, 2 - 4 business days',
        estimate: 'Oct 13 - Oct 15, 2026',
        tracking: '7712 4455 9021',
        currentStep: 1,
        steps: ['Confirmed', 'Packed', 'Shipped', 'Delivered']
      }}
    />
  )
}

export default OrderSummaryPage
