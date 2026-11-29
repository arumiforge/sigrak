import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import ProductCategory from '@/components/shadcn-studio/blocks/product-category-04/product-category-04'

const productCards = [
  {
    icon: (
      <IconPlaceholder
        lucide='ShirtIcon'
        tabler='IconShirt'
        hugeicons='Shirt01Icon'
        phosphor='TShirtIcon'
        remixicon='RiTShirt2Line'
        className='size-9.5 shrink-0 stroke-1'
      />
    ),
    title: 'Clothes',
    productNumber: 458,
    productLink: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ShoppingBasketIcon'
        tabler='IconBasket'
        hugeicons='ShoppingBasket03Icon'
        phosphor='BasketIcon'
        remixicon='RiShoppingBasket2Line'
        className='size-9.5 shrink-0 stroke-1'
      />
    ),
    title: 'Ladies Bag',
    productNumber: 144,
    productLink: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='FootprintsIcon'
        tabler='IconShoe'
        hugeicons='Footprints'
        phosphor='FootprintsIcon'
        remixicon='RiFootprintLine'
        className='size-9.5 shrink-0 stroke-1'
      />
    ),
    title: 'Shoes',
    productNumber: 528,
    productLink: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='GemIcon'
        tabler='IconDiamond'
        hugeicons='Diamond02Icon'
        phosphor='SketchLogoIcon'
        remixicon='RiVipDiamondLine'
        className='size-9.5 shrink-0 stroke-1'
      />
    ),
    title: 'Ornaments',
    productNumber: 759,
    productLink: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='WatchIcon'
        tabler='IconDeviceWatch'
        hugeicons='Watch01Icon'
        phosphor='WatchIcon'
        remixicon='RiTimer2Line'
        className='size-9.5 shrink-0 stroke-1'
      />
    ),
    title: 'Watches',
    productNumber: 136,
    productLink: '#'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='SmartphoneIcon'
        tabler='IconDeviceMobile'
        hugeicons='SmartPhone01Icon'
        phosphor='DeviceMobileCameraIcon'
        remixicon='RiSmartphoneLine'
        className='size-9.5 shrink-0 stroke-1'
      />
    ),
    title: 'Smart Phones',
    productNumber: 167,
    productLink: '#'
  }
]

const ProductCategoryPage = () => {
  return <ProductCategory productCards={productCards} />
}

export default ProductCategoryPage
