import ProductOverview from '@/components/shadcn-studio/blocks/product-overview-10/product-overview-10'

const product = {
  title: 'Where Sound Meets Silence',

  subtitle: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',

  description: 'Experience immersive audio with advanced noise cancellation and all-day comfort.',

  price: 349.99,

  originalPrice: 399.99,

  rating: 4.5,

  reviews: 1245,

  deliveryDate: 'Thu, Nov 21',

  colors: [
    {
      value: 'cream',
      className: 'bg-olive-100',
      images: [
        {
          src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-36.png',
          alt: 'headphone cream front'
        },
        {
          src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-37.png',
          alt: 'headphone cream side'
        },
        {
          src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-38.png',
          alt: 'headphone cream angle'
        },
        {
          src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-39.png',
          alt: 'headphone cream folded'
        }
      ]
    },
    {
      value: 'black',
      className: 'bg-black',
      images: [
        {
          src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-40.png',
          alt: 'headphone black front'
        },
        {
          src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-41.png',
          alt: 'headphone black side'
        },
        {
          src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-42.png',
          alt: 'headphone black angle'
        },
        {
          src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-overview/image-43.png',
          alt: 'headphone black folded'
        }
      ]
    }
  ]
}

const ProductOverviewPage = () => {
  return <ProductOverview product={product} />
}

export default ProductOverviewPage
