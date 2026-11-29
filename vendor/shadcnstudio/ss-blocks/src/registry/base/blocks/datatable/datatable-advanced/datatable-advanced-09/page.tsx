import { Card } from '@/components/ui/card'

import CinemaBookingConsole, {
  type Movie,
  type Showtime
} from '@/components/shadcn-studio/blocks/datatable-advanced-09/datatable-advanced-09'

// 5 movies across 24 showtimes today (a 9 AM-midnight window, minutes-since-midnight), spread
// over 5 screens. Seat inventory per category (Recliner/Premium/Normal) and a short recent-
// bookings feed (each with a payment method) were generated and independently verified with a
// throwaway Python script before being written here: every section's sold count stays within its
// capacity, every showtime's start/runtime falls inside the 9am-midnight window, and the bookings
// feed never claims more seats than are actually sold. Occupancy, revenue, and status (Hot/Filling
// /Almost full/Sold out/Finished) are all derived live in the component from these raw seat
// counts, never a separate stored flag.
const movies: Movie[] = [
  {
    id: 'mv-1',
    title: 'Inception Rewind',
    genre: 'Action',
    rating: 8.1,
    formats: ['2D', '3D', 'IMAX'],
    language: 'English',
    ageRating: 'PG-13'
  },
  {
    id: 'mv-2',
    title: 'Nightfall',
    genre: 'Thriller',
    rating: 7.4,
    formats: ['2D'],
    language: 'English',
    ageRating: 'R'
  },
  {
    id: 'mv-3',
    title: 'Laugh Track',
    genre: 'Comedy',
    rating: 6.8,
    formats: ['2D'],
    language: 'English',
    ageRating: 'PG'
  },
  {
    id: 'mv-4',
    title: 'Hollow House',
    genre: 'Horror',
    rating: 7.0,
    formats: ['2D', 'IMAX'],
    language: 'English',
    ageRating: 'R'
  },
  {
    id: 'mv-5',
    title: 'Starlight Kids',
    genre: 'Animation',
    rating: 7.9,
    formats: ['2D', '3D'],
    language: 'English',
    ageRating: 'G'
  }
]

