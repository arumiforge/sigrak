'use client'

// React Imports
import type { KeyboardEvent } from 'react'
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import { ColorPalette, ColorShades, formatColor, hsvaToRgba, toHsva } from '@/registry/radix/ui/color-picker'
import { Tabs, TabsList, TabsTrigger } from '@/registry/radix/ui/tabs'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type CopyFormat = 'class' | 'hex' | 'rgb' | 'hsl'

const extraScales: Record<string, string> = {
  neutral: 'fafafa f5f5f5 e5e5e5 d4d4d4 a3a3a3 737373 525252 404040 262626 171717 0a0a0a',
  stone: 'fafaf9 f5f5f4 e7e5e4 d6d3d1 a8a29e 78716c 57534e 44403c 292524 1c1917 0c0a09'
}

const grayNames = ['slate', 'gray', 'zinc', 'neutral', 'stone']

const scales = grayNames.map(name => ({
  name,
  shades:
    ColorPalette.find(item => item.name === name)?.shades ??
    extraScales[name].split(' ').map(hex => `#${hex.toUpperCase()}`)
}))

const isLight = (hex: string) => {
  const { r, g, b } = hsvaToRgba(toHsva(hex))

  return r * 0.299 + g * 0.587 + b * 0.114 > 150
}

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

const ColorPickerGrayScaleDemo = () => {
  // States
  const [family, setFamily] = useState('stone')
  const [shadeIndex, setShadeIndex] = useState(4)
  const [format, setFormat] = useState<CopyFormat>('class')
  const [copied, setCopied] = useState(false)

  // Vars
  const scale = scales.find(item => item.name === family) ?? scales[0]
  const shade = ColorShades[shadeIndex]
  const hex = scale.shades[shadeIndex]
  const token = `${family}-${shade}`

  const display = {
    class: token,
    hex,
    rgb: formatColor(toHsva(hex), 'rgb'),
    hsl: formatColor(toHsva(hex), 'hsl')
  }[format]

  const copy = async () => {
    await navigator.clipboard.writeText(display)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: Math.min(shadeIndex + 1, ColorShades.length - 1),
      ArrowLeft: Math.max(shadeIndex - 1, 0),
      Home: 0,
      End: ColorShades.length - 1
    }

    if (event.key in moves) {
      event.preventDefault()
      setShadeIndex(moves[event.key])
      event.currentTarget.querySelectorAll<HTMLButtonElement>('button')[moves[event.key]]?.focus()
    }
  }

  return (
    <Card className='w-full max-w-lg'>
      <CardContent className='flex flex-col gap-4'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <span className='text-sm font-semibold'>Gray scale</span>
          <Tabs value={family} onValueChange={setFamily}>
            <TabsList aria-label='Gray family' className='h-auto flex-wrap'>
              {scales.map(item => (
                <TabsTrigger key={item.name} value={item.name}>
                  {capitalize(item.name)}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div role='radiogroup' aria-label='Shade' className='grid grid-cols-11 gap-1.5' onKeyDown={handleKeyDown}>
          {scale.shades.map((value, index) => {
            const active = index === shadeIndex

            return (
              <div key={ColorShades[index]} className='flex flex-col items-center gap-1.5'>
                <button
                  type='button'
                  role='radio'
                  aria-checked={active}
                  aria-label={`${family} ${ColorShades[index]}`}
                  tabIndex={active ? 0 : -1}
                  title={value}
                  className={cn(
                    'focus-visible:ring-ring/50 flex aspect-square w-full cursor-pointer items-center justify-center rounded-md border outline-none focus-visible:ring-[3px]',
                    active && 'ring-foreground ring-offset-background ring-2 ring-offset-1'
                  )}
                  style={{ backgroundColor: value }}
                  onClick={() => setShadeIndex(index)}
                >
                  {active && (
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                      className={cn('size-3.5', isLight(value) ? 'text-black' : 'text-white')}
                    />
                  )}
                </button>
                <span
                  className={cn(
                    'text-[10px] tabular-nums',
                    active ? 'text-foreground font-medium' : 'text-muted-foreground'
                  )}
                >
                  {ColorShades[index]}
                </span>
              </div>
            )
          })}
        </div>

        <div className='bg-muted/60 flex items-center justify-between gap-3 rounded-lg px-3 py-2'>
          <span className='font-mono text-sm'>{token}</span>
          <span className='text-muted-foreground font-mono text-sm uppercase'>{hex}</span>
        </div>

        <div className='flex items-center gap-2'>
          <Tabs value={format} onValueChange={value => setFormat(value as CopyFormat)}>
            <TabsList>
              <TabsTrigger value='class'>Class</TabsTrigger>
              <TabsTrigger value='hex'>HEX</TabsTrigger>
              <TabsTrigger value='rgb'>RGB</TabsTrigger>
              <TabsTrigger value='hsl'>HSL</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button type='button' className='ml-auto' onClick={copy}>
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default ColorPickerGrayScaleDemo
