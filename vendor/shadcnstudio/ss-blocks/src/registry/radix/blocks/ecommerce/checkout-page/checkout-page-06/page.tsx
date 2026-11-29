import CheckoutPage, { type FlightBooking } from '@/components/shadcn-studio/blocks/checkout-page-06/checkout-page-06'

const booking: FlightBooking = {
  origin: { code: 'AMD', city: 'Ahmedabad' },
  destination: { code: 'ZRH', city: 'Zurich' },
  date: 'Fri, 14 Nov',
  flights: [
    {
      id: 'aurora-air',
      airline: 'Aurora Air',
      code: 'AA',
      departTime: '06:30',
      arriveTime: '18:45',
      duration: '7h 15m',
      stops: '1 stop',
      price: 389,
      tag: 'Cheapest'
    },
    {
      id: 'skyline-airways',
      airline: 'Skyline Airways',
      code: 'SK',
      departTime: '09:15',
      arriveTime: '21:00',
      duration: '6h 45m',
      stops: 'Nonstop',
      price: 512,
      tag: 'Fastest'
    },
    {
      id: 'nimbus-jet',
      airline: 'Nimbus Jet',
      code: 'NJ',
      departTime: '14:20',
      arriveTime: '02:35',
      duration: '7h 15m',
      stops: 'Nonstop',
      price: 468
    },
    {
      id: 'meridian',
      airline: 'Meridian',
      code: 'MR',
      departTime: '21:40',
      arriveTime: '10:05',
      duration: '7h 25m',
      stops: 'Nonstop',
      price: 436
    }
  ],
  fares: [
    {
      id: 'economy',
      name: 'Economy',
      description: 'Essentials for a simple trip.',
      perks: ['1 carry-on bag', 'Standard seat'],
      surcharge: 0
    },
    {
      id: 'premium',
      name: 'Premium',
      description: 'Extra room and flexibility.',
      perks: ['2 bags included', 'Extra legroom', 'Free changes'],
      surcharge: 140,
      isPopular: true
    },
    {
      id: 'business',
      name: 'Business',
      description: 'Lie-flat comfort and lounge access.',
      perks: ['Lie-flat seat', 'Lounge access', 'Priority boarding'],
      surcharge: 620
    }
  ],
  extras: [
    { id: 'baggage', name: 'Extra Baggage', description: 'Add a 23 kg checked bag.', price: 45 },
    { id: 'seat', name: 'Seat Selection', description: 'Choose your window or aisle seat.', price: 18 },
    { id: 'meal', name: 'In-Flight Meal', description: 'Hot meal and a drink service.', price: 22 },
    { id: 'insurance', name: 'Travel Insurance', description: 'Cover cancellations and delays.', price: 24 }
  ],
  promo: { code: 'FLY10', percent: 10 }
}

const CheckoutPagePage = () => {
  return <CheckoutPage booking={booking} />
}

export default CheckoutPagePage
