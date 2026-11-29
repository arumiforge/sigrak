'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button, buttonVariants } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerSwatch,
  formatColor,
  useColorPicker,
  useColorPickerEyeDropper
} from '@/registry/radix/ui/color-picker'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/registry/radix/ui/input-group'
import { Label } from '@/registry/radix/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/radix/ui/popover'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const EyeDropperButton = () => {
  // Hooks
  const { supported, pick } = useColorPickerEyeDropper()

  return (
    <Button
      type='button'
      variant='outline'
      size='icon'
      disabled={!supported}
      title={supported ? 'Pick a color from the screen' : 'Eyedropper is not supported in this browser'}
      onClick={pick}
    >
      <IconPlaceholder
        lucide='PipetteIcon'
        tabler='IconColorPicker'
        hugeicons='ColorPickerIcon'
        phosphor='EyedropperIcon'
        remixicon='RiColorFilterLine'
      />
      <span className='sr-only'>Pick a color from the screen</span>
    </Button>
  )
}

const TransparencyControls = () => {
  // States
  const [copied, setCopied] = useState(false)

  // Hooks
  const { color, update } = useColorPicker()

  const copy = async () => {
    await navigator.clipboard.writeText(formatColor(color, 'hex'))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <>
      <div className='flex items-center gap-3'>
        <Popover>
          <PopoverTrigger
            className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'p-1')}
            aria-label='Choose a color'
          >
            <ColorPickerSwatch className='size-full' />
          </PopoverTrigger>
          <PopoverContent align='start' className='w-56'>
            <div className='flex flex-col gap-3'>
              <ColorPickerArea className='h-28 rounded-lg' />
              <div className='flex items-center gap-3'>
                <EyeDropperButton />
                <div className='flex-1'>
                  <ColorPickerHue />
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <Label htmlFor='transparency-value' className='flex-1 font-semibold'>
          Transparency
        </Label>

        <InputGroup className='w-20 shrink-0'>
          <InputGroupInput
            id='transparency-value'
            type='number'
            min={0}
            max={100}
            value={Math.round(color.a * 100)}
            className='[appearance:textfield] text-center text-sm tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
            onChange={event => update({ a: clamp(Number(event.target.value) || 0, 0, 100) / 100 })}
          />
          <InputGroupAddon align='inline-end'>
            <InputGroupText>%</InputGroupText>
          </InputGroupAddon>
        </InputGroup>

        <Button type='button' variant='outline' size='icon' onClick={copy}>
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
          <span className='sr-only'>Copy HEX value</span>
        </Button>
      </div>

      <ColorPickerAlpha />
    </>
  )
}

const ColorPickerTransparencyDemo = () => {
  // States
  const [color, setColor] = useState('#FB923C')

  return (
    <Card className='w-full max-w-xs gap-0 py-4'>
      <CardContent className='px-4'>
        <ColorPicker value={color} onValueChange={setColor} className='gap-3'>
          <TransparencyControls />
        </ColorPicker>
      </CardContent>
    </Card>
  )
}

export default ColorPickerTransparencyDemo
