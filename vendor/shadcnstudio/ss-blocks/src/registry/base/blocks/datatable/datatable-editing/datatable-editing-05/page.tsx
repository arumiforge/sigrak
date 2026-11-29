import { Card } from '@/components/ui/card'

import ProductCatalogTable, {
  type Product
} from '@/components/shadcn-studio/blocks/datatable-editing-05/datatable-editing-05'

const productData: Product[] = [
  {
    id: 'PR-1001',
    name: 'Wireless Noise-Cancelling Headphones',
    category: 'Electronics',
    price: 199.0,
    cost: 112.5,
    units: 1240,
    stock: 148,
    active: true
  },
  {
    id: 'PR-1002',
    name: 'Mechanical Keyboard K8',
    category: 'Electronics',
    price: 129.0,
    cost: 68.0,
    units: 860,
    stock: 96,
    active: true
  },
  {
    id: 'PR-1003',
    name: '4K Webcam Pro',
    category: 'Electronics',
    price: 89.0,
    cost: 46.0,
    units: 640,
    stock: 12,
    active: true
  },
  {
    id: 'PR-1004',
    name: 'Smart Fitness Band',
    category: 'Electronics',
    price: 59.0,
    cost: 28.5,
    units: 1520,
    stock: 190,
    active: true
  },
  {
    id: 'PR-1005',
    name: 'Organic Cotton Hoodie',
    category: 'Apparel',
    price: 64.0,
    cost: 27.0,
    units: 940,
    stock: 74,
    active: true
  },
  {
    id: 'PR-1006',
    name: 'Slim-Fit Denim Jacket',
    category: 'Apparel',
    price: 92.0,
    cost: 41.0,
    units: 380,
    stock: 18,
    active: true
  },
  {
    id: 'PR-1007',
    name: 'Merino Wool Beanie',
    category: 'Apparel',
    price: 28.0,
    cost: 9.5,
    units: 1180,
    stock: 160,
    active: true
  },
  {
    id: 'PR-1008',
    name: 'Everyday Running Tee',
    category: 'Apparel',
    price: 34.0,
    cost: 12.0,
    units: 1420,
    stock: 0,
    active: false
  },
  {
    id: 'PR-1009',
    name: 'Ceramic Pour-Over Set',
    category: 'Home',
    price: 48.0,
    cost: 19.0,
    units: 520,
    stock: 64,
    active: true
  },
  {
    id: 'PR-1010',
    name: 'Linen Duvet Cover',
    category: 'Home',
    price: 139.0,
    cost: 62.0,
    units: 290,
    stock: 41,
    active: true
  },
  {
    id: 'PR-1011',
    name: 'Bamboo Cutting Board',
    category: 'Home',
    price: 36.0,
    cost: 13.5,
    units: 760,
    stock: 120,
    active: true
  },
  {
    id: 'PR-1012',
    name: 'Scented Soy Candle',
    category: 'Home',
    price: 24.0,
    cost: 7.0,
    units: 1960,
    stock: 175,
    active: true
  },
  {
    id: 'PR-1013',
    name: 'Vitamin C Serum',
    category: 'Beauty',
    price: 38.0,
    cost: 11.0,
    units: 1380,
    stock: 88,
    active: true
  },
  {
    id: 'PR-1014',
    name: 'Mineral Sunscreen SPF 50',
    category: 'Beauty',
    price: 22.0,
    cost: 7.5,
    units: 1710,
    stock: 22,
    active: false
  },
  {
    id: 'PR-1015',
    name: 'Hydrating Face Mask',
    category: 'Beauty',
    price: 18.0,
    cost: 5.0,
    units: 2240,
    stock: 140,
    active: true
  },
  {
    id: 'PR-1016',
    name: 'Matte Lip Colour Set',
    category: 'Beauty',
    price: 32.0,
    cost: 10.5,
    units: 690,
    stock: 56,
    active: true
  },
  {
    id: 'PR-1017',
    name: 'Yoga Mat Pro',
    category: 'Sports',
    price: 58.0,
    cost: 21.0,
    units: 830,
    stock: 108,
    active: true
  },
  {
    id: 'PR-1018',
    name: 'Adjustable Dumbbell Pair',
    category: 'Sports',
    price: 189.0,
    cost: 97.0,
    units: 310,
    stock: 9,
    active: true
  },
  {
    id: 'PR-1019',
    name: 'Insulated Water Bottle',
    category: 'Sports',
    price: 29.0,
    cost: 10.0,
    units: 2050,
    stock: 182,
    active: true
  },
  {
    id: 'PR-1020',
    name: 'Trail Running Backpack',
    category: 'Sports',
    price: 109.0,
    cost: 52.0,
    units: 420,
    stock: 35,
    active: true
  },
  {
    id: 'PR-1021',
    name: 'Wooden Building Blocks',
    category: 'Toys',
    price: 44.0,
    cost: 16.0,
    units: 910,
    stock: 132,
    active: true
  },
  {
    id: 'PR-1022',
    name: 'Remote Control Rover',
    category: 'Toys',
    price: 79.0,
    cost: 38.0,
    units: 470,
    stock: 0,
    active: false
  },
  {
    id: 'PR-1023',
    name: 'Magnetic Puzzle Cubes',
    category: 'Toys',
    price: 26.0,
    cost: 8.0,
    units: 1330,
    stock: 154,
    active: true
  },
  {
    id: 'PR-1024',
    name: 'Plush Dino Companion',
    category: 'Toys',
    price: 21.0,
    cost: 6.5,
    units: 1540,
    stock: 47,
    active: true
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <ProductCatalogTable data={productData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
