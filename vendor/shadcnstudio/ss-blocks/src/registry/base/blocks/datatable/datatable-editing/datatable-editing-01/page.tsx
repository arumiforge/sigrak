import { Card } from '@/components/ui/card'

import InlineEditDatatable, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-editing-01/datatable-editing-01'

const userData: Item[] = [
  {
    id: '1',
    name: 'Jack Alfredo',
    email: 'jack.alfredo@shadcnstudio.com',
    role: 'maintainer',
    plan: 'enterprise',
    billing: 'Auto debit',
    status: 'active'
  },
  {
    id: '2',
    name: 'Sarah Mitchell',
    email: 'sarah.mitchell@company.com',
    role: 'admin',
    plan: 'enterprise',
    billing: 'Auto debit',
    status: 'active'
  },
  {
    id: '3',
    name: 'Robert Chen',
    email: 'robert.chen@startup.io',
    role: 'editor',
    plan: 'company',
    billing: 'Manual - PayPal',
    status: 'pending'
  },
  {
    id: '4',
    name: 'Emily Wilson',
    email: 'emily.wilson@freelance.com',
    role: 'author',
    plan: 'basic',
    billing: 'Manual - cash',
    status: 'inactive'
  },
  {
    id: '5',
    name: 'David Garcia',
    email: 'david.garcia@agency.net',
    role: 'subscriber',
    plan: 'strong',
    billing: 'Auto debit',
    status: 'active'
  },
  {
    id: '6',
    name: 'Olivia Martin',
    email: 'olivia.martin@brightfield.io',
    role: 'admin',
    plan: 'company',
    billing: 'Auto debit',
    status: 'active'
  },
  {
    id: '7',
    name: 'Liam Turner',
    email: 'liam.turner@northpeak.co',
    role: 'editor',
    plan: 'basic',
    billing: 'Manual - PayPal',
    status: 'pending'
  },
  {
    id: '8',
    name: 'Sophia Nguyen',
    email: 'sophia.nguyen@helix.dev',
    role: 'author',
    plan: 'strong',
    billing: 'Auto debit',
    status: 'active'
  },
  {
    id: '9',
    name: 'Noah Bennett',
    email: 'noah.bennett@orbit.app',
    role: 'maintainer',
    plan: 'company',
    billing: 'Manual - cash',
    status: 'inactive'
  },
  {
    id: '10',
    name: 'Isabella Rossi',
    email: 'isabella.rossi@novapay.com',
    role: 'subscriber',
    plan: 'basic',
    billing: 'Auto debit',
    status: 'active'
  },
  {
    id: '11',
    name: 'Ethan Brooks',
    email: 'ethan.brooks@pulse.io',
    role: 'editor',
    plan: 'enterprise',
    billing: 'Auto debit',
    status: 'active'
  },
  {
    id: '12',
    name: 'Mia Fischer',
    email: 'mia.fischer@monolith.eu',
    role: 'author',
    plan: 'company',
    billing: 'Manual - PayPal',
    status: 'pending'
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <InlineEditDatatable data={userData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
