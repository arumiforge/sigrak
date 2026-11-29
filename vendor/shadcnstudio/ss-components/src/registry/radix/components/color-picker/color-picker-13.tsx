'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button, buttonVariants } from '@/registry/radix/ui/button'
import { Card, CardContent } from '@/registry/radix/ui/card'
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
  hsvaToRgba,
  toHsva
} from '@/registry/radix/ui/color-picker'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/radix/ui/popover'
import { Separator } from '@/registry/radix/ui/separator'
import { Toggle } from '@/registry/radix/ui/toggle'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const initialHtml =
  '<span style="color:#6d28d9">The launch review moves to Thursday. </span><span style="color:#6d28d9;background-color:#d9f99d">Bring the final pricing and the onboarding copy</span><span style="color:#6d28d9"> so we can sign off before the press embargo lifts.</span>'

const textPresets = [
  '#18181B',
  '#DC2626',
  '#EA580C',
  '#CA8A04',
  '#16A34A',
  '#0D9488',
  '#2563EB',
  '#4F46E5',
  '#7C3AED',
  '#C026D3',
  '#DB2777',
  '#64748B'
]

const highlightPresets = [
  '#FEF08A',
  '#D9F99D',
  '#BBF7D0',
  '#A5F3FC',
  '#BFDBFE',
  '#DDD6FE',
  '#FBCFE8',
  '#FECACA',
  '#FED7AA',
  '#E5E7EB',
  '#FDE68A',
  '#99F6E4'
]

