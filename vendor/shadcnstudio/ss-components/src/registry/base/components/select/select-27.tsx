'use client'

import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/registry/base/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@/registry/base/ui/select'

const genreIcons: Record<string, React.ReactNode> = {
  rock: (
    <IconPlaceholder
      lucide='GuitarIcon'
      tabler='IconGuitarPick'
      hugeicons='Guitar'
      phosphor='GuitarIcon'
      remixicon='RiFileMusicLine'
    />
  ),
  electronic: (
    <IconPlaceholder
      lucide='HeadphonesIcon'
      tabler='IconHeadphones'
      hugeicons='HeadphonesIcon'
      phosphor='HeadphonesIcon'
      remixicon='RiHeadphoneLine'
    />
  ),
  pop: (
    <IconPlaceholder
      lucide='MicVocalIcon'
      tabler='IconMicrophone2'
      hugeicons='Mic01Icon'
      phosphor='MicrophoneStageIcon'
      remixicon='RiMic2Line'
    />
  ),
  jazz: (
    <IconPlaceholder
      lucide='MusicIcon'
      tabler='IconMusic'
      hugeicons='MusicNote03Icon'
      phosphor='MusicNotesSimpleIcon'
      remixicon='RiMusic2Line'
    />
  )
}

const items = [
  { label: 'Select a music genre', value: null },
  { label: 'Rock', value: 'rock' },
  { label: 'Electronic', value: 'electronic' },
  { label: 'Pop', value: 'pop' },
  { label: 'Jazz', value: 'jazz' }
]

const SelectDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Select option with icon</Label>
      <Select items={items} defaultValue='rock'>
        <SelectTrigger id={id} className='w-full'>
          <SelectValue>
            {(value: string) => (
              <span className='flex items-center gap-2'>
                {genreIcons[value]}
                {items.find(i => i.value === value)?.label}
              </span>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Music Genres</SelectLabel>
            {items.slice(1).map(item => {
              if (!item.value) return null

              return (
                <SelectItem key={item.value} value={item.value} className='*:items-center'>
                  {genreIcons[item.value]}
                  {item.label}
                </SelectItem>
              )
            })}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}

export default SelectDemo
