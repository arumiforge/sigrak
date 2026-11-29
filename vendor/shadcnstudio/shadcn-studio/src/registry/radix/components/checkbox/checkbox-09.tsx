import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Checkbox } from '@/registry/radix/ui/checkbox'
import { Label } from '@/registry/radix/ui/label'

const fruits = [
  {
    label: 'Apple',
    icon: (
      <IconPlaceholder
        lucide='AppleIcon'
        tabler='IconBrandApple'
        hugeicons='AppleIcon'
        phosphor='AppleLogoIcon'
        remixicon='RiAppleLine'
        aria-hidden='true'
      />
    )
  },
  {
    label: 'Cherry',
    icon: (
      <IconPlaceholder
        lucide='CherryIcon'
        tabler='IconCherry'
        hugeicons='CherryIcon'
        phosphor='CherriesIcon'
        remixicon='RiSeedlingLine'
        aria-hidden='true'
      />
    )
  },
  {
    label: 'Grape',
    icon: (
      <IconPlaceholder
        lucide='GrapeIcon'
        tabler='IconCherry'
        hugeicons='GrapesIcon'
        phosphor='CherriesIcon'
        remixicon='RiPlantLine'
        aria-hidden='true'
      />
    )
  }
]

const CheckboxVerticalGroupDemo = () => {
  return (
    <div className='space-y-4'>
      <Label className='font-semibold'>Favorite Fruits</Label>
      <div className='flex flex-col gap-4'>
        {fruits.map(({ label, icon }) => (
          <div key={label} className='flex items-center gap-2'>
            <Checkbox id={label} />
            <Label htmlFor={label} className='*:[svg]:size-4'>
              {icon}
              {label}
            </Label>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CheckboxVerticalGroupDemo
