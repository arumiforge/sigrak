import { Card } from '@/components/ui/card'

import PayoutDatatable, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-example-01/datatable-example-01'

const payoutData: Item[] = [
  {
    id: '1',
    payoutId: 'PO-51001',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    avatarFallback: 'JA',
    name: 'Jack Alfredo',
    amount: 3200.0,
    date: 'Sep 01, 2026',
    status: 'paid',
    email: 'jack@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  },
  {
    id: '2',
    payoutId: 'PO-51002',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    avatarFallback: 'MG',
    name: 'Maria Gonzalez',
    amount: 2850.5,
    date: 'Sep 03, 2026',
    status: 'scheduled',
    email: 'maria.g@shadcnstudio.com',
    paymentMethod: 'paypal'
  },
  {
    id: '3',
    payoutId: 'PO-51003',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    avatarFallback: 'JD',
    name: 'John Doe',
    amount: 4500.0,
    date: 'Sep 05, 2026',
    status: 'paid',
    email: 'john.doe@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  },
  {
    id: '4',
    payoutId: 'PO-51004',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    avatarFallback: 'EC',
    name: 'Emily Carter',
    amount: 3980.0,
    date: 'Sep 08, 2026',
    status: 'on-hold',
    email: 'emily.carter@shadcnstudio.com',
    paymentMethod: 'paypal'
  },
  {
    id: '5',
    payoutId: 'PO-51005',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    avatarFallback: 'DL',
    name: 'David Lee',
    amount: 5230.16,
    date: 'Sep 10, 2026',
    status: 'paid',
    email: 'david.lee@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  },
  {
    id: '6',
    payoutId: 'PO-51006',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
    avatarFallback: 'SP',
    name: 'Sophia Patel',
    amount: 2100.0,
    date: 'Sep 12, 2026',
    status: 'failed',
    email: 'sophia.patel@shadcnstudio.com',
    paymentMethod: 'paypal'
  },
  {
    id: '7',
    payoutId: 'PO-51007',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
    avatarFallback: 'RW',
    name: 'Robert Wilson',
    amount: 3675.25,
    date: 'Sep 15, 2026',
    status: 'paid',
    email: 'robert.wilson@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  },
  {
    id: '8',
    payoutId: 'PO-51008',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
    avatarFallback: 'LM',
    name: 'Lisa Martinez',
    amount: 2450.8,
    date: 'Sep 17, 2026',
    status: 'scheduled',
    email: 'lisa.martinez@shadcnstudio.com',
    paymentMethod: 'paypal'
  },
  {
    id: '9',
    payoutId: 'PO-51009',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
    avatarFallback: 'MT',
    name: 'Michael Thompson',
    amount: 4890.9,
    date: 'Sep 19, 2026',
    status: 'paid',
    email: 'michael.thompson@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  },
  {
    id: '10',
    payoutId: 'PO-51010',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
    avatarFallback: 'AJ',
    name: 'Amanda Johnson',
    amount: 1950.5,
    date: 'Sep 22, 2026',
    status: 'on-hold',
    email: 'amanda.johnson@shadcnstudio.com',
    paymentMethod: 'paypal'
  },
  {
    id: '11',
    payoutId: 'PO-51011',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-83.png',
    avatarFallback: 'KB',
    name: 'Kevin Brown',
    amount: 6200.75,
    date: 'Sep 24, 2026',
    status: 'paid',
    email: 'kevin.brown@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  },
  {
    id: '12',
    payoutId: 'PO-51012',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
    avatarFallback: 'SD',
    name: 'Sarah Davis',
    amount: 3120.2,
    date: 'Sep 26, 2026',
    status: 'failed',
    email: 'sarah.davis@shadcnstudio.com',
    paymentMethod: 'paypal'
  },
  {
    id: '13',
    payoutId: 'PO-51013',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-88.png',
    avatarFallback: 'CG',
    name: 'Christopher Garcia',
    amount: 2985.45,
    date: 'Sep 29, 2026',
    status: 'scheduled',
    email: 'christopher.garcia@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  },
  {
    id: '14',
    payoutId: 'PO-51014',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
    avatarFallback: 'JR',
    name: 'Jennifer Rodriguez',
    amount: 4450.3,
    date: 'Oct 01, 2026',
    status: 'paid',
    email: 'jennifer.rodriguez@shadcnstudio.com',
    paymentMethod: 'paypal'
  },
  {
    id: '15',
    payoutId: 'PO-51015',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
    avatarFallback: 'DM',
    name: 'Daniel Miller',
    amount: 1875.75,
    date: 'Oct 03, 2026',
    status: 'on-hold',
    email: 'daniel.miller@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  },
  {
    id: '16',
    payoutId: 'PO-51016',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
    avatarFallback: 'NW',
    name: 'Nicole White',
    amount: 5340.1,
    date: 'Oct 06, 2026',
    status: 'paid',
    email: 'nicole.white@shadcnstudio.com',
    paymentMethod: 'paypal'
  },
  {
    id: '17',
    payoutId: 'PO-51017',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-90.png',
    avatarFallback: 'AL',
    name: 'Anthony Lopez',
    amount: 2790.85,
    date: 'Oct 08, 2026',
    status: 'failed',
    email: 'anthony.lopez@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  },
  {
    id: '18',
    payoutId: 'PO-51018',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
    avatarFallback: 'MH',
    name: 'Michelle Harris',
    amount: 3560.5,
    date: 'Oct 10, 2026',
    status: 'scheduled',
    email: 'michelle.harris@shadcnstudio.com',
    paymentMethod: 'paypal'
  },
  {
    id: '19',
    payoutId: 'PO-51019',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-93.png',
    avatarFallback: 'JC',
    name: 'James Clark',
    amount: 1990.95,
    date: 'Oct 13, 2026',
    status: 'paid',
    email: 'james.clark@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  },
  {
    id: '20',
    payoutId: 'PO-51020',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png',
    avatarFallback: 'RL',
    name: 'Rachel Lewis',
    amount: 6120.25,
    date: 'Oct 15, 2026',
    status: 'on-hold',
    email: 'rachel.lewis@shadcnstudio.com',
    paymentMethod: 'paypal'
  },
  {
    id: '21',
    payoutId: 'PO-51021',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    avatarFallback: 'TY',
    name: 'Thomas Young',
    amount: 3450.6,
    date: 'Oct 17, 2026',
    status: 'paid',
    email: 'thomas.young@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  },
  {
    id: '22',
    payoutId: 'PO-51022',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    avatarFallback: 'SB',
    name: 'Stephanie Brown',
    amount: 2680.3,
    date: 'Oct 20, 2026',
    status: 'scheduled',
    email: 'stephanie.brown@shadcnstudio.com',
    paymentMethod: 'paypal'
  },
  {
    id: '23',
    payoutId: 'PO-51023',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    avatarFallback: 'BM',
    name: 'Brandon Moore',
    amount: 2925.75,
    date: 'Oct 22, 2026',
    status: 'failed',
    email: 'brandon.moore@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  },
  {
    id: '24',
    payoutId: 'PO-51024',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    avatarFallback: 'KT',
    name: 'Kelly Taylor',
    amount: 6980.5,
    date: 'Oct 24, 2026',
    status: 'paid',
    email: 'kelly.taylor@shadcnstudio.com',
    paymentMethod: 'paypal'
  },
  {
    id: '25',
    payoutId: 'PO-51025',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    avatarFallback: 'MA',
    name: 'Mark Anderson',
    amount: 2340.2,
    date: 'Oct 27, 2026',
    status: 'on-hold',
    email: 'mark.anderson@shadcnstudio.com',
    paymentMethod: 'bank-transfer'
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <PayoutDatatable data={payoutData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
