import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import ProductCategory from '@/components/shadcn-studio/blocks/product-category-06/product-category-06'

const productCards = [
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-24.png',
    title: 'Sofas',
    icon: (
      <IconPlaceholder
        lucide='SofaIcon'
        tabler='IconSofa'
        hugeicons='Sofa02Icon'
        phosphor='Couch'
        remixicon='RiSofaLine'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-23.png',
    title: 'Chair',
    icon: (
      <IconPlaceholder
        lucide='ArmchairIcon'
        tabler='IconArmchair'
        hugeicons='Armchair'
        phosphor='ArmchairIcon'
        remixicon='RiArmchairLine'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-22.png',
    title: 'Lamp',
    icon: (
      <IconPlaceholder
        lucide='LampFloorIcon'
        tabler='IconLamp'
        hugeicons='LampIcon'
        phosphor='Lamp'
        remixicon='RiKeynoteLine'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-21.png',
    title: 'Wardrobe',
    icon: (
      <IconPlaceholder
        lucide='Columns2Icon'
        tabler='IconColumns2'
        hugeicons='Columns2'
        phosphor='SquareSplitHorizontalIcon'
        remixicon='RiLayoutColumnLine'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-24.png',
    title: 'Sofas',
    icon: (
      <IconPlaceholder
        lucide='SofaIcon'
        tabler='IconSofa'
        hugeicons='Sofa02Icon'
        phosphor='Couch'
        remixicon='RiSofaLine'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-23.png',
    title: 'Chair',
    icon: (
      <IconPlaceholder
        lucide='ArmchairIcon'
        tabler='IconArmchair'
        hugeicons='Armchair'
        phosphor='ArmchairIcon'
        remixicon='RiArmchairLine'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-22.png',
    title: 'Lamp',
    icon: (
      <IconPlaceholder
        lucide='LampFloorIcon'
        tabler='IconLamp'
        hugeicons='LampIcon'
        phosphor='Lamp'
        remixicon='RiKeynoteLine'
        className='size-7 shrink-0 stroke-1'
      />
    ),
    productLink: '#'
  },
  {
    img: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-category/image-21.png',
    title: 'Wardrobe',
    icon: (
      <IconPlaceholder
        lucide='Columns2Icon'
        tabler='IconColumns2'
        hugeicons='Columns2'
        phosphor='SquareSplitHorizontalIcon'
        remixicon='RiLayoutColumnLine'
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
