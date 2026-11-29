'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import { ColorPalette, ColorShades } from '@/registry/radix/ui/color-picker'
import { Slider } from '@/registry/radix/ui/slider'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const isLight = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16))

  return r * 0.299 + g * 0.587 + b * 0.114 > 150
}

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

const ColorPickerTailwindDemo = () => {
  // States
  const [family, setFamily] = useState('blue')
  const [shadeIndex, setShadeIndex] = useState(5)
  const [copied, setCopied] = useState<'class' | 'hex' | null>(null)

  // Vars
  const shade = ColorShades[shadeIndex]
  const hex = ColorPalette.find(item => item.name === family)?.shades[shadeIndex] ?? '#3B82F6'
  const className = `${family}-${shade}`

  const copy = async (kind: 'class' | 'hex') => {
    await navigator.clipboard.writeText(kind === 'class' ? className : hex)
    setCopied(kind)
    setTimeout(() => setCopied(null), 1500)
  }

  return (
    <Card className='min-h-[490px] w-full max-w-md'>
      <CardContent className='flex flex-1 flex-col justify-between gap-4'>
        <div className='flex flex-col leading-tight'>
          <span className='text-sm font-semibold'>Tailwind colors</span>
          <span className='text-muted-foreground text-xs'>Pick a shade, then choose a color family.</span>
        </div>

        <div className='flex items-center gap-3'>
          <span className='text-muted-foreground w-14 shrink-0 text-xs'>Shade</span>
          <Slider
            min={0}
            max={ColorShades.length - 1}
            step={1}
            value={[shadeIndex]}
            aria-label='Shade'
            onValueChange={next => setShadeIndex(Array.isArray(next) ? next[0] : next)}
          />
          <span className='w-8 shrink-0 text-right text-xs font-medium tabular-nums'>{shade}</span>
        </div>

        <div
          role='radiogroup'
          aria-label='Color family'
          className='grid max-h-64 grid-cols-6 gap-x-2 gap-y-3 overflow-y-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        >
          {ColorPalette.map(item => {
            const active = item.name === family
            const value = item.shades[shadeIndex]

            return (
              <button
                key={item.name}
                type='button'
                role='radio'
                aria-checked={active}
                className='group flex min-w-0 cursor-pointer flex-col items-center gap-1 outline-none'
                onClick={() => setFamily(item.name)}
              >
                <span
                  className={cn(
                    'group-focus-visible:ring-ring/50 flex aspect-square w-full items-center justify-center rounded-md border transition-transform group-hover:scale-105 group-focus-visible:ring-[3px]',
                    active && 'ring-foreground ring-offset-background ring-2 ring-offset-1'
                  )}
                  style={{ backgroundColor: value }}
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
                </span>
                <span
                  title={value}
                  className={cn(
                    'w-full truncate text-center text-[10px]',
                    active ? 'font-semibold' : 'text-muted-foreground'
                  )}
                >
                  {capitalize(item.name)}
                </span>
              </button>
            )
          })}
        </div>

        <div className='flex items-center justify-between gap-3 border-t pt-4'>
          <div className='flex items-center gap-2.5'>
            <span className='size-8 shrink-0 rounded-md border' style={{ backgroundColor: hex }} />
            <div className='flex flex-col leading-tight'>
              <span className='text-sm font-medium'>{className}</span>
              <span className='text-muted-foreground font-mono text-xs'>{hex}</span>
            </div>
          </div>
          <div className='flex gap-2'>
            <Button type='button' variant='outline' onClick={() => copy('class')}>
              {copied === 'class' ? 'Copied' : 'Class'}
            </Button>
            <Button type='button' variant='outline' onClick={() => copy('hex')}>
              {copied === 'hex' ? 'Copied' : 'Hex'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ColorPickerTailwindDemo
