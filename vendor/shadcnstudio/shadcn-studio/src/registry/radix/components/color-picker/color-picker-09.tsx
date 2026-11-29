'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button, buttonVariants } from '@/registry/radix/ui/button'
import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerSwatch,
  formatColor,
  parseColor,
  useColorPicker
} from '@/registry/radix/ui/color-picker'
import type { ColorFormat } from '@/registry/radix/ui/color-picker'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/registry/radix/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/registry/radix/ui/input-group'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/radix/ui/popover'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const formats: { value: ColorFormat; label: string }[] = [
  { value: 'hex', label: 'HEX' },
  { value: 'rgb', label: 'RGB' },
  { value: 'hsl', label: 'HSL' },
  { value: 'oklch', label: 'OKLCH' }
]

const defaultColor = '#3B82F6'

const BrandColorField = ({ onReset }: { onReset: () => void }) => {
  // States
  const [format, setFormat] = useState<ColorFormat>('hex')
  const [draft, setDraft] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // Hooks
  const { color, update } = useColorPicker()

  // Vars
  const invalid = draft !== null && draft.trim() !== '' && !parseColor(draft, color.h)
  const formatLabel = formats.find(item => item.value === format)?.label

  const cycleFormat = () => {
    const index = formats.findIndex(item => item.value === format)

    setFormat(formats[(index + 1) % formats.length].value)
  }

  const copy = async () => {
    await navigator.clipboard.writeText(formatColor(color, format))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor='brand-color'>Accent color</FieldLabel>
      <InputGroup>
        <InputGroupAddon>
          <Popover>
            <PopoverTrigger
              className={cn(buttonVariants({ variant: 'ghost', size: 'icon-xs' }), 'p-0')}
              aria-label='Open color picker'
            >
              <ColorPickerSwatch className='size-6 rounded-md' />
            </PopoverTrigger>
            <PopoverContent align='start' className='w-64'>
              <div className='flex flex-col gap-3'>
                <ColorPickerArea className='h-32 rounded-lg' />
                <div className='flex flex-col gap-3'>
                  <ColorPickerHue />
                  <ColorPickerAlpha />
                </div>
                <Button type='button' variant='outline' className='w-full' onClick={onReset}>
                  <IconPlaceholder
                    lucide='RotateCcwIcon'
                    tabler='IconRotate'
                    hugeicons='UndoIcon'
                    phosphor='ArrowCounterClockwiseIcon'
                    remixicon='RiResetLeftLine'
                  />
                  Reset to default
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
        <InputGroupInput
          id='brand-color'
          className='font-mono text-sm'
          spellCheck={false}
          autoComplete='off'
          aria-invalid={invalid}
          value={draft ?? formatColor(color, format)}
          onChange={event => {
            setDraft(event.target.value)

            const parsed = parseColor(event.target.value, color.h)

            if (parsed) update(parsed)
          }}
          onBlur={() => setDraft(null)}
        />
        <InputGroupAddon align='inline-end'>
          <InputGroupButton size='xs' title='Change color format' onClick={cycleFormat}>
            {formatLabel}
          </InputGroupButton>
          <InputGroupButton size='icon-xs' onClick={copy}>
            {copied ? (
              <IconPlaceholder
                lucide='CheckIcon'
                tabler='IconCheck'
                hugeicons='Tick02Icon'
                phosphor='CheckIcon'
                remixicon='RiCheckLine'
              />
            ) : (
              <IconPlaceholder
                lucide='CopyIcon'
                tabler='IconCopy'
                hugeicons='CopyIcon'
                phosphor='CopyIcon'
                remixicon='RiFileCopyLine'
              />
            )}
            <span className='sr-only'>Copy color value</span>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {invalid ? (
        <FieldError>Enter a valid HEX, RGB, HSL or OKLCH color.</FieldError>
      ) : (
        <FieldDescription>Highlights badges, active tabs, and selected states.</FieldDescription>
      )}
    </Field>
  )
}

const ColorPickerInputFieldDemo = () => {
  // States
  const [color, setColor] = useState(defaultColor)

  return (
    <div className='w-full max-w-sm'>
      <ColorPicker value={color} onValueChange={setColor}>
        <BrandColorField onReset={() => setColor(defaultColor)} />
      </ColorPicker>
    </div>
  )
}

export default ColorPickerInputFieldDemo
