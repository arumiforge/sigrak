'use client'

// React Imports
import { Fragment, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { Button, buttonVariants } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import { Label } from '@/registry/radix/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/radix/ui/popover'
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerSwatch,
  hsvaToRgba,
  toHsva,
  useColorPickerEyeDropper
} from '@/registry/radix/ui/color-picker'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type Rgb = { r: number; g: number; b: number }

const toRgb = (value: string): Rgb => {
  const { r, g, b } = hsvaToRgba(toHsva(value))

  return { r, g, b }
}

const luminance = ({ r, g, b }: Rgb) => {
  const [lr, lg, lb] = [r, g, b].map(channel => {
    const c = channel / 255

    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb
}

const contrastRatio = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)

  return (hi + 0.05) / (lo + 0.05)
}

const checks = [
  { label: 'Normal text', level: 'AA', min: 4.5 },
  { label: 'Normal text', level: 'AAA', min: 7 },
  { label: 'Large text', level: 'AA', min: 3 },
  { label: 'Large text', level: 'AAA', min: 4.5 }
]

const sides = ['Text', 'Background'] as const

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

const ColorPickerContrastDemo = () => {
  // States
  const [colors, setColors] = useState(['#FFFFFF', '#4F46E5'])

  // Vars
  const [fg, bg] = colors.map(toRgb)
  const ratio = contrastRatio(fg, bg)
  const results = checks.map(check => ({ ...check, pass: ratio >= check.min }))
  const passed = results.filter(result => result.pass).length
  const verdict = passed === checks.length ? 'Excellent' : passed >= 3 ? 'Good' : passed >= 1 ? 'Poor' : 'Fails'

  const setColor = (index: number, value: string) =>
    setColors(current => current.map((color, i) => (i === index ? value : color)))

  return (
    <Card className='w-full max-w-sm'>
      <CardContent className='flex flex-col gap-4'>
        <div
          className='flex flex-col gap-2 rounded-xl border p-4'
          style={{ backgroundColor: colors[1], color: colors[0] }}
        >
          <p className='text-xl leading-tight font-semibold'>The quick brown fox</p>
          <p className='text-sm leading-snug'>Jumps over the lazy dog. Check how readable this body text feels.</p>
          <div className='mt-1 flex items-center gap-2'>
            <span className='rounded-md border border-current px-2 py-0.5 text-xs font-medium'>Button</span>
            <span className='text-xs underline underline-offset-2'>Link text</span>
          </div>
        </div>

        <div className='flex items-end justify-between'>
          <div className='flex flex-col'>
            <span className='text-muted-foreground text-xs font-medium'>Contrast ratio</span>
            <span className='text-4xl leading-none font-semibold tabular-nums'>
              {ratio.toFixed(2)}
              <span className='text-muted-foreground text-xl'>:1</span>
            </span>
          </div>
          <Badge
            variant='secondary'
            className={cn(
              passed >= 3
                ? 'bg-emerald-600/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400'
                : passed >= 1
                  ? 'bg-amber-600/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400'
                  : 'bg-destructive/15 text-destructive'
            )}
          >
            {verdict}
          </Badge>
        </div>

        <ul className='grid grid-cols-2 gap-2'>
          {results.map(({ label, level, pass }) => (
            <li
              key={`${label}-${level}`}
              className={cn(
                'flex items-center justify-between rounded-lg border px-2.5 py-2',
                pass
                  ? 'border-emerald-600/30 bg-emerald-600/5 dark:border-emerald-400/30 dark:bg-emerald-400/5'
                  : 'border-destructive/30 bg-destructive/5'
              )}
            >
              <span className='flex flex-col leading-tight'>
                <span className='text-xs font-medium'>{label}</span>
                <span className='text-muted-foreground text-[11px]'>WCAG {level}</span>
              </span>
              <span
                className={cn(
                  'flex size-5 items-center justify-center rounded-full',
                  pass ? 'bg-emerald-600 text-white dark:bg-emerald-400 dark:text-black' : 'bg-destructive text-white'
                )}
              >
                {pass ? (
                  <IconPlaceholder
                    lucide='CheckIcon'
                    tabler='IconCheck'
                    hugeicons='Tick02Icon'
                    phosphor='CheckIcon'
                    remixicon='RiCheckLine'
                    className='size-3'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='XIcon'
                    tabler='IconX'
                    hugeicons='Cancel01Icon'
                    phosphor='XIcon'
                    remixicon='RiCloseLine'
                    className='size-3'
                  />
                )}
                <span className='sr-only'>{pass ? 'Pass' : 'Fail'}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className='grid grid-cols-[1fr_auto_1fr] items-end gap-2'>
          {sides.map((side, index) => (
            <Fragment key={side}>
              {index === 1 && (
                <Button
                  type='button'
                  variant='outline'
                  size='icon'
                  className='size-9'
                  onClick={() => setColors(([a, b]) => [b, a])}
                >
                  <IconPlaceholder
                    lucide='ArrowLeftRightIcon'
                    tabler='IconArrowsLeftRight'
                    hugeicons='ArrowLeftRightIcon'
                    phosphor='ArrowsLeftRightIcon'
                    remixicon='RiArrowLeftRightLine'
                  />
                  <span className='sr-only'>Swap text and background colors</span>
                </Button>
              )}
              <div className='flex min-w-0 flex-col gap-1.5'>
                <Label className='text-muted-foreground text-xs'>{side}</Label>
                <Popover>
                  <PopoverTrigger
                    className={cn(
                      buttonVariants({ variant: 'outline' }),
                      'h-9 w-full justify-start gap-2 px-2 font-normal'
                    )}
                    aria-label={`Pick ${side.toLowerCase()} color`}
                  >
                    <span className='size-5 shrink-0 rounded-md border' style={{ backgroundColor: colors[index] }} />
                    <span className='truncate font-mono text-sm uppercase'>{colors[index]}</span>
                  </PopoverTrigger>
                  <PopoverContent align='start' className='w-64'>
                    <ColorPicker
                      value={colors[index]}
                      onValueChange={value => setColor(index, value)}
                      className='gap-3'
                    >
                      <ColorPickerArea className='h-32 rounded-lg' />
                      <div className='flex items-center gap-3'>
                        <EyeDropperButton />
                        <div className='flex-1'>
                          <ColorPickerHue />
                        </div>
                      </div>
                      <div className='flex items-center gap-2'>
                        <ColorPickerSwatch className='size-8 rounded-md' />
                        <ColorPickerInput />
                      </div>
                    </ColorPicker>
                  </PopoverContent>
                </Popover>
              </div>
            </Fragment>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default ColorPickerContrastDemo
