import { Card } from '@/components/ui/card'

import RestaurantReservationConsole, {
  type DiningTable,
  type Reservation,
  type Server
} from '@/components/shadcn-studio/blocks/datatable-advanced-10/datatable-advanced-10'

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'

// 25 physical tables across 3 floors. A table's live availability is never stored here — it's
// derived in the component from which reservation (if any) currently claims it via
// `assignedTableIds`, so the two can never drift out of sync.
// Floor 01 = the main ground-floor room (Patio, Bar, and the first four Dining tables); Floor 02
// = the upper floor (Private Room plus the remaining Dining tables); Floor 03 = an open-air
// rooftop extension of the patio — a common real layout where overflow/event seating sits above
// the main room.
const tables: DiningTable[] = [
  { id: 'bar-01', label: 'Bar-1', capacity: 4, section: 'bar', floor: 'floor-1' },
  { id: 'bar-02', label: 'Bar-2', capacity: 4, section: 'bar', floor: 'floor-1' },
  { id: 'd-01', label: 'D-1', capacity: 4, section: 'dining', floor: 'floor-1' },
  { id: 'd-02', label: 'D-2', capacity: 4, section: 'dining', floor: 'floor-1' },
  { id: 'd-03', label: 'D-3', capacity: 2, section: 'dining', floor: 'floor-1' },
  { id: 'd-04', label: 'D-4', capacity: 2, section: 'dining', floor: 'floor-1' },
  { id: 'p-01', label: 'P-1', capacity: 2, section: 'patio', floor: 'floor-1' },
  { id: 'p-02', label: 'P-2', capacity: 4, section: 'patio', floor: 'floor-1' },
  { id: 'p-04', label: 'P-4', capacity: 6, section: 'patio', floor: 'floor-1' },
  { id: 'p-05', label: 'P-5', capacity: 8, section: 'patio', floor: 'floor-1' },
  { id: 'pr-01', label: 'PR-1', capacity: 2, section: 'private', floor: 'floor-2' },
  { id: 'pr-02', label: 'PR-2', capacity: 4, section: 'private', floor: 'floor-2' },
  { id: 'pr-03', label: 'PR-3', capacity: 10, section: 'private', floor: 'floor-2' },
  { id: 'pr-04', label: 'PR-4', capacity: 12, section: 'private', floor: 'floor-2' },
  { id: 'd-05', label: 'D-5', capacity: 6, section: 'dining', floor: 'floor-2' },
  { id: 'd-06', label: 'D-6', capacity: 4, section: 'dining', floor: 'floor-2' },
  { id: 'd-07', label: 'D-7', capacity: 4, section: 'dining', floor: 'floor-2' },
  { id: 'd-08', label: 'D-8', capacity: 6, section: 'dining', floor: 'floor-2' },
  { id: 'd-10', label: 'D-10', capacity: 2, section: 'dining', floor: 'floor-2' },
  { id: 'rf-01', label: 'RF-1', capacity: 2, section: 'patio', floor: 'floor-3' },
  { id: 'rf-02', label: 'RF-2', capacity: 4, section: 'patio', floor: 'floor-3' },
  { id: 'rf-03', label: 'RF-3', capacity: 4, section: 'patio', floor: 'floor-3' },
  { id: 'rf-04', label: 'RF-4', capacity: 6, section: 'patio', floor: 'floor-3' },
  { id: 'rf-05', label: 'RF-5', capacity: 2, section: 'patio', floor: 'floor-3' },
  { id: 'rf-06', label: 'RF-6', capacity: 8, section: 'patio', floor: 'floor-3' }
]

const servers: Server[] = [
  { id: 'srv-1', name: 'Ava Martinez' },
  { id: 'srv-2', name: 'Diego Flores' },
  { id: 'srv-3', name: 'Priya Shah' },
  { id: 'srv-4', name: 'Marcus Chen' },
  { id: 'srv-5', name: 'Lena Novak' }
]

