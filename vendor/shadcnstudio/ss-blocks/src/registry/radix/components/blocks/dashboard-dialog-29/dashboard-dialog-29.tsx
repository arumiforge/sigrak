'use client'

import { useState, type ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'

import { cn } from '@/lib/utils'

type SelectionType = 'single' | 'multi'

type OptionRow = {
  tempId: string
  name: string
  price: string
}

type FormValues = {
  name: string
  selectionType: SelectionType
  isRequired: boolean
  minSelect: string
  maxSelect: string
  isActive: boolean
  options: OptionRow[]
}

const DEFAULT_VALUES: FormValues = {
  name: '',
  selectionType: 'single',
  isRequired: false,
  minSelect: '0',
  maxSelect: '1',
  isActive: true,
  options: [{ tempId: 'new-0', name: '', price: '0' }]
}

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  className?: string
}

const AddAddonGroupDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  const [values, setValues] = useState<FormValues>(DEFAULT_VALUES)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = <K extends keyof FormValues>(field: K, value: FormValues[K]) =>
    setValues(prev => ({ ...prev, [field]: value }))

  const updateOption = (idx: number, key: keyof OptionRow, val: string) => {
    setValues(prev => ({
      ...prev,
      options: prev.options.map((option, i) => (i === idx ? { ...option, [key]: val } : option))
    }))
  }

  const addOptionRow = () =>
    setValues(prev => ({
      ...prev,
      options: [...prev.options, { tempId: `new-${Date.now()}`, name: '', price: '0' }]
    }))

  const removeOptionRow = (idx: number) =>
    setValues(prev => ({ ...prev, options: prev.options.filter((_, i) => i !== idx) }))

  const resetForm = () => {
    setValues(DEFAULT_VALUES)
    setErrors({})
  }

  const handleCancel = () => {
    resetForm()
    setOpen(false)
  }

  const handleSubmit = () => {
    const nextErrors: Record<string, string> = {}

    if (!values.name.trim()) nextErrors.name = 'Name is required'

    const max = Number(values.maxSelect)

    if (!values.maxSelect || isNaN(max) || max < 1) nextErrors.maxSelect = 'Must be ≥ 1'

    values.options.forEach((option, idx) => {
      if (!option.name.trim()) nextErrors[`option-${idx}-name`] = 'Option name is required'
    })

    if (values.options.length === 0) nextErrors.options = 'Add at least one option'

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    resetForm()
    setOpen(false)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={isOpen => {
        if (!isOpen) resetForm()
        setOpen(isOpen)
      }}
    >
      <SheetTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </SheetTrigger>
      <SheetContent
        className={cn(
          'flex w-full flex-col gap-0 p-0 data-[side=right]:w-full sm:max-w-md data-[side=right]:sm:max-w-md [&>button]:top-1.5 [&>button>svg]:size-5',
          className
        )}
      >
        <SheetHeader className='border-b py-2.25'>
          <SheetTitle className='text-lg leading-6'>Add Addon Group</SheetTitle>
          <SheetDescription className='sr-only'>
            Add a new addon group with its options and selection rules.
          </SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-y-auto'>
          <div className='space-y-1.5 px-6 py-5'>
            <Label htmlFor='ag-name'>
              Group Name <span className='text-destructive'>*</span>
            </Label>
            <Input
              id='ag-name'
              placeholder='e.g. Spice Level'
              value={values.name}
              onChange={e => set('name', e.target.value)}
            />
            {errors.name && <p className='text-destructive text-xs'>{errors.name}</p>}
          </div>

          <Separator />

          <div className='space-y-4 px-6 py-5'>
            <div className='space-y-3'>
              <Label>Selection Type</Label>
              <RadioGroup
                value={values.selectionType}
                onValueChange={v => set('selectionType', v as SelectionType)}
                className='flex gap-6'
              >
                <div className='flex items-center gap-2'>
                  <RadioGroupItem value='single' id='ag-single' />
                  <Label htmlFor='ag-single' className='cursor-pointer font-normal'>
                    Single choice
                  </Label>
                </div>
                <div className='flex items-center gap-2'>
                  <RadioGroupItem value='multi' id='ag-multi' />
                  <Label htmlFor='ag-multi' className='cursor-pointer font-normal'>
                    Multi choice
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className='flex items-start gap-4'>
              {values.selectionType === 'multi' && (
                <div className='space-y-1.5'>
                  <Label htmlFor='ag-min'>Min Select</Label>
                  <Input
                    id='ag-min'
                    type='number'
                    min={0}
                    value={values.minSelect}
                    onChange={e => set('minSelect', e.target.value)}
                    className='w-24'
                  />
                </div>
              )}
              <div className='space-y-1.5'>
                <Label htmlFor='ag-max'>
                  Max Select <span className='text-destructive'>*</span>
                </Label>
                <Input
                  id='ag-max'
                  type='number'
                  min={1}
                  value={values.maxSelect}
                  onChange={e => set('maxSelect', e.target.value)}
                  className='w-24'
                />
                {errors.maxSelect && <p className='text-destructive text-xs'>{errors.maxSelect}</p>}
              </div>
            </div>

            <div className='flex items-center gap-6'>
              <div className='flex items-center gap-2'>
                <Checkbox
                  id='ag-required'
                  checked={values.isRequired}
                  onCheckedChange={val => set('isRequired', !!val)}
                />
                <Label htmlFor='ag-required' className='font-normal'>
                  Required
                </Label>
              </div>
              <div className='flex items-center gap-2'>
                <Switch id='ag-active' checked={values.isActive} onCheckedChange={val => set('isActive', val)} />
                <Label htmlFor='ag-active' className='font-normal'>
                  Active
                </Label>
              </div>
            </div>
          </div>

          <Separator />

          <div className='space-y-3 px-6 py-5'>
            <div className='flex items-center justify-between'>
              <div className='space-y-1'>
                <Label>Options</Label>
                <p className='text-muted-foreground text-sm'>Each option customers can choose from</p>
              </div>
              <Badge variant='outline'>{values.options.length}</Badge>
            </div>

            {errors.options && <p className='text-destructive text-xs'>{errors.options}</p>}

            <div className='space-y-2'>
              {values.options.map((option, idx) => (
                <div key={option.tempId} className='flex items-start gap-2'>
                  <div className='flex-1 space-y-1'>
                    <Input
                      placeholder='Option name'
                      value={option.name}
                      onChange={e => updateOption(idx, 'name', e.target.value)}
                      aria-label={`Option ${idx + 1} name`}
                    />
                    {errors[`option-${idx}-name`] && (
                      <p className='text-destructive text-xs'>{errors[`option-${idx}-name`]}</p>
                    )}
                  </div>
                  <Input
                    type='number'
                    placeholder='$0'
                    value={option.price}
                    onChange={e => updateOption(idx, 'price', e.target.value)}
                    className='w-24'
                    aria-label={`Option ${idx + 1} price`}
                  />
                  <Button
                    variant='ghost'
                    size='icon'
                    className='text-destructive hover:bg-destructive/10 hover:text-destructive size-9 shrink-0'
                    onClick={() => removeOptionRow(idx)}
                    disabled={values.options.length === 1}
                    aria-label='Remove option'
                  >
                    <IconPlaceholder
                      lucide='Trash2Icon'
                      tabler='IconTrash'
                      hugeicons='Delete02Icon'
                      phosphor='TrashIcon'
                      remixicon='RiDeleteBinLine'
                      className='size-3.5'
                    />
                  </Button>
                </div>
              ))}
            </div>

            <Button variant='outline' className='w-full' onClick={addOptionRow}>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
              />
              Add Option
            </Button>
          </div>
        </div>

        <div className='flex justify-end gap-2 border-t px-6 py-4'>
          <Button variant='outline' onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Add Group</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default AddAddonGroupDialog
