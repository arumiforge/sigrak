'use client'

import { useId, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList
} from '@/registry/radix/ui/autocomplete'
import { Label } from '@/registry/radix/ui/label'

const items = [
  {
    id: 'information-technology',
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
    id: 'healthcare',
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
    id: 'finance',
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
    id: 'education',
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
    id: 'entertainment',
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
    id: 'manufacturing',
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
    id: 'energy',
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
    id: 'hospitality',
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
    id: 'legal',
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
    id: 'agriculture',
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

const AutocompleteWithIcon = () => {
  const id = useId()
  const [value, setValue] = useState('')

  const selectedItem = items.find(item => item.value === value)

  return (
    <div className='w-full max-w-xs'>
      <Autocomplete items={items} value={value} onValueChange={setValue}>
        <div className='flex flex-col items-start gap-2'>
          <Label htmlFor={id}>Autocomplete with icon</Label>
          <div className='relative w-full'>
            {selectedItem?.icon && (
              <span className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 shrink-0 -translate-y-1/2'>
                {selectedItem.icon}
              </span>
            )}
            <AutocompleteInput id={id} placeholder='search: Docs' className={selectedItem?.icon ? 'pl-8' : undefined} />
          </div>
        </div>
        <AutocompleteContent>
          <AutocompleteEmpty>No items found.</AutocompleteEmpty>
          <AutocompleteList>
            {item => (
              <AutocompleteItem
                key={item.id}
                value={item.value}
                className='*:[svg]:text-muted-foreground *:[svg]:size-4 *:[svg]:shrink-0'
              >
                {item.icon}
                {item.value}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
    </div>
  )
}

export default AutocompleteWithIcon
