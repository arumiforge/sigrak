import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Label } from '@/registry/radix/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@/registry/radix/ui/select'

const SelectDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Select option with icon</Label>
      <Select defaultValue='rock'>
        <SelectTrigger id={id} className='w-full *:data-[slot=select-value]:gap-2'>
          <SelectValue placeholder='Select a music genre' />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Music Genres</SelectLabel>
            <SelectItem value='rock'>
              <IconPlaceholder
                lucide='GuitarIcon'
                tabler='IconGuitarPick'
                hugeicons='Guitar'
                phosphor='GuitarIcon'
                remixicon='RiFileMusicLine'
              />
              Rock
            </SelectItem>
            <SelectItem value='electronic'>
              <IconPlaceholder
                lucide='HeadphonesIcon'
                tabler='IconHeadphones'
                hugeicons='HeadphonesIcon'
                phosphor='HeadphonesIcon'
                remixicon='RiHeadphoneLine'
              />
              Electronic
            </SelectItem>
            <SelectItem value='pop'>
              <IconPlaceholder
                lucide='MicVocalIcon'
                tabler='IconMicrophone2'
                hugeicons='Mic01Icon'
                phosphor='MicrophoneStageIcon'
                remixicon='RiMic2Line'
              />
              Pop
            </SelectItem>
            <SelectItem value='jazz'>
              <IconPlaceholder
                lucide='MusicIcon'
                tabler='IconMusic'
                hugeicons='MusicNote03Icon'
                phosphor='MusicNotesSimpleIcon'
                remixicon='RiMusic2Line'
              />
              Jazz
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}

export default SelectDemo
