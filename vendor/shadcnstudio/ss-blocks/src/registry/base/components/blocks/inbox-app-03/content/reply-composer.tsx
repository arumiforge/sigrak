'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

// Util Imports
import { cn } from '@/lib/utils'

type ReplyComposerProps = {
  replyingTo: string | null
  onCancelReply: () => void
  onSubmit: (body: string) => void
  className?: string
}

const ReplyComposer = ({ replyingTo, onCancelReply, onSubmit, className }: ReplyComposerProps) => {
  const [value, setValue] = useState('')

  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (replyingTo) textareaRef.current?.focus()
  }, [replyingTo])

  const handleSubmit = () => {
    if (!value.trim()) return
    onSubmit(value.trim())
    setValue('')
  }

  return (
    <div className={cn('overflow-hidden rounded-lg border', className)}>
      {replyingTo && (
        <div className='flex items-center justify-between border-b px-3 py-1.5'>
          <span className='text-muted-foreground text-xs'>
            Replying to <span className='text-foreground font-medium'>{replyingTo}</span>
          </span>
          <Button type='button' variant='ghost' size='icon-sm' aria-label='Cancel reply' onClick={onCancelReply}>
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              className='size-3.5'
            />
          </Button>
        </div>
      )}

      <div className='p-3'>
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={event => setValue(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
              event.preventDefault()
              handleSubmit()
            }
          }}
          placeholder='Leave a comment...'
          className='max-h-32 min-h-9 resize-none rounded-none border-0 bg-transparent! p-0 text-sm! shadow-none focus-visible:ring-0'
          rows={2}
        />
      </div>

      <div className='flex items-center justify-end gap-2 px-3 pb-3'>
        <Button type='button' size='sm' disabled={!value.trim()} onClick={handleSubmit}>
          Send
        </Button>
      </div>
    </div>
  )
}

export default ReplyComposer
