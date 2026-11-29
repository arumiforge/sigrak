import { Card } from '@/components/ui/card'

import PackageDatatable, {
  type Item
} from '@/components/shadcn-studio/blocks/datatable-filtering-04/datatable-filtering-04'

const packageData: Item[] = [
  {
    id: '1',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-58.png',
    package: 'Petra Treasury Discovery',
    location: 'Petra, Jordan',
    category: 'cultural',
    packageType: 'regular',
    days: 6,
    nights: 5,
    price: 899,
    rating: 4.8,
    status: 'published'
  },
  {
    id: '2',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-59.png',
    package: 'Giza Pyramids Explorer',
    location: 'Giza, Egypt',
    category: 'cultural',
    packageType: 'premium',
    days: 5,
    nights: 4,
    price: 749,
    rating: 4.6,
    status: 'published'
  },
  {
    id: '3',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-60.png',
    package: 'Chichén Itzá Ancient Wonders',
    location: 'Yucatán, Mexico',
    category: 'cultural',
    packageType: 'premium',
    days: 7,
    nights: 6,
    price: 2199,
    rating: 4.9,
    status: 'published'
  },
  {
    id: '4',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-61.png',
    package: 'Great Wall Adventure',
    location: 'China',
    category: 'adventure',
    packageType: 'regular',
    days: 6,
    nights: 5,
    price: 2099,
    rating: 4.6,
    status: 'draft'
  },
  {
    id: '5',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-62.png',
    package: 'Petra Ancient City Tour',
    location: 'Petra, Jordan',
    category: 'cultural',
    packageType: 'regular',
    days: 8,
    nights: 7,
    price: 1149,
    rating: 4.6,
    status: 'published'
  },
  {
    id: '6',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-63.png',
    package: 'Agra Heritage & Marble Tombs',
    location: 'Agra, India',
    category: 'cultural',
    packageType: 'premium',
    days: 6,
    nights: 5,
    price: 1299,
    rating: 4.7,
    status: 'published'
  },
  {
    id: '7',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-64.png',
    package: 'Giza Sphinx & Pyramids',
    location: 'Giza, Egypt',
    category: 'cultural',
    packageType: 'regular',
    days: 5,
    nights: 4,
    price: 3299,
    rating: 4.9,
    status: 'published'
  },
  {
    id: '8',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-65.png',
    package: 'London Royal Heritage Escape',
    location: 'London, England',
    category: 'cultural',
    packageType: 'premium',
    days: 5,
    nights: 4,
    price: 2899,
    rating: 4.8,
    status: 'draft'
  },
  {
    id: '9',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-66.png',
    package: 'Golden Temple Spiritual Journey',
    location: 'Amritsar, India',
    category: 'cultural',
    packageType: 'regular',
    days: 6,
    nights: 5,
    price: 2549,
    rating: 4.8,
    status: 'published'
  },
  {
    id: '10',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-67.png',
    package: 'Tropical Island Escape',
    location: 'Tropical Coast',
    category: 'beach',
    packageType: 'premium',
    days: 9,
    nights: 8,
    price: 3299,
    rating: 4.9,
    status: 'published'
  },
  {
    id: '11',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-68.png',
    package: 'Taj Mahal Heritage Escape',
    location: 'Agra, India',
    category: 'cultural',
    packageType: 'premium',
    days: 6,
    nights: 5,
    price: 2699,
    rating: 4.8,
    status: 'published'
  },
  {
    id: '12',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-69.png',
    package: 'Taj Mahal Classic Tour',
    location: 'Agra, India',
    category: 'cultural',
    packageType: 'regular',
    days: 5,
    nights: 4,
    price: 1599,
    rating: 4.6,
    status: 'draft'
  },
  {
    id: '13',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-58.png',
    package: 'Petra Rose City Expedition',
    location: 'Petra, Jordan',
    category: 'adventure',
    packageType: 'regular',
    days: 7,
    nights: 6,
    price: 2399,
    rating: 4.9,
    status: 'published'
  },
  {
    id: '14',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-59.png',
    package: 'Egypt Ancient Wonders Journey',
    location: 'Cairo to Giza, Egypt',
    category: 'cultural',
    packageType: 'premium',
    days: 14,
    nights: 13,
    price: 4699,
    rating: 4.9,
    status: 'published'
  },
  {
    id: '15',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-60.png',
    package: 'Mayan Civilization Discovery',
    location: 'Yucatán, Mexico',
    category: 'cultural',
    packageType: 'regular',
    days: 8,
    nights: 7,
    price: 1899,
    rating: 4.7,
    status: 'published'
  },
  {
    id: '16',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-61.png',
    package: 'Great Wall of China Explorer',
    location: 'China',
    category: 'adventure',
    packageType: 'regular',
    days: 6,
    nights: 5,
    price: 2399,
    rating: 4.8,
    status: 'published'
  },
  {
    id: '17',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-62.png',
    package: 'Petra Complete Discovery',
    location: 'Petra, Jordan',
    category: 'cultural',
    packageType: 'premium',
    days: 10,
    nights: 9,
    price: 3499,
    rating: 4.9,
    status: 'draft'
  },
  {
    id: '18',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-63.png',
    package: 'Agra Mughal Heritage Tour',
    location: 'Agra, India',
    category: 'cultural',
    packageType: 'regular',
    days: 4,
    nights: 3,
    price: 1999,
    rating: 4.7,
    status: 'published'
  },
  {
    id: '19',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-64.png',
    package: 'Giza Ancient Egypt Adventure',
    location: 'Giza, Egypt',
    category: 'adventure',
    packageType: 'regular',
    days: 4,
    nights: 3,
    price: 1599,
    rating: 4.6,
    status: 'published'
  },
  {
    id: '20',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-65.png',
    package: 'London Historic Landmarks',
    location: 'London, England',
    category: 'cultural',
    packageType: 'premium',
    days: 9,
    nights: 8,
    price: 3199,
    rating: 4.8,
    status: 'published'
  },
  {
    id: '21',
    packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-66.png',
    package: 'Amritsar Golden Temple Retreat',
    location: 'Amritsar, India',
    category: 'cultural',
    packageType: 'premium',
    days: 4,
    nights: 3,
    price: 2299,
    rating: 0,
    status: 'draft'
  }
]

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <PackageDatatable data={packageData} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
