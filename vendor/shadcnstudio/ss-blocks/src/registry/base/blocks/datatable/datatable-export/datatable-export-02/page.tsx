import { Card } from '@/components/ui/card'

import OrdersDatatable, { type Order } from '@/components/shadcn-studio/blocks/datatable-export-02/datatable-export-02'

const ordersData: Order[] = [
  {
    id: 'ord-01',
    orderNumber: 'ORD-2301',
    customer: 'Spice Route Café',
    itemCount: 11,
    amount: 16600,
    status: 'pending',
    orderDate: new Date('2026-09-23')
  },
  {
    id: 'ord-02',
    orderNumber: 'ORD-2302',
    customer: 'Blue Ocean Traders',
    itemCount: 1,
    amount: 24700,
    status: 'overdue',
    orderDate: new Date('2026-08-31')
  },
  {
    id: 'ord-03',
    orderNumber: 'ORD-2303',
    customer: 'Green Leaf Mart',
    itemCount: 7,
    amount: 15400,
    status: 'paid',
    orderDate: new Date('2026-09-01')
  },
  {
    id: 'ord-04',
    orderNumber: 'ORD-2304',
    customer: 'Sunrise Bakery',
    itemCount: 1,
    amount: 6100,
    status: 'refunded',
    orderDate: new Date('2026-10-04')
  },
  {
    id: 'ord-05',
    orderNumber: 'ORD-2305',
    customer: 'Urban Grocer',
    itemCount: 3,
    amount: 22400,
    status: 'refunded',
    orderDate: new Date('2026-09-02')
  },
  {
    id: 'ord-06',
    orderNumber: 'ORD-2306',
    customer: 'Coastal Foods Co.',
    itemCount: 3,
    amount: 11200,
    status: 'pending',
    orderDate: new Date('2026-09-19')
  },
  {
    id: 'ord-07',
    orderNumber: 'ORD-2307',
    customer: 'Maple & Co.',
    itemCount: 10,
    amount: 3500,
    status: 'paid',
    orderDate: new Date('2026-09-03')
  },
  {
    id: 'ord-08',
    orderNumber: 'ORD-2308',
    customer: 'Riverside Deli',
    itemCount: 14,
    amount: 14800,
    status: 'refunded',
    orderDate: new Date('2026-09-18')
  },
  {
    id: 'ord-09',
    orderNumber: 'ORD-2309',
    customer: 'Golden Harvest Store',
    itemCount: 2,
    amount: 5100,
    status: 'paid',
    orderDate: new Date('2026-08-25')
  },
  {
    id: 'ord-10',
    orderNumber: 'ORD-2310',
    customer: 'Nimbus Retail',
    itemCount: 11,
    amount: 15100,
    status: 'paid',
    orderDate: new Date('2026-08-31')
  },
  {
    id: 'ord-11',
    orderNumber: 'ORD-2311',
    customer: 'Clover Supermart',
    itemCount: 2,
    amount: 10000,
    status: 'pending',
    orderDate: new Date('2026-09-25')
  },
  {
    id: 'ord-12',
    orderNumber: 'ORD-2312',
    customer: 'Shanti Provisions',
    itemCount: 2,
    amount: 18700,
    status: 'paid',
    orderDate: new Date('2026-09-02')
  },
  {
    id: 'ord-13',
    orderNumber: 'ORD-2313',
    customer: 'Everyday Essentials',
    itemCount: 10,
    amount: 2000,
    status: 'overdue',
    orderDate: new Date('2026-09-01')
  },
  {
    id: 'ord-14',
    orderNumber: 'ORD-2314',
    customer: 'Vikram Wholesale',
    itemCount: 11,
    amount: 13200,
    status: 'paid',
    orderDate: new Date('2026-09-24')
  },
  {
    id: 'ord-15',
    orderNumber: 'ORD-2315',
    customer: 'Lotus Traders',
    itemCount: 13,
    amount: 11400,
    status: 'pending',
    orderDate: new Date('2026-09-03')
  },
  {
    id: 'ord-16',
    orderNumber: 'ORD-2316',
    customer: 'Evergreen Mart',
    itemCount: 10,
    amount: 12400,
    status: 'overdue',
    orderDate: new Date('2026-09-17')
  },
  {
    id: 'ord-17',
    orderNumber: 'ORD-2317',
    customer: 'Harborline Foods',
    itemCount: 5,
    amount: 9700,
    status: 'paid',
    orderDate: new Date('2026-09-08')
  },
  {
    id: 'ord-18',
    orderNumber: 'ORD-2318',
    customer: 'Prime Grocers',
    itemCount: 3,
    amount: 20800,
    status: 'paid',
    orderDate: new Date('2026-09-22')
  },
  {
    id: 'ord-19',
    orderNumber: 'ORD-2319',
    customer: 'Meadow Fresh',
    itemCount: 4,
    amount: 20400,
    status: 'pending',
    orderDate: new Date('2026-08-24')
  },
  {
    id: 'ord-20',
    orderNumber: 'ORD-2320',
    customer: 'Silverline Stores',
    itemCount: 5,
    amount: 15200,
    status: 'paid',
    orderDate: new Date('2026-10-02')
  },
  {
    id: 'ord-21',
    orderNumber: 'ORD-2321',
    customer: 'Anand Kirana',
    itemCount: 6,
    amount: 13100,
    status: 'paid',
    orderDate: new Date('2026-09-04')
  },
  {
    id: 'ord-22',
    orderNumber: 'ORD-2322',
    customer: 'Bluebell Foods',
    itemCount: 5,
    amount: 11900,
    status: 'overdue',
    orderDate: new Date('2026-08-22')
  },
  {
    id: 'ord-23',
    orderNumber: 'ORD-2323',
    customer: 'Crestview Traders',
    itemCount: 2,
    amount: 2300,
    status: 'pending',
    orderDate: new Date('2026-08-30')
  },
  {
    id: 'ord-24',
    orderNumber: 'ORD-2324',
    customer: 'Sapphire Mart',
    itemCount: 3,
    amount: 11200,
    status: 'paid',
    orderDate: new Date('2026-09-05')
  },
  {
    id: 'ord-25',
    orderNumber: 'ORD-2325',
    customer: 'Horizon Supplies',
    itemCount: 3,
    amount: 9200,
    status: 'paid',
    orderDate: new Date('2026-08-20')
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <Card className='mx-auto w-full py-0'>
          <OrdersDatatable data={ordersData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
