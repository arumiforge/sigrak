'use client'

import { useId, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor
} from '@/components/ui/combobox'
import { Label } from '@/components/ui/label'

import { cn } from '@/lib/utils'

const tags = [
  { value: 'bug', label: 'Bug', tagClasses: 'bg-primary' },
  {
    value: 'closed',
    label: 'Closed',
    tagClasses: 'bg-green-600 dark:bg-green-400'
  },
  {
    value: 'reviews',
    label: 'Reviews',
    tagClasses: 'bg-primary/20'
  },
  {
    value: 'feedback',
    label: 'Feedback',
    tagClasses: 'bg-destructive'
  },
  {
    value: 'generic',
    label: 'Generic',
    tagClasses: 'bg-primary/10'
  },
  {
    value: 'account',
    label: 'Account',
    tagClasses: 'bg-amber-600 dark:bg-amber-400'
  },
  {
    value: 'faq',
    label: 'FAQ',
    tagClasses: 'bg-sky-600 dark:bg-sky-400'
  }
]

const tagValues = tags.map(t => t.value)

const MAX_VISIBLE = 2

const TagDropdown = ({ defaultOpen }: { defaultOpen?: boolean }) => {
  const id = useId()
  const anchor = useComboboxAnchor()
  const [expanded, setExpanded] = useState(false)

  return (
    <div className='w-full max-w-xs space-y-2'>
      <Label htmlFor={id} className='sr-only'>
        Multiple combobox expandable
      </Label>

      <Combobox
        multiple
        autoHighlight
        id={id}
        items={tagValues}
        defaultValue={['bug', 'feedback']}
        defaultOpen={defaultOpen}
      >
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(values: string[]) => {
              const visibleValues = expanded ? values : values.slice(0, MAX_VISIBLE)

              const hiddenCount = values.length - MAX_VISIBLE

              return (
                <>
                  {values.length === 0 && <span className='text-muted-foreground px-1 text-sm'>Select tags...</span>}
                  {visibleValues.map((value: string) => {
                    const tag = tags.find(t => t.value === value)

                    return (
                      <ComboboxChip key={value}>
                        <span className={cn('size-2.5 rounded-full', tag?.tagClasses)} />
                        {tag?.label ?? value}
                      </ComboboxChip>
                    )
                  })}

                  {values.length > MAX_VISIBLE && (
                    <ComboboxChip
                      key='toggle'
                      showRemove={false}
                      className='cursor-pointer'
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation()
                        setExpanded(prev => !prev)
                      }}
                    >
                      {expanded ? 'Show Less' : `+${hiddenCount} more`}
                    </ComboboxChip>
                  )}
                  <ComboboxChipsInput />
                </>
              )
            }}
          </ComboboxValue>
        </ComboboxChips>

        <ComboboxContent anchor={anchor}>
          <div className='flex items-center justify-between border-b px-3 py-2'>
            <span className='text-base font-semibold'>Tags</span>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-5'
            />
          </div>

          <ComboboxEmpty>No tag found.</ComboboxEmpty>
          <ComboboxList className='px-3'>
            {(val: string) => {
              const tag = tags.find(t => t.value === val)

              return (
                <ComboboxItem key={val} value={val} className='px-2 py-1.5'>
                  <span className={cn('size-2.5 rounded-full', tag?.tagClasses)} />
                  <span className='truncate text-base'>{tag?.label ?? val}</span>
                </ComboboxItem>
              )
            }}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}

export default TagDropdown