const showtimes: Showtime[] = [
  {
    id: 'sh-1',
    movieId: 'mv-1',
    screen: 1,
    startMinute: 575,
    runtimeMinutes: 96,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 11, price: 25 },
      premium: { cap: 40, sold: 27, price: 18 },
      normal: { cap: 80, sold: 56, price: 12 }
    },
    bookings: [
      { customer: 'Elena Verma', seats: 1, amount: 12, paymentMethod: 'Card' },
      { customer: 'Marco Mueller', seats: 1, amount: 18, paymentMethod: 'Wallet' },
      { customer: 'Marco Haddad', seats: 1, amount: 12, paymentMethod: 'Wallet' },
      { customer: 'Elena Rossi', seats: 4, amount: 48, paymentMethod: 'UPI' },
      { customer: 'Asha Park', seats: 3, amount: 54, paymentMethod: 'Wallet' }
    ]
  },
  {
    id: 'sh-4',
    movieId: 'mv-1',
    screen: 1,
    startMinute: 952,
    runtimeMinutes: 96,
    format: 'IMAX',
    sections: {
      recliner: { cap: 16, sold: 11, price: 25 },
      premium: { cap: 40, sold: 26, price: 18 },
      normal: { cap: 80, sold: 62, price: 12 }
    },
    bookings: [
      { customer: 'Yusuf Rossi', seats: 3, amount: 36, paymentMethod: 'Wallet' },
      { customer: 'Grace Reyes', seats: 2, amount: 24, paymentMethod: 'Card' },
      { customer: 'Marco Haddad', seats: 2, amount: 36, paymentMethod: 'Wallet' },
      { customer: 'Omar Tanaka', seats: 3, amount: 54, paymentMethod: 'UPI' },
      { customer: 'Yusuf Rossi', seats: 3, amount: 36, paymentMethod: 'Card' }
    ]
  },
  {
    id: 'sh-10',
    movieId: 'mv-2',
    screen: 2,
    startMinute: 1204,
    runtimeMinutes: 100,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 4, price: 25 },
      premium: { cap: 40, sold: 5, price: 18 },
      normal: { cap: 80, sold: 17, price: 12 }
    },
    bookings: [
      { customer: 'Lina Verma', seats: 3, amount: 36, paymentMethod: 'Wallet' },
      { customer: 'Daniel Tanaka', seats: 1, amount: 18, paymentMethod: 'Card' },
      { customer: 'Elena Osei', seats: 4, amount: 72, paymentMethod: 'Wallet' },
      { customer: 'Kenji Verma', seats: 1, amount: 12, paymentMethod: 'Wallet' },
      { customer: 'Grace Tanaka', seats: 1, amount: 12, paymentMethod: 'Wallet' }
    ]
  },
  {
    id: 'sh-9',
    movieId: 'mv-2',
    screen: 2,
    startMinute: 1067,
    runtimeMinutes: 100,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 14, price: 25 },
      premium: { cap: 40, sold: 39, price: 18 },
      normal: { cap: 80, sold: 73, price: 12 }
    },
    bookings: [
      { customer: 'Asha Dube', seats: 3, amount: 75, paymentMethod: 'Wallet' },
      { customer: 'Daniel Rossi', seats: 1, amount: 12, paymentMethod: 'Card' },
      { customer: 'Noah Rossi', seats: 2, amount: 24, paymentMethod: 'UPI' },
      { customer: 'Elena Verma', seats: 1, amount: 18, paymentMethod: 'UPI' },
      { customer: 'Noah Shah', seats: 2, amount: 24, paymentMethod: 'UPI' }
    ]
  },
  {
    id: 'sh-19',
    movieId: 'mv-4',
    screen: 4,
    startMinute: 1014,
    runtimeMinutes: 122,
    format: 'IMAX',
    sections: {
      recliner: { cap: 16, sold: 16, price: 25 },
      premium: { cap: 40, sold: 40, price: 18 },
      normal: { cap: 80, sold: 80, price: 12 }
    },
    bookings: [
      { customer: 'Priya Khan', seats: 2, amount: 36, paymentMethod: 'UPI' },
      { customer: 'Lina Park', seats: 3, amount: 75, paymentMethod: 'Card' },
      { customer: 'Lina Haddad', seats: 2, amount: 24, paymentMethod: 'Card' },
      { customer: 'Elena Khan', seats: 1, amount: 12, paymentMethod: 'Wallet' },
      { customer: 'Asha Rossi', seats: 2, amount: 24, paymentMethod: 'UPI' }
    ]
  },
  {
    id: 'sh-5',
    movieId: 'mv-2',
    screen: 2,
    startMinute: 546,
    runtimeMinutes: 100,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 9, price: 25 },
      premium: { cap: 40, sold: 26, price: 18 },
      normal: { cap: 80, sold: 50, price: 12 }
    },
    bookings: [
      { customer: 'Kenji Reyes', seats: 2, amount: 24, paymentMethod: 'Wallet' },
      { customer: 'Asha Dube', seats: 2, amount: 24, paymentMethod: 'Wallet' },
      { customer: 'Priya Dube', seats: 1, amount: 12, paymentMethod: 'UPI' },
      { customer: 'Elena Park', seats: 1, amount: 12, paymentMethod: 'UPI' },
      { customer: 'Sofia Park', seats: 1, amount: 18, paymentMethod: 'Wallet' }
    ]
  },
  {
    id: 'sh-8',
    movieId: 'mv-2',
    screen: 2,
    startMinute: 944,
    runtimeMinutes: 100,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 10, price: 25 },
      premium: { cap: 40, sold: 27, price: 18 },
      normal: { cap: 80, sold: 55, price: 12 }
    },
    bookings: [
      { customer: 'Kenji Reyes', seats: 4, amount: 48, paymentMethod: 'Card' },
      { customer: 'Marco Osei', seats: 2, amount: 24, paymentMethod: 'Card' },
      { customer: 'Yusuf Novak', seats: 4, amount: 48, paymentMethod: 'UPI' },
      { customer: 'Grace Dube', seats: 2, amount: 50, paymentMethod: 'Wallet' },
      { customer: 'Elena Haddad', seats: 1, amount: 25, paymentMethod: 'UPI' }
    ]
  },
  {
    id: 'sh-23',
    movieId: 'mv-5',
    screen: 5,
    startMinute: 876,
    runtimeMinutes: 100,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 5, price: 25 },
      premium: { cap: 40, sold: 14, price: 18 },
      normal: { cap: 80, sold: 27, price: 12 }
    },
    bookings: [
      { customer: 'Yusuf Verma', seats: 3, amount: 36, paymentMethod: 'UPI' },
      { customer: 'Elena Khan', seats: 2, amount: 36, paymentMethod: 'Wallet' },
      { customer: 'Lina Novak', seats: 2, amount: 24, paymentMethod: 'Card' },
      { customer: 'Grace Shah', seats: 4, amount: 48, paymentMethod: 'Wallet' },
      { customer: 'Noah Novak', seats: 3, amount: 36, paymentMethod: 'Wallet' }
    ]
  },
  {
    id: 'sh-15',
    movieId: 'mv-3',
    screen: 3,
    startMinute: 1121,
    runtimeMinutes: 111,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 16, price: 25 },
      premium: { cap: 40, sold: 40, price: 18 },
      normal: { cap: 80, sold: 75, price: 12 }
    },
    bookings: [
      { customer: 'Priya Park', seats: 1, amount: 18, paymentMethod: 'Wallet' },
      { customer: 'Daniel Tanaka', seats: 2, amount: 50, paymentMethod: 'UPI' },
      { customer: 'Elena Tanaka', seats: 2, amount: 24, paymentMethod: 'Wallet' },
      { customer: 'Kenji Rossi', seats: 1, amount: 12, paymentMethod: 'UPI' },
      { customer: 'Asha Mueller', seats: 1, amount: 12, paymentMethod: 'Wallet' }
    ]
  },
  {
    id: 'sh-2',
    movieId: 'mv-1',
    screen: 1,
    startMinute: 704,
    runtimeMinutes: 96,
    format: '3D',
    sections: {
      recliner: { cap: 16, sold: 10, price: 25 },
      premium: { cap: 40, sold: 28, price: 18 },
      normal: { cap: 80, sold: 48, price: 12 }
    },
    bookings: [
      { customer: 'Yusuf Khan', seats: 2, amount: 36, paymentMethod: 'Wallet' },
      { customer: 'Omar Reyes', seats: 2, amount: 50, paymentMethod: 'Wallet' },
      { customer: 'Daniel Mueller', seats: 1, amount: 12, paymentMethod: 'UPI' },
      { customer: 'Yusuf Tanaka', seats: 4, amount: 48, paymentMethod: 'Card' },
      { customer: 'Asha Dube', seats: 4, amount: 100, paymentMethod: 'Card' }
    ]
  },
  {
    id: 'sh-3',
    movieId: 'mv-1',
    screen: 1,
    startMinute: 829,
    runtimeMinutes: 96,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 15, price: 25 },
      premium: { cap: 40, sold: 35, price: 18 },
      normal: { cap: 80, sold: 71, price: 12 }
    },
    bookings: [
      { customer: 'Yusuf Khan', seats: 2, amount: 36, paymentMethod: 'Card' },
      { customer: 'Omar Dube', seats: 4, amount: 72, paymentMethod: 'Wallet' },
      { customer: 'Grace Park', seats: 1, amount: 12, paymentMethod: 'Wallet' },
      { customer: 'Lina Reyes', seats: 4, amount: 72, paymentMethod: 'UPI' },
      { customer: 'Grace Haddad', seats: 2, amount: 24, paymentMethod: 'Wallet' }
    ]
  },
  {
    id: 'sh-6',
    movieId: 'mv-2',
    screen: 2,
    startMinute: 669,
    runtimeMinutes: 100,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 14, price: 25 },
      premium: { cap: 40, sold: 34, price: 18 },
      normal: { cap: 80, sold: 69, price: 12 }
    },
    bookings: [
      { customer: 'Sofia Verma', seats: 1, amount: 12, paymentMethod: 'Wallet' },
      { customer: 'Asha Osei', seats: 2, amount: 24, paymentMethod: 'UPI' },
      { customer: 'Asha Rossi', seats: 2, amount: 36, paymentMethod: 'Wallet' },
      { customer: 'Omar Reyes', seats: 1, amount: 25, paymentMethod: 'Card' },
      { customer: 'Lina Park', seats: 3, amount: 36, paymentMethod: 'Wallet' }
    ]
  },
  {
    id: 'sh-7',
    movieId: 'mv-2',
    screen: 2,
    startMinute: 804,
    runtimeMinutes: 100,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 11, price: 25 },
      premium: { cap: 40, sold: 26, price: 18 },
      normal: { cap: 80, sold: 49, price: 12 }
    },
    bookings: [
      { customer: 'Omar Shah', seats: 3, amount: 54, paymentMethod: 'UPI' },
      { customer: 'Yusuf Reyes', seats: 4, amount: 48, paymentMethod: 'Wallet' },
      { customer: 'Marco Rossi', seats: 2, amount: 36, paymentMethod: 'Card' },
      { customer: 'Kenji Mueller', seats: 2, amount: 50, paymentMethod: 'Card' },
      { customer: 'Asha Osei', seats: 3, amount: 54, paymentMethod: 'Wallet' }
    ]
  },
  {
    id: 'sh-11',
    movieId: 'mv-3',
    screen: 3,
    startMinute: 566,
    runtimeMinutes: 111,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 10, price: 25 },
      premium: { cap: 40, sold: 27, price: 18 },
      normal: { cap: 80, sold: 49, price: 12 }
    },
    bookings: [
      { customer: 'Asha Reyes', seats: 2, amount: 50, paymentMethod: 'Wallet' },
      { customer: 'Daniel Mueller', seats: 3, amount: 54, paymentMethod: 'Card' },
      { customer: 'Lina Khan', seats: 3, amount: 54, paymentMethod: 'Card' },
      { customer: 'Priya Park', seats: 1, amount: 12, paymentMethod: 'UPI' },
      { customer: 'Kenji Dube', seats: 3, amount: 36, paymentMethod: 'Wallet' }
    ]
  },
  {
    id: 'sh-12',
    movieId: 'mv-3',
    screen: 3,
    startMinute: 697,
    runtimeMinutes: 111,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 14, price: 25 },
      premium: { cap: 40, sold: 39, price: 18 },
      normal: { cap: 80, sold: 71, price: 12 }
    },
    bookings: [
      { customer: 'Sofia Park', seats: 1, amount: 12, paymentMethod: 'UPI' },
      { customer: 'Marco Haddad', seats: 2, amount: 24, paymentMethod: 'UPI' },
      { customer: 'Grace Shah', seats: 1, amount: 12, paymentMethod: 'Wallet' },
      { customer: 'Asha Osei', seats: 2, amount: 36, paymentMethod: 'Wallet' },
      { customer: 'Priya Verma', seats: 2, amount: 24, paymentMethod: 'Card' }
    ]
  },
  {
    id: 'sh-13',
    movieId: 'mv-3',
    screen: 3,
    startMinute: 838,
    runtimeMinutes: 111,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 12, price: 25 },
      premium: { cap: 40, sold: 34, price: 18 },
      normal: { cap: 80, sold: 65, price: 12 }
    },
    bookings: [
      { customer: 'Asha Osei', seats: 2, amount: 24, paymentMethod: 'Card' },
      { customer: 'Sofia Verma', seats: 4, amount: 72, paymentMethod: 'UPI' },
      { customer: 'Lina Novak', seats: 3, amount: 36, paymentMethod: 'Card' },
      { customer: 'Yusuf Verma', seats: 1, amount: 18, paymentMethod: 'UPI' },
      { customer: 'Marco Dube', seats: 1, amount: 12, paymentMethod: 'Card' }
    ]
  },
  {
    id: 'sh-14',
    movieId: 'mv-3',
    screen: 3,
    startMinute: 980,
    runtimeMinutes: 111,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 11, price: 25 },
      premium: { cap: 40, sold: 27, price: 18 },
      normal: { cap: 80, sold: 56, price: 12 }
    },
    bookings: [
      { customer: 'Omar Khan', seats: 1, amount: 18, paymentMethod: 'UPI' },
      { customer: 'Priya Park', seats: 4, amount: 72, paymentMethod: 'Wallet' },
      { customer: 'Asha Reyes', seats: 1, amount: 12, paymentMethod: 'Card' },
      { customer: 'Yusuf Shah', seats: 1, amount: 12, paymentMethod: 'Card' },
      { customer: 'Grace Rossi', seats: 1, amount: 25, paymentMethod: 'UPI' }
    ]
  },
  {
    id: 'sh-16',
    movieId: 'mv-4',
    screen: 4,
    startMinute: 548,
    runtimeMinutes: 122,
    format: 'IMAX',
    sections: {
      recliner: { cap: 16, sold: 13, price: 25 },
      premium: { cap: 40, sold: 30, price: 18 },
      normal: { cap: 80, sold: 69, price: 12 }
    },
    bookings: [
      { customer: 'Grace Novak', seats: 3, amount: 54, paymentMethod: 'UPI' },
      { customer: 'Priya Mueller', seats: 2, amount: 24, paymentMethod: 'Card' },
      { customer: 'Grace Novak', seats: 1, amount: 12, paymentMethod: 'Wallet' },
      { customer: 'Kenji Tanaka', seats: 4, amount: 72, paymentMethod: 'UPI' },
      { customer: 'Asha Shah', seats: 2, amount: 24, paymentMethod: 'UPI' }
    ]
  },
  {
    id: 'sh-17',
    movieId: 'mv-4',
    screen: 4,
    startMinute: 696,
    runtimeMinutes: 122,
    format: 'IMAX',
    sections: {
      recliner: { cap: 16, sold: 14, price: 25 },
      premium: { cap: 40, sold: 33, price: 18 },
      normal: { cap: 80, sold: 68, price: 12 }
    },
    bookings: [
      { customer: 'Sofia Reyes', seats: 4, amount: 72, paymentMethod: 'Wallet' },
      { customer: 'Daniel Shah', seats: 1, amount: 12, paymentMethod: 'Wallet' },
      { customer: 'Kenji Khan', seats: 4, amount: 48, paymentMethod: 'Card' },
      { customer: 'Priya Rossi', seats: 1, amount: 12, paymentMethod: 'Card' },
      { customer: 'Asha Rossi', seats: 1, amount: 25, paymentMethod: 'UPI' }
    ]
  },
  {
    id: 'sh-18',
    movieId: 'mv-4',
    screen: 4,
    startMinute: 857,
    runtimeMinutes: 122,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 15, price: 25 },
      premium: { cap: 40, sold: 37, price: 18 },
      normal: { cap: 80, sold: 79, price: 12 }
    },
    bookings: [
      { customer: 'Elena Rossi', seats: 1, amount: 18, paymentMethod: 'Card' },
      { customer: 'Asha Mueller', seats: 4, amount: 48, paymentMethod: 'Card' },
      { customer: 'Lina Reyes', seats: 1, amount: 12, paymentMethod: 'Wallet' },
      { customer: 'Noah Tanaka', seats: 3, amount: 36, paymentMethod: 'Wallet' },
      { customer: 'Sofia Reyes', seats: 3, amount: 36, paymentMethod: 'Card' }
    ]
  },
  {
    id: 'sh-20',
    movieId: 'mv-4',
    screen: 4,
    startMinute: 1168,
    runtimeMinutes: 122,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 12, price: 25 },
      premium: { cap: 40, sold: 30, price: 18 },
      normal: { cap: 80, sold: 67, price: 12 }
    },
    bookings: [
      { customer: 'Omar Haddad', seats: 2, amount: 24, paymentMethod: 'Wallet' },
      { customer: 'Noah Rossi', seats: 3, amount: 54, paymentMethod: 'UPI' },
      { customer: 'Asha Novak', seats: 2, amount: 24, paymentMethod: 'UPI' },
      { customer: 'Elena Haddad', seats: 4, amount: 48, paymentMethod: 'Card' },
      { customer: 'Kenji Mueller', seats: 2, amount: 36, paymentMethod: 'Card' }
    ]
  },
  {
    id: 'sh-21',
    movieId: 'mv-5',
    screen: 5,
    startMinute: 622,
    runtimeMinutes: 100,
    format: '3D',
    sections: {
      recliner: { cap: 16, sold: 10, price: 25 },
      premium: { cap: 40, sold: 21, price: 18 },
      normal: { cap: 80, sold: 47, price: 12 }
    },
    bookings: [
      { customer: 'Yusuf Khan', seats: 1, amount: 12, paymentMethod: 'UPI' },
      { customer: 'Priya Osei', seats: 2, amount: 24, paymentMethod: 'UPI' },
      { customer: 'Asha Khan', seats: 1, amount: 12, paymentMethod: 'Card' },
      { customer: 'Grace Verma', seats: 4, amount: 100, paymentMethod: 'Card' },
      { customer: 'Asha Tanaka', seats: 1, amount: 18, paymentMethod: 'Card' }
    ]
  },
  {
    id: 'sh-22',
    movieId: 'mv-5',
    screen: 5,
    startMinute: 749,
    runtimeMinutes: 100,
    format: '2D',
    sections: {
      recliner: { cap: 16, sold: 11, price: 25 },
      premium: { cap: 40, sold: 32, price: 18 },
      normal: { cap: 80, sold: 59, price: 12 }
    },
    bookings: [
      { customer: 'Yusuf Park', seats: 2, amount: 24, paymentMethod: 'Wallet' },
      { customer: 'Omar Osei', seats: 3, amount: 36, paymentMethod: 'Card' },
      { customer: 'Kenji Verma', seats: 2, amount: 36, paymentMethod: 'UPI' },
      { customer: 'Elena Novak', seats: 3, amount: 36, paymentMethod: 'Wallet' },
      { customer: 'Kenji Haddad', seats: 1, amount: 25, paymentMethod: 'Wallet' }
    ]
  },
  {
    id: 'sh-24',
    movieId: 'mv-5',
    screen: 5,
    startMinute: 1014,
    runtimeMinutes: 100,
    format: '3D',
    sections: {
      recliner: { cap: 16, sold: 14, price: 25 },
      premium: { cap: 40, sold: 37, price: 18 },
      normal: { cap: 80, sold: 76, price: 12 }
    },
    bookings: [
      { customer: 'Asha Reyes', seats: 2, amount: 36, paymentMethod: 'UPI' },
      { customer: 'Marco Khan', seats: 1, amount: 12, paymentMethod: 'UPI' },
      { customer: 'Kenji Haddad', seats: 2, amount: 36, paymentMethod: 'UPI' },
      { customer: 'Sofia Rossi', seats: 3, amount: 75, paymentMethod: 'Card' },
      { customer: 'Elena Reyes', seats: 1, amount: 12, paymentMethod: 'Wallet' }
    ]
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <CinemaBookingConsole movies={movies} showtimes={showtimes} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
