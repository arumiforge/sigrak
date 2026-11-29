import { Card } from '@/components/ui/card'

import CouponDatatable, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-columns-01/datatable-columns-01'

const couponData: Item[] = [
  {
    id: 'cpn-01',
    code: 'DINE15',
    description: '15% off for dine-in orders',
    type: 'percentage',
    value: 15,
    minOrderValue: 6,
    isActive: true,
    usedCount: 201
  },
  {
    id: 'cpn-02',
    code: 'FLAT5',
    description: 'Flat $5 off on orders above $15',
    type: 'flat',
    value: 5,
    minOrderValue: 15,
    isActive: true,
    expiresAt: '2026-11-10',
    usageLimit: 500,
    usedCount: 89
  },
  {
    id: 'cpn-03',
    code: 'SAVE100',
    description: 'Flat $10 off on orders above $25',
    type: 'flat',
    value: 10,
    minOrderValue: 25,
    isActive: true,
    usageLimit: 200,
    usedCount: 34
  },
  {
    id: 'cpn-04',
    code: 'SUMMER30',
    description: '30% summer special — expired',
    type: 'percentage',
    value: 30,
    minOrderValue: 12,
    isActive: false,
    expiresAt: '2026-08-10',
    usedCount: 567
  },
  {
    id: 'cpn-05',
    code: 'WELCOME20',
    description: '20% off on your first order',
    type: 'percentage',
    value: 20,
    minOrderValue: 8,
    isActive: true,
    expiresAt: '2027-02-10',
    usageLimit: 1000,
    usedCount: 142
  },
  {
    id: 'cpn-06',
    code: 'HAPPYHOUR10',
    description: '10% off during happy hour (4-6 PM)',
    type: 'percentage',
    value: 10,
    minOrderValue: 5,
    isActive: true,
    usedCount: 318
  },
  {
    id: 'cpn-07',
    code: 'LOYALTY5',
    description: 'Flat $5 off for loyalty members',
    type: 'flat',
    value: 5,
    minOrderValue: 20,
    isActive: true,
    usageLimit: 300,
    usedCount: 54
  },
  {
    id: 'cpn-08',
    code: 'FESTIVE25',
    description: '25% off during festive season',
    type: 'percentage',
    value: 25,
    minOrderValue: 20,
    isActive: true,
    expiresAt: '2026-12-31',
    usageLimit: 400,
    usedCount: 176
  },
  {
    id: 'cpn-09',
    code: 'STUDENT10',
    description: '10% student discount with valid ID',
    type: 'percentage',
    value: 10,
    minOrderValue: 5,
    isActive: true,
    usedCount: 92
  },
  {
    id: 'cpn-10',
    code: 'WEEKEND20',
    description: '20% off on weekend orders',
    type: 'percentage',
    value: 20,
    minOrderValue: 10,
    isActive: true,
    expiresAt: '2026-12-27',
    usedCount: 245
  },
  {
    id: 'cpn-11',
    code: 'CLEARANCE40',
    description: '40% off clearance items — expired',
    type: 'percentage',
    value: 40,
    minOrderValue: 15,
    isActive: false,
    expiresAt: '2026-07-15',
    usedCount: 412
  },
  {
    id: 'cpn-12',
    code: 'FIRSTORDER',
    description: 'Flat $3 off on first app order',
    type: 'flat',
    value: 3,
    minOrderValue: 10,
    isActive: true,
    usedCount: 620
  },
  {
    id: 'cpn-13',
    code: 'BULKBUY',
    description: 'Flat $20 off on bulk catering orders',
    type: 'flat',
    value: 20,
    minOrderValue: 100,
    isActive: true,
    usageLimit: 50,
    usedCount: 12
  },
  {
    id: 'cpn-14',
    code: 'APP15',
    description: '15% off on in-app orders',
    type: 'percentage',
    value: 15,
    minOrderValue: 8,
    isActive: true,
    usedCount: 331
  },
  {
    id: 'cpn-15',
    code: 'REFER10',
    description: 'Flat $10 off for referred friends',
    type: 'flat',
    value: 10,
    minOrderValue: 30,
    isActive: true,
    usageLimit: 200,
    usedCount: 68
  },
  {
    id: 'cpn-16',
    code: 'SPRING15',
    description: '15% spring menu launch discount — expired',
    type: 'percentage',
    value: 15,
    minOrderValue: 10,
    isActive: false,
    expiresAt: '2026-05-01',
    usedCount: 289
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <CouponDatatable data={couponData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
