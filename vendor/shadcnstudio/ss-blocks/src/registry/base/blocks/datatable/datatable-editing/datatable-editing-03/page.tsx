import { Card } from '@/components/ui/card'

import LeaveDatatable, {
  type LeaveRequest
} from '@/components/shadcn-studio/blocks/datatable-editing-03/datatable-editing-03'

const leaveData: LeaveRequest[] = [
  {
    id: 'LV-1001',
    employeeName: 'Aarav Mehta',
    leaveType: 'casual',
    fromDate: '2026-09-07',
    toDate: '2026-09-07',
    status: 'pending'
  },
  {
    id: 'LV-1002',
    employeeName: 'Amelia Wright',
    leaveType: 'earned',
    fromDate: '2026-09-11',
    toDate: '2026-09-12',
    status: 'approved'
  },
  {
    id: 'LV-1003',
    employeeName: 'Callum Reid',
    leaveType: 'parental',
    fromDate: '2026-09-15',
    toDate: '2026-09-17',
    status: 'rejected'
  },
  {
    id: 'LV-1004',
    employeeName: 'Noah Bennett',
    leaveType: 'sick',
    fromDate: '2026-10-14',
    toDate: '2026-10-16',
    status: 'pending'
  },
  {
    id: 'LV-1005',
    employeeName: 'Marco Reyes',
    leaveType: 'unpaid',
    fromDate: '2026-10-20',
    toDate: '2026-10-20',
    status: 'pending'
  },
  {
    id: 'LV-1006',
    employeeName: 'Zoe Hartley',
    leaveType: 'compensatory',
    fromDate: '2026-09-23',
    toDate: '2026-09-26',
    status: 'approved'
  },
  {
    id: 'LV-1007',
    employeeName: 'Ethan Brooks',
    leaveType: 'earned',
    fromDate: '2026-09-27',
    toDate: '2026-10-03',
    status: 'rejected'
  },
  {
    id: 'LV-1008',
    employeeName: 'Priya Nair',
    leaveType: 'parental',
    fromDate: '2026-10-01',
    toDate: '2026-10-02',
    status: 'pending'
  },
  {
    id: 'LV-1009',
    employeeName: 'Declan Wu',
    leaveType: 'casual',
    fromDate: '2026-10-01',
    toDate: '2026-10-10',
    status: 'pending'
  },
  {
    id: 'LV-1010',
    employeeName: 'Mia Fischer',
    leaveType: 'unpaid',
    fromDate: '2026-10-05',
    toDate: '2026-10-05',
    status: 'approved'
  },
  {
    id: 'LV-1011',
    employeeName: 'Liam Turner',
    leaveType: 'compensatory',
    fromDate: '2026-10-09',
    toDate: '2026-10-11',
    status: 'rejected'
  },
  {
    id: 'LV-1012',
    employeeName: 'Isabella Moreau',
    leaveType: 'sick',
    fromDate: '2026-10-13',
    toDate: '2026-10-18',
    status: 'pending'
  },
  {
    id: 'LV-1013',
    employeeName: 'Tomas Novak',
    leaveType: 'parental',
    fromDate: '2026-10-13',
    toDate: '2026-10-13',
    status: 'pending'
  },
  {
    id: 'LV-1014',
    employeeName: 'Sophia Nguyen',
    leaveType: 'casual',
    fromDate: '2026-10-17',
    toDate: '2026-10-18',
    status: 'approved'
  },
  {
    id: 'LV-1015',
    employeeName: 'Hugo Fischer',
    leaveType: 'earned',
    fromDate: '2026-10-21',
    toDate: '2026-10-23',
    status: 'rejected'
  },
  {
    id: 'LV-1016',
    employeeName: 'Keira Lawson',
    leaveType: 'compensatory',
    fromDate: '2026-10-25',
    toDate: '2026-10-29',
    status: 'pending'
  },
  {
    id: 'LV-1017',
    employeeName: 'Aarav Mehta',
    leaveType: 'sick',
    fromDate: '2026-10-25',
    toDate: '2026-10-25',
    status: 'pending'
  },
  {
    id: 'LV-1018',
    employeeName: 'Amelia Wright',
    leaveType: 'unpaid',
    fromDate: '2026-10-29',
    toDate: '2026-11-01',
    status: 'approved'
  },
  {
    id: 'LV-1019',
    employeeName: 'Callum Reid',
    leaveType: 'casual',
    fromDate: '2026-11-02',
    toDate: '2026-11-08',
    status: 'rejected'
  },
  {
    id: 'LV-1020',
    employeeName: 'Noah Bennett',
    leaveType: 'earned',
    fromDate: '2026-09-12',
    toDate: '2026-09-13',
    status: 'pending'
  },
  {
    id: 'LV-1021',
    employeeName: 'Marco Reyes',
    leaveType: 'parental',
    fromDate: '2026-09-12',
    toDate: '2026-09-21',
    status: 'pending'
  },
  {
    id: 'LV-1022',
    employeeName: 'Zoe Hartley',
    leaveType: 'sick',
    fromDate: '2026-08-16',
    toDate: '2026-08-16',
    status: 'approved'
  },
  {
    id: 'LV-1023',
    employeeName: 'Ethan Brooks',
    leaveType: 'unpaid',
    fromDate: '2026-09-20',
    toDate: '2026-09-22',
    status: 'rejected'
  },
  {
    id: 'LV-1024',
    employeeName: 'Priya Nair',
    leaveType: 'compensatory',
    fromDate: '2026-09-24',
    toDate: '2026-09-29',
    status: 'pending'
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <LeaveDatatable data={leaveData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
