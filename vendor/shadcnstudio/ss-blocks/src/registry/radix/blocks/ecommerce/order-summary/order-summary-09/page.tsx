import OrderSummary from '@/components/shadcn-studio/blocks/order-summary-09/order-summary-09'

const items = [
  { id: 'field-shell-jacket', name: 'Field Shell Jacket', variant: 'Olive · M', price: 185, quantity: 1 },
  { id: 'compass-down-vest', name: 'Compass Down Vest', variant: 'Slate · M', price: 228, quantity: 1 },
  { id: 'linen-field-shirt', name: 'Linen Field Shirt', variant: 'Sand · M', price: 128, quantity: 2 }
]

const OrderSummaryPage = () => {
  return (
    <OrderSummary
      storeName='Halden'
      storeDomain='halden.shop'
      receiptNumber='RCT-2026-018042'
      orderNumber='HLD-2026-18042'
      date='May 18, 2026'
      customerEmail='jordan@example.com'
      customerName='Jordan Reeves'
      address={['180 Bedford Avenue, Apt 4F', 'Brooklyn, NY 11211', 'United States']}
      payment={{ method: 'Visa', last4: '4242', chargedAt: 'May 18, 2026 at 9:42 AM' }}
      tracking={{ carrier: 'UPS Ground', number: '1Z999AA10123456784', arrival: 'May 22 to May 25' }}
      items={items}
      shipping={12}
      promo={{ code: 'WELCOME15', rate: 0.15 }}
      taxRate={0.0825}
    />
  )
}

export default OrderSummaryPage
