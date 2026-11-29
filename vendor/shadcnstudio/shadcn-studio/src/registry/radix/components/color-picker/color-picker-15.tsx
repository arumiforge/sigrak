'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
  hsvaToHex,
  toHsva
} from '@/registry/radix/ui/color-picker'
import { Tabs, TabsList, TabsTrigger } from '@/registry/radix/ui/tabs'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type Harmony = 'analogous' | 'monochrome' | 'complementary' | 'triadic'
type Slot = { hex: string; locked: boolean }

const initial: Slot[] = ['#F5DCBE', '#F2A9AC', '#CC6B7E', '#9A4160', '#401020'].map(hex => ({ hex, locked: false }))

const isLight = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16))

  return r * 0.299 + g * 0.587 + b * 0.114 > 150
}

const hslToHex = (h: number, s: number, l: number) => hsvaToHex(toHsva(`hsl(${Math.round(h)}, ${s}%, ${l}%)`))

const random = (min: number, max: number) => min + Math.random() * (max - min)

const generate = (harmony: Harmony) => {
  const base = random(0, 360)
  const lightness = [88, 74, 58, 40, 18]

  const hueOffsets: Record<Harmony, number[]> = {
    analogous: [-24, -12, 0, 12, 24],
    monochrome: [0, 0, 0, 0, 0],
    complementary: [0, 0, 180, 180, 180],
    triadic: [0, 0, 120, 240, 240]
  }

  const saturation = random(45, 75)

  return lightness.map((l, index) => hslToHex(base + hueOffsets[harmony][index], saturation, l))
}

const ColorPickerPaletteDemo = () => {
  // States
  const [slots, setSlots] = useState(initial)
  const [harmony, setHarmony] = useState<Harmony>('analogous')
  const [selected, setSelected] = useState(0)
  const [copied, setCopied] = useState(false)

  const shuffle = () => {
    const next = generate(harmony)

    setSlots(current => current.map((slot, index) => (slot.locked ? slot : { ...slot, hex: next[index] })))
  }

  const toggleLock = (index: number) =>
    setSlots(current => current.map((slot, i) => (i === index ? { ...slot, locked: !slot.locked } : slot)))

  const setHex = (index: number, hex: string) =>
    setSlots(current => current.map((slot, i) => (i === index ? { ...slot, hex } : slot)))

  const copy = async () => {
    await navigator.clipboard.writeText(slots.map((slot, index) => `--color-${index + 1}: ${slot.hex};`).join('\n'))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Card className='w-full max-w-sm'>
      <CardContent className='flex flex-col gap-3'>
        <div className='flex items-center justify-between gap-3'>
          <div className='flex flex-col leading-tight'>
            <span className='text-sm font-semibold'>Palette</span>
            <span className='text-muted-foreground text-xs'>Lock colors you like, shuffle the rest.</span>
          </div>
          <Button type='button' onClick={shuffle}>
            <IconPlaceholder
              lucide='RefreshCwIcon'
              tabler='IconRefresh'
              hugeicons='RefreshIcon'
              phosphor='ArrowsClockwiseIcon'
              remixicon='RiRefreshLine'
            />
            Generate
          </Button>
        </div>

        <div className='flex h-24 overflow-hidden rounded-xl border' role='group' aria-label='Palette colors'>
          {slots.map((slot, index) => {
            const dark = !isLight(slot.hex)

            return (
              <div
                key={index}
                className={cn(
                  'group relative flex flex-1 transition-[flex-grow] duration-300 hover:grow-[1.6]',
                  index === selected && 'grow-[1.6]'
                )}
                style={{ backgroundColor: slot.hex }}
              >
                <button
                  type='button'
                  aria-label={`Edit ${slot.hex}`}
                  aria-pressed={index === selected}
                  className='focus-visible:ring-ring absolute inset-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset'
                  onClick={() => setSelected(index)}
                />
                <button
                  type='button'
                  aria-label={slot.locked ? `Unlock ${slot.hex}` : `Lock ${slot.hex}`}
                  aria-pressed={slot.locked}
                  className={cn(
                    'absolute top-2 left-1/2 flex size-7 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full transition-opacity outline-none focus-visible:opacity-100',
                    dark ? 'text-white' : 'text-black',
                    slot.locked ? 'bg-black/15 opacity-100' : 'opacity-0 group-hover:opacity-70'
                  )}
                  onClick={() => toggleLock(index)}
                >
                  <IconPlaceholder
                    lucide='LockIcon'
                    tabler='IconLock'
                    hugeicons='LockIcon'
                    phosphor='LockIcon'
                    remixicon='RiLockLine'
                    className='size-3.5'
                  />
                </button>
                <span
                  className={cn(
                    'pointer-events-none absolute inset-x-0 bottom-2 text-center font-mono text-[10px] opacity-0 transition-opacity group-hover:opacity-100',
                    dark ? 'text-white' : 'text-black',
                    index === selected && 'opacity-100'
                  )}
                >
                  {slot.hex.slice(1)}
                </span>
              </div>
            )
          })}
        </div>

        <Tabs value={harmony} onValueChange={value => setHarmony(value as Harmony)}>
          <TabsList className='h-8 w-full'>
            <TabsTrigger value='analogous'>Analogous</TabsTrigger>
            <TabsTrigger value='monochrome'>Mono</TabsTrigger>
            <TabsTrigger value='complementary'>Duo</TabsTrigger>
            <TabsTrigger value='triadic'>Triad</TabsTrigger>
          </TabsList>
        </Tabs>

        <ColorPicker className='gap-2' value={slots[selected].hex} onValueChange={hex => setHex(selected, hex)}>
          <ColorPickerArea className='h-24' />
          <ColorPickerHue />
          <div className='flex items-center gap-2'>
            <ColorPickerInput className='min-w-0 flex-1' />
            <Button type='button' variant='outline' className='shrink-0' onClick={copy}>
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
              {copied ? 'Copied' : 'Copy as CSS'}
            </Button>
          </div>
        </ColorPicker>
      </CardContent>
    </Card>
  )
}

export default ColorPickerPaletteDemo
