import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import ProductCategory from '@/components/shadcn-studio/blocks/product-category-12/product-category-12'

const productCards = [
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-43.png',
    title: "Womens' Clothes",
    discountNumber: 50,
    icon: (
      <IconPlaceholder
        lucide='ShirtIcon'
        tabler='IconShirt'
        hugeicons='Shirt01Icon'
        phosphor='TShirtIcon'
        remixicon='RiTShirt2Line'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-44.png',
    title: 'Handbags',
    icon: (
      <IconPlaceholder
        lucide='ShoppingBagIcon'
        tabler='IconShoppingBag'
        hugeicons='ShoppingBag03Icon'
        phosphor='ShoppingBagOpenIcon'
        remixicon='RiShoppingBag3Line'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-45.png',
    title: "Men's Clothes",
    discountNumber: 50,
    icon: (
      <IconPlaceholder
        lucide='ShirtIcon'
        tabler='IconShirt'
        hugeicons='Shirt01Icon'
        phosphor='TShirtIcon'
        remixicon='RiTShirt2Line'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-46.png',
    title: "Women's Footwear",
    discountNumber: 30,
    icon: (
      <IconPlaceholder
        lucide='FootprintsIcon'
        tabler='IconShoe'
        hugeicons='Footprints'
        phosphor='FootprintsIcon'
        remixicon='RiFootprintLine'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-50.png',
    title: "Men's Footwear",
    icon: (
      <IconPlaceholder
        lucide='FootprintsIcon'
        tabler='IconShoe'
        hugeicons='Footprints'
        phosphor='FootprintsIcon'
        remixicon='RiFootprintLine'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-49.png',
    title: 'Home Appliances',
    discountNumber: 50,
    icon: (
      <IconPlaceholder
        lucide='SproutIcon'
        tabler='IconSeedling'
        hugeicons='Sprout'
        phosphor='ArrowsOutIcon'
        remixicon='RiSeedlingLine'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-48.png',
    title: "Kid's Clothes",
    icon: (
      <IconPlaceholder
        lucide='BabyIcon'
        tabler='IconMoodBoy'
        hugeicons='Baby01Icon'
        phosphor='BabyIcon'
        remixicon='RiEmotionHappyLine'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-47.png',
    title: 'newArrival',
    newArrival: true,
    icon: (
      <IconPlaceholder
        lucide='GlassesIcon'
        tabler='IconStereoGlasses'
        hugeicons='GlassesIcon'
        phosphor='EyeglassesIcon'
        remixicon='RiGlasses2Line'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  }
]

const ProductCategoryPage = () => {
  return <ProductCategory productCards={productCards} />
}

export default ProductCategoryPage
