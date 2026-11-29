'use client'

// React Imports
import { useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

// Type Imports
import type { SavedReply } from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

// Util Imports
import { cn } from '@/lib/utils'

const COMMON_EMOJIS = [
  '😀',
  '😂',
  '😊',
  '😍',
  '🥳',
  '👍',
  '👏',
  '🙏',
  '❤️',
  '🔥',
  '✅',
  '👋',
  '🎉',
  '💯',
  '🤔',
  '🙌',
  '💪',
  '✨',
  '🚀',
  '👀'
]

type ComposerMode = 'reply' | 'note'

type ReplyComposerProps = {
  suggestions?: string[]
  savedReplies: SavedReply[]
  onSend: (content: string, mode: ComposerMode) => void
}

const ReplyComposer = ({ suggestions = [], savedReplies, onSend }: ReplyComposerProps) => {
  const [value, setValue] = useState('')
  const [mode, setMode] = useState<ComposerMode>('reply')
  const [isEmojiOpen, setIsEmojiOpen] = useState(false)
  const [isRepliesOpen, setIsRepliesOpen] = useState(false)

  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const canSend = value.trim().length > 0
  const isNote = mode === 'note'

  const insertText = (text: string) => {
    const textarea = textareaRef.current

    if (!textarea) {
      setValue(current => current + text)

      return
    }

    const start = textarea.selectionStart
    const end = textarea.selectionEnd

    setValue(current => `${current.slice(0, start)}${text}${current.slice(end)}`)

    requestAnimationFrame(() => {
      textarea.focus()
      const cursor = start + text.length

      textarea.setSelectionRange(cursor, cursor)
    })
  }

  const handleSend = () => {
    if (!canSend) return

    onSend(value, mode)
    setValue('')
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      handleSend()
    }
  }

  return (
    <div className='flex shrink-0 flex-col gap-2 p-4'>
      {suggestions.length > 0 && !value && (
        <div className='hidden flex-wrap gap-1.5 md:flex'>
          {suggestions.map(suggestion => (
            <Button
              key={suggestion}
              variant='outline'
              size='sm'
              className='text-muted-foreground rounded-full font-normal'
              onClick={() => insertText(suggestion)}
            >
              {suggestion}
            </Button>
          ))}
        </div>
      )}

      <div
        className={cn(
          'focus-within:ring-primary/30 focus-within:border-primary/30 rounded-xl border transition-colors focus-within:ring-2',
          isNote &&
            'border-amber-400/50 bg-amber-50/60 focus-within:border-amber-400/30 focus-within:ring-amber-400/30 dark:bg-amber-500/5'
        )}
      >
        <Tabs value={mode} onValueChange={next => setMode(next as ComposerMode)} className='px-2 pt-2'>
          <TabsList>
            <TabsTrigger value='reply'>Reply</TabsTrigger>
            <TabsTrigger value='note'>Note</TabsTrigger>
          </TabsList>
        </Tabs>

        <Textarea
          ref={textareaRef}
          value={value}
          onChange={event => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isNote ? 'Add an internal note for your team…' : 'Write a reply…'}
          className='max-h-25 min-h-10 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 md:min-h-18 dark:bg-transparent'
        />

        <div className='flex items-center justify-between gap-2 p-2'>
          <div className='flex items-center gap-0.5'>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button variant='ghost' size='icon' aria-label='Attach file'>
                    <IconPlaceholder
                      lucide='PaperclipIcon'
                      tabler='IconPaperclip'
                      hugeicons='AttachmentIcon'
                      phosphor='PaperclipIcon'
                      remixicon='RiAttachment2'
                    />
                  </Button>
                }
              />
              <TooltipContent>Attach file</TooltipContent>
            </Tooltip>

            <Popover open={isEmojiOpen} onOpenChange={setIsEmojiOpen}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <PopoverTrigger
                      render={
                        <Button variant='ghost' size='icon' aria-label='Insert emoji'>
                          <IconPlaceholder
                            lucide='SmileIcon'
                            tabler='IconMoodSmile'
                            hugeicons='SmileIcon'
                            phosphor='SmileyIcon'
                            remixicon='RiEmotionLine'
                          />
                        </Button>
                      }
                    />
                  }
                />
                <TooltipContent>Emoji</TooltipContent>
              </Tooltip>
              <PopoverContent align='start' className='w-64 p-2'>
                <div className='grid grid-cols-5 gap-1'>
                  {COMMON_EMOJIS.map(emoji => (
                    <Button
                      key={emoji}
                      variant='ghost'
                      size='icon'
                      className='text-lg'
                      aria-label={emoji}
                      onClick={() => {
                        insertText(emoji)
                        setIsEmojiOpen(false)
                      }}
                    >
                      {emoji}
                    </Button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            <Popover open={isRepliesOpen} onOpenChange={setIsRepliesOpen}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <PopoverTrigger
                      render={
                        <Button variant='ghost' size='icon' aria-label='Saved replies'>
                          <IconPlaceholder
                            lucide='ZapIcon'
                            tabler='IconBolt'
                            hugeicons='ZapIcon'
                            phosphor='LightningIcon'
                            remixicon='RiFlashlightLine'
                          />
                        </Button>
                      }
                    />
                  }
                />
                <TooltipContent>Saved replies</TooltipContent>
              </Tooltip>
              <PopoverContent align='start' className='w-80 p-0'>
                <Command>
                  <CommandInput placeholder='Search saved replies…' />
                  <CommandList>
                    <CommandEmpty>No saved replies found.</CommandEmpty>
                    <CommandGroup heading='Saved replies'>
                      {savedReplies.map(reply => (
                        <CommandItem
                          key={reply.id}
                          value={`${reply.title} ${reply.body}`}
                          onSelect={() => {
                            insertText(reply.body)
                            setIsRepliesOpen(false)
                          }}
                          className='flex-col items-start gap-0.5'
                        >
                          <span className='text-sm font-medium'>{reply.title}</span>
                          <span className='text-muted-foreground line-clamp-1 text-xs'>{reply.body}</span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
          <div className='flex items-center gap-2'>
            <span className='text-muted-foreground hidden text-[11px] sm:inline'>⌘↵ to send</span>
            <Button className='gap-1' onClick={handleSend} disabled={!canSend}>
              <IconPlaceholder
                lucide='SendIcon'
                tabler='IconSend'
                hugeicons='SentIcon'
                phosphor='PaperPlaneTiltIcon'
                remixicon='RiSendPlaneLine'
              />
              {isNote ? 'Add note' : 'Send'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReplyComposer
