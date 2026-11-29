'use client'

// React Imports
import { useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'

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
  '😅',
  '🙌',
  '💪',
  '✨',
  '🚀'
]

const ChatInput = ({ onSendMessage }: { onSendMessage: (content: string) => void }) => {
  // States
  const [inputValue, setInputValue] = useState('')
  const [composerMode, setComposerMode] = useState<'reply' | 'note'>('reply')
  const [isEmojiOpen, setIsEmojiOpen] = useState(false)

  // Refs
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Vars
  const canSend = inputValue.trim().length > 0

  const handleInsertEmoji = (emoji: string) => {
    setInputValue(current => `${current}${emoji}`)
    setIsEmojiOpen(false)
    textareaRef.current?.focus()
  }

  const handleSend = () => {
    if (composerMode === 'note') {
      setInputValue('')

      return
    }

    if (!canSend) return

    onSendMessage(inputValue.trim())
    setInputValue('')
  }

  const composerBody = (placeholder: string) => (
    <div className='flex flex-col gap-3 px-3 pb-2'>
      <Textarea
        ref={textareaRef}
        placeholder={placeholder}
        className='max-h-32 min-h-10 resize-none border-0 px-0 py-2 text-sm shadow-none focus-visible:ring-0 dark:bg-transparent'
        value={inputValue}
        onChange={event => setInputValue(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            handleSend()
          }
        }}
        rows={1}
      />

      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-1'>
          <Button type='button' variant='ghost' size='icon-sm' aria-label='Bold'>
            <span className='text-base leading-none font-medium'>B</span>
          </Button>

          <Popover open={isEmojiOpen} onOpenChange={setIsEmojiOpen}>
            <PopoverTrigger
              render={
                <Button type='button' variant='ghost' size='icon-sm' aria-label='Insert emoji'>
                  <IconPlaceholder
                    lucide='SmileIcon'
                    tabler='IconMoodSmile'
                    hugeicons='SmileIcon'
                    phosphor='SmileyIcon'
                    remixicon='RiEmotionLine'
                    className='size-4'
                  />
                </Button>
              }
            />
            <PopoverContent align='start' className='w-64 p-2'>
              <div className='grid grid-cols-5 gap-1'>
                {COMMON_EMOJIS.map(emoji => (
                  <button
                    key={emoji}
                    type='button'
                    className='hover:bg-muted rounded-md p-2 text-lg transition-colors'
                    onClick={() => handleInsertEmoji(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <Button type='button' variant='ghost' size='icon-sm' aria-label='Attach file'>
            <IconPlaceholder
              lucide='PaperclipIcon'
              tabler='IconPaperclip'
              hugeicons='Attachment02Icon'
              phosphor='PaperclipIcon'
              remixicon='RiAttachment2'
              className='size-4'
            />
          </Button>

          <Button type='button' variant='ghost' size='icon-sm' aria-label='Insert link'>
            <IconPlaceholder
              lucide='LinkIcon'
              tabler='IconLink'
              hugeicons='Link04Icon'
              phosphor='LinkIcon'
              remixicon='RiLinkM'
              className='size-4'
            />
          </Button>
        </div>

        <Button type='button' size='icon-sm' disabled={composerMode === 'reply' && !canSend} onClick={handleSend}>
          <IconPlaceholder
            lucide='SendIcon'
            tabler='IconSend'
            hugeicons='SentIcon'
            phosphor='PaperPlaneTiltIcon'
            remixicon='RiSendPlaneLine'
            className='size-4'
          />
        </Button>
      </div>
    </div>
  )

  return (
    <div className='flex flex-col gap-2 px-2 pb-3'>
      <Tabs
        value={composerMode}
        onValueChange={value => setComposerMode(value as typeof composerMode)}
        className='border-border rounded-md border'
      >
        <TabsList
          variant='line'
          className='w-full justify-start gap-2 border-b px-3 group-data-horizontal/tabs:h-10 **:data-[slot=tabs-trigger]:border-x-0 **:data-[slot=tabs-trigger]:px-6'
        >
          <TabsTrigger value='reply' className='flex-none px-1'>
            Reply
          </TabsTrigger>
          <TabsTrigger value='note' className='flex-none px-1'>
            Internal note
          </TabsTrigger>
        </TabsList>

        <TabsContent value='reply' className='m-0'>
          {composerBody('Type your message...')}
        </TabsContent>

        <TabsContent value='note' className='m-0'>
          {composerBody('Write an internal note...')}
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default ChatInput
