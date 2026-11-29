import CompareUILib from '@/components/shadcn-studio/blocks/compare-05/compare-05'

const comparisonData = {
  header: {
    title: 'Find the Best Flight for Your Trip ✈️',
    subtitle: 'We help you compare flights by price, convenience, travel time, and airline experience.'
  },
  searchForm: {
    from: {
      city: 'London',
      airport: 'LHR, Heathrow International Airport',
      code: 'LHR'
    },
    to: {
      city: 'New York',
      airport: 'JFK, John F. Kennedy International Airport',
      code: 'JFK'
    },
    departure: {
      day: '19',
      monthYear: "Nov'25",
      dayOfWeek: 'Wednesday'
    },
    return: {
      day: '30',
      monthYear: "Nov'25",
      dayOfWeek: 'Sunday'
    },
    travellers: {
      count: 1,
      class: 'Economy/Premium Economy'
    }
  },
  routes: {
    outbound: {
      from: 'London',
      to: 'New York',
      date: 'Wed, 19 Nov',
      flights: [
        {
          airline: 'Delta',
          logo: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-13.png',
          departureTime: '06:30',
          departurePeriod: 'AM',
          departureLocation: 'London',
          arrivalTime: '10:55',
          arrivalPeriod: 'AM',
          arrivalLocation: 'New York',
          duration: '08 h 25 m',
          price: '$1312.40',
          isNonStop: true
        },
        {
          airline: 'United Airlines',
          logo: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-12.png',
          departureTime: '05:20',
          departurePeriod: 'PM',
          departureLocation: 'London',
          arrivalTime: '05:35',
          arrivalPeriod: 'AM',
          arrivalLocation: 'New York',
          duration: '07 h 15 m',
          price: '$1300.96',
          isNonStop: true
        }
      ]
    },
    return: {
      from: 'New York',
      to: 'London',
      date: 'Sun, 30 Nov',
      flights: [
        {
          airline: 'American Airlines',
          logo: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-14.png',
          departureTime: '09:15',
          departurePeriod: 'AM',
          departureLocation: 'New York',
          arrivalTime: '13:40',
          arrivalPeriod: 'PM',
          arrivalLocation: 'London',
          duration: '08 h 25 m',
          price: '$1274.20',
          isNonStop: true
        },
        {
          airline: 'Virgin Atlantic',
          logo: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-15.png',
          departureTime: '09:10',
          departurePeriod: 'PM',
          departureLocation: 'New York',
          arrivalTime: '09:20',
          arrivalPeriod: 'AM',
          arrivalLocation: 'London',
          duration: '02 h 50 m',
          price: '$1234.96',
          isNonStop: true
        }
      ]
    }
  }
}

const CompareUILibPage = () => {
  return <CompareUILib data={comparisonData} />
}

export default CompareUILibPage
