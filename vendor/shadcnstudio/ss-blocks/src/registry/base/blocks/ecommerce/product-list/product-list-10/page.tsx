import ProductList from '@/components/shadcn-studio/blocks/product-list-10/product-list-10'

const promo = {
  title: 'Big Savings on Your Top Picks!',
  offerLabel: 'Offers end today:',
  countdown: { days: 1, hours: 12, minutes: 45, seconds: 2 },
  ctaLabel: 'Shop Now',
  ctaLink: '#'
}

const productList = [
  {
    productSrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-list/image-49.png',
    productAlt: 'Boat earbuds',
    productLink: '#',
    brand: 'Boat',
    name: "Layer'r Wottagirl Vanilla twist...",
    price: 225,
    originalPrice: 249,
    badge: { label: '20% off', variant: 'destructive' as const }
  },
  {
    productSrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-list/image-50.png',
    productAlt: 'Samsung smartwatch',
    productLink: '#',
    brand: 'Samsung',
    name: "Layer'r Wottagirl Vanilla twist...",
    price: 225,
    originalPrice: 249,
    badge: { label: '20% off', variant: 'destructive' as const }
  },
  {
    productSrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-list/image-51.png',
    productAlt: 'Fusion Pro Wireless Gaming Controller',
    productLink: '#',
    brand: 'PowerA',
    name: "Layer'r Wottagirl Vanilla twist...",
    price: 225,
    originalPrice: 249,
    badge: { label: 'New', variant: 'new' as const }
  },
  {
    productSrc: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-list/image-52.png',
    productAlt: 'AirPods Max Over-Ear Wireless Headphone',
    productLink: '#',
    brand: 'Apple',
    name: "Layer'r Wottagirl Vanilla twist...",
    price: 225,
    originalPrice: 249,
    badge: { label: '20% off', variant: 'destructive' as const }
  }
]

const ProductListPage = () => {
  return <ProductList heading='Deals of the Day 🔥' promo={promo} products={productList} />
}

export default ProductListPage
