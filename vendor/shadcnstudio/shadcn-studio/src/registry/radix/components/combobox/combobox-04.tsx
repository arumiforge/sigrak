'use client'

import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList
} from '@/registry/radix/ui/combobox'
import { Label } from '@/registry/radix/ui/label'

const industries = [
  {
    value: 'information technology',
    label: 'Information Technology',
    icon: (
      <IconPlaceholder
        lucide='MonitorIcon'
        tabler='IconDeviceDesktop'
        hugeicons='ComputerIcon'
        phosphor='MonitorIcon'
        remixicon='RiComputerLine'
      />
    )
  },
  {
    value: 'healthcare',
    label: 'Healthcare',
    icon: (
      <IconPlaceholder
        lucide='HospitalIcon'
        tabler='IconBuildingHospital'
        hugeicons='Hospital02Icon'
        phosphor='HospitalIcon'
        remixicon='RiHospitalLine'
      />
    )
  },
  {
    value: 'finance',
    label: 'Finance',
    icon: (
      <IconPlaceholder
        lucide='DollarSignIcon'
        tabler='IconCurrencyDollar'
        hugeicons='Dollar02Icon'
        phosphor='CurrencyDollarIcon'
        remixicon='RiMoneyDollarCircleLine'
      />
    )
  },
  {
    value: 'education',
    label: 'Education',
    icon: (
      <IconPlaceholder
        lucide='SchoolIcon'
        tabler='IconBuildingCommunity'
        hugeicons='School01Icon'
        phosphor='BuildingsIcon'
        remixicon='RiSchoolLine'
      />
    )
  },
  {
    value: 'entertainment',
    label: 'Entertainment',
    icon: (
      <IconPlaceholder
        lucide='FilmIcon'
        tabler='IconMovie'
        hugeicons='Film02Icon'
        phosphor='FilmStripIcon'
        remixicon='RiFilmLine'
      />
    )
  },
  {
    value: 'manufacturing',
    label: 'Manufacturing',
    icon: (
      <IconPlaceholder
        lucide='FactoryIcon'
        tabler='IconBuildingFactory2'
        hugeicons='FactoryIcon'
        phosphor='FactoryIcon'
        remixicon='RiBuilding3Line'
      />
    )
  },
  {
    value: 'energy',
    label: 'Energy',
    icon: (
      <IconPlaceholder
        lucide='ZapIcon'
        tabler='IconBolt'
        hugeicons='FlashIcon'
        phosphor='LightningIcon'
        remixicon='RiFlashlightLine'
      />
    )
  },
  {
    value: 'hospitality',
    label: 'Hospitality',
    icon: (
      <IconPlaceholder
        lucide='HotelIcon'
        tabler='IconBuildingSkyscraper'
        hugeicons='Hotel01Icon'
        phosphor='BuildingsIcon'
        remixicon='RiHotelLine'
      />
    )
  },
  {
    value: 'legal',
    label: 'Legal',
    icon: (
      <IconPlaceholder
        lucide='ScaleIcon'
        tabler='IconScale'
        hugeicons='BalanceScaleIcon'
        phosphor='ScalesIcon'
        remixicon='RiScalesLine'
      />
    )
  },
  {
    value: 'agriculture',
    label: 'Agriculture',
    icon: (
      <IconPlaceholder
        lucide='TractorIcon'
        tabler='IconTractor'
        hugeicons='TractorIcon'
        phosphor='TractorIcon'
        remixicon='RiTruckLine'
      />
    )
  }
]

const ComboboxOptionWithIIconDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Combobox option with icon</Label>
      <Combobox id={id} items={industries}>
        <ComboboxInput placeholder='Select an industry' />
        <ComboboxContent>
          <ComboboxEmpty>No industries found.</ComboboxEmpty>
          <ComboboxList>
            {item => (
              <ComboboxItem
                key={item.value}
                value={item.value}
                className='*:[svg]:text-muted-foreground flex items-center gap-2 *:[svg]:size-4'
              >
                {item.icon}
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}

export default ComboboxOptionWithIIconDemo
