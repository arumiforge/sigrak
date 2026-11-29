import { Card } from '@/components/ui/card'

import PinDatatable, { type Item } from '@/components/shadcn-studio/blocks/datatable-example-05/datatable-example-05'

const img = (n: number) => `https://cdn.shadcnstudio.com/ss-assets/products/product-${((n - 1) % 10) + 1}.png`

const productData: Item[] = [
  {
    id: 'prd-01',
    name: 'Ergonomic Lounge Chair',
    shortDescription: 'Molded seat · Wood legs',
    image: img(1),
    sku: 'HG-001',
    category: 'Home & Garden',
    onHand: 147,
    reserved: 6,
    price: 89,
    status: 'active'
  },
  {
    id: 'prd-02',
    name: 'Retro High-Top Sneakers',
    shortDescription: 'Leather upper · Rubber sole',
    image: img(2),
    sku: 'SPT-002',
    category: 'Sports',
    onHand: 12,
    reserved: 0,
    price: 199,
    status: 'low-stock'
  },
  {
    id: 'prd-03',
    name: 'Flagship Smartphone X9',
    shortDescription: '6.5" display · 5G ready',
    image: img(3),
    sku: 'ELE-003',
    category: 'Electronics',
    onHand: 64,
    reserved: 4,
    price: 45,
    status: 'active'
  },
  {
    id: 'prd-04',
    name: 'Handheld Gaming Console',
    shortDescription: '7-inch display · Detachable controllers',
    image: img(4),
    sku: 'ELE-004',
    category: 'Electronics',
    onHand: 14,
    reserved: 1,
    price: 139,
    status: 'low-stock'
  },
  {
    id: 'prd-05',
    name: 'Wireless Mouse Pro',
    shortDescription: 'Bluetooth · 6-month battery',
    image: img(5),
    sku: 'ELE-005',
    category: 'Electronics',
    onHand: 46,
    reserved: 3,
    price: 299,
    status: 'archived'
  },
  {
    id: 'prd-06',
    name: 'Smart Watch Ultra',
    shortDescription: 'Always-on display · GPS',
    image: img(6),
    sku: 'ELE-006',
    category: 'Electronics',
    onHand: 88,
    reserved: 5,
    price: 59,
    status: 'active'
  },
  {
    id: 'prd-07',
    name: 'Pro Max Smartphone',
    shortDescription: 'Triple camera · 256GB storage',
    image: img(7),
    sku: 'ELE-007',
    category: 'Electronics',
    onHand: 64,
    reserved: 4,
    price: 89,
    status: 'active'
  },
  {
    id: 'prd-08',
    name: 'Classic Leather Watch',
    shortDescription: 'Stainless case · Leather strap',
    image: img(8),
    sku: 'CLO-008',
    category: 'Clothing',
    onHand: 120,
    reserved: 6,
    price: 24,
    status: 'archived'
  },
  {
    id: 'prd-09',
    name: 'Ultrabook Laptop 13"',
    shortDescription: 'Aluminum body · All-day battery',
    image: img(9),
    sku: 'ELE-009',
    category: 'Electronics',
    onHand: 0,
    reserved: 0,
    price: 38,
    status: 'out-of-stock'
  },
  {
    id: 'prd-10',
    name: 'Aviator Sunglasses',
    shortDescription: 'UV400 · Polarized lenses',
    image: img(10),
    sku: 'CLO-010',
    category: 'Clothing',
    onHand: 0,
    reserved: 0,
    price: 120,
    status: 'out-of-stock'
  },
  {
    id: 'prd-11',
    name: 'Modern Accent Chair',
    shortDescription: 'Mid-century design · Walnut frame',
    image: img(1),
    sku: 'HG-011',
    category: 'Home & Garden',
    onHand: 88,
    reserved: 3,
    price: 45,
    status: 'active'
  },
  {
    id: 'prd-12',
    name: 'Trail Running Shoes',
    shortDescription: 'Grippy outsole · Breathable mesh',
    image: img(2),
    sku: 'SPT-012',
    category: 'Sports',
    onHand: 8,
    reserved: 0,
    price: 54,
    status: 'low-stock'
  },
  {
    id: 'prd-13',
    name: 'Smartphone Lite 5G',
    shortDescription: '6.1" display · Dual SIM',
    image: img(3),
    sku: 'ELE-013',
    category: 'Electronics',
    onHand: 75,
    reserved: 8,
    price: 49,
    status: 'active'
  },
  {
    id: 'prd-14',
    name: 'Portable Game Console',
    shortDescription: 'OLED screen · 64GB storage',
    image: img(4),
    sku: 'ELE-014',
    category: 'Electronics',
    onHand: 30,
    reserved: 2,
    price: 129,
    status: 'active'
  },
  {
    id: 'prd-15',
    name: 'Ergonomic Wireless Mouse',
    shortDescription: 'Vertical grip · USB receiver',
    image: img(5),
    sku: 'ELE-015',
    category: 'Electronics',
    onHand: 5,
    reserved: 0,
    price: 39,
    status: 'low-stock'
  },
  {
    id: 'prd-16',
    name: 'Fitness Smart Watch',
    shortDescription: 'Heart-rate · Sleep tracking',
    image: img(6),
    sku: 'ELE-016',
    category: 'Electronics',
    onHand: 22,
    reserved: 1,
    price: 79,
    status: 'active'
  },
  {
    id: 'prd-17',
    name: 'Business Smartphone',
    shortDescription: 'Secure enclave · Dual eSIM',
    image: img(7),
    sku: 'ELE-017',
    category: 'Electronics',
    onHand: 90,
    reserved: 5,
    price: 19,
    status: 'active'
  },
  {
    id: 'prd-18',
    name: 'Chronograph Dress Watch',
    shortDescription: 'Sapphire crystal · Steel band',
    image: img(8),
    sku: 'CLO-018',
    category: 'Clothing',
    onHand: 40,
    reserved: 2,
    price: 99,
    status: 'active'
  },
  {
    id: 'prd-19',
    name: 'Business Laptop 15"',
    shortDescription: 'Backlit keyboard · Fingerprint unlock',
    image: img(9),
    sku: 'ELE-019',
    category: 'Electronics',
    onHand: 0,
    reserved: 0,
    price: 34,
    status: 'out-of-stock'
  },
  {
    id: 'prd-20',
    name: 'Polarized Sport Sunglasses',
    shortDescription: 'Shatterproof · Anti-glare',
    image: img(10),
    sku: 'CLO-020',
    category: 'Clothing',
    onHand: 55,
    reserved: 3,
    price: 29,
    status: 'active'
  },
  {
    id: 'prd-21',
    name: 'Outdoor Patio Chair',
    shortDescription: 'Weatherproof · Stackable',
    image: img(1),
    sku: 'HG-021',
    category: 'Home & Garden',
    onHand: 10,
    reserved: 1,
    price: 149,
    status: 'low-stock'
  },
  {
    id: 'prd-22',
    name: 'Everyday Casual Sneakers',
    shortDescription: 'Cushioned sole · Slip-on',
    image: img(2),
    sku: 'SPT-022',
    category: 'Sports',
    onHand: 60,
    reserved: 2,
    price: 19,
    status: 'active'
  },
  {
    id: 'prd-23',
    name: 'Compact Smartphone Mini',
    shortDescription: '5.4" display · 128GB',
    image: img(3),
    sku: 'ELE-023',
    category: 'Electronics',
    onHand: 0,
    reserved: 0,
    price: 24,
    status: 'archived'
  },
  {
    id: 'prd-24',
    name: 'Gaming Console Dock Kit',
    shortDescription: 'HDMI dock · Extra controller',
    image: img(4),
    sku: 'ELE-024',
    category: 'Electronics',
    onHand: 25,
    reserved: 1,
    price: 69,
    status: 'active'
  },
  {
    id: 'prd-25',
    name: 'Silent Click Wireless Mouse',
    shortDescription: 'Noiseless buttons · 2.4GHz',
    image: img(5),
    sku: 'ELE-025',
    category: 'Electronics',
    onHand: 9,
    reserved: 0,
    price: 229,
    status: 'low-stock'
  },
  {
    id: 'prd-26',
    name: 'Smart Watch SE',
    shortDescription: 'Lightweight · 18h battery',
    image: img(6),
    sku: 'ELE-026',
    category: 'Electronics',
    onHand: 48,
    reserved: 3,
    price: 32,
    status: 'active'
  },
  {
    id: 'prd-27',
    name: 'Rugged Smartphone',
    shortDescription: 'IP68 rated · Shockproof',
    image: img(7),
    sku: 'ELE-027',
    category: 'Electronics',
    onHand: 0,
    reserved: 0,
    price: 27,
    status: 'out-of-stock'
  },
  {
    id: 'prd-28',
    name: 'Vintage Leather Watch',
    shortDescription: 'Hand-wound · Genuine leather',
    image: img(8),
    sku: 'CLO-028',
    category: 'Clothing',
    onHand: 15,
    reserved: 2,
    price: 89,
    status: 'active'
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <PinDatatable data={productData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
