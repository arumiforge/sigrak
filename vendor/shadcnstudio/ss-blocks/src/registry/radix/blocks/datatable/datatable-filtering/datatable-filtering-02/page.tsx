import { Card } from '@/components/ui/card'

import InvoiceDatatable, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-filtering-02/datatable-filtering-02'

const invoiceData: Item[] = [
  {
    id: '5099',
    status: 'draft',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    fallback: 'JA',
    client: 'Jack Alfredo',
    field: 'UI/UX designer',
    total: 3120,
    issuedDate: new Date('2025-04-03'),
    dueDate: new Date('2025-05-03'),
    paymentMethod: 'bank-transfer',
    balance: 0
  },
  {
    id: '5008',
    status: 'paid',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    fallback: 'MG',
    client: 'Maria Gonzalez',
    field: 'Frontend developer',
    total: 1450,
    issuedDate: new Date('2025-05-12'),
    dueDate: new Date('2025-06-11'),
    paymentMethod: 'credit-card',
    balance: 0
  },
  {
    id: '5101',
    status: 'paid',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    fallback: 'JD',
    client: 'John Doe',
    field: 'Graphic designer',
    total: 1200,
    issuedDate: new Date('2025-06-26'),
    dueDate: new Date('2025-07-26'),
    paymentMethod: 'paypal',
    balance: 0
  },
  {
    id: '4586',
    status: 'downloaded',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    fallback: 'EC',
    client: 'Emily Carter',
    field: 'UI/UX designer',
    total: 2680,
    issuedDate: new Date('2025-07-05'),
    dueDate: new Date('2025-08-04'),
    paymentMethod: 'bank-transfer',
    balance: -78
  },
  {
    id: '4360',
    status: 'draft',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
    fallback: 'DL',
    client: 'David Lee',
    field: 'Backend developer',
    total: 3120,
    issuedDate: new Date('2025-08-07'),
    dueDate: new Date('2025-09-06'),
    paymentMethod: 'credit-card',
    balance: 0
  },
  {
    id: '5104',
    status: 'past due',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png',
    fallback: 'SP',
    client: 'Sophia Patel',
    field: 'Product manager',
    total: 1600,
    issuedDate: new Date('2025-08-26'),
    dueDate: new Date('2025-09-25'),
    paymentMethod: 'paypal',
    balance: 86
  },
  {
    id: '5201',
    status: 'paid',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png',
    fallback: 'MW',
    client: 'Michael Williams',
    field: 'Full Stack Developer',
    total: 2850,
    issuedDate: new Date('2025-01-15'),
    dueDate: new Date('2025-02-14'),
    paymentMethod: 'bank-transfer',
    balance: 0
  },
  {
    id: '4987',
    status: 'draft',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png',
    fallback: 'AB',
    client: 'Amanda Brown',
    field: 'Marketing Specialist',
    total: 1750,
    issuedDate: new Date('2025-02-20'),
    dueDate: new Date('2025-03-22'),
    paymentMethod: 'credit-card',
    balance: 0
  },
  {
    id: '5342',
    status: 'downloaded',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png',
    fallback: 'RJ',
    client: 'Robert Johnson',
    field: 'DevOps Engineer',
    total: 3500,
    issuedDate: new Date('2025-03-10'),
    dueDate: new Date('2025-04-09'),
    paymentMethod: 'paypal',
    balance: -120
  },
  {
    id: '4723',
    status: 'past due',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-83.png',
    fallback: 'LM',
    client: 'Lisa Miller',
    field: 'Data Analyst',
    total: 2200,
    issuedDate: new Date('2025-04-18'),
    dueDate: new Date('2025-05-18'),
    paymentMethod: 'bank-transfer',
    balance: 250
  },
  {
    id: '5445',
    status: 'paid',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png',
    fallback: 'TD',
    client: 'Thomas Davis',
    field: 'Mobile Developer',
    total: 4200,
    issuedDate: new Date('2025-05-22'),
    dueDate: new Date('2025-06-21'),
    paymentMethod: 'credit-card',
    balance: 0
  },
  {
    id: '4892',
    status: 'draft',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png',
    fallback: 'JW',
    client: 'Jennifer Wilson',
    field: 'UX Researcher',
    total: 1950,
    issuedDate: new Date('2025-06-14'),
    dueDate: new Date('2025-07-14'),
    paymentMethod: 'paypal',
    balance: 0
  },
  {
    id: '5667',
    status: 'downloaded',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png',
    fallback: 'CM',
    client: 'Christopher Moore',
    field: 'System Administrator',
    total: 2750,
    issuedDate: new Date('2025-07-08'),
    dueDate: new Date('2025-08-07'),
    paymentMethod: 'bank-transfer',
    balance: -95
  },
  {
    id: '4534',
    status: 'past due',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png',
    fallback: 'ST',
    client: 'Sarah Taylor',
    field: 'Content Writer',
    total: 1380,
    issuedDate: new Date('2025-01-28'),
    dueDate: new Date('2025-02-27'),
    paymentMethod: 'credit-card',
    balance: 180
  },
  {
    id: '5789',
    status: 'paid',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-88.png',
    fallback: 'MA',
    client: 'Matthew Anderson',
    field: 'Cloud Architect',
    total: 5600,
    issuedDate: new Date('2025-02-12'),
    dueDate: new Date('2025-03-14'),
    paymentMethod: 'paypal',
    balance: 0
  },
  {
    id: '4398',
    status: 'draft',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-89.png',
    fallback: 'KT',
    client: 'Karen Thompson',
    field: 'Business Analyst',
    total: 2100,
    issuedDate: new Date('2025-03-25'),
    dueDate: new Date('2025-04-24'),
    paymentMethod: 'bank-transfer',
    balance: 0
  },
  {
    id: '5923',
    status: 'downloaded',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-90.png',
    fallback: 'JG',
    client: 'James Garcia',
    field: 'Security Engineer',
    total: 3800,
    issuedDate: new Date('2025-04-30'),
    dueDate: new Date('2025-05-30'),
    paymentMethod: 'credit-card',
    balance: -200
  },
  {
    id: '4672',
    status: 'past due',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-91.png',
    fallback: 'NH',
    client: 'Nancy Harris',
    field: 'QA Engineer',
    total: 1850,
    issuedDate: new Date('2025-05-16'),
    dueDate: new Date('2025-06-15'),
    paymentMethod: 'paypal',
    balance: 320
  },
  {
    id: '5234',
    status: 'paid',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png',
    fallback: 'DM',
    client: 'Daniel Martinez',
    field: 'Software Architect',
    total: 4800,
    issuedDate: new Date('2025-06-09'),
    dueDate: new Date('2025-07-09'),
    paymentMethod: 'bank-transfer',
    balance: 0
  },
  {
    id: '4756',
    status: 'draft',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-93.png',
    fallback: 'ER',
    client: 'Elizabeth Rodriguez',
    field: 'Product Designer',
    total: 2650,
    issuedDate: new Date('2025-07-21'),
    dueDate: new Date('2025-08-20'),
    paymentMethod: 'credit-card',
    balance: 0
  },
  {
    id: '5456',
    status: 'downloaded',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png',
    fallback: 'AL',
    client: 'Andrew Lopez',
    field: 'Technical Lead',
    total: 5200,
    issuedDate: new Date('2025-08-03'),
    dueDate: new Date('2025-09-02'),
    paymentMethod: 'paypal',
    balance: -150
  },
  {
    id: '4823',
    status: 'past due',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png',
    fallback: 'MH',
    client: 'Michelle Hill',
    field: 'Scrum Master',
    total: 2400,
    issuedDate: new Date('2025-01-11'),
    dueDate: new Date('2025-02-10'),
    paymentMethod: 'bank-transfer',
    balance: 400
  },
  {
    id: '5678',
    status: 'paid',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png',
    fallback: 'KS',
    client: 'Kevin Scott',
    field: 'Database Administrator',
    total: 3200,
    issuedDate: new Date('2025-02-07'),
    dueDate: new Date('2025-03-09'),
    paymentMethod: 'credit-card',
    balance: 0
  },
  {
    id: '4945',
    status: 'draft',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png',
    fallback: 'RG',
    client: 'Rachel Green',
    field: 'Digital Marketing Manager',
    total: 1820,
    issuedDate: new Date('2025-03-19'),
    dueDate: new Date('2025-04-18'),
    paymentMethod: 'paypal',
    balance: 0
  },
  {
    id: '5812',
    status: 'downloaded',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png',
    fallback: 'BW',
    client: 'Brian White',
    field: 'AI/ML Engineer',
    total: 6200,
    issuedDate: new Date('2025-04-26'),
    dueDate: new Date('2025-05-26'),
    paymentMethod: 'bank-transfer',
    balance: -300
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <InvoiceDatatable data={invoiceData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
