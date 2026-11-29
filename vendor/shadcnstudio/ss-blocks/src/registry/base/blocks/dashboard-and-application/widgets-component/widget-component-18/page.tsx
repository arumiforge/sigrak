import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import TopProductsCard from '@/components/shadcn-studio/blocks/widget-top-products'

// Product by sales data
const productsBySalesData = [
  {
    icon: (
      <IconPlaceholder
        lucide='SmartphoneIcon'
        tabler='IconDeviceMobile'
        hugeicons='SmartPhone01Icon'
        phosphor='DeviceMobileCameraIcon'
        remixicon='RiSmartphoneLine'
      />
    ),
    productName: 'Samsung galaxy S25',
    productBrand: 'Samsung',
    sales: '$32,203'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LaptopIcon'
        tabler='IconDeviceLaptop'
        hugeicons='LaptopIcon'
        phosphor='LaptopIcon'
        remixicon='RiMacbookLine'
      />
    ),
    productName: 'Apple MacBook Pro',
    productBrand: 'Apple',
    sales: '$1,299'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='HeadphonesIcon'
        tabler='IconHeadphones'
        hugeicons='HeadphonesIcon'
        phosphor='HeadphonesIcon'
        remixicon='RiHeadphoneLine'
      />
    ),
    productName: 'Sony WH-1000XM4',
    productBrand: 'Sony',
    sales: '$348'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LaptopMinimalIcon'
        tabler='IconDeviceLaptop'
        hugeicons='LaptopIcon'
        phosphor='LaptopIcon'
        remixicon='RiMacbookLine'
      />
    ),
    productName: 'Dell XPS 13',
    productBrand: 'Dell',
    sales: '$999'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='WatchIcon'
        tabler='IconDeviceWatch'
        hugeicons='Watch01Icon'
        phosphor='WatchIcon'
        remixicon='RiTimer2Line'
      />
    ),
    productName: 'Smart band 4',
    productBrand: 'Xiaomi',
    sales: '$749'
  }
]

// Products by volume data
const productsByVolumeData = [
  {
    icon: (
      <IconPlaceholder
        lucide='LaptopIcon'
        tabler='IconDeviceLaptop'
        hugeicons='LaptopIcon'
        phosphor='LaptopIcon'
        remixicon='RiMacbookLine'
      />
    ),
    productName: 'Dell XPS 13',
    productBrand: 'Dell',
    volume: '200k',
    changePercentage: 5
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TabletIcon'
        tabler='IconDeviceTablet'
        hugeicons='Tablet01Icon'
        phosphor='DeviceTabletCameraIcon'
        remixicon='RiTabletLine'
      />
    ),
    productName: 'Apple iPad',
    productBrand: 'Apple',
    volume: '80K',
    changePercentage: 10
  },
  {
    icon: (
      <IconPlaceholder
        lucide='Gamepad2Icon'
        tabler='IconDeviceGamepad2'
        hugeicons='GameController03Icon'
        phosphor='GameControllerIcon'
        remixicon='RiGamepadLine'
      />
    ),
    productName: 'Sony PlayStation 5',
    productBrand: 'Sony',
    volume: '30k',
    changePercentage: -20
  },
  {
    icon: (
      <IconPlaceholder
        lucide='MonitorIcon'
        tabler='IconDeviceDesktop'
        hugeicons='ComputerIcon'
        phosphor='MonitorIcon'
        remixicon='RiComputerLine'
      />
    ),
    productName: 'IMac pro',
    productBrand: 'Apple',
    volume: '15k',
    changePercentage: 12
  },
  {
    icon: (
      <IconPlaceholder
        lucide='SmartphoneIcon'
        tabler='IconDeviceMobile'
        hugeicons='SmartPhone01Icon'
        phosphor='DeviceMobileCameraIcon'
        remixicon='RiSmartphoneLine'
      />
    ),
    productName: 'Samsung galaxy S25',
    productBrand: 'Samsung',
    volume: '12.4k',
    changePercentage: -15
  }
]

const WidgetCardPreview = () => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-16'>
      <div className='flex justify-center'>
        <TopProductsCard
          salesTitle='Top Products by Sales'
          volumeTitle='Top Products by Volume'
          productsBySalesData={productsBySalesData}
          productsByVolumeData={productsByVolumeData}
          className='w-full max-w-200'
        />
      </div>
    </div>
  )
}

export default WidgetCardPreview
