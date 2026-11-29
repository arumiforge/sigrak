'use client'

// React Imports
import type { KeyboardEvent } from 'react'
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import { ColorPalette, ColorShades, formatColor, hsvaToRgba, toHsva } from '@/registry/radix/ui/color-picker'
import type { ColorFormat } from '@/registry/radix/ui/color-picker'
import { Label } from '@/registry/radix/ui/label'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const formats: ColorFormat[] = ['hex', 'rgb', 'hsl', 'oklch']
const lastShade = ColorShades.length - 1

const isLight = (value: string) => {
  const { r, g, b } = hsvaToRgba(toHsva(value))

  return r * 0.299 + g * 0.587 + b * 0.114 > 150
}

const ColorPickerShadeScaleDemo = () => {
  // States
  const [family, setFamily] = useState('teal')
  const [shade, setShade] = useState(5)
  const [format, setFormat] = useState<ColorFormat>('hex')
  const [copied, setCopied] = useState<'value' | 'scale' | null>(null)

  // Vars
  const scale = (ColorPalette.find(item => item.name === family) ?? ColorPalette[0]).shades
  const value = scale[shade]
  const formatted = formatColor(toHsva(value), format)

  const copy = async (text: string, kind: 'value' | 'scale') => {
    await navigator.clipboard.writeText(text)
    setCopied(kind)
    setTimeout(() => setCopied(null), 1500)
  }

  const copyScale = () =>
    copy(scale.map((color, index) => `--color-${family}-${ColorShades[index]}: ${color};`).join('\n'), 'scale')

  const cycleFormat = () => setFormat(formats[(formats.indexOf(format) + 1) % formats.length])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: Math.min(shade + 1, lastShade),
      ArrowLeft: Math.max(shade - 1, 0),
      Home: 0,
      End: lastShade
    }

    if (event.key in moves) {
      event.preventDefault()
      setShade(moves[event.key])
    }
  }

  return (
    <Card className='w-full max-w-md'>
      <CardContent className='flex flex-col gap-5'>
        <div className='flex flex-col gap-2.5'>
          <Label>Color</Label>
          <div className='flex flex-wrap gap-2' role='group' aria-label='Color family'>
            {ColorPalette.map(item => (
              <button
                key={item.name}
                type='button'
                aria-label={item.name}
                aria-pressed={item.name === family}
                title={item.name}
                className={cn(
                  'focus-visible:ring-ring/50 size-6 cursor-pointer rounded-full border outline-none hover:scale-110 focus-visible:ring-[3px]',
                  item.name === family && 'ring-ring ring-offset-background ring-2 ring-offset-2'
                )}
                style={{ backgroundColor: item.shades[5] }}
                onClick={() => setFamily(item.name)}
              />
            ))}
          </div>
        </div>

        <div className='flex flex-col gap-2.5'>
          <Label>Shade</Label>
          <div
            role='radiogroup'
            aria-label='Shade'
            className='grid grid-cols-11 overflow-hidden rounded-xl border'
            onKeyDown={handleKeyDown}
          >
            {scale.map((color, index) => {
              const selected = index === shade

              return (
                <button
                  key={ColorShades[index]}
                  type='button'
                  role='radio'
                  aria-checked={selected}
                  aria-label={`${family} ${ColorShades[index]}`}
                  tabIndex={selected ? 0 : -1}
                  className='focus-visible:ring-ring/60 relative flex h-14 cursor-pointer items-center justify-center outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset'
                  style={{ backgroundColor: color }}
                  onClick={() => setShade(index)}
                >
                  {selected && (
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                      className={cn('size-4', isLight(color) ? 'text-black' : 'text-white')}
                    />
                  )}
                </button>
              )
            })}
          </div>
          <div className='grid grid-cols-11 text-center' aria-hidden='true'>
            {ColorShades.map((item, index) => (
              <span
                key={item}
                className={cn(
                  'text-muted-foreground text-[11px] tabular-nums',
                  index === shade && 'text-foreground font-semibold'
                )}
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className='flex items-center gap-3 border-t pt-4'>
          <span className='size-10 shrink-0 rounded-lg border' style={{ backgroundColor: value }} />
          <div className='flex min-w-0 flex-1 flex-col leading-tight'>
            <span className='truncate text-sm font-semibold capitalize'>
              {family} {ColorShades[shade]}
            </span>
            <span className='text-muted-foreground truncate font-mono text-xs uppercase'>{formatted}</span>
          </div>
          <div className='flex items-center gap-1.5'>
            <Button
              type='button'
              variant='outline'
              size='icon-sm'
              disabled={shade === 0}
              onClick={() => setShade(shade - 1)}
            >
              <IconPlaceholder
                lucide='ChevronLeftIcon'
                tabler='IconChevronLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='CaretLeftIcon'
                remixicon='RiArrowLeftSLine'
              />
              <span className='sr-only'>Lighter shade</span>
            </Button>
            <Button
              type='button'
              variant='outline'
              size='icon-sm'
              disabled={shade === lastShade}
              onClick={() => setShade(shade + 1)}
            >
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
              />
              <span className='sr-only'>Darker shade</span>
            </Button>
          </div>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <Button type='button' variant='outline' className='w-16' onClick={cycleFormat}>
            {format.toUpperCase()}
          </Button>
          <Button type='button' variant='outline' className='flex-auto' onClick={() => copy(formatted, 'value')}>
            {copied === 'value' ? (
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
            {copied === 'value' ? 'Copied' : 'Copy color'}
          </Button>
          <Button type='button' variant='outline' className='flex-auto' onClick={copyScale}>
            {copied === 'scale' ? (
              <IconPlaceholder
                lucide='CheckIcon'
                tabler='IconCheck'
                hugeicons='Tick02Icon'
                phosphor='CheckIcon'
                remixicon='RiCheckLine'
              />
            ) : (
              <IconPlaceholder
                lucide='LayersIcon'
                tabler='IconStack2'
                hugeicons='Layers01Icon'
                phosphor='StackIcon'
                remixicon='RiStackLine'
              />
            )}
            {copied === 'scale' ? 'Copied' : 'Copy scale'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default ColorPickerShadeScaleDemo
