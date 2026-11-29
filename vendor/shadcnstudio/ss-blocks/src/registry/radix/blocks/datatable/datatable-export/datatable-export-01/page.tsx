import { Card } from '@/components/ui/card'

import InventoryDatatable, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-export-01/datatable-export-01'

const now = Date.now()
const hrsAgo = (h: number) => new Date(now - h * 3_600_000)

const inventoryData: Item[] = [
  {
    id: 'inv-01',
    name: 'Chicken',
    category: 'Proteins',
    unit: 'kg',
    pricePerUnit: 240,
    currentStock: 45,
    minStock: 20,
    maxStock: 100,
    lastUpdatedAt: hrsAgo(2)
  },
  {
    id: 'inv-02',
    name: 'Paneer',
    category: 'Proteins',
    unit: 'kg',
    pricePerUnit: 380,
    currentStock: 8,
    minStock: 10,
    maxStock: 30,
    lastUpdatedAt: hrsAgo(2)
  },
  {
    id: 'inv-03',
    name: 'Mutton',
    category: 'Proteins',
    unit: 'kg',
    pricePerUnit: 780,
    currentStock: 12,
    minStock: 15,
    maxStock: 40,
    lastUpdatedAt: hrsAgo(3)
  },
  {
    id: 'inv-04',
    name: 'Eggs',
    category: 'Proteins',
    unit: 'pcs',
    pricePerUnit: 7,
    currentStock: 120,
    minStock: 50,
    maxStock: 300,
    lastUpdatedAt: hrsAgo(1)
  },
  {
    id: 'inv-05',
    name: 'Fish (Rohu)',
    category: 'Proteins',
    unit: 'kg',
    pricePerUnit: 220,
    currentStock: 6,
    minStock: 10,
    maxStock: 25,
    lastUpdatedAt: hrsAgo(4)
  },
  {
    id: 'inv-06',
    name: 'Basmati Rice',
    category: 'Grains',
    unit: 'kg',
    pricePerUnit: 110,
    currentStock: 80,
    minStock: 30,
    maxStock: 150,
    lastUpdatedAt: hrsAgo(2)
  },
  {
    id: 'inv-07',
    name: 'Maida (Flour)',
    category: 'Grains',
    unit: 'kg',
    pricePerUnit: 45,
    currentStock: 40,
    minStock: 25,
    maxStock: 100,
    lastUpdatedAt: hrsAgo(2)
  },
  {
    id: 'inv-08',
    name: 'Wheat Flour',
    category: 'Grains',
    unit: 'kg',
    pricePerUnit: 48,
    currentStock: 60,
    minStock: 20,
    maxStock: 100,
    lastUpdatedAt: hrsAgo(5)
  },
  {
    id: 'inv-09',
    name: 'Semolina',
    category: 'Grains',
    unit: 'kg',
    pricePerUnit: 55,
    currentStock: 15,
    minStock: 10,
    maxStock: 50,
    lastUpdatedAt: hrsAgo(6)
  },
  {
    id: 'inv-10',
    name: 'Tomatoes',
    category: 'Vegetables',
    unit: 'kg',
    pricePerUnit: 40,
    currentStock: 18,
    minStock: 10,
    maxStock: 50,
    lastUpdatedAt: hrsAgo(2)
  },
  {
    id: 'inv-11',
    name: 'Onions',
    category: 'Vegetables',
    unit: 'kg',
    pricePerUnit: 35,
    currentStock: 35,
    minStock: 20,
    maxStock: 80,
    lastUpdatedAt: hrsAgo(2)
  },
  {
    id: 'inv-12',
    name: 'Potatoes',
    category: 'Vegetables',
    unit: 'kg',
    pricePerUnit: 30,
    currentStock: 25,
    minStock: 15,
    maxStock: 60,
    lastUpdatedAt: hrsAgo(3)
  },
  {
    id: 'inv-13',
    name: 'Capsicum',
    category: 'Vegetables',
    unit: 'kg',
    pricePerUnit: 90,
    currentStock: 0,
    minStock: 5,
    maxStock: 20,
    lastUpdatedAt: hrsAgo(8)
  },
  {
    id: 'inv-14',
    name: 'Garlic',
    category: 'Vegetables',
    unit: 'kg',
    pricePerUnit: 160,
    currentStock: 3,
    minStock: 5,
    maxStock: 15,
    lastUpdatedAt: hrsAgo(2)
  },
  {
    id: 'inv-15',
    name: 'Ginger',
    category: 'Vegetables',
    unit: 'kg',
    pricePerUnit: 120,
    currentStock: 4,
    minStock: 3,
    maxStock: 12,
    lastUpdatedAt: hrsAgo(2)
  },
  {
    id: 'inv-16',
    name: 'Butter',
    category: 'Dairy',
    unit: 'kg',
    pricePerUnit: 560,
    currentStock: 3,
    minStock: 5,
    maxStock: 20,
    lastUpdatedAt: hrsAgo(2)
  },
  {
    id: 'inv-17',
    name: 'Cream',
    category: 'Dairy',
    unit: 'ltr',
    pricePerUnit: 320,
    currentStock: 7,
    minStock: 5,
    maxStock: 20,
    lastUpdatedAt: hrsAgo(2)
  },
  {
    id: 'inv-18',
    name: 'Milk',
    category: 'Dairy',
    unit: 'ltr',
    pricePerUnit: 68,
    currentStock: 15,
    minStock: 20,
    maxStock: 50,
    lastUpdatedAt: hrsAgo(1)
  },
  {
    id: 'inv-19',
    name: 'Cheese',
    category: 'Dairy',
    unit: 'kg',
    pricePerUnit: 620,
    currentStock: 2,
    minStock: 3,
    maxStock: 10,
    lastUpdatedAt: hrsAgo(3)
  },
  {
    id: 'inv-20',
    name: 'Yogurt',
    category: 'Dairy',
    unit: 'kg',
    pricePerUnit: 90,
    currentStock: 8,
    minStock: 5,
    maxStock: 25,
    lastUpdatedAt: hrsAgo(2)
  },
  {
    id: 'inv-21',
    name: 'Cooking Oil',
    category: 'Essentials',
    unit: 'ltr',
    pricePerUnit: 165,
    currentStock: 22,
    minStock: 20,
    maxStock: 60,
    lastUpdatedAt: hrsAgo(2)
  },
  {
    id: 'inv-22',
    name: 'Sugar',
    category: 'Essentials',
    unit: 'kg',
    pricePerUnit: 48,
    currentStock: 18,
    minStock: 10,
    maxStock: 40,
    lastUpdatedAt: hrsAgo(4)
  },
  {
    id: 'inv-23',
    name: 'Salt',
    category: 'Essentials',
    unit: 'kg',
    pricePerUnit: 22,
    currentStock: 0,
    minStock: 5,
    maxStock: 20,
    lastUpdatedAt: hrsAgo(10)
  },
  {
    id: 'inv-24',
    name: 'Mangoes',
    category: 'Fruits',
    unit: 'kg',
    pricePerUnit: 180,
    currentStock: 0,
    minStock: 10,
    maxStock: 30,
    lastUpdatedAt: hrsAgo(12)
  },
  {
    id: 'inv-25',
    name: 'Lemons',
    category: 'Fruits',
    unit: 'kg',
    pricePerUnit: 60,
    currentStock: 8,
    minStock: 5,
    maxStock: 20,
    lastUpdatedAt: hrsAgo(2)
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <Card className='mx-auto w-full py-0'>
          <InventoryDatatable data={inventoryData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
