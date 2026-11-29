export type PropertyType = 'apartment' | 'villa' | 'commercial' | 'studio'

export type MapProperty = {
  id: string
  name: string
  address: string
  type: PropertyType
  bedrooms: number | null
  bathrooms: number
  sqft: number
  monthlyRent: number
  rating: number
  reviewCount: number
  availableFrom: boolean
  lat: number
  lng: number
  image: string
  amenities: string[]
  description: string
}

const PROPERTY_IMAGE_BASE = 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/map'

export function getPropertyImage(image: string, width: number) {
  return `${PROPERTY_IMAGE_BASE}/${image}.png?width=${width}&format=auto`
}

export const TYPE_LABELS: Record<PropertyType, string> = {
  apartment: 'Apartment',
  villa: 'Villa',
  studio: 'Studio',
  commercial: 'Commercial'
}

export const TYPE_PIN_COLORS: Record<PropertyType, string> = {
  apartment: 'bg-blue-600 dark:bg-blue-400',
  villa: 'bg-emerald-600 dark:bg-emerald-400',
  studio: 'bg-violet-600 dark:bg-violet-400',
  commercial: 'bg-amber-600 dark:bg-amber-400'
}

export const properties: MapProperty[] = [
  {
    id: 'prop-1',
    name: 'Manhattan Skyline Loft',
    address: 'Financial District, New York, US',
    type: 'apartment',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1150,
    monthlyRent: 5200,
    rating: 4.6,
    reviewCount: 214,
    availableFrom: true,
    lat: 40.7075,
    lng: -74.0113,
    image: 'image-1',
    amenities: ['Gym', 'Elevator', 'Security'],
    description: 'A bright corner loft with floor-to-ceiling windows overlooking the Financial District skyline.'
  },
  {
    id: 'prop-2',
    name: 'Financial District Suite',
    address: 'Financial District, Toronto, CA',
    type: 'commercial',
    bedrooms: null,
    bathrooms: 3,
    sqft: 3200,
    monthlyRent: 5800,
    rating: 4.2,
    reviewCount: 98,
    availableFrom: false,
    lat: 43.6483,
    lng: -79.3789,
    image: 'image-2',
    amenities: ['Parking', 'Elevator', 'Security', 'Air Conditioning'],
    description: 'A flexible commercial suite in the heart of the Financial District, steps from transit.'
  },
  {
    id: 'prop-3',
    name: 'Notting Hill Townhouse',
    address: 'Notting Hill, London, UK',
    type: 'villa',
    bedrooms: 4,
    bathrooms: 3,
    sqft: 2400,
    monthlyRent: 7400,
    rating: 4.8,
    reviewCount: 156,
    availableFrom: true,
    lat: 51.5094,
    lng: -0.1967,
    image: 'image-3',
    amenities: ['Garden', 'Parking', 'Pet Friendly'],
    description: 'A classic Notting Hill townhouse with a private garden, moments from Portobello Road.'
  },
  {
    id: 'prop-4',
    name: 'Le Marais Studio',
    address: 'Le Marais, Paris, FR',
    type: 'studio',
    bedrooms: 1,
    bathrooms: 1,
    sqft: 480,
    monthlyRent: 2100,
    rating: 4.4,
    reviewCount: 87,
    availableFrom: true,
    lat: 48.8589,
    lng: 2.3611,
    image: 'image-4',
    amenities: ['WiFi', 'Air Conditioning'],
    description: 'A cozy studio on a cobbled Le Marais street, close to cafes and galleries.'
  },
  {
    id: 'prop-5',
    name: 'Alfama Riverside Villa',
    address: 'Alfama, Lisbon, PT',
    type: 'villa',
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1400,
    monthlyRent: 3800,
    rating: 3.8,
    reviewCount: 321,
    availableFrom: true,
    lat: 38.7139,
    lng: -9.1301,
    image: 'image-5',
    amenities: ['Pool', 'Garden', 'Gym', 'Security', 'Air Conditioning'],
    description: 'A traditional Alfama villa with panoramic Tagus river views and a shaded courtyard pool.'
  },
  {
    id: 'prop-6',
    name: 'Downtown Business Tower',
    address: 'Downtown, Dubai, UAE',
    type: 'commercial',
    bedrooms: null,
    bathrooms: 4,
    sqft: 4200,
    monthlyRent: 9600,
    rating: 4.5,
    reviewCount: 132,
    availableFrom: false,
    lat: 25.1972,
    lng: 55.2744,
    image: 'image-6',
    amenities: ['Parking', 'Elevator', 'Security', 'Air Conditioning'],
    description: 'A full-floor office tower suite in Downtown Dubai with skyline views over the fountain.'
  },
  {
    id: 'prop-7',
    name: 'Bandra Sea View Apartment',
    address: 'Bandra West, Mumbai, IN',
    type: 'apartment',
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1350,
    monthlyRent: 2600,
    rating: 4.3,
    reviewCount: 176,
    availableFrom: true,
    lat: 19.0596,
    lng: 72.8295,
    image: 'image-7',
    amenities: ['Parking', 'Gym', 'Security', 'Air Conditioning'],
    description: 'A sea-facing Bandra apartment with wraparound balconies and Arabian Sea sunsets.'
  },
  {
    id: 'prop-8',
    name: 'Shibuya Compact Studio',
    address: 'Shibuya, Tokyo, JP',
    type: 'studio',
    bedrooms: 1,
    bathrooms: 1,
    sqft: 320,
    monthlyRent: 1800,
    rating: 4.7,
    reviewCount: 243,
    availableFrom: true,
    lat: 35.6595,
    lng: 139.7005,
    image: 'image-8',
    amenities: ['WiFi', 'Elevator'],
    description: 'An efficient Shibuya studio steps from the station, ideal for city living.'
  },
  {
    id: 'prop-9',
    name: 'KLCC Residence',
    address: 'KLCC, Kuala Lumpur, MY',
    type: 'apartment',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 980,
    monthlyRent: 1600,
    rating: 4.1,
    reviewCount: 64,
    availableFrom: true,
    lat: 3.158,
    lng: 101.7118,
    image: 'image-9',
    amenities: ['Pool', 'Gym', 'Parking', 'Security'],
    description: 'A modern KLCC residence with resort-style amenities and Petronas Towers views.'
  },
  {
    id: 'prop-10',
    name: 'Bondi Beach House',
    address: 'Bondi Beach, Sydney, AU',
    type: 'villa',
    bedrooms: 5,
    bathrooms: 4,
    sqft: 3100,
    monthlyRent: 8900,
    rating: 4.9,
    reviewCount: 289,
    availableFrom: false,
    lat: -33.8908,
    lng: 151.2743,
    image: 'image-10',
    amenities: ['Pool', 'Garden', 'Parking', 'Pet Friendly'],
    description: 'A beachfront Bondi house with a private pool, steps from the sand and coastal walk.'
  }
]

export function formatRent(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(amount)
}
