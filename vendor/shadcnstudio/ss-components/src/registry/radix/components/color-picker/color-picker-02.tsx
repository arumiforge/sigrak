'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import { Input } from '@/registry/radix/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/registry/radix/ui/input-group'
import { Separator } from '@/registry/radix/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/registry/radix/ui/tabs'
import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerSwatch,
  ColorSlider,
  hsvaToHex,
  toHsva,
  useColorPicker,
  useColorPickerEyeDropper
} from '@/registry/radix/ui/color-picker'

const modes = ['Grid', 'Spectrum', 'Slider'] as const

type Mode = (typeof modes)[number]

const hues = [0, 20, 40, 55, 90, 150, 180, 200, 225, 260, 285, 320]
const lightness = [18, 27, 36, 46, 56, 66, 76, 86, 94]
const hueGradient = 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const hslHex = (h: number, s: number, l: number) => hsvaToHex(toHsva(`hsl(${h}, ${s}%, ${l}%)`))

const gridColors = [
  ...Array.from({ length: 12 }, (_, index) => hslHex(0, 0, Math.round(100 - index * (100 / 11)))),
  ...lightness.flatMap(l => hues.map(h => hslHex(h, l > 80 ? 90 : 95, l)))
]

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

const GridPalette = () => {
  // Hooks
  const { hex, update } = useColorPicker()

  return (
    <div role='group' aria-label='Color grid' className='grid h-full grid-cols-12 grid-rows-10 gap-0.5'>
      {gridColors.map((value, index) => {
        const selected = value === hex.slice(0, 7)

        return (
          <button
            key={`${value}-${index}`}
            type='button'
            aria-label={value}
            aria-pressed={selected}
            className='focus-visible:ring-ring cursor-pointer rounded-[3px] outline-none hover:scale-110 focus-visible:z-10 focus-visible:ring-2 aria-pressed:z-10 aria-pressed:scale-125 aria-pressed:shadow-md'
            style={{ backgroundColor: value }}
            onClick={() => {
              const { h, s, v } = toHsva(value)

              update({ h, s, v })
            }}
          />
        )
      })}
    </div>
  )
}

const SpectrumPanel = () => (
  <div className='flex h-full flex-col gap-4'>
    <ColorPickerArea className='min-h-0 flex-1 rounded-lg' />
    <ColorPickerHue />
  </div>
)

const ChannelRow = ({
  label,
  name,
  value,
  max,
  track
}: {
  label: string
  name: 'h' | 's' | 'v'
  value: number
  max: number
  track: string
}) => {
  // Hooks
  const { color, update } = useColorPicker()

  return (
    <div className='flex items-center gap-3'>
      <span className='text-muted-foreground w-4 text-xs font-semibold' title={label}>
        {label[0]}
      </span>
      <div className='flex-1'>
        <ColorSlider
          label={label}
          value={value}
          max={max}
          step={1}
          valueText={`${Math.round(value)}`}
          track={track}
          thumbColor={hsvaToHex({ ...color, a: 1 })}
          onValueChange={next => update({ [name]: Math.round(next) })}
        />
      </div>
      <Input
        type='number'
        min={0}
        max={max}
        value={Math.round(value)}
        aria-label={label}
        className='w-14 shrink-0 [appearance:textfield] px-1 text-center text-sm tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
        onChange={event => update({ [name]: clamp(Number(event.target.value) || 0, 0, max) })}
      />
    </div>
  )
}

const SliderPanel = () => {
  // Hooks
  const { color } = useColorPicker()

  return (
    <div className='flex h-full flex-col gap-4'>
      <ColorPickerSwatch className='size-auto min-h-0 w-full flex-1 rounded-lg' />
      <div className='flex shrink-0 flex-col gap-4'>
        <ChannelRow label='Hue' name='h' value={color.h} max={360} track={hueGradient} />
        <ChannelRow
          label='Saturation'
          name='s'
          value={color.s}
          max={100}
          track={`linear-gradient(to right, ${hsvaToHex({ ...color, s: 0, a: 1 })}, ${hsvaToHex({ ...color, s: 100, a: 1 })})`}
        />
        <ChannelRow
          label='Brightness'
          name='v'
          value={color.v}
          max={100}
          track={`linear-gradient(to right, #000, ${hsvaToHex({ ...color, v: 100, a: 1 })})`}
        />
      </div>
    </div>
  )
}

const OpacityRow = () => {
  // Hooks
  const { color, update } = useColorPicker()

  return (
    <div className='flex items-center gap-3'>
      <span className='text-sm font-medium'>Opacity</span>
      <div className='flex-1'>
        <ColorPickerAlpha />
      </div>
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
    </div>
  )
}

const ColorPickerTabsDemo = () => {
  // States
  const [color, setColor] = useState('#2563EB')
  const [mode, setMode] = useState<Mode>('Grid')

  return (
    <Card className='w-full max-w-xs'>
      <ColorPicker value={color} onValueChange={setColor} className='gap-4'>
        <CardContent className='flex flex-col gap-4'>
          <Tabs value={mode} onValueChange={value => setMode(value as Mode)} className='gap-4'>
            <TabsList className='w-full' aria-label='Picker mode'>
              {modes.map(item => (
                <TabsTrigger key={item} value={item}>
                  {item}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className='h-56'>
              <TabsContent value='Grid' className='h-full'>
                <GridPalette />
              </TabsContent>
              <TabsContent value='Spectrum' className='h-full'>
                <SpectrumPanel />
              </TabsContent>
              <TabsContent value='Slider' className='h-full'>
                <SliderPanel />
              </TabsContent>
            </div>
          </Tabs>

          <OpacityRow />

          <Separator />

          <div className='flex items-center gap-2'>
            <EyeDropperButton />
            <ColorPickerSwatch className='size-8 rounded-md' />
            <ColorPickerInput />
          </div>
        </CardContent>
      </ColorPicker>
    </Card>
  )
}

export default ColorPickerTabsDemo
