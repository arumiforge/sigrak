'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import {
  ColorPalette,
  ColorShades,
  ColorPicker,
  ColorPickerSwatch,
  hsvaToRgba,
  toHsva,
  useColorPicker
} from '@/registry/radix/ui/color-picker'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const gridClass =
  'grid min-w-[22rem] grid-cols-[3.5rem_repeat(11,minmax(0,1fr))] items-center gap-1 sm:grid-cols-[4.5rem_repeat(11,minmax(0,1fr))]'

const allSwatches = ColorPalette.flatMap(({ name, shades }) =>
  shades.map((value, index) => ({ name, shade: ColorShades[index], value }))
)

const isLight = (value: string) => {
  const { r, g, b } = hsvaToRgba(toHsva(value))

  return r * 0.299 + g * 0.587 + b * 0.114 > 150
}

const PaletteBrowser = () => {
  // States
  const [copied, setCopied] = useState(false)

  // Hooks
  const { color, hex, update } = useColorPicker()

  // Vars
  const current = hex.slice(0, 7)
  const match = allSwatches.find(item => item.value === current)

  const copy = async () => {
    await navigator.clipboard.writeText(hex)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <>
      <div className='flex items-center gap-3'>
        <ColorPickerSwatch className='size-10 rounded-lg' />
        <div className='flex min-w-0 flex-1 flex-col leading-tight'>
          <span className='truncate text-sm font-semibold capitalize'>
            {match ? `${match.name} ${match.shade}` : 'Custom color'}
          </span>
          <span className='text-muted-foreground truncate font-mono text-xs uppercase'>{hex}</span>
        </div>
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
      </div>

      <div className='flex flex-col gap-2 overflow-x-auto pb-1'>
        <div className={gridClass} aria-hidden='true'>
          <span />
          {ColorShades.map(shade => (
            <span key={shade} className='text-muted-foreground text-center text-[10px] tabular-nums'>
              {shade}
            </span>
          ))}
        </div>

        <div className='h-[266px] min-w-[22rem] snap-y snap-mandatory overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
          <div className='flex flex-col gap-1'>
            {ColorPalette.map(({ name, shades }) => (
              <div key={name} role='group' aria-label={name} className={cn(gridClass, 'snap-start')}>
                <span className='text-muted-foreground truncate text-xs capitalize'>{name}</span>
                {shades.map((value, index) => {
                  const selected = value === current

                  return (
                    <button
                      key={value}
                      type='button'
                      aria-label={`${name} ${ColorShades[index]}`}
                      aria-pressed={selected}
                      title={`${name}-${ColorShades[index]} · ${value}`}
                      className={cn(
                        'focus-visible:ring-ring/50 relative flex h-[26px] w-full cursor-pointer items-center justify-center rounded-md border outline-none hover:z-10 hover:scale-110 focus-visible:ring-[3px]',
                        selected && 'z-10'
                      )}
                      style={{ backgroundColor: value }}
                      onClick={() => update(toHsva(value, color.h))}
                    >
                      {selected && (
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='Tick02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className={cn('size-3', isLight(value) ? 'text-black' : 'text-white')}
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

const ColorPickerPaletteGridDemo = () => {
  // States
  const [color, setColor] = useState('#3B82F6')

  return (
    <Card className='w-full max-w-md'>
      <CardContent>
        <ColorPicker value={color} onValueChange={setColor} className='gap-4'>
          <PaletteBrowser />
        </ColorPicker>
      </CardContent>
    </Card>
  )
}

export default ColorPickerPaletteGridDemo
