'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import { Input } from '@/registry/radix/ui/input'
import { Label } from '@/registry/radix/ui/label'
import {
  ColorPicker,
  ColorPickerSwatch,
  ColorSlider,
  hsvaToHex,
  hsvaToRgba,
  toHsva,
  useColorPicker,
  useColorPickerEyeDropper
} from '@/registry/radix/ui/color-picker'

type Channel = 'r' | 'g' | 'b' | 'a'

const channels: { key: Channel; label: string; name: string }[] = [
  { key: 'r', label: 'Red', name: 'Red' },
  { key: 'g', label: 'Green', name: 'Green' },
  { key: 'b', label: 'Blue', name: 'Blue' },
  { key: 'a', label: 'Opacity', name: 'Opacity' }
]

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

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

const CopyButton = () => {
  // States
  const [copied, setCopied] = useState(false)

  // Hooks
  const { color } = useColorPicker()

  // Vars
  const { r, g, b, a } = hsvaToRgba(color)

  const copy = async () => {
    await navigator.clipboard.writeText(a < 1 ? `rgba(${r}, ${g}, ${b}, ${a})` : `rgb(${r}, ${g}, ${b})`)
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
      <span className='sr-only'>Copy RGB value</span>
    </Button>
  )
}

const ChannelTile = ({ channel }: { channel: (typeof channels)[number] }) => {
  // Hooks
  const { color, update } = useColorPicker()

  // Vars
  const { r, g, b, a } = hsvaToRgba(color)
  const max = channel.key === 'a' ? 100 : 255
  const value = channel.key === 'a' ? Math.round(a * 100) : { r, g, b }[channel.key]

  const tracks: Record<Channel, string> = {
    r: `linear-gradient(to right, rgb(0 ${g} ${b}), rgb(255 ${g} ${b}))`,
    g: `linear-gradient(to right, rgb(${r} 0 ${b}), rgb(${r} 255 ${b}))`,
    b: `linear-gradient(to right, rgb(${r} ${g} 0), rgb(${r} ${g} 255))`,
    a: `linear-gradient(to right, rgb(${r} ${g} ${b} / 0), rgb(${r} ${g} ${b}))`
  }

  const set = (next: number) => {
    const rounded = Math.round(clamp(next, 0, max))
    const rgb = { r, g, b, a: Math.round(a * 100) / 100 }

    if (channel.key === 'a') rgb.a = rounded / 100
    else rgb[channel.key] = rounded

    update(toHsva(`rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${rgb.a})`, color.h))
  }

  return (
    <div className='flex flex-col gap-3 rounded-xl border p-3'>
      <div className='flex items-center justify-between gap-2'>
        <Label htmlFor={`channel-${channel.key}`} className='text-muted-foreground text-xs'>
          {channel.label}
        </Label>
        <Input
          id={`channel-${channel.key}`}
          type='number'
          min={0}
          max={max}
          value={value}
          aria-label={`${channel.name} value`}
          className='w-12 [appearance:textfield] px-1 text-center text-sm tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
          onChange={event => set(Number(event.target.value) || 0)}
        />
      </div>
      <ColorSlider
        label={channel.name}
        value={value}
        max={max}
        step={1}
        valueText={channel.key === 'a' ? `${value}%` : `${value}`}
        track={tracks[channel.key]}
        thumbColor={`rgb(${r} ${g} ${b})`}
        checkerboard={channel.key === 'a'}
        onValueChange={set}
      />
    </div>
  )
}

const ColorMixerPreview = () => {
  // Hooks
  const { color } = useColorPicker()

  // Vars
  const { r, g, b } = hsvaToRgba(color)

  return (
    <div className='flex items-center gap-3'>
      <ColorPickerSwatch className='size-12 rounded-xl' />
      <div className='flex min-w-0 flex-1 flex-col leading-tight'>
        <span className='truncate font-mono text-base font-semibold tracking-tight'>{hsvaToHex(color)}</span>
        <span className='text-muted-foreground truncate font-mono text-xs'>{`rgb(${r}, ${g}, ${b})`}</span>
      </div>
      <EyeDropperButton />
      <CopyButton />
    </div>
  )
}

const ColorPickerMixerDemo = () => {
  // States
  const [color, setColor] = useState('#000000')

  return (
    <Card className='w-sm max-w-full'>
      <CardContent>
        <ColorPicker value={color} onValueChange={setColor} className='gap-4'>
          <ColorMixerPreview />
          <div className='grid grid-cols-2 gap-2'>
            {channels.map(channel => (
              <ChannelTile key={channel.key} channel={channel} />
            ))}
          </div>
        </ColorPicker>
      </CardContent>
    </Card>
  )
}

export default ColorPickerMixerDemo
