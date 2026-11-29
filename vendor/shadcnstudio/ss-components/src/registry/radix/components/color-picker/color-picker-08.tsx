'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button, buttonVariants } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import { Separator } from '@/registry/radix/ui/separator'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/radix/ui/popover'
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
  hsvaToRgba,
  toHsva,
  useColorPickerEyeDropper
} from '@/registry/radix/ui/color-picker'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const MaxColors = 10

const isLight = (value: string) => {
  const { r, g, b } = hsvaToRgba(toHsva(value))

  return r * 0.299 + g * 0.587 + b * 0.114 > 150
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

const ColorPickerPaletteVaultDemo = () => {
  // States
  const [saved, setSaved] = useState(['#F97316', '#FACC15', '#14B8A6', '#3B82F6'])
  const [selected, setSelected] = useState<string | null>('#3B82F6')
  const [draft, setDraft] = useState('#8B5CF6')
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState<'color' | 'all' | null>(null)

  // Vars
  const draftHex = draft.slice(0, 7).toUpperCase()
  const alreadySaved = saved.includes(draftHex)

  const copy = async (text: string, kind: 'color' | 'all') => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(kind)
      setTimeout(() => setCopied(null), 1500)
    } catch {
      // Clipboard access can be denied by the browser; the button simply stays in its idle state.
    }
  }

  const add = () => {
    setSaved(list => [...list, draftHex])
    setSelected(draftHex)
    setOpen(false)
  }

  const remove = () => {
    setSaved(list => list.filter(value => value !== selected))
    setSelected(null)
  }

  return (
    <Card className='w-full max-w-xs'>
      <CardContent className='flex flex-col gap-3'>
        <div className='flex items-center justify-between gap-3'>
          <div className='flex flex-col leading-tight'>
            <span className='text-sm font-semibold'>Saved colors</span>
            <span className='text-muted-foreground text-xs tabular-nums'>
              {saved.length} of {MaxColors} used
            </span>
          </div>
          <div className='flex items-center gap-1.5'>
            <Button
              type='button'
              variant='outline'
              size='icon-sm'
              title='Copy all colors'
              disabled={saved.length === 0}
              onClick={() => copy(saved.join(', '), 'all')}
            >
              {copied === 'all' ? (
                <IconPlaceholder
                  lucide='CheckIcon'
                  tabler='IconCheck'
                  hugeicons='Tick02Icon'
                  phosphor='CheckIcon'
                  remixicon='RiCheckLine'
                  className='size-4'
                />
              ) : (
                <IconPlaceholder
                  lucide='CopyIcon'
                  tabler='IconCopy'
                  hugeicons='CopyIcon'
                  phosphor='CopyIcon'
                  remixicon='RiFileCopyLine'
                  className='size-4'
                />
              )}
              <span className='sr-only'>Copy all colors</span>
            </Button>
            <Button
              type='button'
              variant='outline'
              size='icon-sm'
              title='Clear all colors'
              disabled={saved.length === 0}
              onClick={() => {
                setSaved([])
                setSelected(null)
              }}
            >
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
                className='size-4'
              />
              <span className='sr-only'>Clear all colors</span>
            </Button>
          </div>
        </div>

        <div className='flex flex-wrap gap-2'>
          {saved.map(value => (
            <div key={value} className='relative'>
              <button
                type='button'
                aria-label={`Select ${value}`}
                aria-pressed={value === selected}
                onClick={() => setSelected(value)}
                className={cn(
                  'focus-visible:ring-ring/50 flex size-8 cursor-pointer items-center justify-center rounded-lg border outline-none focus-visible:ring-3',
                  value === selected && 'ring-foreground ring-offset-background ring-2 ring-offset-2'
                )}
                style={{ backgroundColor: value }}
              >
                {value === selected && (
                  <IconPlaceholder
                    lucide='CheckIcon'
                    tabler='IconCheck'
                    hugeicons='Tick02Icon'
                    phosphor='CheckIcon'
                    remixicon='RiCheckLine'
                    className={cn('size-4', isLight(value) ? 'text-black' : 'text-white')}
                  />
                )}
              </button>
            </div>
          ))}

          {saved.length < MaxColors && (
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger
                className={cn(buttonVariants({ variant: 'outline', size: 'icon' }), 'border-dashed')}
                aria-label='Add a color'
              >
                <IconPlaceholder
                  lucide='PlusIcon'
                  tabler='IconPlus'
                  hugeicons='PlusSignIcon'
                  phosphor='PlusIcon'
                  remixicon='RiAddLine'
                  className='size-4'
                />
              </PopoverTrigger>
              <PopoverContent align='center' side='bottom' collisionPadding={16} className='w-60'>
                <ColorPicker value={draft} onValueChange={setDraft} className='gap-3'>
                  <ColorPickerArea className='h-28 rounded-lg' />
                  <div className='flex items-center gap-3'>
                    <EyeDropperButton />
                    <div className='flex-1'>
                      <ColorPickerHue />
                    </div>
                  </div>
                  <ColorPickerInput />
                </ColorPicker>
                <Button type='button' className='w-full' disabled={alreadySaved} onClick={add}>
                  {alreadySaved ? 'Already saved' : 'Add color'}
                </Button>
              </PopoverContent>
            </Popover>
          )}
        </div>

        <Separator />

        <div className='flex h-10 items-center justify-between'>
          <span className={cn('font-mono text-sm', !selected && 'text-muted-foreground font-sans')}>
            {selected ?? 'No color selected'}
          </span>
          <div className='flex items-center gap-1'>
            <Button
              type='button'
              variant='ghost'
              size='icon-sm'
              disabled={!selected}
              onClick={() => selected && copy(selected, 'color')}
            >
              {copied === 'color' ? (
                <IconPlaceholder
                  lucide='CheckIcon'
                  tabler='IconCheck'
                  hugeicons='Tick02Icon'
                  phosphor='CheckIcon'
                  remixicon='RiCheckLine'
                  className='size-4'
                />
              ) : (
                <IconPlaceholder
                  lucide='CopyIcon'
                  tabler='IconCopy'
                  hugeicons='CopyIcon'
                  phosphor='CopyIcon'
                  remixicon='RiFileCopyLine'
                  className='size-4'
                />
              )}
              <span className='sr-only'>Copy HEX value</span>
            </Button>
            <Button type='button' variant='ghost' size='icon-sm' disabled={!selected} onClick={remove}>
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
                className='size-4'
              />
              <span className='sr-only'>Remove selected color</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ColorPickerPaletteVaultDemo
