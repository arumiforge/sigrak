'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import { Separator } from '@/registry/radix/ui/separator'
import { Tabs, TabsList, TabsTrigger } from '@/registry/radix/ui/tabs'
import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerSwatch,
  ColorPickerSwatches,
  formatColor,
  useColorPicker,
  useColorPickerEyeDropper
} from '@/registry/radix/ui/color-picker'
import type { ColorFormat } from '@/registry/radix/ui/color-picker'

const formats: { value: ColorFormat; label: string }[] = [
  { value: 'hex', label: 'HEX' },
  { value: 'rgb', label: 'RGB' },
  { value: 'hsl', label: 'HSL' },
  { value: 'hsb', label: 'HSB' },
  { value: 'oklch', label: 'OKLCH' }
]

const initialSaved = ['#F43F5E', '#F59E0B', '#10B981', '#0EA5E9', '#8B5CF6', '#EC4899', '#64748B', '#18181B']
const maxSaved = 8

const EyeDropperButton = () => {
  // Hooks
  const { supported, pick } = useColorPickerEyeDropper()

  return (
    <Button
      type='button'
      variant='outline'
      size='icon-sm'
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

const CopyButton = ({ format }: { format: ColorFormat }) => {
  // States
  const [copied, setCopied] = useState(false)

  // Hooks
  const { color } = useColorPicker()

  const copy = async () => {
    await navigator.clipboard.writeText(formatColor(color, format))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Button type='button' variant='outline' size='icon-sm' onClick={copy}>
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
    </Button>
  )
}

const SaveColorButton = ({ onSave }: { onSave: (hex: string) => void }) => {
  // Hooks
  const { hex } = useColorPicker()

  return (
    <Button type='button' variant='ghost' size='xs' onClick={() => onSave(hex.slice(0, 7))}>
      <IconPlaceholder
        lucide='PlusIcon'
        tabler='IconPlus'
        hugeicons='PlusSignIcon'
        phosphor='PlusIcon'
        remixicon='RiAddLine'
      />
      Save color
    </Button>
  )
}

const ColorPickerCardDemo = () => {
  // States
  const [color, setColor] = useState('#8B5CF6')
  const [format, setFormat] = useState<ColorFormat>('hex')
  const [saved, setSaved] = useState(initialSaved)

  const save = (hex: string) => setSaved(previous => [hex, ...previous.filter(item => item !== hex)].slice(0, maxSaved))

  return (
    <Card className='w-full max-w-xs'>
      <CardContent>
        <ColorPicker value={color} onValueChange={setColor} className='gap-4'>
          <ColorPickerArea className='h-36 rounded-lg' />

          <div className='flex items-center gap-3'>
            <EyeDropperButton />
            <div className='flex flex-1 flex-col gap-3'>
              <ColorPickerHue />
              <ColorPickerAlpha />
            </div>
          </div>

          <div className='flex flex-col gap-2.5'>
            <Tabs value={format} onValueChange={value => setFormat(value as ColorFormat)}>
              <TabsList className='w-full' aria-label='Color format'>
                {formats.map(item => (
                  <TabsTrigger key={item.value} value={item.value}>
                    {item.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <div className='flex items-center gap-2'>
              <ColorPickerSwatch className='size-8 rounded-md' />
              <ColorPickerInput format={format} />
              <CopyButton format={format} />
            </div>
          </div>

          <Separator />

          <div className='flex flex-col gap-2'>
            <div className='flex items-center justify-between'>
              <span className='text-muted-foreground text-xs font-medium'>Saved colors</span>
              <SaveColorButton onSave={save} />
            </div>
            <ColorPickerSwatches colors={saved.map(value => ({ value }))} columns={maxSaved} className='gap-1' />
          </div>
        </ColorPicker>
      </CardContent>
    </Card>
  )
}

export default ColorPickerCardDemo
