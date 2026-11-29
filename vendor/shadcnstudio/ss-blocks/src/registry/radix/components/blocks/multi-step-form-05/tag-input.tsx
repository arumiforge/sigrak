'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type TagInputProps = {
  id?: string
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
}

const TagInput = ({ id, value, onChange, placeholder }: TagInputProps) => {
  const [draft, setDraft] = useState('')

  const commitDraft = () => {
    const next = draft.trim()

    if (next && !value.includes(next)) onChange([...value, next])
    setDraft('')
  }

  const removeTag = (tag: string) => onChange(value.filter(v => v !== tag))

  return (
    <div className='border-input flex min-h-8 w-full flex-wrap items-center gap-1.5 rounded-md border bg-transparent px-2.5 py-1 text-sm shadow-xs'>
      {value.map(tag => (
        <Badge key={tag} variant='secondary' className='gap-1 pr-1'>
          {tag}
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='size-4 rounded-full p-0 hover:bg-transparent'
            onClick={() => removeTag(tag)}
            aria-label={`Remove ${tag}`}
          >
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              className='size-3'
            />
          </Button>
        </Badge>
      ))}
      <Input
        id={id}
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault()
            commitDraft()
          } else if (e.key === 'Backspace' && draft === '' && value.length > 0) {
            removeTag(value[value.length - 1])
          }
        }}
        onBlur={commitDraft}
        placeholder={value.length === 0 ? placeholder : ''}
        className='h-auto min-w-24 flex-1 rounded-none border-0 bg-transparent p-0 shadow-none focus-visible:ring-0'
      />
    </div>
  )
}

export default TagInput
