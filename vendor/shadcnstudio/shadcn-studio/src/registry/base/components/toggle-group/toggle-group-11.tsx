'use client'

import * as React from 'react'

import { Field, FieldDescription, FieldLabel } from '@/registry/base/ui/field'
import { ToggleGroup, ToggleGroupItem } from '@/registry/base/ui/toggle-group'

const ToggleGroupStyle = () => {
  const [fontWeight, setFontWeight] = React.useState('normal')

  return (
    <Field>
      <FieldLabel>Font Weight</FieldLabel>
      <ToggleGroup
        value={[fontWeight]}
        onValueChange={v => setFontWeight(v[0])}
        variant='outline'
        spacing={2}
        size='lg'
      >
        <ToggleGroupItem
          value='light'
          aria-label='Light'
          className='flex size-16 flex-col items-center justify-center rounded-xl'
        >
          <span className='text-2xl leading-none font-light'>Aa</span>
          <span className='text-muted-foreground text-xs'>Light</span>
        </ToggleGroupItem>
        <ToggleGroupItem
          value='normal'
          aria-label='Normal'
          className='flex size-16 flex-col items-center justify-center rounded-xl'
        >
          <span className='text-2xl leading-none font-normal'>Aa</span>
          <span className='text-muted-foreground text-xs'>Normal</span>
        </ToggleGroupItem>
        <ToggleGroupItem
          value='medium'
          aria-label='Medium'
          className='flex size-16 flex-col items-center justify-center rounded-xl'
        >
          <span className='text-2xl leading-none font-medium'>Aa</span>
          <span className='text-muted-foreground text-xs'>Medium</span>
        </ToggleGroupItem>
        <ToggleGroupItem
          value='bold'
          aria-label='Bold'
          className='flex size-16 flex-col items-center justify-center rounded-xl'
        >
          <span className='text-2xl leading-none font-bold'>Aa</span>
          <span className='text-muted-foreground text-xs'>Bold</span>
        </ToggleGroupItem>
      </ToggleGroup>
      <FieldDescription>
        Use <code className='bg-muted rounded-md px-1 py-0.5 font-mono'>font-{fontWeight}</code> to set the font weight.
      </FieldDescription>
    </Field>
  )
}

export default ToggleGroupStyle
