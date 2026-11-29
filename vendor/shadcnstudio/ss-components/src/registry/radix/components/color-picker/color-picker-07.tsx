'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { buttonVariants } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/radix/ui/input-group'
import { Label } from '@/registry/radix/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/radix/ui/popover'
import { ColorPicker, ColorPickerArea, ColorPickerHue, hsvaToHex, toHsva } from '@/registry/radix/ui/color-picker'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const defaultTokens = [
  { id: 'background', label: 'Background', value: '#F8F5EF' },
  { id: 'foreground', label: 'Foreground', value: '#1C1917' },
  { id: 'primary', label: 'Primary', value: '#EA580C' },
  { id: 'accent', label: 'Accent', value: '#FDBA74' }
]

const normalizeHex = (value: string) => {
  const text = value.trim().replace(/^#/, '')

  return /^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(text) ? hsvaToHex(toHsva(`#${text}`)) : null
}

const TokenRow = ({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) => {
  // States
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <div className='flex items-center gap-3'>
      <Label htmlFor={`${label}-hex`} className='text-muted-foreground w-24 shrink-0'>
        {label}
      </Label>

      <InputGroup className='min-w-0 flex-1'>
        <InputGroupAddon>
          <Popover>
            <PopoverTrigger
              className={cn(buttonVariants({ variant: 'outline', size: 'icon-xs' }), 'size-6 p-0')}
              style={{ backgroundColor: value }}
              aria-label={`Pick ${label.toLowerCase()} color`}
            />
            <PopoverContent align='start' className='w-56'>
              <ColorPicker value={value} onValueChange={onChange} className='gap-3'>
                <ColorPickerArea className='h-28 rounded-lg' />
                <ColorPickerHue />
              </ColorPicker>
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
        <InputGroupInput
          id={`${label}-hex`}
          aria-label={`${label} hex value`}
          spellCheck={false}
          autoComplete='off'
          maxLength={7}
          className='font-mono text-sm uppercase'
          value={draft ?? value}
          onChange={event => {
            setDraft(event.target.value)

            const hex = normalizeHex(event.target.value)

            if (hex) onChange(hex)
          }}
          onBlur={() => setDraft(null)}
        />
      </InputGroup>
    </div>
  )
}

const ColorPickerThemeEditorDemo = () => {
  // States
  const [tokens, setTokens] = useState(defaultTokens)

  return (
    <Card className='w-full max-w-xs'>
      <CardContent className='flex flex-col gap-4'>
        <div className='flex items-center gap-2.5'>
          <span className='bg-primary/10 text-primary flex size-8 items-center justify-center rounded-lg border'>
            <IconPlaceholder
              lucide='PipetteIcon'
              tabler='IconColorPicker'
              hugeicons='ColorPickerIcon'
              phosphor='EyedropperIcon'
              remixicon='RiColorFilterLine'
              className='size-4'
            />
          </span>
          <span className='font-semibold'>Theme colors</span>
        </div>

        <div className='flex flex-col gap-2.5'>
          {tokens.map(token => (
            <TokenRow
              key={token.id}
              label={token.label}
              value={token.value}
              onChange={value =>
                setTokens(current => current.map(item => (item.id === token.id ? { ...item, value } : item)))
              }
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default ColorPickerThemeEditorDemo
