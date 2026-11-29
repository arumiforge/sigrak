import { Card } from '@/components/ui/card'

import VehicleRouteDatatable, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-example-03/datatable-example-03'

const vehicleData: Item[] = [
  {
    id: '1',
    vehicle: 159145,
    driver: 'Lucas Martin',
    startingRoute: 'Paris 19, France',
    endingRoute: 'Dresdon, Germany',
    warning: 'No warning',
    fuelLevel: 82,
    progress: 50,
    lastUpdated: '2m ago'
  },
  {
    id: '2',
    vehicle: 163825,
    driver: 'Hana Sato',
    startingRoute: 'Tokyo 23, Japan',
    endingRoute: 'Budapest, Hungary',
    warning: 'Fuel problems',
    fuelLevel: 14,
    progress: 75,
    lastUpdated: '5m ago'
  },
  {
    id: '3',
    vehicle: 182624,
    driver: 'Daniel Kim',
    startingRoute: 'New York City, USA',
    endingRoute: 'Kyoto, Japan',
    warning: 'Temperature not optimal',
    fuelLevel: 58,
    progress: 25,
    lastUpdated: '12m ago'
  },
  {
    id: '4',
    vehicle: 27568,
    driver: 'Felix Wagner',
    startingRoute: 'Berlin, Germany',
    endingRoute: 'Cape Town, South Africa',
    warning: 'Ecu not responding',
    fuelLevel: 45,
    progress: 50,
    lastUpdated: '1m ago'
  },
  {
    id: '5',
    vehicle: 300168,
    driver: 'Olivia Chen',
    startingRoute: 'Sydney, Australia',
    endingRoute: 'Buenos Aires, Argentina',
    warning: 'Oil leakage',
    fuelLevel: 30,
    progress: 25,
    lastUpdated: '8m ago'
  },
  {
    id: '6',
    vehicle: 321659,
    driver: 'Rafael Silva',
    startingRoute: 'Rio de Janeiro, Brazil',
    endingRoute: 'Toronto, Canada',
    warning: 'Fuel problems',
    fuelLevel: 9,
    progress: 75,
    lastUpdated: '3m ago'
  },
  {
    id: '7',
    vehicle: 445782,
    driver: 'Amelia Clarke',
    startingRoute: 'London, UK',
    endingRoute: 'Mumbai, India',
    warning: 'No warning',
    fuelLevel: 91,
    progress: 90,
    lastUpdated: '15m ago'
  },
  {
    id: '8',
    vehicle: 589634,
    driver: 'Marcus Bell',
    startingRoute: 'Los Angeles, USA',
    endingRoute: 'Moscow, Russia',
    warning: 'Temperature not optimal',
    fuelLevel: 62,
    progress: 40,
    lastUpdated: '20m ago'
  },
  {
    id: '9',
    vehicle: 672154,
    driver: 'Aisha Al-Farsi',
    startingRoute: 'Dubai, UAE',
    endingRoute: 'Singapore',
    warning: 'Oil leakage',
    fuelLevel: 38,
    progress: 60,
    lastUpdated: '6m ago'
  },
  {
    id: '10',
    vehicle: 758932,
    driver: 'Carlos Ruiz',
    startingRoute: 'Madrid, Spain',
    endingRoute: 'Bangkok, Thailand',
    warning: 'Fuel problems',
    fuelLevel: 12,
    progress: 85,
    lastUpdated: '4m ago'
  },
  {
    id: '11',
    vehicle: 823456,
    driver: 'Giulia Romano',
    startingRoute: 'Rome, Italy',
    endingRoute: 'Cairo, Egypt',
    warning: 'No warning',
    fuelLevel: 77,
    progress: 30,
    lastUpdated: '18m ago'
  },
  {
    id: '12',
    vehicle: 934567,
    driver: 'Bram de Vries',
    startingRoute: 'Amsterdam, Netherlands',
    endingRoute: 'Seoul, South Korea',
    warning: 'Ecu not responding',
    fuelLevel: 55,
    progress: 55,
    lastUpdated: '1m ago'
  },
  {
    id: '13',
    vehicle: 105672,
    driver: 'Elin Berg',
    startingRoute: 'Stockholm, Sweden',
    endingRoute: 'Jakarta, Indonesia',
    warning: 'Temperature not optimal',
    fuelLevel: 48,
    progress: 70,
    lastUpdated: '9m ago'
  },
  {
    id: '14',
    vehicle: 218934,
    driver: 'Paul Gruber',
    startingRoute: 'Vienna, Austria',
    endingRoute: 'Manila, Philippines',
    warning: 'Oil leakage',
    fuelLevel: 27,
    progress: 45,
    lastUpdated: '7m ago'
  },
  {
    id: '15',
    vehicle: 345789,
    driver: 'Sofia Dubois',
    startingRoute: 'Brussels, Belgium',
    endingRoute: 'Lagos, Nigeria',
    warning: 'Fuel problems',
    fuelLevel: 16,
    progress: 65,
    lastUpdated: '2m ago'
  },
  {
    id: '16',
    vehicle: 467123,
    driver: 'Noah Keller',
    startingRoute: 'Zurich, Switzerland',
    endingRoute: 'Nairobi, Kenya',
    warning: 'No warning',
    fuelLevel: 84,
    progress: 80,
    lastUpdated: '25m ago'
  },
  {
    id: '17',
    vehicle: 578245,
    driver: 'Freja Nielsen',
    startingRoute: 'Copenhagen, Denmark',
    endingRoute: 'Casablanca, Morocco',
    warning: 'Temperature not optimal',
    fuelLevel: 51,
    progress: 35,
    lastUpdated: '11m ago'
  },
  {
    id: '18',
    vehicle: 689456,
    driver: 'Mikko Virtanen',
    startingRoute: 'Helsinki, Finland',
    endingRoute: 'Addis Ababa, Ethiopia',
    warning: 'Ecu not responding',
    fuelLevel: 63,
    progress: 95,
    lastUpdated: '3m ago'
  },
  {
    id: '19',
    vehicle: 790567,
    driver: 'Ingrid Solberg',
    startingRoute: 'Oslo, Norway',
    endingRoute: 'Algiers, Algeria',
    warning: 'Oil leakage',
    fuelLevel: 22,
    progress: 20,
    lastUpdated: '14m ago'
  },
  {
    id: '20',
    vehicle: 812345,
    driver: 'Adam Nowak',
    startingRoute: 'Warsaw, Poland',
    endingRoute: 'Tunis, Tunisia',
    warning: 'Fuel problems',
    fuelLevel: 11,
    progress: 88,
    lastUpdated: '5m ago'
  },
  {
    id: '21',
    vehicle: 923456,
    driver: 'Tereza Novak',
    startingRoute: 'Prague, Czech Republic',
    endingRoute: 'Rabat, Morocco',
    warning: 'No warning',
    fuelLevel: 88,
    progress: 42,
    lastUpdated: '30m ago'
  },
  {
    id: '22',
    vehicle: 134567,
    driver: 'Zoltan Kovacs',
    startingRoute: 'Budapest, Hungary',
    endingRoute: 'Dakar, Senegal',
    warning: 'Temperature not optimal',
    fuelLevel: 41,
    progress: 67,
    lastUpdated: '10m ago'
  },
  {
    id: '23',
    vehicle: 245678,
    driver: 'Ana Popescu',
    startingRoute: 'Bucharest, Romania',
    endingRoute: 'Accra, Ghana',
    warning: 'Oil leakage',
    fuelLevel: 34,
    progress: 52,
    lastUpdated: '6m ago'
  },
  {
    id: '24',
    vehicle: 356789,
    driver: 'Ivan Dimitrov',
    startingRoute: 'Sofia, Bulgaria',
    endingRoute: 'Abidjan, Ivory Coast',
    warning: 'Ecu not responding',
    fuelLevel: 57,
    progress: 78,
    lastUpdated: '2m ago'
  },
  {
    id: '25',
    vehicle: 467890,
    driver: 'Elena Papadopoulos',
    startingRoute: 'Athens, Greece',
    endingRoute: 'Bamako, Mali',
    warning: 'Fuel problems',
    fuelLevel: 13,
    progress: 33,
    lastUpdated: '8m ago'
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <VehicleRouteDatatable data={vehicleData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
