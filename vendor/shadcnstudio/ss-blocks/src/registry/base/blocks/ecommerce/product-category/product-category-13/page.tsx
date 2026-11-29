import ProductCategory from '@/components/shadcn-studio/blocks/product-category-13/product-category-13'

const shopTheRoomData = {
  title: 'Shop the Room',
  subtitle: 'Explore a curated living space and discover pieces styled to work beautifully together.',
  roomImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-51.png',
  roomImageAlt: 'Minimalist living room with neutral furniture and decor',
  defaultActiveId: 'pillow',
  hotspots: [
    {
      id: 'lamp',
      top: 22,
      left: 28,
      product: {
        name: 'Arc Floor Lamp',
        image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-53.png',
        imageAlt: 'Arc floor lamp',
        imageClassName: 'object-top',
        rating: 4.6,
        totalReviews: 89,
        price: 419,
        description:
          'A sculptural floor lamp with a brushed metal finish and warm ambient glow, perfect for reading corners and evening ambiance.',
        productLink: '#'
      }
    },
    {
      id: 'chair',
      top: 65,
      left: 20,
      product: {
        name: 'Oak Lounge Chair',
        image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-52.png',
        imageAlt: 'Oak lounge chair',
        rating: 4.7,
        totalReviews: 156,
        price: 649,
        description:
          'Crafted from solid oak with a woven seat, this lounge chair brings warmth and character to seating areas and lounge corners.',
        productLink: '#'
      }
    },
    {
      id: 'table',
      top: 76,
      left: 55,
      product: {
        name: 'Walnut Coffee Table',
        image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-55.png',
        imageAlt: 'Walnut coffee table',
        rating: 4.5,
        totalReviews: 72,
        price: 529,
        description:
          'A low-profile coffee table in rich walnut with clean lines, designed to anchor your seating area with understated elegance.',
        productLink: '#'
      }
    },
    {
      id: 'pillow',
      top: 50,
      left: 40,
      featured: true,
      product: {
        name: 'Linen Blend Lumbar Pillow',
        image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-54.png',
        imageAlt: 'Linen blend lumbar pillow',
        rating: 4.8,
        totalReviews: 124,
        price: 289,
        description:
          'Soft linen blend with a subtle texture and earthy tone. Adds comfort and a refined accent to sofas and lounge chairs.',
        productLink: '#'
      }
    }
  ]
}

const ProductCategoryPage = () => {
  return <ProductCategory {...shopTheRoomData} />
}

export default ProductCategoryPage
