'use client'

// React Imports
import { useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import { Card, CardContent } from '@/registry/base/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/registry/base/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/registry/base/ui/select'
import { Separator } from '@/registry/base/ui/separator'
import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerInput,
  ColorPickerSwatches,
  formatColor,
  ColorSlider,
  hsvaToHex,
  useColorPicker,
  useColorPickerEyeDropper
} from '@/registry/base/ui/color-picker'
import type { ColorFormat } from '@/registry/base/ui/color-picker'

const formats: { value: ColorFormat; label: string }[] = [
  { value: 'hex', label: 'HEX' },
  { value: 'rgb', label: 'RGB' },
  { value: 'hsl', label: 'HSL' },
  { value: 'hsb', label: 'HSB' },
  { value: 'oklch', label: 'OKLCH' }
]

const initialSaved = ['#9F3A52', '#F2587A', '#7CC49A', '#3F8A5B', '#D4B84A', '#6366F1']
const maxSaved = 6

const wheelGradient =
  'radial-gradient(circle closest-side, #fff, transparent), conic-gradient(#f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const ColorWheel = () => {
  // Refs
  const wheelRef = useRef<HTMLDivElement>(null)

  // Hooks
  const { color, update } = useColorPicker()

  // Vars
  const angle = (color.h * Math.PI) / 180
  const radius = color.s / 100

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const rect = wheelRef.current?.getBoundingClientRect()

    if (!rect) return

    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)

    update({
      h: Math.round(((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360),
      s: clamp((Math.hypot(dx, dy) / (rect.width / 2)) * 100, 0, 100)
    })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 1

    const moves: Record<string, { h?: number; s?: number }> = {
      ArrowLeft: { h: (color.h - step + 360) % 360 },
      ArrowRight: { h: (color.h + step) % 360 },
      ArrowUp: { s: clamp(color.s + step, 0, 100) },
      ArrowDown: { s: clamp(color.s - step, 0, 100) }
    }

    if (moves[event.key]) {
      event.preventDefault()
      update(moves[event.key])
    }
  }

  return (
    <div
      ref={wheelRef}
      role='slider'
      tabIndex={0}
      aria-label='Color hue and saturation'
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={Math.round(color.h)}
      aria-valuetext={`Hue ${Math.round(color.h)} degrees, saturation ${Math.round(color.s)}%`}
      className='focus-visible:ring-ring/50 relative mx-auto size-44 cursor-crosshair touch-none rounded-full shadow-sm ring-1 ring-black/10 outline-none select-none focus-visible:ring-[3px] dark:ring-white/10 dark:brightness-90'
      style={{ backgroundImage: wheelGradient }}
      onPointerDown={event => {
        event.currentTarget.setPointerCapture(event.pointerId)
        move(event)
      }}
      onPointerMove={event => event.currentTarget.hasPointerCapture(event.pointerId) && move(event)}
      onKeyDown={handleKeyDown}
    >
      <span
        className='pointer-events-none absolute inset-0 rounded-full bg-black'
        style={{ opacity: 1 - color.v / 100 }}
      />
      <span
        className='pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md ring-1 ring-black/30'
        style={{
          left: `${50 + Math.sin(angle) * radius * 50}%`,
          top: `${50 - Math.cos(angle) * radius * 50}%`,
          backgroundColor: hsvaToHex({ ...color, a: 1 })
        }}
      />
    </div>
  )
}

const BrightnessSlider = () => {
  // Hooks
  const { color, update } = useColorPicker()

  return (
    <ColorSlider
      label='Brightness'
      value={color.v}
      max={100}
      step={1}
      valueText={`${Math.round(color.v)}%`}
      track={`linear-gradient(to right, #000, ${hsvaToHex({ ...color, v: 100, a: 1 })})`}
      thumbColor={hsvaToHex({ ...color, a: 1 })}
      onValueChange={v => update({ v: Math.round(v) })}
    />
  )
}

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

const OpacityField = () => {
  // Hooks
  const { color, update } = useColorPicker()

  return (
    <InputGroup className='w-20 shrink-0'>
      <InputGroupInput
        type='number'
        min={0}
        max={100}
        value={Math.round(color.a * 100)}
        aria-label='Opacity percentage'
        className='[appearance:textfield] text-center text-sm tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
        onChange={event => update({ a: clamp(Number(event.target.value) || 0, 0, 100) / 100 })}
      />
      <InputGroupAddon align='inline-end'>
        <InputGroupText>%</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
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

const ColorPickerWheelDemo = () => {
  // States
  const [color, setColor] = useState('#FF4772')
  const [format, setFormat] = useState<ColorFormat>('hex')
  const [saved, setSaved] = useState(initialSaved)

  const save = (hex: string) => setSaved(previous => [hex, ...previous.filter(item => item !== hex)].slice(0, maxSaved))

  return (
    <Card className='h-[32rem] w-full max-w-xs'>
      <CardContent className='flex-1'>
        <ColorPicker value={color} onValueChange={setColor} className='h-full justify-between gap-4'>
          <ColorWheel />

          <div className='flex items-center gap-3'>
            <EyeDropperButton />
            <div className='flex flex-1 flex-col gap-3'>
              <BrightnessSlider />
              <ColorPickerAlpha />
            </div>
          </div>

          <div className='flex flex-col gap-2'>
            <div className='flex items-center gap-2'>
              <Select value={format} onValueChange={value => value && setFormat(value as ColorFormat)}>
                <SelectTrigger aria-label='Color format' className='flex-1 font-medium'>
                  <SelectValue>{formats.find(item => item.value === format)?.label}</SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup className='p-1'>
                    {formats.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <OpacityField />
            </div>
            <div className='flex items-center gap-2'>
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
            <ColorPickerSwatches colors={saved.map(value => ({ value }))} columns={maxSaved} className='gap-1.5' />
          </div>
        </ColorPicker>
      </CardContent>
    </Card>
  )
}

export default ColorPickerWheelDemo
