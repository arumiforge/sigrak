'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/registry/radix/ui/input-group'
import { Label } from '@/registry/radix/ui/label'
import { Separator } from '@/registry/radix/ui/separator'
import { Slider } from '@/registry/radix/ui/slider'
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerSwatch,
  useColorPickerEyeDropper
} from '@/registry/radix/ui/color-picker'

const stopLabels = ['Start', 'End']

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

const ColorPickerGradientDemo = () => {
  // States
  const [stops, setStops] = useState(['#06B6D4', '#D946EF'])
  const [active, setActive] = useState(0)
  const [angle, setAngle] = useState(135)
  const [copied, setCopied] = useState(false)

  // Vars
  const css = `linear-gradient(${angle}deg, ${stops[0]}, ${stops[1]})`

  const copyCss = async () => {
    await navigator.clipboard.writeText(`background-image: ${css};`)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Card className='h-[32rem] w-full max-w-xs'>
      <CardContent className='flex flex-1 flex-col justify-between gap-4'>
        <div className='h-24 rounded-xl border shadow-inner' style={{ backgroundImage: css }} />

        <div className='flex items-center gap-2'>
          {stops.map((stop, index) => (
            <Button
              key={index}
              type='button'
              variant='outline'
              aria-pressed={active === index}
              className='aria-pressed:bg-muted h-auto flex-1 justify-start gap-2.5 px-2.5 py-1.5'
              onClick={() => setActive(index)}
            >
              <span className='size-5 shrink-0 rounded-md border' style={{ backgroundColor: stop }} />
              <span className='flex flex-col items-start leading-tight'>
                <span className='text-muted-foreground text-[10px] font-medium uppercase'>{stopLabels[index]}</span>
                <span className='font-mono text-xs'>{stop}</span>
              </span>
            </Button>
          ))}
          <Button type='button' variant='ghost' size='icon-sm' onClick={() => setStops([stops[1], stops[0]])}>
            <IconPlaceholder
              lucide='ArrowLeftRightIcon'
              tabler='IconArrowsLeftRight'
              hugeicons='ArrowLeftRightIcon'
              phosphor='ArrowsLeftRightIcon'
              remixicon='RiArrowLeftRightLine'
            />
            <span className='sr-only'>Swap colors</span>
          </Button>
        </div>

        <ColorPicker
          value={stops[active]}
          onValueChange={value => setStops(stops.map((stop, index) => (index === active ? value : stop)))}
          className='gap-4'
        >
          <ColorPickerArea className='h-28 rounded-lg' />
          <div className='flex items-center gap-3'>
            <EyeDropperButton />
            <div className='flex-1'>
              <ColorPickerHue />
            </div>
          </div>
          <div className='flex items-center gap-2'>
            <ColorPickerSwatch className='size-8 rounded-md' />
            <ColorPickerInput />
            <Button type='button' variant='outline' className='shrink-0' onClick={copyCss}>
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
              {copied ? 'Copied' : 'Copy CSS'}
            </Button>
          </div>
        </ColorPicker>

        <Separator />

        <div className='flex items-center gap-3'>
          <Label htmlFor='gradient-angle'>Angle</Label>
          <Slider
            min={0}
            max={360}
            value={[angle]}
            aria-label='Gradient angle'
            className='flex-1'
            onValueChange={value => setAngle(Array.isArray(value) ? value[0] : value)}
          />
          <InputGroup className='w-20 shrink-0'>
            <InputGroupInput
              id='gradient-angle'
              type='number'
              min={0}
              max={360}
              value={angle}
              aria-label='Angle in degrees'
              className='[appearance:textfield] text-center text-sm tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
              onChange={event => setAngle(clamp(Number(event.target.value) || 0, 0, 360))}
            />
            <InputGroupAddon align='inline-end'>
              <InputGroupText>°</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </div>
      </CardContent>
    </Card>
  )
}

export default ColorPickerGradientDemo
