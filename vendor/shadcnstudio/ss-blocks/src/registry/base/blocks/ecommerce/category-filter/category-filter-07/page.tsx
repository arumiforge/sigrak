import CategoryFilter, {
  type CategoryFilterProduct
} from '@/components/shadcn-studio/blocks/category-filter-07/category-filter-07'

const products: CategoryFilterProduct[] = [
  {
    id: 'beach-1',
    name: 'Maldives Overwater Bungalow Escape',
    category: 'Beach',
    price: 2899,
    rating: 4.8,
    isPremium: true,
    deliveryDays: 5,
    location: 'Maldives',
    meta: 'All-inclusive',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-58.png',
    imageAlt: 'Overwater bungalows in the Maldives'
  },
  {
    id: 'beach-2',
    name: 'Bali Beach & Temple Retreat',
    category: 'Beach',
    price: 1299,
    rating: 4.6,
    deliveryDays: 7,
    location: 'Bali, Indonesia',
    meta: 'Free cancellation',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-59.png',
    imageAlt: 'Beach and temple views in Bali'
  },
  {
    id: 'beach-3',
    name: 'Santorini Sunset Getaway',
    category: 'Beach',
    price: 1599,
    rating: 4.7,
    deliveryDays: 4,
    location: 'Santorini, Greece',
    meta: 'Best seller',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-60.png',
    imageAlt: 'Whitewashed cliffside village in Santorini'
  },
  {
    id: 'adventure-1',
    name: 'Swiss Alps Hiking Adventure',
    category: 'Adventure',
    price: 2199,
    rating: 4.5,
    deliveryDays: 6,
    location: 'Swiss Alps, Switzerland',
    meta: 'Small group',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-61.png',
    imageAlt: 'Hiking trail through the Swiss Alps'
  },
  {
    id: 'adventure-2',
    name: 'Patagonia Trekking Expedition',
    category: 'Adventure',
    price: 3499,
    rating: 4.9,
    isPremium: true,
    deliveryDays: 10,
    location: 'Patagonia, Chile',
    meta: 'Only 4 spots left',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-62.png',
    imageAlt: 'Mountain trekking trail in Patagonia'
  },
  {
    id: 'adventure-3',
    name: 'Iceland Northern Lights Tour',
    category: 'Adventure',
    price: 799,
    rating: 4.4,
    deliveryDays: 2,
    location: 'Reykjavik, Iceland',
    meta: 'Weekend getaway',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-63.png',
    imageAlt: 'Northern lights over an Icelandic landscape'
  },
  {
    id: 'cultural-1',
    name: 'Kyoto Temples & Gardens Tour',
    category: 'Cultural',
    price: 1899,
    rating: 4.7,
    deliveryDays: 5,
    location: 'Kyoto, Japan',
    meta: 'Guided tour',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-64.png',
    imageAlt: 'Traditional temple and gardens in Kyoto'
  },
  {
    id: 'cultural-2',
    name: 'Rome Historical Highlights',
    category: 'Cultural',
    price: 1099,
    rating: 4.3,
    deliveryDays: 4,
    location: 'Rome, Italy',
    meta: 'Skip-the-line access',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-65.png',
    imageAlt: 'Historic landmarks in Rome'
  },
  {
    id: 'cultural-3',
    name: 'Marrakech Souks & Sahara Tour',
    category: 'Cultural',
    price: 1699,
    rating: 4.6,
    isPremium: true,
    deliveryDays: 8,
    location: 'Marrakech, Morocco',
    meta: 'Desert camp included',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-66.png',
    imageAlt: 'Marrakech souks and Sahara desert scenery'
  },
  {
    id: 'wildlife-1',
    name: 'Serengeti Safari Adventure',
    category: 'Wildlife',
    price: 3299,
    rating: 4.9,
    deliveryDays: 6,
    location: 'Serengeti, Tanzania',
    meta: 'Luxury lodge',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-67.png',
    imageAlt: 'Safari wildlife on the Serengeti plains'
  },
  {
    id: 'wildlife-2',
    name: 'Amazon Rainforest Expedition',
    category: 'Wildlife',
    price: 2599,
    rating: 4.5,
    deliveryDays: 9,
    location: 'Amazon, Brazil',
    meta: 'Eco-lodge stay',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-68.png',
    imageAlt: 'Dense rainforest canopy in the Amazon'
  },
  {
    id: 'wildlife-3',
    name: 'Galápagos Wildlife Cruise',
    category: 'Wildlife',
    price: 3999,
    rating: 4.8,
    isPremium: true,
    deliveryDays: 7,
    location: 'Galápagos Islands, Ecuador',
    meta: 'All-inclusive cruise',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-69.png',
    imageAlt: 'Coastal wildlife in the Galápagos Islands'
  }
]

const CategoryFilterPage = () => {
  return <CategoryFilter products={products} />
}

export default CategoryFilterPage
