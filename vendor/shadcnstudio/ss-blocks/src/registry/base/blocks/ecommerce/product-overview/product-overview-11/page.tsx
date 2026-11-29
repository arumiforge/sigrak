import ProductOverview from '@/components/shadcn-studio/blocks/product-overview-11/product-overview-11'

const product = {
  title: "Women's Blue Lazy Garfield Graphic Printed Oversized T-shirt",
  description:
    'Stay effortlessly cool and comfortable with our blue oversized t-shirt. Crafted from soft, breathable cotton.',
  price: 49,
  originalPrice: 199,
  rating: 4.5,
  reviews: 210,

  images: [
    'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-44.png',
    'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-45.png',
    'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-46.png',
    'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-47.png',
    'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-48.png',
    'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-49.png',
    'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-50.png',
    'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-51.png'
  ],

  colors: [
    { name: 'Surf the Web', value: '#3b5bdb' },
    { name: 'Rustic Clay', value: '#c2540f' },
    { name: 'Forest Green', value: '#2f9e44' }
  ],

  sizes: [
    { label: 'XS', note: '1 left' },
    { label: 'S' },
    { label: 'M' },
    { label: 'L', note: '2 left' },
    { label: 'XL' }
  ]
}

const ProductOverviewPage = () => {
  return <ProductOverview product={product} />
}

export default ProductOverviewPage
