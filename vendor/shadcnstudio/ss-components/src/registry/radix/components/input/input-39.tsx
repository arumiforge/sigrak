'use client'

import { useEffect, useId, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/radix/ui/input-group'
import { Label } from '@/registry/radix/ui/label'

const InputSearchLoaderDemo = () => {
  const [value, setValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const id = useId()

  useEffect(() => {
    if (value) {
      setIsLoading(true)

      const timer = setTimeout(() => {
        setIsLoading(false)
      }, 500)

      return () => clearTimeout(timer)
    }

    setIsLoading(false)
  }, [value])

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id}>Search input with loader</Label>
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
          value={value}
          onChange={e => setValue(e.target.value)}
          className='[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none'
        />
        <InputGroupAddon align='inline-end' className='text-muted-foreground pointer-events-none'>
          {isLoading && (
            <>
              <IconPlaceholder
                lucide='LoaderCircleIcon'
                tabler='IconLoader2'
                hugeicons='RefreshIcon'
                phosphor='CircleNotchIcon'
                remixicon='RiLoader4Line'
                className='size-4 animate-spin'
              />
              <span className='sr-only'>Loading...</span>
            </>
          )}
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

export default InputSearchLoaderDemo