const luminance = (hex: string) => {
  const { r, g, b } = hsvaToRgba(toHsva(hex))

  const [lr, lg, lb] = [r, g, b].map(channel => {
    const value = channel / 255

    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb
}

const isLight = (hex: string) => luminance(hex) > 0.5

const ToolbarButton = ({
  label,
  active,
  onClick,
  children
}: {
  label: string
  active?: boolean
  onClick: () => void
  children: ReactNode
}) => (
  <Button
    type='button'
    variant={active ? 'secondary' : 'ghost'}
    size='icon-sm'
    title={label}
    aria-label={label}
    aria-pressed={active}
    onMouseDown={event => event.preventDefault()}
    onClick={onClick}
  >
    {children}
  </Button>
)

const ToolbarToggle = ({
  label,
  pressed,
  onClick,
  children
}: {
  label: string
  pressed: boolean
  onClick: () => void
  children: ReactNode
}) => (
  <Toggle
    size='sm'
    title={label}
    aria-label={label}
    pressed={pressed}
    onMouseDown={event => event.preventDefault()}
    onPressedChange={onClick}
  >
    {children}
  </Toggle>
)

type ColorToolProps = {
  label: string
  icon: ReactNode
  color: string
  presets: string[]
  clearLabel?: string
  onColorChange: (color: string) => void
  onApply: (color: string) => void
  onClear?: () => void
}

const ColorTool = ({ label, icon, color, presets, clearLabel, onColorChange, onApply, onClear }: ColorToolProps) => {
  // States
  const [open, setOpen] = useState(false)

  const choose = (value: string) => {
    onColorChange(value)
    onApply(value)
    setOpen(false)
  }

  return (
    <div className='flex items-center'>
      <ToolbarButton label={`Apply ${label.toLowerCase()}`} onClick={() => onApply(color)}>
        <span className='flex flex-col items-center gap-0.5'>
          {icon}
          <span className='h-[3px] w-4 rounded-full' style={{ backgroundColor: color }} />
        </span>
      </ToolbarButton>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          className={cn(buttonVariants({ variant: 'ghost', size: 'icon-xs' }), 'w-5 px-0')}
          aria-label={`Choose ${label.toLowerCase()}`}
          onMouseDown={event => event.preventDefault()}
        >
          <IconPlaceholder
            lucide='ChevronDownIcon'
            tabler='IconChevronDown'
            hugeicons='ArrowDown01Icon'
            phosphor='CaretDownIcon'
            remixicon='RiArrowDownSLine'
            className='size-3.5'
          />
        </PopoverTrigger>
        <PopoverContent align='start' collisionPadding={16} className='w-60 max-w-[calc(100vw-2rem)]'>
          <div className='flex flex-col gap-3'>
            <div className='flex items-center justify-between'>
              <span className='text-sm font-medium'>{label}</span>
              {onClear && (
                <Button
                  type='button'
                  variant='ghost'
                  size='xs'
                  onClick={() => {
                    onClear()
                    setOpen(false)
                  }}
                >
                  <IconPlaceholder
                    lucide='BanIcon'
                    tabler='IconBan'
                    hugeicons='UnavailableIcon'
                    phosphor='ProhibitIcon'
                    remixicon='RiProhibitedLine'
                  />
                  {clearLabel}
                </Button>
              )}
            </div>
            <div className='grid grid-cols-6 gap-1.5' role='group' aria-label={`${label} presets`}>
              {presets.map(value => {
                const selected = value.toLowerCase() === color.toLowerCase()

                return (
                  <button
                    key={value}
                    type='button'
                    aria-label={value}
                    aria-pressed={selected}
                    className={cn(
                      'focus-visible:ring-ring/50 flex aspect-square cursor-pointer items-center justify-center rounded-md border outline-none hover:scale-110 focus-visible:ring-[3px]',
                      selected && 'ring-ring ring-offset-background ring-2 ring-offset-1'
                    )}
                    style={{ backgroundColor: value }}
                    onClick={() => choose(value)}
                  >
                    {selected && (
                      <IconPlaceholder
                        lucide='CheckIcon'
                        tabler='IconCheck'
                        hugeicons='Tick02Icon'
                        phosphor='CheckIcon'
                        remixicon='RiCheckLine'
                        className={`size-3.5 ${isLight(value) ? 'text-black' : 'text-white'}`}
                      />
                    )}
                  </button>
                )
              })}
            </div>
            <ColorPicker value={color} onValueChange={value => onColorChange(value.slice(0, 7))} className='gap-3'>
              <ColorPickerArea className='h-24 rounded-lg' />
              <ColorPickerHue />
              <ColorPickerInput />
            </ColorPicker>
            <Button
              type='button'
              className='w-full'
              onClick={() => {
                onApply(color)
                setOpen(false)
              }}
            >
              Apply color
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

const ColorPickerTextHighlightDemo = () => {
  // States
  const [textColor, setTextColor] = useState('#6D28D9')
  const [highlightColor, setHighlightColor] = useState('#D9F99D')
  const [active, setActive] = useState({ bold: false, italic: false, underline: false })
  const [selectedCount, setSelectedCount] = useState(0)

  // Refs
  const editorRef = useRef<HTMLDivElement>(null)
  const savedRange = useRef<Range | null>(null)

  const syncState = () => {
    const editor = editorRef.current

    if (!editor) return

    setActive({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline')
    })
  }

  useEffect(() => {
    const editor = editorRef.current

    if (!editor) return

    if (editor.innerHTML === '') editor.innerHTML = initialHtml

    const blockEditing = (event: InputEvent) => {
      if (event.inputType.startsWith('insert') || event.inputType.startsWith('delete')) event.preventDefault()
    }

    editor.addEventListener('beforeinput', blockEditing)

    return () => editor.removeEventListener('beforeinput', blockEditing)
  }, [])

  useEffect(() => {
    const handleSelection = () => {
      const editor = editorRef.current
      const selection = window.getSelection()

      if (!editor || !selection || selection.rangeCount === 0) return

      const range = selection.getRangeAt(0)

      if (!editor.contains(range.commonAncestorContainer)) return

      savedRange.current = range.cloneRange()
      setSelectedCount(selection.toString().length)
      setActive({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline')
      })
    }

    document.addEventListener('selectionchange', handleSelection)

    return () => document.removeEventListener('selectionchange', handleSelection)
  }, [])

  const run = (command: string, value?: string) => {
    const editor = editorRef.current

    if (!editor) return

    editor.focus()

    const selection = window.getSelection()

    if (savedRange.current && selection) {
      selection.removeAllRanges()
      selection.addRange(savedRange.current)
    }

    document.execCommand('styleWithCSS', false, 'true')
    document.execCommand(command, false, value)
    syncState()
  }

  const reset = () => {
    const editor = editorRef.current

    if (!editor) return

    editor.innerHTML = initialHtml
    savedRange.current = null
    setTextColor('#6D28D9')
    setHighlightColor('#D9F99D')
    setSelectedCount(0)
    setActive({ bold: false, italic: false, underline: false })
  }

  return (
    <Card className='w-full max-w-lg'>
      <CardContent className='flex flex-col gap-3'>
        <div
          role='toolbar'
          aria-label='Text formatting'
          className='bg-muted/40 flex flex-wrap items-center gap-x-1 gap-y-1.5 rounded-lg border p-1'
        >
          <div className='flex items-center gap-1'>
            <ToolbarToggle label='Bold' pressed={active.bold} onClick={() => run('bold')}>
              <IconPlaceholder
                lucide='BoldIcon'
                tabler='IconBold'
                hugeicons='TextBoldIcon'
                phosphor='TextBIcon'
                remixicon='RiBold'
              />
            </ToolbarToggle>
            <ToolbarToggle label='Italic' pressed={active.italic} onClick={() => run('italic')}>
              <IconPlaceholder
                lucide='ItalicIcon'
                tabler='IconItalic'
                hugeicons='TextItalicIcon'
                phosphor='TextItalicIcon'
                remixicon='RiItalic'
              />
            </ToolbarToggle>
            <ToolbarToggle label='Underline' pressed={active.underline} onClick={() => run('underline')}>
              <IconPlaceholder
                lucide='UnderlineIcon'
                tabler='IconUnderline'
                hugeicons='TextUnderlineIcon'
                phosphor='TextUnderlineIcon'
                remixicon='RiUnderline'
              />
            </ToolbarToggle>
          </div>

          <Separator orientation='vertical' className='h-5 data-vertical:self-center max-sm:hidden' />

          <div className='flex items-center gap-1'>
            <ColorTool
              label='Text color'
              icon={
                <IconPlaceholder
                  lucide='TypeIcon'
                  tabler='IconTextSize'
                  hugeicons='TextIcon'
                  phosphor='TextTIcon'
                  remixicon='RiText'
                  className='size-4'
                />
              }
              color={textColor}
              presets={textPresets}
              onColorChange={setTextColor}
              onApply={value => run('foreColor', value)}
            />
            <ColorTool
              label='Highlight color'
              icon={
                <IconPlaceholder
                  lucide='PaintbrushIcon'
                  tabler='IconPaint'
                  hugeicons='PaintBrush04Icon'
                  phosphor='PaintBrushHouseholdIcon'
                  remixicon='RiBrush2Line'
                  className='size-4'
                />
              }
              color={highlightColor}
              presets={highlightPresets}
              clearLabel='No highlight'
              onColorChange={setHighlightColor}
              onApply={value => run('hiliteColor', value)}
              onClear={() => run('hiliteColor', 'transparent')}
            />
          </div>

          <Separator orientation='vertical' className='h-5 data-vertical:self-center max-sm:hidden' />

          <div className='flex items-center gap-1'>
            <ToolbarButton label='Undo' onClick={() => run('undo')}>
              <IconPlaceholder
                lucide='Undo2Icon'
                tabler='IconArrowBackUp'
                hugeicons='Undo03Icon'
                phosphor='ArrowUUpLeftIcon'
                remixicon='RiArrowGoBackLine'
              />
            </ToolbarButton>
            <ToolbarButton label='Redo' onClick={() => run('redo')}>
              <IconPlaceholder
                lucide='Redo2Icon'
                tabler='IconArrowForwardUp'
                hugeicons='Redo03Icon'
                phosphor='ArrowUUpRightIcon'
                remixicon='RiArrowGoForwardLine'
              />
            </ToolbarButton>
            <ToolbarButton label='Clear formatting' onClick={() => run('removeFormat')}>
              <IconPlaceholder
                lucide='BanIcon'
                tabler='IconBan'
                hugeicons='UnavailableIcon'
                phosphor='ProhibitIcon'
                remixicon='RiProhibitedLine'
              />
            </ToolbarButton>
          </div>
        </div>

        <div
          ref={editorRef}
          role='textbox'
          aria-multiline='true'
          aria-readonly='true'
          aria-label='Text to format'
          contentEditable
          suppressContentEditableWarning
          spellCheck={false}
          inputMode='none'
          className='bg-background focus-visible:ring-ring/50 min-h-28 cursor-text rounded-lg border p-4 text-sm leading-relaxed caret-transparent outline-none focus-visible:ring-[3px]'
          onDrop={event => event.preventDefault()}
        />

        <div className='flex flex-wrap items-center justify-between gap-2'>
          <span className='text-muted-foreground text-xs tabular-nums'>
            {selectedCount > 0 ? `${selectedCount} characters selected` : 'Select text to change its color'}
          </span>
          <div className='flex items-center gap-2'>
            <Button type='button' variant='outline' onClick={reset}>
              <IconPlaceholder
                lucide='RotateCcwIcon'
                tabler='IconRotate'
                hugeicons='UndoIcon'
                phosphor='ArrowCounterClockwiseIcon'
                remixicon='RiResetLeftLine'
              />
              Reset
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ColorPickerTextHighlightDemo
