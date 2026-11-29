import { useId } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/radix/ui/input-group'
import { Label } from '@/registry/radix/ui/label'

const InputSearchIconDemo = () => {
  const id = useId()

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Search input with icon and button</Label>
      <InputGroup>
        <InputGroupAddon>
          <IconPlaceholder
            lucide='SearchIcon'
            tabler='IconSearch'
            hugeicons='SearchIcon'
            phosphor='MagnifyingGlassIcon'
            remixicon='RiSearchLine'
            className='size-4'
          />
          <span className='sr-only'>Search</span>
        </InputGroupAddon>
        <InputGroupInput
          id={id}
          type='search'
          placeholder='Search...'
          className='[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none'
        />
        <InputGroupAddon align='inline-end'>
          <Button variant='ghost' size='icon' className='text-muted-foreground hover:bg-transparent'>
            <IconPlaceholder
              lucide='MicIcon'
              tabler='IconMicrophone'
              hugeicons='Mic02Icon'
              phosphor='MicrophoneIcon'
              remixicon='RiMicLine'
            />
            <span className='sr-only'>Press to speak</span>
          </Button>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

export default InputSearchIconDemo