const reservations: Reservation[] = [
  {
    id: 'res-01',
    guestName: 'Harper Collins',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-76.png`,
    partySize: 4,
    time: '6:30 PM',
    phone: '(555) 014-2290',
    status: 'seated',
    assignedTableIds: ['pr-02'],
    section: 'private',
    serverId: 'srv-1',
    seatedAt: '6:34 PM',
    turnTimeMinutes: 42,
    seatPreference: 'Window seat',
    depositAmount: 50
  },
  {
    id: 'res-02',
    guestName: 'Sofia Ricci',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-80.png`,
    partySize: 2,
    time: '7:00 PM',
    phone: '(555) 019-7741',
    status: 'seated',
    assignedTableIds: ['bar-01'],
    section: 'bar',
    serverId: 'srv-2',
    seatedAt: '7:02 PM',
    turnTimeMinutes: 25,
    specialRequest: 'vip'
  },
  {
    id: 'res-03',
    guestName: 'Owen Blake',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-74.png`,
    partySize: 3,
    time: '7:45 PM',
    phone: '(555) 022-5588',
    status: 'confirmed',
    assignedTableIds: ['d-01'],
    section: 'dining',
    serverId: 'srv-3',
    turnTimeMinutes: 0
  },
  {
    id: 'res-04',
    guestName: 'Nina Patel',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-81.png`,
    partySize: 2,
    time: '6:45 PM',
    phone: '(555) 030-1123',
    status: 'seated',
    assignedTableIds: ['d-03'],
    section: 'dining',
    serverId: 'srv-3',
    seatedAt: '6:48 PM',
    turnTimeMinutes: 55
  },
  {
    id: 'res-05',
    guestName: 'Leo Abara',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-75.png`,
    partySize: 2,
    time: '6:10 PM',
    phone: '(555) 044-9981',
    status: 'seated',
    assignedTableIds: ['d-04'],
    section: 'dining',
    serverId: 'srv-4',
    seatedAt: '6:12 PM',
    turnTimeMinutes: 101,
    specialRequest: 'allergy'
  },
  {
    id: 'res-06',
    guestName: 'The Osei Family',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-79.png`,
    partySize: 4,
    time: '7:15 PM',
    phone: '(555) 051-2210',
    status: 'seated',
    assignedTableIds: ['d-06'],
    section: 'dining',
    serverId: 'srv-4',
    seatedAt: '7:18 PM',
    turnTimeMinutes: 38,
    seatPreference: 'Quiet corner'
  },
  {
    id: 'res-07',
    guestName: 'Grace Lindqvist',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-82.png`,
    partySize: 4,
    time: '6:55 PM',
    phone: '(555) 063-7765',
    status: 'seated',
    assignedTableIds: ['d-07'],
    section: 'dining',
    serverId: 'srv-5',
    seatedAt: '6:59 PM',
    turnTimeMinutes: 70,
    isWalkIn: true
  },
  {
    id: 'res-08',
    guestName: 'Tanaka Party',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-81.png`,
    partySize: 6,
    time: '7:50 PM',
    phone: '(555) 071-4432',
    status: 'confirmed',
    assignedTableIds: ['d-08'],
    section: 'dining',
    serverId: 'srv-5',
    turnTimeMinutes: 0,
    depositAmount: 30
  },
  {
    id: 'res-09',
    guestName: 'Camille Dubois',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-84.png`,
    partySize: 3,
    time: '7:30 PM',
    phone: '(555) 082-9013',
    status: 'seated',
    assignedTableIds: ['p-02'],
    section: 'patio',
    serverId: 'srv-1',
    seatedAt: '7:33 PM',
    turnTimeMinutes: 18,
    specialRequest: 'birthday'
  },
  {
    id: 'res-10',
    guestName: 'Marcus Webb',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-77.png`,
    partySize: 5,
    time: '7:55 PM',
    phone: '(555) 091-6620',
    status: 'confirmed',
    assignedTableIds: ['p-04'],
    section: 'patio',
    serverId: 'srv-2',
    turnTimeMinutes: 0
  },
  {
    id: 'res-11',
    guestName: 'Priya Nair',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-85.png`,
    partySize: 2,
    time: '7:05 PM',
    phone: '(555) 103-5541',
    status: 'waitlisted',
    assignedTableIds: [],
    section: 'dining',
    serverId: 'srv-3',
    turnTimeMinutes: 14
  },
  {
    id: 'res-12',
    guestName: 'Elliot Shaw',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-78.png`,
    partySize: 4,
    time: '7:10 PM',
    phone: '(555) 110-8832',
    status: 'waitlisted',
    assignedTableIds: [],
    section: 'patio',
    serverId: 'srv-1',
    turnTimeMinutes: 22,
    specialRequest: 'high-chair'
  },
  {
    id: 'res-13',
    guestName: 'Daniela Suarez',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-86.png`,
    partySize: 2,
    time: '7:20 PM',
    phone: '(555) 118-2290',
    status: 'waitlisted',
    assignedTableIds: [],
    section: 'bar',
    serverId: 'srv-2',
    turnTimeMinutes: 9
  },
  {
    id: 'res-14',
    guestName: 'The Kowalski Group',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-87.png`,
    partySize: 6,
    time: '7:40 PM',
    phone: '(555) 124-7765',
    status: 'waitlisted',
    assignedTableIds: [],
    section: 'dining',
    serverId: 'srv-4',
    turnTimeMinutes: 31
  },
  {
    id: 'res-15',
    guestName: 'Yuki Tanaka',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-87.png`,
    partySize: 2,
    time: '12:15 PM',
    phone: '(555) 133-0012',
    status: 'completed',
    assignedTableIds: ['d-02'],
    section: 'dining',
    serverId: 'srv-1',
    turnTimeMinutes: 58
  },
  {
    id: 'res-16',
    guestName: 'The Fontaine Party',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-89.png`,
    partySize: 4,
    time: '12:30 PM',
    phone: '(555) 141-6690',
    status: 'completed',
    assignedTableIds: ['p-02'],
    section: 'patio',
    serverId: 'srv-2',
    turnTimeMinutes: 65
  },
  {
    id: 'res-17',
    guestName: 'Isaac Berg',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-79.png`,
    partySize: 2,
    time: '1:00 PM',
    phone: '(555) 150-2281',
    status: 'completed',
    assignedTableIds: ['bar-02'],
    section: 'bar',
    serverId: 'srv-3',
    turnTimeMinutes: 40
  },
  {
    id: 'res-18',
    guestName: 'Maya Rhodes',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-91.png`,
    partySize: 3,
    time: '1:15 PM',
    phone: '(555) 162-9034',
    status: 'completed',
    assignedTableIds: ['d-07'],
    section: 'dining',
    serverId: 'srv-4',
    turnTimeMinutes: 50
  },
  {
    id: 'res-19',
    guestName: 'The Okafor Family',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-92.png`,
    partySize: 5,
    time: '1:30 PM',
    phone: '(555) 171-5563',
    status: 'completed',
    assignedTableIds: ['d-08'],
    section: 'dining',
    serverId: 'srv-5',
    turnTimeMinutes: 72
  },
  {
    id: 'res-20',
    guestName: 'Ben Carter',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-83.png`,
    partySize: 2,
    time: '1:45 PM',
    phone: '(555) 180-3321',
    status: 'completed',
    assignedTableIds: ['d-03'],
    section: 'dining',
    serverId: 'srv-1',
    turnTimeMinutes: 45
  },
  {
    id: 'res-21',
    guestName: 'Rosa Jimenez',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-92.png`,
    partySize: 2,
    time: '6:00 PM',
    phone: '(555) 192-8870',
    status: 'no-show',
    assignedTableIds: ['d-04'],
    section: 'dining',
    serverId: 'srv-3',
    turnTimeMinutes: 0
  },
  {
    id: 'res-22',
    guestName: 'Tom Richter',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-88.png`,
    partySize: 4,
    time: '6:20 PM',
    phone: '(555) 201-4432',
    status: 'no-show',
    assignedTableIds: ['p-02'],
    section: 'patio',
    serverId: 'srv-2',
    turnTimeMinutes: 0
  },
  {
    id: 'res-23',
    guestName: 'Clara Simmons',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-76.png`,
    partySize: 2,
    time: '6:40 PM',
    phone: '(555) 210-9981',
    status: 'cancelled',
    assignedTableIds: [],
    section: 'bar',
    serverId: 'srv-5',
    turnTimeMinutes: 0
  },
  {
    id: 'res-24',
    guestName: 'Zara Ahmed',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-80.png`,
    partySize: 7,
    time: '7:35 PM',
    phone: '(555) 220-4471',
    status: 'confirmed',
    assignedTableIds: ['p-05'],
    section: 'patio',
    serverId: 'srv-1',
    turnTimeMinutes: 0
  },
  {
    id: 'res-25',
    guestName: 'The Hartley Birthday',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-78.png`,
    partySize: 9,
    time: '8:00 PM',
    phone: '(555) 231-6620',
    status: 'confirmed',
    assignedTableIds: ['pr-03'],
    section: 'private',
    serverId: 'srv-2',
    turnTimeMinutes: 0,
    specialRequest: 'birthday',
    depositAmount: 100
  },
  {
    id: 'res-26',
    guestName: 'The Bennett Family',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-79.png`,
    partySize: 11,
    time: '7:30 PM',
    phone: '(555) 242-8831',
    status: 'confirmed',
    assignedTableIds: ['pr-04'],
    section: 'private',
    serverId: 'srv-3',
    turnTimeMinutes: 0,
    depositAmount: 150
  },
  {
    id: 'res-27',
    guestName: 'Noah Pearson',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-89.png`,
    partySize: 2,
    time: '8:15 PM',
    phone: '(555) 253-1192',
    status: 'confirmed',
    assignedTableIds: ['d-10'],
    section: 'dining',
    serverId: 'srv-4',
    turnTimeMinutes: 0
  },
  {
    id: 'res-28',
    guestName: 'Ivy Chen',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-81.png`,
    partySize: 2,
    time: '8:05 PM',
    phone: '(555) 264-3387',
    status: 'confirmed',
    assignedTableIds: ['p-01'],
    section: 'patio',
    serverId: 'srv-5',
    turnTimeMinutes: 0
  },
  {
    id: 'res-29',
    guestName: 'Diego Alvarez',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-90.png`,
    partySize: 2,
    time: '12:00 PM',
    phone: '(555) 275-5512',
    status: 'completed',
    assignedTableIds: ['bar-01'],
    section: 'bar',
    serverId: 'srv-1',
    turnTimeMinutes: 35
  },
  {
    id: 'res-30',
    guestName: 'Freya Lindholm',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-82.png`,
    partySize: 4,
    time: '12:20 PM',
    phone: '(555) 286-7743',
    status: 'no-show',
    assignedTableIds: ['d-01'],
    section: 'dining',
    serverId: 'srv-2',
    turnTimeMinutes: 0
  },
  {
    id: 'res-31',
    guestName: 'The Mercer Group',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-84.png`,
    partySize: 5,
    time: '12:40 PM',
    phone: '(555) 297-9981',
    status: 'completed',
    assignedTableIds: ['d-05'],
    section: 'dining',
    serverId: 'srv-3',
    turnTimeMinutes: 62
  },
  {
    id: 'res-32',
    guestName: 'Aarav Mehta',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-93.png`,
    partySize: 3,
    time: '1:05 PM',
    phone: '(555) 308-2214',
    status: 'cancelled',
    assignedTableIds: [],
    section: 'dining',
    serverId: 'srv-4',
    turnTimeMinutes: 0
  },
  {
    id: 'res-33',
    guestName: 'Sienna Wolfe',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-84.png`,
    partySize: 3,
    time: '8:20 PM',
    phone: '(555) 319-4456',
    status: 'waitlisted',
    assignedTableIds: [],
    section: 'bar',
    serverId: 'srv-5',
    turnTimeMinutes: 6
  },
  {
    id: 'res-34',
    guestName: 'Theo Whitfield',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-74.png`,
    partySize: 2,
    time: '7:25 PM',
    phone: '(555) 330-7723',
    status: 'seated',
    assignedTableIds: ['rf-01'],
    section: 'patio',
    serverId: 'srv-2',
    seatedAt: '7:28 PM',
    turnTimeMinutes: 28
  },
  {
    id: 'res-35',
    guestName: 'The Castillo Reunion',
    guestAvatar: `${AVATAR_BASE_URL}/avatar-88.png`,
    partySize: 6,
    time: '8:30 PM',
    phone: '(555) 341-9981',
    status: 'confirmed',
    assignedTableIds: ['rf-04'],
    section: 'patio',
    serverId: 'srv-3',
    turnTimeMinutes: 0
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <RestaurantReservationConsole reservations={reservations} tables={tables} servers={servers} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
