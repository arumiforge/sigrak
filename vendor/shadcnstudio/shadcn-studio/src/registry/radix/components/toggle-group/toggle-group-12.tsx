import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ToggleGroup, ToggleGroupItem } from '@/registry/radix/ui/toggle-group'

const ToggleGroupLayout = () => {
  return (
    <div className='flex items-center justify-center'>
      <ToggleGroup type='single' defaultValue='2' size='lg' variant='outline' spacing={0}>
        <ToggleGroupItem value='1' aria-label='chart line'>
          <IconPlaceholder
            lucide='MonitorIcon'
            tabler='IconDeviceDesktop'
            hugeicons='ComputerIcon'
            phosphor='MonitorIcon'
            remixicon='RiComputerLine'
          />
        </ToggleGroupItem>
        <ToggleGroupItem value='2' aria-label='chart column'>
          <IconPlaceholder
            lucide='TabletIcon'
            tabler='IconDeviceTablet'
            hugeicons='Tablet01Icon'
            phosphor='DeviceTabletCameraIcon'
            remixicon='RiTabletLine'
          />
        </ToggleGroupItem>
        <ToggleGroupItem value='3' aria-label='chart pie'>
          <IconPlaceholder
            lucide='SmartphoneIcon'
            tabler='IconDeviceMobile'
            hugeicons='SmartPhone01Icon'
            phosphor='DeviceMobileCameraIcon'
            remixicon='RiSmartphoneLine'
          />
        </ToggleGroupItem>
        <ToggleGroupItem value='4' aria-label='chart scatter'>
          <IconPlaceholder
            lucide='SquareArrowOutUpRightIcon'
            tabler='IconExternalLink'
            hugeicons='Share05Icon'
            phosphor='ArrowSquareOutIcon'
            remixicon='RiExternalLinkLine'
          />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}

export default ToggleGroupLayout
