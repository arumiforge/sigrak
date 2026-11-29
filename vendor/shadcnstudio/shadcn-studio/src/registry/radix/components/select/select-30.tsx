import { useId } from 'react'

import { Label } from '@/registry/radix/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/registry/radix/ui/select'

const countries = [
  {
    value: '1',
    label: 'India',
    flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/india.png'
  },
  {
    value: '2',
    label: 'China',
    flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/china.png'
  },
  {
    value: '3',
    label: 'Monaco',
    flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/monaco.png'
  },
  {
    value: '4',
    label: 'Serbia',
    flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/serbia.png'
  },
  {
    value: '5',
    label: 'Romania',
    flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/romania.png'
  },
  {
    value: '6',
    label: 'Mayotte',
    flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/mayotte.png'
  },
  {
    value: '7',
    label: 'Iraq',
    flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/iraq.png'
  },
  {
    value: '8',
    label: 'Syria',
    flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/syria.png'
  },
  {
    value: '9',
    label: 'Korea',
    flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/korea.png'
  },
  {
    value: '10',
    label: 'Zimbabwe',
    flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/zimbabwe.png'
  }
]

const SelectWithFlagsDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Options with flag</Label>
      <Select defaultValue='1'>
        <SelectTrigger id={id} className='w-full *:data-[slot=select-value]:gap-2'>
          <SelectValue placeholder='Select country' />
        </SelectTrigger>
        <SelectContent className='max-h-100 p-1'>
          {countries.map(country => (
            <SelectItem key={country.value} value={country.value}>
              <img src={country.flag} alt={`${country.label} flag`} className='h-4 w-5' />{' '}
              <span className='truncate'>{country.label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export default SelectWithFlagsDemo
